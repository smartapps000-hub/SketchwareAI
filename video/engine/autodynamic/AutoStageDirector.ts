// Engine 4, AutoStageDirector (pure logic): open-floor seating, speaker / listener scale, Tom-and-Jerry antics, camera effects and the
// strictly one-line kinetic captions. The React side lives in RivalryStage.tsx and AutoStageParts.tsx; everything here is plain functions
// so tests/test-stage-director.cjs can check it without a browser.
export type ActorId = 'A' | 'B' | 'S' | 'F';
export const SEAT_ORDER: ActorId[] = ['A', 'B', 'F', 'S'];
export const FLOOR_Y = 905;
export const SPEAKER_SCALE = 1.0;
export const LISTENER_SCALE = 0.85;
export const DEMO_LISTENER_SCALE = 0.66;   // three people squeeze into the half the phone leaves free: the two listeners stand smaller
export const CANVAS = { w: 1920, h: 1080 };

export type Placement = { x: number; scale: number };

/** Seats along the open floor. Story scenes spread the cast over [lo, hi]; demo scenes squeeze it into the side the phone leaves free. */
export function seats(present: ActorId[], area: [number, number], reverse = false): Record<string, number> {
  const order = SEAT_ORDER.filter((a) => present.includes(a));
  if (reverse) order.reverse();   // demo scenes with the phone on the left: the teacher (S) stands nearest the phone
  const out: Record<string, number> = {};
  const w = (area[1] - area[0]) / Math.max(1, order.length);
  order.forEach((a, i) => { out[a] = Math.round(area[0] + w * (i + 0.5)); });
  return out;
}

/** The free area (x range) for the characters. phone: which side the phone is on; chips: a chip column on the right of a story scene. */
export function characterArea(phone: 'left' | 'right' | null, chips: boolean): [number, number] {
  if (phone === 'left') return [1010, 1830];
  if (phone === 'right') return [100, 900];
  return chips ? [160, 1260] : [180, 1740];
}

/** x of the chip column (left edge) and its width, so chips never meet a character or the phone. */
export function chipColumn(phone: 'left' | 'right' | null): { x: number; w: number } {
  if (phone === 'left') return { x: 560, w: 420 };
  if (phone === 'right') return { x: 930, w: 420 };
  return { x: 1330, w: 520 };
}

export const scaleFor = (speaking: boolean) => (speaking ? SPEAKER_SCALE : LISTENER_SCALE);

/** Smooth 0..1 */
export const ss = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
export type AnticKind = 'nudge' | 'face_push' | 'slip' | 'jump' | 'none';
const KINDS: AnticKind[] = ['nudge', 'face_push', 'slip', 'jump'];

/** One antic for a listener during a turn: which kind, when (0..1 of the turn's speech) and how long (seconds). Deterministic per ids. */
export function planAntic(sceneId: string, actor: string, turnId: string): { kind: AnticKind; at: number; secs: number } {
  const h = hash(`${sceneId}:${actor}:${turnId}`);
  if (h % 5 === 0) return { kind: 'none', at: 0, secs: 0 };
  return { kind: KINDS[h % KINDS.length], at: 0.32 + ((h >> 3) % 40) / 100, secs: 0.7 + ((h >> 7) % 4) * 0.1 };
}

export type Pose = { dx: number; dy: number; rot: number; sx: number; sy: number };
export const NEUTRAL: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };

/** The pose offset of an antic at progress u (0..1). dir = +1 when the speaker is to the right of the listener, -1 to the left. */
export function anticPose(kind: AnticKind, u: number, dir: number): Pose {
  if (u <= 0 || u >= 1 || kind === 'none') return NEUTRAL;
  const bell = Math.sin(Math.PI * u);
  switch (kind) {
    case 'nudge': {   // lean toward the speaker, a quick elbow bump, back
      const bump = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 2.2))) ;
      return { dx: dir * 46 * bump, dy: 0, rot: dir * 4 * bump, sx: 1 - 0.03 * bump, sy: 1 + 0.03 * bump };
    }
    case 'face_push': {   // a face-first shove toward the speaker's side, squashing
      const push = bell * bell;
      return { dx: dir * 70 * push, dy: -10 * push, rot: dir * 9 * push, sx: 1 + 0.08 * push, sy: 1 - 0.05 * push };
    }
    case 'slip': {   // feet go, a drop and a bounce back
      const fall = u < 0.45 ? ss(u / 0.45) : 1 - ss((u - 0.45) / 0.55);
      return { dx: -dir * 14 * fall, dy: 34 * fall, rot: -dir * 16 * fall, sx: 1 + 0.05 * fall, sy: 1 - 0.07 * fall };
    }
    case 'jump': {   // a hop of surprise
      const hop = Math.abs(Math.sin(Math.PI * u));
      return { dx: 0, dy: -62 * hop, rot: 0, sx: 1 - 0.04 * hop, sy: 1 + 0.06 * hop };
    }
  }
}

