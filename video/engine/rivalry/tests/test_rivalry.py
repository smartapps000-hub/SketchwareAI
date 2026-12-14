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

import analyze, assemble, captions, engine, episode  # noqa: E402


def tone_wav(path, parts, rate=24000):
    """parts: [(seconds, amplitude 0..1)] -> mono 16-bit WAV, a 220 Hz tone per part (amplitude 0 = silence)."""
    s = array.array('h')
    for sec, amp in parts:
        for i in range(int(sec * rate)):
            s.append(int(amp * 32767 * math.sin(2 * math.pi * 220 * i / rate)))
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(s.tobytes())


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

    def test_the_hook_opens_sad_then_empathy_and_the_anchor_opens_the_first_ui_scene(self):
        tags = [t['emotion_tag'] for s in self.tl['scenes'] for t in s['turns']][:4]
        self.assertEqual(tags, ['SAD_HEARTBROKEN', 'EMPATHY_SUPPORT', 'SAD_HEARTBROKEN', 'REGULAR_ANCHOR'])

    def test_a_tool_name_in_the_hook_is_refused(self):
        turns = dict(self.turns); turns['C01-02'] += ' PixelLab'
        self.assertTrue(any('names a tool' in p for p in episode.check(self.tl, turns, self.owner, self.routes)))

    def test_ui_before_the_pain_reveal_is_refused(self):
        tl = copy.deepcopy(self.tl); tl['scenes'][1]['ui_on_screen'] = True
        self.assertTrue(episode.check(tl, self.turns, self.owner, self.routes))

    def test_a_female_actor_must_use_the_female_tag(self):
        tl = copy.deepcopy(self.tl)
        for s in tl['scenes']:
            for t in s['turns']:
                if t['actor'] == 'F': t['emotion_tag'] = 'COMEDIC_PLAYFUL'; break
        self.assertTrue(any('FEMALE_INTERFERENCE' in p for p in episode.check(tl, self.turns, self.owner, self.routes)))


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
