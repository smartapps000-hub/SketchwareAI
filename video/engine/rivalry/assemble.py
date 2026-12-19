"""Frame-accurate episode assembly from measured audio. Standard library only (+ ffmpeg only for the optional loudness read).

Inputs  : <prefix>-timeline.json (scenes, turns, captures), the Gemini manifest (one WAV per turn), analyze.py's analysis.json,
          captions.py's captions.json, optional captures / stills / rig folders.
Outputs : remotion-props.json   {assembly} for `remotion render RivalryPreview --props=...`
          assembly.json   scenes -> turns -> frames at --fps, mouth envelopes, captions in absolute frames, shot per scene
          episode-voice.wav   all turns laid on the frame grid (24 kHz mono 16-bit), per-turn speech level matched, peak-limited
          report.md           the exact turn list with measured durations and what is still missing

    python3 assemble.py --timeline video/scripts/christian-timeline.json --manifest video/out/tts-v2/christian/manifest.json \
        --analysis video/out/tts-v2/christian/analysis.json --captions video/out/tts-v2/christian/captions.json \
        --out video/out/preview/christian --fps 60 --width 1280 --height 720 --mode draft

Modes
  draft  placeholders are allowed and labelled on screen: a scene whose UI part has no capture file shows "CAPTURE NEEDED CAP-xx",
         a scene whose characters are not built shows the voice-and-caption animatic card.
  final  refuses to build while any scene is still a placeholder (capture file missing, rig missing). A final cut never contains
         invented UI.

Captures are looked up as <captures>/<CAP-xx>.(mp4|mov|webm|png|jpg|jpeg); the rig is "ready" only when --rig-dir holds a rig.json.
"""
import argparse, array, json, math, re, subprocess, sys, wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import captions as roman  # noqa: E402
import engine as cue_engine  # noqa: E402

TELUGU = re.compile(r'[\u0c00-\u0c7f]')

CAP_EXT = ('.mp4', '.mov', '.webm', '.png', '.jpg', '.jpeg')
TARGET_SPEECH_DB = -21.0   # speech RMS each turn is brought to (a level match, not a loudness standard)
MAX_GAIN_DB = 9.0
PEAK_LIMIT = 0.89          # about -1 dBFS

# ---- dialogue timing (v1.6.0, owner's "no gaps, no gap cuts, no fast cuts", 16 Dec 2026): the gap is the silence between one line's measured
# speech end and the next line's measured speech start, not between files. -80 ms = an L-cut (the comforting line starts while the last word
# fades), everything else is a crisp 80-120 ms. v1.5.0 had 100 / 160 / 220 / 280 / 520 ms here and silent picture holds after the demos.
LEAD_IN_MS = 400
# 'breath' (owner, 16 Dec 2026): 450 ms, only before a scene the script flags stage.breath (the four major Navarasa transitions); every other gap stays at 80-120 ms
GAP_MS = {'lcut': -80, 'snap': 80, 'pair': 120, 'punch': 120, 'same': 120, 'react': 120, 'default': 120, 'breath': 450}
SCENE_LEAD_F = 12          # a scene starts this many frames before its first spoken word (its characters move in first)
CARD_SECONDS = 1.7         # how long a meme card stays
TAP_DELAY_MS = 200         # the tap click and ripple land this long after the voice says the instruction word
CHIP_LEAD_F = 4            # a feature chip pops up this many frames before its word
CHIP_MAX_S = 6.0
BROLL_SECONDS = 2.6          # a b-roll card (price vs free, zoom vs real size) stays this long
# longer cards (see engine/autodynamic/EffectPlan). v1.9.0 (owner, 17 Dec 2026): the pull-apart view holds its exploded state about 3.0 s (0.4 s in + 1.1 s apart + 3.0 s hold + 0.55 s
# fold = 5.05 s), the price / time chart holds the finished chart (every value typed out, "2 Mins" whole) at least 1.5 s before it leaves (see CHART_* in Tinycharts.tsx)
# v2.0.0 (owner, 18 Dec 2026): THE WHOLE WORKFLOW holds its finished diagram about 4.5 s (the cards need 1.8 s to build: 6.8 s in all); the client chat now types in 0.9 s and stays up 4.0 s
BROLL_SECS = {'workflow': 6.8, 'chart_compare': 4.6, 'exploded_layers': 5.1, 'order_chat': 4.0, 'receipt': 3.0}
EXCLUDED_MEMES = {17, 46, 47, 55, 78, 100}


def read_wav(path):
    with wave.open(str(path), 'rb') as w:
        assert w.getsampwidth() == 2, '%s must be 16-bit PCM' % path
        ch, rate, n = w.getnchannels(), w.getframerate(), w.getnframes()
        a = array.array('h'); a.frombytes(w.readframes(n))
    if sys.byteorder == 'big':
        a.byteswap()
    if ch > 1:
        a = array.array('h', [int(sum(a[i:i + ch]) / ch) for i in range(0, len(a) - ch + 1, ch)])
    return a, rate


def speech_rms_db(samples, rate, first_s, last_s):
    lo, hi = int(first_s * rate), min(len(samples), int(last_s * rate))
    seg = samples[lo:hi] or samples
    if not seg:
        return -120.0
    s = 0.0
    for v in seg:
        s += v * v
    r = math.sqrt(s / len(seg)) / 32768.0
    return -120.0 if r <= 1e-6 else 20 * math.log10(r)


def find_capture(cap_dir, cap_id):
    if not cap_dir:
        return None
    for e in CAP_EXT:
        p = Path(cap_dir) / (cap_id + e)
        if p.exists():
            return str(p)
    return None


def pick_gap(prev, cur, tr, pair, changed, breath=False):
    """(ms, why) of silence between the previous line's speech end and this line's speech start."""
    if breath:                      # a flagged Navarasa transition wins even over a meme pair: Madam's entry (C01-02) is one
        return GAP_MS['breath'], 'breath'
    if pair:
        return GAP_MS['pair'], 'pair'
    if changed:
        return GAP_MS['punch'], 'punch'
    tag = cur['emotion_tag']
    if tag == 'EMPATHY_SUPPORT' and prev['actor'] != tr['actor']:
        return GAP_MS['lcut'], 'lcut'
    if tr['actor'] == 'S' and prev['actor'] != 'S':
        return GAP_MS['snap'], 'snap'
    if prev['actor'] == tr['actor']:
        return GAP_MS['same'], 'same'
    if tr['actor'] == 'A':
        return GAP_MS['react'], 'react'
    return GAP_MS['default'], 'default'


