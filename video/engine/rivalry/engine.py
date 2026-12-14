"""Local, standard-library topic compiler for the 150 rivalry patterns. No network, no writes outside --out.

Voices are NOT decided here: `routes.json` is a snapshot of `node scripts/gemini-api.mjs routes` (the one routing table);
tests/test_rivalry.py fails when the snapshot and the live table differ.

v2 (14 Dec 2026): EMOTION_TAG per line (REGULAR_ANCHOR / SAD_HEARTBROKEN / EMPATHY_SUPPORT / CHALLENGING_RIVALRY /
COMEDIC_PLAYFUL / FEMALE_INTERFERENCE), personas for the female actor, Charon locked to REGULAR_ANCHOR.
"""
import argparse, hashlib, json, re
from pathlib import Path
from functools import lru_cache

HERE = Path(__file__).resolve().parent
SLOTS = {'TOPIC', 'OLD_PAIN', 'SMART_TOOL', 'LIVE_STEP', 'CTA'}
ALIASES = {'LIVE_DEMO_STEP': 'LIVE_STEP', 'CTA_LINK_AND_PASSWORD': 'CTA'}
SFX_APPROVAL = {'CC0', 'YouTube Audio Library', 'owned-original', 'licensed-pack'}
CHARON = 'Charon'
ANCHOR_TAG = 'REGULAR_ANCHOR'


@lru_cache(maxsize=8)
def load(name):
    return json.loads((HERE / name).read_text(encoding='utf-8'))


def routes():
    return load('routes.json')


def all_voices():
    r = routes()['routes']
    out = set()
    for t in r.values():
        out.update(t['voices'])
        out.update(p['voice'] for p in t.get('personas', {}).values())
    return out


def fill(text, slots):
    def replace(m):
        key = ALIASES.get(m.group(1), m.group(1)); val = slots.get(key)
        if not isinstance(val, str) or not val.strip():
            raise ValueError('Missing slot ' + key)
        if re.search(r'\{[A-Z_]+\}', val):
            raise ValueError('Nested placeholder ' + key)
        # a Telugu word ending in a virama followed by an attached suffix (క్యాలెండర్ + కి) needs a ZWNJ,
        # else it renders and is read as a conjunct (ర్కి)
        nxt = m.string[m.end():m.end() + 1]
        if val.endswith('\u0c4d') and nxt and '\u0c00' <= nxt <= '\u0c7f':
            val += '\u200c'
        return val
    return re.sub(r'\{([A-Z_]+)\}', replace, text)


def license_gate(cue_id, manifest, asset_root):
    e = manifest.get(cue_id, {})
    if e.get('status') != 'verified' or e.get('license') not in SFX_APPROVAL:
        return None
    if not all(e.get(k) for k in ['file', 'source_url', 'sha256', 'verified_by', 'verified_date', 'attribution', 'rights_scope']):
        return None
    root = Path(asset_root).resolve(); path = (root / e['file']).resolve()
    if root not in path.parents or not path.is_file():
        return None
    if hashlib.sha256(path.read_bytes()).hexdigest() != e['sha256']:
        return None
    return str(path)


def canonical_tag(raw):
    """(tag, persona, gender) for any spelling of a tag; v1 names map through the alias table."""
    r = routes(); t = str(raw).strip().upper()
    if t in r['routes']:
        return t, None, None
    a = r['aliases'].get(t)
    if a:
        return a['tag'], a.get('persona'), a.get('gender')
    raise ValueError('Unknown EMOTION_TAG ' + str(raw))


def route_voice(tag, persona=None, gender=None, taken=()):
    """The voice the router gives a line with this tag. `taken` = voices already used on this tag by another actor."""
    tag, p2, g2 = canonical_tag(tag)
    persona = persona or p2; gender = gender or g2
    t = routes()['routes'][tag]
    if tag == ANCHOR_TAG:
        return CHARON
    if tag == 'FEMALE_INTERFERENCE':
        persona = (persona or t['default_persona']).upper()
        if persona not in t['personas']:
            raise ValueError('Unknown persona ' + persona)
        return t['personas'][persona]['voice']
    if tag == 'EMPATHY_SUPPORT':
        return t['by_gender'][(gender or 'M').upper()[:1]]
    free = [v for v in t['voices'] if v not in taken]
    return (free or t['voices'])[0]


def style_for(tag, persona=None):
    tag, p2, _ = canonical_tag(tag)
    t = routes()['routes'][tag]
    if tag == 'FEMALE_INTERFERENCE':
        return t['personas'][(persona or p2 or t['default_persona']).upper()]['style_en']
    return t['style_en']


def line_voice(character_voice, tag, persona=None, gender=None):
    """Voice for one line: the anchor tag is always Charon; Charon never leaves it; else the character keeps its voice."""
    tag = canonical_tag(tag)[0]
    if tag == ANCHOR_TAG:
        return CHARON
    if not character_voice or character_voice == CHARON:
        return route_voice(tag, persona, gender)
    return character_voice


