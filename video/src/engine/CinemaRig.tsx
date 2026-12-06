// CinemaRig (V7.0 reusable module, 6 Dec 2026): a coherent pseudo-3D camera for Remotion scenes.
//  - `camAtKeys` follows key poses with a Hermite spline (continuous velocity, no dead stops between keys; the first and last key rest).
//  - `CinemaRig` is one CSS perspective (1200 px, about a 35-50 mm look on a 1920 px frame): the stage turns and moves as ONE body, so planes
//    at different Z slide against each other (real parallax), never flat scaling of single layers.
//  - `Plane` places a layer at a depth; `dofBlur` gives the soft focus of planes away from the focus depth (rack focus = animate focusZ).
//  - `GroundShadow` = the three grounding shadows (tight contact, directional away from the 45-degree key, wide ambient).
//  - `GridLights` = the emotional grid: exact native-size lattice dots that light along the four lattice axes towards one node,
//    arrive on the same frame, and return along the same paths.
import React from "react";
import { drift } from "./motion";
import { C } from "./tokens";

export const PERSPECTIVE = 1200;

export type CamKey = { t: number; x?: number; y?: number; d?: number; rx?: number; ry?: number; rz?: number };
export type Cam = { x: number; y: number; d: number; rx: number; ry: number; rz: number };
const DEF: Cam = { x: 960, y: 540, d: 0, rx: 0, ry: 0, rz: 0 };
const CH: (keyof Cam)[] = ["x", "y", "d", "rx", "ry", "rz"];

/** Hermite spline through the keys (tangents from the neighbours, zero at both ends). A key with `hold: true` is not needed: rest = same pose twice. */
export const camAtKeys = (keys: CamKey[], t: number): Cam => {
  const ks = keys.map((k) => ({ ...DEF, ...k }));
  if (t <= ks[0].t) return { ...ks[0] };
  const last = ks[ks.length - 1];
  if (t >= last.t) return { ...last };
  let i = 0;
  while (i < ks.length - 2 && t > ks[i + 1].t) i++;
  const a = ks[i];
  const b = ks[i + 1];
  const h = b.t - a.t;
  const u = (t - a.t) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  const out: any = {};
  for (const c of CH) {
    const prev = ks[i - 1];
    const next = ks[i + 2];
    const m0 = prev ? ((b[c] as number) - (prev[c] as number)) / (b.t - prev.t) : 0;
    const m1 = next ? ((next[c] as number) - (a[c] as number)) / (next.t - a.t) : 0;
    out[c] = (2 * u3 - 3 * u2 + 1) * (a[c] as number) + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * (b[c] as number) + (u3 - u2) * h * m1;
  }
  return out as Cam;
};

/** Soft focus: blur in px of a plane at depth z when the lens is focused at focusZ (k = lens strength). */
export const dofBlur = (z: number, focusZ: number, k = 1.2) => Math.max(0, (Math.abs(z - focusZ) / 100) * k - 0.35);

/** soft motion blur for a camera move: px of blur from the camera's speed (pan px/s plus half the dolly px/s), capped; 0 when the camera rests */
export const moveBlurFn = (cam: (t: number) => Cam, t: number, fps = 60, k = 0.0026, cap = 2.0) => {
  const dt = 1 / fps;
  const a = cam(t - dt);
  const b = cam(t + dt);
  const vx = (b.x - a.x) / (2 * dt);
  const vy = (b.y - a.y) / (2 * dt);
  const vd = (b.d - a.d) / (2 * dt);
  return Math.min(cap, Math.sqrt(vx * vx + vy * vy + (0.5 * vd) ** 2) * k);
};
export const moveBlur = (keys: CamKey[], t: number, fps = 60, k = 0.0026, cap = 2.0) => moveBlurFn((tt) => camAtKeys(keys, tt), t, fps, k, cap);