/** Jump for joy loop (the finale): u = seconds. */
export function joyPose(secs: number, phase = 0): Pose {
  const k = (secs * 1.7 + phase) % 1;
  const hop = Math.abs(Math.sin(Math.PI * k));
  const land = k > 0.9 || k < 0.1 ? 1 : 0;
  return { dx: 0, dy: -86 * hop, rot: Math.sin(secs * 5.1 + phase * 6) * 3.2, sx: 1 + 0.05 * land - 0.03 * hop, sy: 1 - 0.06 * land + 0.05 * hop };
}

/** Walk-in: x from `from` to `to` over `secs`, with a footstep bob. Returns {x, bob}. */
export function walkIn(from: number, to: number, t: number, secs: number): { x: number; bob: number; done: boolean } {
  const u = ss(t / secs);
  return { x: from + (to - from) * u, bob: t >= secs || t < 0 ? 0 : Math.abs(Math.sin(t * 9.5)) * -16, done: t >= secs };
}

export type CamFx = { kind: string; f: number; dur_f: number };
export type Cam = { scale: number; dx: number; dy: number; flash: number };
/** Camera punch for the cue plan (snap_zoom, reaction_cut) and the flashback shake. `shake` = the scene start frame when it shakes. */
export function camAt(fx: CamFx[], frame: number, shakeFrom: number | null, fps: number): Cam {
  let scale = 1, flash = 0, dx = 0, dy = 0;
  for (const e of fx) {
    const u = (frame - e.f) / e.dur_f;
    if (u < 0 || u > 1) continue;
    if (e.kind === 'snap_zoom') scale *= 1 + 0.05 * Math.sin(Math.PI * u);
    if (e.kind === 'reaction_cut') { scale *= 1 + 0.035 * Math.sin(Math.PI * Math.min(1, u * 1.6)); flash = Math.max(flash, 1 - u); }
  }
  if (shakeFrom !== null) {
    const t = (frame - shakeFrom) / fps;
    if (t >= 0 && t < 0.7) { const a = 1 - t / 0.7; dx = Math.sin(t * 61) * 7 * a; dy = Math.cos(t * 47) * 5 * a; }
  }
  return { scale, dx, dy, flash };
}

/* ------------------------------------------------------------------ strictly one caption line at a time */

export type CapWord = { te: string; roman: string; start_f: number; end_f: number };
export type CapLine = { start_f: number; end_f: number; words: CapWord[] };

/** Rough width of a caption word in px (Plus Jakarta Sans is about 0.57 em per Latin letter). */
export const wordWidth = (w: string, px: number) => Math.max(1, w.replace(/[^A-Za-z0-9]/g, '').length) * px * 0.58 + w.replace(/[A-Za-z0-9]/g, '').length * px * 0.3;

/** Greedy line breaking of one turn's words into lines no wider than maxW at `px`; each line lives from its first word to the next line's first word. */
export function captionLines(words: CapWord[], maxW: number, px: number, turnEnd: number): CapLine[] {
  const lines: CapLine[] = [];
  let cur: CapWord[] = []; let w = 0; const gap = px * 0.3;
  for (const x of words) {
    const ww = wordWidth(x.roman, px);
    if (cur.length && w + gap + ww > maxW) { lines.push({ start_f: cur[0].start_f, end_f: 0, words: cur }); cur = []; w = 0; }
    cur.push(x); w += (cur.length > 1 ? gap : 0) + ww;
  }
  if (cur.length) lines.push({ start_f: cur[0].start_f, end_f: 0, words: cur });
  lines.forEach((l, i) => { l.end_f = i + 1 < lines.length ? lines[i + 1].start_f : turnEnd; });
  return lines;
}

/** The one line to show at frame f (null between lines of different turns). */
export function lineAt(lines: CapLine[], f: number, lead = 6): CapLine | null {
  for (let i = lines.length - 1; i >= 0; i--) if (f >= lines[i].start_f - lead) return f < lines[i].end_f + 6 ? lines[i] : null;
  return null;
}

/** Chip stacking: the i-th visible chip's top (px) in a column that starts at y0. */
export const chipTop = (i: number, y0 = 190, step = 104) => y0 + i * step;

