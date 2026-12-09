// Motion Lab maths (9 Dec 2026). Pure functions only (no React, no Remotion): the same numbers drive the scenes and
// `scripts/motion-lab-check.mjs`, so every clamp / registration / projection claim is checked on the code that renders.
// Easing presets come from the aitechapp-motion-master skill (design presets, NOT measured from the reference videos).
import { cubicBezier } from "../../utils/springs";

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
export const unit = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** fast-out, soft settle */
export const easeSettle = cubicBezier(0.22, 1, 0.36, 1);
/** context -> focus */
export const easeFocus = cubicBezier(0.4, 0, 0.2, 1);
/** progress 0..1 between frames a and b with an easing */
export const ramp = (f: number, a: number, b: number, ease: (x: number) => number = easeSettle) => ease(unit((f - a) / Math.max(1, b - a)));

/** Deterministic hash noise in [-1, 1] (no Math.random: renders must be repeatable). */
export const seeded = (seed: string) => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) / 4294967295) * 2 - 1;
};

// ---------------------------------------------------------------------------------------------
// Masked viewport scroll
// ---------------------------------------------------------------------------------------------
export type ScrollKey = { frame: number; offset: number };
/** Piecewise eased offset between keys, clamped to [0, max]. Holds before the first and after the last key. */
export const scrollOffset = (frame: number, keys: ScrollKey[], max: number, ease = easeFocus) => {
  if (!keys.length) return 0;
  if (frame <= keys[0].frame) return clamp(keys[0].offset, 0, max);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.frame) return clamp(lerp(a.offset, b.offset, ease(unit((frame - a.frame) / Math.max(1, b.frame - a.frame)))), 0, max);
  }
  return clamp(keys[keys.length - 1].offset, 0, max);
};
export type Rect = { x: number; y: number; w: number; h: number };
/** Content geometry for a source image shown at `zoom` x the viewport width (aspect kept, never stretched). */
export const contentSize = (viewportW: number, srcW: number, srcH: number, zoom = 1) => {
  const w = viewportW * zoom;
  return { w, h: (w * srcH) / srcW, scale: w / srcW };
};
/** Offset that puts a source-space rect's top at `anchor` (0..1 of the viewport height). Not clamped: callers clamp. */
export const targetOffset = (src: Rect, scale: number, viewportH: number, anchor = 0.4) => src.y * scale - anchor * viewportH;
/** Source rect -> viewport space (source x scale - offset). */
export const toViewport = (src: Rect, scale: number, offX: number, offY: number): Rect => ({ x: src.x * scale - offX, y: src.y * scale - offY, w: src.w * scale, h: src.h * scale });
/** Part of r inside the viewport (null when nothing is visible). */
export const intersectViewport = (r: Rect, vw: number, vh: number): Rect | null => {
  const x0 = Math.max(0, r.x);
  const y0 = Math.max(0, r.y);
  const x1 = Math.min(vw, r.x + r.w);
  const y1 = Math.min(vh, r.y + r.h);
  return x1 - x0 < 1 || y1 - y0 < 1 ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};
