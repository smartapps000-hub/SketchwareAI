#!/usr/bin/env python3
"""Gemini TTS for the 38 Telugu turns of the 2027 Traditional B&W Panchangam tutorial, with key rotation.

  python3 scripts/tts_rotate.py [--dry-run] [--turn T01-01] [--force] [--out public/vo]

Keys: GEMINI_API_KEY_1 .. GEMINI_API_KEY_7 via scripts/gemini_keys.py (process env -> ~/.config/aitechapp/gemini_keys.env -> gitignored repo .env; unique values only). Only COUNTS are ever
printed ("7/7 loaded"); no key value is printed, logged, written to a file or put in a URL.
Endpoints: TTS = POST .../v1beta/models/<model>:generateContent with header x-goog-api-key (models gemini-3.8-flash-tts, fallback gemini-3.8-flash-lite-tts; voices Puck / Fenrir / Charon).
Interactions (text / agent calls, NOT used for TTS): POST https://generativelanguage.googleapis.com/v1beta/interactions, Content-Type: application/json, header x-goog-api-key, e.g. model "gemini-4-hydrogen".
Voices (not to be swapped): A = Puck, B = Fenrir, H = Charon. HTTP 429 / quota -> the next of the 7 keys, then the fallback model.
Output per turn: public/vo/<TURN_ID>.wav, 48 kHz stereo PCM (the model's 24 kHz mono is resampled with ffmpeg) + 0.30 s of tail silence (the timeline subtracts that tail).
If 0/7 keys are loaded: ONE line is printed, nothing is generated and nothing is faked (exit code 3); the render then uses the PENDING VO draft path (pre-timed slots).
"""
import argparse, base64, json, os, re, stat, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import gemini_keys  # noqa: E402
try:
    import panch_script as ps  # noqa: E402  (the 38-turn script, not part of this commit: copy it beside this file)
except ImportError:
    ps = None

MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]
API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
INTERACTIONS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"   # recorded for text/agent calls; TTS uses generateContent above
STYLE = {  # delivery direction per speaker tag, spoken instruction only (never read aloud)
    "COMEDIC_PLAYFUL": "Say in Telugu, playful and comedic, quick and expressive, with natural surprise",
    "CHALLENGING_RIVALRY": "Say in Telugu, confident and teasing, a friendly rival, punchy",
    "REGULAR_ANCHOR": "Say in Telugu, clear, warm and steady like a tutorial anchor, unhurried",
}


def synth(text, voice, tag, keys, state):
    """returns raw PCM s16le 24 kHz mono bytes; rotates keys on 429 / quota, then falls back to the lite model"""
    body = {
        "contents": [{"parts": [{"text": f"{STYLE[tag]}: {text}"}]}],
        "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}},
    }
    last = None
    for mi in range(state["model"], len(MODELS)):
        for _ in range(len(keys)):
            k = keys[state["key"] % len(keys)]
            req = urllib.request.Request(API.format(model=MODELS[mi]), data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": k})
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    j = json.loads(r.read())
                part = j["candidates"][0]["content"]["parts"][0]["inlineData"]
                return base64.b64decode(part["data"])
            except urllib.error.HTTPError as e:
                last = e.code
                if e.code in (429, 403, 503):           # quota / rate / overloaded: next key
                    state["key"] += 1
                    time.sleep(1.5)
                    continue
                raise SystemExit(f"TTS error {e.code} on {MODELS[mi]} (no key value shown)")
            except (urllib.error.URLError, KeyError, IndexError, TimeoutError):
                state["key"] += 1
                last = "net"
        state["model"] = mi + 1 if mi + 1 < len(MODELS) else mi
    raise SystemExit(f"TTS: every key and model failed (last status {last}); nothing was faked")


def to_wav(pcm, out):
    p = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-af", "apad=pad_dur=0.30,aresample=48000", "-ac", "2", "-c:a", "pcm_s16le", str(out)], input=pcm, capture_output=True)
    if p.returncode:
        raise SystemExit("ffmpeg failed: " + p.stderr.decode()[-300:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--turn")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--out", default=str(HERE.parent / "public" / "vo"))
    a = ap.parse_args()
    if ps is None:
        raise SystemExit("panch_script.py (the 38-turn script) is not next to tts_rotate.py")
    r = gemini_keys.load()
    keys = r["keys"]
    for n in r["skipped"]:
        print("note:", n, file=sys.stderr)
    turns = [t for t in ps.TURNS if not a.turn or t[0] == a.turn]
    out = Path(a.out)
    if a.dry_run:
        print(f"dry run: {len(turns)} turns -> {out}/<ID>.wav; voices A={ps.VOICE['A']} B={ps.VOICE['B']} H={ps.VOICE['H']}; models {MODELS[0]} (fallback {MODELS[1]}); {gemini_keys.summary(r)}")
        for t in turns[:3]:
            print(f"  {t[0]} {t[1]} {ps.VOICE[t[1]]} {ps.TAG[t[1]]} chars={len(t[2])}")
        return 0
    if not keys:
        print(f"TTS BLOCKED: GEMINI_API_KEY_1..7 missing (0/7 loaded): ask the user to inject them from the restricted Drive Doc \"{gemini_keys.DRIVE_DOC}\" (or drop in public/vo/<TURN_ID>.wav); no voice generated or faked")
        return 3
    out.mkdir(parents=True, exist_ok=True)
    state = {"key": 0, "model": 0}
    n = 0
    for tid, who, text in [(t[0], t[1], t[2]) for t in turns]:
        dest = out / f"{tid}.wav"
        if dest.exists() and not a.force:
            continue
        to_wav(synth(text, ps.VOICE[who], ps.TAG[who], keys, state), dest)
        n += 1
        print(f"{tid} ok ({n}/{len(turns)}) keys {r['loaded']}/7 (unique {r['unique']})")
    print(f"generated {n} turn(s); {gemini_keys.summary(r)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
