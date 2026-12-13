#!/usr/bin/env node
/**
 * scripts/gemini-api.mjs - Google AI Studio / Gemini helper for AiTechApp.
 *
 *  1. KEY POOL + AUTO-ROTATION. Keys are never stored in this file. They are read from (later wins):
 *       ~/.config/aitechapp/gemini_keys.env  <  <repo>/.env  <  ./.env  <  process.env
 *     as GEMINI_API_KEY_1..N and/or GEMINI_API_KEYS="k1,k2,...". Duplicates are dropped.
 *     Every call sends the key in the `X-goog-api-key` header (never in the URL) and rotates to the
 *     next key on HTTP 429 / quota errors, rejected keys and repeated 5xx. Cooldowns are remembered
 *     in ~/.cache/aitechapp/gemini-key-state.json (hashes only, no keys).
 *  2. EMOTION -> VOICE ROUTING for the 150-pattern comedy engine (.claude/skills/rivalry-comedy-engine).
 *     Each dialogue line carries an EMOTION_TAG; the tag picks the Google TTS voice and the
 *     style instructions. `Charon` is LOCKED to REGULAR_ORIGINAL (host / tutorial narration).
 *  3. Per-turn WAV output (one request per line) with the real waveform duration.
 *
 *  CLI:  node scripts/gemini-api.mjs help
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
export const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta';
export const GLOBAL_ENV = path.join(os.homedir(), '.config', 'aitechapp', 'gemini_keys.env');
const STATE_FILE = path.join(os.homedir(), '.cache', 'aitechapp', 'gemini-key-state.json');
export const DEFAULT_TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || 'gemini-flash-latest';
export const DEFAULT_TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const mask = (k) => (k.length > 12 ? `${k.slice(0, 6)}...${k.slice(-3)}` : '***');
const idOf = (k) => crypto.createHash('sha256').update(k).digest('hex').slice(0, 10);

/* ------------------------------------------------------------------ key pool */

export function parseEnv(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

/** @returns {{keys: {value:string,label:string,id:string}[], sources: string[]}} */
export function loadKeys() {
  const files = [GLOBAL_ENV, path.join(REPO_ROOT, '.env'), path.join(process.cwd(), '.env')];
  const merged = {};
  const sources = [];
  for (const f of new Set(files)) {
    if (!fs.existsSync(f)) continue;
    try {
      Object.assign(merged, parseEnv(fs.readFileSync(f, 'utf8')));
      sources.push(f);
    } catch { /* unreadable file: skip */ }
  }
  for (const [k, v] of Object.entries(process.env)) {
    if (/^GEMINI_API_KEY(S|_\d+)?$/.test(k) && v) merged[k] = v;
  }
  const keys = [];
  const seen = new Set();
  const add = (value, label) => {
    value = (value || '').trim();
    if (!value || seen.has(value)) return;
    seen.add(value);
    keys.push({ value, label, id: idOf(value) });
  };
  Object.keys(merged)
    .map((k) => [k, /^GEMINI_API_KEY_(\d+)$/.exec(k)])
    .filter(([, m]) => m)
    .sort((a, b) => Number(a[1][1]) - Number(b[1][1]))
    .forEach(([k]) => add(merged[k], k));
  if (merged.GEMINI_API_KEY) add(merged.GEMINI_API_KEY, 'GEMINI_API_KEY');
  (merged.GEMINI_API_KEYS || '').split(',').forEach((v, i) => add(v, `GEMINI_API_KEYS[${i + 1}]`));
  return { keys, sources };
}

function readState() {
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return { cursor: s.cursor | 0, cooldown: s.cooldown || {} };
  } catch {
    return { cursor: 0, cooldown: {} };
  }
}
function writeState(s) {
  try {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(s), { mode: 0o600 });
  } catch { /* best effort */ }
}
function retryDelayMs(json, text) {
  for (const d of json?.error?.details ?? []) {
    const m = /([\d.]+)s/.exec(String(d.retryDelay ?? ''));
    if (m) return Math.ceil(parseFloat(m[1]) * 1000) + 500;
  }
  const m = /retry in ([\d.]+)s/i.exec(text || '');
  return m ? Math.ceil(parseFloat(m[1]) * 1000) + 500 : null;
}

