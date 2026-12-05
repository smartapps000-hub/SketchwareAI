// Motion vocabulary of the 18 editing modules (design-skill "Real-human editing" section), as pure
// functions of time in seconds. Scenes import from here; nothing reads a clock, so every frame renders
// the same in Studio, in a still and in a multi-process render.
//
// Sources, in the owner's order:
//   M3  Zane Hoyer   springs by frequency + damping, pop-ins, text rise out of blur, living canvas
//   M6  permanent    hit-stops + shake, whip-pans with motion blur, slow-mo settles
//   M7  Balu PRO     elevator-door easing, move vs hold (0.4-0.8 s holds)
//   M8  Balu talking head   After Effects Expression 1 (inertial bounce) and 2 (per-character bounce),
//                    verbatim from Expressions.pdf (private sources repo, sources/expressions/)
//   M11 Balu SaaS    Ramp Up selector (ease low 100 % / high 25 %), button press 1.0 -> 0.92 -> 1.0
//                    with an exposure dip, bezier cursor with tangent rotation, .toFixed counters
//   M1  InsiderForce words snap from 18 % to 100 % opacity
import { clamp01, drift, easeOutExpo, HEAVY, lerp, popIn, ramp, SNAP, sp, springHz, UI } from "../engine/motion";

// Re-exported so new code has one import for all motion.
export { clamp01, drift, easeOutExpo, HEAVY, lerp, popIn, ramp, SNAP, sp, springHz, UI };

const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------
// Spring presets (M3). springHz(t, f, zeta) is the closed-form damped spring 0 -> 1.
// ---------------------------------------------------------------------------------------------
/** Heavy range 0.9-1.2 Hz, damping 0.55-0.8; UI range 2.0-2.6 Hz, damping 0.38-0.5. */
export const SPRING_RANGES = {
  heavy: { f: [0.9, 1.2], zeta: [0.55, 0.8] },
  ui: { f: [2.0, 2.6], zeta: [0.38, 0.5] },
} as const;

/** Antenna / hair / cable follow-through (M5 rig): softer than UI, still overshoots. */
export const FOLLOW = { f: 1.6, zeta: 0.32 } as const;

// ---------------------------------------------------------------------------------------------
// After Effects expressions (M8, Expressions.pdf), ported 1:1.
// ---------------------------------------------------------------------------------------------
/**
 * Expression 1, inertial bounce after a keyframe (shapes, cards, the phone):
 *   value + v * amp * Math.sin(freq * t * 2 * PI) / Math.exp(decay * t)
 * t = seconds since the last keyframe, v = the velocity just before it (units per second).
 * Returns the offset to add to the settled value (0 before the key).
 */
export const EXPR1 = { amp: 0.06, freq: 1.8, decay: 5 } as const;
export const inertialBounce = (t: number, v: number, k: { amp: number; freq: number; decay: number } = EXPR1) =>
  t <= 0 ? 0 : (v * k.amp * Math.sin(k.freq * t * TAU)) / Math.exp(k.decay * t);

/**
 * Expression 2, per-character bounce (text animator, scale / position amount):
 *   t = time - inPoint - textIndex * delay;  s = a * Math.cos(f * t * 2 * PI) / Math.exp(d * t)
 * Starts at `a` (cos 0 = 1) and rings down to 0; before a character's start it holds `a`, so the
 * caller shows nothing until then (multiply opacity by `t >= 0`).
 */
export const EXPR2 = { delay: 0.05, a: 150, f: 2.1, d: 8 } as const;
export const charBounce = (
  time: number,
  inPoint: number,
  index: number,
  k: { delay: number; a: number; f: number; d: number } = EXPR2,
) => {
  const t = time - inPoint - index * k.delay;
  if (t <= 0) return k.a;
  return (k.a * Math.cos(k.f * t * TAU)) / Math.exp(k.d * t);
};

