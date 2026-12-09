// Part 2 `p2-hook` preview (0:00-0:14), owner's Master Prompt 2 step 2, 9 Dec 2026. DRAFT: designed at 1920x1080 and rendered at --scale 0.6667 (720p).
// Mute-Test: every phrase of the hook has its own word-synced visual and a kinetic phonetic caption (design-skill 0b: spoken words in Latin letters).
// Word times come from the audio by syllable-nucleus mapping (video/scripts/p2-word-times.py, about +-0.2 s per word, not forced alignment); the two ఫ్రీ pulses use
// the same windows as the audio effect (report.json of p2-charon-mix.py). Nothing here reads a clock: every frame is a pure function of the frame number.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../engine/fonts";
import { StudioCanvas } from "../engine/Canvas";
import { RefCaption, type RefLine } from "../engine/RefCaption";
import { C, F } from "../engine/tokens";
import { clamp01, drift, easeOutExpo, lerp, ramp, springHz } from "../engine/motion";
import { elevatorDoor } from "../utils/springs";

export const P2_HOOK_FPS = 60;
export const P2_HOOK_SECONDS = 14;

export type HookWord = { w: string; phon: string; s: number; e: number };
export type P2HookProps = { words: HookWord[]; free: Array<[number, number]> };

export const P2_HOOK_DEFAULT: P2HookProps = { words: [], free: [[8.95, 9.29], [9.51, 10.13]] };

// phrase -> inclusive word index range of the 30 written words (see p2-word-times.py)
const PHASES = [
  { id: "A", from: 0, to: 3 },    // designer-fee free
  { id: "B", from: 4, to: 8 },    // your name, your logo
  { id: "C", from: 9, to: 12 },   // 2027 premium universal calendar
  { id: "D", from: 13, to: 14 },  // on your phone
  { id: "E", from: 15, to: 20 },  // 100 % free files, free
  { id: "F", from: 21, to: 29 },  // simple shortcut steps
] as const;
const EM = new Set([7, 8, 9, 10, 14, 17, 20, 22, 27]);

const SHEET_W = 660;
const SHEET_H = 880;
const SHEET_X = 1250; // centre
const SHEET_Y = 540;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ------------------------------------------------------------------------------------------------ pieces
const Pulse: React.FC<{ t: number; at: number; w: number; h: number; r: number }> = ({ t, at, w, h, r }) => (
  <>
    {[0, 0.25].map((d, i) => {
      const u = clamp01((t - at - d) / 0.9);
      if (u <= 0 || u >= 1) return null;
      const e = elevatorDoor(u);
      return (
        <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, borderRadius: r,
          border: "3px solid", borderColor: i === 0 ? C.accent : C.accentGold, opacity: 0.55 * (1 - u), transform: `scale(${lerp(1, 1.9, e)})`, pointerEvents: "none" }} />
      );
    })}
  </>
);

const Sweep: React.FC<{ t: number; at: number; kind: "gold" | "silver" }> = ({ t, at, kind }) => {
  const u = clamp01((t - at) / 1.15);
  if (u <= 0 || u >= 1) return null;
  const x = lerp(-SHEET_W * 0.9, SHEET_W * 1.5, elevatorDoor(u));
  const band =
    kind === "gold"
      ? "linear-gradient(105deg, rgba(255,194,71,0) 0%, rgba(255,194,71,0.85) 36%, rgba(255,250,225,1) 50%, rgba(201,138,0,0.8) 64%, rgba(255,194,71,0) 100%)"
      : "linear-gradient(105deg, rgba(210,216,228,0) 0%, rgba(210,216,228,0.8) 36%, rgba(255,255,255,1) 50%, rgba(160,170,190,0.8) 64%, rgba(210,216,228,0) 100%)";
  return <div style={{ position: "absolute", top: -40, left: x, width: SHEET_W * 0.55, height: SHEET_H + 80, background: band, mixBlendMode: "overlay", transform: "skewX(-16deg)" }} />;
};

