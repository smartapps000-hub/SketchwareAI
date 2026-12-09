#!/usr/bin/env python3
"""Pre-Render Audio Defect Gate (design-skill "Pre-Render Visual & Audio Defect Gate"): checks the finished master wav against the plan.
  LOUDNESS   integrated -14 LUFS +-0.5 and true peak <= -1.0 dBTP (ffmpeg ebur128)
  CLICK      at every voice splice the sample-to-sample step stays below 6x the 95th percentile of the surrounding +-300 ms (a cut that
             was not crossfaded jumps far above it)
  SILENCE    no digital silence (< -58 dB) of 0.25 s or more anywhere (the bed and room tone must run continuously)
  PEAK       no sample above -0.5 dBFS
  CUT        every voice piece starts and ends in the source's own silence (10 ms envelope 27 dB below that source's speech level):
             a cut inside a syllable is a defect (checked on the original recording and on the AI voice)
  PAUSE      the gap between two voice pieces stays <= 0.60 s (the intro, and any window the plan lists in marks.rests such as a password card hold, are the exceptions)
  CUEGAP     no sound-effect gap of 4 s or more anywhere in the picture
  BGM        the background bed stays between 2 % and 5 % (linear peak <= 0.05, gain under speech <= 0.05) per the audio report
  SFXLEVEL   sound effects stay at least 6 dB under the voice (owner, 7 Dec 2026), from the stems in the audio report: whole video (stem LUFS),
             peaks (<= 0.7 x the voice peak) and every cue that starts under speech (first 400 ms, RMS); a report without these keys is refused
Usage: plp-audio-gate.py PLAN.json MASTER.wav [--report REPORT.json --rec REC48.wav --gen GEN48.wav]        exit code 1 on any defect"""
import json, re, subprocess, sys
import numpy as np, soundfile as sf

SFX_MARGIN_DB = 6.0  # the owner's number (7 Dec 2026); never lowered to make a master pass

def opt(name):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None
plan = json.load(open(sys.argv[1])); wav = sys.argv[2]
x, sr = sf.read(wav, always_2d=True); m = x.mean(axis=1)
bad = []
# loudness
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
print(f"loudness {I} LUFS, true peak {TP} dBFS")
if abs(I + 14) > 0.5: bad.append(f"LOUDNESS {I}")
if TP > -1.0: bad.append(f"TRUE-PEAK {TP}")
pk = 20 * np.log10(max(1e-9, float(np.abs(x).max())))
print(f"sample peak {pk:.2f} dBFS")
if pk > -0.5: bad.append(f"PEAK {pk:.2f}")
# splices
d = np.abs(np.diff(m))
cuts = []
for v in plan["voice"]:
    a = v["at"]; b = v["at"] + (v["e"] - v["s"])
    cuts += [(v["id"], "in", a), (v["id"], "out", b)]
nclick = 0
for vid, kind, t in cuts:
    n = int(t * sr)
    if n < sr or n > len(m) - sr: continue
    ref = np.percentile(d[n - int(0.3 * sr): n + int(0.3 * sr)], 95) + 1e-6
    step = d[n - int(0.004 * sr): n + int(0.004 * sr)].max()
    if step > 6 * ref and step > 0.03: nclick += 1; bad.append(f"CLICK {vid} {kind} @ {t:.2f}s step {step:.3f} vs p95 {ref:.4f}")
print(f"{len(cuts)} splice points checked, {nclick} clicks")
# cuts inside speech (source envelope), pauses, effect gaps, bed level
def env_of(path):
    y, r = sf.read(path, always_2d=True); y = y.mean(axis=1); h = int(r * 0.01); k = len(y) // h
    e = 20 * np.log10(np.sqrt((y[:k * h].reshape(k, h) ** 2).mean(axis=1)) + 1e-9)
    return e, float(np.percentile(e, 90)) - 27.0
srcs = {}
for key, path in (("his", opt("--rec")), ("ai", opt("--gen"))):
    if path: srcs[key] = env_of(path)
ncut = 0
for v in plan["voice"]:
    if v["src"] not in srcs: continue
    e, thr = srcs[v["src"]]
    for kind, t in (("start", v["s"]), ("end", v["e"])):
        i = int(t / 0.01)
        if i < 1 or i >= len(e) - 1: continue
        lvl = float(e[max(0, i - 1) if kind == "end" else i])
        ncut += 1
        if lvl > thr: bad.append(f"CUT {v['id']} {kind} @ source {t:.2f}s: {lvl:.1f} dB, speech level - 27 dB = {thr:.1f} (the cut is inside a syllable)")
