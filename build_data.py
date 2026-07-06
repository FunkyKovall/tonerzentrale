#!/usr/bin/env python3
"""
build_data.py – parsuje offline_mirror/shop/Artikel/*.html → offline_mirror/data.json
"""

import json
import re
from pathlib import Path
from bs4 import BeautifulSoup

INPUT_DIR = Path("offline_mirror/shop/Artikel")
OUTPUT    = Path("offline_mirror/data.js")

KOLOR_MAP = {
    "TOBK": "Czarny", "TOBC": "Czarny",
    "TOCY": "Cyan",   "TOCB": "Cyan",
    "TOMA": "Magenta","TOMB": "Magenta",
    "TOYE": "Żółty",  "TOYB": "Żółty",
    "TOWH": "Biały",
    "TOCL": "Kolorowy", "TOCO": "Kolorowy",
}


def parse_price(text: str):
    m = re.search(r"(\d+)[,.](\d{2})", text)
    return float(f"{m.group(1)}.{m.group(2)}") if m else None


def get_li_value(soup, key: str) -> str:
    for li in soup.find_all("li"):
        strong = li.find("strong")
        if strong and key.lower() in strong.get_text().lower():
            text = li.get_text(separator=" ", strip=True)
            _, _, val = text.partition(":")
            return val.strip()
    return ""


def detect_kolor(soup) -> str:
    img = soup.find("img", class_="colorCodeImage")
    if not img:
        return ""
    alt = (img.get("alt") or img.get("src") or "").upper()
    for code, name in KOLOR_MAP.items():
        if code in alt:
            return name
    return ""


def detect_ampel(soup) -> tuple:
    img = soup.find("img", class_="ampel")
    if not img:
        return ("", "")
    alt = img.get("alt", "").strip()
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


def parse_file(path: Path) -> dict | None:
    try:
        html = path.read_text(encoding="utf-8", errors="replace")
    except Exception:
        return None

    if "__sumaopt::title__" in html or "__xxpath__" in html:
        return None  # niezrenderowana strona "nie znaleziono"

    soup = BeautifulSoup(html, "html.parser")

    h1 = soup.find("h1")
    nazwa = h1.get_text(strip=True) if h1 else path.stem

    producent  = get_li_value(soup, "Hersteller:")
    typ        = get_li_value(soup, "Art:")
    kod_prod   = get_li_value(soup, "Hersteller ArtNr")
    ean        = get_li_value(soup, "EAN:")
    strony_txt = get_li_value(soup, "Seitenleistung")

    strony = None
    if strony_txt:
        m = re.search(r"[\d.]+", strony_txt)
        if m:
            strony = int(m.group().replace(".", ""))

    # ReTec kod (span.artNumber)
    art_span = soup.find("span", class_="artNumber")
    kod = art_span.get_text(strip=True) if art_span else ""

    # Ceny
    preis_span = soup.find("span", id="preis")
    cena_netto = parse_price(preis_span.get_text()) if preis_span else None

    vat_span = soup.find("span", class_="vat")
    cena_brutto = None
    if vat_span:
        inner = vat_span.find("span", attrs={"content": True})
        if inner:
            try:
                cena_brutto = float(inner["content"])
            except ValueError:
                cena_brutto = parse_price(inner.get_text())

    seitenpreis = None
    if cena_netto and strony and strony > 0:
        seitenpreis = round(cena_netto / strony * 100, 1)

    kolor              = detect_kolor(soup)
    dostepnosc, ampel  = detect_ampel(soup)

    # Kompatybilne drukarki
    box = soup.find("div", class_="tz-printer-box")
    drukarki = []
    if box:
        drukarki = [a.get_text(strip=True) for a in box.find_all("a") if a.get_text(strip=True)]

    return {
        "id":              path.stem,
        "nazwa":           nazwa,
        "producent":       producent,
        "typ":             typ,
        "kod":             kod,
        "kod_prod":        kod_prod,
        "ean":             ean,
        "kolor":           kolor,
        "strony":          strony,
        "seitenpreis_cent": seitenpreis,
        "cena_netto":      cena_netto,
        "cena_brutto":     cena_brutto,
        "dostepnosc":      dostepnosc,
        "ampel":           ampel,
        "drukarki":        drukarki,
    }


def main():
    pliki = sorted(INPUT_DIR.glob("*.html"))
    if not pliki:
        print(f"Brak plików HTML w {INPUT_DIR}")
        return

    print(f"Parsowanie {len(pliki)} plików …")
    tonery = []
    bledy  = 0
    for p in pliki:
        dane = parse_file(p)
        if dane:
            tonery.append(dane)
        else:
            bledy += 1

    js = "window.TONER_DATA = " + json.dumps({"tonery": tonery}, ensure_ascii=False) + ";"
    OUTPUT.write_text(js, encoding="utf-8")
    print(f"Zapisano {len(tonery)} produktów → {OUTPUT}  (błędów: {bledy})")
    print(f"Przykład: {tonery[0]['nazwa'] if tonery else '–'}")


if __name__ == "__main__":
    main()