/** the calendar sheet: 3D emboss from a moving specular light over the sheet's own luminance, plus gold / silver light-sweeps */
const Sheet: React.FC<{ t: number; scale: number; src: string }> = ({ t, scale, src }) => {
  const lx = lerp(-120, SHEET_W + 160, (t * 0.28) % 1);
  const ly = 160 + lx * 0.55;
  return (
    <div style={{ position: "relative", width: SHEET_W, height: SHEET_H, transform: `scale(${scale})`, borderRadius: 14, overflow: "hidden", boxShadow: "0 40px 80px rgba(17,17,20,0.28), 0 6px 18px rgba(17,17,20,0.2)" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="p2emb" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0" result="lum" />
            <feGaussianBlur in="lum" stdDeviation="1.4" result="bump" />
            <feSpecularLighting in="bump" surfaceScale="5" specularConstant="1.5" specularExponent="22" lightingColor="#FFF1C9" result="spec">
              <fePointLight x={lx} y={ly} z={150} />
            </feSpecularLighting>
            <feComposite in="SourceGraphic" in2="spec" operator="arithmetic" k1="0" k2="1" k3="1.1" k4="0" />
          </filter>
        </defs>
      </svg>
      <Img src={staticFile(src)} style={{ width: SHEET_W, height: SHEET_H, filter: "url(#p2emb)", display: "block" }} />
      <Sweep t={t} at={0.35} kind="gold" />
      <Sweep t={t} at={4.2} kind="gold" />
      <Sweep t={t} at={7.45} kind="silver" />
      <Sweep t={t} at={10.4} kind="gold" />
    </div>
  );
};

const card: React.CSSProperties = { background: "#FFFFFF", borderRadius: 30, boxShadow: "0 30px 60px rgba(17,17,20,0.16), 0 4px 14px rgba(17,17,20,0.10)", border: "1px solid rgba(17,17,20,0.06)" };
const chipStyle: React.CSSProperties = { fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: C.ink, background: C.accentGold, padding: "10px 26px", borderRadius: 999 };

// A: designer fee + clock, crossed out
const Designer: React.FC<{ t: number }> = ({ t }) => {
  const s = springHz(t, 2.2, 0.5);
  const cross = easeOutExpo(clamp01((t - 0.75) / 0.45));
  const stamp = springHz(t - 1.15, 2.4, 0.42);
  const hand = t * 70;
  return (
    <div style={{ position: "relative", width: 700, height: 420, transform: `scale(${lerp(0.86, 1, s)})`, opacity: clamp01(t * 6) }}>
      <div style={{ ...card, position: "absolute", inset: 0, padding: 36 }}>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: "#8E8E93" }}>DESIGNER FEE · INVOICE</div>
        {[0.82, 0.62, 0.72].map((w, i) => (
          <div key={i} style={{ marginTop: 26, height: 20, width: `${w * 100}%`, borderRadius: 10, background: "#E5E5EA" }} />
        ))}
        <svg width={170} height={170} style={{ position: "absolute", right: 40, bottom: 34 }} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={44} fill="#F5F5F7" stroke={C.ink} strokeWidth={5} />
          <line x1={50} y1={50} x2={50} y2={20} stroke={C.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hand} 50 50)`} />
          <line x1={50} y1={50} x2={72} y2={50} stroke={C.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hand / 12} 50 50)`} />
        </svg>
        <div style={{ position: "absolute", left: 40, bottom: 40, fontFamily: F.display, fontSize: 84, color: "#C7C7CC", letterSpacing: 2 }}>WAIT · PAY</div>
      </div>
      <svg width={700} height={420} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M60 50 L640 370" stroke={C.alert} strokeWidth={14} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - cross)} />
        <path d="M640 50 L60 370" stroke={C.alert} strokeWidth={14} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - clamp01((t - 0.95) / 0.45))} />
      </svg>
      <div style={{ position: "absolute", right: -20, top: -28, width: 120, height: 120, borderRadius: 60, background: C.alert, color: "#fff", fontFamily: F.display, fontSize: 84, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lerp(0, 1, stamp)})` }}>✕</div>
    </div>
  );
};

// B: the shop strip, name + logo morph
const ShopStrip: React.FC<{ t: number }> = ({ t }) => {
  const s = springHz(t, 2.2, 0.5);
  const logo = springHz(t - 0.55, 2.3, 0.42);
  const m = clamp01((t - 0.5) / 0.4);
  return (
    <div style={{ width: 780 }}>
      <div style={{ ...chipStyle, display: "inline-block", marginBottom: 22, opacity: clamp01(t * 5) }}>YOUR NAME + YOUR LOGO</div>
      <div style={{ position: "relative", height: 230, borderRadius: 34, background: "linear-gradient(180deg,#FFF9EA,#F6E7BD)", border: "6px solid", borderImage: "linear-gradient(135deg,#FFE08A,#C98A00,#FFE9A6) 1", boxShadow: "0 30px 60px rgba(17,17,20,0.16)", transform: `scale(${lerp(0.88, 1, s)})`, opacity: clamp01(t * 6) }}>
        <div style={{ position: "absolute", left: 38, top: 38, width: 154, height: 154, borderRadius: 77, border: "5px dashed #B88A2A", opacity: 1 - m, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, color: "#B88A2A" }}>LOGO</div>
        <div style={{ position: "absolute", left: 38, top: 38, width: 154, height: 154, borderRadius: 77, background: `linear-gradient(135deg,${C.accentGold},${C.accent})`, color: "#fff", fontFamily: F.display, fontSize: 84, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${logo})`, boxShadow: "0 10px 24px rgba(255,121,0,0.35)" }}>SL</div>
        <div style={{ position: "absolute", left: 230, top: 58, right: 20, whiteSpace: "nowrap", fontFamily: F.heroWide, fontSize: 31, color: C.ink, letterSpacing: 0, opacity: 1 - m, filter: `blur(${m * 8}px)` }}>YOUR COMPANY NAME HERE</div>
        <div style={{ position: "absolute", left: 230, top: 58, right: 20, whiteSpace: "nowrap", fontFamily: F.heroWide, fontSize: 31, color: C.ink, letterSpacing: 0, opacity: m, transform: `translateY(${(1 - m) * 18}px)`, filter: `blur(${(1 - m) * 8}px)` }}>SRI LAKSHMI GENERAL STORE</div>
        <div style={{ position: "absolute", left: 230, top: 128, fontFamily: F.uiTech, fontWeight: 500, fontSize: 26, color: "#7A5A12", letterSpacing: 3, whiteSpace: "nowrap" }}>PHONE NUMBER · ADDRESS</div>
      </div>
    </div>
  );
};

