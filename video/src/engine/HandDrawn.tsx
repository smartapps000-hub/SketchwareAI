// Hand-drawn marks in the Alight Motion promo style (owner, 9 Dec 2026): an overlapping loop oval drawn on with
// stroke-dashoffset, a scribbled cross, and a curved WHITE pointer arrow (bezier tail + open V head) with a soft dark
// outline so it reads on the light studio. Pure functions of the time t (seconds): seeded wobble, no Math.random.
import React from "react";
import { random } from "remotion";
import { clamp01, easeOutExpo, springHz } from "./motion";
import { cubicBezier } from "../utils/springs";

type Pt = [number, number];
const draw = cubicBezier(0.33, 0, 0.2, 1); // marker stroke: quick start, slows into the end like a hand

/** Points of an ellipse that runs `turns` times round with a seeded hand wobble (radius +-3 %, slight drift). */
const ovalPath = (cx: number, cy: number, rx: number, ry: number, seed: string, turns = 1.18, tilt = -4) => {
  const n = 64;
  const a0 = -Math.PI * 0.62;
  const tr = (tilt * Math.PI) / 180;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 + u * turns * Math.PI * 2;
    const k = 1 + 0.03 * Math.sin(a * 2 + random(seed + "a") * 6) + 0.02 * Math.sin(a * 3 + random(seed + "b") * 6) + 0.05 * u;
    const x = rx * k * Math.cos(a);
    const y = ry * k * Math.sin(a);
    pts.push([cx + x * Math.cos(tr) - y * Math.sin(tr), cy + x * Math.sin(tr) + y * Math.cos(tr)]);
  }
  // Catmull-Rom -> cubic bezier for a smooth stroke
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

/** Overlapping hand-drawn loop oval around (cx, cy), drawn on over `dur` s from `at` (round caps, ~4 px marker). */
export const LoopOval: React.FC<{ t: number; at: number; dur?: number; cx: number; cy: number; rx: number; ry: number; color?: string; width?: number; seed?: string; hideAt?: number }> = ({
  t, at, dur = 0.8, cx, cy, rx, ry, color = "#FF7900", width = 4.5, seed = "oval", hideAt,
}) => {
  if (t < at) return null;
  const p = draw(clamp01((t - at) / dur));
  const fade = hideAt !== undefined ? 1 - clamp01((t - hideAt) / 0.25) : 1;
  if (fade <= 0) return null;
  const d = ovalPath(cx, cy, rx, ry, seed);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", opacity: fade }}>
      <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={width + 4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Two scribbled strokes across a box (x, y, w, h), the second starting `gap` s after the first. */
export const ScribbleCross: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; color?: string; width?: number; gap?: number; dur?: number }> = ({
  t, at, x, y, w, h, color = "#E5484D", width = 13, gap = 0.2, dur = 0.26,
}) => {
  if (t < at) return null;
  const wob = (x0: number, y0: number, x1: number, y1: number, s: string) => {
    const mx = (x0 + x1) / 2 + (random(s + "x") - 0.5) * 40;
    const my = (y0 + y1) / 2 + (random(s + "y") - 0.5) * 40;
    return `M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`;
  };
  const s1 = wob(x, y + h * 0.08, x + w, y + h * 0.92, "c1");
  const s2 = wob(x + w * 0.97, y + h * 0.04, x + w * 0.04, y + h * 0.96, "c2");
  const p1 = easeOutExpo(clamp01((t - at) / dur));
  const p2 = easeOutExpo(clamp01((t - at - gap) / dur));
  const stroke = (d: string, p: number) => (
    <>
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={width + 6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.9} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </>
  );
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {stroke(s1, p1)}
      {p2 > 0 ? stroke(s2, p2) : null}
    </svg>
  );
};

const bz = (a: Pt, b: Pt, c: Pt, d: Pt, u: number): Pt => {
  const m = 1 - u;
  return [m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]];
};
const bzTan = (a: Pt, b: Pt, c: Pt, d: Pt, u: number): Pt => {
  const m = 1 - u;
  return [3 * m * m * (b[0] - a[0]) + 6 * m * u * (c[0] - b[0]) + 3 * u * u * (d[0] - c[0]), 3 * m * m * (b[1] - a[1]) + 6 * m * u * (c[1] - b[1]) + 3 * u * u * (d[1] - c[1])];
};

/** Curved white pointer arrow: the bezier tail draws on over `dur` s, then the open V head snaps out at the tip with a
 *  small spring. A soft dark outline under the white keeps it readable on #F5F5F7. */
export const PointerArrow: React.FC<{ t: number; at: number; dur?: number; a: Pt; c1: Pt; c2: Pt; b: Pt; width?: number; head?: number; hideAt?: number }> = ({
  t, at, dur = 0.7, a, c1, c2, b, width = 9, head = 40, hideAt,
}) => {
  if (t < at) return null;
  const p = draw(clamp01((t - at) / dur));
  const fade = hideAt !== undefined ? 1 - clamp01((t - hideAt) / 0.25) : 1;
  if (fade <= 0) return null;
  const d = `M ${a[0]} ${a[1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${b[0]} ${b[1]}`;
  const [hx, hy] = bz(a, c1, c2, b, Math.max(0.001, p));
  const [tx, ty] = bzTan(a, c1, c2, b, Math.max(0.001, p));
  const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
  const hs = springHz(t - at - dur * 0.82, 2.6, 0.42);
  const v = `M ${-head} ${-head * 0.62} L 0 0 L ${-head} ${head * 0.62}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", opacity: fade }}>
      <defs>
        <filter id="pa-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <g filter="url(#pa-soft)" opacity={0.55}>
        <path d={d} fill="none" stroke="#111114" strokeWidth={width + 6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {hs > 0 ? <path d={v} transform={`translate(${hx} ${hy}) rotate(${ang}) scale(${hs})`} fill="none" stroke="#111114" strokeWidth={width + 6} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </g>
      <path d={d} fill="none" stroke="#2A2A30" strokeWidth={width + 3} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.55} />
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {hs > 0 ? (
        <g transform={`translate(${hx} ${hy}) rotate(${ang}) scale(${hs})`}>
          <path d={v} fill="none" stroke="#2A2A30" strokeWidth={width + 3} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
          <path d={v} fill="none" stroke="#FFFFFF" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
};
