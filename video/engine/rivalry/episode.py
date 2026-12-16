"""Episode glue: christian-TTS-{A,B,F,S}.txt (the words) + christian-timeline.json (scenes, tags, personas) -> skit.json for
`node scripts/gemini-api.mjs skit`. Standard library only. Also enforces the opening-hook rule.

    python3 episode.py skit  --timeline ../../scripts/christian-timeline.json --scripts ../../scripts --prefix christian --out skit.json
    python3 episode.py check --timeline ../../scripts/christian-timeline.json --scripts ../../scripts --prefix christian
"""
import argparse, json, re, sys
from pathlib import Path

ID = re.compile(r'^[A-Z]\d{2}-\d{2}$')
TOOLS = {  # a tool mascot is on screen only while a turn names it (Latin or the Telugu-letter spelling the TTS text uses)
    'PIXELLAB': re.compile(r'pixel\s*lab|\u0c2a\u0c3f\u0c15\u0c4d\u0c38\u0c46\u0c32\u0c4d\s*\u0c32\u0c4d\u0c2f\u0c3e\u0c2c\u0c4d', re.I),
    'ZARCHIVER': re.compile(r'z\s*archiver|\u0c1c\u0c46\u0c21\u0c4d\s*\u0c06\u0c30\u0c4d\u0c15\u0c48\u0c35\u0c30\u0c4d', re.I),
    'PHOTOSHOP': re.compile(r'photoshop|\u0c2b\u0c4b\u0c1f\u0c4b\u0c37\u0c3e\u0c2a\u0c4d', re.I),
}
LATIN = re.compile(r'[A-Za-z]')
BROLL_KINDS = ('price_vs_free', 'zoom_split', 'order_chat', 'receipt', 'exploded_layers', 'workflow', 'chart_compare')
DATE_WORDS = re.compile('తేదీ|తారీఖు|డేట్|గడువు|క్యాలెండర్|నెలల|ఈరోజు|రోజులో')   # Madam never talks about dates or calendar details


def read_turn_file(path):
    out, cur = {}, None
    for raw in Path(path).read_text(encoding='utf-8').split('\n'):
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        if ID.match(line):
            if line in out:
                raise ValueError('duplicate turn id %s in %s' % (line, path))
            cur = line; out[cur] = ''
        elif cur:
            out[cur] = (out[cur] + ' ' + line).strip()
        else:
            raise ValueError('text before the first id in %s: %r' % (path, line[:40]))
    return out


def load_turns(scripts_dir, prefix, actors='ABFS'):
    turns, owner = {}, {}
    for a in actors:
        f = Path(scripts_dir) / ('%s-TTS-%s.txt' % (prefix, a))
        if not f.exists():
            continue
        for i, text in read_turn_file(f).items():
            if i in turns:
                raise ValueError('turn %s appears in two files' % i)
            turns[i] = text; owner[i] = a
    return turns, owner


# textbook words the owner asked to replace with spoken Telugu (14 Dec 2026 audit); spoken tutorial forms such as "నొక్కండి" stay fine
BOOKISH = ['అనుసరించండి', 'వేచి ఉండండి', 'వాడుకునే అనుమతి', 'కాంట్రాస్ట్', 'నేపథ్యం', 'పఠన', 'సూచనలు']


def mascots_for(text):
    return [name for name, rx in TOOLS.items() if rx.search(text)]


