#!/usr/bin/env python3
"""christian-tts.py - per-turn Gemini TTS WAVs for the christian-2027-standalone draft (owner's directive, 14 Dec 2026).

Reads docs/christian-2027-standalone-script.md ("### <turn id> | SPEAKER | note" followed by a ```text block```), speaks every turn with the
speaker's voice on `gemini-3.8-flash-tts` (default; --model overrides), reusing the key pool, failover and quota state of p2-charon-tts.py (keys come only
from ~/.config/aitechapp/secrets.env or the environment; no key is printed or written here). Output (git-ignored `out/`):

  out/christian-2027-standalone/<turn id>.wav        24 kHz mono 16-bit exactly as the API returns it (no DSP, [KEY: VOICE])
  out/christian-2027-standalone/manifest.json        per turn: speaker, voice, model, seconds, peak / RMS dBFS, words per second
  out/christian-2027-standalone/review-all.wav       the turns in script order with 0.45 s gaps (0.9 s after the hook), for one listen

  christian-tts.py list                        turns found in the script
  christian-tts.py gen [--only id,id] [--force] [--model M]
  christian-tts.py assemble

Free tier: about 10 TTS requests per key per day (measured on 2.5-flash; 3.8 is re-measured by the manifest). Existing WAVs are kept unless --force.
Nothing here listens to the audio: the numbers are sanity checks (length, level, silence), the owner's ear decides the voice and the Telugu.
"""
import argparse, hashlib, importlib.util, json, math, os, re, struct, sys, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
SCRIPT_MD = os.path.join(ROOT, "docs", "christian-2027-standalone-script.md")
OUT = os.path.join(ROOT, "out", "christian-2027-standalone")
DEFAULT_MODEL = "gemini-3.8-flash-tts"

VOICES = {"DEV": "Charon", "MASCOT": "Achird"}

STYLES = {
    # the owner's locked narration style (video/config/voice-profile.json style_prompt) is used for plain DEV lines
    "DEV": None,
    "DEV/hook": ("Say the following in natural, colloquial Telugu, in the tired, quiet, emotionally heavy voice of a young man who feels like giving up. "
                 "Slow pace, about 90 words per minute, soft, a clear pause at the dots, never dramatic, never sing-song. Say every word exactly as written."),
    "MASCOT": ("Say the following in natural, colloquial Telugu, in the warm, gentle, caring voice of a friendly companion who is consoling a friend and then "
               "cheering him up. Steady, unhurried, about 105 words per minute, soft and kind at the start and a little brighter towards the end. "
               "Say every word exactly as written."),
    "MASCOT/empathy": ("Say the following in natural, colloquial Telugu, in a very soft, slow, caring voice, like sitting next to a sad friend and comforting him. "
                       "About 90 words per minute, warm, steady, no excitement. Say every word exactly as written."),
}


def load_tts():
    spec = importlib.util.spec_from_file_location("p2tts", os.path.join(HERE, "p2-charon-tts.py"))
    mod = importlib.util.module_from_spec(spec)
    sys.modules["p2tts"] = mod
    spec.loader.exec_module(mod)
    return mod


def turns():
    text = open(SCRIPT_MD, encoding="utf-8").read()
    out = []
    for m in re.finditer(r"^### (b\d+-[a-z]+-\d+) \| (DEV|MASCOT)(?: \| ([^\n]*))?\n```text\n(.*?)\n```", text, re.S | re.M):
        tid, who, note, body = m.group(1), m.group(2), (m.group(3) or "").strip(), m.group(4).strip()
        if re.search(r"[A-Za-z0-9]", body):
            sys.exit("turn %s: Latin letters or digits in the TTS text (respell them in Telugu script)" % tid)
        key = who + "/hook" if (who == "DEV" and note.startswith("hook")) else who + "/empathy" if (who == "MASCOT" and note.startswith("empathy")) else who
        out.append({"id": tid, "speaker": who, "note": note, "text": body, "style_key": key})
    return out


def style_for(t, mod, use_style):
    """14 Dec 2026 measured: gemini-3.8-flash-tts READS an English style prefix aloud (10 words became 29 s) and refuses systemInstruction
    ("Developer instruction is not enabled for this model"); plain Telugu text is spoken correctly. So the default is no style (emotion comes from the text
    and its punctuation); --style keeps the old prefix for the 2.5 models only."""
    if not use_style:
        return ""
    s = STYLES.get(t["style_key"])
    return s if s else mod.style_from()


