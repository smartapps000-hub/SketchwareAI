// Part 2 reaction pop-ups (brief section 5): four ORIGINAL motion-graphic stickers, no third-party media, no film clip.
// WOW! · WHAT A DESIGN! · 100 LIKES UNLOCK! · A4 BIG PRINT SECRET!
// Big type on a deep-turmeric (#E5A500) or white sticker with a 2-3 px ink keyline (turmeric alone is ~2:1 on the light
// stage), springy overshoot in, a short hold with a gentle wobble, a quick shrink out. Ink text on turmeric (>= 7:1),
// ink text on white. 0.9-1.4 s each (default 72 frames = 1.2 s at 60 fps). Callers keep it off captions and calendar detail.
// Props: kind, frame (segment-relative start frame of the pop), x / y (centre on the 1920 x 1080 stage).
import React from "react";
import { useCurrentFrame } from "remotion";
import { F } from "./tokens";

export type MemeKind = "wow" | "design" | "likes" | "a4";

const INK = "#111114";
const TURMERIC = "#E5A500";
const TURMERIC_DEEP = "#D99B00";

const SPEC: Record<MemeKind, { lines: string[]; fill: "turmeric" | "white"; tilt: number; size: number; burst: boolean; icon?: "heart" | "lock" | "print" | "spark" }> = {
  wow: { lines: ["WOW!"], fill: "turmeric", tilt: -7, size: 120, burst: true, icon: "spark" },
  design: { lines: ["WHAT A", "DESIGN!"], fill: "white", tilt: 5, size: 76, burst: true, icon: "spark" },
  likes: { lines: ["100 LIKES", "UNLOCK!"], fill: "turmeric", tilt: -5, size: 72, burst: true, icon: "lock" },
  a4: { lines: ["A4 BIG PRINT", "SECRET!"], fill: "white", tilt: 4, size: 66, burst: true, icon: "print" },
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** damped spring 0 -> 1 with overshoot (about 14 % at the default) */
const spring = (s: number, hz = 2.6, damp = 0.42) => {
  if (s <= 0) return 0;
  const w = 2 * Math.PI * hz;
  const z = damp;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + ((z * w) / wd) * Math.sin(wd * s));
};

/** total length of a pop in frames (exported so the cue writers and layout checks agree) */
export const MEME_FRAMES = 72;

const Icon: React.FC<{ kind: NonNullable<(typeof SPEC)[MemeKind]["icon"]>; size: number; t: number }> = ({ kind, size, t }) => {
  const sw = 9;
  if (kind === "lock") {
    // padlock whose shackle lifts open
    const open = clamp01((t - 0.25) / 0.25);
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M30 46 V32 A20 20 0 0 1 70 32 V${46 - 16 * open}`} transform={`translate(0 ${-8 * open})`} />
        <rect x={18} y={46} width={64} height={44} rx={10} fill="#FFFFFF" />
        <circle cx={50} cy={66} r={6} fill={INK} stroke="none" />
      </svg>
    );
  }
  if (kind === "print") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 34 V14 H72 V34" />
        <rect x={12} y={34} width={76} height={36} rx={8} fill="#FFFFFF" />
        <path d="M28 58 H72 V90 H28 Z" fill="#FFFFFF" />
        <path d="M38 70 H62 M38 80 H56" />
      </svg>
    );
  }
  // spark: a four-point star made of strokes (ours, not a logo)
  const r = 1 + 0.12 * Math.sin(t * 14);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" style={{ transform: `scale(${r})` }}>
      <path d="M50 10 V36 M50 64 V90 M10 50 H36 M64 50 H90 M24 24 L36 36 M64 64 L76 76 M76 24 L64 36 M36 64 L24 76" />
    </svg>
  );
};

export const P2Meme: React.FC<{ kind: MemeKind; frame: number; x: number; y: number; scale?: number; dur?: number }> = ({ kind, frame, x, y, scale = 1, dur = MEME_FRAMES }) => {
  const f = useCurrentFrame() - frame;
  if (f < 0 || f > dur) return null;
  const sp = SPEC[kind];
  const t = f / 60;
  const pop = spring(t);
  const outU = clamp01((f - (dur - 10)) / 10);
  const out = outU * outU;
  const s = scale * (0.35 + 0.65 * pop) * (1 - 0.85 * out);
  const wob = f > 18 ? 1.6 * Math.sin((f - 18) * 0.22) * (1 - out) : 0;
  const rot = sp.tilt * (1 - 0.35 * clamp01(t / 0.3)) + wob - 14 * (1 - clamp01(pop));
  const fill = sp.fill === "turmeric" ? `linear-gradient(160deg, #F0B419 0%, ${TURMERIC} 55%, ${TURMERIC_DEEP} 100%)` : "linear-gradient(160deg, #FFFFFF 0%, #F6F6F8 100%)";
  const bursts = sp.burst
    ? Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        const u = clamp01((f - 2) / 18);
        const r0 = 150 + 70 * u;
        const len = 46 * (1 - u);
        return { x1: Math.cos(a) * r0, y1: Math.sin(a) * r0 * 0.7, x2: Math.cos(a) * (r0 + len), y2: Math.sin(a) * (r0 + len) * 0.7, o: 1 - u };
      })
    : [];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", zIndex: 50 }}>
      {/* burst strokes (ink), outside the sticker */}
      {bursts.length && f < 22 ? (
        <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {bursts.map((b, i) => (
            <line key={i} x1={b.x1 * scale} y1={b.y1 * scale} x2={b.x2 * scale} y2={b.y2 * scale} stroke={INK} strokeWidth={7 * scale} strokeLinecap="round" opacity={b.o} />
          ))}
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 50%" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 22, padding: "22px 38px 20px 30px", borderRadius: 34, background: fill,
          border: `3px solid ${INK}`, boxShadow: `0 6px 0 ${INK}, 0 18px 30px rgba(17,17,20,0.28), inset 0 2px 0 rgba(255,255,255,0.6)`, whiteSpace: "nowrap" }}>
          {sp.icon ? (
            <div style={{ width: sp.size * 1.05, height: sp.size * 1.05, borderRadius: "50%", background: "#FFFFFF", border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              <Icon kind={sp.icon} size={sp.size * 0.72} t={t} />
            </div>
          ) : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {sp.lines.map((l, i) => (
              <div key={i} style={{ fontFamily: F.display, fontSize: sp.size, lineHeight: 0.98, letterSpacing: 1.5, color: INK, textTransform: "uppercase" }}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
