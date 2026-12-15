#!/usr/bin/env python3 -I
"""Stage the small CC0 accent sounds of Video #1 under public/sfx/cc0/ and record them in engine/rivalry/sfx-manifest.json.

Seven files come from the owner's V9.2 pack (v9/sfx, "original procedural audio ... CC0 1.0 Universal dedication", LICENSE_AUDIO.txt;
the private pack is fetched by fetch-sources.sh into public/v9). One, low_pulse.wav, is a plain sine thump made here by this script
(numpy-free, standard library) so the "dramatic low pulse" cue has a sound. Never a film / TV clip, never a ripped sound.

    python3 -I video/scripts/stage-cc0-sfx.py [--pack video/public/v9/sfx]
"""
import argparse, hashlib, json, math, shutil, struct, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FROM_PACK = {   # cue id (engine/rivalry/patterns.json) -> pack file
    'vinyl_record_scratch': 'scratch.wav', 'pen_scribble': 'write_pen.wav', 'ui_pop': 'tap.wav', 'ui_whoosh': 'whoosh.wav',
    'wrong_buzzer': 'error_tick.wav', 'rimshot': 'rimshot.wav', 'success_chime': 'success_chime.wav',
    'ui_tap': 'tap.wav', 'error_tick': 'error_tick.wav',
}


def low_pulse(path, rate=24000):
    n = int(rate * 0.9)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        frames = bytearray()
        for i in range(n):
            t = i / rate
            f = 58.0 * (1 - 0.35 * min(1.0, t / 0.4))          # 58 Hz sliding down a little
            env = math.exp(-t * 4.2) * min(1.0, t / 0.008)      # 8 ms attack, ~0.9 s decay
            v = 0.8 * env * math.sin(2 * math.pi * f * t)
            frames += struct.pack('<h', int(max(-1, min(1, v)) * 32767))
        w.writeframes(bytes(frames))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--pack', default=str(ROOT / 'public' / 'v9' / 'sfx'))
    a = ap.parse_args()
    out = ROOT / 'public' / 'sfx' / 'cc0'; out.mkdir(parents=True, exist_ok=True)
    mf_path = ROOT / 'engine' / 'rivalry' / 'sfx-manifest.json'
    mf = json.loads(mf_path.read_text(encoding='utf-8'))
    for f in sorted(set(FROM_PACK.values())):
        shutil.copyfile(Path(a.pack) / f, out / f)
    low_pulse(out / 'low_pulse.wav')
    today = '2026-12-15'
    for cue, f in list(FROM_PACK.items()) + [('dramatic_pulse', 'low_pulse.wav')]:
        p = out / f
        own = f == 'low_pulse.wav'
        mf[cue] = {
            'status': 'verified', 'license': 'CC0', 'file': 'cc0/' + f, 'sha256': hashlib.sha256(p.read_bytes()).hexdigest(),
            'source_url': ('https://creativecommons.org/publicdomain/zero/1.0/ (own sine thump made by video/scripts/stage-cc0-sfx.py)' if own else
                           'https://creativecommons.org/publicdomain/zero/1.0/ (owner\'s AiTechApp V9.2 pack, v9/sfx/%s, LICENSE_AUDIO.txt: CC0 1.0 dedication)' % f),
            'verified_by': 'automated: sha256 recorded and the pack LICENSE_AUDIO.txt read in the 15 Dec 2026 session (no person has listened)',
            'verified_date': today, 'attribution': 'none required (CC0 1.0)',
            'rights_scope': 'original procedural audio, no film / TV / song material; free for the AiTechApp channel',
            'synthesized': True, 'note': 'accent sound effect only; the BGM rule (never synthesised) does not apply to a 0.1-0.9 s accent',
        }
    mf_path.write_text(json.dumps(mf, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('staged %d files, %d cue entries' % (len(list(out.glob('*.wav'))), len(mf) - 1))


if __name__ == '__main__':
    main()