def find_word(turn, needle, fallback=0.35):
    """Absolute start frame of the first caption word whose Telugu text holds `needle` (fallback: a share of the speech span)."""
    for p in turn['phrases']:
        for w in p['words']:
            if needle and needle in w['te']:
                return w['start_f'], True
    span = turn['speech_end_f'] - turn['speech_start_f']
    return turn['speech_start_f'] + int(span * fallback), False


def build(timeline, manifest, analysis, captions, fps, width, height, mode, cap_dir=None, stills=None, rig_dir=None, pause_frames=0, plp=None, char_dir=None,
          patterns=None, sfx_manifest=None, sfx_root=None):
    by_id = {t['id']: t for t in manifest}
    ana = analysis['turns']
    cap = (captions or {}).get('turns', {})
    rig_ready = bool(rig_dir and (Path(rig_dir) / 'rig.json').exists())
    stills = stills or {}
    patterns = patterns if patterns is not None else {p['id']: p for p in cue_engine.load('patterns.json')}
    sfx_manifest = sfx_manifest or {}
    scenes, missing = [], []
    track = []   # (start_frame, samples, rate, gain_db)
    rate_out = None
    # a meme pair: the turn named by stage.meme is "A" (setup); the next line in the episode is "B" (punch) and follows 280 ms later
    order = [(sc['id'], tr['id']) for sc in timeline['scenes'] for tr in sc['turns']]
    pair_after = {}
    for sc in timeline['scenes']:
        m_ = (sc.get('stage') or {}).get('meme')
        if m_:
            k = [i for i, (_, tid) in enumerate(order) if tid == m_['turn']]
            if k and k[0] + 1 < len(order):
                pair_after[m_['turn']] = order[k[0] + 1][1]
    paired_b = set(pair_after.values())
    prev = None            # the previous placed turn
    prev_rasa = None
    hold_ms = 0            # a silent picture-only hold the previous scene asks for (stage.hold_s), added before the next spoken line
    sfx = []               # absolute-time accent sounds: {cue_id, time_ms, duration_ms, asset}
    gaps = []
    for sc in timeline['scenes']:
        turns = []
        rasa = (sc.get('stage') or {}).get('rasa')
        for k, tr in enumerate(sc['turns']):
            m = by_id.get(tr['id'])
            if not m:
                missing.append('no WAV for turn %s' % tr['id']); continue
            a = ana.get(tr['id'], {})
            frames = int(math.ceil(m['seconds'] * fps - 1e-9))
            samples, rate = read_wav(m['wav'])
            rate_out = rate_out or rate
            if rate != rate_out:
                raise SystemExit('all turns must share one sample rate (%s vs %s in %s)' % (rate, rate_out, tr['id']))
            sp = a.get('speech') or {}
            lead = int(sp.get('first_frame') or 0)
            if prev is None:
                speech_start = int(round(LEAD_IN_MS * fps / 1000.0))
                why, gms = 'lead-in', LEAD_IN_MS
            else:
                changed = (k == 0 and rasa is not None and prev_rasa is not None and rasa != prev_rasa)
                gms, why = pick_gap(prev, m, tr, tr['id'] in paired_b, changed, breath=(k == 0 and bool((sc.get('stage') or {}).get('breath'))))
                if k == 0 and hold_ms:
                    gms += hold_ms
                    why = why + '+hold'
                speech_start = prev['speech_end_f'] + 1 + int(round(gms * fps / 1000.0))
            t0 = max(0, speech_start - lead)
            level = speech_rms_db(samples, rate, sp.get('start_s', 0), sp.get('end_s', m['seconds']))
            gain = max(-MAX_GAIN_DB, min(MAX_GAIN_DB, TARGET_SPEECH_DB - level))
            track.append((t0, samples, rate, gain))
            env = [round(v, 2) for v in a.get('envelope', [])]
            phrases = []
            for p in (cap.get(tr['id'], {}) or {}).get('phrases', []):
                phrases.append({
                    'te': p['te'], 'roman': p['roman'],
                    'start_f': t0 + int(round(p['start_s'] * fps)), 'end_f': t0 + int(round(p['end_s'] * fps)),
                    'words': [{'te': w['te'], 'roman': w['roman'], 'start_f': t0 + int(round(w['start_s'] * fps)),
                               'end_f': t0 + int(round(w['end_s'] * fps))} for w in p['words']]})
            turn = {
                'id': tr['id'], 'actor': tr['actor'], 'voice': m['voice'], 'emotion_tag': m['emotion_tag'],
                'persona': m.get('persona'), 'text': m['text'], 'roman': (cap.get(tr['id']) or {}).get('roman', ''),
                'start_f': t0, 'end_f': t0 + frames, 'seconds': m['seconds'], 'speech_seconds': m.get('speech_seconds'),
                'speech_start_f': t0 + lead, 'speech_end_f': t0 + (sp.get('last_frame') if sp.get('last_frame') is not None else frames - 1),
                'gap_before_ms': gms, 'gap_kind': why, 'model': m.get('model'),
                'gain_db': round(gain, 1), 'tail_check': m.get('tail_check', ''), 'envelope': env, 'mouth': a.get('mouth', ''), 'phrases': phrases}
            turns.append(turn)
            gaps.append((tr['id'], why, gms))
            prev = turn
        if turns:
            prev_rasa = rasa or prev_rasa
            hold_ms = int(round(float((sc.get('stage') or {}).get('hold_s') or 0) * 1000))
        scenes.append({'id': sc['id'], 'beat': sc.get('beat'), 'kind': sc.get('kind'), 'editorial_text': sc.get('editorial_text', ''),
                       'ui_on_screen': bool(sc.get('ui_on_screen')), 'start_f': 0, 'end_f': 0, 'shot': None, 'turns': turns,
                       'stage': dict(sc.get('stage') or {}), '_src': sc})
    # scene boundaries: a scene starts a few frames before its first word and runs until the next one starts (no gaps, no overlaps)
    for i, sc in enumerate(scenes):
        if not sc['turns']:
            sc['start_f'] = scenes[i - 1]['end_f'] if i else 0
            sc['end_f'] = sc['start_f'] + int(round(sc['_src'].get('duration_sec', 2) * fps))
            continue
        first = sc['turns'][0]
        lo = (scenes[i - 1]['turns'][-1]['speech_end_f'] + 1) if i and scenes[i - 1]['turns'] else 0
        sc['start_f'] = 0 if i == 0 else max(lo, first['speech_start_f'] - SCENE_LEAD_F)
        if i:
            scenes[i - 1]['end_f'] = sc['start_f']
    if scenes:
        scenes[-1]['end_f'] = max((t['end_f'] for t in scenes[-1]['turns']), default=scenes[-1]['start_f']) + int(round(float(scenes[-1]['stage'].get('hold_s') or 0) * fps))
    total = scenes[-1]['end_f'] if scenes else 0
    by_turn = {t['id']: t for sc in scenes for t in sc['turns']}
    flat = [t for sc in scenes for t in sc['turns']]
    for sc in scenes:
        src = sc.pop('_src')
        shot = {'kind': 'rig_placeholder' if not rig_ready else 'rig', 'note': src.get('note', '')}
        if src.get('ui_on_screen'):
            cid = src.get('capture')
            f = find_capture(cap_dir, cid) if cid else None
            if f:
                shot = {'kind': 'capture', 'capture': cid, 'file': f}
            elif plp and (src.get('stage') or {}).get('highlight'):
                # the page drawn from the supplied files stands in for the phone recording until it is recorded; a scene with no capture id
                # of its own keeps it in the final cut (labelled as drawn from the file, never as an app recording)
                shot = {'kind': 'layout_map', 'capture': cid, 'final_ok': cid is None,
                        'describe_source': (timeline.get('captures') or {}).get(cid, '') if cid else ''}
            elif sc['id'] in stills and stills[sc['id']].get('files'):
                st = stills[sc['id']]
                shot = {'kind': 'still', 'files': st['files'], 'label': st.get('label', ''), 'final_ok': bool(st.get('final_ok'))}
            else:
                text = (timeline.get('captures') or {}).get(cid, '')
                shot = {'kind': 'capture_placeholder', 'capture': cid, 'describe': roman.romanize(text), 'describe_source': text}
        sc['shot'] = shot
        plan_stage(sc, by_turn, flat, fps, patterns, sfx_manifest, sfx_root, sfx)
    sheet_runs = plan_sheet_runs(scenes, fps, sfx_manifest, sfx_root, sfx)
    finale = plan_finale(timeline, scenes, by_turn, fps, sfx_manifest, sfx_root, sfx)
    # the phone alternates sides from beat to beat
    side = 'left'
    for sc in scenes:
        if sc['ui_on_screen']:
            sc['stage']['phone_side'] = side
            if sc['id'].endswith('D'):
                side = 'right' if side == 'left' else 'left'
    problems = list(missing)
    for sc in scenes:   # every on-screen word is phonetic Telugu in English letters (owner's rule)
        if TELUGU.search(sc['editorial_text']):
            problems.append('%s: editorial text holds Telugu script (write it in English letters)' % sc['id'])
    unresolved = [s for s in scenes if s['shot']['kind'] in ('capture_placeholder', 'rig_placeholder') or
                  (s['shot']['kind'] in ('still', 'layout_map') and not s['shot'].get('final_ok'))]
    if mode == 'final' and unresolved:
        problems.append('final mode refuses placeholders: %d scene(s) unresolved (%s ...)' %
                        (len(unresolved), ', '.join('%s:%s' % (s['id'], s['shot']['kind']) for s in unresolved[:6])))
    cast, missing_art = resolve_characters(timeline.get('cast') or {}, char_dir)
    asm = {'episode': timeline.get('episode'), 'title': timeline.get('title'), 'mode': mode, 'fps': fps, 'width': width, 'height': height,
           'total_frames': total, 'total_seconds': round(total / fps, 3), 'sample_rate': rate_out,
           'captions_alignment': (captions or {}).get('alignment'), 'rig_ready': rig_ready,
           'unresolved_scenes': [s['id'] for s in unresolved], 'scenes': scenes,
           'sheet_runs': sheet_runs, 'finale': finale, 'cast': cast, 'characters_missing': [{'actor': a_, 'what': w_, 'file': f_} for a_, w_, f_ in missing_art], 'plp': plp,
           'sfx_cues': sorted(sfx, key=lambda c: c['time_ms']), 'dialogue_gaps': gaps,
           'models_used': sorted({t['model'] for t in flat if t.get('model')})}
    return asm, track, problems


