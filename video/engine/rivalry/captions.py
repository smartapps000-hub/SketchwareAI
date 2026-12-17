"""Roman-Telugu captions for the rivalry/tutorial episodes. Standard library only.

  * `romanize(text)`   Telugu script -> readable Roman Telugu ("ఇక నా వల్ల కాదురా" -> "ika naa valla kaaduraa"). Latin words, digits and
                       punctuation pass through unchanged (English tool words stay English, as the narrator says them).
  * `phrases(text)`    splits a turn into caption phrases at . ? ! ... , ; : and dashes.
  * `time_turn(...)`   gives every phrase and word a start/end second from the measured speech span of that turn's WAV.

Honest limit: the timing is **syllable-proportional inside the measured speech span, with phrase boundaries snapped to the pauses that
analyze.py found in the waveform**. It is not forced alignment and does not know where a word really starts; the output says so in
`alignment`. A caption can sit up to a few hundred milliseconds off inside a long phrase. Check the render by eye and ear.

    python3 captions.py video/out/tts-v2/christian/manifest.json --analysis video/out/tts-v2/christian/analysis.json \
        --out video/out/tts-v2/christian/captions.json
"""
import argparse, json, re, sys
from pathlib import Path

# --- Telugu -> Roman -----------------------------------------------------------------------------------------------------------
VOWELS = {'అ': 'a', 'ఆ': 'aa', 'ఇ': 'i', 'ఈ': 'ee', 'ఉ': 'u', 'ఊ': 'oo', 'ఋ': 'ru', 'ౠ': 'ruu', 'ఎ': 'e', 'ఏ': 'e', 'ఐ': 'ai',
          'ఒ': 'o', 'ఓ': 'o', 'ఔ': 'au'}
MATRAS = {'ా': 'aa', 'ి': 'i', 'ీ': 'ee', 'ు': 'u', 'ూ': 'oo', 'ృ': 'ru', 'ౄ': 'ruu', 'ె': 'e', 'ే': 'e', 'ై': 'ai', 'ొ': 'o',
          'ో': 'o', 'ౌ': 'au'}
CONS = {'క': 'k', 'ఖ': 'kh', 'గ': 'g', 'ఘ': 'gh', 'ఙ': 'ng', 'చ': 'ch', 'ఛ': 'chh', 'జ': 'j', 'ఝ': 'jh', 'ఞ': 'ny',
        'ట': 't', 'ఠ': 'th', 'డ': 'd', 'ఢ': 'dh', 'ణ': 'n', 'త': 't', 'థ': 'th', 'ద': 'd', 'ధ': 'dh', 'న': 'n',
        'ప': 'p', 'ఫ': 'ph', 'బ': 'b', 'భ': 'bh', 'మ': 'm', 'య': 'y', 'ర': 'r', 'ఱ': 'r', 'ల': 'l', 'ళ': 'l', 'వ': 'v',
        'శ': 'sh', 'ష': 'sh', 'స': 's', 'హ': 'h'}
VIRAMA, ANUSVARA, VISARGA, CHANDRABINDU = '్', 'ం', 'ః', 'ఁ'
LABIAL = set('పఫబభమ')
IGNORE = {'‌', '‍'}
TELUGU_RANGE = re.compile(r'[ఀ-౿]')
WORD = re.compile(r"[ఀ-౿‌‍]+|[A-Za-z0-9₹%+#/&@'’.\-]+|\s+|.", re.S)


def _next_index(s, i):
    j = i + 1
    while j < len(s) and s[j] in IGNORE:
        j += 1
    return j


def romanize_word(w):
    """One run of Telugu characters -> Roman."""
    out, i = [], 0
    while i < len(w):
        c = w[i]
        if c in IGNORE:
            i += 1; continue
        if c in CONS:
            j = _next_index(w, i)
            nxt = w[j] if j < len(w) else ''
            if nxt == VIRAMA:              # consonant cluster: no vowel after this consonant
                out.append(CONS[c]); i = j
            elif nxt in MATRAS:
                out.append(CONS[c] + MATRAS[nxt]); i = j
            else:
                out.append(CONS[c] + 'a')
        elif c in VOWELS:
            out.append(VOWELS[c])
        elif c == ANUSVARA:
            j = _next_index(w, i)
            nxt = w[j] if j < len(w) else ''
            out.append('m' if (nxt == '' or nxt in LABIAL) else 'n')
        elif c == VISARGA:
            out.append('h')
        elif c == CHANDRABINDU:
            out.append('n')
        elif c in MATRAS:                  # a dangling matra (defensive)
            out.append(MATRAS[c])
        elif c == VIRAMA:
            pass
        else:
            out.append(c)
        i += 1
    return ''.join(out)


# Brand / format names the viewer must recognise: the spoken Telugu-letter spelling (what the TTS reads) -> the name on screen.
LEX = [
    (re.compile('పిక్సెల్[\\s\u00a0]+ల్యాబ్'), 'Pixel Lab'),
    (re.compile('జెడ్[\\s\u00a0]+ఆర్కైవర్'), 'ZArchiver'),
    (re.compile('పి[\\s\u00a0]+ఎల్[\\s\u00a0]+పి'), 'PLP'),
    (re.compile('పి[\\s\u00a0]+ఎన్[\\s\u00a0]+జి'), 'PNG'),
    (re.compile('డి[\\s\u00a0]+పి[\\s\u00a0]+ఐ'), 'DPI'),
    (re.compile('ఏ[\\s\u00a0]+ఐ[\\s\u00a0]+టెక్[\\s\u00a0]+యాప్'), 'AI Tech App'),
    (re.compile('ఫోర్[\\s\u00a0]+కె'), '4K'),
    (re.compile('వైట్'), 'white'),       # owner, 17 Dec 2026: "white kyaalendar", not "vait kyaalendar"
]


