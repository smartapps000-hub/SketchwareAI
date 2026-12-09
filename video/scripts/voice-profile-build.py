#!/usr/bin/env python3
"""voice-profile-build.py - measure the owner's natural voice and write the measured part of video/config/voice-profile.json (owner, 9 Dec 2026).

  voice-profile-build.py --ref-dir .cache/voice-reference --face assets/brand/face-intro-welcome-plain.mp4 \
        [--face-raw face_window_48k.wav] [--charon sample1.wav ...] [--profile video/config/voice-profile.json]

What it measures, for the reference windows (his own @aitechapp videos, cached outside Git) + his face clip, and for any Charon samples with the SAME methods:
  median F0 and the 10-90 % pitch range in semitones, syllable rate (peak counting on the intensity contour, de Jong & Wempe style), the comma-pause and
  breath-pause lengths, the long-term spectrum in four bands (low-mid 120-250 Hz, body 500-1000 Hz, presence 2.2-3.5 kHz, sibilance 4-8 kHz), loudness (EBU R128
  integrated / range), and the room-tone floor (quietest 0.5 s). Nothing here changes audio; p2-charon-mix.py reads the result and applies only the GENTLE
  alignment the profile allows (|pitch shift| <= max_pitch_shift_semitones, EQ within +-max_eq_db, never a time-stretch of the whole track).
Reference windows are speech with some background sound, so pause and room-tone numbers are upper bounds; the pitch / spectrum numbers use only frames well above the
window's own noise floor. Method limits are written into the JSON (`method_notes`).
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf
import scipy.signal as ss
import parselmouth

STEP = 0.01


def load_mono(path, sr_out=48000):
    if path.lower().endswith((".mp4", ".mov", ".mkv")):
        raw = path + ".tmp48k.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(sr_out), raw], check=True)
        x, sr = sf.read(raw, dtype="float64")
        os.remove(raw)
    else:
        x, sr = sf.read(path, dtype="float64")
        if x.ndim > 1:
            x = x.mean(axis=1)
        if sr != sr_out:
            from math import gcd
            g = gcd(sr, sr_out)
            x = ss.resample_poly(x, sr_out // g, sr // g)
            sr = sr_out
    return x, sr


def contours(x, sr):
    snd = parselmouth.Sound(x, sampling_frequency=sr)
    pit = snd.to_pitch_ac(time_step=STEP, pitch_floor=70, pitch_ceiling=350, voicing_threshold=0.5)
    f = pit.selected_array["frequency"]
    pt = pit.xs()
    inten = snd.to_intensity(minimum_pitch=70, time_step=STEP)
    iv = inten.values[0]
    it = inten.xs()
    ivp = np.interp(pt, it, iv)
    return snd, f, pt, ivp, iv, it


def pitch_stats(f, ivp):
    gate = np.percentile(ivp, 60)
    v = f[(f > 0) & (ivp >= gate)]
    if len(v) < 50:
        return None
    st = 12 * np.log2(v / np.median(v))
    # last-part inflection is measured per phrase elsewhere; here: level and spread
    return {"median_hz": round(float(np.median(v)), 1), "p10_hz": round(float(np.percentile(v, 10)), 1),
            "p90_hz": round(float(np.percentile(v, 90)), 1), "semitone_std": round(float(st.std()), 2),
            "range_p10_p90_st": round(float(np.percentile(st, 90) - np.percentile(st, 10)), 1), "voiced_frames": int(len(v))}


def syllable_rate(f, pt, iv, it):
    top = np.percentile(iv, 99)
    thr = top - 25.0
    pk, _ = ss.find_peaks(iv, height=thr, prominence=2.0)
    voiced = np.interp(it[pk], pt, (f > 0).astype(float)) > 0.5
    n = int(voiced.sum())
    speech = iv > thr
    # phonation time = frames above the threshold; speaking time = those plus pauses shorter than 0.3 s (de Jong & Wempe)
    phon = float(speech.sum() * STEP)
    dur = float(len(iv) * STEP)
    return {"syllables": n, "per_second_total": round(n / dur, 2), "per_second_articulation": round(n / max(phon, 1e-6), 2),
            "phonation_s": round(phon, 1), "window_s": round(dur, 1)}


def pauses(iv):
    top = np.percentile(iv, 95)
    sil = iv < (top - 32.0)
    runs, i = [], 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]:
                j += 1
            runs.append((j - i) * STEP)
            i = j
        else:
            i += 1
    r = np.array(runs)
    short = r[(r >= 0.08) & (r < 0.25)]
    longp = r[(r >= 0.25) & (r <= 1.2)]
    def s(a):
        return None if len(a) < 3 else {"median_ms": int(np.median(a) * 1000), "p25_ms": int(np.percentile(a, 25) * 1000),
                                        "p75_ms": int(np.percentile(a, 75) * 1000), "count": int(len(a))}
    return {"comma": s(short), "breath": s(longp)}


def band_db(x, sr, iv_t, iv):
    n = 2048
    f, t, S = ss.spectrogram(x, fs=sr, nperseg=n, noverlap=n - int(sr * STEP), window="hann", mode="psd")
    gate = np.percentile(iv, 70)
    ivs = np.interp(t, iv_t, iv)
    P = S[:, ivs >= gate].mean(axis=1)
    def b(lo, hi):
        m = (f >= lo) & (f < hi)
        return 10 * np.log10(P[m].sum() + 1e-18)
    ref = b(500, 1000)
    return {"low_mid_120_250_db": round(b(120, 250) - ref, 1), "body_500_1000_db": 0.0, "presence_2200_3500_db": round(b(2200, 3500) - ref, 1),
            "sibilance_4000_8000_db": round(b(4000, 8000) - ref, 1)}


def r128(path):
    p = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    t = p.stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", t)
    l = re.findall(r"LRA:\s+(-?[\d.]+) LU", t)
    pk = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", t)
    return {"integrated_lufs": float(i[-1]) if i else None, "lra_lu": float(l[-1]) if l else None, "true_peak_dbfs": float(pk[-1]) if pk else None}


def floor_db(x, sr):
    w = int(0.5 * sr)
    h = int(0.1 * sr)
    best = 0.0
    for s0 in range(0, max(1, len(x) - w), h):
        r = np.sqrt(np.mean(x[s0:s0 + w] ** 2))
        best = r if best == 0.0 else min(best, r)
    return round(float(20 * np.log10(best + 1e-12)), 1)


def measure(path, with_floor=False):
    x, sr = load_mono(path)
    snd, f, pt, ivp, iv, it = contours(x, sr)
    out = {"file": os.path.basename(path), "seconds": round(len(x) / sr, 1), "pitch": pitch_stats(f, ivp), "rate": syllable_rate(f, pt, iv, it),
           "pauses": pauses(iv), "bands": band_db(x, sr, it, iv), "loudness": r128(path)}
    if with_floor:
        out["quietest_0p5s_dbfs"] = floor_db(x, sr)
    return out


def pooled(ms, key_path):
    vals = []
    for m in ms:
        v = m
        for k in key_path:
            v = None if v is None else v.get(k)
        if v is not None:
            vals.append(v)
    return round(float(np.median(vals)), 2) if vals else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref-dir", required=True)
    ap.add_argument("--face", required=True)
    ap.add_argument("--face-raw")
    ap.add_argument("--charon", nargs="*", default=[])
    ap.add_argument("--profile", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "config", "voice-profile.json"))
    a = ap.parse_args()
    prof = json.load(open(a.profile, encoding="utf-8")) if os.path.exists(a.profile) else {}
    refs = [measure(os.path.join(a.ref_dir, f)) for f in sorted(os.listdir(a.ref_dir)) if f.endswith(".wav")]
    face = measure(a.face)
    if a.face_raw:
        x, sr = load_mono(a.face_raw)
        face["room_tone_quietest_0p5s_dbfs"] = floor_db(x, sr)
    chars = [measure(c) for c in a.charon]
    pool = {
        "median_f0_hz": pooled(refs, ["pitch", "median_hz"]),
        "range_p10_p90_st": pooled(refs, ["pitch", "range_p10_p90_st"]),
        "semitone_std": pooled(refs, ["pitch", "semitone_std"]),
        "syllables_per_second_articulation": pooled(refs, ["rate", "per_second_articulation"]),
        "syllables_per_second_total": pooled(refs, ["rate", "per_second_total"]),
        "comma_pause_median_ms": pooled(refs, ["pauses", "comma", "median_ms"]),
        "breath_pause_median_ms": pooled(refs, ["pauses", "breath", "median_ms"]),
        "low_mid_120_250_db": pooled(refs, ["bands", "low_mid_120_250_db"]),
        "presence_2200_3500_db": pooled(refs, ["bands", "presence_2200_3500_db"]),
        "sibilance_4000_8000_db": pooled(refs, ["bands", "sibilance_4000_8000_db"]),
        "integrated_lufs": pooled(refs, ["loudness", "integrated_lufs"]),
        "lra_lu": pooled(refs, ["loudness", "lra_lu"]),
    }
    cp = None
    if chars:
        cp = {
            "median_f0_hz": pooled(chars, ["pitch", "median_hz"]),
            "range_p10_p90_st": pooled(chars, ["pitch", "range_p10_p90_st"]),
            "semitone_std": pooled(chars, ["pitch", "semitone_std"]),
            "syllables_per_second_articulation": pooled(chars, ["rate", "per_second_articulation"]),
            "comma_pause_median_ms": pooled(chars, ["pauses", "comma", "median_ms"]),
            "breath_pause_median_ms": pooled(chars, ["pauses", "breath", "median_ms"]),
            "low_mid_120_250_db": pooled(chars, ["bands", "low_mid_120_250_db"]),
            "presence_2200_3500_db": pooled(chars, ["bands", "presence_2200_3500_db"]),
            "sibilance_4000_8000_db": pooled(chars, ["bands", "sibilance_4000_8000_db"]),
        }
    prof["measured"] = {"measured_on": "2026-12-09", "owner_pooled_5_videos": pool, "owner_per_video": refs, "owner_face_clip": face,
                        "charon_samples": chars, "charon_pooled": cp}
    prof["method_notes"] = [
        "reference windows: 2:00-4:00 of five @aitechapp videos (vidIQ extract_audio; yt-dlp is refused by YouTube for this session), background music and screen sounds may be present",
        "F0: Praat autocorrelation, 70-350 Hz, frames in the loudest 40 % only; syllables: intensity peaks 25 dB under the 99th percentile, 2 dB prominence, voiced only",
        "pauses: runs under (95th percentile - 32 dB); comma 80-250 ms, breath 250-1200 ms; room-tone floors from reference windows are upper bounds",
        "no listening test was possible in the session: every number is a measurement, none is a judgement of how natural a result sounds"]
    json.dump(prof, open(a.profile, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({"owner_pooled": pool, "charon_pooled": cp, "face": {"pitch": face["pitch"], "rate": face["rate"], "loudness": face["loudness"],
                                                                         "room": face.get("room_tone_quietest_0p5s_dbfs")}}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
