#!/usr/bin/env python3
"""p2-charon-tts.py - Google AI Studio / Gemini TTS voice `Charon` for the Part 2 voice track (owner, 9 Dec 2026).

Replaces the edge-tts draft voice. The keys are read from $GEMINI_API_KEYS (comma list), else $GEMINI_API_KEY, else from
~/.config/aitechapp/secrets.env (mode 600, outside every repository, loaded by ~/.bashrc; `GEMINI_API_KEYS` first, `GEMINI_API_KEY` = key #1 kept for old
callers). A key is sent only in the x-goog-api-key header of https://generativelanguage.googleapis.com and is never printed, logged or put on a command line
(log lines name a key by its number and the first 8 hex digits of its SHA-256 only).

Failover (owner's directive of 9 Dec 2026): `KeyPool` uses the first usable key and stays on it. A 429 that names a PER-DAY quota marks that key exhausted until
the next midnight Pacific time (kept across processes in ~/.config/aitechapp/key-state.json, mode 600, fingerprints only) and switches to the next key at once;
a per-minute 429 puts the key on a short cool-down (the server's retryDelay, else 45 s) and switches; an invalid key (400 API key not valid / 401 / 403) is dropped for
the session. When every usable key is only cooling down the call waits for the soonest one; when none can work today it raises AllKeysExhausted with a per-key summary.

  p2-charon-tts.py say  --text "..." --out out.wav [--model M] [--style-file F]           one request
  p2-charon-tts.py beats --md docs/part2-tts-charon.md --outdir DIR [--only p2-hook,...]   one request per beat block of the markdown
  p2-charon-tts.py keys                                                                    health of every key (models list, no TTS quota used) + saved state

Output: 24 kHz mono 16-bit WAV exactly as the API returns it (post-processing is p2-charon-mix.py's job; nothing here touches pitch or tempo).
The style prompt is a natural-language prefix ("Say ...:"), kept in video/config/voice-profile.json (`style_prompt`); a style that the model reads aloud
instead of following is caught by the caller (transcribe the first seconds), see p2-charon-mix.py --check.
"""
import argparse, base64, hashlib, http.client, json, os, re, ssl, sys, time, urllib.error, urllib.request, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ENV_FILE = os.path.expanduser("~/.config/aitechapp/secrets.env")
PROFILE = os.path.join(HERE, "..", "config", "voice-profile.json")
CA = "/root/.ccr/ca-bundle.crt"
DEFAULT_MODEL = "gemini-2.5-flash-preview-tts"
VOICE = "Charon"


STATE_FILE = os.path.expanduser("~/.config/aitechapp/key-state.json")


class AllKeysExhausted(RuntimeError):
    pass


def fingerprint(key):
    """first 8 hex digits of the key's SHA-256: the only thing that ever names a key in a log or a state file."""
    return hashlib.sha256(key.encode("utf-8")).hexdigest()[:8]


