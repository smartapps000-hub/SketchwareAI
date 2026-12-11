// Part 2 master, segment p2-tour (hold, 12 s, NO voice, NO captions; music + SFX only). Agent B, 10 Dec 2026.
// A zoomed detail tour: slow camera moves INTO the true 2880 x 3840 print PNG of August 2027 (public/assets/p2sheets/png, git-ignored,
// extracted from the owner's ZIP): gold frame + art, panchangam / tithi / Rahu rows, the festival list, the shop strip, then a pull back.
// Crop centres were chosen by looking at the PNG (normalised sheet coordinates). Labels are English product labels.
// The deepest shot shows about 0.22 of the sheet height on 1080 px (close to 1:1 with the 4K PNG at 1080p).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { StudioCanvas } from "../../engine/Canvas";
import { C, F } from "../../engine/tokens";
import { clamp01, lerp, springHz } from "../../engine/motion";
import { elevatorDoor } from "../../utils/springs";
import { FPS, type Segment } from "./clock";

const SRC = "assets/p2sheets/png/AiTechApp_2027_August_Print_Master_4K.png";
const TURMERIC = "#E5A500";
const ui = (size: number, weight = 700, ls = 2): React.CSSProperties => ({ fontFamily: F.uiTech, fontWeight: weight, fontSize: size, letterSpacing: ls, lineHeight: 1 });

// camera keys: t (s from segment start), centre (cx, cy) in sheet fractions, h = visible fraction of the sheet height
type Key = { t: number; cx: number; cy: number; h: number };
export const TOUR_KEYS: Key[] = [
  { t: 0.0, cx: 0.5, cy: 0.5, h: 1.1 },
  { t: 1.2, cx: 0.5, cy: 0.5, h: 1.02 },
  { t: 2.3, cx: 0.24, cy: 0.24, h: 0.32 }, // gold frame + art + month header
  { t: 3.7, cx: 0.3, cy: 0.27, h: 0.3 },
  { t: 4.7, cx: 0.3, cy: 0.47, h: 0.27 }, // panchangam / tithi / Rahu rows
  { t: 6.5, cx: 0.5, cy: 0.49, h: 0.25 },
  { t: 7.5, cx: 0.81, cy: 0.465, h: 0.31 }, // festival list
  { t: 8.9, cx: 0.82, cy: 0.5, h: 0.29 },
  { t: 9.9, cx: 0.5, cy: 0.905, h: 0.27 }, // shop strip
  { t: 10.8, cx: 0.5, cy: 0.9, h: 0.255 },
  { t: 11.75, cx: 0.5, cy: 0.5, h: 1.06 },
];
export const TOUR_LABELS: Array<{ from: number; to: number; text: string }> = [
  { from: 2.2, to: 4.3, text: "GOLD EMBOSS FRAME" },
  { from: 4.6, to: 7.1, text: "PANCHANGAM · TITHI · RAHU KALAM" },
  { from: 7.4, to: 9.5, text: "FESTIVAL LIST" },
  { from: 9.8, to: 11.2, text: "YOUR SHOP NAME HERE" },
];

const cam = (t: number) => {
  const K = TOUR_KEYS;
  if (t <= K[0].t) return K[0];
  for (let i = 0; i < K.length - 1; i++) {
    const a = K[i];
    const b = K[i + 1];
    if (t <= b.t) {
      const u = elevatorDoor(clamp01((t - a.t) / (b.t - a.t)));
      // zoom in log space so the move feels even
      const h = Math.exp(lerp(Math.log(a.h), Math.log(b.h), u));
      return { t, cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), h };
    }
  }
  return K[K.length - 1];
};

/** viewfinder corner brackets */
const Brackets: React.FC<{ o: number }> = ({ o }) => {
  const L = 54;
  const m = 46;
  const s: React.CSSProperties = { position: "absolute", width: L, height: L, borderColor: "rgba(255,255,255,0.95)", borderStyle: "solid", borderWidth: 0, filter: "drop-shadow(0 1px 2px rgba(17,17,20,0.6))" };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ ...s, left: m, top: m + 120, borderLeftWidth: 5, borderTopWidth: 5 }} />
      <div style={{ ...s, right: m, top: m + 120, borderRightWidth: 5, borderTopWidth: 5 }} />
      <div style={{ ...s, left: m, bottom: m + 90, borderLeftWidth: 5, borderBottomWidth: 5 }} />
      <div style={{ ...s, right: m, bottom: m + 90, borderRightWidth: 5, borderBottomWidth: 5 }} />
    </div>
  );
};