export const CinemaRig: React.FC<{ cam: Cam; blur?: number; children: React.ReactNode }> = ({ cam, blur = 0, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, perspective: `${PERSPECTIVE}px`, perspectiveOrigin: "960px 540px", overflow: "hidden", filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
    <div
      style={{
        position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformStyle: "preserve-3d", transformOrigin: "960px 540px",
        transform: `translate3d(0px, 0px, ${cam.d}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) translate3d(${960 - cam.x}px, ${540 - cam.y}px, 0px)`,
      }}
    >
      {children}
    </div>
  </div>
);

export const Plane: React.FC<{ z: number; blur?: number; opacity?: number; children?: React.ReactNode }> = ({ z, blur = 0, opacity = 1, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translateZ(${z}px)`, filter: blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : undefined, opacity }}>{children}</div>
);

/** The three grounding shadows of a body standing at (x, floorY) with body width w; the 45-degree key is upper left, so the cast shadow falls to the right. */
export const GroundShadow: React.FC<{ x: number; y: number; w: number; strength?: number }> = ({ x, y, w, strength = 1 }) => {
  const blob = (cx: number, cy: number, bw: number, bh: number, blur: number, a: number, key: string) => (
    <div key={key} style={{ position: "absolute", left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, borderRadius: "50%", background: `rgba(17,17,20,${(a * strength).toFixed(3)})`, filter: `blur(${blur}px)` }} />
  );
  return (
    <>
      {blob(x, y + 4, w * 2.0, w * 0.2, 24, 0.13, "amb")}
      {blob(x + w * 0.3, y + 3, w * 1.25, w * 0.13, 9, 0.2, "dir")}
      {blob(x, y, w * 0.62, w * 0.055, 3, 0.42, "con")}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// the emotional grid: lattice dots of the StudioCanvas (56 px, dot at -28 + drift + 56 k) that light on their way to one node
// ---------------------------------------------------------------------------------------------------------------------
const KUMKUMA = "#DF142A";
const PASUPU = C.accentGold;

/** target (tx, ty) is snapped to the lattice. Each of the four arms lights `n` nodes on its axis, from outside in, over `dur` s starting at
 *  `go`; all four reach the target on the same frame (go + dur). After `dwell` s the nodes light again from the target outwards on the same
 *  paths (return). Horizontal arms Kumkuma, vertical arms Pasupu (polarity). `r` is the base dot radius of the canvas, so lit dots are exactly
 *  as large as the grid's own dots. */
export const GridLights: React.FC<{ t: number; tx: number; ty: number; go: number; dur: number; dwell: number; backDur?: number; n?: number; r: number }> = ({ t, tx, ty, go, dur, dwell, backDur, n = 9, r }) => {
  const gx = drift(t, "grid-x", 3);
  const gy = drift(t, "grid-y", 3);
  const nx = Math.round((tx + 28 - gx) / 56);
  const ny = Math.round((ty + 28 - gy) / 56);
  const X = (k: number) => -28 + gx + 56 * k;
  const Y = (k: number) => -28 + gy + 56 * k;
  const back = go + dur + dwell;
  const arms: { dx: number; dy: number; col: string }[] = [
    { dx: -1, dy: 0, col: KUMKUMA }, { dx: 1, dy: 0, col: KUMKUMA }, { dx: 0, dy: -1, col: PASUPU }, { dx: 0, dy: 1, col: PASUPU },
  ];
  const dots: React.ReactNode[] = [];
  arms.forEach((arm, ai) => {
    for (let j = n; j >= 1; j--) {
      // j = steps away from the target; inbound the farthest node lights first
      const cx = X(nx + arm.dx * j);
      const cy = Y(ny + arm.dy * j);
      if (cx < -30 || cx > 1950 || cy < -30 || cy > 1110) continue;
      const tin = go + (dur * (n - j)) / n;
      const tout = back + ((backDur ?? dur) * (j - 1)) / n;
      const lit = (at: number) => (t < at ? 0 : Math.exp(-(t - at) / 0.42) * Math.min(1, (t - at) / 0.04));
      const v = Math.max(lit(tin), lit(tout));
      if (v < 0.02) continue;
      dots.push(<circle key={`${ai}-${j}`} cx={cx} cy={cy} r={r} fill={arm.col} opacity={Math.min(1, v * 1.15)} />);
    }
  });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {dots}
    </svg>
  );
};
