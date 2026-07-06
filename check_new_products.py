#!/usr/bin/env python3
"""
check_new_products.py – porównuje "Neuestes Verbrauchsmaterial" ze stron marek
na tonerzentrale.de z zawartością lokalnego mirroru.

Dla każdej marki pobiera stronę:
  https://www.tonerzentrale.de/shop/Toner-Tinten-Farbbaender/{MARKA}.html

Wyciąga linki do /Artikel/ → sprawdza czy są w lokalnym mirrorze.
Produkty których NIE MA lokalnie → to nowości.

Użycie:
    python check_new_products.py              # wyniki w konsoli + JSON
    python check_new_products.py --html       # dodatkowo generuje raport HTML
    python check_new_products.py --download   # pobiera nowe strony do Artikel/ i new/
    python check_new_products.py --html --download
"""

import json
import random
import sys

sys.stdout.reconfigure(errors="replace")
sys.stderr.reconfigure(errors="replace")
import time
import sqlite3
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import urljoin, urlparse

from curl_cffi import requests
from bs4 import BeautifulSoup

# ── Konfiguracja ──────────────────────────────────────────────────────────────
BASE_URL    = "https://www.tonerzentrale.de/shop/Toner-Tinten-Farbbaender/"
ARTIKEL_DIR  = Path("offline_mirror/shop/Artikel")
NEW_DIR      = Path("new")
DB_PATH      = Path("offline_mirror/tonerzentrale.db")
OUTPUT_JSON  = Path("new_products.json")
OUTPUT_HTML  = Path("new_products.html")

ARTIKEL_BASE_URL = "https://www.tonerzentrale.de/shop/Artikel/"

REQUEST_DELAY          = 1.5   # sekundy między zapytaniami (sprawdzanie marek)
DOWNLOAD_DELAY_MIN     = 2.0   # sekundy między pobieraniem stron produktów
DOWNLOAD_DELAY_MAX     = 5.0   # (losowo z tego zakresu)
TIMEOUT                = 20

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "de-DE,de;q=0.9",
}

BRANDS = [
    "BROTHER", "CANON", "COMPUPRINT", "DELL", "DEVELOP",
    "EPSON", "HP", "KONICA-MINOLTA", "KYOCERA", "LEXMARK",
    "OCE", "OKI", "OLIVETTI", "PANASONIC", "PRIMERA",
    "PRINTRONIX", "RICOH", "RISOGRAPH", "SAMSUNG", "SHARP",
    "SIEMENS-NIXDORF", "TALLY-GENICOM", "TOSHIBA",
    "TRIUMPH-ADLER", "UTAX", "XEROX",
]
# ─────────────────────────────────────────────────────────────────────────────


def load_local_filenames() -> set[str]:
    """Zwraca zbiór nazw plików HTML w lokalnym Artikel/."""
    return {p.name for p in ARTIKEL_DIR.glob("*.html")}


def load_db_filenames() -> set[str]:
    """Zwraca plik_html z bazy — dla podwójnego sprawdzenia."""
    if not DB_PATH.exists():
        return set()
    con = sqlite3.connect(DB_PATH)
    rows = con.execute("SELECT plik_html FROM tonery").fetchall()
    con.close()
    return {r[0] for r in rows if r[0]}


def fetch_brand_page(brand: str, session) -> BeautifulSoup | None:
    url = f"{BASE_URL}{brand}.html"
    try:
        r = session.get(url, timeout=TIMEOUT)
        if r.status_code == 404:
            print(f"  [404] {brand}")
            return None
        r.raise_for_status()
        return BeautifulSoup(r.text, "html.parser")
    except Exception as exc:
        print(f"  [ERR] {brand}: {exc}")
        return None


def extract_artikel_links(soup: BeautifulSoup, brand: str) -> list[dict]:
    """
    Wyciąga wszystkie linki do /Artikel/ ze strony marki.
    Zwraca listę słowników: {filename, url, text, section}.
    """
    results = []
    seen = set()

    all_links = soup.find_all("a", href=True)
    for a in all_links:
        href = a["href"]
        # Normalizuj: może być względny lub bezwzględny
        if "/Artikel/" in href:
            # Wyciągnij nazwę pliku
            filename = href.rstrip("/").split("/")[-1]
            if not filename.endswith(".html"):
                filename += ".html"
            if filename in seen:
                continue
            seen.add(filename)

            # Pełny URL
            if href.startswith("http"):
                full_url = href
            else:
                full_url = urljoin(
                    "https://www.tonerzentrale.de/shop/Toner-Tinten-Farbbaender/",
                    href
                )

            # Sekcja (szukaj nagłówka nad linkiem)
            section = _detect_section(a, soup)

            results.append({
                "filename": filename,
                "url":      full_url,
                "text":     a.get_text(strip=True),
                "section":  section,
            })

    return results


