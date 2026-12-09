// Scene-level 56 px design-space dot grid, separate from the foreground, with ONE active crosshair and an optional
// one-shot converge -> impact -> reverse along the four axes of a foreground object. Dots keep their native diameter
// at all times (only colour / opacity change); no lines are drawn between dots; nothing loops or strobes. Per-edge step
// time is constant; shorter paths start later so all four heads reach the object on the same `impact` frame.
// This converge/impact behaviour is an AiTechApp addition: it is NOT seen in the three reference videos.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../tokens";
import { pathGlow, ramp, type GridPath, type Rect } from "./math";

export const GRID_PITCH = 56;
export const DOT_R = 2.1; // the project's grid dot radius (Canvas.tsx), constant

/** Nodes on the object's centre row / column from each frame edge up to the object's border (far -> near). */
export const gridPaths = (obj: Rect, W: number, H: number, pitch = GRID_PITCH, ox = pitch / 2, oy = pitch / 2): { paths: GridPath[]; target: { c: number; r: number } } => {
  const c0 = Math.round((obj.x + obj.w / 2 - ox) / pitch);
  const r0 = Math.round((obj.y + obj.h / 2 - oy) / pitch);
  const X = (c: number) => ox + c * pitch;
  const Y = (r: number) => oy + r * pitch;
  const pad = 10; // keep the last head just outside the object's edge
  const cols = Math.floor((W - ox) / pitch);
  const rows = Math.floor((H - oy) / pitch);
  const L: GridPath = { dir: "L", nodes: [] };
  for (let c = 0; X(c) < obj.x - pad; c++) L.nodes.push({ c, r: r0 });
  const R: GridPath = { dir: "R", nodes: [] };
  for (let c = cols; X(c) > obj.x + obj.w + pad; c--) R.nodes.push({ c, r: r0 });
  const U: GridPath = { dir: "U", nodes: [] };
  for (let r = 0; Y(r) < obj.y - pad; r++) U.nodes.push({ c: c0, r });
  const D: GridPath = { dir: "D", nodes: [] };
  for (let r = rows; Y(r) > obj.y + obj.h + pad; r--) D.nodes.push({ c: c0, r });
  return { paths: [L, R, U, D].filter((p) => p.nodes.length > 0), target: { c: c0, r: r0 } };
};

/** Object reaction at the impact frame: a quick press (scale 0.985, shadow tight) then a damped rebound. */
export const impactReaction = (f: number, impact: number) => {
  if (f < impact) return { scale: 1, dy: 0, lift: 0.25 };
  const t = (f - impact) / 60;
  const press = Math.exp(-18 * t);
  const wob = Math.exp(-6 * t) * Math.sin(2 * Math.PI * 3.2 * t);
  return { scale: 1 - 0.03 * press + 0.014 * wob, dy: 8 * press - 3 * wob, lift: 0.25 * (1 - press) };
};

export const GridObject: React.FC<{
  obj: Rect; // foreground object's frame rect (dots under it are skipped, paths stop at its border)
  inAt: number; // grid fades in over `ramp` frames from here
  outAt: number; // and out from here
  fade?: number; // 8-18 frames
  impact?: number;
  step?: number; // frames per node (constant on every path)
  hold?: number; // frames between impact and the reverse start
  crossNode?: { c: number; r: number }; // the single active crosshair
}> = ({ obj, inAt, outAt, fade = 12, impact, step = 3, hold = 8, crossNode }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const o = ramp(f, inAt, inAt + fade) * (1 - ramp(f, outAt, outAt + fade));
  if (o <= 0) return null;
  const pitch = GRID_PITCH;
  const ox = pitch / 2;
  const oy = pitch / 2;
  const { paths } = gridPaths(obj, W, H, pitch, ox, oy);
  const glow = new Map<string, number>();
  if (impact !== undefined) {
    for (const p of paths) p.nodes.forEach((n, k) => glow.set(`${n.c},${n.r}`, Math.max(glow.get(`${n.c},${n.r}`) ?? 0, pathGlow(f, p, k, impact, step, hold))));
  }
  const dots: React.ReactNode[] = [];
  for (let r = 0; oy + r * pitch < H; r++) {
    for (let c = 0; ox + c * pitch < W; c++) {
      const x = ox + c * pitch;
      const y = oy + r * pitch;
      if (x > obj.x - 4 && x < obj.x + obj.w + 4 && y > obj.y - 4 && y < obj.y + obj.h + 4) continue;
      if (crossNode && crossNode.c === c && crossNode.r === r) continue;
      const g = glow.get(`${c},${r}`) ?? 0;
      dots.push(
        <circle key={`${c},${r}`} cx={x} cy={y} r={DOT_R} fill={g > 0.02 ? C.accent : C.ink} opacity={g > 0.02 ? 0.45 + 0.55 * g : 0.2} />,
      );
    }
  }
  const cross = crossNode ? { x: ox + crossNode.c * pitch, y: oy + crossNode.r * pitch } : null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      {dots}
      {cross ? <path d={`M${cross.x - 9} ${cross.y} H${cross.x + 9} M${cross.x} ${cross.y - 9} V${cross.y + 9}`} stroke={C.accent} strokeWidth={2.4} strokeLinecap="round" /> : null}
    </svg>
  );
};
