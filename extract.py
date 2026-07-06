#!/usr/bin/env python3
"""
extract.py – wyciąga dane z pobranych stron HTML i buduje relacyjną bazę SQLite.

Schemat:
    producenci       – HP, Canon, Epson, …
    tonery           – produkt z atrybutami → producent
    drukarki         – modele drukarek → producent
    kompatybilnosc   – toner ↔ drukarka (many-to-many)

Użycie:
    python extract.py              # buduje offline_mirror/tonerzentrale.db
    python extract.py --csv        # dodatkowo eksportuje CSV
    python extract.py --reset      # usuwa stary DB i buduje od nowa
"""

import csv
import re
import sqlite3
import sys
from pathlib import Path

from bs4 import BeautifulSoup

INPUT_DIR = Path("offline_mirror/shop/Artikel")
DB_PATH   = Path("offline_mirror/tonerzentrale.db")

# ─── Schemat bazy ─────────────────────────────────────────────────────────────
SCHEMA = """
CREATE TABLE IF NOT EXISTS producenci (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    nazwa TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS drukarki (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    nazwa        TEXT NOT NULL UNIQUE,
    producent_id INTEGER REFERENCES producenci(id)
);

CREATE TABLE IF NOT EXISTS tonery (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nazwa           TEXT,
    kod_producenta  TEXT,
    ean             TEXT,
    strony          INTEGER,
    kolor           TEXT,
    typ             TEXT,          -- Original / Rebuilt / Kompatibel
    cena_netto      REAL,          -- cena bez VAT (€)
    cena_brutto     REAL,          -- cena z VAT (€)
    dostepnosc      TEXT,          -- lieferbar / eingeschraenkt / nicht lieferbar
    ampel_kolor     TEXT,          -- gruen / gelb / rot
    producent_id    INTEGER REFERENCES producenci(id),
    plik_html       TEXT UNIQUE
);

CREATE TABLE IF NOT EXISTS kompatybilnosc (
    toner_id    INTEGER NOT NULL REFERENCES tonery(id),
    drukarka_id INTEGER NOT NULL REFERENCES drukarki(id),
    PRIMARY KEY (toner_id, drukarka_id)
);

CREATE INDEX IF NOT EXISTS idx_kompatybilnosc_drukarka ON kompatybilnosc(drukarka_id);
CREATE INDEX IF NOT EXISTS idx_tonery_producent        ON tonery(producent_id);
CREATE INDEX IF NOT EXISTS idx_drukarki_producent      ON drukarki(producent_id);
"""
# ──────────────────────────────────────────────────────────────────────────────

KOLOR_SLOWA = {
    "schwarz": "Czarny", "black": "Czarny",
    "cyan":    "Cyan",
    "magenta": "Magenta",
    "gelb":    "Żółty",  "yellow": "Żółty",
    "rot":     "Czerwony",
    "blau":    "Niebieski",
    "grau":    "Szary",
}

ZNANE_MARKI = [
    "HP", "Canon", "Epson", "Brother", "Ricoh", "Lexmark", "Xerox",
    "Samsung", "OKI", "Sharp", "Kyocera", "Konica-Minolta", "Toshiba",
    "Triumph-Adler", "UTAX", "Develop", "Olivetti", "Dell", "OCE",
    "Risograph", "Primera", "Printronix", "Tally",
]


def wykryj_kolor(tekst: str) -> str:
    t = tekst.lower()
    for de, pl in KOLOR_SLOWA.items():
        if de in t:
            return pl
    return ""


def wykryj_marke_drukarki(nazwa: str) -> str:
    """Próbuje wyciągnąć markę z nazwy drukarki, np. 'HP LaserJet 1010' → 'HP'."""
    for marka in ZNANE_MARKI:
        if nazwa.lower().startswith(marka.lower()):
            return marka
    # Pierwsze słowo jako fallback
    return nazwa.split()[0] if nazwa else ""