def _detect_section(a_tag, soup) -> str:
    """Próbuje ustalić nazwę sekcji (Drucker / Verbrauchsmaterial)."""
    parent = a_tag
    for _ in range(8):
        parent = parent.parent
        if parent is None:
            break
        header = parent.find(["h2", "h3", "h4"])
        if header:
            return header.get_text(strip=True)
    return ""


def analyze_brand(brand: str, session: requests.Session,
                  local_files: set[str], db_files: set[str]) -> dict:
    print(f"  Pobieranie {brand}...", end=" ", flush=True)
    soup = fetch_brand_page(brand, session)
    if soup is None:
        return {"brand": brand, "status": "error", "links": [], "new": []}

    links = extract_artikel_links(soup, brand)
    new   = [l for l in links if l["filename"] not in local_files]

    print(f"{len(links)} linkow  ->  {len(new)} nowosci")
    return {
        "brand":   brand,
        "status":  "ok",
        "links":   links,
        "new":     new,
    }


# ── Generator HTML raportu ────────────────────────────────────────────────────

def build_html_report(results: list[dict], ts: str) -> str:
    total_new   = sum(len(r["new"]) for r in results)
    total_links = sum(len(r["links"]) for r in results)
    brands_with_new = [r for r in results if r["new"]]

    rows_html = ""
    for r in results:
        badge_cls = "badge-new" if r["new"] else "badge-ok"
        badge_txt = f"+{len(r['new'])} nowych" if r["new"] else "aktualne"
        status_icon = "🆕" if r["new"] else "✅"

        new_items_html = ""
        for item in r["new"]:
            sec = f'<span class="section">{item["section"]}</span>' if item["section"] else ""
            new_items_html += f"""
            <tr class="new-row">
              <td><a href="{item['url']}" target="_blank">{item['filename']}</a></td>
              <td>{item['text']}</td>
              <td>{sec}</td>
            </tr>"""

        rows_html += f"""
        <tr class="brand-row {'has-new' if r['new'] else ''}">
          <td>{status_icon} <strong>{r['brand']}</strong></td>
          <td>{len(r['links'])}</td>
          <td><span class="badge {badge_cls}">{badge_txt}</span></td>
        </tr>
        {new_items_html}"""

    return f"""<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tonerzentrale – Nowości</title>
<style>
*,*::before,*::after{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f1f5f9;color:#1e293b;padding:2rem}}
h1{{font-size:1.5rem;font-weight:800;color:#04B4AE;margin-bottom:.3rem}}
.meta{{color:#64748b;font-size:.85rem;margin-bottom:1.5rem}}
.stats{{display:flex;gap:1.5rem;margin-bottom:2rem;flex-wrap:wrap}}
.stat{{background:#fff;border-radius:10px;padding:1rem 1.5rem;
       box-shadow:0 1px 4px rgba(0,0,0,.08);min-width:140px;text-align:center}}
.stat strong{{display:block;font-size:2rem;font-weight:800;color:#04B4AE}}
.stat span{{font-size:.8rem;color:#64748b}}
table{{width:100%;border-collapse:collapse;background:#fff;
       border-radius:10px;overflow:hidden;
       box-shadow:0 1px 4px rgba(0,0,0,.08)}}
th{{background:#04B4AE;color:#fff;padding:.7rem 1rem;text-align:left;font-size:.85rem}}
td{{padding:.6rem 1rem;border-bottom:1px solid #f1f5f9;font-size:.85rem;vertical-align:top}}
.brand-row td:first-child{{font-size:.95rem}}
.has-new td{{background:#f0fdf4}}
.new-row td{{background:#ecfdf5;padding:.5rem 1rem .5rem 2.5rem;color:#166534;font-size:.8rem}}
.new-row td:first-child a{{color:#15803d;font-family:monospace;word-break:break-all}}
.new-row td:first-child::before{{content:"↳ "}}
.badge{{display:inline-block;padding:.2rem .6rem;border-radius:999px;font-size:.72rem;font-weight:700}}
.badge-new{{background:#dcfce7;color:#166534}}
.badge-ok{{background:#f1f5f9;color:#64748b}}
.section{{background:#e0f2fe;color:#075985;padding:.1rem .4rem;border-radius:4px;font-size:.72rem}}
a{{color:#0369a1;text-decoration:none}}
a:hover{{text-decoration:underline}}
</style>
</head>
<body>
<h1>Tonerzentrale – Analiza nowości</h1>
<div class="meta">Wygenerowano: {ts} &nbsp;·&nbsp; Sprawdzono stron marek: {len(results)}</div>
<div class="stats">
  <div class="stat"><strong>{total_new}</strong><span>Nowych produktów</span></div>
  <div class="stat"><strong>{len(brands_with_new)}</strong><span>Marek z nowościami</span></div>
  <div class="stat"><strong>{total_links}</strong><span>Linków na stronach marek</span></div>
</div>
<table>
<thead><tr><th>Marka</th><th>Linków</th><th>Status</th></tr></thead>
<tbody>
{rows_html}
</tbody>
</table>
</body>
</html>"""