// ---------------------------------------------------------------------------------------------
// Easing curves.
// ---------------------------------------------------------------------------------------------
/** CSS-style cubic-bezier(x1, y1, x2, y2) as a function of x in [0, 1] (Newton + bisection). */
export const cubicBezier = (x1: number, y1: number, x2: number, y2: number) => {
  const bx = (u: number) => 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3;
  const by = (u: number) => 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
  const dx = (u: number) => 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u;
  return (x: number) => {
    const X = clamp01(x);
    let u = X;
    for (let i = 0; i < 6; i++) {
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u = clamp01(u - (bx(u) - X) / d);
    }
    if (Math.abs(bx(u) - X) > 1e-4) {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 30; i++) {
        u = (lo + hi) / 2;
        if (bx(u) < X) lo = u;
        else hi = u;
      }
    }
    return by(u);
  };
};

/** M7 "elevator door": the move leaves gently, travels fast and parks softly. */
export const elevatorDoor = cubicBezier(0.65, 0, 0.35, 1);
/** M11 Ramp Up selector with Ease Low 100 % and Ease High 25 % (AE influence as bezier handles). */
export const rampUpEase = cubicBezier(1.0, 0, 0.75, 1);
/** Ramp Up across a line of n characters: amount 0..1 for character i at selector progress p. */
export const rampUp = (p: number, i: number, n: number) => {
  const pos = n <= 1 ? 0 : i / (n - 1);
  return rampUpEase(clamp01(p * 2 - pos));
};

// ---------------------------------------------------------------------------------------------
// Text (M1, M3).
// ---------------------------------------------------------------------------------------------
/** M1: a word waits at 18 % and snaps to 100 % at its syllable (3 frames at 60 fps). */
export const wordSnap = (t: number, at: number) => (t < at ? 0.18 : lerp(0.18, 1, ramp(t, at, 0.05, easeOutExpo)));

/** M3: text rises 0.4-0.6 em out of an 8-22 px blur on ease-out-expo. */
export const textRise = (t: number, at: number, dur = 0.5, riseEm = 0.5, blurPx = 14) => {
  const u = ramp(t, at, dur, easeOutExpo);
  return { yEm: (1 - u) * riseEm, blur: (1 - u) * blurPx, opacity: clamp01((t - at) / (dur * 0.4)) };
};

/** M11: counters roll and print with a fixed number of digits (`.toFixed`). */
export const counter = (t: number, at: number, dur: number, from: number, to: number, digits = 0) =>
  lerp(from, to, ramp(t, at, dur, elevatorDoor)).toFixed(digits);

// ---------------------------------------------------------------------------------------------
// Impacts and camera (M6).
// ---------------------------------------------------------------------------------------------
/**
 * Hit-stop: the PICTURE holds for `frames` frames at `at`, then jumps back to real time. Pass the
 * result as the scene's t; audio stays on the real clock, so sound and picture meet again at once.
 */
export const hitStop = (t: number, at: number, frames = 2, fps = 60) => (t >= at && t < at + frames / fps ? at : t);

/** Decaying camera shake in px after an impact at `at` (seeded, deterministic). */
export const shake = (t: number, at: number, amp = 14, decay = 9, seed = "shake") => {
  if (t < at) return { x: 0, y: 0, rot: 0 };
  const e = Math.exp(-decay * (t - at));
  return {
    x: amp * e * Math.sin((t - at) * 61 + seed.length),
    y: amp * 0.7 * e * Math.sin((t - at) * 47 + 1.3 + seed.length),
    rot: 0.6 * e * Math.sin((t - at) * 39 + 0.7),
  };
};

/**
 * Whip-pan: speed-ramped travel (slow start, fast middle, soft park) and its horizontal motion blur.
 * Use blur as an SVG feGaussianBlur stdDeviation="blur 0" on the moving layer only.
 */
export const whip = (t: number, at: number, dur = 0.28, distance = 1920) => {
  const u = ramp(t, at, dur, elevatorDoor);
  const eps = 1 / 120;
  const v = Math.abs(elevatorDoor(clamp01((t - at + eps) / dur)) - elevatorDoor(clamp01((t - at - eps) / dur))) / (2 * eps);
  const moving = t > at && t < at + dur;
  return { x: u * distance, blur: moving ? Math.min(60, (v * distance) / 60 / 4) : 0 };
};

