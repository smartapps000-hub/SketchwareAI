#!/usr/bin/env python3
"""Part 2 (Jul-Dec 2027) DRAFT voice track: male Telugu edge-tts voice tuned to the owner's measured pitch and pace, the owner's own
face-cam welcome clip at p2-welcome and his own Jai Hind recording at the end, written as an edit plan that scripts/plp-audio.py and
scripts/plp-audio-gate.py read (same plan schema as Part 1).  It is a TIMING / CLARITY DRAFT: the final voice is the owner's own recording.

Reads   docs/part2-script-final.md  (beats = '### p2-...', spoken lines = '- తె: ...', phonetic line = the next backticked line).
Writes  <out>/gen48.wav      all synthesized lines in one file (48 kHz mono, 0.5 s of silence before each line)
        <out>/rec48.wav      the face clip's audio (the plan's 'his' source)
        <out>/plan.json      total, voice pieces, marks ({"intro": null, "rests": [[t0, t1], ...]}), cues  (plp-audio.py / gate schema)
        <out>/captions.json  one entry per line: beat, start, end, Telugu, phonetic   (scripts/p2-draft-preview.py draws the animatic)
        <out>/timing.json    per beat: window from the script (plan), measured voice length, where the draft runs longer / shorter

Voice  : te-IN-MohanNeural.  Calibration (9 Dec 2026, owner's recording asr/rec16.wav, 435 s): median f0 147.5 Hz (p10 125.8, p90 176.1),
         101.9 words/min overall, 118.1 words/min while speaking.  Mohan at +0 Hz / +0 % measured f0 131.2 Hz, 126.5 wpm speaking, so the defaults are
         --pitch +19Hz --rate -7%  (measured with those: f0 about 147 Hz, 117.7 wpm speaking, 101.5 wpm overall).  Pitch and pace are matched; the
         TIMBRE is Microsoft's stock voice, not a clone of his.
Network: edge-tts is Microsoft's online service: the script text (no password in it, Rule B) leaves the session.  The session proxy's CA is used
         (certifi.where patched), TLS verification stays on.
Usage  : wv/bin/python scripts/p2-draft-voice.py --out DIR [--face-clip ../assets/brand/face-intro-welcome.mp4] [--voice te-IN-MohanNeural] [--rate -7%] [--pitch +19Hz]
"""
import argparse, asyncio, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT_MD = os.path.join(HERE, "..", "docs", "part2-script-final.md")
JAIHIND = "/home/user/video-sources/sources/raw/voice/teaser_v218_jaihind.wav"   # the owner's own closing line, 0.30-4.78 s (as in Part 1)
JH_S, JH_E = 0.30, 4.78
GAP_LINE, GAP_BEAT = 0.35, 0.45        # seconds of silence between lines of a beat / between beats (the gate's PAUSE limit is 0.60 s: gap + any lead-in must stay under it)
HOLD_PW = 8.0                          # a password card is held at least 8 s with nothing else moving (script, p2-pw2a / p2-pw2b); the voice counts toward it
PW_BEATS = ("p2-pw2a", "p2-pw2b")
WHOOSH = ("whoosh_a", "whoosh_b", "whoosh_c")


def parse_script(path):
    beats, cur = [], None
    lines = open(path, encoding="utf-8").read().splitlines()
    for i, ln in enumerate(lines):
        m = re.match(r"^### (p2-[a-z0-9]+) \(([^)]*?)\)?\s*$", ln) or re.match(r"^### (p2-[a-z0-9]+) \((.*)\)\s*$", ln)
        if m:
            cur = {"id": m.group(1), "window": m.group(2), "lines": []}
            beats.append(cur)
            continue
        if cur is not None and ln.startswith("- తె:"):
            te = ln[len("- తె:"):].strip()
            ph = ""
            if i + 1 < len(lines) and lines[i + 1].strip().startswith("`"):
                ph = lines[i + 1].strip().strip("`")
            cur["lines"].append({"te": te, "ph": ph})
    return beats


def window_seconds(w):
    m = re.match(r"(\d+):(\d+)-(\d+):(\d+)", w)
    if not m:
        return None
    a, b, c, d = map(int, m.groups())
    return (c * 60 + d) - (a * 60 + b)


