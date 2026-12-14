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

TELUGU = re.compile(r'[\u0c00-\u0c7f]')

CAP_EXT = ('.mp4', '.mov', '.webm', '.png', '.jpg', '.jpeg')
TARGET_SPEECH_DB = -21.0   # speech RMS each turn is brought to (a level match, not a loudness standard)
MAX_GAIN_DB = 9.0
PEAK_LIMIT = 0.89          # about -1 dBFS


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


def build(timeline, manifest, analysis, captions, fps, width, height, mode, cap_dir=None, stills=None, rig_dir=None, pause_frames=0, plp=None, char_dir=None):
    by_id = {t['id']: t for t in manifest}
    ana = analysis['turns']
    cap = (captions or {}).get('turns', {})
    rig_ready = bool(rig_dir and (Path(rig_dir) / 'rig.json').exists())
    stills = stills or {}
    scenes, cursor, missing = [], 0, []
    track = []   # (start_frame, samples, rate, gain_db)
    rate_out = None
    for sc in timeline['scenes']:
        start = cursor
        turns = []
        for tr in sc['turns']:
            m = by_id.get(tr['id'])
            if not m:
                missing.append('no WAV for turn %s' % tr['id']); continue
            a = ana.get(tr['id'], {})
            frames = int(math.ceil(m['seconds'] * fps - 1e-9))
            t0 = cursor
            samples, rate = read_wav(m['wav'])
            rate_out = rate_out or rate
            if rate != rate_out:
                raise SystemExit('all turns must share one sample rate (%s vs %s in %s)' % (rate, rate_out, tr['id']))
            sp = a.get('speech') or {}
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
            turns.append({
                'id': tr['id'], 'actor': tr['actor'], 'voice': m['voice'], 'emotion_tag': m['emotion_tag'],
                'persona': m.get('persona'), 'text': m['text'], 'roman': (cap.get(tr['id']) or {}).get('roman', ''),
                'start_f': t0, 'end_f': t0 + frames, 'seconds': m['seconds'], 'speech_seconds': m.get('speech_seconds'),
                'speech_start_f': t0 + (sp.get('first_frame') or 0), 'speech_end_f': t0 + (sp.get('last_frame') or frames - 1),
                'gain_db': round(gain, 1), 'tail_check': m.get('tail_check', ''), 'envelope': env, 'phrases': phrases})
            cursor = t0 + frames + pause_frames
        if not turns:
            cursor = start + int(round(sc.get('duration_sec', 2) * fps))
        shot = {'kind': 'rig_placeholder' if not rig_ready else 'rig', 'note': sc.get('note', '')}
        if sc.get('ui_on_screen'):
            cid = sc.get('capture')
            f = find_capture(cap_dir, cid) if cid else None
            if f:
                shot = {'kind': 'capture', 'capture': cid, 'file': f}
            elif plp and (sc.get('stage') or {}).get('highlight'):
                # the layout map drawn from the real .plp layers stands in for the phone until the capture is recorded; a scene with no
                # capture id of its own keeps the map in the final cut (it is labelled as drawn from the file, never as an app recording)
                shot = {'kind': 'layout_map', 'capture': cid, 'final_ok': cid is None,
                        'describe_source': (timeline.get('captures') or {}).get(cid, '') if cid else ''}
            elif sc['id'] in stills and stills[sc['id']].get('files'):
                st = stills[sc['id']]
                shot = {'kind': 'still', 'files': st['files'], 'label': st.get('label', ''), 'final_ok': bool(st.get('final_ok'))}
            else:
                text = (timeline.get('captures') or {}).get(cid, '')
                shot = {'kind': 'capture_placeholder', 'capture': cid, 'describe': roman.romanize(text), 'describe_source': text}
        scenes.append({'id': sc['id'], 'beat': sc.get('beat'), 'kind': sc.get('kind'), 'editorial_text': sc.get('editorial_text', ''),
                       'ui_on_screen': bool(sc.get('ui_on_screen')), 'start_f': start, 'end_f': cursor, 'shot': shot, 'turns': turns,
                       'stage': sc.get('stage') or {}})
    total = cursor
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
           'cast': cast, 'characters_missing': [{'actor': a_, 'what': w_, 'file': f_} for a_, w_, f_ in missing_art], 'plp': plp}
    return asm, track, problems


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
         '- every turn is one measured WAV with a 300 ms tail pad; scene length = the sum of its turns (no invented gaps)',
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
    asm, track, problems = build(tl, man, ana, cap, a.fps, a.width, a.height, a.mode, a.captures, stills, a.rig_dir, plp=plp, char_dir=a.characters)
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
    (out / 'assembly.json').write_text(json.dumps(asm, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    (out / 'report.md').write_text(report(asm, lufs, peak_db, mastered), encoding='utf-8')
    (out / 'remotion-props.json').write_text(json.dumps({'assembly': asm}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('assembled %d scenes, %d frames = %s at %d fps -> %s' % (len(asm['scenes']), asm['total_frames'], mmss(asm['total_seconds']), a.fps, out))
    print('unresolved scenes: %d (%s)' % (len(asm['unresolved_scenes']), ', '.join(asm['unresolved_scenes'][:8])))
    return 0


if __name__ == '__main__':
    sys.exit(main())