export const rectsOverlap = (a: Rect, b: Rect, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

// ---------------------------------------------------------------------------------------------
// Phone wrap: one transform for screen + bezel. The screen is laid out in its own design space (sw x sh).
// ---------------------------------------------------------------------------------------------
export type WrapPose = { s: number; cx: number; cy: number };
/** Cover scale: the screen fills the whole frame (crop on the long axis; a 16:9 frame cannot hold a tall screen uncropped). */
export const coverScale = (frameW: number, frameH: number, sw: number, sh: number) => Math.max(frameW / sw, frameH / sh);
/** Frame position of a screen-space point under a wrap pose (screen centre sits at cx, cy). */
export const screenToFrame = (p: { x: number; y: number }, pose: WrapPose, sw: number, sh: number) => ({ x: pose.cx + (p.x - sw / 2) * pose.s, y: pose.cy + (p.y - sh / 2) * pose.s });
export const wrapPose = (f: number, start: number, dur: number, from: WrapPose, to: WrapPose, ease = easeFocus): WrapPose => {
  const u = ramp(f, start, start + dur, ease);
  // scale interpolated in log space: a pull-back reads as a constant-speed camera move
  return { s: Math.exp(lerp(Math.log(from.s), Math.log(to.s), u)), cx: lerp(from.cx, to.cx, u), cy: lerp(from.cy, to.cy, u) };
};

// ---------------------------------------------------------------------------------------------
// Grounded shadow (values from the skill's 1080 px starting table; k = object size / 1080 design scale)
// ---------------------------------------------------------------------------------------------
export type ShadowLayer = { dx: number; dy: number; blur: number; alpha: number };
/** lift 0 = resting on the surface (tight), 1 = lifted (spread, lighter). */
export const shadowLayers = (lift: number, k = 1): ShadowLayer[] => {
  const l = unit(lift);
  return [
    { dx: 0, dy: lerp(1.5, 4, l) * k, blur: lerp(3, 10, l) * k, alpha: lerp(0.18, 0.04, l) }, // contact
    { dx: lerp(10, 18, l) * k, dy: lerp(16, 28, l) * k, blur: lerp(20, 28, l) * k, alpha: lerp(0.2, 0.13, l) }, // directional
    { dx: lerp(4, 10, l) * k, dy: lerp(18, 34, l) * k, blur: lerp(56, 80, l) * k, alpha: lerp(0.1, 0.06, l) }, // ambient
  ];
};
export const shadowCss = (lift: number, k = 1, strength = 1) =>
  shadowLayers(lift, k)
    .map((s) => `${s.dx.toFixed(2)}px ${s.dy.toFixed(2)}px ${s.blur.toFixed(2)}px rgba(17,17,20,${(s.alpha * strength).toFixed(3)})`)
    .join(", ");

// ---------------------------------------------------------------------------------------------
// Grid converge / impact / reverse (AiTechApp addition, not seen in the references)
// ---------------------------------------------------------------------------------------------
export type GridPath = { dir: "L" | "R" | "U" | "D"; nodes: { c: number; r: number }[] }; // nodes ordered far -> near
/** Frame at which node k (0 = farthest) of a path is the head during converge; all paths reach their last node on `impact`. */
export const convergeFrame = (path: GridPath, k: number, impact: number, step: number) => impact - (path.nodes.length - 1 - k) * step;
/** Head frame on the way back (same step time, reversed order, starts `hold` frames after impact). */
export const reverseFrame = (path: GridPath, k: number, impact: number, step: number, hold: number) => impact + hold + (path.nodes.length - 1 - k) * step;
/** Accent amount 0..1 of node k: a 3-node comet head (no lines), converge then reverse. */
export const pathGlow = (f: number, path: GridPath, k: number, impact: number, step: number, hold: number, tail = 3) => {
  const a = convergeFrame(path, k, impact, step);
  const b = reverseFrame(path, k, impact, step, hold);
  const g = (d: number) => (d < 0 ? 0 : d <= tail * step ? 1 - d / (tail * step) : 0);
  return Math.max(g(f - a), g(f - b));
};

// ---------------------------------------------------------------------------------------------
// CSS perspective projection (for overlap checks after projection)
// ---------------------------------------------------------------------------------------------
export type V3 = { x: number; y: number; z: number };
/** Project a 3D point (stage space, origin at the perspective origin) with CSS perspective d. */
export const project = (p: V3, d: number, ox: number, oy: number) => {
  const k = d / (d - p.z);
  return { x: ox + (p.x - ox) * k, y: oy + (p.y - oy) * k };
};
export const rotY = (p: V3, deg: number, cx: number, cz = 0): V3 => {
  const a = (deg * Math.PI) / 180;
  const x = p.x - cx;
  const z = p.z - cz;
  return { x: cx + x * Math.cos(a) + z * Math.sin(a), y: p.y, z: cz - x * Math.sin(a) + z * Math.cos(a) };
};
export const rotX = (p: V3, deg: number, cy: number, cz = 0): V3 => {
  const a = (deg * Math.PI) / 180;
  const y = p.y - cy;
  const z = p.z - cz;
  return { x: p.x, y: cy + y * Math.cos(a) - z * Math.sin(a), z: cz + y * Math.sin(a) + z * Math.cos(a) };
};
export const boundsOf = (pts: { x: number; y: number }[]): Rect => {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};
