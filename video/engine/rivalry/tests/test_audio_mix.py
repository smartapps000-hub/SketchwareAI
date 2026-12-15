"""Tests for engine/rivalry/audio_mix.py (needs numpy and ffmpeg; skipped without them). Tracks here are synthetic tones written with the wave
module: the tests never depend on the downloaded BGM files."""
import array, json, math, shutil, subprocess, sys, tempfile, unittest, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
RIV = HERE.parent
sys.path.insert(0, str(RIV))
try:
    import numpy as np
    import audio_mix
except ImportError:                                   # pragma: no cover
    np = None

NEEDS = unittest.skipIf(np is None or not shutil.which('ffmpeg'), 'numpy and ffmpeg are required')


def tone(path, secs, hz=220, amp=0.5, rate=48000, stereo=False):
    n = int(secs * rate)
    s = array.array('h')
    for i in range(n):
        v = int(amp * 32767 * math.sin(2 * math.pi * hz * i / rate))
        s.append(v)
        if stereo:
            s.append(v)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2 if stereo else 1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(s.tobytes())


@NEEDS
class Profile(unittest.TestCase):
    def setUp(self):
        self.p = audio_mix.load_profile()

    def test_the_owners_numbers(self):
        self.assertEqual(self.p['pre_rise_ms'], 1000)                                      # the music rises one second before the scene
        self.assertEqual((self.p['speech']['tutorial'], self.p['speech']['emotional']), (0.02, 0.03))   # ducked to 2 % / 3 % under speech
        self.assertGreater(self.p['gap'], self.p['speech']['emotional'])
        self.assertGreater(self.p['peak'], self.p['gap'])                                  # the swell in the punch gap is the strongest level

    def test_golden_table_matches_the_typescript_mirror(self):
        g = json.loads((HERE / 'audio-profile-golden.json').read_text(encoding='utf-8'))
        spans = [tuple(x) for x in g['spans']]
        for r in g['rows']:
            w, k = audio_mix.speech_weight(spans, r['t'], self.p['attack_ms'] / 1000.0, self.p['release_ms'] / 1000.0)
            self.assertAlmostEqual(w, r['w'], places=8, msg=str(r))
            self.assertEqual(k, r['kind'])
            self.assertAlmostEqual(audio_mix.level_for(self.p, w, k, r['punch']), r['level'], places=8, msg=str(r))

    def test_speech_level_is_two_percent_for_the_anchor_and_three_for_the_rest(self):
        self.assertEqual(audio_mix.kind_of('REGULAR_ANCHOR'), 'tutorial')
        self.assertEqual(audio_mix.kind_of('SAD_HEARTBROKEN'), 'emotional')
        self.assertAlmostEqual(audio_mix.level_for(self.p, 1.0, 'tutorial', False), 0.02)
        self.assertAlmostEqual(audio_mix.level_for(self.p, 1.0, 'emotional', True), 0.03)   # speech wins inside a punch window too
        self.assertAlmostEqual(audio_mix.level_for(self.p, 0.0, None, True), self.p['peak'])


