// Motion pieces for the PixelLab tutorial master (owner's rules, 5 Dec 2026): bezel-less gliding logos, dashed curved arrows
// drawn like After Effects "Trim Paths" (stroke reveal + tangent-aligned head), a Bezier cursor with press dip and ripple,
// and the ultra-thin-bezel phone. Everything is a pure function of the scene time t (seconds).
import React from "react";
import { Img, staticFile } from "remotion";
import { C } from "./tokens";
import { clamp01, easeInCubic, easeInOutCubic, easeOutExpo, lerp, springHz } from "./motion";

export type P = [number, number];

export const bezier = (a: P, b: P, c: P, d: P, u: number): P => {
  const m = 1 - u;
  return [
    m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0],
    m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1],
  ];
};
const bezierTan = (a: P, b: P, c: P, d: P, u: number): P => {
  const m = 1 - u;
  return [
    3 * m * m * (b[0] - a[0]) + 6 * m * u * (c[0] - b[0]) + 3 * u * u * (d[0] - c[0]),
    3 * m * m * (b[1] - a[1]) + 6 * m * u * (c[1] - b[1]) + 3 * u * u * (d[1] - c[1]),
  ];
};

// ---------------------------------------------------------------------------------------------------------------------
// Logo that glides: enters from beyond a margin along a curved arc, settles with a spring, drifts with parallax while it
// stays, leaves along another arc. No tile, no border box: the PNG's own alpha is the shape (rounded hairline optional).
// ---------------------------------------------------------------------------------------------------------------------
export type GlidePath = { from: P; c1: P; c2: P; to: P };
// the logos' shadow: the standard pair, or (ground) a contact shadow, a mid shadow and a long ambient one
const SH = (ground: boolean) => ground
  ? "drop-shadow(0 3px 3px rgba(17,17,20,0.34)) drop-shadow(0 12px 12px rgba(17,17,20,0.30)) drop-shadow(0 34px 34px rgba(17,17,20,0.26))"
  : "drop-shadow(0 2px 3px rgba(17,17,20,0.16)) drop-shadow(0 18px 22px rgba(17,17,20,0.22))";
