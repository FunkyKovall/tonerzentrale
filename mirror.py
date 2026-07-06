#!/usr/bin/env python3
"""
Offline mirror – tonerzentrale.de
Używa Playwright (headless Chrome) żeby ominąć ochronę TLS/Cloudflare.
Przechwytuje wszystkie assety (CSS/JS/fonty) podczas renderowania strony.
Przepisuje linki do lokalnych ścieżek.
Wznawia pobieranie po przerwaniu (progress.json).

Użycie:
    python mirror.py                  # pełne pobieranie
    python mirror.py --test 10        # tylko 10 stron (test)
    python mirror.py --cat Artikel    # tylko produkty
    python mirror.py --cat HP CANON   # tylko HP i CANON
"""

import asyncio
import json
import os
import random
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlparse, urljoin

# ─── Konfiguracja ─────────────────────────────────────────────────────────────
BASE_URL      = "https://www.tonerzentrale.de"
OUTPUT_DIR    = Path("offline_mirror")
ASSETS_DIR    = OUTPUT_DIR / "_assets"
PROGRESS_FILE = OUTPUT_DIR / "_progress.json"
SITEMAP_CACHE = OUTPUT_DIR / "_sitemap_urls.json"

SKIP_IMAGES = True   # False = pobieraj też zdjęcia (dużo wolniej)

# Proxy / Tor
# Tor:  ustaw PROXY_URL = "socks5://127.0.0.1:9050"  (Tor Browser musi działać)
# Brak: PROXY_URL = None
PROXY_URL        = "socks5://127.0.0.1:9150"   # Tor Browser
TOR_CONTROL_PORT = 9151                         # port kontrolny Tor Browser
ROTATE_IP_EVERY  = 30     # zmień IP co N stron (0 = wyłączone)

# Które kategorie pobierać – None = wszystko
# Przykład: CATEGORIES = ["Artikel", "HP", "CANON"]
CATEGORIES = None
# ──────────────────────────────────────────────────────────────────────────────


def human_delay() -> float:
    """Losowe opóźnienie imitujące ludzkie przeglądanie (log-normalny rozkład)."""
    r = random.random()
    if r < 0.60:
        return random.uniform(2.0, 8.0)      # szybkie kliknięcie
    elif r < 0.82:
        return random.uniform(9.0, 28.0)     # czytanie strony
    elif r < 0.95:
        return random.uniform(35.0, 120.0)   # rozproszenie uwagi
    else:
        mins = random.uniform(3.0, 12.0)     # długa przerwa (kawa, telefon…)
        return mins * 60


def renew_tor_ip() -> bool:
    """Wyślij sygnał NEWNYM do Tora – nowe IP dla kolejnych połączeń."""
    try:
        from stem import Signal
        from stem.control import Controller
        with Controller.from_port(port=TOR_CONTROL_PORT) as c:
            c.authenticate()
            c.signal(Signal.NEWNYM)
        return True
    except Exception as e:
        print(f"  [Tor NEWNYM nieudany: {e}]")
        return False


def url_to_local_path(url: str) -> Path:
    parsed = urlparse(url)
    path = parsed.path.rstrip("/")
    if not path:
        return OUTPUT_DIR / "index.html"
    parts = [p for p in path.split("/") if p]
    if not parts:
        return OUTPUT_DIR / "index.html"
    last = parts[-1]
    if "." not in last:
        parts.append("index.html")
    return OUTPUT_DIR.joinpath(*parts)


def asset_url_to_local_path(url: str) -> Path:
    import hashlib
    parsed = urlparse(url)
    basename = Path(parsed.path).name or "asset"
    stem = Path(basename).stem or "file"
    ext  = Path(basename).suffix or ".bin"
    h    = hashlib.md5(url.encode()).hexdigest()[:8]
    return ASSETS_DIR / f"{stem}_{h}{ext}"


def make_rel(from_file: Path, to_file: Path) -> str:
    try:
        return os.path.relpath(str(to_file), str(from_file.parent)).replace("\\", "/")
    except ValueError:
        return to_file.as_posix()