@NEEDS
class Placement(unittest.TestCase):
    def asm(self, gap_s, r2='hasya'):
        fps = 60
        def turn(tid, a, b, tag='SAD_HEARTBROKEN'):
            return {'id': tid, 'actor': 'A', 'emotion_tag': tag, 'speech_start_f': int(a * fps), 'speech_end_f': int(b * fps) - 1, 'start_f': int(a * fps), 'end_f': int(b * fps)}
        t1, t2 = turn('T1', 1.0, 3.0), turn('T2', 3.0 + gap_s, 5.0 + gap_s, 'REGULAR_ANCHOR')
        return {'fps': fps, 'total_frames': int((6 + gap_s) * fps), 'scenes': [
            {'id': 'S1', 'start_f': 0, 'end_f': int((3.0 + gap_s) * fps) - 12, 'stage': {'rasa': 'karuna'}, 'turns': [t1]},
            {'id': 'S2', 'start_f': int((3.0 + gap_s) * fps) - 12, 'end_f': int((6 + gap_s) * fps), 'stage': {'rasa': r2}, 'turns': [t2]}]}

    def test_punch_window_only_at_a_rasa_change_with_a_punch_sized_gap(self):
        p = audio_mix.load_profile()
        asm = self.asm(0.52)
        w = audio_mix.punch_windows(asm, p, audio_mix.speech_spans(asm))
        self.assertEqual(len(w), 1)
        self.assertAlmostEqual(w[0][1] - w[0][0], 0.52, delta=0.05)
        same = self.asm(0.52, r2='karuna')
        self.assertEqual(audio_mix.punch_windows(same, p, audio_mix.speech_spans(same)), [])
        short = self.asm(0.1)
        self.assertEqual(audio_mix.punch_windows(short, p, audio_mix.speech_spans(short)), [])

    def test_a_long_hold_swells_in_its_last_second(self):
        p = audio_mix.load_profile()
        asm = self.asm(4.1)
        w = audio_mix.punch_windows(asm, p, audio_mix.speech_spans(asm))
        self.assertEqual(len(w), 1)
        self.assertAlmostEqual(w[0][1] - w[0][0], p['punch_gap_ms']['max'] / 1000.0, places=6)
        self.assertAlmostEqual(w[0][1], 3.0 + 4.1, delta=0.02)

    def test_a_sting_never_starts_a_bed_and_equal_rasas_merge(self):
        asm = {'fps': 60, 'scenes': [
            {'start_f': 0, 'end_f': 600, 'stage': {'rasa': 'karuna'}}, {'start_f': 600, 'end_f': 1200, 'stage': {'rasa': 'karuna'}},
            {'start_f': 1200, 'end_f': 1500, 'stage': {'rasa': 'bibhatsa'}}, {'start_f': 1500, 'end_f': 2400, 'stage': {'rasa': 'vira'}}]}
        bgm = {'tracks': {'karuna': {'kind': 'bed'}, 'bibhatsa': {'kind': 'sting'}, 'vira': {'kind': 'bed'}}}
        segs = audio_mix.bed_segments(asm, bgm)
        self.assertEqual([(s['rasa'], s['start_s'], s['end_s']) for s in segs], [('karuna', 0.0, 25.0), ('vira', 25.0, 40.0)])

    def test_render_a_synthetic_episode(self):
        d = Path(tempfile.mkdtemp())
        try:
            asm = self.asm(0.52)
            tone(d / 'voice.wav', 8.0, hz=300, amp=0.5, stereo=True)
            tone(d / 'karuna.wav', 12.0, hz=110, amp=0.4); tone(d / 'hasya.wav', 12.0, hz=165, amp=0.4)
            tone(d / 'tick.wav', 0.2, hz=880, amp=0.5)
            manifest = {'_bgm': {'tracks': {'karuna': {'file': 'karuna.wav', 'title': 'k', 'sha256': 'a' * 64, 'kind': 'bed'},
                                           'hasya': {'file': 'hasya.wav', 'title': 'h', 'sha256': 'b' * 64, 'kind': 'bed'},
                                           'vira': {'file': 'missing.wav', 'title': 'v', 'sha256': 'c' * 64, 'kind': 'bed'}}}}
            rep = audio_mix.render(asm, d / 'voice.wav', d / 'mix.wav', manifest, d, [{'cue_id': 'ui_tap', 'time_s': 2.0, 'asset': str(d / 'tick.wav'), 'duration_s': 0.1}])
            with wave.open(str(d / 'mix.wav')) as w:
                self.assertEqual((w.getframerate(), w.getnchannels()), (48000, 2))
            self.assertEqual([b['rasa'] for b in rep['beds']], ['karuna', 'hasya'])
            self.assertEqual(rep['sfx'][0]['cue'], 'ui_tap')
            self.assertLess(rep['bed_rms_db_in_speech'], rep['voice_rms_db_in_speech'] - 20)   # the bed sits at least 20 dB under the voice while someone speaks
            self.assertLessEqual(rep['limiter_scale'], 1.0)
            self.assertEqual(len(rep['punch_windows']), 1)
        finally:
            shutil.rmtree(d)

    def test_a_missing_track_file_is_reported_not_invented(self):
        d = Path(tempfile.mkdtemp())
        try:
            asm = self.asm(0.52)
            tone(d / 'voice.wav', 8.0, stereo=True)
            manifest = {'_bgm': {'tracks': {'karuna': {'file': 'nope.wav', 'title': 'k', 'sha256': 'a' * 64, 'kind': 'bed'},
                                           'hasya': {'file': 'nope2.wav', 'title': 'h', 'sha256': 'b' * 64, 'kind': 'bed'}}}}
            rep = audio_mix.render(asm, d / 'voice.wav', d / 'mix.wav', manifest, d, [])
            self.assertTrue(all('skipped' in b for b in rep['beds']))                          # nothing is synthesised to fill the gap
        finally:
            shutil.rmtree(d)


if __name__ == '__main__':
    unittest.main()