const ArrowToSheet: React.FC<{ t: number }> = ({ t }) => {
  const u = easeOutExpo(clamp01((t - 0.9) / 0.7));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <path d="M880 470 C 960 470, 960 740, 1090 790" fill="none" stroke={C.accent} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" pathLength={1} style={{ strokeDashoffset: 1 - u }} opacity={u > 0 ? 1 : 0} />
      <g transform="translate(1090 790) rotate(25)" opacity={u > 0.92 ? 1 : 0}><path d="M0 0 L-26 -14 L-26 14 Z" fill={C.accent} /></g>
    </svg>
  );
};

// C: 2027 on the stage
const Year: React.FC<{ t: number }> = ({ t }) => {
  const s = springHz(t, 1.9, 0.5);
  return (
    <div style={{ opacity: clamp01(t * 6), transform: `translateY(${(1 - s) * 40}px)` }}>
      <div style={{ fontFamily: F.display, fontSize: 330, lineHeight: 1, color: C.ink, letterSpacing: 4 }}>2027</div>
      <div style={{ ...chipStyle, display: "inline-block", marginTop: 14 }}>PREMIUM · UNIVERSAL CALENDAR</div>
    </div>
  );
};

// D: the phone frame around the sheet
const PhoneFrame: React.FC<{ t: number }> = ({ t }) => {
  const s = springHz(t, 2.0, 0.55);
  return (
    <div style={{ position: "absolute", left: SHEET_X - SHEET_W / 2 - 26, top: SHEET_Y - SHEET_H / 2 - 26, width: SHEET_W + 52, height: SHEET_H + 52, borderRadius: 78, border: "16px solid #111114", boxSizing: "border-box",
      boxShadow: "0 50px 90px rgba(17,17,20,0.35)", opacity: clamp01(t * 8), transform: `scale(${lerp(1.18, 1, s)})`, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: "50%", top: 14, width: 120, height: 14, marginLeft: -60, borderRadius: 7, background: "#111114" }} />
    </div>
  );
};

