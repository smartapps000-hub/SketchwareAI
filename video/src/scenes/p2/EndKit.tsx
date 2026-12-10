// Shared pieces of the Part 2 closing segments (agent D: Download, Unlock, Ending, A4Teaser). Original motion graphics only.
// Colours: ink #111114 on white / turmeric (>= 7:1), turmeric #E5A500 only as highlight fill, kumkum red ONLY in <ImportantBadge>
// (white label on the deepened #A60913, 7.15:1), and the video uses that badge exactly twice (Download + Ending).
import React from "react";
import { Img } from "remotion";
import { F } from "../../engine/tokens";
import { clamp01, easeOutExpo, springHz } from "../../engine/motion";

export const INK = "#111114";
export const TURMERIC = "#E5A500";
export const TURMERIC_DEEP = "#D99B00";
export const KUMKUM_DEEP = "#A60913";
export const STAGE = "#F5F5F7";

/** segment seconds of a master second */
export const segS = (masterS: number, segStartS: number) => masterS - segStartS;

/** 0 -> 1 pop with overshoot starting at `at` (seconds) */
export const pop = (t: number, at: number, f = 2.3, z = 0.48) => (t < at ? 0 : springHz(t - at, f, z));
/** 0 -> 1 eased fade between at and at + d */
export const fade = (t: number, at: number, d = 0.25) => easeOutExpo(clamp01((t - at) / d));
/** visible window with an eased in and a quick out */
export const win = (t: number, a: number, b: number, din = 0.25, dout = 0.2) => Math.min(fade(t, a, din), 1 - clamp01((t - b) / dout));

/** white glass card with a soft contact shadow */
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; children: React.ReactNode; style?: React.CSSProperties; radius?: number }> = ({ x, y, w, h, children, style, radius = 30 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: radius, background: "linear-gradient(170deg, #FFFFFF 0%, #FAFAFC 100%)",
    boxShadow: "0 1px 0 rgba(255,255,255,0.9) inset, 0 0 0 1.5px rgba(17,17,20,0.08), 0 24px 46px -18px rgba(17,17,20,0.30), 0 6px 14px rgba(17,17,20,0.06)", boxSizing: "border-box", ...style }}>
    {children}
  </div>
);

/** turmeric highlight pill with ink text and a 2 px ink keyline */
export const TurmericPill: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 34, style }) => (
  <span style={{ display: "inline-block", padding: "0.16em 0.5em 0.1em", borderRadius: "0.4em", background: `linear-gradient(170deg, #EDB21C 0%, ${TURMERIC} 60%, ${TURMERIC_DEEP} 100%)`,
    boxShadow: `0 0 0 2px ${INK}, 0 3px 0 ${INK}, 0 12px 20px rgba(17,17,20,.18)`, fontFamily: F.display, fontSize: size, letterSpacing: 1, color: INK, lineHeight: 1.05, whiteSpace: "nowrap", ...style }}>
    {children}
  </span>
);

/** ink pill (white label) for neutral product labels */
export const InkPill: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 26, style }) => (
  <span style={{ display: "inline-block", padding: "0.3em 0.8em 0.26em", borderRadius: 999, background: INK, color: "#FFFFFF", fontFamily: F.uiTech, fontWeight: 700,
    fontSize: size, letterSpacing: 3, lineHeight: 1, whiteSpace: "nowrap", ...style }}>
    {children}
  </span>
);

/** THE kumkum "IMPORTANT" badge (max two uses in the whole video). White label on deepened kumkum #A60913 (7.15:1). */
export const ImportantBadge: React.FC<{ t: number; at: number; x: number; y: number; scale?: number; rot?: number }> = ({ t, at, x, y, scale = 1, rot = -4 }) => {
  if (t < at) return null;
  const p = pop(t, at, 2.6, 0.45);
  const pulse = 1 + 0.025 * Math.sin((t - at) * 5.5) * clamp01((t - at - 0.5) / 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot * (2 - p)}deg) scale(${scale * (0.4 + 0.6 * p) * pulse})`, opacity: clamp01(p * 3), zIndex: 40 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 30px 10px 16px", borderRadius: 16, background: `linear-gradient(170deg, #B8121C 0%, ${KUMKUM_DEEP} 70%, #8E0710 100%)`,
        boxShadow: `0 0 0 3px #FFFFFF, 0 0 0 5px ${INK}, 0 16px 28px rgba(17,17,20,0.3)` }}>
        <div style={{ width: 46, height: 46, borderRadius: "50%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontSize: 38, color: KUMKUM_DEEP, lineHeight: 1 }}>!</div>
        <div style={{ fontFamily: F.display, fontSize: 52, letterSpacing: 4, color: "#FFFFFF", lineHeight: 1 }}>IMPORTANT</div>
      </div>
    </div>
  );
};