def apply_lex(text):
    for rx, latin in LEX:
        glued = latin.replace(' ', '\u00a0')
        text = re.sub(rx.pattern + '([\u200c\u200d])?', lambda m, g=glued: g + ('-' if m.group(1) else ''), text)
    return text


def romanize(text):
    text = apply_lex(text)
    parts = []
    for m in WORD.finditer(text):
        tok = m.group(0)
        parts.append(romanize_word(tok) if TELUGU_RANGE.match(tok.lstrip(''.join(IGNORE))) else tok)
    s = ''.join(parts)
    s = s.replace('₹', 'Rs. ').replace('\u00a0', ' ')
    return re.sub(r'[ \t]+', ' ', s).strip()


# --- phrases and words ---------------------------------------------------------------------------------------------------------
CUE = re.compile(r'\[[^\]]*\]')
PHRASE_END = re.compile(r'(\.\.\.|…|[.?!;:—–])\s+|,\s+')


def clean(text):
    """Remove the inline voice cues ([sigh], [laughs] ...) and collapse spaces."""
    return re.sub(r'\s+', ' ', CUE.sub(' ', text)).strip()


def phrases(text):
    t = clean(text)
    out, last = [], 0
    for m in PHRASE_END.finditer(t):
        seg = t[last:m.end()].strip()
        if seg:
            out.append(seg)
        last = m.end()
    tail = t[last:].strip()
    if tail:
        out.append(tail)
    return out


def syllables(s):
    """A cheap, monotone weight for time sharing: vowel groups of the Roman form (at least 1 per token)."""
    r = romanize(s).lower()
    n = len(re.findall(r'[aeiou]+', r))
    n += len(re.findall(r'\d', r))
    return max(1, n)


def words_of(phrase):
    """Caption words: a brand name that is several Telugu words (Pixel Lab, ZArchiver, PLP ...) stays one caption word."""
    return [w for w in apply_lex(phrase).split(' ') if w]


# --- timing ---------------------------------------------------------------------------------------------------------------------
def time_turn(text, speech, pauses, fps, turn_start=0.0):
    """Phrase / word times (seconds from the start of the turn's WAV) inside the measured speech span.

    speech: {'start_s','end_s'} from analyze.py; pauses: list of {'start_frame','end_frame'}.
    """
    ph = phrases(text)
    if not ph:
        return []
    if not speech:
        return [{'te': p, 'roman': romanize(p), 'start_s': round(turn_start, 3), 'end_s': round(turn_start, 3), 'words': []} for p in ph]
    s0, s1 = float(speech['start_s']), float(speech['end_s'])
    span = max(0.05, s1 - s0)
    weights = [sum(syllables(w) for w in words_of(p)) + 0.35 for p in ph]   # +0.35: the breath after a phrase
    tot = sum(weights)
    edges, acc = [s0], 0.0
    for w in weights[:-1]:
        acc += w
        edges.append(s0 + span * acc / tot)
    edges.append(s1)
    # snap inner boundaries to the nearest measured pause centre when it is close (<= 0.45 s) and keeps the order
    centres = sorted(((p['start_frame'] + p['end_frame']) / 2.0 / fps) for p in (pauses or []))
    for k in range(1, len(edges) - 1):
        near = min(centres, key=lambda c: abs(c - edges[k]), default=None)
        if near is not None and abs(near - edges[k]) <= 0.45 and edges[k - 1] + 0.05 < near < edges[k + 1] - 0.05:
            edges[k] = near
    out = []
    for k, p in enumerate(ph):
        a, b = edges[k], edges[k + 1]
        ws = words_of(p)
        wt = [syllables(w) for w in ws]
        wtot = float(sum(wt)) or 1.0
        wa, wlist = a, []
        for w, x in zip(ws, wt):
            wb = wa + (b - a) * x / wtot
            wlist.append({'te': w, 'roman': romanize(w), 'start_s': round(wa, 3), 'end_s': round(wb, 3)})
            wa = wb
        out.append({'te': p, 'roman': romanize(p), 'start_s': round(a, 3), 'end_s': round(b, 3), 'words': wlist})
    return out


def build(manifest, analysis, fps):
    turns = {}
    for t in manifest:
        a = analysis['turns'].get(t['id'], {})
        turns[t['id']] = {
            'actor': t['actor'], 'voice': t['voice'], 'emotion_tag': t['emotion_tag'],
            'roman': romanize(clean(t['text'])),
            'phrases': time_turn(t['text'], a.get('speech'), a.get('pauses'), fps),
        }
    return {'alignment': 'syllable-proportional inside the measured speech span, phrase boundaries snapped to measured pauses '
                         '(not forced alignment)',
            'romanization': 'rule-based Roman Telugu (casual spelling: aa ee oo long vowels; no diacritics); English words unchanged',
            'fps': fps, 'turns': turns}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('manifest')
    ap.add_argument('--analysis', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--fps', type=int, default=None)
    a = ap.parse_args(argv)
    man = json.loads(Path(a.manifest).read_text(encoding='utf-8'))
    ana = json.loads(Path(a.analysis).read_text(encoding='utf-8'))
    fps = a.fps or ana.get('fps', 60)
    res = build(man, ana, fps)
    Path(a.out).write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
    print('captions for %d turns -> %s' % (len(res['turns']), a.out))
    return 0


if __name__ == '__main__':
    sys.exit(main())
