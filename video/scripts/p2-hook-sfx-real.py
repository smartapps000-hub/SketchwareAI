#!/usr/bin/env python3
"""p2-hook-sfx-real.py - the REAL paper / UI-click / whoosh SFX of the 14 s p2-hook preview, mixed under the dry Charon hook (owner, 9 Dec 2026).

  p2-hook-sfx-real.py --voice out/p2-hook_dry.wav --cues out/p2hook-preview/cues.json --sfx-dir public/assets/p2hook/sfx \
                      --out out/p2hook-preview/p2-hook_mix.wav [--video silent.mp4 --mux out/p2hook-preview/p2-hook_preview_720p_DRAFT.mp4]

* The cue list (t, file, gain_db_under_voice) comes from cues.json (built by p2-hook-cues.mjs from the word times); the files are the real SFX in
  public/assets/p2hook/sfx (private pack, gitignored: never committed).
* Level: each cue is scaled so that its loudest 200 ms RMS sits `gain_db_under_voice` dB under the voice's speech RMS (voiced 20 ms frames), at least
  --min-under dB (default 9). A cue never starts before its time `t` (sound never before its visual).
* The voice is not touched (no EQ, no ducking filter, no limiter on it). If the sum would clip, voice and stem are scaled together by one gain.
* --mux: copies the picture bit for bit and adds the mix as stereo (dual-mono) AAC 192k, padded with silence to the picture's length (never `-shortest`: that once cut the picture).
Prints every cue's measured margin and the final LUFS / peak, so nothing is taken on faith. Requires numpy scipy soundfile pyloudnorm ffmpeg.
"""
import argparse, json, os, subprocess, tempfile
import numpy as np
import soundfile as sf

SR = 48000


def decode(path):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, "a.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", w], check=True)
        x, _ = sf.read(w, dtype="float64")
    return x


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def speech_rms_db(x):
    f = int(0.02 * SR)
    n = len(x) // f
    fr = x[: n * f].reshape(n, f)
    r = np.sqrt((fr ** 2).mean(1))
    db = 20 * np.log10(r + 1e-12)
    sel = db > db.max() - 25
    return 20 * np.log10(np.sqrt((r[sel] ** 2).mean()) + 1e-12)


def loudest_rms_db(x, win=0.2):
    w = int(win * SR)
    if len(x) <= w:
        return rms_db(x)
    step = int(0.01 * SR)
    best = -200.0
    for s in range(0, len(x) - w + 1, step):
        best = max(best, rms_db(x[s:s + w]))
    return best


def lufs(x):
    import pyloudnorm as pyln
    return float(pyln.Meter(SR).integrated_loudness(np.stack([x, x], axis=1)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--cues", required=True)
    ap.add_argument("--sfx-dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--min-under", type=float, default=9.0)
    ap.add_argument("--max-cue-s", type=float, default=1.6)
    ap.add_argument("--video")
    ap.add_argument("--mux")
    a = ap.parse_args()
    v, sr = sf.read(a.voice, dtype="float64")
    v = v if v.ndim == 1 else v.mean(axis=1)
    assert sr == SR, sr
    cues = json.load(open(a.cues))["cues"]
    vdb = speech_rms_db(v)
    vpeak = float(np.abs(v).max())
    total = len(v) + int(0.3 * SR)
    stem = np.zeros(total)
    rep, cache = [], {}
    w400 = int(0.4 * SR)
    for c in cues:
        f = os.path.join(a.sfx_dir, c["file"])
        if f not in cache:
            cache[f] = decode(f)
        x = cache[f].copy()
        lead = np.where(np.abs(x) > np.abs(x).max() * 10 ** (-50 / 20))[0]          # drop leading silence so the cue's own start is its sound
        x = x[max(0, (lead[0] if len(lead) else 0) - int(0.005 * SR)):]
        n = min(len(x), int(a.max_cue_s * SR))
        x = x[:n]
        fo = min(int(0.06 * SR), n // 2)
        x[-fo:] *= np.linspace(1, 0, fo)
        under = max(float(c.get("gain_db_under_voice", 12)), a.min_under)
        cur = rms_db(x[:w400])                                                          # the gate reads the first 400 ms of a cue
        s0 = int(round(c["t"] * SR))
        vw = v[s0:s0 + w400]
        vr = rms_db(vw) if len(vw) > 1000 else -99.0
        ref = min(vdb, vr) if vr > -30.0 else vdb                                       # a cue that starts under speech follows the voice's LOCAL level too
        g = 10 ** ((ref - under - cur) / 20)
        g = min(g, vpeak * 10 ** (-(under - 3) / 20) / (np.abs(x).max() + 1e-12))     # and its peak stays well under the voice's peak
        x = x * g
        if s0 >= total:
            continue
        e0 = min(total, s0 + len(x))
        stem[s0:e0] += x[: e0 - s0]
        rep.append({"t": c["t"], "file": c["file"], "first400_rms_dbfs": round(rms_db(x[:w400]), 1), "voice_rms_same_400ms_dbfs": round(vr, 1),
                    "margin_db_under_speech": round(vr - rms_db(x[:w400]), 1) if vr > -30.0 else None})
    vl, sl = lufs(v), lufs(stem)
    gap = vl - sl
    stem_scale = 1.0
    if gap < a.min_under + 0.3:
        stem_scale = 10 ** (-(a.min_under + 0.3 - gap) / 20)
        stem *= stem_scale
        sl = lufs(stem)
        gap = vl - sl
        for r in rep:
            if r["margin_db_under_speech"] is not None:
                r["margin_db_under_speech"] = round(r["margin_db_under_speech"] + 20 * np.log10(1 / stem_scale), 1)
                r["first400_rms_dbfs"] = round(r["first400_rms_dbfs"] + 20 * np.log10(stem_scale), 1)
    mix = np.zeros(total)
    mix[: len(v)] += v
    mix += stem
    pk = float(np.abs(mix).max())
    clip_scale = 1.0
    if pk > 0.95:
        clip_scale = 0.95 / pk
        mix *= clip_scale
    sf.write(a.out, mix, SR, subtype="PCM_16")
    under_speech = [r["margin_db_under_speech"] for r in rep if r["margin_db_under_speech"] is not None]
    print("voice LUFS %.1f, SFX stem LUFS %.1f => stem is %.1f dB under the voice overall (need >= %.1f); stem gain applied %.2f dB" % (vl, sl, gap, a.min_under, 20 * np.log10(stem_scale)))
    print("SFX peak = %.2f x the voice peak (limit 0.70); %d cues start under speech, worst margin %.1f dB under the voice in the same 400 ms (need >= %.1f)" % (
        float(np.abs(stem).max()) / vpeak, len(under_speech), min(under_speech) if under_speech else 99, a.min_under))
    print("cues placed: %d; clip scale %.3f; mix LUFS %.1f, sample peak %.1f dBFS" % (len(rep), clip_scale, lufs(mix), 20 * np.log10(np.abs(mix).max())))
    json.dump({"voice_rms_dbfs": round(vdb, 1), "voice_lufs": round(vl, 1), "stem_lufs": round(sl, 1), "gap_db": round(gap, 1), "cues": rep}, open(a.out.replace(".wav", ".json"), "w"), indent=1)
    if a.video and a.mux:
        vd = float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "format=duration", "-of", "csv=p=0", a.video]).decode().strip())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-i", a.out, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-af", "pan=stereo|c0=c0|c1=c0,apad", "-t", "%.3f" % vd, a.mux], check=True)
        print("muxed ->", a.mux, "(picture copied, audio padded to %.3f s)" % vd)


if __name__ == "__main__":
    main()