SHEETS_N = 6                 # the six real 2027 Christian calendar sheets (public/plp-pages/christian_01..06.jpg)
FAN_LEAD_S = 0.25            # the fan: the first sheet pops this long after the run starts ...
FAN_STAGGER_S = 0.30         # ... and every next one this much later (a UI pop locked to each entry)


def plan_sheet_runs(scenes, fps, sfx_manifest, sfx_root, sfx):
    """v1.9.0 (owner, 17 Dec 2026, "Hard Rule 2"): the opening shows all six sheets in three modes, one run per stretch of consecutive scenes that name the
    same stage.sheets mode: 'hero' = one large sheet at a time, cycling through all six (each gets an equal share of the run, a slide-in whoosh on each entry;
    the sheet dims slightly while the chat bubble and the receipt animate in), 'strip' = a slow horizontal preview strip, 'fan' = a 3 x 2 floating grid,
    sheets popping in one after another (a pop on each). Returns [{mode, start_f, end_f, scenes, pops, dim}] for the stage and puts the sounds in `sfx`."""
    def add_sfx(cue_id, t_ms, dur_ms):
        path = cue_engine.license_gate(cue_id, sfx_manifest, sfx_root) if sfx_root else None
        sfx.append({'cue_id': cue_id, 'time_ms': int(t_ms), 'duration_ms': dur_ms, 'asset': path, 'enabled': bool(path)})

    runs = []
    for sc in scenes:
        mode = (sc.get('stage') or {}).get('sheets')
        if not mode:
            continue
        if runs and runs[-1]['mode'] == mode and runs[-1]['end_f'] == sc['start_f']:
            runs[-1]['end_f'] = sc['end_f']; runs[-1]['scenes'].append(sc['id'])
        else:
            runs.append({'mode': mode, 'start_f': sc['start_f'], 'end_f': sc['end_f'], 'scenes': [sc['id']], 'pops': [], 'dim': []})
    ms = lambda f: f * 1000.0 / fps
    for r in runs:
        length = r['end_f'] - r['start_f']
        if r['mode'] == 'hero':
            per = length / float(SHEETS_N)
            r['pops'] = [r['start_f'] + int(round(k * per)) for k in range(SHEETS_N)]
            for f in r['pops']:
                add_sfx('ui_whoosh', ms(f), 550)
            for sc in scenes:
                if sc['id'] in r['scenes']:
                    for b in (sc.get('stage') or {}).get('broll') or []:
                        if b['kind'] in ('order_chat', 'receipt'):
                            r['dim'].append({'start_f': b['start_f'], 'end_f': b['end_f']})
        elif r['mode'] == 'strip':
            r['pops'] = [r['start_f']]
            add_sfx('ui_whoosh', ms(r['start_f']), 550)
        elif r['mode'] == 'fan':
            r['pops'] = [r['start_f'] + int(round((FAN_LEAD_S + k * FAN_STAGGER_S) * fps)) for k in range(SHEETS_N)]
            for f in r['pops']:
                add_sfx('ui_pop', ms(f), 320)
    return runs