export const LogoGlide: React.FC<{
  src?: string;
  t: number;
  at: number;
  w: number;
  h?: number;
  path: GlidePath;
  exitAt?: number;
  exit?: { c1: P; c2: P; to: P };
  depth?: number;
  seed?: number;
  round?: number; // corner radius as a fraction of w (only for square artwork without alpha)
  ground?: boolean; // deeper contact + ambient shadow and a soft floor ellipse (touched scenes only, owner 6 Dec 2026)
  children?: React.ReactNode; // any node instead of an image (e.g. the AiTechApp emblem)
}> = ({ src, t, at, w, h, path, exitAt, exit, depth = 1, seed = 0, round = 0, ground = false, children }) => {
  const dt = t - at;
  if (dt < 0) return null;
  const hh = h ?? w;
  const s = springHz(dt, 1.15, 0.74);
  let [x, y] = bezier(path.from, path.c1, path.c2, path.to, s);
  const ph = seed * 2.1;
  // parallax drift: slow, a few px, different per depth, starts once the glide has mostly landed
  const live = clamp01((dt - 0.5) / 0.6);
  // wave-floating (owner, 6 Dec 2026): a slow two-harmonic wave, a few more px than before, so a logo never sits dead still
  x += live * depth * (11 * Math.sin(t * 0.9 + ph) + 4 * Math.sin(t * 1.9 + ph * 0.7));
  y += live * depth * (14 * Math.cos(t * 0.7 + ph * 1.3) + 5 * Math.sin(t * 1.5 + ph));
  const rot = live * 1.9 * Math.sin(t * 0.55 + ph);
  let scale = 1 + live * 0.012 * Math.sin(t * 1.1 + ph);
  let opacity = clamp01(dt / 0.16);
  let blur = 10 * (1 - clamp01(dt / 0.2));
  if (exitAt !== undefined && exit && t >= exitAt) {
    const e = clamp01((t - exitAt) / 0.55);
    const k = easeInCubic(e);
    [x, y] = bezier(path.to, exit.c1, exit.c2, exit.to, k);
    opacity *= 1 - clamp01((e - 0.55) / 0.45);
    blur = 9 * e;
    scale *= 1 - 0.1 * e;
  }
  if (opacity <= 0.003) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - hh / 2,
        width: w,
        height: hh,
        opacity,
        transform: `rotate(${rot}deg) scale(${scale})`,
        filter: `blur(${blur}px)`,
        willChange: "transform",
      }}
    >
      {ground ? <div style={{ position: "absolute", left: "9%", right: "9%", top: "86%", height: "20%", borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, rgba(17,17,20,0.34) 0%, rgba(17,17,20,0.14) 55%, rgba(17,17,20,0) 100%)", filter: "blur(7px)" }} /> : null}
      {children ? (
        <div style={{ width: "100%", height: "100%", filter: SH(ground) }}>{children}</div>
      ) : (
        <Img
          src={staticFile(src ?? "")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            borderRadius: round * w,
            filter: SH(ground),
          }}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Dashed curved arrow, Trim-Paths style: a solid mask stroke is revealed over `dur` seconds (ease in-out) and the dashed
// stroke under it marches along the path; the head follows the tangent and settles with a small spring.
// ---------------------------------------------------------------------------------------------------------------------
let arrowId = 0;
export const DashedArrow: React.FC<{
  t: number;
  at: number;
  dur?: number;
  a: P;
  c1: P;
  c2: P;
  b: P;
  color?: string;
  width?: number;
  dash?: string;
  head?: number;
  hideAt?: number;
}> = ({ t, at, dur = 0.75, a, c1, c2, b, color = C.ink, width = 5, dash = "2 15", head = 30, hideAt }) => {
  const id = React.useMemo(() => `da${arrowId++}`, []);
  if (t < at) return null;
  const p = easeInOutCubic((t - at) / dur);
  const fade = hideAt !== undefined ? 1 - clamp01((t - hideAt) / 0.25) : 1;
  if (fade <= 0) return null;
  const [hx, hy] = bezier(a, c1, c2, b, Math.max(0.0001, p));
  const [tx, ty] = bezierTan(a, c1, c2, b, Math.max(0.0001, p));
  const ang = (Math.atan2(ty, tx) * 180) / Math.PI;
  const settle = t > at + dur ? 1 + 0.18 * Math.exp(-(t - at - dur) / 0.12) * Math.cos((t - at - dur) * 26) : 1;
  const d = `M ${a[0]} ${a[1]} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${b[0]} ${b[1]}`;
  const len = 1400; // upper bound of the path length: the mask uses pathLength so the reveal is exact
  return (
    <svg width={1920} height={1080} data-gate-arrow style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: fade, pointerEvents: "none" }}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <path d={d} fill="none" stroke="#fff" strokeWidth={width + 12} strokeLinecap="round" pathLength={len} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={width + 5} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={-(t - at) * 26} />
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={-(t - at) * 26} />
      </g>
      <g transform={`translate(${hx} ${hy}) rotate(${ang}) scale(${settle})`} opacity={clamp01(p * 12)}>
        <path d={`M ${-head * 0.55} ${-head * 0.62} L ${head * 0.5} 0 L ${-head * 0.55} ${head * 0.62} Z`} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${-head * 0.55} ${-head * 0.62} L ${head * 0.5} 0 L ${-head * 0.55} ${head * 0.62} Z`} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Cursor: moves between keys along arcs (the Bezier bow), dips 1.0 -> 0.84 -> 1.0 on a tap and leaves a ripple.
// ---------------------------------------------------------------------------------------------------------------------
export type CursorKey = { t: number; x: number; y: number; tap?: boolean };
export const cursorAt = (keys: CursorKey[], t: number): { x: number; y: number; press: number } | null => {
  if (!keys.length || t < keys[0].t - 0.3) return null;
  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (t >= b.t) {
      x = b.x;
      y = b.y;
      continue;
    }
    const u = easeInOutCubic((t - a.t) / Math.max(0.05, b.t - a.t));
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const bow = Math.sin(Math.PI * u) * 0.16;
    x = lerp(a.x, b.x, u) - dy * bow;
    y = lerp(a.y, b.y, u) + dx * bow;
    break;
  }
  let press = 1;
  for (const k of keys) {
    if (k.tap) {
      const d = t - k.t;
      if (d >= 0 && d < 0.3) press = 1 - 0.16 * Math.sin((Math.PI * d) / 0.3);
    }
  }
  return { x, y, press };
};

export const Cursor: React.FC<{ keys: CursorKey[]; t: number; scale?: number }> = ({ keys, t, scale = 1 }) => {
  const c = cursorAt(keys, t);
  if (!c) return null;
  const appear = clamp01((t - keys[0].t + 0.3) / 0.25);
  return (
    <>
      {keys.map((k, i) => {
        if (!k.tap) return null;
        const d = t - k.t;
        if (d < 0 || d > 0.6) return null;
        const e = easeOutExpo(d / 0.6);
        return (
          <div key={i} style={{ position: "absolute", left: k.x - 46 * e * scale, top: k.y - 46 * e * scale, width: 92 * e * scale, height: 92 * e * scale, borderRadius: "50%", border: `${4 * scale}px solid ${C.accent}`, opacity: 0.85 * (1 - e) }} />
        );
      })}
      <div style={{ position: "absolute", left: c.x, top: c.y, opacity: appear, transform: `scale(${c.press * scale})`, transformOrigin: "4px 3px", filter: "drop-shadow(0 4px 6px rgba(17,17,20,0.35))" }}>
        <svg width={44} height={56} viewBox="0 0 44 56" data-gate-skip>
          <path d="M4 3 L4 40 L13 31.5 L19.5 46 L26 43 L19.6 29 L32 28.4 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Ultra-thin-bezel phone: 6 px frame, hairline metal edge, no notch and no punch-hole (notch-free rule). The screen is
// either an image or any children laid out in the 9:20 box (innerW x innerH).
// ---------------------------------------------------------------------------------------------------------------------
const PHONE_SHADOW = "0 2px 4px rgba(17,17,20,0.18), 0 22px 40px -10px rgba(17,17,20,0.30), 36px 60px 90px -22px rgba(17,17,20,0.20)";
export const THIN = 6;
export const ThinPhone: React.FC<{ x: number; y: number; h: number; src?: string; ratio?: number; children?: React.ReactNode }> = ({ x, y, h, src, ratio = 0.45, children }) => {
  const ih = h;
  const iw = Math.round(h * ratio);
  const w = iw + THIN * 2;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - (ih + THIN * 2) / 2, width: w, height: ih + THIN * 2, borderRadius: 52, background: "#0C0C0E", boxShadow: `${PHONE_SHADOW}, inset 0 0 0 1.5px rgba(255,255,255,0.20)`, padding: THIN, boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 46, overflow: "hidden", position: "relative", background: "#000" }}>
        {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : children}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 30%)", pointerEvents: "none" }} />
      </div>
    </div>
  );
};