def next_daily_reset(now=None):
    """epoch of the next midnight Pacific time (Google's free-tier daily quotas reset then; 08:00 UTC in winter)."""
    now = time.time() if now is None else now
    try:
        from datetime import datetime, timedelta
        from zoneinfo import ZoneInfo
        tz = ZoneInfo("America/Los_Angeles")
        d = datetime.fromtimestamp(now, tz)
        nxt = (d + timedelta(days=1)).replace(hour=0, minute=0, second=5, microsecond=0)
        return nxt.timestamp()
    except Exception:
        day = 86400
        r = (int(now) // day) * day + 8 * 3600 + 5
        return r if r > now else r + day


def _log(msg):
    print("[tts-keys] " + msg, file=sys.stderr, flush=True)


class KeyPool:
    """Ordered Gemini keys with session-level failover (see the module docstring). Keys are held in memory only; nothing prints one."""

    def __init__(self, keys, state_path=STATE_FILE):
        seen, self.keys = set(), []
        for k in keys:
            k = k.strip()
            if k and k not in seen:
                seen.add(k)
                self.keys.append(k)
        self.state_path = state_path
        self.cur = 0
        self.bad = {}      # fingerprint -> reason (invalid key: dropped for this process)
        self.daily = {}    # fingerprint -> epoch until which the per-day quota is spent (kept in the state file)
        self.cool = {}     # fingerprint -> time.monotonic() until which the per-minute limit holds
        self.used = {}     # fingerprint -> requests that returned audio in this process
        self._load_state()

    def __bool__(self):
        return bool(self.keys)

    def number(self, key):
        return self.keys.index(key) + 1

    def _load_state(self):
        try:
            st = json.load(open(self.state_path, encoding="utf-8"))
        except (OSError, ValueError):
            return
        now = time.time()
        for fp, until in (st.get("daily") or {}).items():
            if isinstance(until, (int, float)) and until > now:
                self.daily[fp] = until

    def _save_state(self):
        d = os.path.dirname(self.state_path)
        try:
            os.makedirs(d, exist_ok=True)
            tmp = self.state_path + ".%d.tmp" % os.getpid()
            fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump({"daily": self.daily, "note": "fingerprints only; a key's per-day TTS quota is spent until that epoch (next midnight Pacific)"}, f)
            os.replace(tmp, self.state_path)
        except OSError:
            pass

    def pick(self):
        """the key to use now. Sticky: stays on the current key while it works. Waits when every usable key is only cooling down."""
        while True:
            now, mono = time.time(), time.monotonic()
            order = self.keys[self.cur:] + self.keys[:self.cur]
            live = [k for k in order if fingerprint(k) not in self.bad and self.daily.get(fingerprint(k), 0) <= now]
            if not live:
                raise AllKeysExhausted(self.summary())
            ready = [k for k in live if self.cool.get(fingerprint(k), 0) <= mono]
            if ready:
                self.cur = self.keys.index(ready[0])
                return ready[0]
            wait = min(self.cool[fingerprint(k)] - mono for k in live)
            _log("every usable key is on a per-minute cool-down: waiting %.0f s" % min(max(wait, 1), 90))
            time.sleep(min(max(wait, 1), 90))

    def _next_hint(self, key):
        n = len([k for k in self.keys if fingerprint(k) not in self.bad and self.daily.get(fingerprint(k), 0) <= time.time() and k != key])
        return "%d other usable key(s) left" % n

    def daily_exhausted(self, key):
        fp = fingerprint(key)
        self.daily[fp] = next_daily_reset()
        self._save_state()
        _log("key #%d (fp %s): per-day TTS quota spent, off until the next midnight Pacific; %s" % (self.number(key), fp, self._next_hint(key)))

    def cooldown(self, key, seconds):
        fp = fingerprint(key)
        self.cool[fp] = time.monotonic() + max(5.0, min(float(seconds), 300.0))
        _log("key #%d (fp %s): per-minute limit, cool-down %.0f s; %s" % (self.number(key), fp, seconds, self._next_hint(key)))

    def invalid(self, key, why):
        fp = fingerprint(key)
        self.bad[fp] = why
        _log("key #%d (fp %s): dropped for this session (%s); %s" % (self.number(key), fp, why, self._next_hint(key)))

    def ok(self, key):
        fp = fingerprint(key)
        self.used[fp] = self.used.get(fp, 0) + 1

    def summary(self):
        now, mono = time.time(), time.monotonic()
        rows = []
        for i, k in enumerate(self.keys, 1):
            fp = fingerprint(k)
            if fp in self.bad:
                s = "dropped (%s)" % self.bad[fp]
            elif self.daily.get(fp, 0) > now:
                s = "per-day quota spent until %s UTC" % time.strftime("%Y-%m-%d %H:%M", time.gmtime(self.daily[fp]))
            elif self.cool.get(fp, 0) > mono:
                s = "per-minute cool-down %.0f s" % (self.cool[fp] - mono)
            else:
                s = "usable"
            rows.append("#%d fp %s: %s (%d audio requests this run)" % (i, fp, s, self.used.get(fp, 0)))
        return "no Gemini key can synthesize right now. " + "; ".join(rows)


def _keys_from_env_text(text, name):
    m = re.search(r'^\s*export\s+%s="?([^"\n]+)"?' % name, text, re.M)
    return [x.strip() for x in m.group(1).split(",") if x.strip()] if m else []


def load_keys():
    """every configured key, in order: $GEMINI_API_KEYS, else the file's GEMINI_API_KEYS, then $GEMINI_API_KEY / the file's GEMINI_API_KEY (duplicates dropped)."""
    keys = [x.strip() for x in os.environ.get("GEMINI_API_KEYS", "").split(",") if x.strip()]
    text = open(ENV_FILE, encoding="utf-8").read() if os.path.exists(ENV_FILE) else ""
    if not keys:
        keys = _keys_from_env_text(text, "GEMINI_API_KEYS")
    single = os.environ.get("GEMINI_API_KEY", "").strip()
    keys += [single] if single else _keys_from_env_text(text, "GEMINI_API_KEY")
    seen, out = set(), []
    for k in keys:
        if k not in seen:
            seen.add(k)
            out.append(k)
    return out


_POOL = None


def load_key():
    """kept for old callers (p2-charon-mix.py passes the result straight to synth): the shared KeyPool for this process."""
    global _POOL
    if _POOL is None:
        keys = load_keys()
        if not keys:
            sys.exit("no Gemini key: set GEMINI_API_KEYS / GEMINI_API_KEY or put it in %s" % ENV_FILE)
        _POOL = KeyPool(keys)
    return _POOL


def style_from(path=None):
    if path:
        return open(path, encoding="utf-8").read().strip()
    try:
        return json.load(open(PROFILE, encoding="utf-8")).get("style_prompt", "").strip()
    except (OSError, ValueError):
        return ""


def _quota_kind(body_text):
    """('day' | 'minute', retry seconds) for a 429 body. Per-day = a quotaId / message naming PerDay (measured 9 Dec 2026: GenerateRequestsPerDayPerProjectPerModel-FreeTier)."""
    day = bool(re.search(r"PerDay|per day|daily", body_text, re.I))
    secs = 45.0
    try:
        err = json.loads(body_text).get("error", {})
        for d in err.get("details", []):
            rd = d.get("retryDelay")
            if rd:
                m = re.match(r"([\d.]+)s", rd)
                if m:
                    secs = float(m.group(1)) + 2
            for v in d.get("violations", []) or []:
                if re.search(r"PerDay", str(v.get("quotaId", "")) + str(v.get("quotaMetric", "")), re.I):
                    day = True
    except (ValueError, AttributeError):
        pass
    return ("day" if day else "minute"), secs


def synth(text, model=DEFAULT_MODEL, voice=VOICE, style="", key=None, tries=7, system=None):
    """returns (pcm bytes, sample rate). `key` = a KeyPool (what load_key() returns), a plain key string, or None (the shared pool).
    A 429 per-day quota or an invalid key switches to the next key at once, a per-minute 429 cools that key down and switches; 5xx / network errors retry on the
    same key with a growing wait; any other HTTP error stops. Raises AllKeysExhausted when no key can work today."""
    pool = key if isinstance(key, KeyPool) else (KeyPool([key]) if isinstance(key, str) and key else load_key())
    prompt = ("%s\n\n%s" % (style, text)) if style else text
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    if system:   # 14 Dec 2026: gemini-3.8-flash-tts reads a style prefix aloud; a systemInstruction carries the direction instead
        body["systemInstruction"] = {"parts": [{"text": system}]}
    url = "https://generativelanguage.googleapis.com/v1beta/models/%s:streamGenerateContent?alt=sse" % model
    ctx = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()
    last = None
    attempts = tries + 3 * len(pool.keys)
    n = 0
    while n < attempts:
        k = pool.pick()
        req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"),
                                     headers={"Content-Type": "application/json", "x-goog-api-key": k})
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
            pool.ok(k)
            return pcm, rate
        except urllib.error.HTTPError as e:
            full = e.read().decode("utf-8", "replace")
            msg = re.sub(r"(AQ\.|AIza)[A-Za-z0-9_.-]+", "[REDACTED]", full)[:300]
            last = "HTTP %d %s" % (e.code, msg)
            if e.code == 429:
                kind, secs = _quota_kind(full)
                if kind == "day":
                    pool.daily_exhausted(k)
                else:
                    pool.cooldown(k, secs)
                continue          # switching keys is free: it does not use an attempt
            if e.code in (401, 403) or (e.code == 400 and re.search(r"API key not valid|API_KEY_INVALID|key expired", full, re.I)):
                pool.invalid(k, "HTTP %d" % e.code)
                continue
            n += 1
            if e.code in (500, 502, 503, 504):
                time.sleep(4 * n ** 2)
                continue
            break
        except (urllib.error.URLError, http.client.HTTPException, OSError, KeyError, StopIteration, ValueError) as e:
            last = "%s: %s" % (type(e).__name__, e)
            n += 1
            time.sleep(3 * n)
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


def keys_report():
    """health of every configured key without using TTS quota: GET /v1beta/models, plus what the state file says about per-day quotas."""
    pool = load_key()
    ctx = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()
    for i, k in enumerate(pool.keys, 1):
        fp = fingerprint(k)
        req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models?pageSize=50", headers={"x-goog-api-key": k})
        try:
            with urllib.request.urlopen(req, timeout=40, context=ctx) as r:
                names = [m.get("name", "") for m in json.load(r).get("models", [])]
            st = "OK, TTS model listed" if any("flash-preview-tts" in x for x in names) else "OK, TTS model NOT listed"
        except urllib.error.HTTPError as e:
            st = "HTTP %d" % e.code
        except Exception as e:
            st = type(e).__name__
        until = pool.daily.get(fp)
        q = "per-day quota spent until %s UTC" % time.strftime("%Y-%m-%d %H:%M", time.gmtime(until)) if until else "no per-day mark saved"
        print("key #%d fp %s: %s; %s" % (i, fp, st, q))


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
    sub.add_parser("keys")
    a2 = ap.parse_args()
    if a2.cmd == "keys":
        return keys_report()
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