print(f"{ncut} voice cuts checked against the source envelopes")
voice = sorted(plan["voice"], key=lambda z: z["at"])
intro = plan["marks"].get("intro") if isinstance(plan.get("marks"), dict) else None
rests = plan["marks"].get("rests", []) if isinstance(plan.get("marks"), dict) else []   # Part 2: windows where the voice rests on purpose (password card holds); absent in Part 1
for a, b in zip(voice, voice[1:]):
    gap = b["at"] - (a["at"] + a["e"] - a["s"])
    mid = a["at"] + a["e"] - a["s"] + gap / 2
    if gap > 0.60 and not (intro and intro[0] - 0.5 <= mid <= intro[1] + 0.5) and not any(r[0] - 0.5 <= mid <= r[1] + 0.5 for r in rests): bad.append(f"PAUSE {gap:.2f}s between {a['id']} and {b['id']} @ {mid:.1f}s")
ct = sorted([c["t"] for c in plan["cues"]] + [0.0, plan["total"]])
for a, b in zip(ct, ct[1:]):
    if b - a >= 4.0: bad.append(f"CUEGAP {b - a:.1f}s without any sound effect at {a:.1f}s")
rp = opt("--report")
if rp:
    R = json.load(open(rp))
    print(f"bed: peak {R['bgm_peak_linear']}, under speech {R['bgm_speech_gain']}, in gaps {R['bgm_gap_gain']}")
    if R["bgm_peak_linear"] > 0.05 or R["bgm_speech_gain"] > 0.05 or R["bgm_gap_gain"] > 0.05: bad.append("BGM above 5 %")
    if R["bgm_speech_gain"] < 0.02: bad.append("BGM below 2 % (inaudible)")
    if abs(R["total_s"] - plan["total"]) > 0.5: bad.append(f"STALE report: audio {R['total_s']} s vs plan {plan['total']} s (run plp-audio.py after plp-build.py)")
    # SFXLEVEL (owner, 7 Dec 2026): sound effects stay at least SFX_MARGIN_DB under the voice. Three readings, all from the stems plp-audio.py summed:
    #   whole video   voice stem LUFS - sfx stem LUFS >= 6 dB
    #   peaks         sfx sample peak <= 0.7 x voice sample peak (the reference engine's rule for effects)
    #   under speech  every cue that starts while the voice speaks: its first 400 ms are >= 6 dB below the voice in the same 400 ms (RMS)
    if "sfx_peak_linear" not in R: bad.append("SFXLEVEL no data: this report predates the check (run plp-audio.py again, it only adds measurements)")
    else:
        gap = R["stem_lufs_voice"] - R["stem_lufs_sfx"]
        ratio = R["sfx_peak_linear"] / max(1e-9, R["voice_peak_linear"])
        print(f"sfx: {gap:.1f} dB under the voice overall (>= {SFX_MARGIN_DB:g}), peak {ratio:.2f} x the voice peak (<= 0.70), "
              f"{R['sfx_cues_below_6db']} of {R['sfx_cues_under_speech']} cues under speech within {SFX_MARGIN_DB:g} dB (worst {R['sfx_min_margin_db']} dB)")
        if gap < SFX_MARGIN_DB: bad.append(f"SFXLEVEL whole video: effects only {gap:.1f} dB under the voice (need {SFX_MARGIN_DB:g})")
        if ratio > 0.7: bad.append(f"SFXLEVEL peaks: effect peak {ratio:.2f} x the voice peak (limit 0.70)")
        if R["sfx_cues_below_6db"]:
            w = ", ".join(f"{z['cue']}@{z['t']}s {z['margin_db']} dB" for z in R["sfx_worst_margins"] if z["margin_db"] < SFX_MARGIN_DB)
            bad.append(f"SFXLEVEL under speech: {R['sfx_cues_below_6db']} of {R['sfx_cues_under_speech']} cues are less than {SFX_MARGIN_DB:g} dB under the voice; worst: {w}")
# silence
s = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "silencedetect=n=-58dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
for l in s.splitlines():
    if "silence_start" in l: bad.append("SILENCE " + l.strip())
print("AUDIO GATE:", "clean" if not bad else f"{len(bad)} defects")
for b in bad: print("  ", b)
sys.exit(1 if bad else 0)