def check(timeline, turns, owner, routes):
    problems = []
    ids = [t['id'] for s in timeline['scenes'] for t in s['turns']]
    for i in ids:
        if i not in turns: problems.append('timeline turn %s has no text in the TTS files' % i)
    for i, text in turns.items():
        # Telugu letters only in what the TTS reads: a Latin word or a digit in a Telugu line can make the model switch to English
        # (the 4:58 "It's good to be here!" artifact of the first animatic) and mispronounces app names
        body = re.sub(r'\[[^\]]*\]|<[^>]*>', '', text)
        if LATIN.search(body): problems.append('%s: Latin letters in the TTS text (spell it in Telugu letters): %s' % (i, ''.join(LATIN.findall(body))[:20]))
        if re.search(r'[0-9\u20b9]', body): problems.append('%s: digits or a currency sign in the TTS text (write the number in Telugu words)' % i)
        for w in BOOKISH:
            if w in body: problems.append('%s: bookish word "%s" (say it the way people talk)' % (i, w))
    for i in turns:
        if i not in ids: problems.append('TTS turn %s is not in the timeline' % i)
    if len(set(ids)) != len(ids): problems.append('a turn id is used twice in the timeline')
    valid = set(routes['routes']) | set(routes['aliases'])
    for s in timeline['scenes']:
        for t in s['turns']:
            if t['emotion_tag'] not in valid: problems.append('%s: unknown tag %s' % (t['id'], t['emotion_tag']))
            if t['id'] in owner and owner[t['id']] != t['actor']: problems.append('%s: actor %s but it sits in the %s file' % (t['id'], t['actor'], owner[t['id']]))
            if t['emotion_tag'] in ('REGULAR_ANCHOR', 'REGULAR_ORIGINAL') and t['actor'] not in ('H', 'ANCHOR', 'HOST'):
                pass  # an actor may speak in the anchor voice on purpose (pattern B lines); only the voice is locked
            if t['actor'] == 'F' and t['emotion_tag'] != 'FEMALE_INTERFERENCE': problems.append('%s: actor F must use FEMALE_INTERFERENCE' % t['id'])
    # v1.5.0 cast rules: Samba (S) is the only speaker of REGULAR_ANCHOR (Charon, locked); Madam (F) is always STRICT (Kore)
    for s in timeline['scenes']:
        for t in s['turns']:
            if t['emotion_tag'] in ('REGULAR_ANCHOR', 'REGULAR_ORIGINAL') and t['actor'] != 'S':
                problems.append('%s: REGULAR_ANCHOR (Charon) belongs to Samba (actor S) only' % t['id'])
            if t['actor'] == 'S' and t['emotion_tag'] not in ('REGULAR_ANCHOR', 'REGULAR_ORIGINAL'):
                problems.append('%s: Samba speaks as REGULAR_ANCHOR (Charon) in every line' % t['id'])
            if t['actor'] == 'F' and t.get('persona') not in (None, 'STRICT'):
                problems.append('%s: Madam is STRICT (Kore) in every line' % t['id'])
    # opening hook (owner's 15 Dec 2026 text): Editor A cries first (SAD_HEARTBROKEN), Madam's flashback, B comforts (EMPATHY_SUPPORT),
    # Samba enters; zero software UI and no tool name before the first UI scene, which Samba opens as REGULAR_ANCHOR
    sc = timeline['scenes']
    first_ui = next((k for k, s in enumerate(sc) if s.get('ui_on_screen')), None)
    if first_ui is None: problems.append('no scene has UI on screen')
    else:
        pre = sc[:first_ui]
        hook = []
        for s in pre:
            if s.get('kind') != 'hook': break
            hook.append(s)
        if not hook: problems.append('the episode must open with scenes of kind "hook"')
        hook_ids = [t['id'] for s in hook for t in s['turns']]
        # v1.6.0: the owner's 13 opening turns plus Madam's two further scoldings (C01-14 after C01-05, C01-15 after C01-10); C01-02 is her first
        want = ['C01-01', 'C01-02', 'C01-03', 'C01-04', 'C01-05', 'C01-14', 'C01-06', 'C01-07', 'C01-08', 'C01-09', 'C01-10', 'C01-15', 'C01-11', 'C01-12', 'C01-13']
        if hook_ids != want: problems.append('the hook must be the opening turns %s in order (got %s)' % (want, hook_ids))
        f_hook = [t for s in hook for t in s['turns'] if t['actor'] == 'F']
        if len(f_hook) != 3: problems.append('Madam (F) must scold exactly three times in the opening (got %d)' % len(f_hook))
        for t in f_hook:
            if DATE_WORDS.search(turns.get(t['id'], '')): problems.append('%s: Madam scolds only; no date, deadline or calendar talk in her lines' % t['id'])
        f_late = [t['id'] for s in sc[len(hook):] for t in s['turns'] if t['actor'] == 'F']
        if f_late: problems.append('Madam (F) is in the opening only; later turns by F: %s' % f_late)
        tags = [t['emotion_tag'] for s in hook for t in s['turns']]
        if not tags or tags[0] != 'SAD_HEARTBROKEN': problems.append('the hook must open with SAD_HEARTBROKEN, got %s' % tags[:1])
        if 'EMPATHY_SUPPORT' not in tags: problems.append('the hook needs an EMPATHY_SUPPORT beat (Friend B comforts)')
        if 'FEMALE_INTERFERENCE' not in tags[:3]: problems.append('Madam\'s flashback (FEMALE_INTERFERENCE) must come right after the first line')
        for s in pre:
            if s.get('mascots'): problems.append('%s: tool mascot before the pain reveal' % s['id'])
            for t in s['turns']:
                if mascots_for(turns.get(t['id'], '')): problems.append('%s names a tool before the first UI scene' % t['id'])
        if sc[first_ui]['turns'][0]['emotion_tag'] != 'REGULAR_ANCHOR': problems.append('the first UI scene must be opened by REGULAR_ANCHOR (Charon)')
    # stage data the renderer relies on
    pids = set()
    for s in sc:
        st = s.get('stage') or {}
        if st.get('meme'):
            m = st['meme']
            pids.add(m['pattern'])
            if m['turn'] not in [t['id'] for t in s['turns']]: problems.append('%s: meme turn %s is not in the scene' % (s['id'], m['turn']))
            if m['pattern'] in (17, 46, 47, 55, 78, 100) or m['pattern'] >= 100: problems.append('%s: meme #%s is reserved or above 99' % (s['id'], m['pattern']))
        for c in st.get('chips', []):
            if c['turn'] not in [t['id'] for t in s['turns']]: problems.append('%s: chip "%s" names turn %s outside the scene' % (s['id'], c['text'], c['turn']))
            if re.search(r'[\u0c00-\u0c7f]', c['text']): problems.append('%s: chip "%s" holds Telugu script (write it in English letters)' % (s['id'], c['text']))
        for b in st.get('broll', []):
            if b['kind'] not in BROLL_KINDS: problems.append('%s: unknown b-roll kind %s' % (s['id'], b['kind']))
            if b['turn'] not in [t['id'] for t in s['turns']]: problems.append('%s: b-roll names turn %s outside the scene' % (s['id'], b['turn']))
    return problems