export class AllKeysFailed extends Error {
  constructor(attempts) {
    super('All Gemini API keys failed or are rate-limited: ' +
      attempts.map((a) => `${a.label}(${a.mask}) ${a.status}: ${a.detail}`).join(' | '));
    this.name = 'AllKeysFailed';
    this.attempts = attempts;
  }
}

/**
 * One API call with automatic key rotation.
 * @param {string} pathPart e.g. "models/gemini-flash-latest:generateContent" or "interactions"
 */
export async function apiRequest(pathPart, { method = 'POST', body, keys } = {}) {
  const pool = keys ?? loadKeys().keys;
  if (!pool.length) {
    throw new Error('No Gemini API keys found. See CLAUDE.md "Google AI Studio / TTS Auto-Key Rule" ' +
      '(node scripts/gemini-api.mjs bootstrap <gemini_keys.env>).');
  }
  const state = readState();
  const n = pool.length;
  const order = Array.from({ length: n }, (_, j) => (state.cursor + j) % n);
  const now = Date.now();
  const hot = order.filter((i) => !(state.cooldown[pool[i].id] > now));
  const cold = order.filter((i) => state.cooldown[pool[i].id] > now);
  const attempts = [];

  for (const i of [...hot, ...cold]) {
    const k = pool[i];
    const tag = { label: k.label, mask: mask(k.value) };
    for (let t = 0; t < 3; t++) {
      let res;
      let text;
      try {
        res = await fetch(`${API_ROOT}/${pathPart}`, {
          method,
          headers: { 'Content-Type': 'application/json', 'X-goog-api-key': k.value },
          body: body ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(240_000),
        });
        text = await res.text();
      } catch (e) {
        attempts.push({ ...tag, status: 'network', detail: String(e?.cause?.code || e?.name || e?.message).slice(0, 80) });
        if (t === 2 && attempts.every((a) => a.status === 'network')) {
          throw new Error(`Cannot reach generativelanguage.googleapis.com (${attempts.at(-1).detail}). ` +
            'This is a network/host problem, not a key problem; keys were not marked bad.');
        }
        await sleep(700 * (t + 1));
        continue;
      }
      let json = null;
      try { json = JSON.parse(text); } catch { /* non-JSON */ }
      const msg = json?.error?.message ?? '';
      const st = json?.error?.status ?? '';

      if (res.ok) {
        state.cursor = i;
        delete state.cooldown[k.id];
        writeState(state);
        return { json, text, key: k, status: res.status };
      }
      if (json === null && (res.status === 403 || res.status === 407)) {
        throw new Error(`HTTP ${res.status} from a proxy/host policy (non-Google answer): ${text.slice(0, 160)}. ` +
          'Keys were not marked bad.');
      }
      if (res.status === 429 || st === 'RESOURCE_EXHAUSTED' || /quota/i.test(msg)) {
        state.cooldown[k.id] = Date.now() + Math.min(retryDelayMs(json, text) ?? 60_000, 3_600_000);
        writeState(state);
        attempts.push({ ...tag, status: res.status, detail: 'quota/rate limit, rotating' });
        break;
      }
      if (res.status === 401 || res.status === 403 ||
          (res.status === 400 && /API key (not valid|expired)|API_KEY_INVALID/i.test(text))) {
        state.cooldown[k.id] = Date.now() + 3_600_000;
        writeState(state);
        attempts.push({ ...tag, status: res.status, detail: `key rejected: ${msg.slice(0, 100)}` });
        break;
      }
      if (res.status >= 500) {
        attempts.push({ ...tag, status: res.status, detail: 'server error, retrying' });
        await sleep(900 * (t + 1));
        continue;
      }
      const err = new Error(`Gemini HTTP ${res.status} on ${pathPart}: ${msg || text.slice(0, 240)}`);
      err.status = res.status;
      throw err; // a bad request is the same on every key
    }
  }
  throw new AllKeysFailed(attempts);
}

