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
 *     style instructions. `Charon` is LOCKED to REGULAR_ANCHOR (host / tutorial narration). v2 tag set:
 *     REGULAR_ANCHOR, SAD_HEARTBROKEN, EMPATHY_SUPPORT, CHALLENGING_RIVALRY, COMEDIC_PLAYFUL, FEMALE_INTERFERENCE
 *     (the v1 names still work as aliases).
 *  3. Per-turn WAV output (one request per line) with the real waveform duration, a silent tail pad, and a
 *     `verify` step that transcribes every WAV with Gemini and checks that the last words were spoken.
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
/** "Please retry in 11m25s", "retry in 7.5s", "1h2m" or the RetryInfo detail -> milliseconds (null when the answer names none). */
export function parseDuration(str) {
  const m = /(?:(\d+(?:\.\d+)?)h)?\s*(?:(\d+(?:\.\d+)?)m(?!s))?\s*(?:(\d+(?:\.\d+)?)s)?/i.exec(String(str ?? ''));
  if (!m || (m[1] === undefined && m[2] === undefined && m[3] === undefined)) return null;
  return Math.ceil(((+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 1000) + 500;
}
export function retryDelayMs(json, text) {
  for (const d of json?.error?.details ?? []) {
    const v = parseDuration(d.retryDelay);
    if (v) return v;
  }
  const m = /retry in\s+((?:\d+(?:\.\d+)?[hms]\s*)+)/i.exec(text || '');
  return m ? parseDuration(m[1]) : null;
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
        const waitMs = retryDelayMs(json, text);
        state.cooldown[k.id] = Date.now() + Math.min(waitMs ?? 60_000, 3_600_000);
        writeState(state);
        attempts.push({ ...tag, status: res.status, detail: 'quota/rate limit, rotating', retryMs: waitMs, perDay: /per day/i.test(msg) });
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
export const ANCHOR_TAG = 'REGULAR_ANCHOR';

const COMMON_RULES =
  'Speak only the transcript. Do not read these directions aloud. Do not translate technical English terms. ' +
  'No background music or sound effects. Preserve natural Telugu pronunciation. Do not truncate the ending syllables. ' +
  'Never imitate a real actor or celebrity.';

/**
 * EMOTION_TAG -> voices + style (v2 tag set, owner's matrix of 14 Dec 2026).
 *  REGULAR_ANCHOR      Charon (LOCKED: no other tag may use it)
 *  SAD_HEARTBROKEN     Enceladus
 *  EMPATHY_SUPPORT     Achird (male speaker) / Callirrhoe (female speaker)
 *  CHALLENGING_RIVALRY Fenrir (2nd actor on the tag: Algenib); also the #17 punch
 *  COMEDIC_PLAYFUL     Puck (2nd actor on the tag: Zephyr)
 *  FEMALE_INTERFERENCE actor "F": Kore (STRICT boss / committee), Aoede (WITTY comedian), Leda (SHOP owner, CURIOUS student)
 * `style_en` is the short turn-level delivery string (Gemini 3.8 `speech_metadata.style`); `style_te` is
 * the same in Telugu for the director's notes of older models. Persona traits such as age or gender are
 * NOT put in the style text (Google: those belong to the voice, not the style).
 */
export const ROUTES = {
  REGULAR_ANCHOR: {
    voices: ['Charon'], locked: true,
    use: 'regular narration, calm explanations, live PixelLab / Sketchware AI walkthroughs, the anchor; also the original pattern',
    style_en: 'calm, precise, professional and friendly, steady tutorial pace, clear emphasis on button and menu names',
    style_te: 'ప్రశాంతంగా, స్పష్టంగా, స్టెప్ బై స్టెప్ ట్యుటోరియల్ శైలిలో',
  },
  SAD_HEARTBROKEN: {
    voices: ['Enceladus'],
    use: 'opening hook beat 1A, walk-outs, frustration / sadness over a lost print-shop payment, sincere heartfelt moments (#41)',
    style_en: 'soft, heavy, heartbroken and empathetic, slower pace and lower energy, breathy pauses, sincere and never melodramatic',
    style_te: 'మెల్లగా, బరువైన భావంతో, గుండె బాధతో, సానుభూతితో',
  },
  EMPATHY_SUPPORT: {
    voices: ['Achird', 'Callirrhoe'], by_gender: { M: 'Achird', F: 'Callirrhoe' },
    use: 'opening hook beat 1B (Chitti asks why and promises to fix it), a friend or mentor who listens and supports',
    style_en: 'warm, caring and reassuring, gentle but confident, leaning in to listen, a promise to help in the voice',
    style_te: 'ఆప్యాయంగా, భరోసా ఇస్తూ, శ్రద్ధగా వింటూ',
  },
  CHALLENGING_RIVALRY: {
    voices: ['Fenrir', 'Algenib'],
    use: 'rivalry arguments, competitive challenges, the #17 signature punch',
    style_en: 'bold, confrontational but friendly rivalry, high energy, punchy emphasis on the key word, short confident pause before the counter-punch',
    style_te: 'ధైర్యంగా, సవాలు విసురుతున్నట్టు, గట్టి శక్తితో - స్నేహపూర్వక పోటీగా మాత్రమే',
  },
  COMEDIC_PLAYFUL: {
    voices: ['Puck', 'Zephyr'],
    use: 'funny beginner setups, playful teasing, absurd logic (#89-#104), fast Tom & Jerry banter (#49-#64)',
    style_en: 'upbeat, playful, confidently mistaken, fast comic timing, a smile in the voice, short comic pause before the funny word',
    style_te: 'ఉత్సాహంగా, సరదాగా, వేగమైన కామెడీ టైమింగ్‌తో',
  },
  FEMALE_INTERFERENCE: {
    voices: ['Kore', 'Aoede', 'Leda'], default_persona: 'STRICT',
    use: 'female actor F steps in: a strict superior / committee scolding careless edits, a witty comedian, a shop owner, a curious student',
    style_en: 'clear and expressive',
    style_te: 'స్పష్టంగా, భావయుక్తంగా',
    personas: {
      STRICT: {
        voice: 'Kore',
        use: 'strict superior / church committee / print-shop boss scolding careless un-locked edits, demanding live proof',
        style_en: 'firm, authoritative, calm control, crisp and clear, professional rather than harsh, scolding a careless edit',
        style_te: 'దృఢంగా, అధికారంతో, ప్రశాంతమైన నియంత్రణతో',
      },
      WITTY: {
        voice: 'Aoede',
        use: 'witty comedian / sharp co-host delivering dry counter-punches',
        style_en: 'expressive, witty, quick-thinking, dry counter-punch with light sarcasm that is never cruel',
        style_te: 'చురుకుగా, చమత్కారంతో, చిన్న వ్యంగ్యంతో',
      },
      SHOP: {
        voice: 'Leda',
        use: 'relatable shop owner / homemaker: genuine worry, then delight when the calendar works on her phone',
        style_en: 'warm and lively, genuine worry that softens into delight, natural and unhurried',
        style_te: 'ఆప్యాయంగా, ఆందోళన నుంచి ఆనందంగా',
      },
      CURIOUS: {
        voice: 'Leda',
        use: 'curious beginner / student asking rapid mobile-app and editing questions',
        style_en: 'energetic, eager and curious, quick rapid questions, rising intonation on questions, a little wonder',
        style_te: 'ఉత్సాహంగా, ఆసక్తిగా, వేగంగా ప్రశ్నలు అడుగుతున్నట్టు',
      },
    },
  },
};
export const EMOTION_TAGS = Object.keys(ROUTES);
export const PERSONAS = Object.keys(ROUTES.FEMALE_INTERFERENCE.personas);

/** v1 tag names (150-pattern SKILL.md of 13 Dec, earlier scripts) keep working. */
export const TAG_ALIASES = {
  REGULAR_ORIGINAL: { tag: 'REGULAR_ANCHOR' },
  EMOTIONAL_SAD: { tag: 'SAD_HEARTBROKEN' },
  CHALLENGING_ARGUING: { tag: 'CHALLENGING_RIVALRY' },
  COMEDIC_JOVIAL: { tag: 'COMEDIC_PLAYFUL' },
  FEMALE_STRICT: { tag: 'FEMALE_INTERFERENCE', persona: 'STRICT' },
  FEMALE_WITTY: { tag: 'FEMALE_INTERFERENCE', persona: 'WITTY' },
  FEMALE_YOUTHFUL: { tag: 'FEMALE_INTERFERENCE', persona: 'CURIOUS' },
  FEMALE_EMOTIONAL: { tag: 'EMPATHY_SUPPORT', gender: 'F' },
};

for (const [tag, r] of Object.entries(ROUTES)) {
  const all = [...r.voices, ...Object.values(r.personas || {}).map((p) => p.voice)];
  if (tag !== ANCHOR_TAG && all.includes(CHARON)) {
    throw new Error(`Routing table error: ${CHARON} is locked to ${ANCHOR_TAG} (found in ${tag})`);
  }
}

/** Default tag per cast role when a line has no EMOTION_TAG (fallback only; explicit tags always win). */
const ACTOR_DEFAULT_TAG = {
  ANCHOR: 'REGULAR_ANCHOR', HOST: 'REGULAR_ANCHOR', H: 'REGULAR_ANCHOR',
  A: 'COMEDIC_PLAYFUL', B: 'CHALLENGING_RIVALRY',
  F: 'FEMALE_INTERFERENCE', JUDGE_F: 'FEMALE_INTERFERENCE', COHOST_F: 'FEMALE_INTERFERENCE',
  STUDENT_F: 'FEMALE_INTERFERENCE', SHOP_F: 'FEMALE_INTERFERENCE',
};
const ACTOR_PERSONA = { F: 'STRICT', JUDGE_F: 'STRICT', COHOST_F: 'WITTY', STUDENT_F: 'CURIOUS', SHOP_F: 'SHOP' };
const INFER_RULES = [
  ['SAD_HEARTBROKEN', /\[(sigh|sad|cry|sob|frustrated)\]|మానేస్తున్నా|వదిలేస్తున్నా|బాధగా|నష్టపోయ/i],
  ['CHALLENGING_RIVALRY', /\[(angry|shout)\]|అలా కాదు|ఇలా చేయాలి|ఓయ్|సవాల్|ఛాలెంజ్/i],
  ['COMEDIC_PLAYFUL', /\[(laughs?|giggles?|excited)\]|హహ|హా హా/i],
];
/** Heuristic fallback (cue words, a few Telugu phrases, then the actor's default). Reported as "inferred". */
export function inferEmotion(line) {
  for (const [tag, re] of INFER_RULES) if (re.test(line.text || '')) return tag;
  return ACTOR_DEFAULT_TAG[String(line.actor || '').toUpperCase()] || 'REGULAR_ANCHOR';
}

const isFemaleActor = (actor) => /^(F|FEMALE.*|.*_F)$/i.test(String(actor || ''));
const normGender = (g) => (/^(f|female|woman)$/i.test(String(g || '')) ? 'F' : /^(m|male|man)$/i.test(String(g || '')) ? 'M' : null);

/** Canonical tag (+ persona / gender implied by an old alias) for any spelling of a tag. */
export function resolveTag(raw) {
  const t = String(raw || '').trim().toUpperCase();
  if (ROUTES[t]) return { tag: t, alias: null };
  const a = TAG_ALIASES[t];
  if (a) return { ...a, alias: t };
  throw new Error(`Unknown EMOTION_TAG "${raw}" (valid: ${EMOTION_TAGS.join(', ')}; old names: ${Object.keys(TAG_ALIASES).join(', ')})`);
}

/**
 * Pick voice + style for one line.
 *  - REGULAR_ANCHOR is always Charon; no other tag may ever return Charon (also for `line.voice` and `voice_lock`).
 *  - EMPATHY_SUPPORT: Achird for a male speaker, Callirrhoe for a female one (`line.gender` "M"/"F", else the actor name).
 *  - FEMALE_INTERFERENCE: the persona decides (`line.persona` STRICT / WITTY / SHOP / CURIOUS, else the actor's
 *    default: F / JUDGE_F strict, COHOST_F witty, SHOP_F shop, STUDENT_F curious).
 *  - Other tags: `cast` remembers "actor|TAG" -> voice so a character keeps the same voice for the same tag; the
 *    first actor on a tag gets its first voice, the next different actor the second.
 *  - `opts.voiceLock` {actor: voice} pins an actor to one voice on every tag except REGULAR_ANCHOR.
 * Pass a prefilled cast (e.g. {"A|COMEDIC_PLAYFUL":"Puck"}) or `line.voice` to override.
 */
export function routeLine(line, cast = {}, opts = {}) {
  let given = line.emotion_tag;
  let inferred = false;
  if (!given) { given = inferEmotion(line); inferred = true; }
  const res = resolveTag(given);
  const tag = res.tag;
  const route = ROUTES[tag];
  const actor = String(line.actor || 'X');
  let persona = null; let gender = null;
  let voice; let style_en = route.style_en; let style_te = route.style_te;

  if (tag === 'FEMALE_INTERFERENCE') {
    persona = String(line.persona || res.persona || ACTOR_PERSONA[actor.toUpperCase()] || route.default_persona).toUpperCase();
    const p = route.personas[persona];
    if (!p) throw new Error(`Unknown persona "${persona}" on ${line.id || '?'} (valid: ${PERSONAS.join(', ')})`);
    voice = p.voice; style_en = p.style_en; style_te = p.style_te;
  } else if (tag === 'EMPATHY_SUPPORT') {
    gender = normGender(line.gender) || res.gender || (isFemaleActor(actor) ? 'F' : 'M');
    voice = route.by_gender[gender];
  }

  const slot = `${actor}|${tag}${persona ? `|${persona}` : ''}`;
  const lock = opts.voiceLock?.[actor];
  if (tag === ANCHOR_TAG) voice = CHARON;
  else if (line.voice) voice = line.voice;
  else if (lock) voice = lock;
  else if (!voice) {
    voice = cast[slot];
    if (!voice) {
      const used = new Set(Object.entries(cast).filter(([k]) => k.split('|')[1] === tag).map(([, v]) => v));
      voice = route.voices.find((v) => !used.has(v)) || route.voices[Object.keys(cast).filter((k) => k.split('|')[1] === tag).length % route.voices.length];
    }
  }
  if (voice === CHARON && tag !== ANCHOR_TAG) {
    throw new Error(`${CHARON} is locked to ${ANCHOR_TAG} (line ${line.id || '?'} asked for ${tag})`);
  }
  cast[slot] = voice;
  if (line.style_instructions) style_en = `${style_en}; ${line.style_instructions}`;
  return {
    id: line.id, actor, emotion_tag: tag, alias_of: res.alias, persona, gender, inferred, voice,
    voice_locked: Boolean(lock) && tag !== ANCHOR_TAG && !line.voice,
    style_en, style_te, text: line.text, cues: line.cues || [],
    pad_ms: Number.isFinite(line.pad_ms) ? Number(line.pad_ms) : undefined, // a turn may ask for its own tail silence (the sign-off: 600 ms)
  };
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
/** Speech islands of a mono 16-bit WAV: runs of 20 ms frames within 28 dB of the loudest frame, joined across gaps shorter than `gapMs`.
 *  A stray sentence the model adds before or after the real line (the "It's good to be here!" artifact of the first animatic) shows up as a
 *  short island at an end of the turn, separated from the line by a long silence. Returns [{from, to}] in seconds. */
export function speechIslands(buf, gapMs = 900) {
  const i = wavInfo(buf);
  if (!i || i.bits !== 16) return [];
  const step = Math.max(1, Math.floor((i.rate * 20) / 1000));
  const frames = [];
  const total = i.dataBytes >> 1;
  for (let a = 0; a + step <= total; a += step) {
    let sum = 0;
    for (let j = 0; j < step; j += i.channels) { const v = buf.readInt16LE(i.dataOffset + 2 * (a + j)) / 32768; sum += v * v; }
    frames.push(10 * Math.log10(sum / Math.ceil(step / i.channels) + 1e-12));
  }
  const peak = Math.max(...frames, -90);
  const thr = Math.max(peak - 28, -60);
  const fs = step / i.rate / i.channels;
  const runs = [];
  frames.forEach((db, k) => {
    if (db < thr) return;
    const last = runs[runs.length - 1];
    if (last && (k - last.to) * fs * 1000 <= gapMs) last.to = k + 1; else runs.push({ from: k, to: k + 1 });
  });
  return runs.map((r) => ({ from: Number((r.from * fs).toFixed(2)), to: Number((r.to * fs).toFixed(2)) }));
}

/** Machine check of one generated turn for an added or missing sentence: a stranded short island at either end, or a speaking rate
 *  (Telugu letters per second of speech) outside what the voices produce (about 6-14). Returns null when nothing looks wrong. */
export function leakSuspect(buf, text) {
  const info = wavInfo(buf);
  if (!info) return null;
  const isl = speechIslands(buf);
  const total = info.seconds;
  const why = [];
  if (isl.length >= 2) {
    const first = isl[0]; const last = isl[isl.length - 1];
    const lead = first.to - first.from; const trail = last.to - last.from;
    if (lead < 2.5 && isl[1].from - first.to >= 0.9 && lead < 0.5 * (isl[isl.length - 1].to - isl[1].from)) why.push(`stray ${lead.toFixed(1)} s island at the start`);
    if (trail < 2.5 && last.from - isl[isl.length - 2].to >= 0.9 && trail < 0.5 * (isl[isl.length - 2].to - isl[0].from)) why.push(`stray ${trail.toFixed(1)} s island after a ${(last.from - isl[isl.length - 2].to).toFixed(1)} s silence at the end`);
  }
  const speech = isl.length ? isl[isl.length - 1].to - isl[0].from : total;
  const cps = speechChars(text) / Math.max(speech, 0.2);
  if (speechChars(text) >= 12 && (cps < 4.5 || cps > 17)) why.push(`speaking rate ${cps.toFixed(1)} letters/s (expected 6-14)`);
  return why.length ? why.join('; ') : null;
}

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
export /** A rate limit hits every key together (the free tier of the TTS model allows only a handful of requests per window, shared by the
 *  keys): wait as long as Google says ("retry in 11m25s", capped at 20 min, at least 30 s) and try the same turn again.
 *  Only a pure rate-limit failure waits; an auth error, a bad request or a network failure still throws at once. */
async function ttsLineWaiting(routed, opts, tries = 8) {
  for (let n = 1; ; n++) {
    try { return await ttsLine(routed, opts); } catch (e) {
      const limited = e instanceof AllKeysFailed && e.attempts.length > 0 && e.attempts.every((a) => Number(a.status) === 429);
      if (!limited || n >= tries) throw e;
      const told = e.attempts.map((a) => a.retryMs).filter(Boolean);
      const waitMs = Math.min(1_200_000, Math.max(30_000, told.length ? Math.min(...told) : 65_000));
      const perDay = e.attempts.some((a) => a.perDay) ? ' (Google reports a per-day limit on this tier)' : '';
      console.log(`  ${routed.id}: every key is rate-limited${perDay}, waiting ${Math.round(waitMs / 1000)} s (try ${n}/${tries - 1})`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
}

/** Models to try for one turn: the primary first, then the fallbacks in order, skipping any model already found capped in this run. */
export function modelOrder(primary, fallbacks = [], capped = new Set()) {
  return [primary, ...fallbacks].filter((m, i, a) => m && a.indexOf(m) === i && !capped.has(m));
}

/** A pure per-day cap (HTTP 429 from every key) of one model. Another model has its own bucket, so a fallback list keeps a run going
 *  while the main model is capped. The turn records which model really spoke it (manifest `model`), so a later run without
 *  --fallback-models regenerates exactly those turns with the primary model. */
async function ttsLineFallback(routed, { model, fallbacks, keys, capped }) {
  let last;
  for (const m of modelOrder(model, fallbacks, capped)) {
    try { return await ttsLine(routed, { model: m, keys }); } catch (e) {
      const limited = e instanceof AllKeysFailed && e.attempts.length > 0 && e.attempts.every((a) => Number(a.status) === 429);
      if (!limited) throw e;
      capped.add(m); last = e;
      console.log(`  ${routed.id}: ${m} is rate-limited for every key, trying the next model`);
    }
  }
  throw last ?? new Error('no TTS model left to try');
}

async function ttsLine(routed, { model = DEFAULT_TTS_MODEL, keys } = {}) {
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

/* ------------------------------------------------- transcript check (clipped endings) */

/** Telugu letters/marks only (U+0C00-0C7F), NFC, joiners removed: ASR spelling of English words and digits is ignored. */
export function teluguCore(text) {
  return [...String(text || '').normalize('NFC').replace(/[‌‍]/g, '')].filter((c) => /[ఀ-౿]/.test(c)).join('');
}
function lcsLen(a, b) {
  if (!a.length || !b.length) return 0;
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = [0];
    for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[b.length];
}
/**
 * Expected script text vs what Gemini heard. `coverage` = share of the expected Telugu letters found in order in the
 * transcript (extra words in the transcript do not hurt); `tail_coverage` = the same for the last ~16 letters against
 * the transcript's last 2K+12 letters. A low tail with a fine total = the last word(s) were not spoken (clipped).
 */
export function compareTranscript(expected, transcript) {
  const exp = teluguCore(String(expected || '').replace(/\[[^\]]*\]|<[^>]*>/g, ' '));
  const got = teluguCore(transcript);
  if (!exp.length) return { verdict: 'n/a', coverage: null, tail_coverage: null, note: 'no Telugu letters in the script line' };
  const cov = lcsLen(exp, got) / exp.length;
  const k = Math.min(16, exp.length);
  const tailExp = [...exp].slice(-k).join('');
  const tailGot = [...got].slice(-(2 * k + 12)).join('');
  const tcov = lcsLen(tailExp, tailGot) / k;
  let verdict = 'ok';
  if (cov < 0.5 || tcov < 0.5) verdict = 'CLIPPED?';
  else if (cov < 0.75 || tcov < 0.7) verdict = 'CHECK';
  return { verdict, coverage: Number(cov.toFixed(2)), tail_coverage: Number(tcov.toFixed(2)) };
}
/** Extra speech check (coverage only measures the expected text): a transcript with clearly more words than the script line
 *  means the model said something that was not written (e.g. an English sentence tacked onto the end). Heuristic, machine only. */
export function extraWords(expected, transcript) {
  const words = (t) => String(t || '').replace(/\[[^\]]*\]|<[^>]*>/g, ' ').split(/[\s.,!?;:\u2014\u2013\-"'()]+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const e = words(expected).length; const g = words(transcript).length;
  const latin = words(transcript).filter((w) => /^[A-Za-z']{3,}$/.test(w)).length;
  const extra = g - e;
  return { expected_words: e, heard_words: g, extra, latin_words: latin, flag: e > 0 && extra >= 3 && g / e > 1.25 };
}
const TRANSCRIBE_PROMPT =
  'Transcribe this audio exactly as spoken. It is Telugu: write Telugu words in Telugu script and English technical words ' +
  '(for example PixelLab, ZArchiver, PNG) in English letters. Output only the transcript, no notes, no translation. ' +
  'Do not repair or complete a sentence: if the speech stops in the middle of a word, write only what is audible. ' +
  'Always write Telugu in Telugu script, never in English letters. If anything is spoken that is a full English sentence or phrase ' +
  '(not a Telugu sentence with an English technical word in it), write it in English inside [EN: ...] so it can be found.';
/** Send one WAV to Gemini and return its transcript. */
export async function transcribeWav(buf, { model = DEFAULT_TEXT_MODEL, keys } = {}) {
  const body = { contents: [{ role: 'user', parts: [{ inline_data: { mime_type: 'audio/wav', data: buf.toString('base64') } }, { text: TRANSCRIBE_PROMPT }] }] };
  const r = await apiRequest(`models/${model}:generateContent`, { body, keys });
  return { text: (r.json?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text || '').join('').trim(), key: r.key };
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
    { id: 'S1', actor: 'A', emotion_tag: 'SAD_HEARTBROKEN', text: '[sigh] ఇక నా వల్ల కాదురా... నేను ఇప్పటికి ఈ డిజైనింగ్ వదిలేస్తున్నాను...' },
    { id: 'S2', actor: 'B', emotion_tag: 'EMPATHY_SUPPORT', text: 'ఆ... ఎందుకు వదిలేస్తున్నావు? ఏంటి కారణం? నీకేంటి సమస్య? చెప్పు - నీ సమస్య నేను తీరుస్తాను!' },
    { id: 'S3', actor: 'H', emotion_tag: 'REGULAR_ANCHOR', text: 'ఈరోజు PixelLab లో క్యాలెండర్ ఎలా ఎడిట్ చేయాలో స్టెప్ బై స్టెప్ చూద్దాం.' },
    { id: 'S4', actor: 'F', emotion_tag: 'FEMALE_INTERFERENCE', persona: 'STRICT', text: 'ఆగండి! లేయర్ లాక్ చేయకుండా ఎడిట్ చేశారా? మళ్ళీ మొదటి నుంచి చేయండి.' },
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
  console.log('id      | actor    | EMOTION_TAG          | voice      | persona/gender | how');
  for (const r of routed) {
    const extra = r.persona || r.gender || '-';
    const how = [r.inferred ? 'inferred' : 'explicit tag', r.alias_of ? `alias of ${r.alias_of}` : '', r.voice_locked ? 'voice_lock' : ''].filter(Boolean).join(', ');
    console.log(`${String(r.id).padEnd(7)} | ${r.actor.padEnd(8)} | ${r.emotion_tag.padEnd(20)} | ${r.voice.padEnd(10)} | ${extra.padEnd(14)} | ${how}`);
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
    case 'routes': { // machine-readable snapshot for video/engine/rivalry/engine.py (routes.json)
      console.log(JSON.stringify({ routes: ROUTES, aliases: TAG_ALIASES, anchor_tag: ANCHOR_TAG, anchor_voice: CHARON }, null, 1));
      break;
    }
    case 'voices':
    case 'matrix': {
      for (const [tag, r] of Object.entries(ROUTES)) {
        console.log(`${tag.padEnd(20)} ${r.voices.join(' / ').padEnd(26)} ${r.locked ? '[LOCKED] ' : ''}${r.use}`);
        if (r.by_gender) console.log(`${''.padEnd(20)} male ${r.by_gender.M} / female ${r.by_gender.F}`);
        for (const [pn, p] of Object.entries(r.personas || {})) console.log(`${''.padEnd(20)} persona ${pn.padEnd(8)} ${p.voice.padEnd(8)} ${p.use}`);
      }
      console.log('aliases (v1 names): ' + Object.entries(TAG_ALIASES).map(([k, v]) => `${k}->${v.tag}${v.persona ? '/' + v.persona : ''}${v.gender ? '/' + v.gender : ''}`).join(', '));
      break;
    }
    case 'route': {
      const cast = {};
      const skitR = loadSkit(pos[1]);
      const routed = skitR.lines.map((l) => routeLine(l, cast, { voiceLock: skitR.voice_lock }));
      printRoutes(routed);
      break;
    }
    case 'tts': {
      const text = String(flags.text || '');
      if (!text) throw new Error('usage: tts --text "..." [--emotion TAG] [--actor A] [--persona STRICT|WITTY|SHOP|CURIOUS] [--gender M|F] [--voice Name] [--out file.wav] [--model m] [--key N]');
      const routed = routeLine({ id: 'tts', actor: flags.actor || 'A', emotion_tag: flags.emotion, voice: flags.voice, persona: flags.persona, gender: flags.gender, text }, {});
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
      const routed = skit.lines.map((l) => routeLine(l, cast, { voiceLock: skit.voice_lock }));
      printRoutes(routed);
      if (flags['dry-run']) break;
      const padMs = Number(flags['pad-ms'] ?? 300);
      const manFile = path.join(outDir, 'manifest.json');
      // --resume keeps finished turns whose id, voice, tag and text are unchanged (the manifest is written after every turn)
      // --only id,id regenerates just those turns and keeps the rest of an existing manifest
      let old = [];
      try { old = JSON.parse(fs.readFileSync(manFile, 'utf8')); } catch { /* none */ }
      const only = flags.only ? new Set(String(flags.only).split(',')) : null;
      const padOf = (r) => r.pad_ms ?? padMs;
      const fallbacks = String(flags['fallback-models'] || '').split(',').map((x) => x.trim()).filter(Boolean);
      const accepted = new Set([model, ...fallbacks]);
      const capped = new Set();
      const same = (o, r) => o && o.voice === r.voice && o.emotion_tag === r.emotion_tag && o.text === r.text && accepted.has(o.model) &&
        o.pad_ms === padOf(r) && fs.existsSync(o.wav);
      const byId = new Map(old.map((o) => [o.id, o]));
      const manifest = [];
      for (const r of routed) {
        const prev = byId.get(r.id);
        if ((flags.resume || only) && same(prev, r) && !(only && only.has(r.id))) { manifest.push(prev); console.log(`  ${r.id}: kept (${prev.seconds} s)`); continue; }
        if (only && !only.has(r.id) && prev) { manifest.push(prev); console.log(`  ${r.id}: kept (not in --only)`); continue; }
        const gen = () => (fallbacks.length
          ? ttsLineFallback(r, { model, fallbacks, keys: pick(flags), capped })
          : ttsLineWaiting(r, { model, keys: pick(flags) }, Number(flags['wait-tries'] ?? 8)));
        let t = await gen(); let leak = leakSuspect(t.wav, r.text);
        for (let again = 1; leak && again <= 2; again++) {   // a stray sentence or a wrong speaking rate: take the line again (at most twice)
          console.log(`  ${r.id}: suspected added/missing speech (${leak}); generating again (${again}/2)`);
          const t2 = await gen(); const leak2 = leakSuspect(t2.wav, r.text);
          if (!leak2 || again === 2) { t = t2; leak = leak2; break; }
        }
        const file = path.join(outDir, `${r.id}.wav`);
        const tail = tailStats(t.wav);
        const wav = padSilence(t.wav, padOf(r));
        writeAtomic(file, wav);
        const row = {
          id: r.id, actor: r.actor, emotion_tag: r.emotion_tag, persona: r.persona, gender: r.gender, voice: r.voice, voice_locked: r.voice_locked, model: t.model, fallback_model: t.model !== model || undefined, backend: t.backend,
          speech_seconds: Number(t.seconds.toFixed(3)), seconds: Number(wavInfo(wav).seconds.toFixed(3)), pad_ms: padOf(r),
          chars_per_sec: Number((speechChars(t.transcript) / t.seconds).toFixed(1)),
          ...tail, tail_check: tail && tail.tail50_db > -40 ? 'LISTEN: speech ends loud (possible clipped last syllable)' : 'ok', leak_check: leak ? `SUSPECT: ${leak}` : 'ok',
          key: t.key.label, sha256: crypto.createHash('sha256').update(wav).digest('hex'), wav: file, text: r.text,
        };
        manifest.push(row);
        writeAtomic(manFile, JSON.stringify([...manifest, ...routed.slice(manifest.length).map((x) => byId.get(x.id)).filter(Boolean)], null, 1));
        console.log(`  ${r.id}: ${r.voice} (${r.emotion_tag}) speech ${row.speech_seconds} s (+${padOf(r)} ms pad), ${row.chars_per_sec} chars/s, tail ${row.tail50_db} dB ${row.tail_check}, key ${row.key}`);
      }
      writeAtomic(manFile, JSON.stringify(manifest, null, 1));
      const total = manifest.reduce((a, m) => a + m.seconds, 0);
      console.log(`manifest: ${manifest.length} turn(s), ${total.toFixed(1)} s of audio incl. ${padMs} ms pads -> ${manFile}`);
      break;
    }
    case 'verify': {
      const target = pos[1];
      if (!target) throw new Error('usage: verify <tts dir | manifest.json> [--only id,id] [--model m] [--key N]');
      const man = fs.statSync(target).isDirectory() ? path.join(target, 'manifest.json') : target;
      const rows = JSON.parse(fs.readFileSync(man, 'utf8'));
      const only = flags.only ? new Set(String(flags.only).split(',')) : null;
      const model = String(flags.model || DEFAULT_TEXT_MODEL);
      const report = [];
      for (const row of rows) {
        if (only && !only.has(row.id)) continue;
        const file = fs.existsSync(row.wav) ? row.wav : path.join(path.dirname(man), `${row.id}.wav`);
        const t = await transcribeWav(fs.readFileSync(file), { model, keys: pick(flags) });
        const c = compareTranscript(row.text, t.text);
        const xw = extraWords(row.text, t.text);
        if (/\[EN:/i.test(t.text)) { c.verdict = 'ENGLISH!'; c.english = (t.text.match(/\[EN:[^\]]*\]/gi) || []).join(' '); }
        else if (xw.flag && c.verdict === 'ok') c.verdict = 'EXTRA?';
        c.extra_words = xw;
        const tail = [...teluguCore(t.text)].slice(-18).join('');
        report.push({ id: row.id, ...c, heard_tail: tail, transcript: t.text, key: t.key.label });
        console.log(`  ${String(row.id).padEnd(7)} ${c.verdict.padEnd(9)} coverage ${c.coverage} tail ${c.tail_coverage}  ...${tail}`);
      }
      const out = path.join(path.dirname(man), 'verify.json');
      writeAtomic(out, JSON.stringify(report, null, 1));
      const bad = report.filter((r) => r.verdict === 'CLIPPED?' || r.verdict === 'EXTRA?' || r.verdict === 'ENGLISH!').length;
      const chk = report.filter((r) => r.verdict === 'CHECK').length;
      console.log(`verified ${report.length} WAV(s) with ${model}: ${report.length - bad - chk} ok, ${chk} CHECK, ${bad} CLIPPED?/EXTRA? -> ${out}`);
      console.log('Note: a Gemini transcript is a machine check of the ending, not listening; a person must still listen.');
      if (bad) process.exitCode = 2;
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
  routes                       the same matrix as JSON (snapshot for video/engine/rivalry/routes.json)
  route [skit.json]            dry-run routing (no network); built-in 4-line sample without a file
  tts --text "..." [--emotion TAG --actor A --voice V --out f.wav --model m]
  skit [skit.json] [--dry-run --resume --only id,id --out dir --model m --fallback-models m1,m2 --pad-ms 300]   one WAV per line + manifest.json (tail check, silent pad;
                               skit.voice_lock {actor: voice} pins an actor to one voice except on REGULAR_ANCHOR)
  verify <dir|manifest.json> [--only id,id]   transcribe every WAV with ${DEFAULT_TEXT_MODEL} and flag clipped endings
TTS default model: ${DEFAULT_TTS_MODEL}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main().catch((e) => { console.error(`ERROR: ${e.message}`); process.exit(1); });
