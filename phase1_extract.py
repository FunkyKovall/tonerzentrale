"""
Phase 1 – Extract image URLs from offline mirror article HTML files.
Output: download_queue.csv with columns: html_file, sku, name, image_url, filename
"""

import json
import csv
import sys
from pathlib import Path
from bs4 import BeautifulSoup

ARTICLE_DIR = Path(__file__).parent / "offline_mirror" / "shop" / "Artikel"
OUTPUT_CSV  = Path(__file__).parent / "download_queue.csv"
BASE_LARGE      = "https://www.tonerzentrale.de/tonerzentrale/images/product_large/"
BASE_LARGE_WRONG = "https://www.tonerzentrale.de/images/product_large/"

def parse_article(html_path: Path) -> dict | None:
    try:
        text = html_path.read_text(encoding="utf-8", errors="replace")
    except OSError as e:
        print(f"[READ ERR] {html_path.name}: {e}", file=sys.stderr)
        return None

    soup = BeautifulSoup(text, "lxml")

    # --- JSON-LD (primary source: sku + image) ---
    ld_tag = soup.find("script", type="application/ld+json")
    sku, name, image_url = "", "", ""

    if ld_tag and ld_tag.string:
        try:
            data = json.loads(ld_tag.string)
            sku        = data.get("sku", "").strip()
            name       = data.get("name", "").strip()
            image_url  = data.get("image", "").strip()
            # Fix wrong base URL from JSON-LD
            if image_url.startswith(BASE_LARGE_WRONG):
                image_url = BASE_LARGE + image_url[len(BASE_LARGE_WRONG):]
        except json.JSONDecodeError:
            pass

    # --- Fallback: large image src from DOM ---
    if not image_url:
        img = soup.find("img", class_="productThumbnailImage")
        if img:
            src = img.get("src", "")
            # src like: https://…/product_small/thumb_OKI-9006259.webp
            # derive large from SKU in filename
            basename = Path(src.split("thumb_")[-1]).stem if "thumb_" in src else ""
            if basename:
                image_url = f"{BASE_LARGE}{basename}.webp"
                if not sku:
                    sku = basename

    # --- Fallback: tz_image (full-size img in detail view) ---
    if not image_url:
        tz_div = soup.find("div", class_="tz_image")
        if tz_div:
            img = tz_div.find("img")
            if img:
                src = img.get("src", "")
                if src.startswith("http"):
                    image_url = src
                elif src:
                    # Relative path like ../images/product_large/OKI-9006259.webp
                    stem = Path(src).name
                    image_url = f"{BASE_LARGE}{stem}"
                    if not sku:
                        sku = Path(stem).stem

    if not sku or not image_url:
        print(f"[SKIP] {html_path.name}: no SKU/image found", file=sys.stderr)
        return None

    filename = Path(image_url).name  # e.g. OKI-9006259.webp

    return {
        "html_file":  html_path.name,
        "sku":        sku,
        "name":       name,
        "image_url":  image_url,
        "filename":   filename,
    }


def main():
    html_files = sorted(ARTICLE_DIR.glob("*.html"))
    total = len(html_files)
    print(f"Found {total} article files in {ARTICLE_DIR}")

    rows, skipped = [], 0
    for i, path in enumerate(html_files, 1):
        if i % 500 == 0 or i == total:
            print(f"  Parsing {i}/{total}…")
        result = parse_article(path)
        if result:
            rows.append(result)
        else:
            skipped += 1

    # Deduplicate by SKU (keep first occurrence)
    seen, unique = set(), []
    for row in rows:
        if row["sku"] not in seen:
            seen.add(row["sku"])
            unique.append(row)

    print(f"\nExtracted : {len(unique)} unique products")
    print(f"Skipped   : {skipped} files (no usable data)")
    print(f"Duplicates: {len(rows) - len(unique)} removed")

    with open(OUTPUT_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["html_file", "sku", "name", "image_url", "filename"])
        writer.writeheader()
        writer.writerows(unique)

    print(f"\nQueue saved -> {OUTPUT_CSV}")


if __name__ == "__main__":
    main()
