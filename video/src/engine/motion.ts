// Deterministic motion primitives (Zane Hoyer blueprint). Everything is a pure function of time t
// in seconds, so any frame renders the same in Studio, in a still, and in a multi-process render.
import { random } from "remotion";

/** Closed-form damped spring, 0 -> 1. f in Hz, zeta = damping ratio.
 *  x(t) = 1 - e^(-z*w*t) * (cos(wd*t) + (z*w/wd) * sin(wd*t)),  w = 2*pi*f, wd = w*sqrt(1 - z^2). */
export const springHz = (t: number, f: number, zeta: number): number => {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f;
  if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
};

/** Heavy objects (devices, logo, character): f 0.9-1.2 Hz, damping 0.55-0.8. */
export const HEAVY = { f: 1.05, zeta: 0.62 } as const;
/** UI cards, checkmarks, crown: f 2.0-2.6 Hz, damping 0.38-0.5 (visible overshoot). */
export const UI = { f: 2.3, zeta: 0.44 } as const;
/** Fast snaps (camera pull-back, jump-cut settle). */
export const SNAP = { f: 2.6, zeta: 0.5 } as const;

export const sp = (t: number, k: { f: number; zeta: number }) => springHz(t, k.f, k.zeta);

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
export const easeInCubic = (x: number) => clamp01(x) ** 3;
export const easeInOutCubic = (x: number) => {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
/** 0 -> 1 over [a, a + d] with an easing. */
export const ramp = (t: number, a: number, d: number, ease: (x: number) => number = (x) => x) =>
  ease(clamp01((t - a) / d));

/** Idle drift: sum of slow sines with seeded phases, in px (multi-sine, 1-3 px by default). */
export const drift = (t: number, seed: string, amp = 2) => {
  const p1 = random(seed + "a") * Math.PI * 2;
  const p2 = random(seed + "b") * Math.PI * 2;
  const p3 = random(seed + "c") * Math.PI * 2;
  return (
    amp *
    (0.55 * Math.sin(t * 0.73 * Math.PI * 2 * 0.25 + p1) +
      0.3 * Math.sin(t * 1.31 * Math.PI * 2 * 0.25 + p2) +
      0.15 * Math.sin(t * 2.17 * Math.PI * 2 * 0.25 + p3))
  );
};

/** Pop-in: scale from `from` with spring overshoot, opacity over 0.2 s, blur 10 px -> 0 over 0.2 s. */
export const popIn = (t: number, k = UI, from = 0.45) => {
  const s = sp(t, k);
  return {
    scale: t <= 0 ? from : from + (1 - from) * s,
    opacity: clamp01(t / 0.2),
    blur: t <= 0 ? 10 : 10 * (1 - clamp01(t / 0.2)),
    rot: t <= 0 ? 0 : (1 - s) * -6,
  };
};