export async function generateText(prompt, { model = DEFAULT_TEXT_MODEL, system, keys } = {}) {
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  const r = await apiRequest(`models/${model}:generateContent`, { body, keys });
  const text = (r.json?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text || '').join('');
  return { text, key: r.key, json: r.json };
}

/* ------------------------------------------------------- emotion -> voice routing */

export const CHARON = 'Charon';

const COMMON_RULES =
  'Speak only the transcript. Do not read these directions aloud. Do not translate technical English terms. ' +
  'No background music or sound effects. Preserve natural Telugu pronunciation. Do not truncate the ending syllables. ' +
  'Never imitate a real actor or celebrity.';

/**
 * EMOTION_TAG -> voices + style. `style_en` is the short turn-level delivery string (Gemini 3.8
 * `speech_metadata.style`); `style_te` is the same in Telugu for the director's notes of older models.
 * Voice names are Google's 30 prebuilt voices. Persona traits such as age or gender are NOT put
 * in the style text (Google: those belong to the voice, not the style).
 */
export const ROUTES = {
  REGULAR_ORIGINAL: {
    voices: ['Charon'], locked: true,
    use: 'AiTechApp original pattern, regular narration, calm explanations, live PixelLab / Sketchware AI walkthroughs',
    style_en: 'calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names',
    style_te: 'ప్రశాంతంగా, స్పష్టంగా, స్టెప్ బై స్టెప్ ట్యుటోరియల్ శైలిలో',
  },
  COMEDIC_JOVIAL: {
    voices: ['Puck', 'Zephyr'],
    use: 'funny beginner setups, jovial teasing, absurd logic (#89-#104), fast Tom & Jerry banter (#49-#64)',
    style_en: 'upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word',
    style_te: 'ఉత్సాహంగా, సరదాగా, వేగమైన కామెడీ టైమింగ్‌తో',
  },
  CHALLENGING_ARGUING: {
    voices: ['Fenrir', 'Algenib'],
    use: 'rivalry arguments, competitive challenges, the #17 signature punch',
    style_en: 'bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch',
    style_te: 'ధైర్యంగా, సవాలు విసురుతున్నట్టు, గట్టి శక్తితో - స్నేహపూర్వక పోటీగా మాత్రమే',
  },
  EMOTIONAL_SAD: {
    voices: ['Enceladus', 'Achird'],
    use: 'dramatic walk-outs, frustration / sadness over a lost print-shop payment, sincere heartfelt moments (#41)',
    style_en: 'soft, heavy, empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic',
    style_te: 'మెల్లగా, బరువైన భావంతో, సానుభూతితో',
  },
  FEMALE_STRICT: {
    voices: ['Kore'],
    use: 'firm judge / mentor who stops the argument and demands live proof',
    style_en: 'firm, authoritative, calm control, crisp and clear, professional rather than harsh, asking for live proof',
    style_te: 'దృఢంగా, అధికారంతో, ప్రశాంతమైన నియంత్రణతో',
  },
  FEMALE_WITTY: {
    voices: ['Aoede'],
    use: 'smart co-host / sharp creator delivering witty counter-punches',
    style_en: 'expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel',
    style_te: 'చురుకుగా, చమత్కారంతో, చిన్న వ్యంగ్యంతో',
  },
  FEMALE_YOUTHFUL: {
    voices: ['Leda'],
    use: 'curious beginner / student asking rapid mobile-app and editing questions',
    style_en: 'energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder',
    style_te: 'ఉత్సాహంగా, ఆసక్తిగా, వేగంగా ప్రశ్నలు అడుగుతున్నట్టు',
  },
  FEMALE_EMOTIONAL: {
    voices: ['Callirrhoe'],
    use: 'relatable shop owner / homemaker: genuine worry, then delight when the calendar works on her phone',
    style_en: 'warm and emotional, gentle and sincere, genuine worry that softens into delight',
    style_te: 'ఆప్యాయంగా, భావోద్వేగంతో; ఆందోళన నుంచి ఆనందంగా',
  },
};
export const EMOTION_TAGS = Object.keys(ROUTES);

