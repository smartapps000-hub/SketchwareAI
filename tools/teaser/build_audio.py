#!/usr/bin/env python3
"""Sketchware AI v2.1.8 master teaser: voice cuts + original score + SFX test mix (see docs/teaser-script-v218.md).
Usage: build_audio.py <assets/channel-brand dir> <out dir>.  Needs ffmpeg and numpy."""
import sys, os, json, subprocess, numpy as np
A, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
SR = 48000
def load(p, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", p] + (["-af", af] if af else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def save(p, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", p],
                   input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)
def env_db(x, hop=480):
    n = len(x) // hop; e = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12); return 20 * np.log10(e)
def trim(x, rel=12, pad=0.08):
    d = env_db(x); thr = np.percentile(d, 10) + rel; idx = np.where(d > thr)[0]
    if len(idx) == 0: return x
    a = max(0, int((idx[0] * 0.01 - pad) * SR)); b = min(len(x), int(((idx[-1] + 1) * 0.01 + pad) * SR)); return fade(x[a:b])
LEAD = {}
def trim_k(x, k):
    d = env_db(x); thr = np.percentile(d, 10) + 12; idx = np.where(d > thr)[0]; a = max(0, int((idx[0] * 0.01 - 0.08) * SR))
    LEAD[k] = a / SR; return trim(x)
def fade(x, ms=10):
    k = int(SR * ms / 1000); x = x.copy(); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def onsets(x, mind=0.22, rel=12):
    d = env_db(x); thr = np.percentile(d, 10) + rel; on = []; low = 0; was_low = True
    for i, v in enumerate(d):
        if v < thr: low += 1
        else:
            if was_low and (low * 0.01 >= mind or not on): on.append(round(i * 0.01, 2))
            low = 0
        was_low = v < thr
    return on
def seg(x, a, b): return fade(x[int(a * SR):int(b * SR)])
SRC = os.path.join(A, "audio", "source")
tts = {k: trim_k(load(os.path.join(SRC, f"teaser_v218_{k}.wav")), k) for k in ["s1", "s2", "s3", "s4", "s5", "s6"]}
WT = json.load(open(os.path.join(A, "audio", "cuts", "word_times_source.json"), encoding="utf-8"))
# teaser_v218_jaihind.wav = outro line (0-3.2 s, "మీ ఆదర ప్రేమాభిమానాలతో... ఏ ఐ టెక్ యాప్స్") + "జై హింద్" 3.28 + "జై భారత్" 4.00-4.78 (Whisper)
jh = load(os.path.join(SRC, "teaser_v218_jaihind.wav")); outro = trim(seg(jh, 0.0, 3.20)); tts["jaihind"] = fade(jh[int(3.18 * SR):int(4.95 * SR)], 6)
own = load(os.path.join(SRC, "own_voice_hooks.wav"),
           "highpass=f=80,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=5:release=80")
# Hook boundaries from the Whisper (hi) word times + energy gaps: A | B at the energy minimum near 3.0 s, gap 5.65-6.12, gap 12.79-13.11
d = env_db(own); w = np.arange(285, 326); ab = (w[np.argmin(d[w])]) * 0.01
cuts = {"hook_a": (0.40, ab), "hook_b": (ab, 5.78), "hook_c": (6.02, 12.95), "hook_d": (13.05, len(own) / SR)}
hooks = {k: trim(seg(own, *v)) for k, v in cuts.items()}
os.makedirs(os.path.join(A, "audio", "cuts"), exist_ok=True)
save(os.path.join(A, "audio", "cuts", "outro_line.wav"), outro); save(os.path.join(A, "audio", "cuts", "jaihind_sting.wav"), tts["jaihind"])
for k, v in hooks.items(): save(os.path.join(A, "audio", "cuts", k + ".wav"), v)
# S6: L76 (5.02-7.36 s in the original file, Whisper) out, Hook C in its place; times shift with the leading trim
s6raw = load(os.path.join(SRC, "teaser_v218_s6.wav")); s6t = trim(s6raw); lead = (len(s6raw) - len(s6t)) / SR  # approx
a, b = 5.30, 7.52; off = np.argmax(np.abs(s6raw) > 0.02) / SR - 0.08; a -= max(0, off); b -= max(0, off)
gap = np.zeros(int(0.25 * SR), np.float32)
s6 = np.concatenate([fade(s6t[:int(a * SR)]), gap, hooks["hook_c"], gap, fade(s6t[int(b * SR):])])
tts["s6"] = s6; save(os.path.join(A, "audio", "cuts", "teaser_v218_s6_edited.wav"), s6)
intro = load(os.path.join(A, "video", "intro_video.mp4")); sub2 = load(os.path.join(A, "video", "like_and_comment_subscribe_video2.mp4"))
plan = [("S1", tts["s1"], 0.5), ("INTRO", None, 0.0), ("HOOK_C", hooks["hook_c"], 0.6), ("S2", tts["s2"], 0.5),
        ("HOOK_A", hooks["hook_a"], 0.7), ("S3", tts["s3"], 0.35), ("HOOK_D", hooks["hook_d"], 0.8), ("S4", tts["s4"], 0.5),
        ("HOOK_B", hooks["hook_b"], 0.7), ("S5", tts["s5"], 0.6), ("S6", tts["s6"], 0.45), ("OUTRO", outro, 0.3), ("STING", tts["jaihind"], 0.0)]
