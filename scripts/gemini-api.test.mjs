// node --test scripts/gemini-api.test.mjs  (no network, no keys needed)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUTES, EMOTION_TAGS, TAG_ALIASES, CHARON, routeLine, resolveTag, inferEmotion, applyCues,
  compareTranscript, teluguCore, padSilence, wavInfo, tailStats, modelOrder, extraWords, speechIslands, leakSuspect,
} from './gemini-api.mjs';

const line = (o) => ({ id: 'T', actor: 'A', text: 'x', ...o });

test('tag set is exactly the owner matrix and only the anchor owns Charon', () => {
  assert.deepEqual(EMOTION_TAGS, ['REGULAR_ANCHOR', 'SAD_HEARTBROKEN', 'EMPATHY_SUPPORT', 'CHALLENGING_RIVALRY', 'COMEDIC_PLAYFUL', 'FEMALE_INTERFERENCE']);
  for (const [tag, r] of Object.entries(ROUTES)) {
    const all = [...r.voices, ...Object.values(r.personas || {}).map((p) => p.voice)];
    assert.equal(all.includes(CHARON), tag === 'REGULAR_ANCHOR', tag);
  }
});

test('owner voices per tag', () => {
  assert.equal(routeLine(line({ emotion_tag: 'REGULAR_ANCHOR', actor: 'H' })).voice, 'Charon');
  assert.equal(routeLine(line({ emotion_tag: 'SAD_HEARTBROKEN' })).voice, 'Enceladus');
  assert.equal(routeLine(line({ emotion_tag: 'CHALLENGING_RIVALRY' })).voice, 'Fenrir');
  assert.equal(routeLine(line({ emotion_tag: 'COMEDIC_PLAYFUL' })).voice, 'Puck');
});

test('EMPATHY_SUPPORT: Achird for male, Callirrhoe for female (gender field or F actor)', () => {
  assert.equal(routeLine(line({ emotion_tag: 'EMPATHY_SUPPORT', actor: 'B' })).voice, 'Achird');
  assert.equal(routeLine(line({ emotion_tag: 'EMPATHY_SUPPORT', actor: 'B', gender: 'F' })).voice, 'Callirrhoe');
  assert.equal(routeLine(line({ emotion_tag: 'EMPATHY_SUPPORT', actor: 'F' })).voice, 'Callirrhoe');
  assert.equal(routeLine(line({ emotion_tag: 'EMPATHY_SUPPORT', actor: 'SHOP_F' })).voice, 'Callirrhoe');
  assert.equal(routeLine(line({ emotion_tag: 'EMPATHY_SUPPORT', actor: 'F', gender: 'M' })).voice, 'Achird');
});

test('FEMALE_INTERFERENCE personas: Kore strict, Aoede witty, Leda shop / curious', () => {
  const v = (o) => routeLine(line({ emotion_tag: 'FEMALE_INTERFERENCE', actor: 'F', ...o }));
  assert.equal(v({}).voice, 'Kore');
  assert.equal(v({ persona: 'strict' }).voice, 'Kore');
  assert.equal(v({ persona: 'WITTY' }).voice, 'Aoede');
  assert.equal(v({ persona: 'SHOP' }).voice, 'Leda');
  assert.equal(v({ persona: 'CURIOUS' }).voice, 'Leda');
  assert.match(v({ persona: 'WITTY' }).style_en, /witty/);
  assert.throws(() => v({ persona: 'BOSS' }), /Unknown persona/);
  assert.equal(routeLine(line({ emotion_tag: 'FEMALE_INTERFERENCE', actor: 'COHOST_F' })).voice, 'Aoede');
});

test('v1 tag names still work as aliases', () => {
  for (const [old, a] of Object.entries(TAG_ALIASES)) assert.ok(ROUTES[a.tag], old);
  assert.equal(routeLine(line({ emotion_tag: 'REGULAR_ORIGINAL', actor: 'H' })).voice, 'Charon');
  assert.equal(routeLine(line({ emotion_tag: 'EMOTIONAL_SAD' })).emotion_tag, 'SAD_HEARTBROKEN');
  assert.equal(routeLine(line({ emotion_tag: 'FEMALE_STRICT', actor: 'F' })).voice, 'Kore');
  assert.equal(routeLine(line({ emotion_tag: 'FEMALE_WITTY', actor: 'F' })).voice, 'Aoede');
  assert.equal(routeLine(line({ emotion_tag: 'FEMALE_YOUTHFUL', actor: 'F' })).voice, 'Leda');
  assert.equal(routeLine(line({ emotion_tag: 'FEMALE_EMOTIONAL', actor: 'B' })).voice, 'Callirrhoe');
  assert.equal(routeLine(line({ emotion_tag: 'CHALLENGING_ARGUING' })).alias_of, 'CHALLENGING_ARGUING');
  assert.deepEqual(resolveTag('comedic_playful'), { tag: 'COMEDIC_PLAYFUL', alias: null });
  assert.throws(() => resolveTag('NOPE'), /Unknown EMOTION_TAG/);
});

