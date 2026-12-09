// Part 2 `p2-hook` (0:00-0:14.1), second rebuild of 9 Dec 2026 after the owner's warning on the first rebuild (phone with a
// wide notch and a thick chin, an invented editor UI on the phone screen, English-translation subtitles, a faint grey
// caption word). Root cause and the requirement table: video/docs/p2-hook-visual-audit.md.
// DRAFT: designed at 1920x1080 and rendered at --scale 0.6667 (720p).
//
// Part 1's visual DNA: StudioCanvas with gridBoost 1.9 and marks off (PlpMaster's `Bg`), the gliding live grid point
// (LivePointContext), motion.ts springs, springs.ts curves. Captions are ONLY the owner's Telugu Phonetic (Tanglish) line,
// word for word from props.words[].w (built from the Charon hook audio); no translation, no Telugu script. A word pops in
// when it is spoken and stays #111114 at full contrast. The phone screen shows only the owner's own PixelLab screenshots
// (public/assets/tutorial/ui/), fitted by aspect, never repainted. Every beat is driven by word index (hookTimes).
// Nothing reads a clock: every frame is a pure function of the frame number.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../engine/fonts";
import { StudioCanvas, LivePointContext, type LivePoint } from "../engine/Canvas";
import { C, F } from "../engine/tokens";
import { clamp01, drift, easeOutExpo, easeInOutCubic, lerp, springHz } from "../engine/motion";
import { cubicBezier, elevatorDoor, hitStop } from "../utils/springs";
import { Phone3D, PHONE_INSET } from "../engine/Phone3D";
import { LoopOval, PointerArrow, ScribbleCross } from "../engine/HandDrawn";
import { PHASES, HOOK_WORDS, hookTimes, P2_HOOK_DEFAULT, type P2HookProps } from "../data/p2HookTimes";

export const P2_HOOK_FPS = 60;
export const P2_HOOK_FRAMES = 846; // 14.1 s: covers the 14.07 s Charon hook audio
export const P2_HOOK_SECONDS = P2_HOOK_FRAMES / P2_HOOK_FPS;

export { PHASES, hookTimes, P2_HOOK_DEFAULT } from "../data/p2HookTimes";
export type { HookWord, P2HookProps } from "../data/p2HookTimes";

// ------------------------------------------------------------------------------------------------ Tanglish captions
// emphasis (heavier, 1.15x) on the key words of the owner's line, by caption word index
const EMPH = new Set([0, 6, 9, 11, 12, 13, 17, 19, 20, 23, 25, 28, 29]);

/** One caption word: hidden until spoken, then full ink (#111114, opacity 1) on its first frame and a quick spring pop (0.84 -> 1.05 -> 1). */
const CapWord: React.FC<{ w: string; at: number; t: number; size: number; em: boolean }> = ({ w, at, t, size, em }) => {
  const d = t - at;
  const on = d >= 0;
  const pop = on ? springHz(d, 3.2, 0.45) : 0;
  return (
    <span style={{ display: "inline-block", visibility: on ? "visible" : "hidden", fontFamily: F.body, fontWeight: em ? 800 : 700, fontSize: size * (em ? 1.15 : 1), letterSpacing: em ? -1.5 : -0.8,
      color: C.ink, opacity: on ? 1 : 0, transform: `translateY(${(1 - Math.min(1, pop)) * 0.12 * size}px) scale(${lerp(0.84, 1, pop)})`, transformOrigin: "50% 80%",
      marginRight: size * 0.26, lineHeight: 1 }}>
      {w}
    </span>
  );
};

// ------------------------------------------------------------------------------------------------ layout constants
const SHEET_W = 660;
const SHEET_H = 880;
const K = SHEET_W / 960; // sheet jpg (960 x 1280) -> display px
const SHEET_X = 1300; // centre
const SHEET_Y = 540;
const SX0 = SHEET_X - SHEET_W / 2;
const SY0 = SHEET_Y - SHEET_H / 2;
// shop strip, measured on the 960 x 1280 render of the Part 2 PLPs (text14 "YOUR COMPANY / SHOP NAME HERE",
// shape22 logo frame 130 x 84 at 64, 1745 on the 1440 x 1920 canvas = 86.7 x 56 at 42.7, 1163.3 here)
const NAME_C: [number, number] = [480 * K, 1166 * K];
const LOGO_FRAME = { x: 42.7 * K, y: 1163.3 * K, w: 86.7 * K, h: 56 * K };
const LOGO_C: [number, number] = [LOGO_FRAME.x + LOGO_FRAME.w / 2, LOGO_FRAME.y + LOGO_FRAME.h / 2];
const BADGE = { x: 710, y: 1248, r: 11 }; // footer channel badge on the 960 x 1280 sheet
const PRINT_SIZE = 22.5; // printed shop name, px on the sheet
const SHOP = "SRI LAKSHMI DIGITAL STUDIO";
const SHOP_SUB = "DIGITAL PRINTING · FLEX · DTP";
const MAROON = "#8A1C2A";
// camera push onto the strip
const CAM_O: [number, number] = [SX0 + NAME_C[0], SY0 + NAME_C[1]];
const CAM_T: [number, number] = [1010, 470];
const CAM_S = 1.85;
// phone: the screen box has exactly the aspect of the owner's screenshots (1080 x 2016), so they fill it with no crop,
// no letterbox and no stretch; the micro-bezel is the same on all four sides (PHONE_INSET).
const SHOT_W = 1080;
const SHOT_H = 2016;
const SCR_W = 404;
const SCR_H = (SCR_W * SHOT_H) / SHOT_W; // 754.1
const PW = SCR_W + 2 * PHONE_INSET;
const PH = SCR_H + 2 * PHONE_INSET;
const PX = 1300;
const PY = 545;
const SCR_L = PX - PW / 2 + PHONE_INSET;
const SCR_T = PY - PH / 2 + PHONE_INSET;
const SK = SCR_W / SHOT_W; // screenshot px -> screen px
// "save as image" item in 03_pixellab_save_as_image_menu.png (screenshot px)
const SAVE_IMG: [number, number] = [500, 296];
const SAVE_C: [number, number] = [SCR_L + SAVE_IMG[0] * SK, SCR_T + SAVE_IMG[1] * SK];
const SHOTS = {
  layers: "assets/tutorial/ui/02_pixellab_layers_panel_june2027.png",
  saveMenu: "assets/tutorial/ui/03_pixellab_save_as_image_menu.png",
  exportPng: "assets/tutorial/ui/06_pixellab_export_png_ultra_ready.png",
} as const;

