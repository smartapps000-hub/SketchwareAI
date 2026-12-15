// Engine 4, AutoStageDirector (pure logic): open-floor seating, speaker / listener scale, Tom-and-Jerry antics, camera effects and the
// strictly one-line kinetic captions. The React side lives in RivalryStage.tsx and AutoStageParts.tsx; everything here is plain functions
// so tests/test-stage-director.cjs can check it without a browser.
export type ActorId = 'A' | 'B' | 'S' | 'F';
export const SEAT_ORDER: ActorId[] = ['A', 'F', 'B', 'S'];
export const FLOOR_Y = 905;
export const SPEAKER_SCALE = 1.0;
export const LISTENER_SCALE = 0.85;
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
  if (sceneKind === 'hook' || sceneKind === 'payoff' || sceneKind === 'outro') { set.add('A'); set.add('B'); }
  if (sceneKind === 'situation' || sceneKind === 'demo') set.add('A');
  if (sceneKind === 'situation' || sceneKind === 'demo' || sceneKind === 'payoff' || sceneKind === 'outro') set.add('S');
  if (sceneKind === 'hook' && !enter) { /* Samba is not there yet in the first hook scenes */ }
  return SEAT_ORDER.filter((a) => set.has(a));
}