const PhoneChip: React.FC<{ t: number }> = ({ t }) => {
  const s = springHz(t, 2.2, 0.5);
  return (
    <div style={{ transform: `scale(${lerp(0.8, 1, s)})`, opacity: clamp01(t * 6) }}>
      <svg width={190} height={300} viewBox="0 0 100 160" style={{ display: "block", marginBottom: 20 }}>
        <rect x={6} y={4} width={88} height={152} rx={16} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <rect x={16} y={20} width={68} height={100} rx={6} fill="#F5F5F7" stroke="#D1D1D6" strokeWidth={2} />
        <circle cx={50} cy={140} r={6} fill={C.accent} />
        <circle cx={62} cy={92} r={9} fill={C.accentGold} opacity={0.9 * (0.5 + 0.5 * Math.sin(t * 7))} />
      </svg>
      <div style={chipStyle}>ON YOUR PHONE</div>
    </div>
  );
};

// E: 100 % FREE badge with the dual-ring pulse on each ఫ్రీ
const FreeBadge: React.FC<{ t: number; abs: number; free: Array<[number, number]> }> = ({ t, abs, free }) => {
  const s = springHz(t, 2.0, 0.45);
  const kick = free.reduce((a, [f0]) => a + 0.07 * Math.max(0, Math.exp(-(abs - f0 - 0.12) * 9)) * (abs >= f0 + 0.12 ? 1 : 0), 0);
  const sw = ((abs * 0.9) % 1);
  return (
    <div style={{ position: "relative", width: 720, height: 250, transform: `scale(${lerp(0.7, 1, s) + kick})`, opacity: clamp01(t * 8) }}>
      {free.map(([f0], i) => <Pulse key={i} t={abs} at={f0 + 0.12} w={720} h={250} r={46} />)}
      <div style={{ position: "absolute", inset: 0, borderRadius: 46, overflow: "hidden", background: "linear-gradient(135deg,#FFE9A6 0%,#FFC247 35%,#C98A00 62%,#FFE08A 100%)", boxShadow: "0 26px 60px rgba(201,138,0,0.45), inset 0 3px 0 rgba(255,255,255,0.7), inset 0 -6px 0 rgba(120,80,0,0.35)" }}>
        <div style={{ position: "absolute", top: -20, left: lerp(-300, 840, sw), width: 180, height: 300, background: "linear-gradient(105deg,rgba(255,255,255,0),rgba(255,255,255,0.85),rgba(255,255,255,0))", transform: "skewX(-16deg)", mixBlendMode: "soft-light" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.display, fontSize: 138, lineHeight: 1, color: C.ink, letterSpacing: 3, textShadow: "0 3px 0 rgba(255,255,255,0.55)" }}>100% FREE</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 38, letterSpacing: 14, color: "#4A3200" }}>FILES</div>
      </div>
    </div>
  );
};

