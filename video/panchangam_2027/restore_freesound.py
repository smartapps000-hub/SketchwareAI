#!/usr/bin/env python3
"""Download the Freesound previews listed in freesound_ids.json into <out>/raw/<id>.mp3 and verify size + SHA-256.

  python3 video/panchangam_2027/restore_freesound.py video/public/sfx/freesound
panch-audio-mix.py takes that folder as its first argument (FS_DIR). Previews are public CDN links; no key is needed.
Only entries whose Freesound page showed CC0 are fetched; the rest are skipped and named.
"""
import hashlib, json, sys, urllib.request
from pathlib import Path

out = Path(sys.argv[1]) / "raw"; out.mkdir(parents=True, exist_ok=True)
ids = json.loads((Path(__file__).parent / "freesound_ids.json").read_text())
bad = 0
for e in ids:
    dest = out / f"{e['id']}.mp3"
    if not e["cc0_on_page"]:
        print(f"skip {e['id']} (not flagged CC0): {e['title'][:50]}"); continue
    if not (dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest() == e["sha256"]):
        req = urllib.request.Request(e["preview"], headers={"User-Agent": "Mozilla/5.0"})
        dest.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    ok = dest.stat().st_size == e["bytes"] and hashlib.sha256(dest.read_bytes()).hexdigest() == e["sha256"]
    print(("ok   " if ok else "MISMATCH ") + f"{e['id']} {e['title'][:50]}"); bad += (not ok)
sys.exit(1 if bad else 0)