for (const [tag, r] of Object.entries(ROUTES)) {
  if (tag !== 'REGULAR_ORIGINAL' && r.voices.includes(CHARON)) {
    throw new Error(`Routing table error: ${CHARON} is locked to REGULAR_ORIGINAL (found in ${tag})`);
  }
}

/** Default tag per cast role when a line has no EMOTION_TAG (fallback only; explicit tags always win). */
const ACTOR_DEFAULT_TAG = {
  ANCHOR: 'REGULAR_ORIGINAL', HOST: 'REGULAR_ORIGINAL', H: 'REGULAR_ORIGINAL',
  A: 'COMEDIC_JOVIAL', B: 'CHALLENGING_ARGUING',
  JUDGE_F: 'FEMALE_STRICT', COHOST_F: 'FEMALE_WITTY', STUDENT_F: 'FEMALE_YOUTHFUL', SHOP_F: 'FEMALE_EMOTIONAL',
};
const INFER_RULES = [
  ['EMOTIONAL_SAD', /\[(sigh|sad|cry|sob|frustrated)\]|మానేస్తున్నా|బాధగా|నష్టపోయ/i],
  ['CHALLENGING_ARGUING', /\[(angry|shout)\]|అలా కాదు|ఇలా చేయాలి|ఓయ్|సవాల్|ఛాలెంజ్/i],
  ['COMEDIC_JOVIAL', /\[(laughs?|giggles?|excited)\]|హహ|హా హా/i],
];
/** Heuristic fallback (cue words, a few Telugu phrases, then the actor's default). Reported as "inferred". */
export function inferEmotion(line) {
  for (const [tag, re] of INFER_RULES) if (re.test(line.text || '')) return tag;
  return ACTOR_DEFAULT_TAG[String(line.actor || '').toUpperCase()] || 'REGULAR_ORIGINAL';
}

/**
 * Pick voice + style for one line. `cast` remembers "actor|TAG" -> voice so a character keeps the
 * same voice for the same tag across the whole episode; the first actor to use a tag gets the
 * first voice of that tag, the next different actor the second, and so on. Pass a prefilled cast
 * (e.g. {"A|COMEDIC_JOVIAL":"Puck"}) or `line.voice` to override.
 */
export function routeLine(line, cast = {}) {
  let tag = line.emotion_tag;
  let inferred = false;
  if (!tag) { tag = inferEmotion(line); inferred = true; }
  const route = ROUTES[tag];
  if (!route) throw new Error(`Unknown EMOTION_TAG "${tag}" (valid: ${EMOTION_TAGS.join(', ')})`);
  const actor = String(line.actor || 'X');
  const slot = `${actor}|${tag}`;
  let voice = line.voice || cast[slot];
  if (!voice) {
    const used = new Set(Object.entries(cast).filter(([k]) => k.endsWith(`|${tag}`)).map(([, v]) => v));
    voice = route.voices.find((v) => !used.has(v)) || route.voices[Object.keys(cast).filter((k) => k.endsWith(`|${tag}`)).length % route.voices.length];
  }
  if (voice === CHARON && tag !== 'REGULAR_ORIGINAL') {
    throw new Error(`${CHARON} is locked to REGULAR_ORIGINAL (line ${line.id || '?'} asked for ${tag})`);
  }
  cast[slot] = voice;
  const style_en = line.style_instructions ? `${route.style_en}; ${line.style_instructions}` : route.style_en;
  return { id: line.id, actor, emotion_tag: tag, inferred, voice, style_en, style_te: route.style_te, text: line.text, cues: line.cues || [] };
}

/* ------------------------------------------------------------- cues and TTS call */

