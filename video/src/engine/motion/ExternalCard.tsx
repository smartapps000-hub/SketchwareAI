// Independent evidence card: its own entry side, its own clip + shadow (MaskedViewport) and its own scroll clock
// (local frame = sequence frame - enterAt). It never shares a transform with the phone. Bounds are returned by
// `cardRect` so a scene can prove it never collides with the phone or the caption block.
import React from "react";
import { useCurrentFrame } from "remotion";
import { lerp, ramp, type Rect } from "./math";
import { MaskedViewport, type Highlight } from "./MaskedViewport";
import type { ScrollKey } from "./math";

export type CardProps = {
  x: number; // final top-left in the frame
  y: number;
  w: number;
  h: number;
  enterAt: number;
  enterDur?: number;
  side?: "left" | "right" | "bottom";
  distance?: number;
  exitAt?: number;
};
/** Frame rect of the card (no rotation is used, so the pre-shadow bounds are exact). */
export const cardRect = (p: CardProps, f: number): Rect => {
  const u = ramp(f, p.enterAt, p.enterAt + (p.enterDur ?? 28));
  const d = (1 - u) * (p.distance ?? 140);
  const dx = p.side === "left" ? -d : p.side === "bottom" ? 0 : d;
  const dy = p.side === "bottom" ? d : 0;
  return { x: p.x + dx, y: p.y + dy, w: p.w, h: p.h };
};

export const ExternalCard: React.FC<CardProps & {
  src: string;
  srcW: number;
  srcH: number;
  radius?: number;
  zoom?: number;
  offsetX?: number;
  scroll: ScrollKey[]; // LOCAL frames (0 = enterAt)
  highlights?: Highlight[]; // LOCAL frames
}> = (p) => {
  const f = useCurrentFrame();
  if (f < p.enterAt) return null;
  const r = cardRect(p, f);
  const u = ramp(f, p.enterAt, p.enterAt + (p.enterDur ?? 28));
  const out = p.exitAt !== undefined ? ramp(f, p.exitAt, p.exitAt + 16) : 0;
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, opacity: Math.min(1, u * 1.6) * (1 - out) }}>
      <MaskedViewport src={p.src} srcW={p.srcW} srcH={p.srcH} w={p.w} h={p.h} radius={p.radius ?? 22} zoom={p.zoom} offsetX={p.offsetX}
        scroll={p.scroll} highlights={p.highlights} frame={f - p.enterAt} lift={lerp(0.7, 0, u)} />
    </div>
  );
};