def plan_stage_chips(sc, by_turn, fps):
    chips = []
    for n, c in enumerate(sc['stage'].get('chips') or []):
        t = by_turn.get(c['turn'])
        if not t:
            continue
        f, exact = find_word(t, c.get('word'), fallback=0.15 + 0.3 * n)
        start = max(sc['start_f'], f - CHIP_LEAD_F)
        chips.append({'text': c['text'], 'start_f': start, 'end_f': min(sc['end_f'], start + int(CHIP_MAX_S * fps)), 'index': n, 'matched_word': exact})
    return chips


def plan_stage(sc, by_turn, flat, fps, patterns, sfx_manifest, sfx_root, sfx):
    """Turn the script's stage data into frames: side chips, taps, meme card + cue plan, scene cues, counters' accents."""
    st = sc['stage']

    def add_sfx(cue_id, t_ms, dur_ms=None):
        path = cue_engine.license_gate(cue_id, sfx_manifest, sfx_root) if sfx_root else None
        sfx.append({'cue_id': cue_id, 'time_ms': int(t_ms), 'duration_ms': dur_ms, 'asset': path, 'enabled': bool(path)})

    ms = lambda f: f * 1000.0 / fps
    if st.get('chips'):
        st['chips'] = plan_stage_chips(sc, by_turn, fps)
        for c in st['chips']:
            add_sfx('ui_pop', ms(c['start_f']), 320)                     # v1.9.0: a CC0 pop locked to the frame each white chip appears
            if '4K' in c['text']:
                add_sfx('success_chime', ms(c['start_f']) + 120, 700)   # sparkle chime on the 4K reveal
    if st.get('broll'):
        rolls = []
        for b in st['broll']:
            t = by_turn.get(b['turn'])
            if not t:
                continue
            f, exact = find_word(t, b.get('word'), fallback=0.4)
            start = max(sc['start_f'], f - 4 - int(round(float(b.get('lead_s') or 0) * fps)))   # lead_s: the card starts earlier so that its text is complete when the word is spoken
            secs = float(b.get('secs') or BROLL_SECS.get(b['kind'], BROLL_SECONDS))
            rolls.append({'kind': b['kind'], 'start_f': start, 'end_f': start + int(secs * fps), 'matched_word': exact})
            if b['kind'] == 'receipt':
                add_sfx('receipt_print', ms(start), 1570)                 # v1.7.0: a real thermal printer (Openverse CC0)
                add_sfx('paper_rustle', ms(start) + 1650, 1100)            # ... and the paper pulled off
            else:
                add_sfx('ui_whoosh' if b['kind'] in ('zoom_split', 'exploded_layers') else 'ui_pop', ms(start), 550 if b['kind'] in ('zoom_split', 'exploded_layers') else 320)
        st['broll'] = rolls
    for key in ('toggles', 'match_cut'):   # effect overlays that fire on a spoken word: apple-toggles ON, the match-cut's locked keyword
        if st.get(key):
            items = st[key] if isinstance(st[key], list) else [st[key]]
            out = []
            for n, it in enumerate(items):
                t = by_turn.get(it['turn'])
                if not t:
                    continue
                f, exact = find_word(t, it.get('word'), fallback=0.3 + 0.2 * n)
                d = dict(it); d['start_f'] = max(sc['start_f'], f - 3); d['matched_word'] = exact
                out.append(d)
            st[key] = out if isinstance(st[key], list) else (out[0] if out else None)
    if st.get('taps'):
        taps = []
        for tp in st['taps']:
            t = by_turn.get(tp['turn'])
            if not t:
                continue
            f, exact = find_word(t, tp.get('word'), fallback=0.5)
            tap_f = f + int(round(TAP_DELAY_MS * fps / 1000.0))
            taps.append({'target': tp['target'], 'word_f': f, 'tap_f': tap_f, 'matched_word': exact})
            add_sfx('touch_tap' if len(taps) % 2 else 'touch_tap_b', ms(tap_f), 240)   # v1.7.0: a recorded fingertip tap, two takes alternating
            if tp['target'] in ('layers', 'row'):                                       # v1.9.0: the layers list scrolls: two soft ticks after the tap
                add_sfx('touch_tap_b', ms(tap_f) + 260, 200)
                add_sfx('touch_tap', ms(tap_f) + 520, 200)
        st['taps'] = taps
        if (st.get('phone') or {}).get('zoom', 1.0) > 1.0:                              # v1.9.0: the phone view zooms in on the page: a soft whoosh locked to it
            add_sfx('ui_whoosh', ms(sc['start_f']) + 450, 550)
    # v2.0.0 phone hints (visual only: a pulsing ring on a control, a red / green / orange box on a region of the page), locked to the spoken word, each with a CC0 UI sound
    if st.get('hints'):
        hs = []
        for n, h in enumerate(st['hints']):
            t = by_turn.get(h['turn'])
            if not t:
                continue
            f, exact = find_word(t, h.get('word'), fallback=0.3 + 0.1 * n)
            start = max(sc['start_f'], f - 3)
            end = min(sc['end_f'], start + int(round(float(h.get('secs') or 2.2) * fps)))
            hs.append({'target': h['target'], 'kind': h.get('kind', 'ring'), 'start_f': start, 'end_f': end, 'matched_word': exact})
            kind = h.get('kind', 'ring')
            if kind == 'warn':
                add_sfx('error_tick', ms(start), 300)
            elif kind == 'ok':
                add_sfx('success_chime', ms(start), 520)
            elif kind == 'info':
                add_sfx('ui_pop', ms(start), 320)
            else:
                add_sfx('touch_tap' if n % 2 == 0 else 'touch_tap_b', ms(start), 240)
        st['hints'] = hs
    zb = st.get('zip_burst')
    if zb:   # block 2: the locked ZIP box appears on "zip", the padlock rattles on "lock", the lid bursts into six .plp cards on "open"
        t = by_turn.get(zb['turn'])
        if t:
            f0, _ = find_word(t, zb['word'], fallback=0.05)
            fl, _ = find_word(t, zb['lock_word'], fallback=0.3)
            fo, _ = find_word(t, zb['open_word'], fallback=0.7)
            start = max(sc['start_f'], f0 - 4)
            fl = max(start + 6, fl); fo = max(fl + 18, fo)
            st['zip_burst'] = {'start_f': start, 'lock_f': fl, 'open_f': fo, 'end_f': sc['end_f']}
            add_sfx('ui_pop', ms(start), 320)
            add_sfx('touch_tap', ms(fl), 240); add_sfx('touch_tap_b', ms(fl) + 170, 240)
            add_sfx('ui_whoosh', ms(fo) - 40, 550)
            for k in range(6):
                add_sfx('ui_pop', ms(fo) + 120 + k * 110, 320)
        else:
            st.pop('zip_burst', None)
    dw = st.get('date_warn')
    if dw:   # block 4: a sample date box wobbles red on "dates", snaps to a green lock on "first (open the layers panel)"
        t = by_turn.get(dw['turn']); t2 = by_turn.get(dw['ok_turn'])
        if t and t2:
            fw, _ = find_word(t, dw['word'], fallback=0.3)
            fk, _ = find_word(t2, dw['ok_word'], fallback=0.1)
            start = max(sc['start_f'], fw - 4)
            fk = max(start + 30, fk)
            st['date_warn'] = {'start_f': start, 'warn_f': max(start, fw), 'ok_f': fk, 'end_f': sc['end_f']}
            add_sfx('ui_pop', ms(start), 320)
            add_sfx('error_tick', ms(max(start, fw)) + 60, 300)
            add_sfx('success_chime', ms(fk) + 60, 520)
        else:
            st.pop('date_warn', None)
    # v1.7.0 Foley (real recorded CC0 cloth, Openverse): Editor A's walk forward, someone stepping in, the comforting hand, a scolding lean
    spk = [t for t in sc['turns']]
    if st.get('walk'):
        add_sfx('cloth_rustle', ms(sc['start_f']) + 350, 940)
        add_sfx('cloth_rustle_b', ms(sc['start_f']) + 1500, 600)
    if st.get('enter') and sc['kind'] == 'hook':
        arrive = 1700 if st['enter'] == 'B' else 1200
        add_sfx('cloth_rustle_b', ms(sc['start_f']) + arrive, 600)
    if st.get('comfort') and spk:
        sp = ms(spk[0]['speech_start_f'])
        add_sfx('cloth_rustle', sp + 120, 940)        # the hand lands on the shoulder
        add_sfx('cloth_rustle_b', sp + 1250, 600)     # a second, softer pat
    if st.get('scold') and spk:
        sp = ms(spk[0]['speech_start_f'])
        add_sfx('cloth_rustle' if st['scold'] != 'insult' else 'cloth_rustle_b', sp + 150, 700)   # her lean / lunge; Editor A flinches a beat later
        add_sfx('cloth_rustle_b', sp + 520, 500)
    cue = st.get('cue')
    if cue:
        first = sc['turns'][0] if sc['turns'] else None
        t_ms = ms(sc['start_f'] + 2)
        add_sfx({'record_scratch': 'vinyl_record_scratch'}.get(cue, cue), t_ms, 600 if cue != 'rimshot' else 380)
        if cue == 'rimshot' and sc['turns']:
            sfx[-1]['time_ms'] = int(ms(sc['turns'][-1]['speech_end_f']) + 60)
    if sc['kind'] == 'hook' and sc['id'] == 'S01C' and sc['turns']:
        add_sfx('dramatic_pulse', ms(sc['turns'][0]['speech_start_f']) - 120, 900)   # the crisis: a low pulse under "I will quit"
    # Samba's counter-punch: a record scratch just before it and a rim shot just after it (meme pairs carry their own cue stack)
    if sc['kind'] == 'situation' and not st.get('meme'):
        for t in sc['turns']:
            if t['actor'] == 'S':
                add_sfx('vinyl_record_scratch', ms(t['speech_start_f']) - 90, 130)
                add_sfx('rimshot', ms(t['speech_end_f']) + 60, 180)
    meme = st.get('meme')
    if meme:
        pat = patterns.get(meme['pattern'])
        a_t = by_turn.get(meme['turn'])
        if pat and a_t:
            i = flat.index(a_t)
            b_t = flat[i + 1] if i + 1 < len(flat) else None
            a_end = ms(a_t['speech_end_f'] + 1)
            b_start = ms(b_t['speech_start_f']) if b_t else a_end + 280
            b_end = ms(b_t['speech_end_f'] + 1) if b_t else b_start + 1200
            b_start = max(b_start, a_end)
            b_end = max(b_end, b_start)
            cues = cue_engine.resolve_cues({'cue_plan': pat['SFX_AND_CUT_CUE']}, a_end, b_start, b_end, sfx_manifest, sfx_root) if sfx_root else []
            fx = []
            for c in cues:
                if c['kind'] == 'visual':
                    fx.append({'kind': c['cue_id'], 'f': int(round(c['time_ms'] * fps / 1000.0)), 'dur_f': max(2, int(round(c['duration_ms'] * fps / 1000.0)))})
                elif c['enabled']:
                    sfx.append({'cue_id': c['cue_id'], 'time_ms': int(c['time_ms']), 'duration_ms': int(c['duration_ms']), 'asset': c['asset'], 'enabled': True})
            st['meme'] = {'pattern': meme['pattern'], 'title': pat['title'], 'label': meme.get('label_te') or pat['title'], 'category': pat['category'], 'turn': meme['turn'],
                          'start_f': int(round(a_end * fps / 1000.0)), 'end_f': int(round(a_end * fps / 1000.0)) + int(CARD_SECONDS * fps), 'fx': fx,
                          'cues': [{'cue_id': c['cue_id'], 'time_ms': int(c['time_ms']), 'enabled': c['enabled']} for c in cues]}


