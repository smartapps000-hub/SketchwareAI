"""Episode glue: christian-TTS-{A,B,H,F}.txt (the words) + christian-timeline.json (scenes, tags, personas) -> skit.json for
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


def load_turns(scripts_dir, prefix, actors='ABHFS'):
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
    # opening hook: 1A (sad) -> 1B (empathy) -> 1C pain, and zero software UI / tool mascot before the first UI scene
    sc = timeline['scenes']
    first_ui = next((k for k, s in enumerate(sc) if s.get('ui_on_screen')), None)
    if first_ui is None: problems.append('no scene has UI on screen')
    else:
        pre = sc[:first_ui]
        beats = [s.get('beat') for s in pre]
        if beats[:3] != ['1A', '1B', '1C']: problems.append('the scenes before the first UI scene must be beats 1A, 1B, 1C (got %s)' % beats)
        tags = [t['emotion_tag'] for s in pre for t in s['turns']]
        if tags[:2] != ['SAD_HEARTBROKEN', 'EMPATHY_SUPPORT']: problems.append('hook must open SAD_HEARTBROKEN then EMPATHY_SUPPORT, got %s' % tags[:2])
        for s in pre:
            if s.get('mascots'): problems.append('%s: tool mascot before the pain reveal' % s['id'])
            for t in s['turns']:
                if mascots_for(turns.get(t['id'], '')): problems.append('%s names a tool before the pain reveal' % t['id'])
        if sc[first_ui]['turns'][0]['emotion_tag'] != 'REGULAR_ANCHOR': problems.append('the first UI scene must be opened by REGULAR_ANCHOR (Charon)')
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