def parsuj_strony(tekst: str):
    """Wyciąga liczbę stron z tekstu, np. '2.000' lub '2000' → 2000."""
    m = re.search(r"\d[\d.,]*", tekst)
    if not m:
        return None
    cleaned = m.group().replace(".", "").replace(",", "")
    return int(cleaned) if cleaned else None


def parsuj_cene(tekst: str):
    """Zamień '59,30 €' lub '(70,57 € *)' → 59.30"""
    m = re.search(r"(\d+),(\d{2})", tekst)
    if not m:
        return None
    return float(f"{m.group(1)}.{m.group(2)}")


def parsuj_lieferampel(soup) -> tuple:
    """Zwraca (dostepnosc_tekst, kolor) z img.ampel."""
    img = soup.find("img", class_="ampel")
    if not img:
        return ("", "")
    alt = img.get("alt", "").strip()          # np. "lieferbar"
    src = img.get("src", "").lower()
    if "ampel_gr" in src:
        kolor = "gruen"
    elif "ampel_ge" in src:
        kolor = "gelb"
    elif "ampel_ro" in src:
        kolor = "rot"
    else:
        kolor = ""
    return (alt, kolor)


def parsuj_strone(html_path: Path) -> dict | None:
    """Parsuje jeden plik HTML i zwraca słownik z danymi."""
    try:
        html = html_path.read_text(encoding="utf-8", errors="replace")
    except Exception:
        return None

    soup = BeautifulSoup(html, "html.parser")

    # ── Tytuł / nazwa produktu ────────────────────────────────────────────────
    h1 = soup.find("h1")
    nazwa = h1.get_text(strip=True) if h1 else html_path.stem

    # ── Atrybuty (lista <li> z parami klucz: wartość) ─────────────────────────
    atrybuty: dict[str, str] = {}
    for li in soup.find_all("li"):
        tekst = li.get_text(separator=" ", strip=True)
        if ":" in tekst and len(tekst) < 300:
            k, _, v = tekst.partition(":")
            atrybuty[k.strip().lower()] = v.strip()

    producent    = atrybuty.get("hersteller", "")
    kod          = atrybuty.get("hersteller artnr.", atrybuty.get("hersteller artnr", ""))
    ean          = atrybuty.get("ean", "")
    strony_tekst = atrybuty.get("seitenleistung bei 5% deckung nach iso bis zu", "")
    strony       = parsuj_strony(strony_tekst) if strony_tekst else None
    kolor        = wykryj_kolor(nazwa)
    typ          = atrybuty.get("art", "")   # Original / Rebuilt / Kompatibel

    # Cena netto i brutto z div.infoBoxContent
    cena_netto = cena_brutto = None
    info_box = soup.find(class_="infoBoxContent")
    if info_box:
        spans = [s.get_text(strip=True) for s in info_box.find_all("span")
                 if re.search(r"\d+,\d{2}", s.get_text())]
        ceny = [parsuj_cene(s) for s in spans if parsuj_cene(s) is not None]
        if len(ceny) >= 1:
            cena_netto = ceny[0]
        if len(ceny) >= 2:
            cena_brutto = ceny[1]

    # Lieferampel
    dostepnosc, ampel_kolor = parsuj_lieferampel(soup)

    # ── Sekcja kompatybilnych drukarek ────────────────────────────────────────
    drukarki: list[str] = []
    compat_node = soup.find(string=lambda t: t and "Kompatible Drucker" in t)
    if compat_node:
        sekcja = compat_node.find_parent()
        # Idź w górę dopóki nie znajdziesz kontenera z linkami
        for _ in range(6):
            if sekcja and sekcja.find_all("a"):
                break
            if sekcja:
                sekcja = sekcja.find_parent()
        if sekcja:
            drukarki = [
                a.get_text(strip=True)
                for a in sekcja.find_all("a")
                if a.get_text(strip=True)
            ]

    return {
        "plik":         html_path.name,
        "nazwa":        nazwa,
        "producent":    producent,
        "kod":          kod,
        "ean":          ean,
        "strony":       strony,
        "kolor":        kolor,
        "typ":          typ,
        "cena_netto":   cena_netto,
        "cena_brutto":  cena_brutto,
        "dostepnosc":   dostepnosc,
        "ampel_kolor":  ampel_kolor,
        "drukarki":     drukarki,
    }