/** Which seats a scene needs: the speakers of its turns, plus who the script keeps on the floor (hook and payoff: A and B). */
export function presentActors(sceneKind: string, turnActors: string[], enter?: string): ActorId[] {
  const set = new Set<string>(turnActors.filter((a) => a !== 'H'));
  if (sceneKind === 'hook') set.add('A');   // v1.7.0: Chitti is not on the floor until he steps in beside Editor A (stage.enter 'B' at the comfort line)
  if (sceneKind === 'payoff' || sceneKind === 'outro') { set.add('A'); set.add('B'); }
  if (sceneKind === 'situation' || sceneKind === 'demo') set.add('A');
  if (sceneKind === 'demo') set.add('B');   // v1.6.0: during a tutorial Editor A and Chitti listen and react at the side while Samba teaches
  if (sceneKind === 'situation' || sceneKind === 'demo' || sceneKind === 'payoff' || sceneKind === 'outro') set.add('S');
  if (sceneKind === 'hook' && !enter) { /* Samba is not there yet in the first hook scenes */ }
  return SEAT_ORDER.filter((a) => set.has(a));
}

/* ------------------------------------------------------------------ effects, factory and camera planning (v1.6.0)
 * Pure functions behind engine/autodynamic/EffectOverlays.tsx, Factory.tsx, Teardown.tsx, Tinycharts.tsx and SeeCodeFlow.tsx. The names of the six
 * overlays (spotlight, todo, apple-toggles, glass-widgets, orbit, match-cut) and of the diagram / 3D / chart modules (Factory, Teardown, Anatomy,
 * Tinycharts, SeeCode, Anima) are patterns the owner asked for: every one is an ORIGINAL implementation written for this engine (nothing is copied
 * from a product or a library of that name). */
export type EffectKind = 'spotlight' | 'todo' | 'toggles' | 'glass_widgets' | 'orbit' | 'match_cut';
export const EFFECT_KINDS: EffectKind[] = ['spotlight', 'todo', 'toggles', 'glass_widgets', 'orbit', 'match_cut'];

/** 0..1 ease with a given length in frames (smoothstep). */
export const easeFrames = (frame: number, from: number, len: number) => ss((frame - from) / Math.max(1, len));

/** Scenes whose rasa is a crisis: the factory's urgent tickets glow red / amber (1 = full crisis, 0 = calm, tickets green). */
export const CRISIS_RASA: Record<string, number> = { karuna: 0.7, raudra: 1, bhayanaka: 1, bibhatsa: 0.85 };
export const crisisLevel = (rasa?: string): number => (rasa ? CRISIS_RASA[rasa] ?? 0 : 0);

/** The spotlight: how far the studio is dimmed around the speaker (0..SPOT_DIM). It rises 0.2 s before the line and falls 0.35 s after it, so
 *  it follows the speaker without a hard cut. Never darker than SPOT_DIM: the off-white studio and the bare caption stay readable. */
export const SPOT_DIM = 0.3;
export function spotlightWeight(frame: number, speech: { start: number; end: number }[], fps: number): number {
  let w = 0;
  for (const s of speech) w = Math.max(w, easeFrames(frame, s.start - 0.2 * fps, 0.2 * fps) * (1 - easeFrames(frame, s.end, 0.35 * fps)));
  return w;
}

/** A live checklist: row i is ticked once its frame has passed; k is the 0..1 progress of the tick's draw-on (0.35 s). */
export function todoState(starts: number[], frame: number, fps: number): { on: boolean; k: number }[] {
  return starts.map((f) => ({ on: frame >= f, k: easeFrames(frame, f, 0.35 * fps) }));
}

/** An iOS-style toggle: knob position 0..1 with a small overshoot (spring-like) over 0.4 s after the switch frame. */
export function toggleProgress(frame: number, at: number, fps: number): number {
  const u = (frame - at) / (0.4 * fps);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return Math.min(1.06, 1 - Math.pow(1 - u, 3) + 0.06 * Math.sin(Math.PI * u));
}

/** Items circling a centre (orbit): index i of n at time t seconds; returns screen offset, a 0..1 depth (1 = in front) and a scale. */
export function orbitPos(i: number, n: number, t: number, rx: number, ry: number, secsPerTurn = 14): { x: number; y: number; depth: number; scale: number } {
  const a = (2 * Math.PI * i) / n + (2 * Math.PI * t) / secsPerTurn;
  const depth = (Math.sin(a) + 1) / 2;
  return { x: Math.cos(a) * rx, y: Math.sin(a) * ry * 0.38 - depth * 6, depth, scale: 0.72 + 0.28 * depth };
}

/** The match-cut keeps its keyword locked while the picture behind it dissolves. The dissolve is SOFT: never shorter than MATCH_CUT_MIN_S
 *  (the owner asked for no fast cuts, 16 Dec 2026, which overrides the "fast" of the effect's original brief). Returns the veil opacity 0..1. */
