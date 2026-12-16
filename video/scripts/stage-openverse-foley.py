#!/usr/bin/env python3
"""Download the Openverse CC0 Foley named in engine/rivalry/foley-sources.json, cut it into cue files and record provenance (v1.7.0).

  python3 -I scripts/stage-openverse-foley.py            (from video/; needs curl, ffmpeg and numpy)

For every cue: curl the source mp3 (Openverse `url`, Freesound's 128 kbps preview) into a fresh temp folder, check / record its sha256, decode with ffmpeg
to 48 kHz stereo float, cut the window (a fixed start, the loudest window, or the n-th onset), 4 ms fades, peak 0.89 then `gain_db`, write
public/sfx/cc0/foley/<cue>.wav (16-bit PCM) and set the cue's entry in engine/rivalry/sfx-manifest.json (status verified / CC0 / source URL / creator /
sha256 of the file / `synthesized: false`). The manifest entry makes it pass engine.license_gate. Never run with the Gemini keys in the environment.
"""
import hashlib, json, subprocess, sys, tempfile, wave
from datetime import date
from pathlib import Path
import numpy as np

VIDEO = Path(__file__).resolve().parents[1]
SRC = VIDEO / 'engine/rivalry/foley-sources.json'
MAN = VIDEO / 'engine/rivalry/sfx-manifest.json'
OUT = VIDEO / 'public/sfx/cc0/foley'
RATE = 48000

def sha(b): return hashlib.sha256(b).hexdigest()

def decode(path):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(path), '-vn', '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).copy()

def env(x, hop=0.005):
    n = int(RATE * hop); m = np.abs(x).max(axis=1)
    return np.array([m[i:i + n].max() for i in range(0, len(m) - n, n)]) if len(m) > n else m

def pick(x, spec):
    dur = int(spec['dur'] * RATE)
    if spec.get('auto') == 'loudest':
        e = env(x); w = max(1, int(spec['dur'] / 0.005)); c = np.convolve(e * e, np.ones(w), 'valid'); s = int(np.argmax(c) * 0.005 * RATE)
    elif spec.get('auto') == 'onset':
        e = env(x); thr = 0.25 * e.max(); hits = []; last = -1e9
        for i in range(1, len(e)):
            if e[i] >= thr > e[i - 1] and i * 0.005 - last > 0.3:
                hits.append(i); last = i * 0.005
        k = min(int(spec.get('nth', 1)), len(hits)) - 1
        s = max(0, int(hits[k] * 0.005 * RATE) - int(0.02 * RATE))
    else:
        s = int(spec.get('start', 0) * RATE)
    return x[s:s + dur].copy()

def main():
    cfg = json.loads(SRC.read_text()); man = json.loads(MAN.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    got = {}
    with tempfile.TemporaryDirectory(prefix='foley-') as tmp:
        for cue, spec in cfg['cues'].items():
            sid = spec['src']; meta = cfg['sources'][sid]
            if sid not in got:
                f = Path(tmp) / (sid + '.mp3')
                subprocess.run(['curl', '-sS', '--fail', '--max-time', '120', '-o', str(f), meta['url']], check=True)
                h = sha(f.read_bytes()); lock = cfg['originals_sha256']
                if sid in lock and lock[sid] != h: raise SystemExit('source %s changed (sha256 %s != %s)' % (sid, h, lock[sid]))
                lock[sid] = h; got[sid] = (f, h)
            f, h = got[sid]
            x = pick(decode(f), spec)
            n = len(x); fade = int(0.004 * RATE)
            x[:fade] *= np.linspace(0, 1, fade)[:, None]; x[-fade:] *= np.linspace(1, 0, fade)[:, None]
            x *= 0.89 / max(1e-6, float(np.abs(x).max())); x *= 10 ** (spec.get('gain_db', 0) / 20)
            pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
            path = OUT / (cue + '.wav')
            with wave.open(str(path), 'wb') as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm.tobytes())
            rms = 20 * np.log10(max(1e-9, float(np.sqrt((x ** 2).mean()))))
            man[cue] = {
                'status': 'verified', 'license': 'CC0', 'file': 'cc0/foley/%s.wav' % cue, 'sha256': sha(path.read_bytes()),
                'source_url': meta['foreign_landing_url'], 'download_url': meta['url'], 'source_title': meta['title'], 'creator': meta['creator'], 'creator_url': meta['creator_url'],
                'license_url': meta['license_url'], 'original_sha256': h, 'provider': 'Openverse / ' + str(meta.get('provider')),
                'verified_by': 'automated: Openverse record read (license cc0 1.0), file downloaded, sha256 recorded; level and length measured; NO person has listened',
                'verified_date': date.today().isoformat(), 'attribution': 'none required (CC0 1.0); credit: %s on Freesound' % meta['creator'],
                'rights_scope': 'CC0 1.0 public-domain dedication by the uploader; free for the AiTechApp channel',
                'synthesized': False, 'recorded_claim': 'by the uploader (title and tags: %s); not verified' % ', '.join([meta['title']]), 'what': spec['what'],
                'seconds': round(n / RATE, 3), 'rms_dbfs': round(rms, 1), 'note': 'accent / Foley sound effect only; the BGM rule is separate',
            }
            print('%-15s %5.2fs rms %6.1f dBFS  <- %s (%s)' % (cue, n / RATE, rms, meta['title'], meta['creator']))
    SRC.write_text(json.dumps(cfg, indent=1, ensure_ascii=False) + '\n'); MAN.write_text(json.dumps(man, indent=1, ensure_ascii=False) + '\n')

main()
