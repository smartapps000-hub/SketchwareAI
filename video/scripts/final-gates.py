#!/usr/bin/env python3
"""Fail-closed release gates for the christian-2027-standalone final build (owner's v1.9.0 "final hard-fail production build", 17 Dec 2026, Hard Rule 4).

    python3 scripts/final-gates.py --assembly out/preview/christian9/assembly.json --manifest out/tts-v6/christian/manifest.json \
        [--final out/final/christian-2027-standalone_1080p60_mobile.mp4] [--stills out/final/stills] [--sheet out/final/contact_sheet.jpg] [--inspection out/final/inspection.json]

Prints one PASS / FAIL line per gate and exits 1 when any gate fails. A check that cannot run (a missing file, a crashed helper) is a FAIL, never a skip: with no --final file
the delivery checks of AUDIO_GATES fail, and with no stills the visual gate fails. Run from the video/ folder.

  1 NO_CHARACTER_BOXES    the only component that draws a cast actor has no border / radius / shadow / ring / frame / background / rotation, no card component is imported or present
  2 BG_OPACITY_CAP        every actor: speaking <= 0.32 (0.30), silent <= 0.18 (0.16), measured frame by frame over the assembly; the cast layer is written and drawn below the foreground
  3 NO_SKETCHWARE_LEAK    no orbit effect, no Build / Blocks tile or label in the timeline, the assembly or any source the stage imports
  4 NO_TRUNCATED_TINYCHARTS  the chart, server-side rendered at the hold, reads "2 Mins" whole; the hold is >= 1.5 s (a negative control proves the check sees "2 M" mid-typing)
  5 NO_DEBUG_HUD          no DRAFT PREVIEW, turn id or ILLUSTRATIVE tag in the sources the stage imports or in any on-screen text of the assembly
  6 AUDIO_GATES           tsc, test:rivalry, test:engines, gemini-api tests, episode.py check, captions / SFX / TTS facts, and (with --final) the delivery file: ffprobe, loudness, size
  7 VISUAL_STILLS_CHECK   ten stills and one contact sheet exist, are readable images, and carry the operator's written inspection of each
  8 NO_EMPTY_FOREGROUND   (v2.0.0) no stretch longer than 3.0 s without a foreground element (sheets, phone, b-roll, chip, meme, micro-graphic, end screen)
  9 V2_POLISH             (v2.0.0) the 18 Dec 2026 fixes: no sting under C01-08, no "MEME REACTION" prefix, instant jpg / png swap, Madam's last word, workflow hold, end screen with three badges
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parent
RESULTS = []


def gate(name, ok, detail):
    RESULTS.append((name, bool(ok), detail))


def strip_comments(src):
    src = re.sub(r'/\*[\s\S]*?\*/', '', src)
    return '\n'.join(re.sub(r'(^|\s)//.*$', '', l) for l in src.split('\n'))


def read(p):
    return Path(p).read_text(encoding='utf-8')


def import_graph(entry):
    """Every local .ts / .tsx file reachable from `entry` by relative imports."""
    seen, todo = set(), [Path(entry).resolve()]
    while todo:
        f = todo.pop()
        if f in seen or not f.exists():
            continue
        seen.add(f)
        for m in re.finditer(r'''(?:import|export)[^'";]*?from\s+["'](\.[^"']+)["']''', read(f)):
            base = (f.parent / m.group(1)).resolve()
            for cand in (base, base.with_suffix('.ts'), base.with_suffix('.tsx'), base / 'index.ts', base / 'index.tsx'):
                if cand.is_file():
                    todo.append(cand); break
    return seen


def run(cmd, cwd=ROOT, timeout=900):
    try:
        r = subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, timeout=timeout, env=dict(os.environ, PATH=str(ROOT / 'node_modules/.bin') + os.pathsep + os.environ['PATH']))
        return r.returncode, (r.stdout + r.stderr)
    except Exception as e:   # a crashed helper is a failed gate
        return 99, 'crashed: %r' % e


def node_json(script, *args):
    rc, out = run(['node', str(ROOT / 'scripts/gate' / script), *map(str, args)])
    if rc != 0:
        raise RuntimeError('%s failed: %s' % (script, out[-300:]))
    return json.loads(out[out.index('{'):])


# ----------------------------------------------------------------------------------------------------------------------------- 1
def g1():
    amb = ROOT / 'engine/autodynamic/AmbientActor.tsx'
    code = strip_comments(read(amb))
    bad = [b for b in ['border', 'boxShadow', 'borderRadius', 'outline', 'drop-shadow', 'dropShadow', 'rotate', r'\bring\b', r'\bframe\b', 'background', 'backdrop'] if re.search(b, code, re.I)]
    stage = ROOT / 'src/engine/RivalryStage.tsx'
    graph = import_graph(stage)
    names = {p.name for p in graph}
    cards = sorted(n for n in names if n in ('CastCard.tsx', 'RigPuppet.tsx', 'AutoActorRig.tsx'))
    drawers = sorted(p.name for p in graph if re.search(r'v9/(poses|plates)|characters/', read(p)))
    ok = not bad and not cards and not (ROOT / 'engine/autodynamic/CastCard.tsx').exists() and drawers == ['AmbientActor.tsx'] and 'data-ambient-actor' in read(amb)
    gate('NO_CHARACTER_BOXES', ok, 'forbidden in AmbientActor: %s | card components imported: %s | files that draw a character: %s' % (bad or 'none', cards or 'none', drawers))


# ----------------------------------------------------------------------------------------------------------------------------- 2
def g2(asm_path):
    sweep = node_json('ambient-sweep.cjs', asm_path, 6)
    stage = read(ROOT / 'src/engine/RivalryStage.tsx')
    code = strip_comments(stage)
    one_opacity = len(re.findall(r'<AmbientActor[\s\S]*?/>', code)) == 1 and re.search(r'<AmbientActor[\s\S]*?opacity=\{Dir\.ambientOpacity\(', code) is not None
    clamp = 'AMBIENT.max' in read(ROOT / 'engine/autodynamic/AmbientActor.tsx')
    layers = (code.find('data-layer="cast"') != -1 and code.find('data-layer="cast"') < code.find('data-layer="foreground"')
              and 'zIndex: Dir.Z.cast' in code and 'zIndex: Dir.Z.foreground' in code and 'zIndex: Dir.Z.floorFade' in code)
    d = read(ROOT / 'engine/autodynamic/AutoStageDirector.ts')
    z = dict((k, int(v)) for k, v in re.findall(r'(studio|shop|cast|floorFade|foreground|flash): (\d+)', d.split('export const Z =')[1].split('\n')[0]))
    zok = z['studio'] < z['shop'] < z['cast'] < z['floorFade'] < z['foreground'] < z['flash']
    ok = (sweep['over_cap'] == 0 and sweep['max_speaker'] <= 0.32 and sweep['max_silent'] <= 0.18 and sweep['speaking_samples'] > 1000 and sweep['silent_samples'] > 1000
          and abs(sweep['max_speaker'] - 0.30) < 1e-6 and abs(sweep['max_silent'] - 0.16) < 1e-6 and one_opacity and clamp and layers and zok)
    gate('BG_OPACITY_CAP', ok, 'speaking max %.3f / min %.3f, silent max %.3f over %d frames sampled (%d speaking, %d silent actor-samples), over-cap %d | only ambientOpacity feeds the actor: %s, clamp in actor: %s | cast layer below foreground: %s, z %s'
         % (sweep['max_speaker'], sweep['min_speaker'], sweep['max_silent'], sweep['frames_sampled'], sweep['speaking_samples'], sweep['silent_samples'], sweep['over_cap'], one_opacity, clamp, layers and zok, z))


# ----------------------------------------------------------------------------------------------------------------------------- 3
def g3(asm, timeline):
    issues = []
    for sc in timeline['scenes']:
        st = sc.get('stage') or {}
        if 'orbit' in (st.get('effects') or []):
            issues.append('timeline %s has the orbit effect' % sc['id'])
    for sc in asm['scenes']:
        if 'orbit' in (sc['stage'].get('effects') or []):
            issues.append('assembly %s has the orbit effect' % sc['id'])
    label = re.compile(r'\b(Build|Blocks)\b', re.I)
    texts = []
    for sc in asm['scenes']:
        st = sc['stage']
        texts += [c['text'] for c in st.get('chips') or []] + [c['text'] for c in st.get('callouts') or []] + [sc.get('editorial_text', '')]
        if st.get('meme'):
            texts += [st['meme'].get('label', ''), st['meme'].get('title', '')]
        texts += [t.get('label', '') for t in st.get('toggles') or []]
    for tx in texts:
        if label.search(tx or ''):
            issues.append('on-screen text %r' % tx)
    graph = import_graph(ROOT / 'src/engine/RivalryStage.tsx')
    pat = re.compile(r'''Build Engine|Visual Blocks|["']Blocks["']|["']Build["']|Build APK|Build Android|OrbitPreviews|ORBIT_CARDS|APP_PLANES''')
    for p in sorted(graph):
        for m in pat.finditer(strip_comments(read(p))):
            issues.append('%s: %s' % (p.relative_to(ROOT), m.group(0)))
    gate('NO_SKETCHWARE_LEAK', not issues, 'checked %d scenes, %d on-screen texts, %d source files the stage imports | %s' % (len(asm['scenes']), len(texts), len(graph), issues or 'no orbit, no Build / Blocks tile or label'))


# ----------------------------------------------------------------------------------------------------------------------------- 4
def g4(asm):
    fps = asm['fps']
    rolls = [(sc['id'], b) for sc in asm['scenes'] for b in sc['stage'].get('broll') or [] if b['kind'] == 'chart_compare']
    if not rolls:
        gate('NO_TRUNCATED_TINYCHARTS', False, 'no chart_compare card in the assembly'); return
    sid, b = rolls[0]
    length = (b['end_f'] - b['start_f']) / fps
    tc = read(ROOT / 'engine/autodynamic/Tinycharts.tsx')
    num = lambda n: float(re.search(r'export const %s = ([0-9.]+)' % n, tc).group(1))
    done = num('CHART_START_S') + num('CHART_GROUP_STEP_S') + num('CHART_ARROW_LAG_S') + num('CHART_ARROW_S')
    leave = num('CHART_LEAVE_S')
    hold = length - leave - done
    probe = [round(done + 0.05, 2), round(done + hold / 2, 2), round(length - leave - 0.05, 2)]
    early = 1.5   # a negative control: the typewriter is mid-word here, the check must see a partial "2 M"
    out = node_json('chart-ssr.cjs', length, fps, early, *probe)
    whole = all('2 Mins' in out[str(p)]['texts'] and any(t.startswith('Rs 0') and 'FREE' in t for t in out[str(p)]['texts']) and '7 Days' in out[str(p)]['texts'] for p in probe)
    control = '2 Mins' not in out[str(early)]['texts'] and any(t.startswith('2 M') for t in out[str(early)]['texts'])
    gate('NO_TRUNCATED_TINYCHARTS', whole and control and hold >= 1.5 - 1e-9,
         'scene %s card %.2f s, finished chart at %.2f s, held %.2f s (>= 1.5) | "2 Mins" whole at %s s: %s | negative control at %.1f s reads %r' % (sid, length, done, hold, probe, whole, early, [t for t in out[str(early)]['texts'] if t.startswith('2 M')]))


# ----------------------------------------------------------------------------------------------------------------------------- 5
def g5(asm):
    issues = []
    graph = import_graph(ROOT / 'src/engine/RivalryStage.tsx')
    pat = re.compile(r'DRAFT PREVIEW|ILLUSTRATIVE|>\s*\{[^{}]*\.id\}\s*<|C\d\d-\d\d[A-Z]?\b')
    for p in sorted(graph):
        for m in pat.finditer(strip_comments(read(p))):
            issues.append('%s: %s' % (p.relative_to(ROOT), m.group(0)[:30]))
    tag = re.compile(r'ILLUSTRATIVE|DRAFT|C\d\d-\d\d|PREVIEW', re.I)
    for sc in asm['scenes']:
        st = sc['stage']
        texts = [c['text'] for c in st.get('chips') or []] + [c['text'] for c in st.get('callouts') or []] + [sc.get('editorial_text', ''), (st.get('meme') or {}).get('label', '')]
        for tx in texts:
            if tag.search(tx or ''):
                issues.append('%s text %r' % (sc['id'], tx))
    gate('NO_DEBUG_HUD', not issues, 'scanned %d source files and every chip / callout / meme text | %s' % (len(graph), issues or 'no DRAFT PREVIEW, turn id or ILLUSTRATIVE tag'))


# ----------------------------------------------------------------------------------------------------------------------------- 6
def loudness(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    t = r.stderr[r.stderr.rindex('Summary:'):]
    return float(re.search(r'I:\s+(-?[0-9.]+) LUFS', t).group(1)), float(re.search(r'Peak:\s+(-?[0-9.]+) dBFS', t).group(1))


def g6(asm, timeline, manifest, final, tl_path, manifest_path):
    parts, ok = [], True

    def step(name, cmd, cwd=ROOT):
        nonlocal ok
        rc, out = run(cmd, cwd)
        last = [l for l in out.strip().split('\n') if l.strip()][-1][:90] if out.strip() else ''
        parts.append('%s %s' % (name, 'ok' if rc == 0 else 'FAILED(%d): %s' % (rc, last)))
        ok = ok and rc == 0

    step('tsc', ['npx', 'tsc', '--noEmit'])
    step('test:rivalry', ['npm', 'run', '-s', 'test:rivalry'])
    step('test:engines', ['npm', 'run', '-s', 'test:engines'])
    step('check:text', ['npm', 'run', '-s', 'check:text'])
    step('episode.py check', ['python3', 'engine/rivalry/episode.py', 'check', '--timeline', tl_path, '--scripts', 'scripts'])
    step('gemini-api tests', ['node', '--test', 'scripts/gemini-api.test.mjs'], REPO)
    # captions
    words = {t['id']: ' '.join(w['roman'] for p in t['phrases'] for w in p['words']).lower() for sc in asm['scenes'] for t in sc['turns']}
    cap_ok = ('white kyaalendar' in words['C12-04'] and 'vait' not in ' '.join(words.values()) and 'denikee panikiraavuraa' in words['C01-02'] and 'panikostaavuraa' not in ' '.join(words.values())
              and 'talatikkagaa' in words['C01-14'] and 'talatekkagaa' not in ' '.join(words.values()))
    parts.append('captions (white kyaalendar / denikee panikiraavuraa / talatikkagaa) %s' % ('ok' if cap_ok else 'WRONG'))
    ok = ok and cap_ok
    # the 00:59 sound (v1.8.0 timeline): a synthesized record scratch / comedy hit landed 120 ms before Editor A's "nuvvu teesey vellipo"
    # (C01-08). Fail-closed: no scratch, rimshot, buzzer, error tick or pulse within 3 s before that line (or 0.2 s into it), and no accent of
    # any other kind in the 0.5 s directly before its first word (the UI pops of the sheet fan, 1.3 s earlier, are wanted).
    c08 = next(t for sc in asm['scenes'] for t in sc['turns'] if t['id'] == 'C01-08')
    t08 = c08['speech_start_f'] / asm['fps'] * 1000
    comedy = {'vinyl_record_scratch', 'rimshot', 'wrong_buzzer', 'error_tick', 'dramatic_pulse'}
    near = [(c['cue_id'], c['time_ms']) for c in asm['sfx_cues'] if t08 - 3000 <= c['time_ms'] <= t08 + 200 and c['cue_id'] in comedy]
    onset = [(c['cue_id'], c['time_ms']) for c in asm['sfx_cues'] if t08 - 500 <= c['time_ms'] <= t08 + 100]
    # v2.0.0: the "laugh" the owner heard at 00:54 was the bibhatsa STING (a Mixkit "Lose" bed hit) audio_mix.py puts 0.15 s before the scene S01G: no sting may sit within 3 s of C01-08
    stings = (asm.get('mix_report') or {}).get('stings') or []
    near_sting = [(s_.get('rasa'), s_.get('scene'), s_.get('time_s')) for s_ in stings if abs(s_.get('time_s', 0) * 1000 - t08) <= 3000]
    s01g = next((sc for sc in asm['scenes'] if sc['id'] == 'S01G'), None)
    sfx_ok = not near and not onset and not near_sting and bool(s01g and s01g['stage'].get('no_sting'))
    parts.append('00:54 laugh (the bibhatsa sting) %s (C01-08 starts %.2f s; comedy cues within 3 s before it: %s; any cue in the 0.5 s before it: %s; stings within 3 s of it: %s; S01G no_sting: %s)'
                 % ('removed' if sfx_ok else 'STILL THERE', t08 / 1000, near or 'none', onset or 'none', near_sting or 'none', bool(s01g and s01g['stage'].get('no_sting'))))
    ok = ok and sfx_ok
    # TTS facts: one model; the producer's own leak check, and every turn the machine flagged is cleared only by a full transcription pass
    models = sorted({m.get('model') for m in manifest})
    texts = {m['id']: m['text'] for m in manifest}
    vpath = Path(manifest_path).parent / 'verify.json'
    verify = {v['id']: v for v in json.loads(vpath.read_text())} if vpath.exists() else {}
    flagged = [m['id'] for m in manifest if m.get('leak_check') not in ('ok', None, '')]
    # English bleed = the transcriber itself marks an English sentence ("[EN: ...]" / verdict ENGLISH!), or a turn's last words were not heard (tail coverage < 0.75; the
    # transcriber's own spelling of one word, e.g. "ayyo" for "ayyayyo", costs a short ending about 0.2).
    # Latin letters inside a transcript are NOT bleed by themselves: the transcriber spells the app's own English labels (ZArchiver, PLP, Save as image, DPI) in Latin,
    # while the spoken text is written in Telugu letters; those turns are listed for the report.
    bleed = [i for i, v in verify.items() if v.get('verdict') == 'ENGLISH!' or '[EN' in (v.get('transcript') or '') or (v.get('tail_coverage') or 0) < 0.75]
    latin_spelled = [i for i, v in verify.items() if v.get('extra_words', {}).get('latin_words')]
    unresolved = [i for i in flagged if i in bleed or i not in verify]
    covered = len(verify) == len(manifest)
    tts_ok = (len(models) == 1 and not unresolved and not bleed and covered and 'దేనికీ పనికిరావురా' in texts['C01-02'] and 'తలతిక్కగా' in texts['C01-14'])
    parts.append('TTS one model %s, %d / %d turns transcribed, English-bleed turns %s, producer-flagged %s cleared by transcript %s, %d turns whose app-label words the transcriber spelled in Latin (%s), C01-02 / C01-14 regenerated %s'
                 % (models, len(verify), len(manifest), bleed or 'none', flagged or 'none', not unresolved, len(latin_spelled), ', '.join(latin_spelled), 'దేనికీ పనికిరావురా' in texts['C01-02'] and 'తలతిక్కగా' in texts['C01-14']))
    ok = ok and tts_ok
    # runtime
    secs = asm['total_frames'] / asm['fps']
    run_ok = 310.0 <= secs <= 321.0
    parts.append('runtime %d:%02d (%.1f s, target 5:10-5:20) %s' % (secs // 60, secs % 60, secs, 'ok' if run_ok else 'OUT OF RANGE'))
    ok = ok and run_ok
    # delivery file
    if final:
        fp = Path(final)
        if not fp.exists():
            parts.append('final MP4 missing'); ok = False
        else:
            pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(fp)], capture_output=True, text=True).stdout)
            v = next(s for s in pr['streams'] if s['codec_type'] == 'video'); a = next(s for s in pr['streams'] if s['codec_type'] == 'audio')
            fr = v['r_frame_rate'].split('/'); fps_ok = abs(int(fr[0]) / int(fr[1]) - 60) < 0.01
            head = fp.read_bytes()[:65536]
            faststart = head.find(b'moov') != -1 and (head.find(b'mdat') == -1 or head.find(b'moov') < head.find(b'mdat'))
            mb = fp.stat().st_size / 1e6
            lufs, peak = loudness(fp)
            dir_ok = not [x for x in fp.parent.iterdir() if re.search(r'\.(7z|zip|bin|rar)(\.\d+)?$|\.0\d\d$', x.name)]
            vid_ok = (v['codec_name'] == 'h264' and v['profile'] == 'High' and v['pix_fmt'] == 'yuv420p' and v['width'] == 1920 and v['height'] == 1080 and fps_ok and faststart
                      and a['codec_name'] == 'aac' and int(a['sample_rate']) == 48000 and int(a['channels']) == 2 and 35.0 <= mb <= 45.0 and -16.0 <= lufs <= -14.0 and peak <= -1.0 and dir_ok)
            dur = float(pr['format']['duration'])
            vid_ok = vid_ok and abs(dur - secs) < 1.0
            parts.append('final: %s %s level %.1f, %dx%d @%s, %s %d Hz %d ch, %.1f MB, faststart %s, %.1f LUFS, true peak %.2f dBTP, %.1f s, no archive files %s -> %s'
                         % (v['codec_name'], v['profile'], int(v['level']) / 10.0, v['width'], v['height'], v['r_frame_rate'], a['codec_name'], int(a['sample_rate']), a['channels'], mb, faststart, lufs, peak, dur, dir_ok, 'ok' if vid_ok else 'FAILED'))
            ok = ok and vid_ok
    else:
        parts.append('NO --final FILE: the delivery checks cannot run'); ok = False
    gate('AUDIO_GATES', ok, ' | '.join(parts))


# ----------------------------------------------------------------------------------------------------------------------------- 7
def g7(stills, sheet, inspection):
    issues = []
    if not stills or not Path(stills).is_dir():
        gate('VISUAL_STILLS_CHECK', False, 'no --stills folder'); return
    pngs = sorted(Path(stills).glob('*.png'))
    if len(pngs) != 10:
        issues.append('%d stills (need exactly 10)' % len(pngs))
    try:
        from PIL import Image, ImageStat
        for p in pngs:
            im = Image.open(p).convert('L')
            m = ImageStat.Stat(im).mean[0]; sd = ImageStat.Stat(im).stddev[0]
            if im.size[0] < 1280 or m < 150 or sd < 8:
                issues.append('%s looks wrong (size %s, mean %.0f, sd %.0f)' % (p.name, im.size, m, sd))
        if not sheet or not Path(sheet).exists():
            issues.append('no contact sheet')
        else:
            s = Image.open(sheet); s.load()
            if s.format != 'JPEG' or s.size[0] < 1600:
                issues.append('contact sheet is %s %s' % (s.format, s.size))
    except Exception as e:
        issues.append('image check crashed: %r' % e)
    notes = {}
    if inspection and Path(inspection).exists():
        notes = json.loads(read(inspection))
    for p in pngs:
        n = notes.get(p.stem) or notes.get(p.name)
        if not n or len(str(n).strip()) < 25:
            issues.append('no written inspection for %s' % p.name)
    gate('VISUAL_STILLS_CHECK', not issues, '%d stills, sheet %s, %d written inspections | %s' % (len(pngs), sheet, len(notes), issues or 'all present and inspected'))


# ----------------------------------------------------------------------------------------------------------------------------- 8
def g8(asm):
    """No stretch of the picture longer than 3.0 s without a foreground element: the union of every presentation item's frame range, the longest hole."""
    fps, total = asm['fps'], asm['total_frames']
    iv = [(r['start_f'], r['end_f']) for r in asm.get('sheet_runs') or []]
    for sc in asm['scenes']:
        st = sc['stage']
        if sc['kind'] == 'demo' and sc.get('ui_on_screen'):
            iv.append((sc['start_f'], sc['end_f']))
        if st.get('preroll'):
            iv.append((sc['start_f'], sc['end_f']))
        iv += [(b['start_f'], b['end_f'] + 12) for b in st.get('broll') or []]
        if st.get('meme'):
            iv.append((st['meme']['start_f'], st['meme']['end_f']))
        iv += [(c['start_f'], c['end_f']) for c in st.get('chips') or []]
        for k in ('zip_burst', 'date_warn'):
            if st.get(k):
                iv.append((st[k]['start_f'], st[k]['end_f']))
    if asm.get('finale'):
        iv.append((asm['finale']['start_f'], asm['finale']['end_f']))
    iv.sort()
    holes, cur = [], 0
    for s_, e_ in iv:
        if s_ > cur:
            holes.append((cur, s_))
        cur = max(cur, e_)
    if cur < total:
        holes.append((cur, total))
    worst = max(holes, key=lambda h: h[1] - h[0]) if holes else (0, 0)
    secs = (worst[1] - worst[0]) / fps
    pre = [sc['id'] for sc in asm['scenes'] if sc['kind'] == 'situation' and not sc['stage'].get('preroll')]
    gate('NO_EMPTY_FOREGROUND', secs <= 3.0 and not pre, 'longest empty stretch %.2f s (%.1f-%.1f s), limit 3.0 s | %d holes | situation scenes without the preroll phone: %s' % (secs, worst[0] / fps, worst[1] / fps, len(holes), pre or 'none'))