def plan_finale(timeline, scenes, by_turn, fps, sfx_manifest, sfx_root, sfx):
    """v2.0.0 (owner, 18 Dec 2026): the end screen. The six finished sheets pop into a 3 x 2 grid (a CC0 pop each) right after the price / time chart leaves, and the three Telugu
    call-to-action badges (`link`, `comment`, `next`) pop on the words of C12-04 that name them. Returns {start_f, end_f, pops, heading, badges:[{kind, text, start_f}]} or None."""
    spec = timeline.get('finale')
    if not spec or not scenes:
        return None
    def add_sfx(cue_id, t_ms, dur_ms):
        path = cue_engine.license_gate(cue_id, sfx_manifest, sfx_root) if sfx_root else None
        sfx.append({'cue_id': cue_id, 'time_ms': int(t_ms), 'duration_ms': dur_ms, 'asset': path, 'enabled': bool(path)})
    ms = lambda f: f * 1000.0 / fps
    total = scenes[-1]['end_f']
    start = 0
    for sc in scenes:
        for b in (sc['stage'].get('broll') or []):
            if b['kind'] == spec.get('after_broll'):
                start = max(start, b['end_f'])
    mt = by_turn.get(spec.get('min_turn') or '')
    if mt:
        start = max(start, mt['speech_start_f'] - 6)
    if not start:
        return None
    pops = [start + int(round((0.25 + 0.30 * k) * fps)) for k in range(SHEETS_N)]
    for f in pops:
        add_sfx('ui_pop', ms(f), 320)
    badges = []
    for n, b in enumerate(spec.get('badges') or []):
        t = by_turn.get(b['turn'])
        if not t:
            continue
        f, exact = find_word(t, b.get('word'), fallback=0.2 + 0.3 * n)
        f = max(pops[-1] + int(0.2 * fps), f - 4)
        badges.append({'kind': b['kind'], 'text': b['text'], 'start_f': f, 'matched_word': exact})
        add_sfx('ui_whoosh' if b['kind'] == 'next' else 'ui_pop', ms(f), 550 if b['kind'] == 'next' else 320)
        if b['kind'] == 'link':
            add_sfx('success_chime', ms(f) + 120, 520)
    return {'start_f': start, 'end_f': total, 'pops': pops, 'heading': spec.get('heading', ''), 'badges': badges}


