"""
Phase 2 – Download product images via TOR SOCKS5 proxy.

Requirements:
    pip install curl_cffi stem

TOR must be running. Settings below — adjust SOCKS_PORT / CONTROL_PORT
depending on whether you use Tor Browser or Tor daemon:
    Tor Browser : SOCKS 9150, Control 9151
    Tor daemon  : SOCKS 9050, Control 9051
"""

import csv
import sys
import time
import random
import logging
from pathlib import Path


from curl_cffi import requests

# ── Configuration ─────────────────────────────────────────────────────────────
QUEUE_CSV      = Path(__file__).parent / "download_queue.csv"
OUTPUT_DIR     = Path(__file__).parent / "images" / "product_large"
LOG_FILE       = Path(__file__).parent / "download.log"

SOCKS_PORT     = 9150          # Tor Browser
CONTROL_PORT   = 9151          # Tor Browser
TOR_PASSWORD   = ""            # leave empty for cookie auth / no auth
TOR_PROXY      = f"socks5h://127.0.0.1:{SOCKS_PORT}"

ROTATE_EVERY   = 20            # new TOR circuit after N successful downloads
DELAY_MIN      = 3.0           # seconds between requests (min)
DELAY_MAX      = 9.0           # seconds between requests (max)
BATCH_SIZE     = 50            # after this many downloads → longer pause
BATCH_PAUSE_MIN = 90           # batch pause min seconds (1.5 min)
BATCH_PAUSE_MAX = 240          # batch pause max seconds (4 min)
TIMEOUT        = 40            # seconds per request
MAX_RETRIES    = 3             # retries per image before giving up

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "image/webp,image/apng,image/*,*/*;q=0.8",
    "Accept-Language": "de-DE,de;q=0.9",
    "Referer": "https://www.tonerzentrale.de/",
}
# ──────────────────────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)-7s %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(LOG_FILE, encoding="utf-8"),
    ],
)
log = logging.getLogger(__name__)


def rotate_tor() -> bool:
    """Send NEWNYM signal via stem to get a fresh TOR circuit."""
    try:
        from stem import Signal
        from stem.control import Controller

        with Controller.from_port(port=CONTROL_PORT) as ctrl:
            if TOR_PASSWORD:
                ctrl.authenticate(password=TOR_PASSWORD)
            else:
                ctrl.authenticate()
            ctrl.signal(Signal.NEWNYM)
        time.sleep(2)  # give TOR time to establish new circuit
        log.info("[TOR] Circuit rotated")
        return True
    except Exception as exc:
        log.warning(f"[TOR] Rotation failed — {exc}. Continuing with current circuit.")
        return False


def check_tor(session: requests.Session) -> str:
    """Return current exit IP via check.torproject.org (or '?' on error)."""
    try:
        r = session.get("https://check.torproject.org/api/ip", timeout=15)
        data = r.json()
        return data.get("IP", "?")
    except Exception:
        return "?"


def build_session() -> requests.Session:
    s = requests.Session(impersonate="chrome124")
    s.proxies = {"http": TOR_PROXY, "https": TOR_PROXY}
    return s


def load_queue(csv_path: Path) -> list[dict]:
    with open(csv_path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def already_downloaded(out_path: Path) -> bool:
    return out_path.exists() and out_path.stat().st_size > 0


def download_image(session: requests.Session, url: str, out_path: Path) -> bool:
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            resp = session.get(url, timeout=TIMEOUT, stream=True)
            if resp.status_code == 404:
                log.warning(f"[404] {url}")
                return False
            resp.raise_for_status()

            out_path.parent.mkdir(parents=True, exist_ok=True)
            tmp = out_path.with_suffix(".tmp")
            with open(tmp, "wb") as fh:
                for chunk in resp.iter_content(chunk_size=8192):
                    fh.write(chunk)
            tmp.rename(out_path)
            return True

        except requests.exceptions.RequestException as exc:
            log.warning(f"[RETRY {attempt}/{MAX_RETRIES}] {out_path.name}: {exc}")
            if attempt < MAX_RETRIES:
                time.sleep(3 * attempt)

    return False


def main():
    if not QUEUE_CSV.exists():
        log.error(f"Queue file not found: {QUEUE_CSV}")
        log.error("Run phase1_extract.py first.")
        sys.exit(1)

    rows = load_queue(QUEUE_CSV)
    total = len(rows)
    log.info(f"Queue: {total} products | Output: {OUTPUT_DIR}")

    session = build_session()

    # Verify TOR is active
    log.info("Checking TOR connection…")
    ip = check_tor(session)
    log.info(f"Exit IP: {ip}")

    ok_count = skipped = error_count = 0

    for i, row in enumerate(rows, 1):
        filename  = row["filename"]
        image_url = row["image_url"]
        out_path  = OUTPUT_DIR / filename

        # Skip already downloaded
        if already_downloaded(out_path):
            skipped += 1
            if skipped % 200 == 0:
                log.info(f"[SKIP×{skipped}] (already downloaded)")
            continue

        # Rotate TOR circuit periodically
        if ok_count > 0 and ok_count % ROTATE_EVERY == 0:
            rotate_tor()
            new_ip = check_tor(session)
            log.info(f"[TOR] New exit IP: {new_ip}")

        # Download
        success = download_image(session, image_url, out_path)

        if success:
            ok_count += 1
            log.info(f"[{i}/{total}] OK  {filename}")
        else:
            error_count += 1
            log.warning(f"[{i}/{total}] ERR {filename}  ({image_url})")

        # Longer pause every BATCH_SIZE downloads
        if ok_count > 0 and ok_count % BATCH_SIZE == 0:
            pause = random.uniform(BATCH_PAUSE_MIN, BATCH_PAUSE_MAX)
            log.info(f"[PAUSE] Batch of {BATCH_SIZE} done — sleeping {pause:.0f}s...")
            time.sleep(pause)
        else:
            # Normal random delay between requests
            time.sleep(random.uniform(DELAY_MIN, DELAY_MAX))

    log.info("─" * 60)
    log.info(f"Done. Downloaded: {ok_count} | Skipped: {skipped} | Errors: {error_count}")
    log.info(f"Images saved to: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
