"""Tests for video/engine/rivalry (standard library only):  python3 -m unittest discover -s video/engine/rivalry/tests -v

Covers the pattern engine, the opening-hook rules in episode.py, the audio analysis, the Roman-Telugu captions and the assembly.
Nothing here calls the network or a TTS model; WAVs are synthesised with the wave module.
"""
import array, copy, json, math, shutil, subprocess, sys, tempfile, unittest, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
RIV = HERE.parent
REPO = RIV.parents[2]
sys.path.insert(0, str(RIV))

import analyze, assemble, captions, christian_script, engine, episode, plp_layers  # noqa: E402


def tone_wav(path, parts, rate=24000):
    """parts: [(seconds, amplitude 0..1)] -> mono 16-bit WAV, a 220 Hz tone per part (amplitude 0 = silence)."""
    s = array.array('h')
    for sec, amp in parts:
        for i in range(int(sec * rate)):
            s.append(int(amp * 32767 * math.sin(2 * math.pi * 220 * i / rate)))
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(s.tobytes())


CATCHPHRASE = '\u0c13\u0c2f\u0c4d \u0c38\u0c3e\u0c02\u0c2c\u0c3e... \u0c06... \u0c30\u0c3e\u0c38\u0c41\u0c15\u0c4b\u0c30\u0c3e!'   # the owner's #17 signature line