test('Charon can never be forced onto another tag', () => {
  assert.throws(() => routeLine(line({ emotion_tag: 'COMEDIC_PLAYFUL', voice: 'Charon' })), /locked/);
  assert.throws(() => routeLine(line({ emotion_tag: 'SAD_HEARTBROKEN' }), {}, { voiceLock: { A: 'Charon' } }), /locked/);
  // an anchor line is Charon whatever the cast or lock says
  assert.equal(routeLine(line({ emotion_tag: 'REGULAR_ANCHOR', voice: 'Puck' })).voice, 'Charon');
  assert.equal(routeLine(line({ emotion_tag: 'REGULAR_ANCHOR', actor: 'A' }), {}, { voiceLock: { A: 'Puck' } }).voice, 'Charon');
});

test('second actor on a tag gets the second voice; same actor keeps its voice', () => {
  const cast = {};
  assert.equal(routeLine(line({ actor: 'A', emotion_tag: 'COMEDIC_PLAYFUL' }), cast).voice, 'Puck');
  assert.equal(routeLine(line({ actor: 'B', emotion_tag: 'COMEDIC_PLAYFUL' }), cast).voice, 'Zephyr');
  assert.equal(routeLine(line({ actor: 'A', emotion_tag: 'COMEDIC_PLAYFUL' }), cast).voice, 'Puck');
  assert.equal(routeLine(line({ actor: 'A', emotion_tag: 'CHALLENGING_RIVALRY' }), cast).voice, 'Fenrir');
  assert.equal(routeLine(line({ actor: 'B', emotion_tag: 'CHALLENGING_RIVALRY' }), cast).voice, 'Algenib');
});

test('voice_lock pins an actor on every tag except the anchor', () => {
  const lock = { A: 'Puck' };
  const cast = {};
  for (const t of ['SAD_HEARTBROKEN', 'CHALLENGING_RIVALRY', 'COMEDIC_PLAYFUL']) {
    const r = routeLine(line({ actor: 'A', emotion_tag: t }), cast, { voiceLock: lock });
    assert.equal(r.voice, 'Puck'); assert.equal(r.voice_locked, true);
  }
  assert.equal(routeLine(line({ actor: 'B', emotion_tag: 'SAD_HEARTBROKEN' }), cast, { voiceLock: lock }).voice, 'Enceladus');
});

test('emotion inference falls back to the actor default and is flagged', () => {
  assert.equal(inferEmotion({ actor: 'H', text: 'hi' }), 'REGULAR_ANCHOR');
  assert.equal(inferEmotion({ actor: 'F', text: 'hi' }), 'FEMALE_INTERFERENCE');
  assert.equal(inferEmotion({ actor: 'A', text: '[sigh] ఇక నా వల్ల కాదు' }), 'SAD_HEARTBROKEN');
  assert.equal(routeLine({ id: 'x', actor: 'H', text: 'hello' }).inferred, true);
});