// F: Download -> Edit -> 4K Print
const Steps: React.FC<{ t: number }> = ({ t }) => {
  const at = [0.9, 1.7, 2.5];
  const tile = (i: number, icon: React.ReactNode, label: string) => {
    const s = springHz(t - at[i], 2.4, 0.42);
    const lit = t >= at[i];
    return (
      <div key={label} style={{ width: 196, height: 250, borderRadius: 32, background: lit ? "#fff" : "#F2F2F4", border: `4px solid ${lit ? C.accent : "#D1D1D6"}`, boxShadow: lit ? "0 24px 48px rgba(255,121,0,0.22)" : "none",
        transform: `scale(${lit ? lerp(0.9, 1, s) : 0.94})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, opacity: clamp01(t * 5) }}>
        <svg width={100} height={100} viewBox="0 0 100 100" fill="none" stroke={lit ? C.ink : "#A1A1AA"} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 27, letterSpacing: 1, color: lit ? C.ink : "#A1A1AA", whiteSpace: "nowrap" }}>{label}</div>
      </div>
    );
  };
  const arrow = (i: number) => (
    <svg key={i} width={48} height={26} viewBox="0 0 60 30" style={{ opacity: t >= at[i] + 0.25 ? 1 : 0.25 }}>
      <path d="M2 15 H44" stroke={C.accent} strokeWidth={5} strokeDasharray="8 7" strokeLinecap="round" />
      <path d="M44 5 L58 15 L44 25 Z" fill={C.accent} />
    </svg>
  );
  const four = springHz(t - 2.7, 2.6, 0.4);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${1 + 0.05 * Math.sin(Math.min(1, four) * Math.PI)})` }}>
      {tile(0, <><path d="M50 12 V58" /><path d="M30 40 L50 62 L70 40" /><path d="M16 74 H84 V88 H16 Z" /></>, "DOWNLOAD")}
      {arrow(0)}
      {tile(1, <><path d="M24 76 L30 56 L62 24 L76 38 L44 70 Z" /><path d="M56 30 L70 44" /><path d="M16 88 H84" /></>, "EDIT")}
      {arrow(1)}
      {tile(2, <><path d="M28 34 V16 H72 V34" /><rect x={14} y={34} width={72} height={34} rx={8} /><path d="M28 56 H72 V86 H28 Z" /></>, "4K PRINT")}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ scene
export const P2HookPreview: React.FC<P2HookProps> = ({ words, free }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const W = words.length ? words : [];
  const start = (i: number) => (W[i] ? W[i].s : 0);
  const phaseStart = PHASES.map((p) => (p.id === "A" ? 0 : start(p.from)));
  const phaseEnd = PHASES.map((_, k) => (k < PHASES.length - 1 ? phaseStart[k + 1] : P2_HOOK_SECONDS));
  const cur = Math.max(0, PHASES.findIndex((_, k) => t >= phaseStart[k] && t < phaseEnd[k]));
  const local = (k: number) => t - phaseStart[k];
  const fade = (k: number) => 1 - ramp(t, phaseEnd[k] - 0.18, 0.18) ;
  const enter = (k: number) => clamp01((t - phaseStart[k]) / 0.12);
  const visible = (k: number) => (t >= phaseStart[k] - 0.02 && t < phaseEnd[k] + 0.02 ? fade(k) * enter(k) : 0);

  // sheet: enters at the start, grows a little for C, sits in the phone from D on
  const sheetIn = springHz(t - 0.05, 1.6, 0.62);
  const sc = lerp(0.9, 1, sheetIn) * (cur === 2 ? lerp(1, 1.05, springHz(local(2), 1.8, 0.6)) : 1);
  const phoneOn = t >= phaseStart[3];
  const inPhone = phoneOn ? lerp(1, 0.965, springHz(local(3), 2, 0.55)) : 1;
  const sheetSrc = "assets/p2hook/sheet_dec.jpg";

  const MAXW = 730;
  const estW = (ws: Array<{ w: string; em?: boolean }>, size: number) => ws.reduce((a, w) => a + w.w.length * 0.54 * size * (w.em ? 1.22 : 1) + 0.26 * size, 0);
  const capLines = (k: number): { lines: RefLine[]; size: number } => {
    const ws = W.slice(PHASES[k].from, PHASES[k].to + 1).map((w, j) => ({ w: j === 0 ? cap(w.phon) : w.phon, at: w.s, em: EM.has(PHASES[k].from + j) }));
    for (const size of [66, 56, 48, 42]) {
      const out: RefLine[] = [];
      let row: typeof ws = [];
      for (const w of ws) {
        if (row.length && estW([...row, w], size) > MAXW) { out.push({ words: row }); row = []; }
        row.push(w);
      }
      if (row.length) out.push({ words: row });
      if (out.length <= 2 || (size === 42 && out.length <= 3)) return { lines: out, size };
    }
    return { lines: [{ words: ws }], size: 40 };
  };
  const cl = capLines(cur);

  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={t} focus={[{ x: 1250, y: 540, r: 700, strength: 0.8 }, { x: 560, y: 450, r: 520, strength: 0.5 }]} marks={{ sketch: 1, aitech: 1 }} />

      {/* the sheet (right) */}
      <div style={{ position: "absolute", left: SHEET_X - SHEET_W / 2, top: SHEET_Y - SHEET_H / 2 + (1 - sheetIn) * 60 + drift(t, "sheet-y", 4), opacity: clamp01(t * 5) }}>
        <Sheet t={t} scale={sc * inPhone} src={sheetSrc} />
      </div>
      {phoneOn && <PhoneFrame t={local(3)} />}

      {/* word-synced B-rolls (left) */}
      <div style={{ position: "absolute", left: 120, top: 190, opacity: visible(0) }}>{t < phaseEnd[0] + 0.05 && <Designer t={local(0)} />}</div>
      <div style={{ position: "absolute", left: 100, top: 230, opacity: visible(1) }}>{t >= phaseStart[1] - 0.05 && t < phaseEnd[1] + 0.05 && <ShopStrip t={local(1)} />}</div>
      {t >= phaseStart[1] && t < phaseEnd[1] + 0.05 && <div style={{ opacity: visible(1) }}><ArrowToSheet t={local(1)} /></div>}
      <div style={{ position: "absolute", left: 130, top: 170, opacity: visible(2) }}>{t >= phaseStart[2] - 0.05 && t < phaseEnd[2] + 0.05 && <Year t={local(2)} />}</div>
      <div style={{ position: "absolute", left: 170, top: 190, opacity: visible(3) }}>{t >= phaseStart[3] - 0.05 && t < phaseEnd[3] + 0.05 && <PhoneChip t={local(3)} />}</div>
      <div style={{ position: "absolute", left: 120, top: 290, opacity: visible(4) }}>{t >= phaseStart[4] - 0.05 && t < phaseEnd[4] + 0.05 && <FreeBadge t={local(4)} abs={t} free={free} />}</div>
      <div style={{ position: "absolute", left: 90, top: 270, opacity: visible(5) }}>{t >= phaseStart[5] - 0.05 && <Steps t={local(5)} />}</div>

      {/* kinetic phonetic caption (Mute-Test) */}
      <div style={{ position: "absolute", left: 150, top: 944 - cl.lines.length * cl.size * 1.18, opacity: PHASES.map((_, k) => visible(k)).reduce((a, b) => Math.max(a, b), 0) }}>
        <RefCaption lines={cl.lines} t={t} size={cl.size} gap={0} />
      </div>

      {/* draft mark */}
      <div style={{ position: "absolute", left: 120, top: 56, fontFamily: F.uiTech, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: C.accent }}>DRAFT PREVIEW · 720p · p2-hook</div>
    </AbsoluteFill>
  );
};
