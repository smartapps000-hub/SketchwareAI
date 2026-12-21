#!/usr/bin/env python3
"""Compile the pen strokes of the AiTechApp 2027 calendar teaser (30 fps) into src/calendar/boards.json.

  AITECH_FONT_TELUGU=<Noto Sans Telugu .ttf> python3 scripts/calendar-boards.py

* hook board: strike-through of the receipt's "Rs 2,000", handwritten "Rs 0" and a circle. English / digits come from the ORDERED pen bank
  (engine/autodynamic/tools/handwriting.py): real stroke order.
* label board: the three real V10 slot labels in Telugu: మీ లోగో (logo layer), మీ పేరు (editable title text), తేదీలు లాక్ (92 locked date boxes).
  Telugu has no ordered bank: the pen path is the font-skeleton approximation of compile_board.py (allowApproximateSkeleton), NOT native
  stroke order. The compiler records that in `warnings`; the delivery report repeats it.
"""
import json, os, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
VIDEO = HERE.parent
sys.path.insert(0, str(VIDEO / 'engine/autodynamic/tools'))
from compile_board import compile_project

W, H = 1280, 720
def ev(id, kind, start, end, rect, **kw):
    return dict(id=id, kind=kind, start=start, end=end, surface='b', rect=rect, **kw)

hook = dict(fps=30, mode='demo', shots=[dict(id='hook', start=0, end=48, board=dict(surface='b', rect=[0, 0, W, H]), events=[
    ev('strike', 'strikethrough', 12, 19, [868, 296, 130, 30], pen='marker', color='#E5484D', points=[[[874, 319], [915, 316], [955, 312], [998, 307]]]),
    ev('rs0', 'write', 21, 40, [1018, 262, 150, 66], pen='marker', color='#16A34A', script='english', text='Rs 0', handwritingStyle='natural'),
    ev('ring', 'circle', 41, 47, [1004, 248, 180, 94], pen='marker', color='#16A34A'),
])])
labels = dict(fps=30, mode='demo', shots=[dict(id='labels', start=0, end=420, board=dict(surface='b', rect=[0, 0, W, H]), events=[
    ev('l_logo', 'write', 10, 130, [0, 0, 250, 52], pen='marker', color='#111114', script='telugu', text='మీ లోగో', allowApproximateSkeleton=True),
    ev('l_name', 'write', 140, 260, [0, 0, 250, 52], pen='marker', color='#111114', script='telugu', text='మీ పేరు', allowApproximateSkeleton=True),
    ev('l_lock', 'write', 270, 410, [0, 0, 330, 52], pen='marker', color='#111114', script='telugu', text='తేదీలు లాక్', allowApproximateSkeleton=True),
])])
out = {name: compile_project(proj)['compiledBoard'] for name, proj in (('hook', hook), ('labels', labels))}
(VIDEO / 'src/calendar/boards.json').write_text(json.dumps(out, ensure_ascii=False))
for k, v in out.items():
    ids = {}
    for s in v['strokes']:
        ids.setdefault(s['id'].split(':')[0], []).append((s['start'], s['end']))
    print(k, 'strokes', len(v['strokes']), 'warnings', v.get('warnings'))
    for i, r in ids.items(): print('  ', i, len(r), 'strokes, frames', r[0][0], '->', r[-1][1])
