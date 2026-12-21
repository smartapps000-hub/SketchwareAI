import React from "react";
import { AbsoluteFill } from "remotion";
import { F } from "../engine/tokens";
import { cl, eo, eio, GOLD, INK, lerp, ORANGE, spring, ss, TLN, TURN, W, H, ESP, UITE } from "./common";

// ---------------------------------------------------------------- original flat-vector presenters (no photographs of anyone)
type Look = { skin: string; hair: string; top: string; accent: string; style: "A" | "B" | "H" };
const LOOKS: Record<"A" | "B" | "H", Look> = {
  A: { skin: "#D9A074", hair: "#2A1B12", top: "#F5A623", accent: "#FFE08A", style: "A" },
  B: { skin: "#B87A4C", hair: "#17100C", top: "#23304F", accent: "#F4F0E6", style: "B" },
  H: { skin: "#C98B5E", hair: "#1F1712", top: "#2F4A44", accent: "#E8D9B5", style: "H" },
};
export const Avatar: React.FC<{ who: "A" | "B" | "H"; speak: number; gx: number; look?: number; f: number; surprise?: number }> = ({ who, speak, gx, f, surprise = 0 }) => {
  const L = LOOKS[who];
  const blink = (f + (who === "A" ? 17 : who === "B" ? 53 : 31)) % 96 < 4 ? 0.12 : 1;
  const mouth = speak > 0 ? 3 + Math.abs(Math.sin(f * 0.85 + (who === "B" ? 1.3 : 0))) * 9 * speak : 2 + surprise * 8;
  const brow = -surprise * 7;
  const eyeR = 10 + surprise * 3;
  const pdx = Math.max(-1, Math.min(1, gx)) * 4.5;
  return (
    <svg viewBox="0 0 200 250" width="100%" height="100%" style={{ overflow: "visible" }}>
      {/* torso */}
      <path d="M18 250 C 18 190, 52 168, 100 168 C 148 168, 182 190, 182 250 Z" fill={L.top} />
      {who === "B" && <path d="M82 170 L100 214 L118 170 Z" fill="#F4F0E6" />}
      {who === "B" && <path d="M84 172 L100 206 L116 172 L108 168 L100 180 L92 168 Z" fill="#B3262B" opacity="0.0" />}
      {who === "A" && <path d="M70 176 C 80 196, 120 196, 130 176 L134 196 C 118 212, 82 212, 66 196 Z" fill="#E08E10" />}
      {who === "H" && <path d="M92 170 L100 196 L108 170 Z" fill={L.accent} />}
      {who === "H" && <circle cx="138" cy="196" r="4" fill="#111" />}
      {/* neck + ears + head */}
      <rect x="86" y="140" width="28" height="34" rx="12" fill={L.skin} style={{ filter: "brightness(0.9)" }} />
      <ellipse cx="46" cy="96" rx="8" ry="12" fill={L.skin} /><ellipse cx="154" cy="96" rx="8" ry="12" fill={L.skin} />
      <ellipse cx="100" cy="92" rx="54" ry="60" fill={L.skin} />
      {/* hair */}
      {who === "A" && <path d="M46 84 C 40 36, 82 22, 106 30 C 138 26, 162 52, 154 86 C 148 66, 134 56, 118 58 C 100 50, 70 52, 46 84 Z M96 34 C 96 18, 118 14, 122 24 C 116 24, 110 30, 108 38 Z" fill={L.hair} />}
      {who === "B" && <path d="M46 88 C 40 38, 84 18, 118 24 C 150 30, 164 58, 154 90 C 150 70, 140 58, 124 54 C 98 46, 66 52, 46 88 Z" fill={L.hair} />}
      {who === "H" && <path d="M46 86 C 44 40, 80 26, 102 28 C 140 28, 160 52, 154 86 C 146 62, 128 52, 102 52 C 76 52, 56 64, 46 86 Z" fill={L.hair} />}
      {/* face */}
      <g style={{ transformOrigin: "100px 94px" }}>
        <ellipse cx="78" cy="92" rx="10.5" ry={eyeR * blink} fill="#fff" /><ellipse cx="122" cy="92" rx="10.5" ry={eyeR * blink} fill="#fff" />
        <circle cx={78 + pdx} cy="93" r={4.6 * Math.max(0.3, blink)} fill="#1A1210" /><circle cx={122 + pdx} cy="93" r={4.6 * Math.max(0.3, blink)} fill="#1A1210" />
        <path d={`M64 ${76 + brow} Q 78 ${70 + brow} 92 ${76 + brow}`} stroke={L.hair} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d={who === "B" ? `M108 ${74 + brow - 4} Q 122 ${66 + brow - 4} 138 ${74 + brow}` : `M108 ${76 + brow} Q 122 ${70 + brow} 136 ${76 + brow}`} stroke={L.hair} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M100 98 C 96 112, 96 116, 104 118" stroke="rgba(60,30,10,0.35)" strokeWidth="3" strokeLinecap="round" fill="none" />
        {who === "B" ? (
          <path d={`M78 130 Q 100 ${130 + mouth * 0.9} 126 ${126 - mouth * 0.25}`} stroke="#5A2A1E" strokeWidth="5" strokeLinecap="round" fill={mouth > 6 ? "#7A2F24" : "none"} />
        ) : (
          <path d={`M76 128 Q 100 ${128 + mouth * 1.7} 124 128 Q 100 ${128 + mouth * 0.5} 76 128 Z`} fill={mouth > 4 ? "#7A2F24" : "#5A2A1E"} stroke="#5A2A1E" strokeWidth="4" strokeLinejoin="round" />
        )}
      </g>
      {who === "A" && <g fill="none" stroke="#2A1B12" strokeWidth="3.2"><circle cx="78" cy="92" r="17" /><circle cx="122" cy="92" r="17" /><path d="M95 92 h10" /></g>}
    </svg>
  );
};