t = 0.0; tl = []
for name, clip, g in plan:
    dur = len(intro) / SR if name == "INTRO" else len(clip) / SR
    item = {"part": name, "start": round(t, 2), "end": round(t + dur, 2)}
    if clip is not None and name.startswith("S") and name != "STING": item["line_onsets"] = [round(t + o, 2) for o in onsets(clip)]
    tl.append(item); t += dur + g
T = t + 0.4; N = int(T * SR)
voice = np.zeros(N, np.float32); brand = np.zeros(N, np.float32); music = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
def put(buf, x, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(x)); buf[i:j] += g * x[:j - i]
P = {i["part"]: i for i in tl}
for name, clip, _ in plan:
    if clip is not None: put(voice, clip, P[name]["start"])
put(brand, intro, P["INTRO"]["start"]); put(brand, sub2, P["HOOK_D"]["start"] - 1.2, 0.6)
rng = np.random.default_rng(218); tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
def thud(d=0.45, f0=95, f1=38): s = tt(d); return np.sin(2 * np.pi * (f0 + (f1 - f0) * s / d) * s) * np.exp(-s * 7)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def impact(): x = thud(0.9, 110, 32); n = lp(noise(0.9), 40) * np.exp(-tt(0.9) * 5) * 0.8; return x + n
def riser(d=1.4): s = tt(d); return (lp(noise(d), 6) * 0.4 + 0.3 * np.sin(2 * np.pi * (200 + 900 * (s / d) ** 2) * s)) * (s / d) ** 2
def whoosh(d=0.45): s = tt(d); return lp(noise(d), 18) * np.sin(np.pi * s / d) ** 2 * 1.4
def click(): x = noise(0.012) * 0.6; return x - lp(x, 4)
def chime(): s = tt(0.9); return (np.sin(2 * np.pi * 1318.5 * s) + 0.6 * np.sin(2 * np.pi * 1975.5 * s)) * np.exp(-s * 5) * 0.35
def pop(): s = tt(0.07); return np.sin(2 * np.pi * (600 + 4000 * s) * s) * np.exp(-s * 40) * 0.6
def stamp(): x = thud(0.35, 140, 60) * 0.9; n = lp(noise(0.12), 3) * np.exp(-tt(0.12) * 30) * 0.5; x[:len(n)] += n; return x
def printer(): s = tt(0.9); return np.sign(np.sin(2 * np.pi * 120 * s)) * 0.12 * (np.sin(2 * np.pi * 7 * s) > 0) * np.exp(-s * 1.2)
def cymbal(): x = noise(1.3); return (x - lp(x, 3)) * np.exp(-tt(1.3) * 3.2) * 0.5
def on(part, i, default=None):
    o = P[part].get("line_onsets", []); return o[i] if i < len(o) else (default if default is not None else P[part]["start"])
cues = []
def cue(fx, at, g, label): put(sfx, fx, max(0, at), g); cues.append({"t": round(at, 2), "sfx": label})
cue(thud(), on("S1", 0), 0.9, "thud L01"); cue(thud(), on("S1", 1), 0.9, "thud L02"); cue(riser(1.2), on("S1", 3) - 0.2, 0.5, "riser L04")
cue(whoosh(), P["INTRO"]["start"] - 0.2, 0.6, "whoosh into intro"); cue(pop(), P["HOOK_C"]["start"], 0.5, "pop comment card")
cue(impact(), P["S2"]["end"] - 1.2, 0.9, "impact Sketchware AI"); cue(chime(), P["HOOK_A"]["start"], 0.6, "chime comment card A")
vp = [w for w in WT["s3"] if "प्ल" in w[0]]; cue(impact(), P["S3"]["start"] + (vp[0][1] if vp else 60.16) - LEAD["s3"] + 0.25, 1.0, "impact viplavam (word time)"); cue(riser(1.0), P["S3"]["start"] + 11, 0.4, "riser colour returns")
cue(whoosh(), P["S4"]["start"], 0.7, "whoosh power"); cue(thud(), P["S4"]["start"] + 0.3, 0.8, "thud asalu power")
for k in range(5, 12): cue(click(), on("S4", k, P["S4"]["start"] + 3 * k), 0.5, f"chip click S4 line {k}")
cue(printer(), on("S4", 18, P["S4"]["start"] + 45), 0.5, "printer ESC/POS"); cue(chime(), P["S4"]["end"] - 2.5, 0.6, "fixed ding")
cue(chime(), P["HOOK_B"]["start"], 0.6, "chime comment card B")
cue(stamp(), on("S5", 1, P["S5"]["start"] + 3), 1.0, "stamp 100% FREE"); cue(pop(), on("S5", 2, P["S5"]["start"] + 5), 0.7, "pop")
for k in (4, 6, 9, 12): cue(pop(), on("S5", k, P["S5"]["start"] + 3 * k), 0.5, f"pop S5 line {k}")
cue(riser(1.6), P["S6"]["start"] - 1.0, 0.5, "riser CTA"); cue(click(), P["S6"]["start"] + 6, 0.6, "click link card")
st = P["STING"]["start"]; cue(riser(0.25), st - 0.2, 0.6, "sting whoosh"); cue(impact(), st + 0.05, 1.0, "strike 1")
s2 = st + (4.00 - 3.18)
cue(impact(), s2, 1.1, "strike 2"); cue(cymbal(), s2, 0.7, "cymbal"); cue(click(), P["STING"]["end"] + 0.05, 0.9, "tak hard cut")
# original score: per-scene chords, pulse in S3 (after the old-days part) and S4, plucks in S5, hard stop before the sting
def tone(f, d, a=0.6, r=1.2):
    s = tt(d); e = np.minimum(1, s / a) * np.minimum(1, (d - s) / r); return (np.sin(2 * np.pi * f * s) + 0.5 * np.sin(2 * np.pi * f * 1.003 * s)) * e