const easeSpin = cubicBezier(0.16, 1, 0.3, 1);
const easeAway = cubicBezier(0.7, 0, 0.84, 0);

// ------------------------------------------------------------------------------------------------ the calendar sheet
const Sweep: React.FC<{ t: number; at: number; kind: "gold" | "silver"; w: number; h: number }> = ({ t, at, kind, w, h }) => {
  const u = clamp01((t - at) / 1.15);
  if (u <= 0 || u >= 1) return null;
  const x = lerp(-w * 0.9, w * 1.5, elevatorDoor(u));
  const band =
    kind === "gold"
      ? "linear-gradient(105deg, rgba(255,194,71,0) 0%, rgba(255,194,71,0.85) 36%, rgba(255,250,225,1) 50%, rgba(201,138,0,0.8) 64%, rgba(255,194,71,0) 100%)"
      : "linear-gradient(105deg, rgba(210,216,228,0) 0%, rgba(210,216,228,0.8) 36%, rgba(255,255,255,1) 50%, rgba(160,170,190,0.8) 64%, rgba(210,216,228,0) 100%)";
  return <div style={{ position: "absolute", top: -40, left: x, width: w * 0.55, height: h + 80, background: band, mixBlendMode: "overlay", transform: "skewX(-16deg)" }} />;
};

/** The shop monogram (drawn here; a generic example, no real brand). */
const Monogram: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: `linear-gradient(135deg, ${MAROON} 0%, #B3283A 55%, #6E1220 100%)`, boxShadow: `inset 0 0 0 ${Math.max(1, size * 0.05)}px #E9C46A`,
    display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF4D6", fontFamily: F.story, fontWeight: 900, fontSize: size * 0.5, letterSpacing: -size * 0.02, lineHeight: 1 }}>
    SL
  </div>
);

/** The shop strip print: covers the template text and prints the name + sub-line and the logo in the shape22 frame. */
const StripPrint: React.FC<{ name: number; logo: number }> = ({ name, logo }) => (
  <>
    {name > 0 ? (
      <div style={{ position: "absolute", inset: 0, opacity: name }}>
        <div style={{ position: "absolute", left: 182 * K, top: 1141 * K, width: 596 * K, height: 46 * K, background: "#FFFDF1" }} />
        <div style={{ position: "absolute", left: 395 * K, top: 1188 * K, width: 170 * K, height: 27 * K, background: "#FFFDF1" }} />
        <div style={{ position: "absolute", left: 0, width: SHEET_W, top: NAME_C[1] - PRINT_SIZE * 0.62, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.story, fontWeight: 900, fontSize: PRINT_SIZE, lineHeight: 1.2, color: MAROON, letterSpacing: 0.3 }}>{SHOP}</div>
        <div style={{ position: "absolute", left: 0, width: SHEET_W, top: 1192 * K, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.uiTech, fontWeight: 700, fontSize: 10.5, color: "#8C6A1C", letterSpacing: 1.5 }}>{SHOP_SUB}</div>
      </div>
    ) : null}
    {logo > 0 ? (
      <div style={{ position: "absolute", left: LOGO_C[0] - 20, top: LOGO_C[1] - 20, opacity: logo }}>
        <div style={{ position: "absolute", left: -6, top: -2, width: 52, height: 44, background: "#FFFDF1", borderRadius: 6 }} />
        <div style={{ position: "relative" }}><Monogram size={40} /></div>
      </div>
    ) : null}
  </>
);

