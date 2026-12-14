"""Derive patterns.json (150 rows) from the human-readable library in
.claude/skills/rivalry-comedy-engine/SKILL.md (the source of truth). Standard library only.

    python3 build_patterns.py            # rewrite patterns.json
    python3 build_patterns.py --check    # fail if patterns.json is stale
"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = HERE.parents[2] / '.claude' / 'skills' / 'rivalry-comedy-engine' / 'SKILL.md'
OUT = HERE / 'patterns.json'
FIELD = re.compile(r'^- \*\*([A-Z_]+):\*\* (.*)$')
CUE = re.compile(r'^(A_END|B_START|B_END) ([+-]) (\d+) ms: ([a-z0-9_]+) \((\d+) ms max, (audio|visual)\)$')
MODE = re.compile(r'[AB]_[A-Z]+_VS_[AB]_[A-Z]+')
CAT = re.compile(r'^## Category (\d+) — (.*)$')


def parse_cue(raw):
    body = re.sub(r'\.\s*Audio requires verified manifest\.?\s*$', '', raw.strip())
    parts = [p.strip() for p in body.split(';')]
    gap = None
    stack = []
    for part in parts:
        part = part.rstrip('.').strip()
        m = re.match(r'^B starts A_END \+ (\d+) ms$', part)
        if m:
            gap = int(m.group(1)); continue
        m = CUE.match(part)
        if m:
            sign = -1 if m.group(2) == '-' else 1
            stack.append({'anchor': m.group(1), 'offset_ms': sign * int(m.group(3)), 'cue_id': m.group(4),
                          'max_duration_ms': int(m.group(5)), 'kind': m.group(6)})
            continue
        if part.startswith('Audio requires verified manifest'):
            continue
        raise ValueError('Unparsed cue part: ' + part)
    if gap is None:
        raise ValueError('No "B starts A_END + n ms" in: ' + raw)
    return {'b_start_after_a_end_ms': gap, 'stack': stack, 'raw': raw}


def build():
    text = SKILL.read_text(encoding='utf-8')
    category = None
    rows = []
    cur = None
    for line in text.split('\n'):
        m = CAT.match(line)
        if m:
            category = m.group(2).strip(); continue
        m = re.match(r'^### #(\d+) — (.*)$', line)
        if m:
            cur = {'id': int(m.group(1)), 'title': m.group(2).strip(), 'category': category}
            rows.append(cur); continue
        if cur is None:
            continue
        m = FIELD.match(line)
        if m:
            cur[m.group(1)] = m.group(2).strip()
    out = []
    for r in rows:
        for k in ('SETUP_DIALOGUE_A', 'PUNCH_REPLY_B', 'SFX_AND_CUT_CUE', 'SIDE_FLIP_MODE', 'EMOTION_TAG_A', 'EMOTION_TAG_B', 'VOICE_ASSIGNMENT', 'STYLE_INSTRUCTIONS'):
            if k not in r:
                raise ValueError(f'#{r["id"]} lacks {k}')
        modes = sorted(set(MODE.findall(r['SIDE_FLIP_MODE'])))
        if len(modes) != 4:
            raise ValueError(f'#{r["id"]} modes: {modes}')
        cues = re.search(r'Cues \(optional, one per line\): A=(.*?); B=(.*?)\.$', r['STYLE_INSTRUCTIONS'])
        out.append({
            'id': r['id'], 'title': r['title'], 'category': r['category'],
            'SETUP_DIALOGUE_A': r['SETUP_DIALOGUE_A'], 'PUNCH_REPLY_B': r['PUNCH_REPLY_B'],
            'SFX_AND_CUT_CUE': parse_cue(r['SFX_AND_CUT_CUE']),
            'SIDE_FLIP_MODE': {'allowed': modes, 'raw': r['SIDE_FLIP_MODE']},
            'EMOTION_TAG_A': r['EMOTION_TAG_A'], 'EMOTION_TAG_B': r['EMOTION_TAG_B'],
            'PERSONA_A': r.get('PERSONA_A'), 'PERSONA_B': r.get('PERSONA_B'),
            'GENDER_A': r.get('GENDER_A'), 'GENDER_B': r.get('GENDER_B'),
            'CUE_A': None if not cues or cues.group(1) == 'none' else cues.group(1),
            'CUE_B': None if not cues or cues.group(2) == 'none' else cues.group(2),
            'VOICE_ASSIGNMENT': r['VOICE_ASSIGNMENT'],
        })
    out.sort(key=lambda r: r['id'])
    if [r['id'] for r in out] != list(range(1, 151)):
        raise ValueError('patterns must be exactly #1..#150 in a row, got %d' % len(out))
    return out


if __name__ == '__main__':
    rows = build()
    blob = json.dumps(rows, ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding='utf-8') != blob:
            sys.exit('patterns.json is stale: run python3 build_patterns.py')
        print('patterns.json is current (%d patterns)' % len(rows))
    else:
        OUT.write_text(blob, encoding='utf-8')
        print('wrote %s: %d patterns, %d cue entries' % (OUT.name, len(rows), sum(len(r['SFX_AND_CUT_CUE']['stack']) for r in rows)))