# ----------------------------------------------------------------------------------------------------------------------------- 9
def g9(asm, manifest):
    issues, facts = [], []
    texts = {m['id']: m['text'] for m in manifest}
    stage = strip_comments(read(ROOT / 'src/engine/RivalryStage.tsx')); phone = strip_comments(read(ROOT / 'src/engine/PixelPhone.tsx'))
    if 'MEME REACTION' in stage:
        issues.append('"MEME REACTION" prefix still drawn')
    for sc in asm['scenes']:
        m = sc['stage'].get('meme')
        if m and re.search(r'MEME REACTION|#\d+\s*$', m.get('label') or ''):
            issues.append('meme label %r carries a prefix' % m.get('label'))
    facts.append('meme pills carry only the Telugu punchline')
    if 'jpgK * (1 - pngK)' in phone or 'showPng = dialogs && has("png")' not in phone:
        issues.append('jpg / png dialogs are not an instant swap')
    facts.append('jpg -> png is an instant swap')
    t15 = texts.get('C01-15', '')
    if not t15.rstrip('!. ').endswith('గెంటేస్తా'):
        issues.append('C01-15 does not end with గెంటేస్తా: %r' % t15[-24:])
    facts.append('C01-15 ends "గెంటేస్తా"')
    wf = next((b for sc in asm['scenes'] for b in sc['stage'].get('broll') or [] if b['kind'] == 'workflow'), None)
    if not wf or (wf['end_f'] - wf['start_f']) / asm['fps'] < 6.5:
        issues.append('the workflow card is shorter than 6.5 s (it needs about 4.5 s after it is built)')
    else:
        facts.append('workflow card %.1f s (built after about 1.8 s: holds about %.1f s)' % ((wf['end_f'] - wf['start_f']) / asm['fps'], (wf['end_f'] - wf['start_f']) / asm['fps'] - 1.8 - 0.45))
    chat = next((b for sc in asm['scenes'] for b in sc['stage'].get('broll') or [] if b['kind'] == 'order_chat'), None)
    if not chat or (chat['end_f'] - chat['start_f']) / asm['fps'] < 3.0:
        issues.append('the order chat card is missing or shorter than 3 s')
    s08 = next(sc for sc in asm['scenes'] if sc['id'] == 'S08D')
    targets = [t['target'] for t in s08['stage'].get('taps') or []]
    if 'save' in targets or 'saveas' in targets or 'lock2' not in targets:
        issues.append('S08D still opens the save-as popup or misses the header-lock tap: %s' % targets)
    facts.append('S08D shows the Layers panel and the header lock (taps %s)' % targets)
    fin = asm.get('finale')
    kinds = sorted(b['kind'] for b in (fin or {}).get('badges') or [])
    if not fin or kinds != ['comment', 'link', 'next'] or len(fin.get('pops') or []) != 6:
        issues.append('the end screen needs six sheet pops and the three badges (got %s)' % kinds)
    else:
        facts.append('end screen %.1f s, 6 pops, badges %s' % ((fin['end_f'] - fin['start_f']) / asm['fps'], kinds))
    zb = next((sc['stage'].get('zip_burst') for sc in asm['scenes'] if sc['stage'].get('zip_burst')), None)
    dw = next((sc['stage'].get('date_warn') for sc in asm['scenes'] if sc['stage'].get('date_warn')), None)
    if not zb or not (zb['start_f'] < zb['lock_f'] < zb['open_f'] < zb['end_f']) or not dw or not (dw['start_f'] <= dw['warn_f'] < dw['ok_f'] < dw['end_f']):
        issues.append('zip_burst / date_warn timings missing or out of order: %s %s' % (zb, dw))
    else:
        facts.append('zip_burst %.2f/%.2f/%.2f s, date_warn %.2f/%.2f s' % (zb['start_f'] / asm['fps'], zb['lock_f'] / asm['fps'], zb['open_f'] / asm['fps'], dw['warn_f'] / asm['fps'], dw['ok_f'] / asm['fps']))
    gate('V2_POLISH', not issues, '%s | %s' % ('; '.join(facts), issues or 'no problems'))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--assembly', required=True); ap.add_argument('--manifest', required=True)
    ap.add_argument('--timeline', default='scripts/christian-timeline.json')
    ap.add_argument('--final'); ap.add_argument('--stills'); ap.add_argument('--sheet'); ap.add_argument('--inspection')
    a = ap.parse_args()
    os.chdir(ROOT)
    asm = json.loads(read(a.assembly)); timeline = json.loads(read(a.timeline)); manifest = json.loads(read(a.manifest))
    for name, fn in (('NO_CHARACTER_BOXES', lambda: g1()), ('BG_OPACITY_CAP', lambda: g2(a.assembly)), ('NO_SKETCHWARE_LEAK', lambda: g3(asm, timeline)),
                     ('NO_TRUNCATED_TINYCHARTS', lambda: g4(asm)), ('NO_DEBUG_HUD', lambda: g5(asm)), ('AUDIO_GATES', lambda: g6(asm, timeline, manifest, a.final, a.timeline, a.manifest)),
                     ('VISUAL_STILLS_CHECK', lambda: g7(a.stills, a.sheet, a.inspection)), ('NO_EMPTY_FOREGROUND', lambda: g8(asm)), ('V2_POLISH', lambda: g9(asm, manifest))):
        try:
            fn()
        except Exception as e:   # fail closed
            gate(name, False, 'gate crashed: %r' % e)
    w = max(len(n) for n, _, _ in RESULTS)
    for n, ok, d in RESULTS:
        print('%s  %-*s  %s' % ('PASS' if ok else 'FAIL', w, n, d))
    bad = [n for n, ok, _ in RESULTS if not ok]
    print('\nALL %d GATES PASS' % len(RESULTS) if not bad else '\nFAILED: %s  ->  DO NOT DELIVER' % ', '.join(bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