def rewrite_links(html: str, page_file: Path, asset_map: dict, page_url: str) -> str:
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")

    base_tag = soup.find("base", href=True)
    if base_tag:
        base_url = urljoin(page_url, base_tag["href"])
        base_tag.decompose()
    else:
        base_url = page_url

    path_to_local: dict = {}
    for orig_url, lpath in asset_map.items():
        path_to_local[urlparse(orig_url).path] = lpath

    def resolve_asset(href: str):
        if not href or href.startswith("data:") or href.startswith("#"):
            return None
        abs_url = urljoin(base_url, href)
        if abs_url in asset_map:
            return make_rel(page_file, asset_map[abs_url])
        path = urlparse(abs_url).path
        if path in path_to_local:
            return make_rel(page_file, path_to_local[path])
        return None

    def resolve_page(href: str):
        if not href or href.startswith(("#", "javascript:", "mailto:", "tel:")):
            return None
        abs_url = urljoin(base_url, href).split("?")[0].split("#")[0]
        if abs_url.startswith(BASE_URL):
            return make_rel(page_file, url_to_local_path(abs_url))
        return None

    for tag in soup.find_all("a", href=True):
        new = resolve_page(tag["href"])
        if new:
            tag["href"] = new

    for tag in soup.find_all("link", href=True):
        new = resolve_asset(tag["href"])
        if new:
            tag["href"] = new

    for tag in soup.find_all("script", src=True):
        src = tag["src"]
        if any(x in src for x in ("google-analytics", "googletagmanager", "facebook", "hotjar", "tawk")):
            tag.decompose()
            continue
        new = resolve_asset(src)
        if new:
            tag["src"] = new

    for tag in soup.find_all("img", src=True):
        new = resolve_asset(tag["src"])
        if new:
            tag["src"] = new

    for tag in soup.find_all("source", src=True):
        new = resolve_asset(tag["src"])
        if new:
            tag["src"] = new

    return str(soup)


async def _get_sitemap_xml(browser, proxy_kwargs: dict) -> str:
    """Pobiera surowy XML sitemapy. Próbuje przez proxy, potem bezpośrednio."""
    sitemap_url = f"{BASE_URL}/sitemap.xml"

    async def _fetch_with_ctx(ctx_kwargs: dict) -> str:
        ctx  = await browser.new_context(**ctx_kwargs)
        pg   = await ctx.new_page()
        try:
            await pg.goto(sitemap_url, wait_until="domcontentloaded", timeout=30000)
            return await pg.content()
        finally:
            await ctx.close()

    # Próba 1: przez proxy
    if proxy_kwargs.get("proxy"):
        try:
            content = await _fetch_with_ctx(proxy_kwargs)
            print("  (pobrano przez proxy)")
            return content
        except Exception as e:
            print(f"  Proxy niedostępne ({type(e).__name__}), próbuję bez proxy …")

    # Próba 2: bezpośrednio (bez proxy) – Playwright mija Cloudflare
    direct_kwargs = {k: v for k, v in proxy_kwargs.items() if k != "proxy"}
    try:
        content = await _fetch_with_ctx(direct_kwargs)
        print("  (pobrano bezpośrednio, bez proxy)")
        return content
    except Exception as e:
        print(f"  Błąd bezpośredniego pobierania sitemap: {e}")
        return ""


async def fetch_sitemap_urls(browser, proxy_kwargs: dict, categories=None) -> list:
    all_urls: list[str] = []

    # Załaduj z cache jeśli istnieje (oszczędza sieć przy wznawianiu)
    if SITEMAP_CACHE.exists():
        with SITEMAP_CACHE.open(encoding="utf-8") as f:
            all_urls = json.load(f)
        print(f"Sitemap z cache: {len(all_urls)} URLi")
    else:
        print("Pobieranie sitemap.xml …")
        content = await _get_sitemap_xml(browser, proxy_kwargs)
        if not content:
            return []

        raw = re.search(r"(<\?xml[\s\S]+)", content)
        xml_text = raw.group(1) if raw else content
        try:
            root = ET.fromstring(xml_text)
        except ET.ParseError as e:
            print(f"  Błąd parsowania XML: {e}")
            return []

        ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
        all_urls = [loc.text for loc in root.findall(f".//{{{ns}}}url/{{{ns}}}loc") if loc.text]

        SITEMAP_CACHE.write_text(json.dumps(all_urls, indent=2), encoding="utf-8")
        print(f"  {len(all_urls)} URLi – zapisano w cache ({SITEMAP_CACHE})")

    if categories:
        cats = [c.lower() for c in categories]
        filtered = [
            u for u in all_urls
            if any(f"/shop/{c}/" in u.lower() or u.lower().endswith(f"/shop/{c}") for c in cats)
        ]
        print(f"  {len(filtered)} URLi po filtrze kategorii: {categories}")
        return filtered

    return all_urls