export const MATCH_CUT_MIN_S = 0.6;
export function matchCutVeil(frame: number, at: number, fps: number, secs = 1.0): number {
  const len = Math.max(MATCH_CUT_MIN_S, secs) * fps, u = (frame - at) / len;
  return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2;
}

/** Position along a closed polyline at distance d (a worker walking between stations). Returns x, y and the walking direction (+1 / -1 in x). */
export function pathAt(pts: [number, number][], d: number): { x: number; y: number; dir: number; seg: number } {
  const n = pts.length; const lens = pts.map((p, i) => Math.hypot(pts[(i + 1) % n][0] - p[0], pts[(i + 1) % n][1] - p[1]));
  const total = lens.reduce((a, b) => a + b, 0); let r = ((d % total) + total) % total;
  for (let i = 0; i < n; i++) {
    if (r <= lens[i]) { const q = pts[(i + 1) % n], p = pts[i], u = lens[i] ? r / lens[i] : 0; return { x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u, dir: q[0] >= p[0] ? 1 : -1, seg: i }; }
    r -= lens[i];
  }
  return { x: pts[0][0], y: pts[0][1], dir: 1, seg: 0 };
}

/** Pulse (0..1) of a glowing job ticket: faster and deeper the higher the crisis level. */
export const ticketPulse = (t: number, level: number, phase = 0): number => (level <= 0 ? 0 : 0.5 + 0.5 * Math.sin(t * (3.2 + 4.2 * level) + phase)) * level;

/** The three ways Madam scolds (owner, 16 Dec 2026: three different ways, never a date). Each is a body-language plan for her plate and a camera plan. */
export type ScoldKind = 'insult' | 'growl' | 'aggressive';
export type ScoldMotion = { lean: number; lunge: number; rot: number; sx: number; sy: number; shakeX: number };
/** u = seconds since her line started, level = measured loudness 0..1, dir = +1 when Editor A stands to her right. */
export function scoldMotion(kind: ScoldKind | undefined, u: number, level: number, dir: number): ScoldMotion {
  const z: ScoldMotion = { lean: 0, lunge: 0, rot: 0, sx: 1, sy: 1, shakeX: 0 };
  if (!kind) return z;
  if (kind === 'insult') {   // cold: upright, a slow contemptuous sway like a waved finger, a head-back tilt, a creeping step toward him
    return { ...z, lean: -2 * dir + Math.sin(u * 1.7) * 2.4, lunge: dir * 26 * ss(u / 5), rot: Math.sin(u * 1.7) * 1.4, sy: 1.012 };
  }
  if (kind === 'growl') {    // clipped jabs toward him on every syllable, a low tremble on the first words, a hard bark-lunge at the end
    const tremble = u < 0.9 ? Math.sin(u * 140) * 1.8 * (1 - u / 0.9) : 0;
    return { ...z, lean: dir * (3 + 7 * level), lunge: dir * (14 * level), rot: dir * 2.5 * level, sx: 1 + 0.02 * level, sy: 1 - 0.015 * level, shakeX: tremble };
  }
  // aggressive: storms in, grows with every sentence, fists of motion, a loud shake
  const rampUp = ss(u / 2.5);
  return { lean: dir * (4 + 6 * level) * rampUp, lunge: dir * (30 * rampUp + 22 * level), rot: dir * (1.2 + 2.2 * level), sx: 1 + 0.05 * rampUp + 0.015 * level, sy: 1 + 0.05 * rampUp, shakeX: Math.sin(u * 55) * 3 * level };
}

/** How Editor A flinches from Madam while she scolds him (a listener reaction, 0..1 = how hard). */
export const flinch = (kind: ScoldKind | undefined, level: number): number => (kind === 'aggressive' ? 0.6 + 0.4 * level : kind === 'growl' ? 0.35 + 0.3 * level : kind === 'insult' ? 0.15 : 0);

/** Camera push-in (a 75-85 mm close-up feel): scale about the speaker's head. cry / insult creep in slowly, growl snaps in, aggressive lunges. */
export type PushKind = 'cry' | ScoldKind;
export function pushScale(kind: PushKind | undefined, u: number): number {
  if (!kind) return 1;
  const k = ss(u);
  switch (kind) {
    case 'cry': return 1 + 0.34 * k;
    case 'insult': return 1 + 0.26 * k;
    case 'growl': return 1 + 0.28 * ss(u * 2.2);
    case 'aggressive': return 1 + 0.14 * ss(u * 3) + 0.04 * Math.sin(u * 40) * (1 - k * 0.5);
  }
}
/** The seats of a hook scene with Madam: she stands between Editor A and the door (right edge), Chitti on A's other side. */
export const MADAM_DOOR_X = 1640;