const VOCAL = {
  laugh: 'laugh', laughs: 'laugh', giggle: 'giggle', giggles: 'giggle', chuckle: 'chuckle', chuckles: 'chuckle',
  sigh: 'sigh', sighs: 'sigh', gasp: 'gasp', cry: 'cry', sob: 'sob', breath: 'breath', tsk: 'tsk', groan: 'groan',
  shout: 'shout', yawn: 'yawn', whispers: 'whispers', pause: 'short pause', 'short pause': 'short pause', 'long pause': 'long pause',
};
const EMOTE = {
  excited: 'excited and animated', frustrated: 'frustrated, exasperated and clipped', angry: 'angry tone',
  sad: 'sad and subdued', happy: 'warm and happy', sarcastic: 'sarcastic', nervous: 'nervous', worried: 'worried',
};
const isInteractionsModel = (m) => /^gemini-3\.8-/.test(m) || process.env.GEMINI_TTS_API === 'interactions';

/** `[laughs]` -> `<laugh>` (vocal bursts, kept inline); `[excited]` -> folded into the style string. */
export function applyCues(text, extraCues, model) {
  const inlineOk = isInteractionsModel(model);
  const style = [];
  const lead = (extraCues || []).map((c) => `[${c}]`).join(' ');
  const full = `${lead} ${text}`.trim();
  const spoken = full.replace(/\s*\[([A-Za-z ]{2,24})\]\s*/g, (m, raw) => {
    const c = raw.toLowerCase().trim();
    if (VOCAL[c] && inlineOk) return ` <${VOCAL[c]}> `;
    style.push(EMOTE[c] || (VOCAL[c] ? `with a ${VOCAL[c]}` : c));
    return ' ';
  }).replace(/\s{2,}/g, ' ').trim();
  return { spoken, styleExtra: [...new Set(style)].join(', ') };
}