test('cues: [sigh] becomes an inline <sigh>, emotion cues fold into the style', () => {
  const a = applyCues('[sigh] ఇక నా వల్ల కాదు', [], 'gemini-3.8-flash-tts');
  assert.match(a.spoken, /^<sigh> /);
  const b = applyCues('[frustrated] నేను చెప్పా కదా', [], 'gemini-3.8-flash-tts');
  assert.ok(!/\[/.test(b.spoken)); assert.match(b.styleExtra, /frustrated/);
});

test('transcript check: whole line ok, dropped last words flagged, English/digits ignored', () => {
  const exp = 'ఆ... ఎందుకు వదిలేస్తున్నావు? ఏంటి కారణం? నీ సమస్య నేను తీరుస్తాను!';
  assert.equal(compareTranscript(exp, 'ఆ ఎందుకు వదిలేస్తున్నావు ఏంటి కారణం నీ సమస్య నేను తీరుస్తాను').verdict, 'ok');
  const cut = compareTranscript(exp, 'ఆ ఎందుకు వదిలేస్తున్నావు ఏంటి కారణం నీ సమస్య నేను తీ');
  assert.notEqual(cut.verdict, 'ok');
  assert.equal(compareTranscript('PixelLab లో ఓపెన్ చేయండి', 'PixelLab లో ఓపెన్ చేయండి 5000').verdict, 'ok');
  assert.equal(compareTranscript('PixelLab 4K', 'x').verdict, 'n/a');
  assert.equal(teluguCore('ab క్యా 12'), 'క్యా');
});

test('padSilence adds exactly the requested silent tail and keeps the speech', () => {
  const rate = 24000; const n = 2400; const pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(8000 * Math.sin(i / 7)), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  const wav = Buffer.concat([h, pcm]);
  const padded = padSilence(wav, 300);
  assert.ok(Math.abs(wavInfo(padded).seconds - (n / rate + 0.3)) < 1e-6);
  assert.ok(tailStats(wav).tail50_db > -40);          // a loud ending is flagged before padding
  assert.ok(tailStats(padded).tail50_db < -100);      // and silent after it
});

// --- rate-limit waiting (14 Dec 2026: the free tier answers "retry in 11m25s" for every key at once) -----------------
import { parseDuration, retryDelayMs } from './gemini-api.mjs';

test('retry delays: minutes+seconds, hours, plain seconds, RetryInfo detail, none', () => {
  assert.equal(retryDelayMs(null, 'Please retry in 11m25s or upgrade your tier'), (11 * 60 + 25) * 1000 + 500);
  assert.equal(retryDelayMs(null, 'Please retry in 7.5s.'), 8000);
  assert.equal(retryDelayMs(null, 'retry in 1h2m'), (3600 + 120) * 1000 + 500);
  assert.equal(retryDelayMs({ error: { details: [{ retryDelay: '41s' }] } }, ''), 41500);
  assert.equal(retryDelayMs(null, 'quota exceeded'), null);
  assert.equal(parseDuration('250ms'), null);
});

test('fallback model order: primary first, no duplicates, capped models skipped', () => {
  assert.deepEqual(modelOrder('a', ['b', 'c']), ['a', 'b', 'c']);
  assert.deepEqual(modelOrder('a', ['a', 'b', 'b']), ['a', 'b']);
  assert.deepEqual(modelOrder('a', ['b', 'c'], new Set(['a'])), ['b', 'c']);
  assert.deepEqual(modelOrder('a', [], new Set(['a'])), []);
  assert.deepEqual(modelOrder('a'), ['a']);
});

// a mono 24 kHz WAV of tone bursts and silences: [[seconds, loud?], ...]
const tones = (parts) => {
  const rate = 24000; const n = parts.reduce((a, [sec]) => a + Math.round(sec * rate), 0);
  const pcm = Buffer.alloc(n * 2); let at = 0;
  for (const [sec, loud] of parts) for (let k = 0; k < Math.round(sec * rate); k++, at++) pcm.writeInt16LE(loud ? Math.round(9000 * Math.sin((2 * Math.PI * 220 * k) / rate)) : 0, at * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};
const TEXT = 'అరేయ్ నేను ఈ డిజైనింగ్ వదిలేస్తున్నా రా ఇక నా వల్ల కాదు'; // 41 letters

test('a stray sentence after a long silence is suspected, a normal pause is not', () => {
  assert.equal(leakSuspect(tones([[4, 1]]), TEXT), null);
  assert.equal(leakSuspect(tones([[2.5, 1], [0.4, 0], [1.5, 1]]), TEXT), null);             // an ordinary pause inside the line
  assert.match(leakSuspect(tones([[4, 1], [1.4, 0], [1.2, 1]]), TEXT), /island after a 1\.4 s silence at the end/);
  assert.match(leakSuspect(tones([[1.1, 1], [1.3, 0], [4, 1]]), TEXT), /island at the start/);
  assert.equal(speechIslands(tones([[1, 1], [1.5, 0], [1, 1]])).length, 2);
});

test('a speaking rate far outside the voices is suspected', () => {
  assert.match(leakSuspect(tones([[1.2, 1]]), TEXT), /speaking rate/);   // 41 letters in 1.2 s: text spoken too fast = words lost
  assert.match(leakSuspect(tones([[12, 1]]), TEXT), /speaking rate/);    // 41 letters in 12 s: extra speech added
  assert.equal(leakSuspect(tones([[4, 1]]), 'అరే'), null);                // too short to judge a rate
});