/* ------------------------------------------------------------------ v1.7.0: shop-floor blocking, camera shots, walk-forward (owner's realism overhaul, 16 Dec 2026)
 * Pure functions behind RivalryStage.tsx; unit-tested in tests/test-stage-director.cjs. No rotation anywhere: a camera is a scale plus a translation,
 * a walk is a translation plus a depth scale plus a vertical step bounce. */

/** Seats on the print-shop floor: Editor A at the left with Chitti close beside him (centres PAIR_GAP apart: the bodies overlap), Madam and Samba on the
 * right of them, so the right-centre of the picture stays open for the chat bubble and the receipt (INSERT_X is the first x an insert may use). */
export const SHOP_X = { A: 470, PAIR_GAP: 196, F_WITH_PAIR: 930, F_ALONE: 780, S_WITH_F: 1230, S_ALONE: 1020 } as const;
export const INSERT_X = 1090;
export function shopSeats(present: ActorId[]): Record<string, number> {
  const has = (a: ActorId) => present.includes(a);
  const out: Record<string, number> = {};
  if (has('A')) out.A = SHOP_X.A;
  if (has('B')) out.B = has('A') ? SHOP_X.A + SHOP_X.PAIR_GAP : SHOP_X.A;
  if (has('F')) out.F = has('B') ? SHOP_X.F_WITH_PAIR : SHOP_X.F_ALONE;
  if (has('S')) out.S = has('F') ? SHOP_X.S_WITH_F : SHOP_X.S_ALONE;
  return out;
}

/** A camera as `screen = s * world + t` (so a blend of two cameras is a real pan + zoom). */
export type CamXf = { s: number; tx: number; ty: number };
export const CAM_WIDE: CamXf = { s: 1, tx: 0, ty: 0 };
export type ShotKind = 'wide' | 'two' | 'close';
/** Focal lengths in the owner's words: close ~ 85 mm waist-up on one person, two ~ 50-70 mm on a pair, wide = the whole floor. */
export const SHOT_ZOOM: Record<ShotKind, number> = { wide: 1, two: 1.85, close: 2.15 };
export const SHOT_HEAD_Y: Record<ShotKind, number> = { wide: 0, two: 120, close: 70 };   // where the top of the head lands on the screen
/** A camera framing `focusX` (world x) at screen x `screenX`, the head top (world y = FLOOR_Y - baseH) at SHOT_HEAD_Y. */
export function shotCam(kind: ShotKind, focusX: number, screenX: number, baseH = 680): CamXf {
  if (kind === 'wide') return CAM_WIDE;
  const s = SHOT_ZOOM[kind];
  return { s, tx: screenX - s * focusX, ty: SHOT_HEAD_Y[kind] - s * (FLOOR_Y - baseH) };
}
export const blendCam = (a: CamXf, b: CamXf, u: number): CamXf => ({ s: a.s + (b.s - a.s) * u, tx: a.tx + (b.tx - a.tx) * u, ty: a.ty + (b.ty - a.ty) * u });
/** A slow push-in on a wide / two shot: 1 -> 1 + amount over the scene (owner: subtle 3-5 %). Zoom about the screen point (px, py). */
export function pushCam(base: CamXf, u: number, amount = 0.04, px = 960, py = 540): CamXf {
  const k = 1 + amount * ss(u);
  return { s: base.s * k, tx: base.tx * k + px * (1 - k), ty: base.ty * k + py * (1 - k) };
}
/** Time (seconds) a camera takes to settle into the next scene's shot: eased, never a hard cut. */
export const CAM_EASE_S = 0.6;
/** Where on the screen the subject of a close shot is placed: the person on the left half of the floor goes to the left-centre, the other to the right. */
export const closeScreenX = (focusX: number) => (focusX < 700 ? 700 : 1180);