const NAMES = { A: "ACTOR A", B: "ACTOR B", H: "ANCHOR" } as const;
export const PresenterCard: React.FC<{ who: "A" | "B" | "H"; f: number; x: number; y: number; w: number; h: number; active: boolean; speak: number; gx: number; scale?: number; surprise?: number; dim?: number; alpha?: number }> =
  ({ who, f, x, y, w, h, active, speak, gx, scale = 1, surprise = 0, dim = 0, alpha = 1 }) => {
    const bounce = active ? Math.abs(Math.sin(f * 0.34)) * 3.2 * speak : Math.sin(f * 0.09 + (who === "A" ? 0 : 2)) * 1.4;
    const tint = who === "A" ? "#F5A623" : who === "B" ? "#3B5BDB" : "#2F7D6D";
    return (
      <div style={{ position: "absolute", left: x, top: y - bounce, width: w, height: h, transform: `scale(${scale})`, transformOrigin: "50% 100%", opacity: alpha, filter: `brightness(${1 - dim})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(165deg, rgba(255,252,246,0.95), rgba(244,233,216,0.82))", border: `2.5px solid ${active ? tint : "rgba(140,92,42,0.40)"}`, boxShadow: active ? `0 34px 44px -16px rgba(58,34,15,0.55), 0 0 0 6px ${tint}22, inset 0 1.5px 0 #fff` : "0 24px 34px -16px rgba(58,34,15,0.42), inset 0 1.5px 0 #fff", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "46%", background: `radial-gradient(ellipse at 50% 100%, ${tint}22, rgba(255,255,255,0))` }} />
          <div style={{ position: "absolute", left: "11%", right: "11%", top: "6%", bottom: 38 }}><Avatar who={who} speak={active ? speak : 0} gx={gx} f={f} surprise={surprise} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 38, background: `linear-gradient(90deg, ${tint}, ${tint}CC)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#fff", fontFamily: UITE, fontWeight: 700, fontSize: 14, letterSpacing: 2 }}>
            {active && <span style={{ width: 8, height: 8, borderRadius: 4, background: "#fff", opacity: 0.6 + 0.4 * Math.sin(f * 0.5) }} />}{NAMES[who]}
          </div>
        </div>
      </div>
    );
  };

/** the speaker at frame f: the turn whose speech window holds f (a short hold after it) */
export const speakerAt = (f: number) => {
  const t = TLN.turns.find((x) => f >= x.f0 && f < x.f1 + 4);
  return t ? { who: t.spk, turn: t } : null;
};

/** A-roll stage: A left, B right, the centre board hosts the anchor or a gag. */
export const Stage: React.FC<{ f: number; center?: "anchor" | React.ReactNode; snap?: boolean }> = ({ f, center = "anchor" }) => {
  const sp = speakerAt(f);
  const react = TLN.react.find((r) => f >= r.f0 - 3 && f <= r.f1 + 3);
  const rk = react ? ss((f - react.f0 + 3) / 6) * (1 - ss((f - react.f1 + 3) / 6)) : 0;
  const speak = sp ? 1 : 0;
  const who = sp?.who;
  const gx = (a: "A" | "B" | "H") => who ? (who === "A" ? (a === "A" ? 0 : -1) : who === "B" ? (a === "B" ? 0 : 1) : a === "A" ? 0.6 : a === "B" ? -0.6 : 0) : 0;
  const CW = 268, CH = 372, Y = 150;
  const A = { x: 52, y: Y }, B = { x: W - 52 - CW, y: Y };
  return (
    <AbsoluteFill>
      {/* studio floor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, height: 220, background: "linear-gradient(180deg, rgba(120,84,48,0) 0%, rgba(120,84,48,0.10) 100%)" }} />
      <PresenterCard who="A" f={f} x={A.x} y={A.y} w={CW} h={CH} active={who === "A"} speak={speak} gx={gx("A")} scale={1 + (who === "A" ? 0.035 : 0) + rk * 0.14} surprise={rk} dim={react ? rk * 0.0 : who && who !== "A" ? 0.04 : 0} />
      <PresenterCard who="B" f={f} x={B.x} y={B.y} w={CW} h={CH} active={who === "B"} speak={speak} gx={gx("B")} scale={1 + (who === "B" ? 0.035 : 0)} dim={who && who !== "B" ? 0.04 : 0} />
      <div style={{ position: "absolute", left: 340, top: Y - 6, width: W - 680, height: CH + 6 }}>
        {center === "anchor" ? (
          <div style={{ position: "relative", width: "100%", height: "100%" }}>
            <PresenterCard who="H" f={f} x={(W - 680 - 292) / 2} y={6} w={292} h={CH} active={who === "H"} speak={speak} gx={gx("H")} scale={1 + (who === "H" ? 0.03 : 0)} dim={who && who !== "H" ? 0.05 : 0} />
          </div>
        ) : center}
      </div>
    </AbsoluteFill>
  );
};

/** centre board: a frosted panel that hosts a gag / a small B-roll inset */
export const Board: React.FC<{ children?: React.ReactNode; label?: string; f?: number }> = ({ children, label }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(165deg, rgba(255,252,246,0.95), rgba(244,233,216,0.84))", border: "2.5px solid rgba(140,92,42,0.45)", boxShadow: "0 34px 44px -16px rgba(58,34,15,0.5), inset 0 1.5px 0 #fff", overflow: "hidden" }}>
    {children}
    {label && <div style={{ position: "absolute", left: 14, top: 12, height: 26, padding: "0 12px", borderRadius: 13, background: ESP, color: "#FFE9B8", fontFamily: UITE, fontWeight: 700, fontSize: 12, letterSpacing: 1.5, display: "flex", alignItems: "center" }}>{label}</div>}
  </div>
);