def get_or_create_producent(cur, nazwa: str) -> int:
    nazwa = nazwa.strip() or "Nieznany"
    cur.execute("SELECT id FROM producenci WHERE nazwa = ?", (nazwa,))
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute("INSERT INTO producenci(nazwa) VALUES (?)", (nazwa,))
    return cur.lastrowid


def get_or_create_drukarka(cur, nazwa: str) -> int:
    cur.execute("SELECT id FROM drukarki WHERE nazwa = ?", (nazwa,))
    row = cur.fetchone()
    if row:
        return row[0]
    marka = wykryj_marke_drukarki(nazwa)
    prod_id = get_or_create_producent(cur, marka) if marka else None
    cur.execute("INSERT INTO drukarki(nazwa, producent_id) VALUES (?, ?)", (nazwa, prod_id))
    return cur.lastrowid


def buduj_baze(reset=False):
    if reset and DB_PATH.exists():
        DB_PATH.unlink()
        print("Usunięto stary DB.")

    con = sqlite3.connect(DB_PATH)
    cur = con.cursor()
    cur.executescript(SCHEMA)
    con.commit()

    pliki = sorted(INPUT_DIR.glob("*.html"))
    if not pliki:
        print(f"Brak plików HTML w {INPUT_DIR}")
        print("Najpierw uruchom mirror.py żeby pobrać strony produktów.")
        con.close()
        return

    # Pobierz już przetworzone pliki (wznawianie)
    cur.execute("SELECT plik_html FROM tonery")
    juz = {r[0] for r in cur.fetchall()}
    todo = [p for p in pliki if p.name not in juz]

    print(f"Plików HTML: {len(pliki)}  |  do przetworzenia: {len(todo)}  |  już w DB: {len(juz)}")
    if not todo:
        print("Wszystko już w bazie. Użyj --reset żeby przebudować.")
        con.close()
        return

    ok = blad = 0
    for i, path in enumerate(todo, 1):
        dane = parsuj_strone(path)
        if not dane:
            blad += 1
            continue

        prod_id = get_or_create_producent(cur, dane["producent"])

        cur.execute("""
            INSERT OR IGNORE INTO tonery
              (nazwa, kod_producenta, ean, strony, kolor, typ,
               cena_netto, cena_brutto, dostepnosc, ampel_kolor,
               producent_id, plik_html)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            dane["nazwa"], dane["kod"], dane["ean"],
            dane["strony"], dane["kolor"], dane["typ"],
            dane["cena_netto"], dane["cena_brutto"],
            dane["dostepnosc"], dane["ampel_kolor"],
            prod_id, dane["plik"],
        ))
        toner_id = cur.lastrowid or cur.execute(
            "SELECT id FROM tonery WHERE plik_html = ?", (dane["plik"],)
        ).fetchone()[0]

        for drukarka_nazwa in dane["drukarki"]:
            druk_id = get_or_create_drukarka(cur, drukarka_nazwa)
            cur.execute(
                "INSERT OR IGNORE INTO kompatybilnosc(toner_id, drukarka_id) VALUES (?, ?)",
                (toner_id, druk_id),
            )

        ok += 1

        if i % 500 == 0 or i == len(todo):
            con.commit()
            print(f"  [{i}/{len(todo)}] OK: {ok}  Błąd: {blad}")

    con.commit()
    con.close()

    print(f"\nBaza zapisana: {DB_PATH.resolve()}")
    podaj_statystyki()


def podaj_statystyki():
    con = sqlite3.connect(DB_PATH)
    cur = con.cursor()
    print("\n--- Statystyki ---")
    for label, sql in [
        ("Producenci",       "SELECT COUNT(*) FROM producenci"),
        ("Tonery",           "SELECT COUNT(*) FROM tonery"),
        ("Drukarki",         "SELECT COUNT(*) FROM drukarki"),
        ("Powiązania",       "SELECT COUNT(*) FROM kompatybilnosc"),
    ]:
        n = cur.execute(sql).fetchone()[0]
        print(f"  {label:<16} {n:>7,}")

    print("\nTop 5 tonerów (najbardziej kompatybilnych):")
    rows = cur.execute("""
        SELECT t.nazwa, COUNT(k.drukarka_id) AS n
        FROM tonery t JOIN kompatybilnosc k ON t.id = k.toner_id
        GROUP BY t.id ORDER BY n DESC LIMIT 5
    """).fetchall()
    for nazwa, n in rows:
        print(f"  {n:>4}x  {nazwa}")

    con.close()


def eksportuj_csv():
    con = sqlite3.connect(DB_PATH)

    eksporty = {
        "producenci.csv": "SELECT id, nazwa FROM producenci ORDER BY nazwa",
        "tonery.csv":     """
            SELECT t.id, t.nazwa, t.kod_producenta, t.ean, t.strony, t.kolor,
                   t.typ, t.cena_netto, t.cena_brutto, t.dostepnosc, t.ampel_kolor,
                   p.nazwa AS producent
            FROM tonery t LEFT JOIN producenci p ON t.producent_id = p.id
            ORDER BY p.nazwa, t.nazwa
        """,
        "drukarki.csv":   """
            SELECT d.id, d.nazwa, p.nazwa AS producent
            FROM drukarki d LEFT JOIN producenci p ON d.producent_id = p.id
            ORDER BY p.nazwa, d.nazwa
        """,
        "kompatybilnosc.csv": """
            SELECT t.kod_producenta, t.nazwa AS toner, d.nazwa AS drukarka
            FROM kompatybilnosc k
            JOIN tonery t   ON k.toner_id    = t.id
            JOIN drukarki d ON k.drukarka_id = d.id
            ORDER BY t.kod_producenta, d.nazwa
        """,
    }

    for plik, sql in eksporty.items():
        sciezka = Path("offline_mirror") / plik
        cur = con.cursor()
        cur.execute(sql)
        cols = [d[0] for d in cur.description]
        rows = cur.fetchall()
        with sciezka.open("w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow(cols)
            w.writerows(rows)
        print(f"  Eksport: {sciezka}  ({len(rows):,} wierszy)")

    con.close()


if __name__ == "__main__":
    args = sys.argv[1:]
    reset = "--reset" in args
    csv_export = "--csv" in args

    buduj_baze(reset=reset)

    if csv_export:
        print("\nEksport CSV …")
        eksportuj_csv()

    print("\nPrzykładowe zapytania SQL:")
    print('  sqlite3 offline_mirror/tonerzentrale.db')
    print('  -- Drukarki kompatybilne z HP Q2612A:')
    print('  SELECT d.nazwa FROM kompatybilnosc k')
    print('    JOIN tonery t ON k.toner_id=t.id')
    print('    JOIN drukarki d ON k.drukarka_id=d.id')
    print("    WHERE t.kod_producenta LIKE '%Q2612A%';")
    print()
    print('  -- Tonery do HP LaserJet 1020:')
    print('  SELECT t.nazwa, t.kod_producenta FROM kompatybilnosc k')
    print('    JOIN drukarki d ON k.drukarka_id=d.id')
    print('    JOIN tonery t ON k.toner_id=t.id')
    print("    WHERE d.nazwa LIKE '%LaserJet 1020%';")