/** Walking forward from far (the counter) to near: x, depth 0..1 (a depth scale of 0.74 -> 1 and a rise of the feet), and the step bounce. */
export const WALK_FAR_SCALE = 0.74;
export const WALK_FAR_LIFT = 78;   // px the feet are higher on the floor while far away
export function walkForward(t: number, secs: number, stepsPerSec = 2.2): { u: number; bob: number; depth: number; scale: number; lift: number; done: boolean } {
  const k = Math.min(1, Math.max(0, t / secs));
  const u = 1 - Math.pow(1 - k, 1.6);   // brisk start, a soft settle
  const done = t >= secs;
  const bob = done || t < 0 ? 0 : -Math.abs(Math.sin(Math.PI * stepsPerSec * t)) * 10 * (1 - 0.5 * k);
  return { u, bob, depth: u, scale: WALK_FAR_SCALE + (1 - WALK_FAR_SCALE) * u, lift: WALK_FAR_LIFT * (1 - u), done };
}
/** Chitti's arrival beside Editor A: a quick "turning toward him" squash (the logo head is never mirrored, so he turns by a narrowing of the body). */
export const turnSquash = (t: number, at: number, secs = 0.4): number => {
  const u = (t - at) / secs;
  return u <= 0 || u >= 1 ? 1 : 1 - 0.14 * Math.sin(Math.PI * u);
};
/** The comforting pat of Chitti's raised hand on Editor A's shoulder while he speaks: a small push toward A (px) and a touch downward (px). Zero when silent. */
export function patMotion(t: number, level: number, dir: number): { dx: number; dy: number } {
  const beat = Math.max(0, Math.sin(t * 2.4 * Math.PI)) * Math.min(1, level * 1.4 + 0.15);
  return { dx: dir * beat * 7, dy: beat * 3 };
}
/** The warm rim light around the speaker while the spotlight effect runs (CSS drop-shadow; the plate keeps its own pixels). */
export const rimLight = (w: number): string | undefined => (w > 0.02 ? `drop-shadow(0 0 ${(6 + 10 * w).toFixed(1)}px rgba(255,176,96,${(0.7 * w).toFixed(2)})) drop-shadow(0 0 2px rgba(255,214,150,${(0.8 * w).toFixed(2)}))` : undefined);

/* ===================================================================== v1.8.0: the framed cast (owner, 16 Dec 2026)
 * Every character is a WAIST-UP picture inside a rounded studio card (a "motion-graphics frame"): no full-body standee on a floor, so no feet, trousers or
 * floating hands collide with the captions, nobody shrinks next to somebody else, and the PixelLab phone gets the screen. All numbers are design pixels of
 * a 1920 x 1080 canvas; a card is drawn in a 440 x 640 design box and scaled to its slot. */
export const CARD = { w: 440, h: 640, bottom: 852, gap: 40, minW: 250 } as const;
export const CAPTION_FADE_H = 194;   // the bottom 18 % of the frame fades into the light studio colour #F5F5F7 so dark clothes never sit under the captions

/** Width of the cards of a row of n in an area of the given width (all equal; never above 440, never below 250 design px). */
export function cardWidth(n: number, areaW: number): number {
  return Math.max(CARD.minW, Math.min(CARD.w, Math.floor((areaW - (n - 1) * CARD.gap) / Math.max(1, n))));
}

/** The centres of a row of cards, the group centred in `area` ([lo, hi] x), in seat order (reversed for a phone on the left). */
export function cardRow(present: ActorId[], area: [number, number], reverse = false): { x: Record<string, number>; w: number } {
  const order = SEAT_ORDER.filter((a) => present.includes(a));
  if (reverse) order.reverse();
  const n = order.length;
  const w = cardWidth(n, area[1] - area[0]);
  const total = n * w + (n - 1) * CARD.gap;
  const start = area[0] + (area[1] - area[0] - total) / 2;
  const x: Record<string, number> = {};
  order.forEach((a, i) => { x[a] = Math.round(start + w / 2 + i * (w + CARD.gap)); });
  return { x, w };
}

/** The x range cards may use: beside the phone, left of the chip column, clear of the chat / receipt inserts, or the whole width. */
export function cardArea(phone: 'left' | 'right' | null, chips: boolean, inserts: boolean): [number, number] {
  if (phone === 'left') return [1000, 1860];
  if (phone === 'right') return [60, 910];
  if (inserts) return [60, 1150];
  return chips ? [60, 1290] : [60, 1860];
}

/** Top edge (design y) of a card of width w. */
export const cardTop = (w: number) => CARD.bottom - CARD.h * (w / CARD.w);

export type PoseCtx = { start_f: number; tag: string; demo: boolean; celebrate: boolean };
const CHITTI_POOLS: Record<string, string[]> = {
  EMPATHY_SUPPORT: ['r02_open_palms', 'lapel'],
  COMEDIC_PLAYFUL: ['r02_thumbs', 'r02_idea', 'r02_happy'],
  CHALLENGING_RIVALRY: ['r02_point', 'r02_explain', 'present'],
  SAD_HEARTBROKEN: ['r02_neutral', 'lapel'],
  demo: ['phone', 'r02_point', 'present', 'r02_explain'],
  explain: ['present', 'r02_explain', 'lapel', 'r02_neutral'],
  celebrate: ['celebrate', 'r02_thumbs', 'r02_happy'],
};
/** Which pose cut-out an actor shows from each of his turns on (soft cross-fade between them). Humans have one clean pose each ('neutral'); Chitti cycles a pool
 * chosen by the line's emotion tag or the scene (demo, finale), never the same pose twice in a row. */