async def mirror_page(page, url: str, page_file: Path) -> bool:
    asset_map: dict[str, Path] = {}

    async def on_response(response):
        rurl = response.url
        ct   = response.headers.get("content-type", "")
        is_css_js_font = any(t in ct for t in ["text/css", "javascript", "font/", "application/font"])
        is_svg = "image/svg" in ct
        is_img = "image/" in ct and not is_svg
        if SKIP_IMAGES and is_img:
            return
        if not (is_css_js_font or is_svg or (not SKIP_IMAGES and is_img)):
            return
        if not rurl.startswith("http"):
            return
        try:
            body  = await response.body()
            lpath = asset_url_to_local_path(rurl)
            if not lpath.exists():
                lpath.parent.mkdir(parents=True, exist_ok=True)
                lpath.write_bytes(body)
            asset_map[rurl] = lpath
        except Exception:
            pass

    page.on("response", on_response)
    try:
        await page.goto(url, wait_until="networkidle", timeout=45000)
    except Exception as e:
        msg = str(e)
        print(f"  Błąd nawigacji: {e}")
        page._last_nav_error = msg  # type: ignore[attr-defined]
        return False
    finally:
        page.remove_listener("response", on_response)
    page._last_nav_error = ""  # type: ignore[attr-defined]

    html = await page.content()

    # Strona nieznaleziona / niezrenderowany template ShopPilot
    if "__sumaopt::title__" in html or "__xxpath__" in html:
        print(f"  [POMINIĘTO: niezrenderowana strona – prawdopodobnie nie istnieje]")
        return False

    html = rewrite_links(html, page_file, asset_map, url)
    page_file.parent.mkdir(parents=True, exist_ok=True)
    page_file.write_text(html, encoding="utf-8", errors="replace")
    return True


def make_context_kwargs() -> dict:
    kwargs = dict(
        user_agent=(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/125.0.0.0 Safari/537.36"
        ),
        locale="de-DE",
        extra_http_headers={
            "Accept-Language": "de-DE,de;q=0.9",
            "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
        },
    )
    if PROXY_URL:
        kwargs["proxy"] = {"server": PROXY_URL}
    return kwargs


def fmt_delay(s: float) -> str:
    if s < 60:
        return f"{s:.0f}s"
    return f"{s/60:.1f}min"


def estimate_time(n: int) -> str:
    avg = 7.0 + 2.5  # średnie opóźnienie + renderowanie
    total_s = n * avg
    h, rem = divmod(int(total_s), 3600)
    m = rem // 60
    return f"~{h}h {m}min"


