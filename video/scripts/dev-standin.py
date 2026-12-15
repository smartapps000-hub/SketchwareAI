#!/usr/bin/env python3
"""DEV ONLY: a manifest for the 48 turns of script v1.5.0 that uses the real new WAVs where Gemini has already produced them and, for every
missing turn, the earlier take (tts-v3) of the same voice whose length is closest to the expected one. It lets the stage, the timing rules and
the renders be developed while the rate-limited TTS run is still going. Every stand-in record says model "DEV-STANDIN"; assemble.py --mode final
refuses a mixed-model episode, and no stand-in is ever delivered as the episode.

    python3 video/scripts/dev-standin.py video/out/tts-v5/christian video/out/tts-v3/christian video/scripts/christian-timeline.json video/out/tts-v5-dev
"""
import json, re, shutil, sys
from pathlib import Path

new_dir, old_dir, timeline, out = map(Path, sys.argv[1:5])
out.mkdir(parents=True, exist_ok=True)
tl = json.loads(timeline.read_text(encoding='utf-8'))
tx = {}
for f in (timeline.parent).glob('christian-TTS-*.txt'):
    cur = None
    for line in f.read_text(encoding='utf-8').split('\n'):
        line = line.strip()
        if re.match(r'^[A-Z]\d{2}-\d{2}$', line):
            cur = line; tx[cur] = ''
        elif cur and line and not line.startswith('#'):
            tx[cur] = (tx[cur] + ' ' + line).strip()
have = {}
mp = new_dir / 'manifest.json'
if mp.exists():
    have = {t['id']: t for t in json.loads(mp.read_text(encoding='utf-8'))}
old = json.loads((old_dir / 'manifest.json').read_text(encoding='utf-8'))
res = []
for sc in tl['scenes']:
    for t in sc['turns']:
        if t['id'] in have and (new_dir / (t['id'] + '.wav')).exists():
            r = dict(have[t['id']]); shutil.copyfile(new_dir / (t['id'] + '.wav'), out / (t['id'] + '.wav')); r['wav'] = str(out / (t['id'] + '.wav'))
        else:
            want = len(tx[t['id']]) / 12.0
            cands = [o for o in old if o['voice'] == (have.get(t['id']) or {}).get('voice', None) or True]
            tag_voice = {'SAD_HEARTBROKEN': 'Enceladus', 'CHALLENGING_RIVALRY': 'Fenrir', 'COMEDIC_PLAYFUL': 'Puck', 'EMPATHY_SUPPORT': 'Achird', 'REGULAR_ANCHOR': 'Charon', 'FEMALE_INTERFERENCE': 'Kore'}[t['emotion_tag']]
            same = [o for o in old if o['voice'] == tag_voice] or old
            o = min(same, key=lambda x: abs(x['speech_seconds'] - want))
            r = dict(o); r.update({'id': t['id'], 'actor': t['actor'], 'emotion_tag': t['emotion_tag'], 'model': 'DEV-STANDIN', 'text': tx[t['id']]})
            src = Path(o['wav']); src = src if src.exists() else old_dir / src.name
            shutil.copyfile(src, out / (t['id'] + '.wav')); r['wav'] = str(out / (t['id'] + '.wav'))
        res.append(r)
(out / 'manifest.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
print('%d turns (%d real, %d stand-in) -> %s' % (len(res), sum(1 for r in res if r.get('model') != 'DEV-STANDIN'), sum(1 for r in res if r.get('model') == 'DEV-STANDIN'), out))