export function poseTimeline(actor: ActorId, turns: PoseCtx[]): { start_f: number; pose: string }[] {
  if (actor !== 'B') return [{ start_f: -1e9, pose: 'neutral' }];
  const out: { start_f: number; pose: string }[] = [{ start_f: -1e9, pose: 'r02_neutral' }];
  const used: Record<string, number> = {};
  let last = 'r02_neutral';
  for (const t of turns) {
    const poolKey = t.celebrate ? 'celebrate' : CHITTI_POOLS[t.tag] ? t.tag : t.demo ? 'demo' : 'explain';
    const pool = CHITTI_POOLS[poolKey];
    let i = (used[poolKey] = (used[poolKey] ?? -1) + 1);
    let pose = pool[i % pool.length];
    if (pose === last) { i += 1; used[poolKey] = i; pose = pool[i % pool.length]; }
    last = pose;
    out.push({ start_f: t.start_f, pose });
  }
  return out;
}

/** The pose (and the one before it, with the cross-fade progress 0..1) of an actor at `frame`. */
export function poseAt(tl: { start_f: number; pose: string }[], frame: number, fadeFrames: number): { cur: string; prev: string; u: number } {
  let i = 0;
  for (let k = 0; k < tl.length; k++) if (tl[k].start_f <= frame) i = k;
  const cur = tl[i].pose, prev = tl[Math.max(0, i - 1)].pose;
  return { cur, prev, u: i === 0 ? 1 : ss((frame - tl[i].start_f) / Math.max(1, fadeFrames)) };
}

/** The close crop of a human card (1 = waist-up, up to 1.28 = chest-up) for a line: emotional or scolding lines cut in closer, with a soft ease. */
export function closeCrop(tag: string, scold: boolean, secsSinceTurn: number): number {
  const emotional = scold || tag === 'SAD_HEARTBROKEN' || tag === 'CHALLENGING_RIVALRY' || tag === 'FEMALE_INTERFERENCE';
  return 1 + (emotional ? 0.28 : 0) * ss(secsSinceTurn / 0.35);
}

/** Breathing of a card: 1.00 -> 1.015, slower and a hair deeper while the character speaks. */
export const breathScale = (t: number, seed: number, speaking: number) => 1 + (0.005 + 0.0025 * speaking) * (1 + Math.sin(t * 1.7 + seed));

/* ===================================================================== v1.9.0: ambient cast + the six-sheet showcase (owner's "final hard-fail production build", 17 Dec 2026)
 * HARD RULE 1: no box, card, border, frame, drop shadow or focus ring around Editor A, Chitti, Madam or Samba. They are compact, subtle ambient silhouettes on the
 * BACKGROUND layer: the active speaker at opacity 0.30 (never above 0.32), silent listeners at 0.16 (never above 0.18), smooth fades, a soft feathered bottom edge
 * into the studio colour, a slight desaturation / warm-white blend, no hard cut-out edges, no rotation. Everything the viewer reads (the presentation sheets, the
 * phone, chat bubble, receipt, Teardown, Tinycharts, white chips, meme pills, the bare captions) sits ABOVE them (Z below).
 * HARD RULE 2: all six real 2027 Christian sheets in the opening: a large hero that cycles, a slow preview strip, a 3 x 2 floating fan. */
export const AMBIENT = { speaker: 0.30, listener: 0.16, max: 0.32, silentMax: 0.18, height: 430, bottom: 1000, slot: 400, feather: 0.5 } as const;
/** Layer order of RivalryStage (a higher z is drawn over a lower one): the characters are the lowest thing on the stage except the studio itself. */
export const Z = { studio: 0, shop: 1, cast: 2, floorFade: 20, foreground: 30, flash: 40 } as const;

const c01 = (v: number) => Math.min(1, Math.max(0, v));
/** Opacity of an ambient actor: `speak` 0..1 is the smooth "is talking" weight, `appear` 0..1 the arrival / departure fade. Never above AMBIENT.speaker while speaking and never above
 * AMBIENT.listener when silent: a smooth blend of the two (tests sweep the whole range). */
export const ambientOpacity = (speak: number, appear = 1): number => c01(appear) * (AMBIENT.listener + (AMBIENT.speaker - AMBIENT.listener) * c01(speak));

/** Centres of a row of ambient actors in `area` ([lo, hi] x): even slots (never wider than AMBIENT.slot), seat order, reversed when the phone is on the left. */
export function ambientRow(present: ActorId[], area: [number, number], reverse = false): Record<string, number> {
  const order = SEAT_ORDER.filter((a) => present.includes(a));
  if (reverse) order.reverse();
  const n = Math.max(1, order.length);
  const slot = Math.min(AMBIENT.slot, (area[1] - area[0]) / n);
  const start = area[0] + (area[1] - area[0] - slot * n) / 2;
  const x: Record<string, number> = {};
  order.forEach((a, i) => { x[a] = Math.round(start + slot / 2 + i * slot); });
  return x;
}

