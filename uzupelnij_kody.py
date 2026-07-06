#!/usr/bin/env python3
"""
uzupelnij_kody.py – uzupełnia tonery.kod_producenta dla 3 086 produktów
bez kodu, wyciągając MPN z pliku HTML.

Źródła (priorytet malejący):
  1. JSON-LD <script type="application/ld+json"> → pole "mpn"
  2. <li> zawierające "Hersteller ArtNr" → wartość po ":"
  3. itemprop="mpn" w dowolnym tagu

Użycie:
    python uzupelnij_kody.py              # pełny przebieg
    python uzupelnij_kody.py --dry-run    # tylko raport, bez zapisu do DB
"""

import json
import re
import sqlite3
import sys
from pathlib import Path

from bs4 import BeautifulSoup

DB_PATH   = Path("offline_mirror/tonerzentrale.db")
SHOP_DIR  = Path("offline_mirror/shop/Artikel")
LIST_FILE = Path("brakujace_kody_lista.txt")
LOG_FILE  = Path("uzupelnij_kody.log")


def is_not_found_page(html: str) -> bool:
    return "__sumaopt::title__" in html or "__xxpath__" in html


def extract_mpn(soup: BeautifulSoup) -> str | None:
    # 1. JSON-LD Product.mpn (najbardziej niezawodne)
    for sc in soup.find_all("script", type="application/ld+json"):
        try:
            d = json.loads(sc.string or "")
            if isinstance(d, dict) and d.get("@type") == "Product":
                mpn = (d.get("mpn") or "").strip()
                if mpn:
                    return mpn
        except Exception:
            continue

    # 2. <li> z "Hersteller ArtNr"
    for li in soup.find_all("li"):
        t = li.get_text(separator=" ", strip=True)
        if "hersteller" in t.lower() and "art" in t.lower() and ":" in t:
            val = t.split(":", 1)[1].strip()
            if val:
                return val

    # 3. itemprop="mpn"
    tag = soup.find(attrs={"itemprop": "mpn"})
    if tag:
        val = tag.get_text(strip=True)
        if val:
            return val

    # 4. Kod alfanumeryczny z tytułu strony (fallback dla drukarek/akcesoriów)
    #    Wzorzec: ciąg wielkich liter+cyfr (np. "870B6110C223NL1", "97004462")
    #    min 6 znaków, bez spacji – żeby nie łapać zwykłych słów
    title_tag = soup.find("title")
    if title_tag:
        title_text = title_tag.get_text(strip=True)
        # Znajdź token wyglądający jak numer katalogowy (litery+cyfry, ≥6 znaków)
        tokens = re.split(r"[\s|–\-]+", title_text)
        for token in tokens:
            clean = token.strip(".,")
            if re.fullmatch(r"[A-Z0-9][A-Z0-9\-]{5,}", clean):
                return clean

    return None


def main():
    dry_run = "--dry-run" in sys.argv

    if not LIST_FILE.exists():
        print(f"Brak pliku listy: {LIST_FILE}")
        sys.exit(1)

    files = [
        line.strip()
        for line in LIST_FILE.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    print(f"Plików do przetworzenia: {len(files):,}")
    if dry_run:
        print("TRYB: dry-run (brak zapisu do bazy)\n")

    con = sqlite3.connect(DB_PATH)
    cur = con.cursor()

    ok = empty = errors = missing = 0
    log_lines: list[str] = []

    for idx, filename in enumerate(files, 1):
        path = SHOP_DIR / filename

        if not path.exists():
            msg = f"BRAK_PLIKU: {filename}"
            log_lines.append(msg)
            missing += 1
            if idx % 200 == 0:
                print(f"  [{idx}/{len(files)}] OK:{ok} EMPTY:{empty} BRAK:{missing} ERR:{errors}")
            continue

        try:
            html = path.read_text(encoding="utf-8", errors="replace")

            if is_not_found_page(html):
                msg = f"SKIP_404: {filename}"
                log_lines.append(msg)
                empty += 1
                continue

            soup = BeautifulSoup(html, "html.parser")
            mpn  = extract_mpn(soup)

            if mpn:
                if not dry_run:
                    cur.execute(
                        "UPDATE tonery SET kod_producenta = ? WHERE plik_html = ?",
                        (mpn, filename),
                    )
                msg = f"OK: {filename} | {mpn}"
                ok += 1
            else:
                msg = f"EMPTY: {filename}"
                empty += 1

        except Exception as exc:
            msg = f"ERROR: {filename} | {exc}"
            errors += 1

        log_lines.append(msg)

        if idx % 500 == 0 or idx == len(files):
            if not dry_run:
                con.commit()
            print(f"  [{idx}/{len(files)}] OK:{ok} EMPTY:{empty} BRAK:{missing} ERR:{errors}")

    con.close()

    LOG_FILE.write_text("\n".join(log_lines), encoding="utf-8")

    total = len(files)
    print("\n" + "=" * 60)
    print("PODSUMOWANIE:")
    print(f"  Zaktualizowano : {ok:>6,}  ({ok/total*100:.1f}%)")
    print(f"  Nie znaleziono : {empty:>6,}  ({empty/total*100:.1f}%)")
    print(f"  Brak pliku HTML: {missing:>6,}  ({missing/total*100:.1f}%)")
    print(f"  Błędy          : {errors:>6,}")
    print(f"\nLog zapisany: {LOG_FILE.resolve()}")
    if dry_run:
        print("UWAGA: dry-run — baza NIE została zmieniona.")
    print("=" * 60)


if __name__ == "__main__":
    main()
