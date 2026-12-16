// "Anima" primitives (an ORIGINAL small kit; nothing copied): closed-form helpers for draw-on strokes, staggered pops and typewriter reveals.
// Every helper is a pure function of the frame, so any frame renders alike in a still, in the Studio and in a multi-process render.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** A damped overshoot 0 -> 1 (a pop): u in 0..1 of the pop's length. */
export const pop = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) + 0.12 * Math.sin(Math.PI * u) * (1 - u));
/** Stroke draw-on style for an SVG path of known length. */
export const drawOn = (len: number, u: number): { strokeDasharray: number; strokeDashoffset: number } => ({ strokeDasharray: len, strokeDashoffset: len * (1 - smooth(u)) });
/** Progress 0..1 of item i of a stagger that starts at `start` (frames), `gap` frames apart, each lasting `len` frames. */
export const stagger = (frame: number, start: number, i: number, gap: number, len: number) => clamp((frame - start - i * gap) / len);
/** Typewriter: the first n characters of s at progress u. */
export const typed = (s: string, u: number) => s.slice(0, Math.floor(clamp(u) * s.length + 1e-9));
/** A hand-drawn wobble: a deterministic offset in px for point index i (so a "sketched" line is the same on every frame). */
export const wobble = (i: number, amp = 2): number => Math.sin(i * 12.9898 + 78.233) * 43758.5453 % 1 * amp;
/** A sketchy polyline "x,y x,y ..." through the given points with a small per-point wobble. */
export const sketchPath = (pts: [number, number][], amp = 2, seed = 0): string => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + wobble(i + seed, amp)).toFixed(1)} ${(y + wobble(i + seed + 40, amp)).toFixed(1)}`).join(' ');