/** Where the ambient cast stands, given the showcase mode of the scene: beside the hero sheet (right of it), split to the two sides of the fan, anywhere under the strip. */
export function ambientPositions(present: ActorId[], mode: string | undefined, phone: 'left' | 'right' | null, chips: boolean, inserts: boolean): Record<string, number> {
  if (mode === 'fan') {
    const order = SEAT_ORDER.filter((a) => present.includes(a));
    const nl = Math.ceil(order.length / 2);
    return { ...ambientRow(order.slice(0, nl), [40, 560]), ...ambientRow(order.slice(nl), [1360, 1880]) };
  }
  if (mode === 'hero') return ambientRow(present, [980, 1860]);
  // the seat order never flips (v1.8.0 reversed it for a phone on the left, so the actors crossed each other between scenes; two translucent figures passing through each other
  // read as a ghost). Everyone only slides sideways.
  return ambientRow(present, cardArea(phone, chips, inserts), false);
}

export const SHEET_COUNT = 6;
export const SHEET_RATIO = 3 / 4;   // the pages are 960 x 1280
/** Titles under the sheets (the owner's list, 17 Dec 2026). */
export const SHEET_TITLES = ['1/6 · Jan–Feb · Baptism', '2/6 · Mar–Apr · Empty Tomb', '3/6 · May–Jun · Pentecost', '4/6 · Jul–Aug · Good Shepherd', '5/6 · Sep–Oct · Prayer', '6/6 · Nov–Dec · Christmas'];
/** Design pixels of the three showcase modes. Everything starts below y 214 so the meme pill (y 26-200) is never touched, and ends above y 900 so the bare captions (y 916+) are clear. */
export const SHEET_BOX = {
  hero: { cx: 600, y: 214, h: 684 },
  strip: { y: 232, h: 330, gap: 34, speed: 70 },                       // speed in px per second: slow
  fan: { cx: 960, y: 214, h: 322, gapX: 34, gapY: 22, cols: 3 },
} as const;
export const HERO_FADE_S = 0.45;
export const HERO_DIM = 0.78;       // opacity of the hero sheet while the chat bubble / receipt animate in ("dimming slightly"; a brightness drop of 12 % goes with it)

export const sheetW = (h: number) => h * SHEET_RATIO;

/** Hero: the state of sheet k. It slides in over HERO_FADE_S from its pop frame and, once the next sheet pops, slides out over the same time (a cross-slide: both are on screen for
 * 0.45 s). `pops` are the frames (from assemble.py) each sheet starts at. visible = false outside [pops[k], next pop + fade]. */
export function heroSheet(frame: number, pops: number[], k: number, fps: number): { visible: boolean; enter: number; leave: number } {
  const fade = HERO_FADE_S * fps;
  const next = k + 1 < pops.length ? pops[k + 1] : Infinity;
  const visible = frame >= pops[k] && frame <= next + fade;
  return { visible, enter: ss((frame - pops[k]) / fade), leave: next === Infinity ? 0 : ss((frame - next) / fade) };
}
/** 0..1 dimming of the hero sheet: eases in over 0.3 s at the start of each window, out over 0.3 s at its end. */
export function heroDim(frame: number, windows: { start_f: number; end_f: number }[], fps: number): number {
  let d = 0;
  for (const w of windows) d = Math.max(d, ss((frame - w.start_f) / (0.3 * fps)) * (1 - ss((frame - (w.end_f - 0.3 * fps)) / (0.3 * fps))));
  return d;
}
/** Strip: the leftward scroll in px since the run started (one continuous move across every scene of the run). */
export const stripOffset = (frame: number, start: number, fps: number): number => Math.max(0, (frame - start) / fps) * SHEET_BOX.strip.speed;
/** Fan: the position of sheet i in the 3 x 2 grid (centre of the sheet) and its pop progress 0..1 (a spring-like overshoot is added by the caller). */
export function fanCell(i: number): { cx: number; cy: number; w: number; h: number } {
  const f = SHEET_BOX.fan, w = sheetW(f.h), col = i % f.cols, row = Math.floor(i / f.cols);
  const total = f.cols * w + (f.cols - 1) * f.gapX;
  return { cx: f.cx - total / 2 + w / 2 + col * (w + f.gapX), cy: f.y + f.h / 2 + row * (f.h + f.gapY), w, h: f.h };
}
export const fanPop = (frame: number, pop: number, fps: number): number => ss((frame - pop) / (0.42 * fps));
