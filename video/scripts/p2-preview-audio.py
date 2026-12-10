#!/usr/bin/env python3
"""p2-preview-audio.py - voice of the Part 2 30-second preview from the owner's approved track (no SFX, no music, no effects).

  p2-preview-audio.py --voice approved.wav --face assets/brand/face-intro-welcome-clean.mp4 --captions props/p2-captions-v4.json \
        --out-dir <dir> [--cut-voice-s 26.10] [--length 30.0]

Writes into --out-dir:
  voice_full_-14LUFS.wav   the whole approved track, mono 48 kHz, one gain to -14 LUFS (+ the transparent peak limiter of p2-charon-takes.py only if a
                           peak would pass -1.5 dBFS); nothing else is done to it
  preview_voice_0-30.wav   hook voice | his face-intro clip (own voice) | beat 3 voice up to the cut, placed on the master timeline of the caption file
  preview_voice.json       measurements (LUFS, peak) and the cut / splice points

Timeline (from `timeline` in the caption file): hook voice 0 - hook end, face clip at face_start_s, voice of beat 3 resumes at beat3_master_s.
Edges get 12 ms fades (40 ms at the final cut).  The face clip keeps his voice untouched except for the same single gain to the same -14 LUFS.
"""
import argparse, importlib.util, json, os, subprocess, tempfile
import numpy as np
import soundfile as sf
import scipy.signal as ss
from math import gcd

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000


def load_takes():
    spec = importlib.util.spec_from_file_location("takes", os.path.join(HERE, "p2-charon-takes.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def read_mono(path, sr=SR):
    if path.lower().endswith((".mp4", ".mov", ".mkv", ".m4a")):
        with tempfile.TemporaryDirectory() as d:
            w = os.path.join(d, "a.wav")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-c:a", "pcm_f32le", w], check=True)
            x, _ = sf.read(w, dtype="float64")
        return x
    x, r = sf.read(path, dtype="float64")
    x = x if x.ndim == 1 else x.mean(axis=1)
    if r != sr:
        g = gcd(r, sr)
        x = ss.resample_poly(x, sr // g, r // g)
    return x


def fade(x, a, b, sr=SR):
    x = x.copy()
    na, nb = int(a * sr), int(b * sr)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--face", required=True)
    ap.add_argument("--captions", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--cut-voice-s", type=float, default=26.10, help="where the beat-3 voice is cut (a pause after 'undi,')")
    ap.add_argument("--length", type=float, default=30.0)
    ap.add_argument("--hook-tail", type=float, default=0.20, help="seconds of the pause kept after the last hook word")
    ap.add_argument("--pre-roll", type=float, default=0.12, help="seconds of the pause kept before the first beat-3 word")
    a = ap.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    tk = load_takes()
    cap = json.load(open(a.captions, encoding="utf-8"))
    tl = cap["timeline"]
    # resample to the master rate FIRST and level there: the limiter then sees the inter-sample peaks the encoder will see
    v0, r0 = sf.read(a.voice, dtype="float64")
    v0 = v0 if v0.ndim == 1 else v0.mean(axis=1)
    clipped = int((np.abs(v0) >= 0.999).sum())
    if r0 != SR:
        gg = gcd(r0, SR)
        v0 = ss.resample_poly(v0, SR // gg, r0 // gg)
    voice, g, before, info = tk.level(v0, SR)
    pre = v0 * 10 ** (g / 20)
    over = np.where(np.abs(pre) > 10 ** (tk.PEAK_CEIL_DB / 20))[0]
    regs = np.split(over, np.where(np.diff(over) > 480)[0] + 1) if len(over) else []
    need = np.array([20 * np.log10(np.abs(pre[r]).max() / 10 ** (tk.PEAK_CEIL_DB / 20)) for r in regs]) if regs else np.array([0.0])
    info = dict(info, peak_regions=len(regs), region_reduction_db_median=round(float(np.median(need)), 2),
                region_reduction_db_p90=round(float(np.percentile(need, 90)), 2), regions_over_3db=int((need > 3).sum()))
    sf.write(os.path.join(a.out_dir, "voice_full_-14LUFS.wav"), np.clip(voice, -1.0, 1.0), SR, subtype="PCM_24")
    face = read_mono(a.face)
    face, gf, bf, _ = tk.level(face, SR)

    n = int(a.length * SR)
    out = np.zeros(n)
    he = tl["hook_voice_end_s"]
    hook = fade(voice[: int((he + a.hook_tail) * SR)], 0.0, 0.012)
    out[: len(hook)] += hook
    f0 = int(tl["face_start_s"] * SR)
    face = fade(face, 0.004, 0.012)
    out[f0: f0 + len(face)] += face
    b3v = cap["beats"]["3"]["voice_s"]
    seg = voice[int((b3v - a.pre_roll) * SR): int(a.cut_voice_s * SR)]
    seg = fade(seg, 0.012, 0.04)
    p0 = int((tl["beat3_master_s"] - a.pre_roll) * SR)
    end = min(n, p0 + len(seg))
    out[p0:end] += seg[: end - p0]
    sf.write(os.path.join(a.out_dir, "preview_voice_0-30.wav"), out, SR, subtype="PCM_24")
    import pyloudnorm as pn
    m = pn.Meter(SR)
    rep = {"voice_full": {"seconds": round(len(voice) / SR, 2), "lufs": round(float(m.integrated_loudness(voice)), 2), "gain_db": round(float(g), 2),
                          "lufs_before": round(float(before), 2), "limiter": info, "source_samples_at_full_scale": clipped, "peak_db": round(20 * float(np.log10(np.abs(voice).max())), 2)},
           "face": {"seconds": round(len(face) / SR, 2), "lufs_before": round(float(bf), 2), "gain_db": round(float(gf), 2)},
           "preview": {"seconds": a.length, "lufs": round(float(m.integrated_loudness(out)), 2), "peak_db": round(20 * float(np.log10(np.abs(out).max())), 2),
                       "hook_voice_end_s": he, "face_start_s": tl["face_start_s"], "face_end_s": tl["face_end_s"],
                       "beat3_voice_from_s": round(b3v - a.pre_roll, 3), "beat3_master_from_s": round(tl["beat3_master_s"] - a.pre_roll, 3),
                       "cut_voice_s": a.cut_voice_s, "cut_master_s": round(a.cut_voice_s + tl["shift_after_face_s"], 3)}}
    json.dump(rep, open(os.path.join(a.out_dir, "preview_voice.json"), "w"), indent=1)
    print(json.dumps(rep, indent=1))


if __name__ == "__main__":
    main()