export function wavInfo(buf) {
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') return null;
  let off = 12; let fmt = null; let dataBytes = null; let dataOffset = 0;
  while (off + 8 <= buf.length) {
    const id = buf.toString('ascii', off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(off + 10), rate: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
    if (id === 'data') { dataBytes = Math.min(size, buf.length - off - 8); dataOffset = off + 8; break; }
    off += 8 + size + (size & 1);
  }
  if (!fmt || dataBytes == null) return null;
  return { ...fmt, dataBytes, dataOffset, seconds: dataBytes / (fmt.rate * fmt.channels * (fmt.bits / 8)) };
}
/** Level of the last `ms` of a 16-bit WAV and its final sample: a loud end = possibly cut-off syllable. */
export function tailStats(buf, ms = 50) {
  const i = wavInfo(buf);
  if (!i || i.bits !== 16) return null;
  const n = Math.min(Math.floor((i.rate * ms) / 1000) * i.channels, i.dataBytes >> 1);
  let sum = 0;
  for (let j = 1; j <= n; j++) { const v = buf.readInt16LE(i.dataOffset + i.dataBytes - 2 * j) / 32768; sum += v * v; }
  const last = Math.abs(buf.readInt16LE(i.dataOffset + i.dataBytes - 2) / 32768);
  return { tail50_db: Number((10 * Math.log10(sum / Math.max(n, 1) + 1e-12)).toFixed(1)), last_sample_abs: Number(last.toFixed(4)) };
}
/** Append digital silence so a player never clips the last syllable (the speech itself is not touched). */
export function padSilence(buf, ms = 300) {
  const i = wavInfo(buf);
  if (!i || i.bits !== 16 || ms <= 0) return buf;
  const extra = Buffer.alloc(Math.floor((i.rate * ms) / 1000) * i.channels * 2);
  const out = Buffer.concat([buf.subarray(0, i.dataOffset + i.dataBytes), extra]);
  out.writeUInt32LE(out.length - 8, 4);
  out.writeUInt32LE(i.dataBytes + extra.length, i.dataOffset - 4);
  return out;
}
function pcmToWav(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
function findAudio(node) {
  if (!node || typeof node !== 'object') return null;
  if (typeof node.data === 'string' && node.data.length > 400 &&
      /audio/i.test(String(node.mime_type || node.mimeType || node.type || ''))) return node;
  for (const v of Array.isArray(node) ? node : Object.values(node)) {
    const r = findAudio(v);
    if (r) return r;
  }
  return null;
}

/**
 * Generate ONE dialogue turn. Gemini 3.8 TTS uses the Interactions API (style in
 * speech_metadata, voice in generation_config.speech_config); older preview models
 * use generateContent with a director's-notes prompt.
 */
export async function ttsLine(routed, { model = DEFAULT_TTS_MODEL, keys } = {}) {
  const { spoken, styleExtra } = applyCues(routed.text, routed.cues, model);
  const style = [routed.style_en, styleExtra].filter(Boolean).join(', ');
  let audioB64; let mime; let key; let backend;
  for (let attempt = 0; attempt < 3 && !audioB64; attempt++) {
    if (isInteractionsModel(model)) {
      backend = 'interactions';
      const body = {
        model,
        input: [{ type: 'user_input', content: [{ type: 'text', text: spoken, annotations: [{ type: 'speech_metadata', style }] }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: routed.voice }] },
      };
      const r = await apiRequest('interactions', { body, keys });
      key = r.key;
      const a = findAudio(r.json);
      if (a) { audioB64 = a.data; mime = a.mime_type || a.mimeType || 'audio/wav'; }
    } else {
      backend = 'generateContent';
      const prompt = `### DIRECTOR'S NOTES\nStyle: ${style}\nTelugu: ${routed.style_te}\n${COMMON_RULES}\n\n#### TRANSCRIPT\n${spoken}`;
      const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: routed.voice } } } },
      };
      const r = await apiRequest(`models/${model}:generateContent`, { body, keys });
      key = r.key;
      const part = (r.json?.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data);
      if (part) { audioB64 = part.inlineData.data; mime = part.inlineData.mimeType || 'audio/L16;rate=24000'; }
    }
  }
  if (!audioB64) throw new Error(`No audio returned for ${routed.id} after 3 tries (model ${model})`);
  let buf = Buffer.from(audioB64, 'base64');
  if (!wavInfo(buf)) buf = pcmToWav(buf, Number(/rate=(\d+)/.exec(mime || '')?.[1] ?? 24000));
  const info = wavInfo(buf);
  return { wav: buf, seconds: info.seconds, rate: info.rate, mime, key, model, backend, transcript: spoken, style };
}

function writeAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}
const speechChars = (t) => [...t.replace(/<[^>]+>|\[[^\]]+\]/g, '').replace(/\s+/g, '')].length;

/* ------------------------------------------------------------------------ CLI */

const SAMPLE_SKIT = {
  lines: [
    { id: 'S1', actor: 'H', emotion_tag: 'REGULAR_ORIGINAL', text: 'ఈరోజు PixelLab లో క్యాలెండర్ ఎలా ఎడిట్ చేయాలో స్టెప్ బై స్టెప్ చూద్దాం.' },
    { id: 'S2', actor: 'B', emotion_tag: 'CHALLENGING_ARGUING', text: 'అలా కాదురా, ఇలా చేయాలి! ముందు లేయర్ సెలెక్ట్ చెయ్, తర్వాత పేరు టైప్ చెయ్!' },
    { id: 'S3', actor: 'A', emotion_tag: 'EMOTIONAL_SAD', text: '[sigh] నేను డిజైనింగ్ మానేస్తున్నా... ప్రింట్ షాపులో ఐదు వేల రూపాయలు పోయాయి.' },
    { id: 'S4', actor: 'JUDGE_F', emotion_tag: 'FEMALE_STRICT', text: 'ఆగండి! మాటలు వద్దు, లైవ్‌లో ప్రూఫ్ చూపించండి.' },
  ],
};