def resolve_characters(cast, char_dir):
    """Look up the character art the cast names (art_states per emotion tag, head_files per head swap) under char_dir.
    What exists is kept as `states` / `heads` (paths relative to the public folder, "characters/..."); what is missing is returned as
    [(actor, purpose, relative file)] so the report can name the exact files to supply. Nothing is drawn for a missing file."""
    import copy
    out, missing = copy.deepcopy(cast or {}), []
    for actor, c in out.items():
        for key, field in (('art_states', 'states'), ('head_files', 'heads')):
            wanted = c.pop(key, None)
            if not wanted:
                continue
            found = {}
            for k, rel in wanted.items():
                if char_dir and (Path(char_dir) / rel).is_file():
                    found[k] = 'characters/' + rel
                else:
                    missing.append((actor, '%s %s' % ('pose for' if field == 'states' else 'head swap', k), rel))
            c[field] = found
    return out, missing


def mix(track, total_frames, fps, rate):
    n = int(math.ceil(total_frames * rate / fps))
    buf = array.array('f', [0.0]) * n
    for t0, samples, r, gain in track:
        off = int(round(t0 * rate / fps))
        g = 10 ** (gain / 20.0)
        for i, v in enumerate(samples):
            j = off + i
            if j >= n:
                break
            buf[j] += v / 32768.0 * g
    peak = max((abs(v) for v in buf), default=0.0)
    scale = PEAK_LIMIT / peak if peak > PEAK_LIMIT else 1.0
    out = array.array('h', [int(max(-1.0, min(1.0, v * scale)) * 32767) for v in buf])
    return out, round(20 * math.log10(peak * scale), 2) if peak else -120.0, round(20 * math.log10(scale), 2)


def write_wav(path, samples, rate):
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        s = samples
        if sys.byteorder == 'big':
            s = array.array('h', samples); s.byteswap()
        w.writeframes(s.tobytes())