def chord(fs, at, d, g=0.18):
    for f in fs: put(music, tone(f, d), at, g)
AM, F_, C_, G_, DM = [55, 110, 164.8, 220, 261.6], [43.65, 87.3, 130.8, 174.6, 220], [65.4, 130.8, 196, 261.6, 329.6], [49, 98, 146.8, 196, 246.9], [73.4, 146.8, 220, 293.7, 349.2]
def prog(a, b, chords, bar):
    k = 0; x = a
    while x < b - 0.5: chord(chords[k % len(chords)], x, min(bar + 1.0, b - x)); x += bar; k += 1
end = st - 0.25; beat = 60 / 92; bar = 4 * beat
prog(0.0, P["HOOK_A"]["end"], [AM, AM, F_, G_], bar)
prog(P["S3"]["start"], P["S3"]["start"] + 12, [DM], 6.0); prog(P["S3"]["start"] + 12, P["S4"]["start"], [AM, F_, C_, G_], bar)
prog(P["S4"]["start"], P["S5"]["start"], [AM, F_, C_, G_], bar); prog(P["S5"]["start"], end, [C_, G_, AM, F_], bar)
def kick(): s = tt(0.25); return np.sin(2 * np.pi * (120 - 75 * s / 0.25) * s) * np.exp(-s * 18)
def hat(): x = noise(0.03); return (x - lp(x, 3)) * np.exp(-tt(0.03) * 120) * 0.35
x = P["S3"]["start"] + 12
while x < P["S5"]["start"]:
    put(music, kick(), x, 0.55 if x > P["S4"]["start"] else 0.35)
    if x > P["S4"]["start"]: put(music, hat(), x + beat / 2, 0.5)
    x += beat
x = P["S5"]["start"]; notes = [523.3, 659.3, 784, 659.3]; k = 0
while x < end:
    s = tt(0.3); put(music, np.sin(2 * np.pi * notes[k % 4] * s) * np.exp(-s * 9), x, 0.12); x += beat / 2; k += 1
music[int(end * SR):] = 0; k = int(0.2 * SR); i = int(end * SR); music[i - k:i] *= np.linspace(1, 0.4, k)
def lufs(x):
    p = os.path.join(OUT, "_m.wav"); save(p, x)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    os.remove(p); return float(json.loads(r[r.rindex("{"):])["input_i"])
def to(x, target): return x * 10 ** ((target - lufs(x)) / 20)
voice, brand, music = to(voice, -16), to(brand, -20), to(music, -24)
sfx = sfx / max(1e-6, np.abs(sfx).max()) * 10 ** (-4 / 20)
mix = voice + brand + music + sfx
for n, x in [("stem_voice", voice), ("stem_brand", brand), ("stem_music", music), ("stem_sfx", sfx)]: save(os.path.join(OUT, n + ".wav"), x)
raw = os.path.join(OUT, "_mix.wav"); save(raw, mix / max(1.0, np.abs(mix).max()))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", "48000", "-ac", "2",
                "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(OUT, "teaser_v218_test_mix.mp3")], check=True)
os.remove(raw)
json.dump({"total_s": round(T, 2), "hook_cuts_s": {k: [round(a, 2), round(b, 2)] for k, (a, b) in cuts.items()},
           "s6_removed_L76_s": [5.30, 7.52], "parts": tl, "sfx": cues,
           "levels": {"voice": -16, "brand": -20, "music": -24, "sfx_peak_dbfs": -4, "master": "-14 LUFS, -1 dBTP"}},
          open(os.path.join(OUT, "timeline.json"), "w"), indent=1, ensure_ascii=False)
print("total %.1f s (%d:%04.1f)" % (T, T // 60, T % 60)); [print(i["part"], i["start"], i["end"], len(i.get("line_onsets", []))) for i in tl]
