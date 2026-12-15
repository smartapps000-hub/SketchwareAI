#!/usr/bin/env python3
"""Restore the nine Navarasa BGM files from the sources named in engine/rivalry/sfx-manifest.json ("_bgm"), verify every sha256.

Nothing is generated: a track that cannot be downloaded or whose hash differs is reported and left out (the mix then uses no bed for
that rasa and says so in report.md). Run from anywhere:  python3 video/scripts/fetch-navarasa-bgm.py [--force]
"""
import argparse, hashlib, json, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
    tracks = json.loads((ROOT / 'engine/rivalry/sfx-manifest.json').read_text(encoding='utf-8'))['_bgm']['tracks']
    bad = 0
    for rasa, t in tracks.items():
        dest = ROOT / 'public' / t['file']
        dest.parent.mkdir(parents=True, exist_ok=True)
        if dest.is_file() and not a.force and hashlib.sha256(dest.read_bytes()).hexdigest() == t['sha256']:
            print('ok      %-10s %s' % (rasa, t['title'])); continue
        try:
            data = urllib.request.urlopen(urllib.request.Request(t['source_url'], headers={'User-Agent': UA}), timeout=90).read()
        except Exception as e:  # noqa: BLE001 - any network failure is reported, never papered over
            print('FAILED  %-10s %s: %s' % (rasa, t['source_url'], e)); bad += 1; continue
        if hashlib.sha256(data).hexdigest() != t['sha256']:
            print('HASH    %-10s the file at %s is not the one recorded (sha256 differs): not written' % (rasa, t['source_url'])); bad += 1; continue
        dest.write_bytes(data); print('fetched %-10s %s (%d bytes)' % (rasa, t['title'], len(data)))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