def master(path, target_lufs, true_peak=-1.5):
    """Two-pass linear ffmpeg loudnorm of the voice track (the owner's voice level is -16 LUFS). Returns the measured result or None
    when ffmpeg is missing / fails; the file is left as it was in that case."""
    try:
        p1 = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-i', str(path), '-af',
                             'loudnorm=I=%s:TP=%s:LRA=11:print_format=json' % (target_lufs, true_peak), '-f', 'null', '-'],
                            capture_output=True, text=True, timeout=300)
        j = json.loads(p1.stderr[p1.stderr.rindex('{'):])
        af = ('loudnorm=I=%s:TP=%s:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' %
              (target_lufs, true_peak, j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
        tmp = Path(str(path) + '.tmp.wav')
        p2 = subprocess.run(['ffmpeg', '-y', '-nostats', '-hide_banner', '-i', str(path), '-af', af, '-ar', '24000', '-ac', '1',
                             '-c:a', 'pcm_s16le', str(tmp)], capture_output=True, text=True, timeout=300)
        if p2.returncode != 0:
            tmp.unlink(missing_ok=True); return None
        tmp.replace(path)
        return {'target_lufs': target_lufs, 'true_peak_limit': true_peak, 'input_lufs': float(j['input_i']), 'input_tp': float(j['input_tp'])}
    except (OSError, subprocess.SubprocessError, ValueError, KeyError):
        return None


def loudness(path):
    """Integrated loudness by ffmpeg's ebur128 (None when ffmpeg is missing). Reported, never used as a claim of compliance."""
    try:
        p = subprocess.run(['ffmpeg', '-nostats', '-hide_banner', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                           capture_output=True, text=True, timeout=300)
    except (OSError, subprocess.SubprocessError):
        return None
    txt = p.stderr
    i = txt.rfind('Integrated loudness')
    if i < 0:
        return None
    seg = txt[i:i + 200]
    try:
        return float(seg.split('I:')[1].split('LUFS')[0])
    except (IndexError, ValueError):
        return None


def mmss(sec):
    return '%d:%02d' % (int(sec) // 60, int(sec) % 60)


def report(asm, lufs, peak_db, mastered=None):
    L = ['# %s — assembly report' % asm['title'], '',
         '- mode **%s**, %d×%d @ %d fps, **%d frames = %s** (%.1f s)' % (asm['mode'], asm['width'], asm['height'], asm['fps'],
                                                                         asm['total_frames'], mmss(asm['total_seconds']), asm['total_seconds']),
         '- every turn is one measured WAV with a 300 ms tail pad; turns are placed by the dialogue timing rules below (L-cut / snap / pair / punch gap)',
         '- voice track: per-turn speech level matched to about %.0f dBFS RMS%s%s' %
         (TARGET_SPEECH_DB, (', then linear loudnorm to %s LUFS (was %.1f LUFS)' % (mastered['target_lufs'], mastered['input_lufs'])) if mastered else '',
          ('' if lufs is None else '; integrated %.1f LUFS measured by ffmpeg (a level reading, not a platform-compliance claim)' % lufs)),
         '- captions: %s' % asm.get('captions_alignment'),
         '- characters rig ready: **%s**' % asm['rig_ready'], '']
    L += ['| scene | beat | start | length | turns (voice) | shot |', '|---|---|---|---|---|---|']
    for s in asm['scenes']:
        L.append('| %s | %s | %s | %.1f s | %s | %s |' % (
            s['id'], s['beat'], mmss(s['start_f'] / asm['fps']), (s['end_f'] - s['start_f']) / asm['fps'],
            ', '.join('%s %s (%s)' % (t['id'], '%.1fs' % t['seconds'], t['voice']) for t in s['turns']),
            s['shot']['kind'] + (' ' + s['shot'].get('capture', '') if s['shot'].get('capture') else '')))
    need = [s for s in asm['scenes'] if s['shot']['kind'] in ('capture_placeholder', 'layout_map') and s['shot'].get('capture')]
    if need:
        L += ['', '## Phone captures still needed (%d clips)' % len({s['shot']['capture'] for s in need}), '']
        seen = set()
        for s in need:
            c = s['shot']['capture']
            if c in seen:
                continue
            seen.add(c)
            secs = (s['end_f'] - s['start_f']) / asm['fps']
            L.append('- **%s** (scene %s, the voice-over runs %.1f s: record about %d s): %s' % (c, s['id'], secs, int(secs + 2.5), s['shot'].get('describe_source') or s['shot'].get('describe', '')))
    if asm.get('characters_missing'):
        L += ['', '## Character files still needed (the stage shows a labelled art slot for each)', '']
        L += ['- `%s` (%s): %s' % (m['file'], m['actor'], m['what']) for m in asm['characters_missing']]
    L += ['', '## Dialogue timing (v1.5.0: gap = silence between measured speech end and next speech start)', '']
    kinds = {}
    for _, why, gms in asm.get('dialogue_gaps', []):
        kinds.setdefault(why, []).append(gms)
    L += ['- %s: %d x, %s ms' % (k_, len(v_), (str(v_[0]) if len(set(v_)) == 1 else '%d..%d' % (min(v_), max(v_)))) for k_, v_ in sorted(kinds.items())]
    L += ['- TTS model(s) that spoke the turns: %s' % (', '.join(asm.get('models_used') or ['(not recorded)']))]
    mr = asm.get('mix_report')
    if mr:
        L += ['', '## BGM and accent sounds (episode-mix.wav)', '',
              '- cleared Mixkit beds (licence text not machine-readable, nobody has listened yet; see sfx-manifest.json `_bgm`): ' + ', '.join('%s=%s' % (b['rasa'], b.get('title', b.get('skipped'))) for b in mr['beds']),
              '- stings: %s' % (', '.join('%s at %.1f s (%s)' % (x['rasa'], x['time_s'], x['scene']) for x in mr['stings']) or 'none'),
              '- accent SFX placed: %d (%s)' % (len(mr['sfx']), ', '.join(sorted({x['cue'] for x in mr['sfx']}))),
              '- punch gaps (swell): %d; pre-rise 1.0 s; ducking 2 %% tutorial / 3 %% emotional; gap 5 %%; swell peak 12 %% (this implementation\'s choice)' % len(mr['punch_windows']),
              '- measured: voice RMS %.1f dB, bed RMS %.1f dB in speech (%.1f dB under the voice), %.1f dB in gaps; mix %s LUFS; limiter x%.3f' %
              (mr['voice_rms_db_in_speech'], mr['bed_rms_db_in_speech'], mr['voice_rms_db_in_speech'] - mr['bed_rms_db_in_speech'], mr['bed_rms_db_in_gaps'],
               'n/a' if mr.get('lufs_mix') is None else '%.1f' % mr['lufs_mix'], mr['limiter_scale'])]
    flagged = [t for s in asm['scenes'] for t in s['turns'] if str(t['tail_check']).startswith('LISTEN')]
    if flagged:
        L += ['', '## Turns whose last sample is loud (listen to the ending, or check with `gemini-api.mjs verify`)', '',
              ', '.join(t['id'] for t in flagged)]
    return '\n'.join(L) + '\n'


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--timeline', required=True); ap.add_argument('--manifest', required=True)
    ap.add_argument('--analysis', required=True); ap.add_argument('--captions', default=None)
    ap.add_argument('--out', required=True)
    ap.add_argument('--fps', type=int, default=60); ap.add_argument('--width', type=int, default=1920); ap.add_argument('--height', type=int, default=1080)
    ap.add_argument('--mode', choices=('draft', 'final'), default='draft')
    ap.add_argument('--captures', default=None, help='folder with CAP-xx.mp4/.png ... phone captures')
    ap.add_argument('--stills', default=None, help='json {scene id: {files:[...], label, final_ok}} real stills for a scene')
    ap.add_argument('--rig-dir', default=None, help='folder with rig.json once the characters are built')
    ap.add_argument('--master-lufs', type=float, default=-16.0, help='integrated loudness of the voice track (0 = leave the level-matched mix)')
    ap.add_argument('--no-loudness', action='store_true')
    ap.add_argument('--characters', default=None, help='folder with the character renders (public/characters): developer/D01..D05.png, heads/*.png; a missing file stays a labelled art slot')
    ap.add_argument('--layers', default=None, help='plp_layers.py output; the first file\'s slots, date points and locks feed the layout map')
    ap.add_argument('--sfx-manifest', default=str(Path(__file__).resolve().parent / 'sfx-manifest.json'), help='cleared sounds (accent SFX and the _bgm tracks)')
    ap.add_argument('--sfx-root', default=str(Path(__file__).resolve().parents[2] / 'public' / 'sfx'), help='folder the SFX file names are relative to')
    ap.add_argument('--bgm-root', default=str(Path(__file__).resolve().parents[2] / 'public'), help='folder the _bgm track files are relative to')
    ap.add_argument('--no-bgm', action='store_true', help='voice only: skip the BGM / SFX mix (episode-mix.wav)')
    a = ap.parse_args(argv)
    tl = json.loads(Path(a.timeline).read_text(encoding='utf-8'))
    man = json.loads(Path(a.manifest).read_text(encoding='utf-8'))
    ana = json.loads(Path(a.analysis).read_text(encoding='utf-8'))
    cap = json.loads(Path(a.captions).read_text(encoding='utf-8')) if a.captions else None
    stills = json.loads(Path(a.stills).read_text(encoding='utf-8')) if a.stills else None
    base = Path(a.manifest).resolve().parent
    for t in man:   # the manifest holds repo-relative paths; fall back to the WAV beside the manifest
        if not Path(t['wav']).exists() and (base / Path(t['wav']).name).exists():
            t['wav'] = str(base / Path(t['wav']).name)
    plp = None
    if a.layers:
        lay = json.loads(Path(a.layers).read_text(encoding='utf-8'))['files'][0]
        plp = {'file': lay['file'], 'canvas': lay['canvas'], 'container': lay['container'], 'layers': {k: lay['layers'][k] for k in ('total', 'text', 'other', 'locked', 'hidden', 'unlocked')},
               'locked_points': [[d['x'], d['y']] for d in lay['layers']['locked_detail']],
               'slots': [{k: s_[k] for k in ('role', 'label', 'x', 'y', 'size', 'chars', 'locked')} for s_ in lay['slots']],
               'date_points': lay['date_points'], 'header_art': lay['header_art'],
               'note': 'drawn from the layers of the supplied .plp file (data.plab); not a recording of the app'}
        six = ((stills or {}).get('S11D') or {}).get('files') or []
        if six:   # the six header arts extracted from the supplied PLP files (real pictures), Jan-Feb first
            plp['sheet_stills'] = six
            plp['header_still'] = six[0]
    sfxm = json.loads(Path(a.sfx_manifest).read_text(encoding='utf-8')) if Path(a.sfx_manifest).exists() else {}
    asm, track, problems = build(tl, man, ana, cap, a.fps, a.width, a.height, a.mode, a.captures, stills, a.rig_dir, plp=plp, char_dir=a.characters,
                                 sfx_manifest=sfxm, sfx_root=a.sfx_root)
    if a.mode == 'final':   # a final cut uses only models that all spoke the whole episode, and only BGM a person has cleared
        if len(asm['models_used']) > 1:
            problems.append('final mode: the turns were spoken by %d TTS models (%s); regenerate the episode on one model' % (len(asm['models_used']), ', '.join(asm['models_used'])))
        uncleared = [k for k, v in (sfxm.get('_bgm', {}).get('tracks') or {}).items() if not v.get('human_license_review')]
        if uncleared:
            problems.append('final mode: BGM tracks without a human licence review: %s' % ', '.join(uncleared))
    for p in problems:
        print('PROBLEM:', p)
    if problems and (a.mode == 'final' or any(p.startswith('no WAV') for p in problems)):
        return 2
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    samples, peak_db, scale_db = mix(track, asm['total_frames'], a.fps, asm['sample_rate'])
    wav = out / 'episode-voice.wav'
    write_wav(wav, samples, asm['sample_rate'])
    mastered = None if (a.no_loudness or not a.master_lufs) else master(wav, a.master_lufs)
    lufs = None if a.no_loudness else loudness(wav)
    asm['voice_track'] = {'file': 'episode-voice.wav', 'peak_dbfs': peak_db, 'limiter_db': scale_db, 'lufs_measured': lufs, 'mastered': mastered}
    asm['mix_report'] = None
    if not a.no_bgm and sfxm.get('_bgm'):
        try:
            import audio_mix
            cues = [{'time_s': c['time_ms'] / 1000.0, 'asset': c['asset'], 'duration_s': (c['duration_ms'] / 1000.0) if c.get('duration_ms') else None, 'cue_id': c['cue_id']}
                    for c in asm['sfx_cues'] if c.get('enabled') and c.get('asset')]
            asm['mix_report'] = audio_mix.render(asm, out / 'episode-voice.wav', out / 'episode-mix.wav', sfxm, a.bgm_root, cues)
            asm['mix_track'] = {'file': 'episode-mix.wav'}
            asm['mix_report']['lufs_mix'] = None if a.no_loudness else loudness(out / 'episode-mix.wav')
        except (ImportError, OSError, subprocess.SubprocessError) as e:   # numpy / ffmpeg missing: the voice track still plays
            print('NOTE: BGM / SFX mix skipped (%s); the video keeps the voice track only' % e)
    (out / 'assembly.json').write_text(json.dumps(asm, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    (out / 'report.md').write_text(report(asm, lufs, peak_db, mastered), encoding='utf-8')
    (out / 'remotion-props.json').write_text(json.dumps({'assembly': asm}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('assembled %d scenes, %d frames = %s at %d fps -> %s' % (len(asm['scenes']), asm['total_frames'], mmss(asm['total_seconds']), a.fps, out))
    print('unresolved scenes: %d (%s)' % (len(asm['unresolved_scenes']), ', '.join(asm['unresolved_scenes'][:8])))
    return 0


if __name__ == '__main__':
    sys.exit(main())