/** heart icon (ink outline, optional fill) */
export const Heart: React.FC<{ size: number; fill?: string; stroke?: string }> = ({ size, fill = "#FFFFFF", stroke = INK }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 86 C20 64 8 48 8 32 C8 18 19 9 31 9 C40 9 46 14 50 21 C54 14 60 9 69 9 C81 9 92 18 92 32 C92 48 80 64 50 86 Z" fill={fill} stroke={stroke} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

/** thumbs-up like icon */
export const Thumb: React.FC<{ size: number; fill?: string }> = ({ size, fill = "#FFFFFF" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
    <rect x={8} y={44} width={18} height={44} rx={4} />
    <path d="M26 48 L44 14 C50 8 60 12 58 22 L54 40 H82 C90 40 94 47 92 54 L84 82 C82 87 78 88 74 88 H26 Z" />
  </svg>
);

/** like counter pill: thumbs-up + number counting from 0 to `to` between a and b */
export const LikeCounter: React.FC<{ t: number; a: number; b: number; to: number; size?: number; label?: string }> = ({ t, a, b, to, size = 70, label = "LIKES" }) => {
  const u = clamp01((t - a) / (b - a));
  const e = 1 - Math.pow(1 - u, 2.2);
  const n = Math.round(to * e);
  const done = t >= b;
  const bump = done ? 1 + 0.12 * Math.exp(-(t - b) * 6) * Math.cos((t - b) * 20) : 1 + 0.03 * Math.sin(n * 1.7);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.28, padding: `${size * 0.16}px ${size * 0.5}px ${size * 0.14}px ${size * 0.22}px`, borderRadius: 999,
      background: done ? `linear-gradient(170deg, #EDB21C 0%, ${TURMERIC} 60%, ${TURMERIC_DEEP} 100%)` : "#FFFFFF", boxShadow: `0 0 0 3px ${INK}, 0 5px 0 ${INK}, 0 18px 30px rgba(17,17,20,.2)`, transform: `scale(${bump})` }}>
      <Thumb size={size} />
      <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: size * 0.95, color: INK, lineHeight: 1, minWidth: size * 1.7, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <div style={{ fontFamily: F.display, fontSize: size * 0.55, color: INK, letterSpacing: 2, lineHeight: 1 }}>{label}</div>
    </div>
  );
};

/** padlock; open 0..1 lifts and swings the shackle */
export const Padlock: React.FC<{ size: number; open: number; body?: string }> = ({ size, open, body = "url(#plBody)" }) => {
  const o = clamp01(open);
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 200 250" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="plBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#E9ECF0" /><stop offset="1" stopColor="#B9C0C8" /></linearGradient>
        <linearGradient id="plShackle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F5F7FA" /><stop offset="0.35" stopColor="#9AA3AD" /><stop offset="0.65" stopColor="#E2E7EC" /><stop offset="1" stopColor="#6E7781" /></linearGradient>
      </defs>
      <g transform={`translate(${148} ${110 - 34 * o}) rotate(${-38 * o}) translate(${-148} ${-110})`}>
        <path d="M52 112 V70 A48 48 0 0 1 148 70 V112" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M52 112 V70 A48 48 0 0 1 148 70 V112" fill="none" stroke="url(#plShackle)" strokeWidth={20} strokeLinecap="round" />
      </g>
      <rect x={18} y={104} width={164} height={130} rx={26} fill={body} stroke={INK} strokeWidth={7} />
      <rect x={30} y={114} width={140} height={10} rx={5} fill="#FFFFFF" opacity={0.75} />
      <circle cx={100} cy={160} r={17} fill={INK} />
      <path d="M92 168 L88 200 H112 L108 168 Z" fill={INK} />
    </svg>
  );
};

/** zip file glyph */
export const ZipIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120">
    <path d="M14 6 H66 L88 28 V112 H14 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M66 6 V28 H88" fill="#EDEFF2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i % 2 ? 44 : 34} y={18 + i * 11} width={12} height={8} rx={2} fill={INK} />)}
    <rect x={30} y={76} width={32} height={22} rx={6} fill={TURMERIC} stroke={INK} strokeWidth={5} />
  </svg>
);

/** comment speech bubble with text */
export const Bubble: React.FC<{ children: React.ReactNode; w?: number; tail?: "left" | "right"; style?: React.CSSProperties }> = ({ children, w, tail = "left", style }) => (
  <div style={{ position: "relative", width: w, padding: "18px 26px 16px", borderRadius: 26, background: "#FFFFFF", boxShadow: `0 0 0 3px ${INK}, 0 5px 0 ${INK}, 0 18px 28px rgba(17,17,20,.16)`, ...style }}>
    {children}
    <svg width={40} height={30} viewBox="0 0 40 30" style={{ position: "absolute", bottom: -24, [tail]: 34 } as React.CSSProperties}>
      <path d="M2 0 L20 26 L32 0" fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x={0} y={-4} width={36} height={6} fill="#FFFFFF" />
    </svg>
  </div>
);

/** big headline word (Anton) rising out of a short blur */
export const Headline: React.FC<{ t: number; at: number; x: number; y: number; size: number; children: React.ReactNode; color?: string; out?: number }> = ({ t, at, x, y, size, children, color = INK, out = 1e9 }) => {
  const u = clamp01((t - at) / 0.35);
  const o = Math.min(u * 1.6, 1 - clamp01((t - out) / 0.2));
  if (o <= 0) return null;
  const e = easeOutExpo(u);
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: F.display, fontSize: size, lineHeight: 0.98, letterSpacing: 1, color, opacity: o,
      transform: `translateY(${(1 - e) * size * 0.45}px)`, filter: `blur(${(1 - e) * 10}px)`, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

/** a real calendar sheet image (3:4) with a thin gold emboss frame */
export const Sheet: React.FC<{ src: string; w: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, w, style, children }) => (
  <div style={{ position: "relative", width: w, height: (w * 4) / 3, borderRadius: 6, overflow: "hidden", background: "#FFF",
    boxShadow: "0 0 0 2px #C9A227, 0 0 0 5px #FFFFFF, 0 0 0 6px rgba(17,17,20,0.1), 0 30px 50px -18px rgba(17,17,20,0.4)", ...style }}>
    <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
    {children}
  </div>
);