async def synth_line(text, voice, rate, pitch, out_mp3, tries=4):
    import certifi
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"      # session proxy CA; certificate verification stays ON
    import edge_tts
    last = None
    for k in range(tries):
        try:
            c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
            with open(out_mp3, "wb") as f:
                async for ch in c.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
            if os.path.getsize(out_mp3) > 2000:
                return
        except Exception as e:     # network hiccup: wait and try again
            last = e
        await asyncio.sleep(2 + 3 * k)
    raise RuntimeError("edge-tts failed for: %s (%s)" % (text[:40], last))


def to_wav48(mp3, wav):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", wav], check=True)
    x, _ = sf.read(wav, dtype="float64")
    return x if x.ndim == 1 else x.mean(1)


def speech_bounds(x):
    """first and last 5 ms frame within 35 dB of the line's 95th-percentile level, widened by 30 ms / 70 ms (edge-tts pads its files)."""
    h = int(0.005 * SR)
    k = len(x) // h
    e = 20 * np.log10(np.sqrt((x[:k * h].reshape(k, h) ** 2).mean(1)) + 1e-9)
    on = np.where(e > np.percentile(e, 95) - 35.0)[0]
    s = max(0.0, on[0] * 0.005 - 0.03)
    t = min(len(x) / SR, (on[-1] + 1) * 0.005 + 0.07)
    return s, t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--face-clip", default=None, help="the owner's face-cam welcome clip (assets/brand/face-intro-welcome.mp4)")
    ap.add_argument("--voice", default="te-IN-MohanNeural")
    ap.add_argument("--rate", default="-7%")
    ap.add_argument("--pitch", default="+19Hz")
    ap.add_argument("--script", default=SCRIPT_MD)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    beats = parse_script(a.script)
    assert len(beats) >= 12, "script beats not found"

    face_dur = 0.0
    if a.face_clip:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.face_clip, "-vn", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", os.path.join(a.out, "rec48.wav")], check=True)
        r, _ = sf.read(os.path.join(a.out, "rec48.wav"))
        face_dur = len(r) / SR
    else:
        sf.write(os.path.join(a.out, "rec48.wav"), np.zeros(SR), SR)

    # lines to synthesize: the welcome greeting sentence is the face clip's job; the closing line is the owner's own recording
    todo = []
    for b in beats:
        if b["id"] == "p2-outro":
            continue
        for j, ln in enumerate(b["lines"]):
            te, ph = ln["te"], ln["ph"]
            if b["id"] == "p2-welcome" and j == 0 and a.face_clip:
                te = te.split(".", 1)[1].strip() if "." in te else te        # drop "వెల్కమ్ బ్యాక్ టు ది ఏఐటెక్ యాప్."
                ph = ph.split(".", 1)[1].strip() if "." in ph else ph
            todo.append((b["id"], j, te, ph))

    async def run_all():
        for n, (bid, j, te, ph) in enumerate(todo):
            p = os.path.join(a.out, "line_%02d.mp3" % n)
            if not os.path.exists(p) or os.path.getsize(p) < 2000:
                await synth_line(te, a.voice, a.rate, a.pitch, p)
            print("synth %2d/%d %s #%d" % (n + 1, len(todo), bid, j), flush=True)
    asyncio.run(run_all())

    # one source file with 0.5 s of silence before every line; remember each line's speech bounds inside it
    gen, pos, src = [], 0.0, {}
    for n, (bid, j, te, ph) in enumerate(todo):
        x = to_wav48(os.path.join(a.out, "line_%02d.mp3" % n), os.path.join(a.out, "line_%02d.wav" % n))
        s, e = speech_bounds(x)
        gen.append(np.zeros(int(0.5 * SR)))
        pos += 0.5
        src[(bid, j)] = (pos + s, pos + e, te, ph)
        gen.append(x)
        pos += len(x) / SR
    gen.append(np.zeros(SR))
    sf.write(os.path.join(a.out, "gen48.wav"), np.concatenate(gen), SR, subtype="FLOAT")

    # timeline
    t = 0.4
    voice, caps, cues, rests, timing = [], [], [], [], []
    wi = 0
    for b in beats:
        t_beat = t
        lead = 0.1 if b["id"] in PW_BEATS else 0.0      # the beat's whoosh plays 0.1 s before the card's line (gate PAUSE: 0.45 + 0.1 <= 0.60)
        cues.append({"n": WHOOSH[wi % 3], "t": round(t_beat, 3), "db": -10.0})
        wi += 1
        t += lead
        first = True
        if b["id"] == "p2-welcome" and a.face_clip:
            voice.append({"id": "p2-welcome-face", "src": "his", "at": round(t, 3), "s": 0.0, "e": round(face_dur, 3)})
            caps.append({"beat": b["id"], "start": round(t, 3), "end": round(t + face_dur, 3), "te": "(Hi everyone, welcome back to the AiTechApp: the owner's own face-cam clip)",
                         "ph": "Hi everyone, welcome back to the AiTechApp", "face": True})
            cues.append({"n": "pop_b", "t": round(t + 0.02, 3), "db": -14.0})
            t += face_dur + GAP_LINE
            first = False
        if b["id"] == "p2-outro":
            at = t
            voice.append({"id": "p2-outro", "src": "jaihind", "at": round(at, 3), "s": JH_S, "e": JH_E})
            caps.append({"beat": b["id"], "start": round(at, 3), "end": round(at + JH_E - JH_S, 3), "te": b["lines"][0]["te"] if b["lines"] else "", "ph": b["lines"][0]["ph"] if b["lines"] else "", "own": True})
            cues.append({"n": "chime_a", "t": round(at + JH_E - JH_S + 0.1, 3), "db": -12.0})
            t = at + (JH_E - JH_S)
            timing.append({"beat": b["id"], "window_s": window_seconds(b["window"]), "voice_s": round(JH_E - JH_S, 2), "beat_s": round(t - t_beat, 2)})
            continue
        v0 = t
        n_lines = len(b["lines"])
        for j in range(n_lines):
            key = (b["id"], j)
            if key not in src:
                continue
            s, e, te, ph = src[key]
            if not first:
                t += 0.0
            voice.append({"id": b["id"] if j == 0 else "%s.%d" % (b["id"], j), "src": "ai", "at": round(t, 3), "s": round(s, 3), "e": round(e, 3)})
            caps.append({"beat": b["id"], "start": round(t, 3), "end": round(t + (e - s), 3), "te": te, "ph": ph})
            if b["id"] not in PW_BEATS:
                cues.append({"n": "text_pop" if j == 0 else "tick_soft", "t": round(t + 0.05, 3), "db": -15.0})
            t += (e - s)
            if j < n_lines - 1:
                t += GAP_LINE
            first = False
        v1 = t
        if b["id"] in PW_BEATS:
            extra = max(0.0, HOLD_PW - (v1 - v0))      # the card is on screen while the voice speaks: only the part of the 8 s hold the voice does not cover is a rest
            if extra > 0.0:
                rests.append([round(v1, 3), round(v1 + extra, 3)])
                t += extra
        timing.append({"beat": b["id"], "window_s": window_seconds(b["window"]), "voice_s": round(v1 - v0 + (face_dur + GAP_LINE if (b["id"] == "p2-welcome" and a.face_clip) else 0), 2),
                       "beat_s": round(t - t_beat, 2)})       # beat_s = lead-in + voice + any password-card hold, i.e. what the picture has to cover
        t += GAP_BEAT
    total = round(t + 1.6, 3)      # closing hold under the fade-out

    # a sound-effect gap of 4 s or more fails the owner's CUEGAP rule: soft ticks fill the gaps (placeholders for the picture's own cues)
    cues.sort(key=lambda c: c["t"])
    grid = [0.0] + [c["t"] for c in cues] + [total]
    for x0, x1 in zip(grid, grid[1:]):
        k = 1
        while x1 - (x0 + 3.0 * k) > 0.8 and 3.0 * k < (x1 - x0):
            cues.append({"n": "tick_soft", "t": round(x0 + 3.0 * k, 3), "db": -18.0})
            k += 1
    cues.sort(key=lambda c: c["t"])

    plan = {"total": total, "voice": voice, "marks": {"intro": None, "rests": rests}, "cues": cues}
    json.dump(plan, open(os.path.join(a.out, "plan.json"), "w"), indent=1)
    json.dump(caps, open(os.path.join(a.out, "captions.json"), "w"), indent=1, ensure_ascii=False)
    for z in timing:
        w = z["window_s"]
        z["verdict"] = None if not w else ("fits" if z["beat_s"] <= w else "runs %.1f s past its planned window" % (z["beat_s"] - w))
    json.dump(timing, open(os.path.join(a.out, "timing.json"), "w"), indent=1, ensure_ascii=False)
    n_ai = sum(1 for v in voice if v["src"] == "ai")
    print("plan: %d s total (%d:%02d), %d synthesized lines, %d voice pieces, %d cues, %d password holds" % (total, total // 60, total % 60, n_ai, len(voice), len(cues), len(rests)))


if __name__ == "__main__":
    main()