const Sheet: React.FC<{ id: string; src: string; t: number; emboss?: boolean; sweeps?: Array<[number, "gold" | "silver"]>; name?: number; logo?: number; w?: number; shadow?: boolean }> = ({
  id, src, t, emboss = false, sweeps = [], name = 1, logo = 1, w = SHEET_W, shadow = true,
}) => {
  const h = (w * 4) / 3;
  const lx = lerp(-120, w + 160, (t * 0.28) % 1);
  const ly = 160 + lx * 0.55;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 12 * (w / SHEET_W), overflow: "hidden", background: "#FFF",
      boxShadow: shadow ? "0 2px 4px rgba(17,17,20,0.16), 0 30px 60px -10px rgba(17,17,20,0.30), 30px 50px 90px -20px rgba(17,17,20,0.18)" : undefined }}>
      {emboss ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={`emb-${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0" result="lum" />
              <feGaussianBlur in="lum" stdDeviation="1.4" result="bump" />
              <feSpecularLighting in="bump" surfaceScale="5" specularConstant="1.5" specularExponent="22" lightingColor="#FFF1C9" result="spec">
                <fePointLight x={lx} y={ly} z={150} />
              </feSpecularLighting>
              <feComposite in="SourceGraphic" in2="spec" operator="arithmetic" k1="0" k2="1" k3="1.1" k4="0" />
            </filter>
          </defs>
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: SHEET_W, height: SHEET_H, transform: `scale(${w / SHEET_W})`, transformOrigin: "0 0", filter: emboss ? `url(#emb-${id})` : undefined }}>
        <Img src={staticFile(src)} style={{ width: SHEET_W, height: SHEET_H, display: "block" }} />
        <StripPrint name={name} logo={logo} />
        {/* the template's footer badge carries the old "AI TECH APPS" lettering: cover it with the clean emblem (brand is "AiTechApp") */}
        <div style={{ position: "absolute", left: (BADGE.x - BADGE.r) * K, top: (BADGE.y - BADGE.r) * K, width: 2 * BADGE.r * K, height: 2 * BADGE.r * K, borderRadius: "50%", overflow: "hidden", background: "#FFF" }}>
          <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ position: "absolute", width: (640 / 481.3) * 2 * BADGE.r * K, height: (640 / 481.3) * 2 * BADGE.r * K, left: BADGE.r * K - 325 * ((2 * BADGE.r * K) / 481.3), top: BADGE.r * K - 322 * ((2 * BADGE.r * K) / 481.3) }} />
        </div>
      </div>
      {sweeps.map(([at, kind], i) => <Sweep key={i} t={t} at={at} kind={kind} w={w} h={h} />)}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ A: designer invoice
const darkChip: React.CSSProperties = { fontFamily: F.uiTech, fontWeight: 700, color: "#FFFFFF", background: C.ink, borderRadius: 999, whiteSpace: "nowrap" };

const Invoice: React.FC<{ t: number; T: ReturnType<typeof hookTimes> }> = ({ t, T }) => {
  const dt = t - T.cardIn;
  const s = springHz(dt, 2.2, 0.5);
  const blur = 10 * (1 - clamp01(dt / 0.22));
  const flip = easeAway(clamp01((t - T.flipA) / 0.3));
  const crossed = clamp01((t - T.cross1) / 0.25);
  const kick = t >= T.cross1 ? 7 * Math.exp(-(t - T.cross1) * 9) * Math.sin((t - T.cross1) * 50) : 0;
  const clk = springHz(t - T.clockIn, 2.4, 0.45);
  const hand = t * 160;
  const row = (label: string, amt: string, bold = false) => (
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22, fontFamily: F.uiTech, fontWeight: bold ? 700 : 500, fontSize: 32, color: C.ink, letterSpacing: 0.5 }}>
      <span>{label}</span>
      <span>{amt}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 130, top: 170, width: 640, height: 430, perspective: 1600, opacity: clamp01(dt / 0.18) * (1 - clamp01((flip - 0.85) / 0.15)), filter: `blur(${blur}px)` }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "0% 50%",
        transform: `translate(${kick}px, ${(1 - s) * 30 + drift(t, "inv", 3)}px) scale(${lerp(0.86, 1, s)}) rotateY(${-88 * flip}deg) rotateZ(${-2 + 1.5 * Math.sin(t * 0.8)}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#FFFFFF", boxShadow: "0 2px 4px rgba(17,17,20,0.12), 0 30px 60px -12px rgba(17,17,20,0.28)", padding: "34px 40px", boxSizing: "border-box" }}>
          <div style={{ ...darkChip, display: "inline-block", fontSize: 26, letterSpacing: 3, padding: "10px 22px" }}>DESIGNER FEE • INVOICE</div>
          <div style={{ opacity: 1 - 0.35 * crossed }}>
            {row("Logo design", "₹ 1,500")}
            {row("Calendar layout", "₹ 2,000")}
            {row("Changes (x3)", "₹ 900")}
            <div style={{ height: 3, background: C.ink, marginTop: 22, opacity: 0.85 }} />
            {row("TOTAL", "₹ 4,400", true)}
          </div>
        </div>
        {/* clock chip: WAIT • PAY */}
        <div style={{ position: "absolute", right: -46, bottom: -40, display: "flex", alignItems: "center", gap: 14, ...darkChip, fontSize: 34, letterSpacing: 3, padding: "14px 30px 14px 16px",
          transform: `scale(${clk})`, boxShadow: "0 18px 36px rgba(17,17,20,0.30)" }}>
          <svg width={50} height={50} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={42} fill="#FFFFFF" stroke="#FFC247" strokeWidth={8} />
            <line x1={50} y1={50} x2={50} y2={20} stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hand} 50 50)`} />
            <line x1={50} y1={50} x2={70} y2={50} stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hand / 12} 50 50)`} />
          </svg>
          WAIT • PAY
        </div>
      </div>
      {flip < 0.05 ? (
        <div style={{ position: "absolute", left: -130, top: -170 }}>
          <ScribbleCross t={t} at={T.cross1} gap={T.cross2 - T.cross1} x={150} y={165} w={680} h={480} color="#E8431C" width={15} />
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ C: 2027 hero
const goldChip: React.CSSProperties = { fontFamily: F.uiTech, fontWeight: 700, color: C.ink, background: C.accentGold, borderRadius: 999, whiteSpace: "nowrap" };

const Year: React.FC<{ t: number }> = ({ t }) => {
  const s = springHz(t, 1.9, 0.5);
  return (
    <div style={{ opacity: clamp01(t * 6), transform: `translateY(${(1 - s) * 40 + drift(t, "yr", 3)}px)`, filter: `blur(${10 * (1 - clamp01(t / 0.2))}px)` }}>
      <div style={{ fontFamily: F.display, fontSize: 310, lineHeight: 1, color: C.ink, letterSpacing: 4 }}>2027</div>
      <div style={{ ...goldChip, display: "table", marginTop: 18, fontSize: 32, letterSpacing: 3, padding: "12px 28px" }}>PREMIUM · UNIVERSAL CALENDAR</div>
      <div style={{ ...darkChip, display: "table", marginTop: 14, fontSize: 26, letterSpacing: 3, padding: "10px 24px" }}>JULY – DECEMBER · PART 2</div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ E: 100% FREE badge
const Pulse: React.FC<{ t: number; at: number; w: number; h: number; r: number }> = ({ t, at, w, h, r }) => (
  <>
    {[0, 0.25].map((d, i) => {
      const u = clamp01((t - at - d) / 0.9);
      if (u <= 0 || u >= 1) return null;
      const e = elevatorDoor(u);
      return (
        <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, borderRadius: r,
          border: "4px solid", borderColor: i === 0 ? C.accent : C.accentGold, opacity: 0.7 * (1 - u), transform: `scale(${lerp(1, 1.7, e)})`, pointerEvents: "none" }} />
      );
    })}
  </>
);

const FreeBadge: React.FC<{ t: number; abs: number; free: Array<[number, number]> }> = ({ t, abs, free }) => {
  const s = springHz(t, 2.4, 0.42); // 0 -> 1.1 -> 1.0
  const kick = free.reduce((a, [f0]) => a + (abs >= f0 ? 0.08 * Math.exp(-(abs - f0) * 9) : 0), 0);
  const sw = (abs * 0.9) % 1;
  return (
    <div style={{ position: "relative", width: 720, height: 250, transform: `scale(${s + kick}) translateY(${drift(abs, "fb", 3)}px)`, opacity: clamp01(t * 8) }}>
      {free.map(([f0], i) => <Pulse key={i} t={abs} at={f0} w={720} h={250} r={46} />)}
      <div style={{ position: "absolute", inset: 0, borderRadius: 46, overflow: "hidden", background: "linear-gradient(135deg,#FFE9A6 0%,#FFC247 35%,#E0A11A 62%,#FFE08A 100%)", boxShadow: "0 26px 60px rgba(201,138,0,0.40), inset 0 3px 0 rgba(255,255,255,0.7), inset 0 -6px 0 rgba(120,80,0,0.30)" }}>
        <div style={{ position: "absolute", top: -20, left: lerp(-300, 840, sw), width: 180, height: 300, background: "linear-gradient(105deg,rgba(255,255,255,0),rgba(255,255,255,0.85),rgba(255,255,255,0))", transform: "skewX(-16deg)", mixBlendMode: "soft-light" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.display, fontSize: 140, lineHeight: 1, color: C.ink, letterSpacing: 3 }}>100% FREE</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 34, letterSpacing: 10, color: "#3A2700" }}>PLP + 4K PNG FILES</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ F: Download -> Edit -> 4K Print
const Steps: React.FC<{ t: number; T: ReturnType<typeof hookTimes> }> = ({ t, T }) => {
  const dt = t - T.steps;
  const tile = (i: number, icon: React.ReactNode, label: string) => {
    const lit = t >= T.stepLit[i];
    const s = lit ? springHz(t - T.stepLit[i], 2.4, 0.42) : 0;
    const pop = springHz(dt - i * 0.08, 2.3, 0.5);
    return (
      <div key={label} style={{ width: 196, height: 240, borderRadius: 30, background: "#FFFFFF", border: `4px solid ${lit ? C.accent : "#C7C7CC"}`, boxSizing: "border-box",
        boxShadow: lit ? "0 24px 48px rgba(255,121,0,0.25)" : "0 10px 24px rgba(17,17,20,0.10)", transform: `scale(${lerp(0.7, 1, pop) * (lit ? lerp(0.92, 1.0, s) + 0.04 * Math.sin(Math.min(1, s) * Math.PI) : 0.94)})`,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, opacity: clamp01(dt * 6 - i * 0.5) }}>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: lit ? C.ink : "#E5E5EA", color: lit ? "#FFF" : "#3A3A40", fontFamily: F.uiTech, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
        <svg width={84} height={84} viewBox="0 0 100 100" fill="none" stroke={lit ? C.accent : "#3A3A40"} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 27, letterSpacing: 1, color: C.ink, whiteSpace: "nowrap" }}>{label}</div>
      </div>
    );
  };
  const arrow = (i: number) => (
    <svg key={`a${i}`} width={44} height={26} viewBox="0 0 60 30" style={{ opacity: t >= T.stepLit[i] + 0.1 ? 1 : 0.3 }}>
      <path d="M2 15 H44" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <path d="M40 5 L56 15 L40 25" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, transform: `translateY(${drift(t, "st", 3)}px)` }}>
      {tile(0, <><path d="M50 12 V58" /><path d="M30 40 L50 62 L70 40" /><path d="M16 74 H84 V88 H16 Z" /></>, "DOWNLOAD")}
      {arrow(0)}
      {tile(1, <><path d="M24 76 L30 56 L62 24 L76 38 L44 70 Z" /><path d="M56 30 L70 44" /><path d="M16 88 H84" /></>, "EDIT")}
      {arrow(1)}
      {tile(2, <><path d="M28 34 V16 H72 V34" /><rect x={14} y={34} width={72} height={34} rx={8} /><path d="M28 56 H72 V86 H28 Z" /></>, "4K PRINT")}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ phone screen (real screenshots)
/** The owner's own PixelLab screenshots, full-bleed (same aspect as the screen box: no stretch, no crop, no repaint). */
const PhoneScreen: React.FC<{ shot: keyof typeof SHOTS; prev?: keyof typeof SHOTS; mixIn?: number }> = ({ shot, prev, mixIn = 1 }) => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    {prev && mixIn < 1 ? <Img src={staticFile(SHOTS[prev])} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
    <Img src={staticFile(SHOTS[shot])} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: mixIn }} />
  </div>
);

/** Tool badge (top-right): the original blue PixelLab icon, the app this tutorial is about. */
const ToolBadge: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", right: 46 + drift(t, "tb-x", 2), top: 38 + drift(t, "tb-y", 2), width: 112, height: 112, borderRadius: 28, background: "#FFFFFF",
    boxShadow: "0 2px 4px rgba(17,17,20,0.12), 0 16px 30px rgba(17,17,20,0.18)", display: "flex", alignItems: "center", justifyContent: "center", rotate: `${6 + 2 * Math.sin(t * 0.5)}deg` }}>
    <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ width: 88, height: 88, objectFit: "contain" }} />
  </div>
);

// ------------------------------------------------------------------------------------------------ brand lockup (bottom-left)
const Lockup: React.FC<{ t: number }> = ({ t }) => {
  const size = 58;
  const k = size / 481.3;
  return (
    <div style={{ position: "absolute", left: 56 + drift(t, "lk-x", 2), bottom: 46 + drift(t, "lk-y", 2), display: "flex", alignItems: "center", gap: 14, padding: "7px 26px 7px 7px", borderRadius: 999, background: C.ink, boxShadow: "0 12px 26px rgba(17,17,20,0.22)" }}>
      <div style={{ position: "relative", width: size, height: size, borderRadius: "50%", overflow: "hidden", background: "#FFF", boxShadow: "0 0 0 2.5px #FF9A2E" }}>
        <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ position: "absolute", width: 640 * k, height: 640 * k, left: size / 2 - 325 * k, top: size / 2 - 322 * k }} />
      </div>
      <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 32, letterSpacing: -0.5, whiteSpace: "nowrap", lineHeight: 1 }}>
        <span style={{ background: "linear-gradient(90deg,#FF7900,#FFC247)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Ai</span>
        <span style={{ color: "#FFFFFF" }}>TechApp</span>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ scene
export const P2HookPreview: React.FC<P2HookProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // captions run on the real clock
  const T = hookTimes(props);
  const W = props.words.length >= HOOK_WORDS ? props.words : P2_HOOK_DEFAULT.words;
  // picture clock: 2-frame hit-stops on the big landings
  const tp = hitStop(hitStop(hitStop(t, T.nameLand, 2, fps), T.logoLand, 2, fps), T.phoneLand, 2, fps);

  const ps = T.phaseStart;
  const pe = ps.map((_, k) => (k < ps.length - 1 ? ps[k + 1] : P2_HOOK_SECONDS));
  const cur = Math.max(0, ps.findIndex((_, k) => t >= ps[k] && t < pe[k]));
  const vis = (k: number, inD = 0.12, outD = 0.18) => clamp01((tp - ps[k] + 0.02) / inD) * (1 - clamp01((tp - pe[k] + outD) / outD));

  // ---- camera onto the strip (B)
  const camF = elevatorDoor(clamp01((tp - T.camIn) / 0.65)) * (1 - cubicBezier(0.45, 0, 0.25, 1)(clamp01((tp - T.camOut) / 0.6)));
  const camS = 1 + (CAM_S - 1) * camF;
  const camD: [number, number] = [(CAM_T[0] - CAM_O[0]) * camF, (CAM_T[1] - CAM_O[1]) * camF];
  const sheetY = drift(tp, "sheet-y", 3);
  const toScreen = (p: [number, number]): [number, number] => {
    const wx = SX0 + p[0];
    const wy = SY0 + p[1] + sheetY;
    return [CAM_O[0] + camD[0] + (wx - CAM_O[0]) * camS, CAM_O[1] + camD[1] + (wy - CAM_O[1]) * camS];
  };
  const nameScr = toScreen(NAME_C);
  const logoScr = toScreen(LOGO_C);
  const landShake = tp >= T.nameLand ? 6 * Math.exp(-(tp - T.nameLand) * 10) * Math.sin((tp - T.nameLand) * 55) : 0;

  // ---- print state
  const namePrinted = tp >= T.nameLand ? 1 : 0;
  const logoPrinted = tp >= T.logoLand ? 1 : 0;

  // ---- sheet stack (A-C) and its exit (D)
  const sheetIn = springHz(tp - 0.05, 1.1, 0.62);
  const out = easeAway(clamp01((tp - T.sheetOut) / 0.4));
  const months = ["m07", "m09", "m10", "m11", "m12"];
  const fan = [
    { dx: -26, rot: -4.5 },
    { dx: 22, rot: 3.5 },
    { dx: -14, rot: -2.2 },
    { dx: 12, rot: 1.8 },
    { dx: 0, rot: 0 },
  ];
  const landed = T.riffle.filter((r) => tp >= r + 0.2).length;
  const topIdx = T.riffle.filter((r) => tp >= r).length - 1; // -1: the base August sheet is on top

  // ---- phone
  const spinU = clamp01((tp - T.spin) / 1.0);
  const spinE = easeSpin(spinU);
  const phoneOn = tp >= T.spin;
  const flipU = clamp01((tp - T.flipF) / 0.65);
  const flipE = easeInOutCubic(flipU);
  const settled = clamp01((tp - T.spin - 0.9) / 0.6);
  const ry = 270 * (1 - spinE) + 360 * flipE + settled * 4 * Math.sin(tp * 0.7);
  const rz = -25 * (1 - spinE) + settled * 1.2 * Math.sin(tp * 0.5 + 1);
  const rx = settled * 2.5 * Math.sin(tp * 0.6 + 0.4);
  const pScale = lerp(0.6, 1, springHz(tp - T.spin, 1.15, 0.5)) * (1 - 0.06 * Math.sin(flipU * Math.PI));
  const pdx = 520 * (1 - spinE);
  const pdy = -300 * (1 - spinE) + settled * 5 * Math.sin(tp * 1.3);
  const shot: keyof typeof SHOTS = tp >= T.exportIn ? "exportPng" : flipU >= 0.5 ? "saveMenu" : "layers";
  const shotMix = tp >= T.exportIn ? clamp01((tp - T.exportIn) / 0.12) : 1;
  const tapD = tp - T.tap;
  const press = tapD >= 0 && tapD < 0.3 ? 1 - 0.15 * Math.sin((Math.PI * tapD) / 0.3) : 1;

  // ---- captions: the owner's Tanglish words of each phrase, at most two lines, left of the sheet / phone
  const capFor = (k: number) => {
    const ws: Array<{ w: string; at: number; em: boolean }> = [];
    for (let i = PHASES[k].from; i <= PHASES[k].to; i++) ws.push({ w: W[i].w, at: W[i].s, em: EMPH.has(i) });
    // right limit: the sheet stack starts at x ~945 in phases A-C, the phone at x ~1090 in D-F
    const MAXW = k <= 2 ? 770 : 900;
    const est = (row: typeof ws, size: number) => row.reduce((a, x) => a + x.w.length * 0.55 * size * (x.em ? 1.15 : 1) + 0.26 * size, 0);
    for (const size of [66, 58, 52, 46, 42]) {
      const lines: Array<typeof ws> = [];
      let row: typeof ws = [];
      for (const x of ws) {
        if (row.length && est([...row, x], size) > MAXW) {
          lines.push(row);
          row = [];
        }
        row.push(x);
      }
      if (row.length) lines.push(row);
      if (lines.length <= 2 || size === 42) return { lines, size };
    }
    return { lines: [ws], size: 42 };
  };

  // ---- the one living grid point (Part 1's LivePointContext), gliding per phase
  const LP: Array<[number, number]> = [[900, 660], [250, 660], [900, 660], [900, 250], [900, 600], [900, 600]];
  const lpU = elevatorDoor(clamp01((tp - ps[cur]) / 0.6));
  const lpPrev = LP[Math.max(0, cur - 1)];
  const live: LivePoint = { x: lerp(lpPrev[0], LP[cur][0], lpU), y: lerp(lpPrev[1], LP[cur][1], lpU), k: 0.9, hue: 0.5 + 0.5 * Math.sin(tp * 0.4) };

  const focus = [
    { x: SHEET_X, y: SHEET_Y, r: 760, strength: 1 },
    { x: 480, y: 420, r: 560, strength: 0.75 },
  ];

  return (
    <LivePointContext.Provider value={live}>
      <AbsoluteFill style={{ background: C.canvas }}>
        <StudioCanvas t={tp} focus={focus} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />

        {/* ---------------- right: the calendar sheet stack, camera, riffle, exit ---------------- */}
        {out < 1 ? (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, perspective: 2000, perspectiveOrigin: `${SHEET_X}px ${SHEET_Y}px`, opacity: (1 - clamp01((out - 0.6) / 0.4)) }}>
            <div style={{ position: "absolute", left: SX0, top: SY0 + sheetY + (1 - sheetIn) * 70, width: SHEET_W, height: SHEET_H, opacity: clamp01(tp * 6),
              transformOrigin: `${NAME_C[0]}px ${NAME_C[1]}px`,
              transform: `translate(${camD[0] - 620 * out + landShake}px, ${camD[1] - 120 * out}px) scale(${camS * lerp(0.92, 1, sheetIn)}) rotateY(${-80 * out}deg) rotateZ(${-6 * out}deg)` }}>
              <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Sheet id="base" src="assets/calendars/08_August_2880x3840.jpg" t={tp} emboss={topIdx < 0} name={namePrinted} logo={logoPrinted}
                  sweeps={topIdx < 0 ? [[0.35, "gold"], [T.sweepGold, "gold"]] : []} />
              </div>
              {months.map((m, i) => {
                const r = T.riffle[i];
                if (tp < r) return null;
                const u = easeOutExpo(clamp01((tp - r) / 0.22));
                const snap = 1 + 0.025 * Math.exp(-(tp - r - 0.22) * 14) * (tp > r + 0.22 ? 1 : 0);
                const isTop = i === topIdx;
                return (
                  <div key={m} style={{ position: "absolute", left: 0, top: 0, transform: `translate(${lerp(760, fan[i].dx, u)}px, ${lerp(-40, 0, u)}px) rotate(${lerp(14, fan[i].rot, u)}deg) scale(${snap})`,
                    filter: u < 1 ? `blur(${(1 - u) * 6}px)` : undefined }}>
                    <Sheet id={`r${i}`} src={`assets/p2hook/months/${m}.jpg`} t={tp} emboss={isTop && i === months.length - 1 && landed === months.length} sweeps={isTop ? [[T.sweepSilver, "silver"]] : []} />
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* ---------------- left column, phase by phase ---------------- */}
        {tp < ps[1] + 0.05 ? <Invoice t={tp} T={T} /> : null}
        {tp >= ps[2] - 0.05 && tp < pe[3] + 0.05 ? (
          <div style={{ position: "absolute", left: 130, top: 140, opacity: vis(2) * (1 - clamp01((tp - pe[3] + 0.2) / 0.2)) }}><Year t={tp - ps[2]} /></div>
        ) : null}
        {tp >= ps[4] - 0.05 && tp < pe[4] + 0.05 ? (
          <div style={{ position: "absolute", left: 110, top: 250, opacity: vis(4) }}><FreeBadge t={tp - ps[4]} abs={tp} free={T.free} /></div>
        ) : null}
        {tp >= T.steps - 0.05 ? (
          <div style={{ position: "absolute", left: 110, top: 260 }}><Steps t={tp} T={T} /></div>
        ) : null}

        {/* ---------------- B: shop-name chip and logo chip morph onto the strip ---------------- */}
        {tp >= T.nameChip && tp < T.nameLand ? (() => {
          const pop = springHz(tp - T.nameChip, 2.4, 0.45);
          const u = elevatorDoor(clamp01((tp - T.nameFly) / (T.nameLand - T.nameFly)));
          const start: [number, number] = [470, 320];
          const c1: [number, number] = [start[0] + 220, start[1] - 160];
          const p = (() => {
            const m = 1 - u;
            return [m * m * start[0] + 2 * m * u * c1[0] + u * u * nameScr[0], m * m * start[1] + 2 * m * u * c1[1] + u * u * nameScr[1]];
          })();
          const fs = lerp(40, PRINT_SIZE * camS, u);
          const pill = 1 - u;
          const col = `rgb(${lerp(17, 138, u)},${lerp(17, 28, u)},${lerp(20, 42, u)})`;
          return (
            <div style={{ position: "absolute", left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${lerp(0.5, 1, pop)})`, opacity: clamp01((tp - T.nameChip) / 0.12),
              padding: `${18 * pill}px ${30 * pill}px`, borderRadius: 999, background: `rgba(255,255,255,${pill})`, boxShadow: pill > 0.05 ? `0 20px 44px rgba(17,17,20,${0.25 * pill})` : undefined,
              border: pill > 0.05 ? `3px solid rgba(255,121,0,${pill})` : undefined, whiteSpace: "nowrap", fontFamily: F.story, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: col, letterSpacing: 0.3 * (fs / PRINT_SIZE) }}>
              {SHOP}
            </div>
          );
        })() : null}
        {tp >= T.nameChip && tp < T.nameFly + 0.1 ? (
          <div style={{ position: "absolute", left: 470, top: 238, transform: "translate(-50%,-50%)", ...darkChip, fontSize: 24, letterSpacing: 3, padding: "8px 20px", opacity: clamp01((tp - T.nameChip) / 0.12) * (1 - clamp01((tp - T.nameFly) / 0.1)) }}>YOUR SHOP NAME</div>
        ) : null}
        {tp >= T.logoChip && tp < T.logoLand ? (() => {
          const pop = springHz(tp - T.logoChip, 2.4, 0.45);
          const u = elevatorDoor(clamp01((tp - T.logoFly) / (T.logoLand - T.logoFly)));
          const start: [number, number] = [230, 360];
          const c1: [number, number] = [260, 150];
          const m = 1 - u;
          const p = [m * m * start[0] + 2 * m * u * c1[0] + u * u * logoScr[0], m * m * start[1] + 2 * m * u * c1[1] + u * u * logoScr[1]];
          const size = lerp(120, 40 * camS, u);
          const card = 1 - u;
          return (
            <div style={{ position: "absolute", left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${lerp(0.4, 1, pop)}) rotate(${-8 * card}deg)`, opacity: clamp01((tp - T.logoChip) / 0.12),
              padding: 14 * card, borderRadius: 30 * card + 4, background: `rgba(255,255,255,${card})`, boxShadow: card > 0.05 ? `0 20px 44px rgba(17,17,20,${0.25 * card})` : undefined, border: card > 0.05 ? `3px solid rgba(255,121,0,${card})` : undefined }}>
              <Monogram size={size} />
            </div>
          );
        })() : null}
        {tp >= T.logoChip && tp < T.logoFly + 0.1 ? (
          <div style={{ position: "absolute", left: 230, top: 250, transform: "translate(-50%,-50%)", ...darkChip, fontSize: 24, letterSpacing: 3, padding: "8px 20px", opacity: clamp01((tp - T.logoChip) / 0.12) * (1 - clamp01((tp - T.logoFly) / 0.1)) }}>YOUR LOGO</div>
        ) : null}
        {/* landing flashes on the strip */}
        {[T.nameLand, T.logoLand].map((at, i) => {
          const d = tp - at;
          if (d < 0 || d > 0.5) return null;
          const e = easeOutExpo(d / 0.5);
          const c = i === 0 ? nameScr : logoScr;
          const rw = i === 0 ? 230 * camS : 34 * camS;
          const rh = i === 0 ? 22 * camS : 30 * camS;
          return <div key={i} style={{ position: "absolute", left: c[0] - rw * (1 + 0.3 * e), top: c[1] - rh * (1 + 0.6 * e), width: 2 * rw * (1 + 0.3 * e), height: 2 * rh * (1 + 0.6 * e), borderRadius: 999, border: `4px solid ${C.accentGold}`, opacity: 0.9 * (1 - e) }} />;
        })}
        <LoopOval t={tp} at={T.oval} dur={0.8} cx={nameScr[0]} cy={nameScr[1]} rx={(SHEET_W * 0.34) * camS} ry={22 * camS + 14} color={C.accent} width={4.5} hideAt={T.camOut + 0.1} />

        {/* ---------------- D-F: the 3D phone ---------------- */}
        {phoneOn ? (
          <Phone3D x={PX + pdx} y={PY + pdy} w={PW} h={PH} depth={26} rx={rx} ry={ry} rz={rz} scale={pScale} opacity={clamp01((tp - T.spin) / 0.1)}
            screen={<PhoneScreen shot={shot} prev={shot === "exportPng" ? "saveMenu" : undefined} mixIn={shotMix} />} />
        ) : null}
        {tapD >= 0 && tapD < 0.6 ? (() => {
          const e = easeOutExpo(tapD / 0.6);
          return (
            <>
              <div style={{ position: "absolute", left: SAVE_C[0] - 70 * e, top: SAVE_C[1] - 70 * e, width: 140 * e, height: 140 * e, borderRadius: "50%", border: `5px solid ${C.accentGold}`, opacity: 0.95 * (1 - e) }} />
              <div style={{ position: "absolute", left: SAVE_C[0] - 40, top: SAVE_C[1] - 40, width: 80, height: 80, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,194,71,0.7) 0%, rgba(255,194,71,0) 70%)", opacity: 1 - e }} />
            </>
          );
        })() : null}
        {tapD > -0.25 && tapD < 0.55 ? (
          // fingertip
          <div style={{ position: "absolute", left: SAVE_C[0] - 22, top: SAVE_C[1] - 22, width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.92)", border: "3px solid #2A2A30",
            boxShadow: "0 6px 14px rgba(17,17,20,0.35)", transform: `scale(${press * (tapD < 0 ? lerp(1.4, 1, clamp01((tapD + 0.25) / 0.25)) : 1)})`, opacity: clamp01((tapD + 0.25) / 0.12) * (1 - clamp01((tapD - 0.4) / 0.15)) }} />
        ) : null}
        <PointerArrow t={tp} at={T.arrow} dur={0.7} a={[860, 560]} c1={[920, 360]} c2={[1000, 200]} b={[SAVE_C[0] - 66, SAVE_C[1] + 2]} width={9} head={38} hideAt={T.exportIn + 0.3} />

        {/* ---------------- Tanglish captions (Mute-Test): owner's words only, dark ink on a soft light plate ---------------- */}
        {PHASES.map((_, k) => {
          // strictly sequential: the old line is gone before the next one starts (no two captions at once)
          const o = clamp01((t - ps[k] + 0.02) / 0.06) * (k === PHASES.length - 1 ? 1 : 1 - clamp01((t - pe[k] + 0.02) / 0.06));
          if (o <= 0) return null;
          const cl = capFor(k);
          const lh = cl.size * 1.28;
          return (
            <div key={k} style={{ position: "absolute", left: 112, top: 930 - cl.lines.length * lh - 18, opacity: o, padding: "14px 22px 10px 18px", borderRadius: 26,
              background: "rgba(250,250,252,0.94)", boxShadow: "0 0 34px 18px rgba(250,250,252,0.9)" }}>
              {cl.lines.map((row, li) => (
                <div key={li} style={{ display: "flex", alignItems: "baseline", whiteSpace: "pre", height: lh }}>
                  {row.map((x, wi) => <CapWord key={wi} w={x.w} at={x.at} t={t} size={cl.size} em={x.em} />)}
                </div>
              ))}
            </div>
          );
        })}

        <ToolBadge t={tp} />
        <Lockup t={tp} />
        <div style={{ position: "absolute", left: 130, top: 52, ...goldChip, fontSize: 20, letterSpacing: 3, padding: "6px 16px" }}>DRAFT PREVIEW · 720p · p2-hook</div>
      </AbsoluteFill>
    </LivePointContext.Provider>
  );
};
