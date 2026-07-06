#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generuje test_katalog.html z danych z shop/Artikel/ (max 5 plików).
Użycie: python generate_katalog.py
"""

import json
import re
import html as html_mod
from pathlib import Path
from bs4 import BeautifulSoup

BASE_DIR   = Path(__file__).parent
ARTIKEL    = BASE_DIR / "shop" / "Artikel"
OUTPUT     = BASE_DIR / "test_katalog.html"
MAX_FILES  = 5

# alt-tekst obrazka koloru → (polska etykieta, kolor tła, kolor tekstu)
COLOR_RULES = [
    ("TOBK", "Czarny",   "#1e293b", "#f8fafc"),
    ("BK",   "Czarny",   "#1e293b", "#f8fafc"),
    ("TOMA", "Magenta",  "#c026d3", "#ffffff"),
    ("MA",   "Magenta",  "#c026d3", "#ffffff"),
    ("TOYE", "Żółty",    "#a16207", "#fef08a"),
    ("YE",   "Żółty",    "#a16207", "#fef08a"),
    ("TOGE", "Żółty",    "#a16207", "#fef08a"),
    ("GE",   "Żółty",    "#a16207", "#fef08a"),
    ("CY",   "Cyan",     "#0369a1", "#e0f2fe"),
    ("CL",   "Kolor",    "#7c3aed", "#ede9fe"),
    ("CO",   "Kolor",    "#7c3aed", "#ede9fe"),
]

def get_color(alt):
    if not alt:
        return ("", "", "", "")
    a = alt.upper().replace(".JPG","").replace(".PNG","")
    for key, label, bg, fg in COLOR_RULES:
        if key in a:
            return (label, bg, fg, key)
    return ("", "", "", "")


def get_avail(ampel_img):
    if not ampel_img:
        return ("—", "#94a3b8")
    src   = ampel_img.get("src", "").lower()
    alt   = (ampel_img.get("alt", "") or "").lower()
    title = (ampel_img.get("data-original-title", "") or "").lower()
    text  = alt or title

    if "ampel_gr" in src or ("lieferbar" in text and "nicht" not in text and "zulauf" not in text):
        return ("lieferbar", "#22c55e")
    if "ampel_or" in src or "zulauf" in text or "geordert" in text:
        return ("im Zulauf", "#f97316")
    if "ampel_ge" in src or "eingeschr" in text:
        return ("eingeschränkt", "#eab308")
    if "ampel_rt" in src or "nicht lieferbar" in text:
        return ("nicht lieferbar", "#ef4444")
    return ("unbekannt", "#94a3b8")


def parse_file(path):
    text = path.read_text(encoding="utf-8", errors="replace")
    soup = BeautifulSoup(text, "html.parser")

    name = brand = code = brutto = ""

    # --- JSON-LD Product ---
    for tag in soup.find_all("script", type="application/ld+json"):
        try:
            data = json.loads(tag.string or "")
            if isinstance(data, dict) and data.get("@type") == "Product":
                name  = data.get("name", "")
                brand = (data.get("brand") or {}).get("name", "")
                code  = data.get("mpn", "")
                raw   = (data.get("offers") or {}).get("price", "")
                if raw:
                    brutto = f"{float(raw):.2f}".replace(".", ",") + " €"
                break
        except Exception:
            pass

    # --- HTML-fallback: name ---
    if not name:
        h1 = soup.find("h1")
        name = h1.get_text(" ", strip=True) if h1 else path.stem

    # --- HTML-fallback: brand ---
    if not brand:
        img = soup.find("img", class_="herst_resize")
        if img:
            brand = img.get("alt", "").replace(" Herstellerlogo", "").strip()

    # --- HTML-fallback: code ---
    if not code:
        strong = soup.find("strong", string=re.compile(r"\bCode\b"))
        if strong:
            row = strong.find_parent("div", class_=re.compile(r"\brow\b"))
            if row:
                nxt = row.find_next_sibling("div", class_=re.compile(r"\brow\b"))
                if nxt:
                    sp = nxt.find("span")
                    if sp:
                        code = sp.get_text(" ", strip=True)

    # --- HTML-fallback: brutto ---
    if not brutto:
        sp = soup.find("span", itemprop="price")
        if sp:
            brutto = re.sub(r"[(*)]", "", sp.get_text(strip=True)).strip()

    # --- Netto ---
    sp = soup.find("span", id="preis")
    netto = sp.get_text(strip=True) if sp else ""

    # --- Kolor ---
    cimg = soup.find("img", class_="colorCodeImage")
    color_label, color_bg, color_fg, _ = get_color(cimg.get("alt", "") if cimg else "")

    # --- Liczba stron ---
    pd = soup.find("div", class_="biggerDetails")
    pages = pd.get_text(strip=True) if pd else ""

    # --- Dostępność ---
    avail_text, avail_dot = get_avail(soup.find("img", class_="ampel"))

    return dict(
        name=name, brand=brand, code=code,
        color_label=color_label, color_bg=color_bg, color_fg=color_fg,
        pages=pages, netto=netto, brutto=brutto,
        avail_text=avail_text, avail_dot=avail_dot,
    )


def esc(s):
    return html_mod.escape(str(s))


def make_card(p):
    search = f"{p['name']} {p['brand']} {p['code']} {p['color_label']}".lower()

    badge = ""
    if p["color_label"]:
        badge = (f'<span class="badge" '
                 f'style="background:{p["color_bg"]};color:{p["color_fg"]}">'
                 f'{esc(p["color_label"])}</span>')

    pages_html = (f'<div class="pages">Strony: {esc(p["pages"])}</div>'
                  if p["pages"] else "")

    return f"""\
  <article class="card" data-search="{esc(search)}">
    <div class="card-top">{badge}</div>
    <div class="product-name">{esc(p["name"])}</div>
    <div class="brand">{esc(p["brand"])}</div>
    <div class="price-brutto">{esc(p["brutto"])}</div>
    <div class="price-netto">netto: {esc(p["netto"])}</div>
    {pages_html}
    <div class="meta">
      <span class="dot" style="background:{p["avail_dot"]}"
            title="{esc(p["avail_text"])}"></span>
      <span class="avail">{esc(p["avail_text"])}</span>
      <code class="code">{esc(p["code"])}</code>
    </div>
  </article>"""


CSS = """\
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
     background:#f1f5f9;color:#1e293b;min-height:100vh}