export const Tour: React.FC<{ seg: Segment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const tm = (seg.start_f + frame) / FPS;
  // v3: the elevator-door ease dwells at every key; a continuous slow push (about 4 % over the tour) and a gentle drift keep
  // every 0.5 s window in motion (owner: no static moment in a voice-free span)
  const c0 = cam(t);
  const c = { ...c0, h: c0.h * (1 - 0.0035 * t), cx: c0.cx + 0.004 * Math.sin(t * 0.9), cy: c0.cy + 0.003 * Math.sin(t * 0.7 + 1) };
  const Hs = 1080 / c.h;
  const Ws = Hs * 0.75;
  const left = 960 - c.cx * Ws;
  const top = 540 - c.cy * Hs;
  const deep = clamp01((1.0 - c.h) / 0.6); // 0 wide .. 1 close
  const badge = springHz(t - 0.25, 2.2, 0.6);
  const end = seg.frames / FPS;
  const fadeOut = clamp01((t - (end - 0.2)) / 0.2);
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={tm} focus={[{ x: 960, y: 540, r: 820, strength: 1 }]} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
      <div style={{ position: "absolute", left, top, width: Ws, height: Hs, borderRadius: 14 / c.h, overflow: "hidden", opacity: 1 - fadeOut,
        boxShadow: "0 2px 4px rgba(17,17,20,0.18), 0 24px 50px -10px rgba(17,17,20,0.35)" }}>
        <Img src={staticFile(SRC)} style={{ width: Ws, height: Hs, display: "block" }} />
      </div>
      {/* soft vignette on close shots so the labels read */}
      <div style={{ position: "absolute", inset: 0, opacity: deep, background: "radial-gradient(ellipse at 50% 50%, rgba(17,17,20,0) 55%, rgba(17,17,20,0.28) 100%)" }} />
      <Brackets o={deep} />

      {/* persistent 4K PRINT READY badge (top-left) + resolution readout */}
      <div style={{ position: "absolute", left: 90, top: 64, display: "flex", alignItems: "center", gap: 16, opacity: (1 - fadeOut) * clamp01((t - 0.25) / 0.1),
        transform: `scale(${lerp(0.7, 1, badge)})`, transformOrigin: "0 50%" }}>
        <div style={{ background: TURMERIC, border: `3px solid ${C.ink}`, borderRadius: 20, padding: "12px 28px 6px", boxShadow: `0 5px 0 ${C.ink}, 0 14px 24px rgba(17,17,20,0.25)` }}>
          <span style={{ fontFamily: F.display, fontSize: 74, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>4K PRINT READY</span>
        </div>
        <div style={{ height: 50, padding: "0 20px", borderRadius: 25, background: "rgba(255,255,255,0.94)", display: "flex", alignItems: "center", ...ui(24, 700, 2.5), color: C.ink,
          boxShadow: "0 4px 12px rgba(17,17,20,0.25)" }}>2880 × 3840 PX · 300 DPI</div>
      </div>

      {/* shot labels (bottom centre, clear of the lockup) */}
      {TOUR_LABELS.map((l) => {
        if (t < l.from || t > l.to) return null;
        const s = springHz(t - l.from, 2.4, 0.62);
        const o = clamp01((t - l.from) / 0.12) * (1 - clamp01((t - (l.to - 0.15)) / 0.15));
        return (
          <div key={l.text} style={{ position: "absolute", left: 960, top: 930, transform: `translate(-50%, ${(1 - s) * 20}px)`, opacity: o, height: 72, padding: "0 34px", borderRadius: 36,
            background: C.ink, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 16, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(17,17,20,0.35)" }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: TURMERIC }} />
            <span style={ui(34, 700, 3)}>{l.text}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