def compile_pattern(number, topic, mode='A_NAIVE_VS_B_PRO', flip_visual=False, b_voice=None, topics=None):
    rows = load('patterns.json'); p = rows[number - 1] if 1 <= number <= len(rows) else None
    if not p or p['id'] != number:
        raise ValueError('Unknown ID')
    if mode not in p['SIDE_FLIP_MODE']['allowed']:
        raise ValueError('Unknown role mode')
    if b_voice is not None and (b_voice == CHARON or b_voice not in all_voices()):
        raise ValueError('Unknown B voice')
    profiles = topics if topics is not None else load('topics.json')
    slots = dict(profiles[topic]) if isinstance(topic, str) else dict(topic)
    if not SLOTS.issubset(slots):
        raise ValueError('Topic must supply all five slots')
    swap = mode.startswith('B_')
    setup_actor, punch_actor = ('B', 'A') if swap else ('A', 'B')
    sides = {'A': 'right' if flip_visual else 'left', 'B': 'left' if flip_visual else 'right'}
    tag = {'A': p['EMOTION_TAG_A'], 'B': p['EMOTION_TAG_B']}
    persona = {'A': p.get('PERSONA_A'), 'B': p.get('PERSONA_B')}
    gender = {'A': p.get('GENDER_A'), 'B': p.get('GENDER_B')}
    va = route_voice(tag['A'], persona['A'], gender['A'])
    vb = route_voice(tag['B'], persona['B'], gender['B'], taken={va} if tag['A'] == tag['B'] else ())
    if b_voice and tag['B'] != ANCHOR_TAG:
        vb = b_voice
    char_voice = {'A': va, 'B': vb}
    turns = []
    # tags belong to the LINES (A = setup line, B = punch line); voices belong to the CHARACTERS and survive a role swap
    for role, actor, key, line in [('amateur', setup_actor, 'SETUP_DIALOGUE_A', 'A'), ('pro', punch_actor, 'PUNCH_REPLY_B', 'B')]:
        side = sides[actor]
        t = canonical_tag(tag[line])[0]
        turns.append({
            'role': role, 'actor': actor, 'line': line, 'emotion_tag': t,
            'persona': persona[line], 'gender': gender[line],
            'voice': line_voice(char_voice[actor], t, persona[line], gender[line]),
            'style_en': style_for(t, persona[line]),
            'cue': p['CUE_' + line],
            'side': side, 'pan': -0.12 if side == 'left' else 0.12,
            'text': fill(p[key], slots),
            'delivery': 'overconfident, playful' if role == 'amateur' and 'OVERCONFIDENT' in mode else 'curious, playful' if role == 'amateur'
                        else 'deadpan then clear' if 'DEADPAN' in mode else 'warm, quick, clear',
        })
    return {'id': number, 'title': p['title'], 'topic': slots['TOPIC'], 'mode': mode, 'flip_visual': flip_visual, 'turns': turns,
            'cue_plan': p['SFX_AND_CUT_CUE'], 'anchor': {'voice': CHARON, 'tag': ANCHOR_TAG, 'pan': 0}, 'cta': slots['CTA']}


def to_skit(compiled, prefix=None):
    """A skit.json for `node scripts/gemini-api.mjs skit` (one WAV per turn)."""
    prefix = prefix or 'P%03d' % compiled['id']
    lines = []
    for i, t in enumerate(compiled['turns'], 1):
        text = ('[%s] ' % t['cue'].strip('[]') if t.get('cue') and t['cue'] not in ('none',) else '') + t['text']
        lines.append({'id': '%s-%d' % (prefix, i), 'actor': t['actor'], 'emotion_tag': t['emotion_tag'], 'persona': t['persona'],
                      'gender': t['gender'], 'voice': t['voice'], 'text': text})
    return {'lines': [{k: v for k, v in l.items() if v is not None} for l in lines]}


def resolve_cues(compiled, a_end_ms, b_start_ms, b_end_ms, manifest, asset_root):
    if not (0 <= a_end_ms <= b_start_ms <= b_end_ms):
        raise ValueError('Invalid measured timing')
    anchors = {'A_END': a_end_ms, 'B_START': b_start_ms, 'B_END': b_end_ms}
    out = []
    for s in compiled['cue_plan']['stack']:
        t = anchors[s['anchor']] + s['offset_ms']; d = s['max_duration_ms']; path = None
        if s['kind'] == 'audio':
            path = license_gate(s['cue_id'], manifest, asset_root)
            # Avoid speech overlap. Shorten A-tail cues to fit actual dialogue gap.
            if a_end_ms <= t < b_start_ms:
                d = min(d, b_start_ms - t)
            elif b_start_ms <= t < b_end_ms:
                d = 0
        out.append({**s, 'time_ms': t, 'duration_ms': d, 'asset': path, 'enabled': s['kind'] == 'visual' or bool(path and d > 0)})
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--pattern', type=int, required=True); ap.add_argument('--topic', default='christian2027')
    ap.add_argument('--mode', default='A_NAIVE_VS_B_PRO'); ap.add_argument('--flip-visual', action='store_true')
    ap.add_argument('--b-voice', default=None, help='override character B voice (never Charon)')
    ap.add_argument('--skit', action='store_true', help='print a gemini-api.mjs skit.json instead of the compiled pattern')
    args = ap.parse_args()
    c = compile_pattern(args.pattern, args.topic, args.mode, args.flip_visual, args.b_voice)
    print(json.dumps(to_skit(c) if args.skit else c, ensure_ascii=False, indent=2))