function parseArgs(argv) {
  const pos = []; const flags = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) flags[k] = true;
      else flags[k] = argv[++i];
    } else pos.push(argv[i]);
  }
  return { pos, flags };
}
const pick = (flags) => {
  if (!flags.key) return undefined;
  const pool = loadKeys().keys;
  const k = pool[Number(flags.key) - 1];
  if (!k) throw new Error(`--key ${flags.key}: no such key (have ${pool.length})`);
  return [k];
};
const loadSkit = (file) => (file ? JSON.parse(fs.readFileSync(file, 'utf8')) : SAMPLE_SKIT);

function printRoutes(routed) {
  console.log('id   | actor    | EMOTION_TAG          | voice      | how');
  for (const r of routed) {
    console.log(`${String(r.id).padEnd(4)} | ${r.actor.padEnd(8)} | ${r.emotion_tag.padEnd(20)} | ${r.voice.padEnd(10)} | ${r.inferred ? 'inferred' : 'explicit tag'}`);
  }
}

async function main() {
  const { pos, flags } = parseArgs(process.argv.slice(2));
  const cmd = pos[0] || 'help';
  switch (cmd) {
    case 'keys': {
      const { keys, sources } = loadKeys();
      const st = readState();
      console.log(`${keys.length} unique key(s). Sources: ${sources.join(', ') || '(none)'}`);
      for (const k of keys) {
        const cd = st.cooldown[k.id] > Date.now() ? ` cooling ${Math.ceil((st.cooldown[k.id] - Date.now()) / 1000)}s` : '';
        console.log(`  ${k.label.padEnd(18)} ${mask(k.value)}${cd}`);
      }
      if (!keys.length) process.exitCode = 1;
      break;
    }
    case 'reset': {
      try { fs.rmSync(STATE_FILE); } catch { /* none */ }
      console.log('rotation state cleared');
      break;
    }
    case 'bootstrap': {
      const src = pos[1];
      if (!src) throw new Error('usage: bootstrap <gemini_keys.env>');
      const parsed = parseEnv(fs.readFileSync(src, 'utf8'));
      const n = Object.keys(parsed).filter((k) => /^GEMINI_API_KEY_\d+$/.test(k)).length;
      if (!n) throw new Error(`no GEMINI_API_KEY_n entries in ${src}`);
      const ign = spawnSync('git', ['check-ignore', '-q', '.env'], { cwd: REPO_ROOT });
      if (ign.status !== 0) throw new Error('.env is NOT gitignored here; refusing to write it');
      const text = fs.readFileSync(src);
      fs.mkdirSync(path.dirname(GLOBAL_ENV), { recursive: true, mode: 0o700 });
      for (const f of [GLOBAL_ENV, path.join(REPO_ROOT, '.env')]) {
        if (path.resolve(f) !== path.resolve(src)) fs.writeFileSync(f, text, { mode: 0o600 });
        fs.chmodSync(f, 0o600);
      }
      console.log(`installed ${n} key(s) -> ${GLOBAL_ENV} and ${path.join(REPO_ROOT, '.env')} (mode 600, .env is gitignored)`);
      break;
    }
    case 'models': {
      const r = await apiRequest('models?pageSize=1000', { method: 'GET', keys: pick(flags) });
      const f = String(flags.filter ?? 'tts');
      const names = (r.json?.models ?? []).map((m) => m.name.replace(/^models\//, '')).filter((n) => n.includes(f));
      console.log(`${names.length} model(s) matching "${f}" via ${r.key.label}:\n  ${names.join('\n  ')}`);
      break;
    }
    case 'test':
    case 'generate': {
      const model = String(flags.model || DEFAULT_TEXT_MODEL);
      const prompt = String(flags.prompt || 'Reply with exactly the two letters: OK');
      const { keys } = loadKeys();
      const r = await generateText(prompt, { model, keys: pick(flags) });
      console.log(`model=${model} keys_loaded=${keys.length} used=${r.key.label} (${mask(r.key.value)})`);
      console.log(r.text.trim());
      break;
    }
    case 'voices':
    case 'matrix': {
      for (const [tag, r] of Object.entries(ROUTES)) {
        console.log(`${tag.padEnd(20)} ${r.voices.join(' / ').padEnd(20)} ${r.locked ? '[LOCKED] ' : ''}${r.use}`);
      }
      break;
    }
    case 'route': {
      const cast = {};
      const routed = loadSkit(pos[1]).lines.map((l) => routeLine(l, cast));
      printRoutes(routed);
      break;
    }
    case 'tts': {
      const text = String(flags.text || '');
      if (!text) throw new Error('usage: tts --text "..." [--emotion TAG] [--actor A] [--voice Name] [--out file.wav] [--model m] [--key N]');
      const routed = routeLine({ id: 'tts', actor: flags.actor || 'A', emotion_tag: flags.emotion, voice: flags.voice, text }, {});
      const r = await ttsLine(routed, { model: String(flags.model || DEFAULT_TTS_MODEL), keys: pick(flags) });
      const out = String(flags.out || path.join(REPO_ROOT, 'video', 'out', 'tts-gemini', 'tts.wav'));
      writeAtomic(out, padSilence(r.wav, Number(flags['pad-ms'] ?? 300)));
      console.log(`${routed.emotion_tag} -> ${routed.voice} | ${r.seconds.toFixed(2)} s speech | ${out} | via ${r.key.label} (${r.backend})`);
      break;
    }
    case 'skit': {
      const skit = loadSkit(pos[1]);
      const model = String(flags.model || skit.model || DEFAULT_TTS_MODEL);
      const outDir = String(flags.out || path.join(REPO_ROOT, 'video', 'out', 'tts-gemini'));
      const cast = { ...(skit.cast || {}) };
      const routed = skit.lines.map((l) => routeLine(l, cast));
      printRoutes(routed);
      if (flags['dry-run']) break;
      const manifest = [];
      for (const r of routed) {
        const t = await ttsLine(r, { model, keys: pick(flags) });
        const file = path.join(outDir, `${r.id}.wav`);
        const tail = tailStats(t.wav);
        const padMs = Number(flags['pad-ms'] ?? 300);
        const wav = padSilence(t.wav, padMs);
        writeAtomic(file, wav);
        const row = {
          id: r.id, actor: r.actor, emotion_tag: r.emotion_tag, voice: r.voice, model, backend: t.backend,
          speech_seconds: Number(t.seconds.toFixed(3)), seconds: Number(wavInfo(wav).seconds.toFixed(3)), pad_ms: padMs,
          chars_per_sec: Number((speechChars(t.transcript) / t.seconds).toFixed(1)),
          ...tail, tail_check: tail && tail.tail50_db > -40 ? 'LISTEN: speech ends loud (possible clipped last syllable)' : 'ok',
          key: t.key.label, sha256: crypto.createHash('sha256').update(wav).digest('hex'), wav: file, text: r.text,
        };
        manifest.push(row);
        console.log(`  ${r.id}: ${r.voice} (${r.emotion_tag}) speech ${row.speech_seconds} s (+${padMs} ms pad), ${row.chars_per_sec} chars/s, tail ${row.tail50_db} dB ${row.tail_check}, key ${row.key}, ${file}`);
      }
      writeAtomic(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1));
      break;
    }
    default:
      console.log(`gemini-api.mjs commands:
  keys                         list loaded keys (masked) and cooldowns
  bootstrap <keys.env>         install a keys file to ~/.config/aitechapp/gemini_keys.env and ./.env (600)
  reset                        clear rotation cooldowns
  test [--key N] [--model m]   one text call (default model ${DEFAULT_TEXT_MODEL})
  generate --prompt "..."      text generation with rotation
  models [--filter tts]        list models the keys can see
  voices                       print the EMOTION_TAG -> voice matrix
  route [skit.json]            dry-run routing (no network); built-in 4-line sample without a file
  tts --text "..." [--emotion TAG --actor A --voice V --out f.wav --model m]
  skit [skit.json] [--dry-run --out dir --model m --pad-ms 300]   one WAV per line + manifest.json (tail check, silent pad)
TTS default model: ${DEFAULT_TTS_MODEL}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main().catch((e) => { console.error(`ERROR: ${e.message}`); process.exit(1); });