async def main():
    args = sys.argv[1:]
    max_pages = None
    cats = list(CATEGORIES) if CATEGORIES else None

    i = 0
    while i < len(args):
        if args[i] == "--test" and i + 1 < len(args):
            max_pages = int(args[i + 1])
            i += 2
        elif args[i] == "--cat":
            cats = []
            i += 1
            while i < len(args) and not args[i].startswith("--"):
                cats.append(args[i])
                i += 1
        else:
            i += 1

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    completed: set = set()
    if PROGRESS_FILE.exists():
        with PROGRESS_FILE.open(encoding="utf-8") as f:
            completed = set(json.load(f))
        print(f"Wznawiam – {len(completed)} stron już pobranych.")

    if PROXY_URL:
        print(f"Proxy: {PROXY_URL}  (rotacja IP co {ROTATE_IP_EVERY} stron)")
    else:
        print("Proxy: brak  (ustaw PROXY_URL = 'socks5://127.0.0.1:9050' dla Tora)")

    from playwright.async_api import async_playwright

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)

        async def new_context_page():
            ctx = await browser.new_context(**make_context_kwargs())
            pg  = await ctx.new_page()
            return ctx, pg

        # Pobierz sitemap (osobny kontekst, nie liczy do rotacji)
        urls = await fetch_sitemap_urls(browser, make_context_kwargs(), cats)

        if not urls:
            print("Brak URLi – sprawdź konfigurację.")
            return

        todo = [u for u in urls if u not in completed]
        if max_pages:
            todo = todo[:max_pages]

        print(f"\nDo pobrania: {len(todo)} stron  (szacowany czas: {estimate_time(len(todo))})")
        print(f"Zapisuję do: {OUTPUT_DIR.resolve()}\n")

        ctx, page = await new_context_page()
        errors = 0
        consecutive_proxy_errors = 0
        MAX_PROXY_RETRIES = 5   # ile razy próbujemy odzyskać proxy zanim przerwiemy

        async def recover_proxy() -> bool:
            """Próbuje odbudować obwód Tor. Zwraca True jeśli udało się połączyć."""
            nonlocal ctx, page
            for attempt in range(1, MAX_PROXY_RETRIES + 1):
                wait = min(30 * attempt, 120)
                print(f"  [proxy DOWN – próba odzyskania {attempt}/{MAX_PROXY_RETRIES}, czekam {wait}s …]")
                await asyncio.sleep(wait)
                if PROXY_URL:
                    renew_tor_ip()
                    await asyncio.sleep(random.uniform(5, 10))
                try:
                    await ctx.close()
                except Exception:
                    pass
                ctx, page = await new_context_page()
                # Szybki test połączenia przez proxy
                try:
                    resp = await page.goto(BASE_URL, wait_until="domcontentloaded", timeout=20000)
                    if resp and resp.status < 500:
                        print(f"  [proxy OK po próbie {attempt}]")
                        return True
                except Exception:
                    pass
            return False

        for idx, url in enumerate(todo, 1):
            # ── Rotacja IP ──────────────────────────────────────────────────
            if ROTATE_IP_EVERY and idx > 1 and (idx - 1) % ROTATE_IP_EVERY == 0:
                print(f"  [rotacja IP po {ROTATE_IP_EVERY} stronach …]")
                await ctx.close()
                if PROXY_URL:
                    ok = renew_tor_ip()
                    wait = random.uniform(4, 8)
                    print(f"  [NEWNYM {'OK' if ok else 'BŁĄD'}, czekam {wait:.0f}s na nowy obwód]")
                    await asyncio.sleep(wait)
                ctx, page = await new_context_page()

            # ── Pobieranie strony ────────────────────────────────────────────
            local  = url_to_local_path(url)
            label  = url.replace(BASE_URL, "")
            ok     = await mirror_page(page, url, local)

            if ok:
                completed.add(url)
                consecutive_proxy_errors = 0
                if idx % 10 == 0 or idx == len(todo):
                    PROGRESS_FILE.write_text(
                        json.dumps(sorted(completed), indent=2), encoding="utf-8"
                    )
                status = "OK"
            else:
                errors += 1
                status = "BŁĄD"

                # ── Wykrywanie awarii proxy ──────────────────────────────────
                # Sprawdź czy ostatni błąd to zerwane proxy (nie timeout strony)
                last_err = getattr(page, "_last_nav_error", "")
                is_proxy_err = "ERR_PROXY_CONNECTION_FAILED" in last_err or "ERR_TUNNEL_CONNECTION_FAILED" in last_err
                if is_proxy_err:
                    consecutive_proxy_errors += 1
                else:
                    consecutive_proxy_errors = 0  # timeout/inny błąd – reset licznika proxy
                    if consecutive_proxy_errors >= 2:
                        PROGRESS_FILE.write_text(
                            json.dumps(sorted(completed), indent=2), encoding="utf-8"
                        )
                        recovered = await recover_proxy()
                        if not recovered:
                            print(f"\n  [KRYTYCZNY: proxy niedostępne po {MAX_PROXY_RETRIES} próbach – zatrzymuję]")
                            print(f"  Uruchom Tor Browser i wznów skrypt od nowa.")
                            await ctx.close()
                            await browser.close()
                            return
                        consecutive_proxy_errors = 0
                        # Ponów bieżącą stronę od razu po odzyskaniu proxy
                        ok2 = await mirror_page(page, url, local)
                        if ok2:
                            completed.add(url)
                            errors -= 1
                            status = "OK (ponowione)"
                        remaining = len(todo) - idx
                        eta = estimate_time(remaining) if remaining else "0h"
                        print(f"[{idx}/{len(todo)}] {status}  {label}  (pozostało: {eta})")
                        continue  # pomiń ludzkie opóźnienie po awarii proxy

            # ── Ludzkie opóźnienie ───────────────────────────────────────────
            delay     = human_delay()
            remaining = len(todo) - idx
            eta       = estimate_time(remaining) if remaining else "0h"
            print(f"[{idx}/{len(todo)}] {status}  {label}  (pauza: {fmt_delay(delay)}, pozostało: {eta})")

            if idx < len(todo):
                await asyncio.sleep(delay)

        await ctx.close()
        await browser.close()

    PROGRESS_FILE.write_text(json.dumps(sorted(completed), indent=2), encoding="utf-8")
    print(f"\nGotowe! Błędów: {errors}/{len(todo)}")
    homepage = OUTPUT_DIR / "index.html"
    if homepage.exists():
        print(f"Otwórz w przeglądarce: {homepage.resolve()}")
    else:
        print(f"Katalog wynikowy: {OUTPUT_DIR.resolve()}")


if __name__ == "__main__":
    import threading

    _exc = [None]

    def _run():
        if sys.platform == "win32":
            loop = asyncio.ProactorEventLoop()
        else:
            loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            loop.run_until_complete(main())
        except Exception as e:
            _exc[0] = e
        finally:
            loop.close()

    t = threading.Thread(target=_run, daemon=True)
    t.start()
    t.join()
    if _exc[0]:
        raise _exc[0]