def build_skit(timeline, turns):
    lines = []
    for s in timeline['scenes']:
        for t in s['turns']:
            l = {'id': t['id'], 'actor': t['actor'], 'emotion_tag': t['emotion_tag'], 'text': turns[t['id']]}
            if t.get('persona'): l['persona'] = t['persona']
            if t.get('gender'): l['gender'] = t['gender']
            if t.get('pad_ms') is not None: l['pad_ms'] = t['pad_ms']  # e.g. the sign-off keeps 600 ms of silence after the last word
            if t.get('style_instructions'): l['style_instructions'] = t['style_instructions']
            lines.append(l)
    return {'model': 'gemini-3.8-flash-tts', 'lines': lines}


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['skit', 'check'])
    ap.add_argument('--timeline', required=True); ap.add_argument('--scripts', required=True)
    ap.add_argument('--prefix', default='christian'); ap.add_argument('--out')
    a = ap.parse_args()
    here = Path(__file__).resolve().parent
    tl = json.loads(Path(a.timeline).read_text(encoding='utf-8'))
    turns, owner = load_turns(a.scripts, a.prefix)
    routes = json.loads((here / 'routes.json').read_text(encoding='utf-8'))
    probs = check(tl, turns, owner, routes)
    if probs:
        print('\n'.join('PROBLEM: ' + p for p in probs)); sys.exit(1)
    print('episode ok: %d scenes, %d turns' % (len(tl['scenes']), sum(len(s['turns']) for s in tl['scenes'])))
    if a.cmd == 'skit':
        Path(a.out).write_text(json.dumps(build_skit(tl, turns), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print('wrote', a.out)
