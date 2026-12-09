#!/usr/bin/env python3
"""p2-charon-tts.py - Google AI Studio / Gemini TTS voice `Charon` for the Part 2 voice track (owner, 9 Dec 2026).

Replaces the edge-tts draft voice. The API key is read from $GEMINI_API_KEY, else from ~/.config/aitechapp/secrets.env (mode 600, outside every
repository, loaded by ~/.bashrc). It is sent only in the x-goog-api-key header of https://generativelanguage.googleapis.com and is never printed,
logged or put on a command line.

  p2-charon-tts.py say  --text "..." --out out.wav [--model M] [--style-file F]           one request
  p2-charon-tts.py beats --md docs/part2-tts-charon.md --outdir DIR [--only p2-hook,...]   one request per beat block of the markdown

Output: 24 kHz mono 16-bit WAV exactly as the API returns it (post-processing is p2-charon-mix.py's job; nothing here touches pitch or tempo).
The style prompt is a natural-language prefix ("Say ...:"), kept in video/config/voice-profile.json (`style_prompt`); a style that the model reads aloud
instead of following is caught by the caller (transcribe the first seconds), see p2-charon-mix.py --check.
"""
import argparse, base64, http.client, json, os, re, ssl, sys, time, urllib.error, urllib.request, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ENV_FILE = os.path.expanduser("~/.config/aitechapp/secrets.env")
PROFILE = os.path.join(HERE, "..", "config", "voice-profile.json")
CA = "/root/.ccr/ca-bundle.crt"
DEFAULT_MODEL = "gemini-2.5-flash-preview-tts"
VOICE = "Charon"


def load_key():
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if not k and os.path.exists(ENV_FILE):
        for line in open(ENV_FILE, encoding="utf-8"):
            m = re.match(r'\s*export\s+GEMINI_API_KEY="?([^"\n]+)"?', line)
            if m:
                k = m.group(1).strip()
    if not k:
        sys.exit("GEMINI_API_KEY is not set and %s has no key" % ENV_FILE)
    return k


def style_from(path=None):
    if path:
        return open(path, encoding="utf-8").read().strip()
    try:
        return json.load(open(PROFILE, encoding="utf-8")).get("style_prompt", "").strip()
    except (OSError, ValueError):
        return ""


def synth(text, model=DEFAULT_MODEL, voice=VOICE, style="", key=None, tries=7):
    """returns (pcm bytes, sample rate). Retries 429 / 5xx with a growing wait; any other error stops."""
    key = key or load_key()
    prompt = ("%s\n\n%s" % (style, text)) if style else text
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:streamGenerateContent?alt=sse" % model
    ctx = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()
    last = None
    for n in range(tries):
        req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"),
                                     headers={"Content-Type": "application/json", "x-goog-api-key": key})
        try:
            pcm, rate = b"", 24000
            with urllib.request.urlopen(req, timeout=240, context=ctx) as r:
                for raw in r:
                    if not raw.startswith(b"data:"):
                        continue
                    obj = json.loads(raw[5:].decode("utf-8"))
                    for part in obj["candidates"][0]["content"].get("parts", []):
                        if "inlineData" in part:
                            m = re.search(r"rate=(\d+)", part["inlineData"].get("mimeType", ""))
                            if m:
                                rate = int(m.group(1))
                            pcm += base64.b64decode(part["inlineData"]["data"])
            if not pcm:
                raise ValueError("no audio in the answer")
            return pcm, rate
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace")[:300]
            msg = re.sub(r"(AQ\.|AIza)[A-Za-z0-9_.-]+", "[REDACTED]", msg)
            last = "HTTP %d %s" % (e.code, msg)
            if e.code in (429, 500, 502, 503, 504):
                # free-tier TTS is limited per minute (measured 9 Dec 2026: two long requests in a row, then 429; a tiny one passed minutes later): wait it out
                time.sleep(30 * (n + 1) if e.code == 429 else 4 * (n + 1) ** 2)
                continue
            break
        except (urllib.error.URLError, http.client.HTTPException, OSError, KeyError, StopIteration, ValueError) as e:
            last = "%s: %s" % (type(e).__name__, e)
            time.sleep(3 * (n + 1))
    raise RuntimeError("TTS request failed: %s" % last)


def write_wav(path, pcm, rate):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)


def beat_blocks(md_path):
    """{beat id: text} from the ### headings + ```text blocks of part2-tts-charon.md (lines of one beat are joined with a space)."""
    t = open(md_path, encoding="utf-8").read()
    out = {}
    for m in re.finditer(r"^### (p2-[\w-]+)[^\n]*\n```text\n(.*?)\n```", t, re.S | re.M):
        out[m.group(1)] = " ".join(x.strip() for x in m.group(2).splitlines() if x.strip())
    return out


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("say")
    a.add_argument("--text", required=True)
    a.add_argument("--out", required=True)
    a.add_argument("--model", default=DEFAULT_MODEL)
    a.add_argument("--style-file")
    a.add_argument("--no-style", action="store_true")
    b = sub.add_parser("beats")
    b.add_argument("--md", required=True)
    b.add_argument("--outdir", required=True)
    b.add_argument("--model", default=DEFAULT_MODEL)
    b.add_argument("--style-file")
    b.add_argument("--only", default="")
    a2 = ap.parse_args()
    key = load_key()
    style = "" if getattr(a2, "no_style", False) else style_from(a2.style_file)
    if a2.cmd == "say":
        pcm, rate = synth(a2.text, a2.model, VOICE, style, key)
        write_wav(a2.out, pcm, rate)
        print("%s: %.2f s at %d Hz (%s, %s)" % (a2.out, len(pcm) / 2 / rate, rate, a2.model, VOICE))
        return
    os.makedirs(a2.outdir, exist_ok=True)
    want = [x for x in a2.only.split(",") if x]
    for bid, text in beat_blocks(a2.md).items():
        if want and bid not in want:
            continue
        out = os.path.join(a2.outdir, bid + ".wav")
        if os.path.exists(out):
            print("skip (exists)", out)
            continue
        pcm, rate = synth(text, a2.model, VOICE, style, key)
        write_wav(out, pcm, rate)
        print("%s: %.2f s, %d words" % (bid, len(pcm) / 2 / rate, len(text.split())))


if __name__ == "__main__":
    main()