header{background:#04B4AE;color:#fff;padding:1.1rem 2rem;
       display:flex;align-items:baseline;gap:1rem;flex-wrap:wrap}
header h1{font-size:1.35rem;font-weight:700}
header p{font-size:.82rem;opacity:.85}
.search-wrap{padding:1.25rem 2rem}
#search{width:100%;max-width:500px;padding:.6rem 1rem;
        border:2px solid #cbd5e1;border-radius:8px;font-size:1rem;
        background:#fff;outline:none;transition:border-color .15s}
#search:focus{border-color:#04B4AE;box-shadow:0 0 0 3px rgba(4,180,174,.15)}
.grid{display:flex;flex-wrap:wrap;gap:1.25rem;
      padding:0 2rem 2.5rem;align-items:start}
.card{background:#fff;border-radius:12px;
      box-shadow:0 1px 4px rgba(0,0,0,.08),0 4px 14px rgba(0,0,0,.05);
      padding:1.2rem;flex:1 1 230px;max-width:310px;
      display:flex;flex-direction:column;gap:.45rem;
      transition:box-shadow .15s,transform .15s}
.card:hover{box-shadow:0 4px 16px rgba(4,180,174,.22),0 1px 4px rgba(0,0,0,.06);
            transform:translateY(-2px)}
.card.hidden{display:none!important}
.card-top{min-height:1.6rem}
.badge{display:inline-block;padding:.22rem .65rem;border-radius:999px;
       font-size:.72rem;font-weight:700;letter-spacing:.03em}
.product-name{font-size:.95rem;font-weight:600;line-height:1.35;color:#0f172a}
.brand{font-size:.77rem;color:#64748b;text-transform:uppercase;letter-spacing:.06em}
.price-brutto{font-size:1.25rem;font-weight:800;color:#0f172a;margin-top:.15rem}
.price-netto{font-size:.78rem;color:#64748b}
.pages{font-size:.78rem;color:#94a3b8}
.meta{display:flex;align-items:center;gap:.45rem;margin-top:.3rem;flex-wrap:wrap}
.dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;display:inline-block}
.avail{font-size:.77rem;color:#475569}
.code{font-size:.7rem;color:#94a3b8;margin-left:auto;
      font-family:ui-monospace,monospace;word-break:break-all}
#empty{padding:1.5rem 2rem;color:#94a3b8;font-size:.95rem;display:none}
@media(max-width:600px){
  .search-wrap,.grid{padding-left:1rem;padding-right:1rem}
  .card{max-width:100%}
}"""

JS = """\
(function(){
  var inp   = document.getElementById('search');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var empty = document.getElementById('empty');
  function filter(){
    var q = inp.value.toLowerCase().trim();
    var n = 0;
    cards.forEach(function(c){
      var m = !q || (c.dataset.search||'').indexOf(q) !== -1;
      c.classList.toggle('hidden', !m);
      if(m) n++;
    });
    empty.style.display = (n===0 && q) ? 'block' : 'none';
  }
  inp.addEventListener('input', filter);
  inp.addEventListener('search', filter);
})();"""


def main():
    all_files = sorted(ARTIKEL.glob("*.html"))
    # Preferuj tonery i tusze; reszta jako uzupełnienie
    PRIO = ("Toner", "Tinte", "Farbband", "Nylonband")
    prio  = [f for f in all_files if any(k in f.name for k in PRIO)]
    rest  = [f for f in all_files if f not in prio]
    files = (prio + rest)[:MAX_FILES]
    if not files:
        print(f"Brak plików HTML w {ARTIKEL}")
        return

    products = []
    for f in files:
        try:
            p = parse_file(f)
            products.append(p)
            print(f"  OK  {f.name}")
            print(f"         {p['name']} | {p['brand']} | {p['brutto']} | {p['avail_text']}")
        except Exception as e:
            print(f"  ERR {f.name}: {e}")

    cards_html = "\n".join(make_card(p) for p in products)
    n = len(products)

    doc = f"""<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Katalog – Tonerzentrale</title>
<style>
{CSS}
</style>
</head>
<body>
<header>
  <h1>Tonerzentrale – Katalog</h1>
  <p>{n} produktów &nbsp;·&nbsp; offline mirror</p>
</header>
<div class="search-wrap">
  <input id="search" type="search"
         placeholder="Szukaj produktu, producenta, kodu..."
         autocomplete="off" spellcheck="false">
</div>
<div class="grid" id="grid">
{cards_html}
</div>
<p id="empty">Brak wyników dla podanej frazy.</p>
<script>
{JS}
</script>
</body>
</html>
"""

    OUTPUT.write_text(doc, encoding="utf-8")
    print(f"\nGotowe: {OUTPUT}")


if __name__ == "__main__":
    main()