# ── Pobieranie nowych stron produktów ────────────────────────────────────────

def download_new_products(new_items: list[dict], session) -> dict:
    """
    Dla każdego nowego produktu pobiera HTML z tonerzentrale.de i zapisuje:
      - offline_mirror/shop/Artikel/{filename}   (wspólna pula)
      - new/{filename}                            (tylko nowości)

    Zwraca słownik: {filename: "ok" | "skip" | "error: ..."}
    """
    NEW_DIR.mkdir(exist_ok=True)

    total   = len(new_items)
    results = {}

    print(f"\nPobieranie {total} nowych stron produktow...")

    for idx, item in enumerate(new_items, 1):
        filename = item["filename"]
        url      = item["url"]
        dest_artikel = ARTIKEL_DIR / filename
        dest_new     = NEW_DIR / filename

        # Pomijamy jeśli już w puli (nie powinno się zdarzyć, ale dla bezpieczeństwa)
        if dest_artikel.exists():
            print(f"  [{idx}/{total}] SKIP (juz istnieje): {filename}")
            results[filename] = "skip"
            # Ale kopiujemy do new/ jeśli tam jeszcze nie ma
            if not dest_new.exists():
                dest_new.write_bytes(dest_artikel.read_bytes())
                print(f"           -> skopiowano do new/")
            continue

        try:
            resp = session.get(url, timeout=TIMEOUT)
            resp.raise_for_status()
            html_bytes = resp.content

            dest_artikel.write_bytes(html_bytes)
            dest_new.write_bytes(html_bytes)

            print(f"  [{idx}/{total}] OK  {filename}  ({len(html_bytes)//1024} KB)")
            results[filename] = "ok"

        except Exception as exc:
            print(f"  [{idx}/{total}] ERR {filename}: {exc}")
            results[filename] = f"error: {exc}"

        if idx < total:
            time.sleep(random.uniform(DOWNLOAD_DELAY_MIN, DOWNLOAD_DELAY_MAX))

    ok    = sum(1 for v in results.values() if v == "ok")
    skip  = sum(1 for v in results.values() if v == "skip")
    err   = sum(1 for v in results.values() if v.startswith("error"))

    print(f"\nPobieranie zakonczone: OK={ok}  SKIP={skip}  ERR={err}")
    print(f"Pliki w new/: {len(list(NEW_DIR.glob('*.html')))}")
    return results


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    gen_html = "--html" in sys.argv
    do_download = "--download" in sys.argv

    print("Ładowanie lokalnego mirroru...")
    local_files = load_local_filenames()
    db_files    = load_db_filenames()
    print(f"  Pliki w Artikel/: {len(local_files):,}")
    print(f"  Pliki w bazie:    {len(db_files):,}")
    print()

    session = requests.Session(impersonate="chrome124")

    results = []
    print(f"Sprawdzanie {len(BRANDS)} stron marek...\n")

    for i, brand in enumerate(BRANDS, 1):
        result = analyze_brand(brand, session, local_files, db_files)
        results.append(result)
        if i < len(BRANDS):
            time.sleep(REQUEST_DELAY)

    # ── Podsumowanie ──────────────────────────────────────────────────────────
    ts = datetime.now().strftime("%Y-%m-%d %H:%M")
    all_new = [
        {"brand": r["brand"], **item}
        for r in results
        for item in r["new"]
    ]

    print()
    print("=" * 60)
    print("PODSUMOWANIE NOWOŚCI")
    print("=" * 60)

    brands_with_new = [r for r in results if r["new"]]
    if not brands_with_new:
        print("Brak nowych produktów — mirror jest aktualny.")
    else:
        for r in brands_with_new:
            print(f"\n  [{r['brand']}] — {len(r['new'])} nowych:")
            for item in r["new"]:
                sec = f" [{item['section']}]" if item["section"] else ""
                print(f"    + {item['filename']}")
                print(f"      {item['text']}{sec}")
                print(f"      {item['url']}")

    print()
    print(f"Łącznie nowych: {len(all_new)}")

    # ── Zapis JSON ────────────────────────────────────────────────────────────
    output = {
        "generated": ts,
        "summary": {
            "brands_checked":   len(results),
            "brands_with_new":  len(brands_with_new),
            "total_new":        len(all_new),
        },
        "new_products": all_new,
        "brands":        results,
    }
    OUTPUT_JSON.write_text(
        json.dumps(output, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    print(f"JSON zapisany: {OUTPUT_JSON}")

    # ── Pobieranie nowości ────────────────────────────────────────────────────
    if do_download and all_new:
        download_new_products(all_new, session)
    elif do_download and not all_new:
        print("Brak nowych produktow do pobrania.")

    # ── Zapis HTML ────────────────────────────────────────────────────────────
    if gen_html:
        html = build_html_report(results, ts)
        OUTPUT_HTML.write_text(html, encoding="utf-8")
        print(f"Raport HTML: {OUTPUT_HTML}")


if __name__ == "__main__":
    main()