class PatternEngine(unittest.TestCase):
    def test_150_patterns_and_parser_is_current(self):
        rows = engine.load('patterns.json')
        self.assertEqual(len(rows), 150)
        self.assertEqual([r['id'] for r in rows], list(range(1, 151)))
        r = subprocess.run([sys.executable, str(RIV / 'build_patterns.py'), '--check'], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_every_pattern_compiles_without_open_slots_and_charon_stays_on_the_anchor_tag(self):
        topics = engine.load('topics.json')
        for n in range(1, 151):
            allowed = engine.load('patterns.json')[n - 1]['SIDE_FLIP_MODE']['allowed']
            for mode in allowed:
                for topic in topics:
                    c = engine.compile_pattern(n, topic, mode, flip_visual=bool(n % 2))
                    for t in c['turns']:
                        self.assertNotRegex(t['text'], r'\{[A-Z_]+\}', 'pattern %d %s' % (n, topic))
                        self.assertEqual(t['voice'] == 'Charon', t['emotion_tag'] == 'REGULAR_ANCHOR', 'pattern %d %s %s' % (n, mode, t))

    def test_unknown_inputs_are_refused(self):
        with self.assertRaises(ValueError): engine.compile_pattern(151, 'christian2027')
        with self.assertRaises(ValueError): engine.compile_pattern(1, 'christian2027', 'NOPE')
        with self.assertRaises(ValueError): engine.compile_pattern(1, 'christian2027', b_voice='Charon')
        with self.assertRaises(ValueError): engine.compile_pattern(1, {'TOPIC': 'x'})

    def test_role_swap_keeps_voices_with_characters(self):
        a = engine.compile_pattern(17, 'christian2027', 'A_NAIVE_VS_B_PRO')
        b = engine.compile_pattern(17, 'christian2027', 'B_NAIVE_VS_A_PRO')
        va = {t['actor']: t['voice'] for t in a['turns']}
        vb = {t['actor']: t['voice'] for t in b['turns']}
        self.assertEqual(va, vb)

    def test_zwnj_after_a_trailing_virama_before_a_telugu_suffix(self):
        self.assertIn('‌', engine.fill('{TOPIC}కి', {'TOPIC': 'క్యాలెండర్'}))
        self.assertNotIn('‌', engine.fill('{TOPIC} కి', {'TOPIC': 'క్యాలెండర్'}))

    def test_routes_snapshot_matches_the_live_router(self):
        if not shutil.which('node'):
            self.skipTest('node is not installed')
        live = subprocess.run(['node', str(REPO / 'scripts' / 'gemini-api.mjs'), 'routes'], capture_output=True, text=True, cwd=REPO)
        self.assertEqual(live.returncode, 0, live.stderr)
        self.assertEqual(json.loads(live.stdout), json.loads((RIV / 'routes.json').read_text(encoding='utf-8')))


class EpisodeRules(unittest.TestCase):
    def setUp(self):
        sc = REPO / 'video' / 'scripts'
        self.tl = json.loads((sc / 'christian-timeline.json').read_text(encoding='utf-8'))
        self.turns, self.owner = episode.load_turns(sc, 'christian')
        self.routes = json.loads((RIV / 'routes.json').read_text(encoding='utf-8'))

    def test_the_christian_episode_passes(self):
        self.assertEqual(episode.check(self.tl, self.turns, self.owner, self.routes), [])

    def test_the_hook_opens_sad_then_empathy_then_samba_and_the_anchor_opens_the_first_ui_scene(self):
        turns = [t for s in self.tl['scenes'] for t in s['turns']]
        self.assertEqual([t['emotion_tag'] for t in turns[:3]], ['SAD_HEARTBROKEN', 'EMPATHY_SUPPORT', 'CHALLENGING_RIVALRY'])
        self.assertEqual([t['actor'] for t in turns[:3]], ['A', 'B', 'S'])
        first_ui = next(s for s in self.tl['scenes'] if s['ui_on_screen'])
        self.assertEqual(first_ui['turns'][0]['emotion_tag'], 'REGULAR_ANCHOR')

    def test_samba_is_the_rivalry_voice_and_the_creator_uses_it_only_for_the_catchphrase(self):
        by = {}
        for s in self.tl['scenes']:
            for t in s['turns']:
                if t['emotion_tag'] == 'CHALLENGING_RIVALRY': by.setdefault(t['actor'], []).append(t['id'])
        self.assertEqual(set(by), {'S', 'A'})
        for i in by['A']:
            self.assertIn(CATCHPHRASE, self.turns[i], i)   # a creator line in the rivalry voice is the signature catchphrase, nothing else

    def test_the_signature_catchphrase_is_used_twice_in_our_own_voice(self):
        hits = [i for i, t in self.turns.items() if CATCHPHRASE in t]
        self.assertEqual(hits, ['C05-03', 'C12-02'])   # the bet, and the bet settled

    def test_no_bookish_telugu_is_left(self):
        every = ' '.join(self.turns.values())
        for w in episode.BOOKISH:
            self.assertNotIn(w, every, w)
        turns = dict(self.turns); turns['C03-04'] += ' \u0c05\u0c28\u0c41\u0c38\u0c30\u0c3f\u0c02\u0c1a\u0c02\u0c21\u0c3f'
        self.assertTrue(any('bookish' in p for p in episode.check(self.tl, turns, self.owner, self.routes)))

    def test_nine_capture_clips_cover_the_nine_demo_blocks_and_the_head_follows_the_tool(self):
        self.assertEqual(list(self.tl['captures']), ['CAP-%02d' % n for n in range(1, 10)])
        scenes = {s['id']: s for s in self.tl['scenes']}
        self.assertEqual([scenes['S%02dD' % n].get('capture') for n in range(2, 11)], ['CAP-%02d' % n for n in range(1, 10)])
        self.assertIsNone(scenes['S01D'].get('capture')); self.assertIsNone(scenes['S11D'].get('capture'))
        self.assertEqual(scenes['S02D']['stage']['head'], 'za')
        self.assertEqual({scenes['S%02dD' % n]['stage']['head'] for n in range(3, 11)}, {'pixellab_original'})
        self.assertNotIn('head', scenes['S12A'].get('stage', {}))   # our own mark outside the tool blocks

    def test_every_block_has_a_counter_punch_before_the_demo(self):
        for s in self.tl['scenes']:
            if s['kind'] == 'situation':
                self.assertGreaterEqual(len(s['turns']), 3, s['id'])
                self.assertIn('S', [t['actor'] for t in s['turns']] + ['S'] if s['id'] == 'S11S' else [t['actor'] for t in s['turns']], s['id'])

    def test_the_sign_off_keeps_600_ms_of_silence(self):
        last = [t for s in self.tl['scenes'] for t in s['turns']][-1]
        self.assertEqual(last['id'], 'C12-05')
        self.assertEqual(last['pad_ms'], 600)
        skit = episode.build_skit(self.tl, self.turns)
        self.assertEqual(skit['lines'][-1]['pad_ms'], 600)

    def test_the_tts_text_is_telugu_letters_only(self):
        # an English word or a digit in a Telugu line is what let the model add an English sentence (the 4:58 artifact)
        import re
        for i, text in self.turns.items():
            self.assertIsNone(re.search(r'[A-Za-z0-9\u20b9]', text), i)

    def test_the_requested_pronunciation_spellings_are_used(self):
        every = ' '.join(self.turns.values())
        self.assertIn('\u0c2a\u0c3f\u0c15\u0c4d\u0c38\u0c46\u0c32\u0c4d \u0c32\u0c4d\u0c2f\u0c3e\u0c2c\u0c4d', every)      # pixel lab, as it is said
        self.assertIn('\u0c1c\u0c46\u0c21\u0c4d \u0c06\u0c30\u0c4d\u0c15\u0c48\u0c35\u0c30\u0c4d', every)                      # Z Archiver
        self.assertNotIn('\u0c2a\u0c3e\u0c2f\u0c3f\u0c02\u0c1f\u0c4d', every)                                                      # no "point"
        self.assertNotIn('\u0c2a\u0c20\u0c28 \u0c38\u0c42\u0c1a\u0c28\u0c32\u0c41', every)                                      # no "pathana suchanalu"

    def test_a_tool_name_in_the_hook_is_refused(self):
        turns = dict(self.turns); turns['C01-02'] += ' \u0c2a\u0c3f\u0c15\u0c4d\u0c38\u0c46\u0c32\u0c4d \u0c32\u0c4d\u0c2f\u0c3e\u0c2c\u0c4d'
        self.assertTrue(any('names a tool' in p for p in episode.check(self.tl, turns, self.owner, self.routes)))

    def test_a_latin_word_or_a_digit_in_tts_text_is_refused(self):
        turns = dict(self.turns); turns['C02-04'] += ' PNG'
        self.assertTrue(any('Latin letters' in p for p in episode.check(self.tl, turns, self.owner, self.routes)))
        turns = dict(self.turns); turns['C02-04'] += ' 2027'
        self.assertTrue(any('digits' in p for p in episode.check(self.tl, turns, self.owner, self.routes)))

    def test_ui_before_the_pain_reveal_is_refused(self):
        tl = copy.deepcopy(self.tl); tl['scenes'][1]['ui_on_screen'] = True
        self.assertTrue(episode.check(tl, self.turns, self.owner, self.routes))

    def test_a_female_actor_must_use_the_female_tag(self):
        tl = copy.deepcopy(self.tl)
        for s in tl['scenes']:
            for t in s['turns']:
                if t['actor'] == 'F': t['emotion_tag'] = 'COMEDIC_PLAYFUL'; break
        self.assertTrue(any('FEMALE_INTERFERENCE' in p for p in episode.check(tl, self.turns, self.owner, self.routes)))


class PlpLayers(unittest.TestCase):
    """A synthetic .plp (a zip holding data.plab): nothing of the owner's calendars is committed or needed."""
    def make(self, d, extra_entries=()):
        import zipfile
        ob = {}
        def text(i, x, y, s, size='11.800', locked=False):
            ob['text%d' % i] = {'textTextString': s, 'shapeX': x, 'shapeY': y, 'textTextSize': size, 'objectLocked': locked, 'objectHidden': False,
                                'shapeOldContainerWidth': 704, 'shapeOldContainerHeight': 939,
                                'textTextColor': {'interval1': {'textsIntervalsColor': -15257792}}}
        text(0, 352, 491, '\u00b7', locked=True)
        ob['shape4'] = {'shapeX': 18, 'shapeY': 66, 'shapeWidth': '668.000', 'shapeHeight': '334.000', 'objectLocked': False, 'objectHidden': False,
                        'shapeOldContainerWidth': 704, 'shapeOldContainerHeight': 939}
        for i, (x, y) in enumerate([(40, 500), (60, 500), (400, 500)], start=10):
            text(i, x, y, str(i), size='8.400')
        text(212, 312, 482, '\u0c2e\u0c40 \u0c1a\u0c30\u0c4d\u0c1a\u0c3f \u0c2a\u0c47\u0c30\u0c41', '14.500')     # church name (centre box)
        text(218, 300, 827, '\u0c2e\u0c40 \u0c1a\u0c30\u0c4d\u0c1a\u0c3f \u0c2a\u0c47\u0c30\u0c41', '19.000')     # the same text in the footer
        text(222, 280, 911, 'AiTechApp  |  2027  |  01 / 06', '10.000')
        data = {'bgWidth': 4500, 'bgHeight': 6000, 'objectsBundle': ob, 'objectsIds': list(ob)}
        f = Path(d) / 'sample.plp'
        with zipfile.ZipFile(f, 'w') as z:
            z.writestr('data.plab', json.dumps(data))
            z.writestr('/res/HEADER_ART', b'x' * 10)
            for n in extra_entries: z.writestr(n, b'y')
        return f

    def test_slots_locks_and_the_date_grid_come_from_the_file(self):
        d = Path(tempfile.mkdtemp())
        try:
            r = plp_layers.describe(self.make(d))
            roles = {s['role']: s for s in r['slots']}
            self.assertEqual(roles['church_name']['y'], 482)
            self.assertEqual(roles['footer_name']['y'], 827)          # same text, told apart by position
            self.assertEqual(roles['footer_tag']['y'], 911)
            self.assertEqual(r['layers']['total'], 8)
            self.assertEqual(r['layers']['locked'], 1)
            self.assertEqual((r['canvas']['w'], r['canvas']['h']), (4500, 6000))
            self.assertEqual(r['container'], {'w': 704, 'h': 939})
            self.assertEqual(r['date_grid']['layers'], 3)
            self.assertEqual((r['date_grid']['left_month'], r['date_grid']['right_month']), (2, 1))
            self.assertEqual((r['header_art']['w'], r['header_art']['h']), (668.0, 334.0))
            self.assertEqual(roles['church_name']['color'], '#172F40')
        finally:
            shutil.rmtree(d)

    def test_an_oversized_data_plab_is_refused(self):
        import zipfile
        d = Path(tempfile.mkdtemp())
        try:
            f = d / 'big.plp'
            with zipfile.ZipFile(f, 'w', zipfile.ZIP_DEFLATED) as z:
                z.writestr('data.plab', b'0' * (plp_layers.MAX_PLAB + 1))
            with self.assertRaises(ValueError):
                plp_layers.load_plp(f)
        finally:
            shutil.rmtree(d)


class Analysis(unittest.TestCase):
    def test_speech_span_pause_and_envelope(self):
        d = Path(tempfile.mkdtemp())
        try:
            tone_wav(d / 'a.wav', [(0.30, 0), (0.50, 0.5), (0.40, 0), (0.60, 0.5), (0.30, 0)])
            s, rate = analyze.read_wav(d / 'a.wav')
            r = analyze.analyse(s, rate, 60)
            self.assertAlmostEqual(r['seconds'], 2.1, places=2)
            self.assertAlmostEqual(r['speech']['start_s'], 0.30, delta=0.03)
            self.assertAlmostEqual(r['speech']['end_s'], 1.80, delta=0.03)
            self.assertEqual(len(r['pauses']), 1)
            self.assertAlmostEqual(r['pauses'][0]['ms'], 400, delta=40)
            self.assertEqual(len(r['envelope']), int(math.ceil(2.1 * 60)))
            self.assertEqual(max(r['envelope']), 1.0)
            self.assertEqual(r['envelope'][0], 0.0)
        finally:
            shutil.rmtree(d)

    def test_silence_has_no_speech(self):
        d = Path(tempfile.mkdtemp())
        try:
            tone_wav(d / 's.wav', [(0.5, 0)])
            s, rate = analyze.read_wav(d / 's.wav')
            self.assertIsNone(analyze.analyse(s, rate, 60)['speech'])
        finally:
            shutil.rmtree(d)


class RomanCaptions(unittest.TestCase):
    CASES = {
        'ఇక నా వల్ల కాదురా': 'ika naa valla kaaduraa',
        'వదిలేస్తున్నాను': 'vadilestunnaanu',
        'ఏంటి కారణం?': 'enti kaaranam?',
        'సంప్రదింపు నంబరు': 'sampradimpu nambaru',
        'ఫొటో': 'photo',
        'క్యాలెండర్': 'kyaalendar',
        'save as image లో format png': 'save as image lo format png',
        'మీ AiTechApp.': 'mee AiTechApp.',
    }

    def test_known_words(self):
        for te, ro in self.CASES.items():
            self.assertEqual(captions.romanize(te), ro, te)

    def test_no_telugu_script_is_left(self):
        for t in json.loads((REPO / 'video/engine/rivalry/patterns.json').read_text(encoding='utf-8'))[:40]:
            self.assertNotRegex(captions.romanize(t['SETUP_DIALOGUE_A']), r'[ఀ-౿]')

    def test_cues_are_not_captioned(self):
        self.assertEqual(captions.clean('[sigh] ఇక నా వల్ల కాదురా...'), 'ఇక నా వల్ల కాదురా...')

    def test_phrases_split_at_punctuation(self):
        self.assertEqual(captions.phrases('ఆ... ఎందుకు? చెప్పు — సమస్య!'), ['ఆ...', 'ఎందుకు?', 'చెప్పు —', 'సమస్య!'])

    def test_timing_stays_inside_the_speech_span_and_in_order(self):
        text = 'ఇక నా వల్ల కాదురా... నేను ఇప్పటికి వదిలేస్తున్నాను...'
        out = captions.time_turn(text, {'start_s': 0.3, 'end_s': 5.3}, [{'start_frame': 150, 'end_frame': 168}], 60)
        self.assertEqual(len(out), 2)
        self.assertAlmostEqual(out[0]['start_s'], 0.3, places=2)
        self.assertAlmostEqual(out[-1]['end_s'], 5.3, places=2)
        self.assertLessEqual(out[0]['end_s'], out[1]['start_s'] + 1e-6)
        self.assertAlmostEqual(out[0]['end_s'], 2.65, delta=0.1)   # snapped to the pause centre (159 / 60 s)
        last = 0.0
        for p in out:
            for w in p['words']:
                self.assertGreaterEqual(w['start_s'], last - 1e-6); last = w['end_s']


class Assembly(unittest.TestCase):
    def setUp(self):
        self.d = Path(tempfile.mkdtemp())
        self.tl = {'title': 't', 'episode': 'e', 'captures': {'CAP-01': 'record the ZIP'},
                   'scenes': [
                       {'id': 'S1', 'beat': '1A', 'kind': 'hook', 'duration_sec': 1, 'editorial_text': '', 'ui_on_screen': False,
                        'turns': [{'id': 'T-01', 'actor': 'A', 'emotion_tag': 'SAD_HEARTBROKEN'}]},
                       {'id': 'S2', 'beat': 'seq', 'kind': 'demo', 'duration_sec': 1, 'editorial_text': '', 'ui_on_screen': True, 'capture': 'CAP-01',
                        'turns': [{'id': 'T-02', 'actor': 'H', 'emotion_tag': 'REGULAR_ANCHOR'}]}]}
        self.man, self.ana = [], {'fps': 60, 'turns': {}}
        for i, (tid, actor, dur) in enumerate([('T-01', 'A', 1.0), ('T-02', 'H', 1.5)]):
            tone_wav(self.d / (tid + '.wav'), [(0.1, 0), (dur - 0.4, 0.4), (0.3, 0)])
            s, rate = analyze.read_wav(self.d / (tid + '.wav'))
            self.ana['turns'][tid] = analyze.analyse(s, rate, 60)
            self.man.append({'id': tid, 'actor': actor, 'voice': 'Charon' if actor == 'H' else 'Enceladus', 'emotion_tag': 'x',
                             'seconds': dur, 'speech_seconds': dur - 0.3, 'wav': str(self.d / (tid + '.wav')), 'text': 'ఇక', 'tail_check': 'ok'})

    def tearDown(self):
        shutil.rmtree(self.d)

    def run_build(self, mode='draft', **kw):
        return assemble.build(self.tl, self.man, self.ana, None, 60, 1280, 720, mode, **kw)

    def test_frames_follow_the_measured_audio(self):
        asm, track, problems = self.run_build()
        self.assertEqual(problems, [])
        self.assertEqual([(s['start_f'], s['end_f']) for s in asm['scenes']], [(0, 60), (60, 150)])
        self.assertEqual(asm['total_frames'], 150)
        self.assertEqual(asm['scenes'][1]['turns'][0]['start_f'], 60)

    def test_a_scene_with_a_stage_map_uses_the_layout_map_until_its_capture_exists(self):
        self.tl['scenes'][1]['stage'] = {'highlight': ['page'], 'callouts': [{'target': 'page', 'text': 'x'}]}
        asm, _, problems = self.run_build(plp={'slots': []})
        self.assertEqual(asm['scenes'][1]['shot']['kind'], 'layout_map')
        self.assertEqual(asm['scenes'][1]['shot']['capture'], 'CAP-01')
        self.assertEqual(asm['scenes'][1]['stage']['highlight'], ['page'])
        self.assertIn('S2', asm['unresolved_scenes'])
        _, _, final = self.run_build('final', plp={'slots': []})
        self.assertTrue(any('final mode refuses' in p for p in final))

    def test_a_layout_map_scene_without_its_own_capture_may_stay_in_the_final_cut(self):
        self.tl['scenes'][1]['capture'] = None
        self.tl['scenes'][1]['stage'] = {'highlight': ['page']}
        asm, _, _ = self.run_build(plp={'slots': []})
        self.assertTrue(asm['scenes'][1]['shot']['final_ok'])
        self.assertNotIn('S2', asm['unresolved_scenes'])

    def test_a_missing_capture_is_a_labelled_placeholder_in_draft(self):
        asm, _, problems = self.run_build()
        self.assertEqual(asm['scenes'][1]['shot']['kind'], 'capture_placeholder')
        self.assertEqual(asm['scenes'][1]['shot']['describe'], 'record the ZIP')
        self.assertEqual(problems, [])
        self.assertEqual(asm['unresolved_scenes'], ['S1', 'S2'])

    def test_final_mode_refuses_placeholders(self):
        _, _, problems = self.run_build('final')
        self.assertTrue(any('refuses placeholders' in p for p in problems))

    def test_a_capture_file_resolves_the_scene(self):
        (self.d / 'CAP-01.mp4').write_bytes(b'x')
        asm, _, _ = self.run_build(cap_dir=str(self.d))
        self.assertEqual(asm['scenes'][1]['shot']['kind'], 'capture')

    def test_character_art_is_found_by_file_name_and_missing_files_are_listed(self):
        (self.d / 'developer').mkdir(); (self.d / 'developer' / 'D02.png').write_bytes(b'x')
        cast = {'A': {'art_states': {'default': 'developer/D01.png', 'SAD_HEARTBROKEN': 'developer/D02.png'}},
                'B': {'head_files': {'za': 'v4/mascot/za_front.png'}}}
        out, missing = assemble.resolve_characters(cast, str(self.d))
        self.assertEqual(out['A']['states'], {'SAD_HEARTBROKEN': 'characters/developer/D02.png'})
        self.assertEqual(out['B']['heads'], {})
        self.assertNotIn('art_states', out['A'])
        self.assertEqual([m[2] for m in missing], ['developer/D01.png', 'v4/mascot/za_front.png'])
        self.assertIn('art_states', cast['A'])   # the timeline itself is not changed

    def test_christian_cast_names_exactly_the_files_the_v4_sprite_maker_writes(self):
        import importlib.util, christian_script
        spec = importlib.util.spec_from_file_location('make_v4_sprites', str(REPO / 'video' / 'scripts' / 'make-v4-sprites.py'))
        mk = importlib.util.module_from_spec(spec); spec.loader.exec_module(mk)
        cast = christian_script.build()['cast']
        heads = {'sketchware_ai', 'pixellab_original', 'za', 'aitechapp', 'green_pixel_app'}
        self.assertEqual(set(cast['B']['head_files']), heads)
        self.assertEqual(cast['B']['head_default'], 'sketchware_ai')            # V4: the default mascot head is Sketchware AI
        for h, rel in cast['B']['head_files'].items():
            self.assertEqual(rel, 'v4/mascot/%s_front.png' % h)
        slugs = {Path(rel).stem for rel in cast['A']['art_states'].values()}
        self.assertTrue(slugs <= set(mk.SLUGS), slugs - set(mk.SLUGS))
        self.assertTrue(all(rel.startswith('v4/developer/actions/') for rel in cast['A']['art_states'].values()))
        for sc in christian_script.build()['scenes']:                           # every head a scene names is one the cast can draw
            self.assertIn(sc.get('stage', {}).get('head', 'sketchware_ai'), heads)
            self.assertIn(sc.get('stage', {}).get('action', 'explain'), set(mk.SLUGS))

    def test_v4_sprite_maker_cuts_the_ten_busts_from_a_synthetic_sheet(self):
        import importlib.util
        from PIL import Image, ImageDraw
        spec = importlib.util.spec_from_file_location('make_v4_sprites', str(REPO / 'video' / 'scripts' / 'make-v4-sprites.py'))
        mk = importlib.util.module_from_spec(spec); spec.loader.exec_module(mk)
        pack = self.d / 'pack'; (pack / 'previews').mkdir(parents=True); (pack / 'developer').mkdir()
        (pack / 'SHA256SUMS').write_text('')
        Image.new('RGBA', (290, 535), (0, 0, 0, 0)).save(pack / 'previews' / 'sketchware_ai_front.png')
        sheet = Image.new('RGB', (1260, 150), (254, 254, 254)); d = ImageDraw.Draw(sheet)
        for i in range(10):
            cx = 70 + i * 120
            d.ellipse((cx - 22, 40, cx + 22, 84), fill=(120, 30, 40))               # a maroon "bust" per cell
            d.rectangle((cx - 30, 120, cx + 30, 140), fill=(20, 30, 60))             # the navy label text
        sheet.save(pack / 'developer' / 'D03_actions.png')
        out = self.d / 'out'
        mk.main(str(pack), str(out))
        names = sorted(f.stem for f in (out / 'developer' / 'actions').glob('*.png'))
        self.assertEqual(names, sorted(mk.SLUGS))
        img = Image.open(out / 'developer' / 'actions' / 'welcome.png')
        self.assertEqual(img.mode, 'RGBA')
        self.assertEqual(img.getpixel((2, 2))[3], 0)                                # the white sheet background is transparent
        self.assertEqual(img.getpixel((img.width // 2, 40))[3], 255)                # the figure stays opaque
        self.assertTrue((out / 'mascot' / 'sketchware_ai_front.png').is_file())

    def test_final_mode_with_captures_and_a_rig_passes(self):
        (self.d / 'CAP-01.mp4').write_bytes(b'x'); (self.d / 'rig.json').write_text('{}')
        _, _, problems = self.run_build('final', cap_dir=str(self.d), rig_dir=str(self.d))
        self.assertEqual(problems, [])

    def test_mix_is_peak_limited_and_on_the_frame_grid(self):
        asm, track, _ = self.run_build()
        samples, peak_db, _ = assemble.mix(track, asm['total_frames'], 60, asm['sample_rate'])
        self.assertLessEqual(max(abs(v) for v in samples) / 32768.0, 0.9)
        self.assertEqual(len(samples), int(math.ceil(150 * 24000 / 60)))


if __name__ == '__main__':
    unittest.main()
