// Fixed outer card (shadow on the unclipped shell) + inner clipped viewport. The content (a real image) moves only inside.
// Offset = scrollOffset(frame, keys) clamped to contentHeight - viewportHeight; highlights are given in SOURCE pixels and
// mapped to viewport space (source x scale - offset), clipped to the viewport and hidden when off screen.
import React from "react";
import { Img, useCurrentFrame } from "remotion";
import { clamp, contentSize, intersectViewport, ramp, scrollOffset, toViewport, type Rect, type ScrollKey } from "./math";
import { ShadowRig } from "./ShadowRig";

/** evidence selection colour (the skill names Kumkuma for the anchored selection rectangle) */
export const KUMKUMA = "#DF142A";

export type Highlight = { src: Rect; from: number; to: number; color?: string };

export const viewportState = (frame: number, o: { w: number; h: number; srcW: number; srcH: number; zoom?: number; offsetX?: number; scroll: ScrollKey[] }) => {
  const c = contentSize(o.w, o.srcW, o.srcH, o.zoom ?? 1);
  const max = Math.max(0, c.h - o.h);
  const offX = clamp(o.offsetX ?? 0, 0, Math.max(0, c.w - o.w));
  return { ...c, max, offX, offY: scrollOffset(frame, o.scroll, max) };
};

export const MaskedViewport: React.FC<{
  src: string;
  srcW: number;
  srcH: number;
  w: number;
  h: number;
  radius: number;
  zoom?: number;
  offsetX?: number; // content px, clamped
  scroll: ScrollKey[];
  highlights?: Highlight[];
  frame?: number; // local clock (defaults to the sequence frame) so a card can run its own scroll clock
  shadow?: boolean;
  lift?: number;
  k?: number;
  background?: string;
}> = ({ src, srcW, srcH, w, h, radius, zoom = 1, offsetX = 0, scroll, highlights = [], frame, shadow = true, lift = 0, k = 1, background = "#FFFFFF" }) => {
  const seqFrame = useCurrentFrame();
  const f = frame ?? seqFrame;
  const v = viewportState(f, { w, h, srcW, srcH, zoom, offsetX, scroll });
  const inner = (
    <div style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", background }}>
      <Img src={src} style={{ position: "absolute", left: 0, top: 0, width: v.w, height: v.h, transform: `translate(${-v.offX}px, ${-v.offY}px)` }} />
      {highlights.map((hl, i) => {
        // full rect drawn inside the clipped viewport (the clip cuts it at the edge); hidden when nothing of it is visible
        const r = toViewport(hl.src, v.scale, v.offX, v.offY);
        const a = ramp(f, hl.from, hl.from + 10) * (1 - ramp(f, hl.to, hl.to + 8));
        if (!intersectViewport(r, w, h) || a <= 0.001) return null;
        return (
          <div key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 8, boxSizing: "border-box",
            border: `${3.5 * k + 0.5}px solid ${hl.color ?? KUMKUMA}`, opacity: a, boxShadow: "0 0 0 2px rgba(255,255,255,0.65)" }} />
        );
      })}
    </div>
  );
  return shadow ? (
    <ShadowRig w={w} h={h} radius={radius} lift={lift} k={k} background={background}>{inner}</ShadowRig>
  ) : (
    <div style={{ position: "relative", width: w, height: h }}>{inner}</div>
  );
};