/**
 * Slow-mo settle: maps real time after `at` to a slowed local time for `dur` seconds (rate 0.35).
 * Afterwards the picture runs dur * (1 - rate) behind the real clock, so use it on the last move of a
 * shot (a cut follows) and keep its sound on the real clock.
 */
export const slowSettle = (t: number, at: number, dur = 0.6, rate = 0.35) =>
  t <= at ? t : t < at + dur ? at + (t - at) * rate : at + dur * rate + (t - at - dur);

// ---------------------------------------------------------------------------------------------
// UI gestures (M11).
// ---------------------------------------------------------------------------------------------
/** Button press 1.0 -> 0.92 -> 1.0 with an exposure dip of -2.3 stops (brightness 2^-2.3 = 0.2). */
export const buttonPress = (t: number, at: number, down = 0.08) => {
  if (t < at) return { scale: 1, brightness: 1 };
  if (t < at + down) {
    const u = ramp(t, at, down, easeOutExpo);
    return { scale: 1 - 0.08 * u, brightness: Math.pow(2, -2.3 * u) };
  }
  const s = sp(t - at - down, UI);
  return { scale: 0.92 + 0.08 * s, brightness: Math.pow(2, -2.3 * clamp01(1 - s)) };
};

type P = { x: number; y: number };
/** Cursor on a cubic bezier: position plus the tangent angle in degrees (the arrow leans into its path). */
export const bezierCursor = (u: number, p0: P, p1: P, p2: P, p3: P) => {
  const k = clamp01(u);
  const m = 1 - k;
  const x = m ** 3 * p0.x + 3 * m * m * k * p1.x + 3 * m * k * k * p2.x + k ** 3 * p3.x;
  const y = m ** 3 * p0.y + 3 * m * m * k * p1.y + 3 * m * k * k * p2.y + k ** 3 * p3.y;
  const dx = 3 * m * m * (p1.x - p0.x) + 6 * m * k * (p2.x - p1.x) + 3 * k * k * (p3.x - p2.x);
  const dy = 3 * m * m * (p1.y - p0.y) + 6 * m * k * (p2.y - p1.y) + 3 * k * k * (p3.y - p2.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
};

// ---------------------------------------------------------------------------------------------
// Character (M5).
// ---------------------------------------------------------------------------------------------
/** Breathing: 2.5 s cycle, chest scale 1.000-1.012 and a 2 px rise. */
export const breathe = (t: number, period = 2.5) => {
  const s = 0.5 - 0.5 * Math.cos((t / period) * TAU);
  return { scaleY: 1 + 0.012 * s, y: -2 * s };
};

/**
 * Antenna after a head move at `at`, as a rotation in degrees relative to the head: a short dip
 * against the move (anticipation, 0.08 s), then a damped swing that peaks at `swing`, overshoots the
 * other way and settles (follow-through). Continuous everywhere; 0 before `at` and at rest.
 */
export const antenna = (t: number, at: number, swing = 14, k: { f: number; zeta: number } = FOLLOW) => {
  const lt = t - at;
  if (lt <= 0) return 0;
  const A = 0.08;
  if (lt < A) return -0.3 * swing * Math.sin((lt / A) * Math.PI);
  const w = TAU * k.f;
  const wd = w * Math.sqrt(1 - k.zeta * k.zeta);
  const imp = (x: number) => Math.exp(-k.zeta * w * x) * Math.sin(wd * x);
  const peak = imp(Math.atan(wd / (k.zeta * w)) / wd);
  return (swing * imp(lt - A)) / peak;
};

// ---------------------------------------------------------------------------------------------
// Holds (M7): every move is followed by a hold the eye can read.
// ---------------------------------------------------------------------------------------------
export const HOLD_S = { min: 0.4, max: 0.8 } as const;