def wav_stats(path):
    with wave.open(path) as w:
        n, rate = w.getnframes(), w.getframerate()
        pcm = w.readframes(n)
    samples = struct.unpack("<%dh" % (len(pcm) // 2), pcm)
    peak = max(abs(s) for s in samples) or 1
    rms = math.sqrt(sum(s * s for s in samples) / len(samples)) or 1
    thr = 0.02 * 32768
    first = next((i for i, s in enumerate(samples) if abs(s) > thr), 0)
    last = next((i for i, s in enumerate(reversed(samples)) if abs(s) > thr), 0)
    return {"seconds": round(n / rate, 2), "rate": rate,
            "peak_dbfs": round(20 * math.log10(peak / 32768), 1), "rms_dbfs": round(20 * math.log10(rms / 32768), 1),
            "lead_silence_s": round(first / rate, 2), "tail_silence_s": round(last / rate, 2)}


def cmd_gen(args):
    mod = load_tts()
    os.makedirs(OUT, exist_ok=True)
    mpath = os.path.join(OUT, "manifest.json")
    manifest = json.load(open(mpath, encoding="utf-8")) if os.path.exists(mpath) else {}
    only = set(args.only.split(",")) if args.only else None
    pool = mod.load_key()
    for t in turns():
        if only and t["id"] not in only:
            continue
        path = os.path.join(OUT, t["id"] + ".wav")
        sha = hashlib.sha1(t["text"].encode("utf-8")).hexdigest()[:12]
        old = manifest.get(t["id"], {})
        stale = bool(old.get("text_sha")) and old["text_sha"] != sha   # a WAV made from an older text of this turn is never kept
        if os.path.exists(path) and not args.force and not stale:
            print("keep", t["id"])
            continue
        voice = VOICES[t["speaker"]]
        pcm, rate = mod.synth(t["text"], model=args.model, voice=voice, style=style_for(t, mod, args.style), key=pool)
        mod.write_wav(path, pcm, rate)
        st = wav_stats(path)
        words = len(t["text"].split())
        st.update({"speaker": t["speaker"], "voice": voice, "model": args.model, "words": words, "text_sha": sha,
                   "words_per_s": round(words / max(st["seconds"], 0.1), 2)})
        manifest[t["id"]] = st
        json.dump(manifest, open(mpath, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print("ok  %-14s %-6s %-6s %5.1fs  peak %5.1f  rms %5.1f  lead %.2fs tail %.2fs" % (
            t["id"], t["speaker"], voice, st["seconds"], st["peak_dbfs"], st["rms_dbfs"], st["lead_silence_s"], st["tail_silence_s"]), flush=True)
    print(pool.summary() if hasattr(pool, "summary") else "")


def _norm(s):
    return [w for w in re.sub(r"[^\u0C00-\u0C7F\s]", " ", s).split() if w]


def cmd_check(_args):
    """transcribes every kept WAV with gemini-3.8-flash (text model, audio input) and compares the words with the script: a missing or added word, or an English
    instruction read aloud, shows up as a low ratio / an English line. Nothing here is a listening test."""
    import base64, difflib, ssl, time, urllib.request, urllib.error
    mod = load_tts()
    keys = mod.load_keys()
    n_req = 0
    ctx = ssl.create_default_context(cafile=mod.CA) if os.path.exists(mod.CA) else ssl.create_default_context()
    report = {}
    for t in turns():
        p = os.path.join(OUT, t["id"] + ".wav")
        if not os.path.exists(p):
            continue
        body = {"contents": [{"parts": [{"text": "Transcribe this audio exactly as spoken. Telugu in Telugu script, any English words in English letters. Output only the transcript."},
                                         {"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(open(p, "rb").read()).decode()}}]}]}
        got = None
        for i in range(8):
            key = keys[n_req % len(keys)]   # rotate the keys: the text model's free per-minute limit is per key
            n_req += 1
            req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", data=json.dumps(body).encode(),
                                         headers={"Content-Type": "application/json", "x-goog-api-key": key})
            try:
                got = json.load(urllib.request.urlopen(req, timeout=120, context=ctx))["candidates"][0]["content"]["parts"][0]["text"].strip()
                break
            except (urllib.error.URLError, OSError, KeyError, ValueError):
                time.sleep(3 + 2 * i)
        a, b = _norm(t["text"]), _norm(got or "")
        ratio = round(difflib.SequenceMatcher(None, a, b).ratio(), 2) if got else None
        english = bool(got and re.search(r"[A-Za-z]{3,}", got))
        report[t["id"]] = {"ratio": ratio, "english_in_transcript": english, "heard": got}
        print("%-14s ratio %s english %s :: %s" % (t["id"], ratio, english, (got or "(no answer)")[:160]), flush=True)
    json.dump(report, open(os.path.join(OUT, "asr-check.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)


def cmd_assemble(_args):
    order = [t["id"] for t in turns()]
    rate, chunks = None, []
    for tid in order:
        p = os.path.join(OUT, tid + ".wav")
        if not os.path.exists(p):
            print("missing", tid)
            continue
        with wave.open(p) as w:
            rate = rate or w.getframerate()
            chunks.append((tid, w.readframes(w.getnframes())))
    if not chunks:
        sys.exit("nothing to assemble")
    out = b""
    for tid, pcm in chunks:
        out += pcm + b"\x00\x00" * int(rate * (0.9 if tid == "b0-dev-1" else 0.45))
    with wave.open(os.path.join(OUT, "review-all.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(out)
    print("review-all.wav %.1f s, %d turns" % (len(out) / 2 / rate, len(chunks)))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list")
    g = sub.add_parser("gen")
    g.add_argument("--only")
    g.add_argument("--force", action="store_true")
    g.add_argument("--model", default=DEFAULT_MODEL)
    g.add_argument("--style", action="store_true", help="send the style prefix (only for the 2.5 TTS models: 3.8 reads it aloud)")
    sub.add_parser("check")
    sub.add_parser("assemble")
    a = ap.parse_args()
    if a.cmd == "list":
        for t in turns():
            print(t["id"], t["speaker"], VOICES[t["speaker"]], t["style_key"], len(t["text"].split()), "words")
    elif a.cmd == "gen":
        cmd_gen(a)
    elif a.cmd == "check":
        cmd_check(a)
    else:
        cmd_assemble(a)


if __name__ == "__main__":
    main()
