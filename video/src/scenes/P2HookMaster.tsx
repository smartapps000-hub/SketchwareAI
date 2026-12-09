// Part 2 `p2-hook` (0:00-0:14.1), Motion-Master version of 9 Dec 2026: native 1920x1080 at 60 fps, silent (the audio is
// mixed and muxed separately). Built from the validated P2HookPreview (left untouched: it reproduces the 720p DRAFT); every
// beat still comes from hookTimes(props) / masterTimes(props), so the picture follows the voice's word times.
// Mechanics per phrase (one each beyond the captions; table and reasons in video/docs/p2-hook-master-plan.md):
//  captions: KineticText (reserved layout, semantic faces, one black pill on "100% free"), A-F
//  C: PaperStack riffle of the five month sheets (5 f stagger, flex only in flight, contact shadow tightens on landing)
//  D: one-shot grid converge / impact / reverse onto the landing phone (lit dots at native size, Kumkuma / Pasupu)
//  shadows on the sheets and the phone: ShadowRig values (styleguide section 16), drawn outside any clip.
// Not used here on purpose: PhoneWrap, ExternalCard, CameraStage (see the plan).
// v2 (owner's list, 9 Dec 2026; docs/p2-hook-v2-plan.md): silver sheen on the PixelLab logo and the phone rail, slim glass
// callouts instead of the heavy cards, the owner's real PixelLab recordings on the phone (safe windows only) with deep
// turmeric touch ripples, a curved silver-titanium rail, a dashed loop arrow, the template name faded out before the print,
// invoice prices as Rs ????; every new event has a cue in masterCues().
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../engine/fonts";
import { StudioCanvas, LivePointContext, type LivePoint } from "../engine/Canvas";
import { C, F } from "../engine/tokens";
import { clamp01, drift, easeOutExpo, easeInOutCubic, lerp, springHz } from "../engine/motion";
import { cubicBezier, elevatorDoor, hitStop } from "../utils/springs";
import { Phone3D, PHONE_INSET } from "../engine/Phone3D";
import { LoopOval, ScribbleCross } from "../engine/HandDrawn";
import { PHASES, HOOK_WORDS, hookTimes, masterTimes, P2_HOOK_DEFAULT, type P2HookProps, type V2Ripple } from "../data/p2HookTimes";
import { KineticText, PaperStack, gridPaths, impactReaction, shadowCss, GRID_PITCH, type Face, type KLine } from "../engine/motion/index";

import { P2_HOOK_FPS, P2_HOOK_FRAMES, P2_HOOK_SECONDS } from "./P2HookPreview";
export { P2_HOOK_FPS, P2_HOOK_FRAMES };

// ------------------------------------------------------------------------------------------------ Tanglish captions
// semantic faces, chosen at layout time (never animated): bold = topic / number / result, italic = action or contrast.
// Only faces fonts.ts loads (Open Sauce One 500 / 800 / 400 italic / 700 italic).
const BOLD = new Set([11, 12, 13, 14, 19, 20, 28, 29, 30]); // 2027 Premium Universal Calendar · 100% free · simple shortcut steps
const ITAL = new Set([4, 25, 32]); // lekunda (contrast), create, chuddam (actions)
const PILL = new Set([19, 20]); // ONE black pill per scene: the payoff "100% free"
const faceOf = (i: number): Face => (BOLD.has(i) ? "bold" : ITAL.has(i) ? "italic" : "medium");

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
const StripPrint: React.FC<{ name: number; logo: number; cover: number }> = ({ name, logo, cover }) => (
  <>
    {/* v2: the template line "YOUR COMPANY / SHOP NAME HERE" + "(ADVT SPACE)" fades out COMPLETELY (feathered cream patch that
        stays between the strip's double rules, so nothing is cut at the top) before the printed name lands */}
    {cover > 0 ? (
      <div style={{ position: "absolute", inset: 0, opacity: cover }}>
        <div style={{ position: "absolute", left: 176 * K, top: 1155 * K, width: 608 * K, height: 32 * K, background: "#FFFDF1", boxShadow: "0 0 4px 2px #FFFDF1", borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 382 * K, top: 1188 * K, width: 196 * K, height: 24 * K, background: "#FFFDF1", boxShadow: "0 0 4px 2px #FFFDF1", borderRadius: 3 }} />
      </div>
    ) : null}
    {name > 0 ? (
      <div style={{ position: "absolute", inset: 0, opacity: name }}>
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

const Sheet: React.FC<{ id: string; src: string; t: number; emboss?: boolean; sweeps?: Array<[number, "gold" | "silver"]>; name?: number; logo?: number; cover?: number; w?: number; shadow?: boolean; lift?: number }> = ({
  id, src, t, emboss = false, sweeps = [], name = 1, logo = 1, cover = 1, w = SHEET_W, shadow = true, lift = 0,
}) => {
  const h = (w * 4) / 3;
  const lx = lerp(-120, w + 160, (t * 0.28) % 1);
  const ly = 160 + lx * 0.55;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 12 * (w / SHEET_W), overflow: "hidden", background: "#FFF",
      boxShadow: shadow ? shadowCss(lift, 1) : undefined }}>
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
        <StripPrint name={name} logo={logo} cover={Math.max(cover, name)} />
        {/* the template's footer badge carries the old "AI TECH APPS" lettering: cover it with the clean emblem (brand is "AiTechApp") */}
        <div style={{ position: "absolute", left: (BADGE.x - BADGE.r) * K, top: (BADGE.y - BADGE.r) * K, width: 2 * BADGE.r * K, height: 2 * BADGE.r * K, borderRadius: "50%", overflow: "hidden", background: "#FFF" }}>
          <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ position: "absolute", width: (640 / 481.3) * 2 * BADGE.r * K, height: (640 / 481.3) * 2 * BADGE.r * K, left: BADGE.r * K - 325 * ((2 * BADGE.r * K) / 481.3), top: BADGE.r * K - 322 * ((2 * BADGE.r * K) / 481.3) }} />
        </div>
      </div>
      {sweeps.map(([at, kind], i) => <Sweep key={i} t={t} at={at} kind={kind} w={w} h={h} />)}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ v2: slim glass callouts
// thin height, 1 px light edge, soft TRANSPARENT dark shadow layers (fitted to read like the V3 card ramp on the stage,
// drawn outside any clip), no heavy fill: a frosted white glass over the stage.
const glass: React.CSSProperties = {
  background: "linear-gradient(180deg, rgba(255,255,255,0.84) 0%, rgba(251,251,253,0.66) 100%)",
  backdropFilter: "blur(14px) saturate(1.06)",
  WebkitBackdropFilter: "blur(14px) saturate(1.06)",
  border: "1px solid rgba(255,255,255,0.96)",
  // fitted (recommended, not source values) so the stage under a callout reads like the V3 card ramp #878787 -> #E5E5E5
  boxShadow: "inset 0 0 0 0.5px rgba(17,17,20,0.07), 0 1px 2px rgba(17,17,20,0.30), 0 8px 14px -2px rgba(17,17,20,0.30), 0 18px 28px -6px rgba(17,17,20,0.34), 0 30px 44px -12px rgba(17,17,20,0.22)",
  boxSizing: "border-box",
  color: C.ink,
  whiteSpace: "nowrap",
};
const ui = (size: number, weight = 700, ls = 2): React.CSSProperties => ({ fontFamily: F.uiTech, fontWeight: weight, fontSize: size, letterSpacing: ls, lineHeight: 1 });

/** One slim callout: floats in (spring, 8 f fade), drifts, slides out left. Frames on the 60 fps clock. */
const Callout: React.FC<{ frame: number; at: number; out?: number; x: number; y: number; h?: number; r?: number; seed: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  frame, at, out = Infinity, x, y, h = 56, r = 999, seed, style, children,
}) => {
  if (frame < at || frame > out + 14) return null;
  const s = springHz((frame - at) / 60, 2.3, 0.62);
  const e = easeAway(clamp01((frame - out) / 12));
  const t = frame / 60;
  return (
    <div style={{ position: "absolute", left: x, top: y, height: h, borderRadius: r, ...glass, display: "flex", alignItems: "center", gap: 14, padding: `0 ${h * 0.42}px`,
      opacity: clamp01((frame - at) / 8) * (1 - e), transform: `translate(${(1 - s) * -26 - 70 * e + drift(t, seed + "x", 2)}px, ${(1 - s) * 14 + drift(t, seed + "y", 2.5)}px)`, ...style }}>
      {children}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ A: designer invoice (slim)
const Invoice: React.FC<{ t: number; frame: number; T: ReturnType<typeof hookTimes> }> = ({ t, frame, T }) => {
  const flip = easeAway(clamp01((t - T.flipA) / 0.3));
  const crossed = clamp01((t - T.cross1) / 0.25);
  const kick = t >= T.cross1 ? 6 * Math.exp(-(t - T.cross1) * 9) * Math.sin((t - T.cross1) * 50) : 0;
  const hand = t * 160;
  const at0 = Math.round(T.cardIn * 60);
  const row = (i: number, label: string, bold = false) => (
    <Callout key={label} frame={frame} at={at0 + 4 * i} x={0} y={66 + i * 64} h={52} r={16} seed={`inv${i}`} style={{ width: 500, justifyContent: "space-between" }}>
      <span style={ui(27, bold ? 700 : 500, 0.5)}>{label}</span>
      <span style={{ ...ui(27, 700, 1.5), opacity: 1 - 0.35 * crossed }}>₹ ????</span>
    </Callout>
  );
  return (
    <div style={{ position: "absolute", left: 130, top: 230, width: 560, height: 420, perspective: 1600, opacity: 1 - clamp01((flip - 0.85) / 0.15) }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "0% 50%", transform: `translate(${kick}px, 0) rotateY(${-88 * flip}deg)` }}>
        <Callout frame={frame} at={at0} x={0} y={0} h={48} seed="invh"><span style={ui(23, 700, 3)}>DESIGNER FEE · INVOICE</span></Callout>
        {row(0, "Logo design")}
        {row(1, "Calendar layout")}
        {row(2, "Changes (x3)")}
        {row(3, "TOTAL", true)}
        <Callout frame={frame} at={Math.round(T.clockIn * 60)} x={300} y={330} h={50} seed="clk">
          <svg width={30} height={30} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={42} fill="none" stroke={C.ink} strokeWidth={9} />
            <line x1={50} y1={50} x2={50} y2={22} stroke={C.ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${hand} 50 50)`} />
            <line x1={50} y1={50} x2={70} y2={50} stroke={C.ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${hand / 12} 50 50)`} />
          </svg>
          <span style={ui(22, 700, 3)}>WAIT • PAY</span>
        </Callout>
      </div>
      {flip < 0.05 ? (
        <div style={{ position: "absolute", left: -130, top: -170 }}>
          <ScribbleCross t={t} at={T.cross1} gap={T.cross2 - T.cross1} x={120} y={160} w={560} h={430} color="#E8431C" width={13} />
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ C: 2027 + months (slim)
const MONTHS = ["JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const CCallouts: React.FC<{ frame: number; V: ReturnType<typeof masterTimes>["v2"]; landings: number[] }> = ({ frame, V, landings }) => {
  // AUG is the base sheet (on screen from the start); the riffle lands JUL, SEP, OCT, NOV, DEC
  const chipAt = [landings[0], V.monthChips, landings[1], landings[2], landings[3], landings[4]];
  const lastLanded = chipAt.reduce((a, f, i) => (frame >= f && f >= chipAt[a] ? i : a), 1);
  return (
    <>
      <Callout frame={frame} at={V.cIn[0]} out={V.cOut} x={130} y={250} h={108} r={30} seed="c27" style={{ gap: 22 }}>
        <span style={{ fontFamily: F.display, fontSize: 84, lineHeight: 1, letterSpacing: 2, color: C.ink }}>2027</span>
        <span style={{ width: 1, height: 52, background: "rgba(17,17,20,0.18)" }} />
        <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={ui(25, 700, 3)}>PREMIUM · UNIVERSAL</span>
          <span style={ui(25, 500, 3)}>CALENDAR</span>
        </span>
      </Callout>
      <Callout frame={frame} at={V.cIn[1]} out={V.cOut + 3} x={130} y={380} h={58} seed="cpart"><span style={ui(25, 700, 3)}>JULY – DECEMBER · PART 2</span></Callout>
      {MONTHS.map((m, i) => {
        if (frame < chipAt[i] && frame < V.monthChips) return null;
        const at = Math.max(V.monthChips, chipAt[i]);
        const lit = i === lastLanded;
        return (
          <Callout key={m} frame={frame} at={at} out={V.cOut + 6} x={130 + i * 96} y={460} h={52} r={16} seed={`m${i}`} style={{ width: 86, justifyContent: "center", padding: 0 }}>
            <span style={ui(22, 700, 2)}>{m}</span>
            {lit ? <span style={{ position: "absolute", left: 14, right: 14, bottom: 6, height: 3, borderRadius: 2, background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})` }} /> : null}
          </Callout>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------------------------------------ E: what is free (slim)
const Icon: React.FC<{ d: React.ReactNode }> = ({ d }) => (
  <svg width={34} height={34} viewBox="0 0 100 100" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ECallouts: React.FC<{ frame: number; V: ReturnType<typeof masterTimes>["v2"] }> = ({ frame, V }) => (
  <>
    <Callout frame={frame} at={V.eIn[0]} out={V.eOut} x={130} y={310} h={64} seed="e1">
      <Icon d={<><path d="M50 14 L88 34 L50 54 L12 34 Z" /><path d="M12 52 L50 72 L88 52" /><path d="M12 70 L50 90 L88 70" /></>} />
      <span style={ui(25, 700, 2.5)}>PLP FILES · EDITABLE LAYERS</span>
    </Callout>
    <Callout frame={frame} at={V.eIn[1]} out={V.eOut + 3} x={130} y={394} h={64} seed="e2">
      <Icon d={<><rect x={14} y={18} width={72} height={64} rx={10} /><circle cx={36} cy={40} r={8} /><path d="M18 76 L44 54 L60 68 L70 60 L84 74" /></>} />
      <span style={ui(25, 700, 2.5)}>4K PNG · PRINT-READY</span>
    </Callout>
    <Callout frame={frame} at={V.eIn[2]} out={V.eOut + 6} x={130} y={478} h={64} seed="e3">
      <span style={{ ...ui(29, 800, 0.5), fontFamily: F.body }}>₹ 0</span>
      <span style={{ width: 1, height: 26, background: "rgba(17,17,20,0.18)" }} />
      <span style={ui(25, 700, 2.5)}>NO DESIGNER FEE</span>
    </Callout>
  </>
);

// ------------------------------------------------------------------------------------------------ F: Download -> Edit -> 4K Print (slim)
const STEP_Y = [310, 394, 478];
const Steps: React.FC<{ t: number; frame: number; T: ReturnType<typeof hookTimes>; V: ReturnType<typeof masterTimes>["v2"] }> = ({ t, frame, T, V }) => {
  const items: Array<[React.ReactNode, string]> = [
    [<><path d="M50 12 V58" /><path d="M30 40 L50 62 L70 40" /><path d="M16 76 H84" /></>, "DOWNLOAD"],
    [<><path d="M24 76 L30 56 L62 24 L76 38 L44 70 Z" /><path d="M56 30 L70 44" /></>, "EDIT"],
    [<><path d="M28 34 V16 H72 V34" /><rect x={14} y={34} width={72} height={34} rx={8} /><path d="M28 56 H72 V86 H28 Z" /></>, "4K PRINT"],
  ];
  return (
    <>
      {items.map(([d, label], i) => {
        const lit = t >= T.stepLit[i];
        const s = lit ? springHz(t - T.stepLit[i], 2.4, 0.42) : 0;
        return (
          <Callout key={label} frame={frame} at={V.fIn + 5 * i} x={130} y={STEP_Y[i]} h={64} seed={`st${i}`} style={{ width: 340 }}>
            <span style={{ width: 32, height: 32, borderRadius: 16, background: lit ? C.ink : "#E5E5EA", color: lit ? "#FFFFFF" : "#3A3A40", ...ui(18, 700, 0), display: "flex", alignItems: "center", justifyContent: "center",
              transform: `scale(${lit ? 1 + 0.12 * Math.sin(Math.min(1, s) * Math.PI) : 1})` }}>{i + 1}</span>
            <Icon d={d} />
            <span style={ui(25, 700, 2.5)}>{label}</span>
            {lit ? <span style={{ position: "absolute", left: 22, bottom: 7, height: 3, borderRadius: 2, width: `${Math.min(1, s) * 82}%`, background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})` }} /> : null}
          </Callout>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------------------------------------ v2: dashed loop arrow
// draw-on = a solid mask stroke with stroke-dashoffset (pathLength 1); the visible stroke is dashed and keeps marching
// gently; the head (ink chevron) lands on the button on its beat. Ink dashes with a thin white halo (reads on the stage
// and over the phone's dark toolbar).
type Pt = [number, number];
const DashedLoopArrow: React.FC<{ frame: number; at: number; dur: number; a: Pt; b: Pt; hideAt: number }> = ({ frame, at, dur, a, b, hideAt }) => {
  if (frame < at) return null;
  const fade = 1 - clamp01((frame - hideAt) / 15);
  if (fade <= 0) return null;
  const p = elevatorDoor(clamp01((frame - at) / dur));
  // a -> right, curl up into a small loop, then a long easy run into the button
  const L: Pt = [a[0] + 300, a[1] - 40]; // loop centre region
  const c2: Pt = [b[0] - 170, b[1] + 6];
  const d = `M ${a[0]} ${a[1]} C ${a[0] + 120} ${a[1] + 30}, ${L[0] - 40} ${L[1] + 60}, ${L[0] + 30} ${L[1]} C ${L[0] + 80} ${L[1] - 50}, ${L[0] + 10} ${L[1] - 110}, ${L[0] - 30} ${L[1] - 70}`
    + ` C ${L[0] - 70} ${L[1] - 30}, ${L[0] - 10} ${L[1] + 20}, ${L[0] + 80} ${L[1] - 10} C ${L[0] + 200} ${L[1] - 50}, ${c2[0]} ${c2[1]}, ${b[0]} ${b[1]}`;
  const ang = (Math.atan2(b[1] - c2[1], b[0] - c2[0]) * 180) / Math.PI;
  const hs = springHz((frame - at - dur * 0.92) / 60, 2.6, 0.45);
  const march = -(frame - at) * 0.55;
  const head = 26;
  const v = `M ${-head} ${-head * 0.62} L 0 0 L ${-head} ${head * 0.62}`;
  const id = "dla";
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", opacity: fade }}>
      <defs>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        </mask>
      </defs>
      <g mask={`url(#${id}-m)`}>
        <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeDasharray="16 13" strokeDashoffset={march} opacity={0.9} />
        <path d={d} fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="16 13" strokeDashoffset={march} />
      </g>
      {hs > 0 ? (
        <g transform={`translate(${b[0]} ${b[1]}) rotate(${ang}) scale(${hs})`}>
          <path d={v} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
          <path d={v} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
};

// ------------------------------------------------------------------------------------------------ phone screen (real recordings + screenshots)
// The owner's own PixelLab screen recordings (576 x 1280): the status bar (y < 74) and the navigation bar (y > 1144) are
// cropped away, which leaves 576 x 1070 = the screen box's own aspect (cover, 1 px a side): no stretch, no letterbox.
const REC_TOP = 74;
const REC_BOT = 1144;
const REC_S0 = SCR_H / (REC_BOT - REC_TOP);
const REC_X0 = (SCR_W - 576 * REC_S0) / 2;
const TURMERIC = "#E5A500";
const TURMERIC_RING = "#D99B00";

/** deep-turmeric touch ripple (AiTechApp override): a dot + one expanding ring; on a light surface a 2 px ink keyline sits
 *  outside the turmeric stroke (turmeric alone is ~2:1 there). `k` = screen px per local px (keeps sizes in screen px). */
const Ripple: React.FC<{ frame: number; r: V2Ripple; k: number }> = ({ frame, r, k }) => {
  const d = frame - r.f;
  const end = r.kind === "drag" ? (r.until ?? r.f + 40) + 10 : r.f + 16;
  if (d < 0 || frame > end) return null;
  const u = r.kind === "drag" ? elevatorDoor(clamp01((frame - r.f - 6) / ((r.until ?? r.f + 40) - r.f - 6))) : 0;
  const x = r.to ? lerp(r.x, r.to[0], u) : r.x;
  const y = r.to ? lerp(r.y, r.to[1], u) : r.y;
  const ring = clamp01(d / 16);
  // a tap ends by SHRINKING (no opacity fade), a drag lifts off by shrinking after `until`: turmeric stays opaque on every frame
  const shrink = r.kind === "drag" ? 1 - clamp01((frame - (r.until ?? 0)) / 10) : 1 - clamp01((d - 10) / 6);
  const fadeOut = 1;
  const R = (14 + 30 * easeOutExpo(ring)) / k;
  const dotR = 11 / k;
  const sw = 3.5 / k;
  const kl = 2.5 / k;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: fadeOut }}>
      {/* the ring fades by THINNING (stroke and keyline stay opaque), so turmeric is never a pale ghost on a light surface */}
      {ring < 1 ? (
        <div style={{ position: "absolute", left: -R, top: -R, width: 2 * R, height: 2 * R, borderRadius: "50%", border: `${sw * (1 - 0.7 * ring)}px solid ${TURMERIC_RING}`, boxSizing: "border-box",
          boxShadow: r.light ? `0 0 0 ${kl * (1 - 0.6 * ring)}px ${C.ink}` : undefined }} />
      ) : null}
      {/* the touch dot: a solid deep-turmeric disc (ring shade edge); on light surfaces a 2.5 px ink keyline outside it */}
      <div style={{ position: "absolute", left: -dotR, top: -dotR, width: 2 * dotR, height: 2 * dotR, borderRadius: "50%", background: TURMERIC, border: `${sw * 0.6}px solid ${TURMERIC_RING}`, boxSizing: "border-box",
        boxShadow: r.light ? `0 0 0 ${kl}px ${C.ink}` : undefined, transform: `scale(${(d < 4 ? lerp(1.35, 1, d / 4) : 1) * shrink})` }} />
    </div>
  );
};

const RecLayer: React.FC<{ frame: number; seg: { at: number; file: string; fromSec: number; rate: number }; until: number; zoom: number; fx: number; fy: number; ripples: V2Ripple[] }> = ({ frame, seg, until, zoom, fx, fy, ripples }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 576, height: 1280, transformOrigin: "0 0",
    transform: `translate(${fx}px, ${fy}px) scale(${zoom}) translate(${-fx}px, ${-fy}px) translate(${REC_X0}px, ${-REC_TOP * REC_S0}px) scale(${REC_S0})` }}>
    <Sequence from={seg.at} durationInFrames={until - seg.at + 2} layout="none">
      <OffthreadVideo src={staticFile(seg.file)} trimBefore={Math.round(seg.fromSec * 60)} playbackRate={seg.rate} muted style={{ position: "absolute", left: 0, top: 0, width: 576, height: 1280 }} />
    </Sequence>
    {ripples.map((r, i) => <Ripple key={i} frame={frame} r={r} k={REC_S0 * zoom} />)}
  </div>
);

/** The phone's screen: real recordings first (D, E), then the owner's real screenshots after the flip (F). */
const PhoneScreen: React.FC<{ frame: number; V: ReturnType<typeof masterTimes>["v2"]; useShots: boolean; shot: keyof typeof SHOTS; prev?: keyof typeof SHOTS; mixIn?: number }> = ({ frame, V, useShots, shot, prev, mixIn = 1 }) => {
  if (!useShots) {
    const seg2 = frame >= V.rec2.at;
    const seg = seg2 ? V.rec2 : V.rec1;
    const end = seg2 ? V.flipHalf + 4 : V.rec2.at;
    // live focus zoom / pan (our camera on the real footage): seg 1 pushes toward the shop strip, seg 2 into the layers column
    const u = elevatorDoor(clamp01((frame - seg.at - (seg2 ? 4 : 40)) / (seg2 ? 50 : 70)));
    const zoom = seg2 ? lerp(1, 1.16, u) : lerp(1, 1.1, u);
    const fx = seg2 ? lerp(SCR_W * 0.3, SCR_W * 0.22, u) : SCR_W * 0.5;
    const fy = seg2 ? SCR_H * 0.55 : lerp(SCR_H * 0.55, SCR_H * 0.62, u);
    return (
      <div style={{ position: "absolute", inset: 0, background: "#000", overflow: "hidden" }}>
        <RecLayer key={seg2 ? "r2" : "r1"} frame={frame} seg={seg} until={end} zoom={zoom} fx={fx} fy={fy} ripples={seg2 ? V.ripples.filter((r) => r.on === "rec2") : []} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: "#000" }}>
      {prev && mixIn < 1 ? <Img src={staticFile(SHOTS[prev])} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      <Img src={staticFile(SHOTS[shot])} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: mixIn }} />
      {/* the save-menu tap, in screenshot px (the box has the screenshot's exact aspect: px * SK) */}
      <div style={{ position: "absolute", left: 0, top: 0, width: SHOT_W, height: SHOT_H, transform: `scale(${SK})`, transformOrigin: "0 0" }}>
        {V.ripples.filter((r) => r.on === "shot").map((r, i) => <Ripple key={i} frame={frame} r={r} k={SK} />)}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ v2: silver sheen
/** progress 0..1 of the active pass (passes of `len` frames), or -1 */
const passU = (frame: number, starts: number[], len: number) => {
  for (const s0 of starts) if (frame >= s0 && frame < s0 + len) return (frame - s0) / len;
  return -1;
};

/** Tool badge (top-right): the original blue PixelLab icon on round-logo material (#FFFFFF -> #E3E3E3, darker #52524F
 *  curved edge, soft cast shadow falling right-down from the one key light, upper left). The silver sheen is a soft-light
 *  band clipped to the tile, travelling along the key light's direction: it lifts the material and the icon together, so it
 *  reads as light on the surface, not a sticker; the icon's own colours stay. */
const ToolBadge: React.FC<{ t: number; frame: number; passes: number[] }> = ({ t, frame, passes }) => {
  const u = passU(frame, passes, 54);
  const bx = u >= 0 ? lerp(-90, 190, elevatorDoor(u)) : -200;
  return (
    <div style={{ position: "absolute", right: 46 + drift(t, "tb-x", 2), top: 38 + drift(t, "tb-y", 2), width: 112, height: 112, borderRadius: 28, rotate: `${6 + 2 * Math.sin(t * 0.5)}deg`,
      background: "radial-gradient(circle at 30% 24%, #FFFFFF 0%, #FAFAFA 42%, #E3E3E3 100%)",
      boxShadow: "inset -1.5px -2.5px 3px rgba(82,82,79,0.50), inset 1px 1.5px 1px rgba(255,255,255,1), 0 2px 4px rgba(17,17,20,0.12), 8px 14px 26px rgba(17,17,20,0.16)",
      display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", isolation: "isolate" }}>
      <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ width: 88, height: 88, objectFit: "contain" }} />
      {u >= 0 ? (
        <>
          <div style={{ position: "absolute", top: -30, left: bx, width: 60, height: 180, transform: "rotate(24deg)", mixBlendMode: "soft-light",
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 100%)", opacity: Math.sin(Math.PI * u) }} />
          <div style={{ position: "absolute", top: -30, left: bx + 22, width: 16, height: 180, transform: "rotate(24deg)", mixBlendMode: "screen",
            background: "linear-gradient(90deg, rgba(232,234,238,0) 0%, rgba(232,234,238,0.45) 50%, rgba(232,234,238,0) 100%)", opacity: Math.sin(Math.PI * u) }} />
        </>
      ) : null}
    </div>
  );
};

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

// ------------------------------------------------------------------------------------------------ D: grid impact
// One-shot converge -> impact -> reverse on the StudioCanvas lattice (56 px, same drift), only on the phone's centre row
// (from the right edge) and centre column (top and bottom): the left half holds text, so no head runs there. Lit dots keep
// the canvas dot's native radius; only colour and opacity change (converge = Kumkuma, reverse = Pasupu).
export const GRID_DOT_R = 2.1 * 1.4; // StudioCanvas dot radius at gridBoost 1.9 (2.94 px)
export const PHONE_RECT = { x: PX - PW / 2, y: PY - PH / 2, w: PW, h: PH };
const KUMKUMA = "#DF142A";
const PASUPU = "#FFC247";
const GridImpact: React.FC<{ frame: number; t: number; impact: number; step: number; hold: number }> = ({ frame, t, impact, step, hold }) => {
  if (frame < impact - 40 || frame > impact + hold + 40) return null;
  const gx = drift(t, "grid-x", 3);
  const gy = drift(t, "grid-y", 3);
  const { paths } = gridPaths(PHONE_RECT, 1920, 1080);
  const tail = 3 * step;
  const head = (d: number) => (d < 0 ? 0 : d <= tail ? 1 - d / tail : 0);
  const dots: React.ReactNode[] = [];
  for (const p of paths) {
    if (p.dir === "L") continue;
    const n = p.nodes.length;
    p.nodes.forEach((nd, k) => {
      const a = impact - (n - 1 - k) * step;
      const b = impact + hold + (n - 1 - k) * step;
      const gIn = head(frame - a);
      const gOut = head(frame - b);
      const g = Math.max(gIn, gOut);
      if (g <= 0.02) return;
      dots.push(<circle key={`${p.dir}${k}`} cx={28 + nd.c * GRID_PITCH + gx} cy={28 + nd.r * GRID_PITCH + gy} r={GRID_DOT_R} fill={gIn >= gOut ? KUMKUMA : PASUPU} opacity={0.55 + 0.45 * g} />);
    });
  }
  return <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>{dots}</svg>;
};

// ------------------------------------------------------------------------------------------------ scene
export const P2HookMaster: React.FC<P2HookProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // captions run on the real clock
  const T = hookTimes(props);
  const M = masterTimes(props);
  const V = M.v2;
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
  // the vertical move leads the zoom on the way in and trails it on the way out, so the sheet's lower-left corner rises
  // clear of the caption plate before it swings left (the preview's shared factor crossed the plate for ~10 frames)
  const camFy = elevatorDoor(clamp01((tp - T.camIn) / (0.65 * 0.35))) * (1 - cubicBezier(0.45, 0, 0.25, 1)(clamp01((tp - T.camOut - 0.39) / 0.21)));
  const camD: [number, number] = [(CAM_T[0] - CAM_O[0]) * camF, (CAM_T[1] - CAM_O[1]) * camFy];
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
  // the template line fades out completely before the name chip flies (no overlap with the print, no crop)
  const coverU = clamp01((tp - T.nameChip - 0.1) / Math.max(0.05, T.nameFly + 0.1 - T.nameChip - 0.1)); // gone before the chip even starts its flight
  const logoPrinted = tp >= T.logoLand ? 1 : 0;

  // ---- sheet stack (A-C) and its exit (D)
  const sheetIn = springHz(tp - 0.05, 1.1, 0.62);
  const out = easeAway(clamp01((tp - T.sheetOut) / 0.4));
  const months = ["m07", "m09", "m10", "m11", "m12"];
  const topIdx = frame >= M.riffleArrive ? 0 : -1; // -1: the base August sheet is on top (emboss + gold sweep only then)

  // ---- phone
  const imp = impactReaction(frame, M.gridImpact);
  const spinU = clamp01((tp - T.spin) / 1.0);
  const spinE = easeSpin(spinU);
  const phoneOn = tp >= T.spin;
  const flipU = clamp01((tp - T.flipF) / 0.65);
  const flipE = easeInOutCubic(flipU);
  const settled = clamp01((tp - T.spin - 0.9) / 0.6);
  // v2: a resting yaw of -8 deg keeps the curved silver side rail (and its edge shine) in view while the phone rests
  const ry = 270 * (1 - spinE) + 360 * flipE + settled * (-8 + 3 * Math.sin(tp * 0.7));
  const rz = -25 * (1 - spinE) + settled * 1.2 * Math.sin(tp * 0.5 + 1);
  const rx = settled * 2.5 * Math.sin(tp * 0.6 + 0.4);
  const pScale = lerp(0.6, 1, springHz(tp - T.spin, 1.15, 0.5)) * (1 - 0.06 * Math.sin(flipU * Math.PI)) * imp.scale;
  const pdx = 520 * (1 - spinE);
  const pdy = -300 * (1 - spinE) + settled * 5 * Math.sin(tp * 1.3) + imp.dy;
  const shot: keyof typeof SHOTS = tp >= T.exportIn ? "exportPng" : "saveMenu";
  const useShots = flipU >= 0.5;
  const shineU = passU(frame, V.bezelShine, 45);
  const shotMix = tp >= T.exportIn ? clamp01((tp - T.exportIn) / 0.12) : 1;

  // ---- captions: the owner's Tanglish words of each phrase, at most two lines, left of the sheet / phone
  const capFor = (k: number) => {
    const ws: Array<{ w: string; at: number; em: boolean; i: number }> = [];
    for (let i = PHASES[k].from; i <= PHASES[k].to; i++) ws.push({ w: W[i].w, at: W[i].s, em: BOLD.has(i), i });
    // right limit: the sheet stack starts at x ~945 in phases A-C, the phone at x ~1090 in D-F
    const MAXW = k <= 2 ? 770 : 900;
    const est = (row: typeof ws, size: number) => row.reduce((a, x) => a + x.w.length * 0.55 * size * (x.em ? 1.06 : 1) + (PILL.has(x.i) ? 0.35 : 0.26) * size, 0);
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
        <GridImpact frame={frame} t={tp} impact={M.gridImpact} step={M.gridStep} hold={M.gridHold} />

        {/* ---------------- right: the calendar sheet stack, camera, riffle, exit ---------------- */}
        {out < 1 ? (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, perspective: 2000, perspectiveOrigin: `${SHEET_X}px ${SHEET_Y}px`, opacity: (1 - clamp01((out - 0.6) / 0.4)) }}>
            <div style={{ position: "absolute", left: SX0, top: SY0 + sheetY + (1 - sheetIn) * 70, width: SHEET_W, height: SHEET_H, opacity: clamp01(tp * 6),
              transformOrigin: `${NAME_C[0]}px ${NAME_C[1]}px`,
              transform: `translate(${camD[0] - 620 * out + landShake}px, ${camD[1] - 120 * out}px) scale(${camS * lerp(0.92, 1, sheetIn)}) rotateY(${-80 * out}deg) rotateZ(${-6 * out}deg)` }}>
              <div style={{ position: "absolute", left: 0, top: 0 }}>
                <Sheet id="base" src="assets/calendars/08_August_2880x3840.jpg" t={tp} emboss={topIdx < 0} name={namePrinted} logo={logoPrinted} cover={coverU} lift={Math.max(1 - sheetIn, out)}
                  sweeps={topIdx < 0 ? [[0.35, "gold"], [T.sweepGold, "gold"]] : []} />
              </div>
              <PaperStack sheets={months.map((m) => staticFile(`assets/p2hook/months/${m}.jpg`))} srcW={960} srcH={1280} cx={SHEET_W / 2} cy={SHEET_H / 2} h={SHEET_H}
                arriveAt={M.riffleArrive} stagger={M.stagger} flight={M.flight} />
              {/* silver sweep on the top (December) sheet once it rests flat at the stack centre (rigid: rot 0, dx 0) */}
              {frame >= M.landings[4] ? (
                <div style={{ position: "absolute", left: 0, top: 0, width: SHEET_W, height: SHEET_H, overflow: "hidden", borderRadius: 2, pointerEvents: "none" }}>
                  <Sweep t={tp} at={T.sweepSilver} kind="silver" w={SHEET_W} h={SHEET_H} />
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* ---------------- left column, phase by phase ---------------- */}
        {tp < ps[1] + 0.05 ? <Invoice t={tp} frame={frame} T={T} /> : null}
        <CCallouts frame={frame} V={V} landings={M.landings} />
        <ECallouts frame={frame} V={V} />
        {frame >= V.fIn ? <Steps t={tp} frame={frame} T={T} V={V} /> : null}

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
              padding: `${12 * pill}px ${26 * pill}px`, borderRadius: 999, background: `rgba(255,255,255,${0.8 * pill})`, backdropFilter: pill > 0.05 ? "blur(12px)" : undefined,
              boxShadow: pill > 0.05 ? `inset 0 0 0 0.5px rgba(17,17,20,${0.07 * pill}), 0 1px 2px rgba(17,17,20,${0.1 * pill}), 0 10px 20px -8px rgba(17,17,20,${0.16 * pill}), 0 26px 50px -20px rgba(17,17,20,${0.2 * pill})` : undefined,
              border: pill > 0.05 ? `1px solid rgba(255,255,255,${0.96 * pill})` : undefined, whiteSpace: "nowrap", fontFamily: F.story, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: col, letterSpacing: 0.3 * (fs / PRINT_SIZE) }}>
              {SHOP}
            </div>
          );
        })() : null}
        {tp >= T.nameChip && tp < T.nameFly + 0.1 ? (
          <div style={{ position: "absolute", left: 470, top: 248, transform: "translate(-50%,-50%)", ...glass, ...ui(20, 700, 3), borderRadius: 999, padding: "11px 20px", opacity: clamp01((tp - T.nameChip) / 0.12) * (1 - clamp01((tp - T.nameFly) / 0.1)) }}>YOUR SHOP NAME</div>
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
              padding: 12 * card, borderRadius: 24 * card + 4, background: `rgba(255,255,255,${0.8 * card})`, backdropFilter: card > 0.05 ? "blur(12px)" : undefined,
              boxShadow: card > 0.05 ? `inset 0 0 0 0.5px rgba(17,17,20,${0.07 * card}), 0 1px 2px rgba(17,17,20,${0.1 * card}), 0 10px 20px -8px rgba(17,17,20,${0.16 * card}), 0 26px 50px -20px rgba(17,17,20,${0.2 * card})` : undefined,
              border: card > 0.05 ? `1px solid rgba(255,255,255,${0.96 * card})` : undefined }}>
              <Monogram size={size} />
            </div>
          );
        })() : null}
        {tp >= T.logoChip && tp < T.logoFly + 0.1 ? (
          <div style={{ position: "absolute", left: 230, top: 262, transform: "translate(-50%,-50%)", ...glass, ...ui(20, 700, 3), borderRadius: 999, padding: "11px 20px", opacity: clamp01((tp - T.logoChip) / 0.12) * (1 - clamp01((tp - T.logoFly) / 0.1)) }}>YOUR LOGO</div>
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
        {phoneOn ? (() => {
          // grounded ShadowRig shadow (light upper left: falls right and down), on an unclipped shell behind the body; it
          // narrows with the body's facing during the spin / flip and spreads while the phone is in the air
          const facing = Math.abs(Math.cos((ry * Math.PI) / 180));
          const air = Math.max(1 - spinE, Math.sin(flipU * Math.PI) * 0.6, imp.lift);
          return (
            <div style={{ position: "absolute", left: PX + pdx - PW / 2, top: PY + pdy - PH / 2, width: PW, height: PH, borderRadius: PW * 0.135, opacity: clamp01((tp - T.spin) / 0.1),
              boxShadow: shadowCss(air, 1.15), transform: `rotate(${rz}deg) scale(${pScale * Math.max(0.2, facing)}, ${pScale})` }} />
          );
        })() : null}
        {phoneOn ? (
          <Phone3D shadow={0} finish="silver" shine={shineU >= 0 ? shineU : undefined} x={PX + pdx} y={PY + pdy} w={PW} h={PH} depth={26} rx={rx} ry={ry} rz={rz} scale={pScale} opacity={clamp01((tp - T.spin) / 0.1)}
            screen={<PhoneScreen frame={frame} V={V} useShots={useShots} shot={shot} prev={shot === "exportPng" ? "saveMenu" : undefined} mixIn={shotMix} />} />
        ) : null}
        <DashedLoopArrow frame={frame} at={V.arrowDraw} dur={V.arrowDur} a={[500, 426]} b={[SAVE_C[0] - 86, SAVE_C[1] + 2]} hideAt={Math.round((T.exportIn + 0.3) * 60)} />

        {/* ---------------- Tanglish captions (Mute-Test): owner's words only, dark ink on a soft light plate ---------------- */}
        {PHASES.map((_, k) => {
          // strictly sequential: the old line is gone before the next one starts (no two captions at once)
          // v2: the old plate is fully gone one frame before the next phrase's plate starts (no two captions in one frame)
          const o = clamp01((t - ps[k] + 0.5 / fps) / 0.06) * (k === PHASES.length - 1 ? 1 : 1 - clamp01((t - pe[k] + 0.06 + 1.5 / fps) / 0.06));
          if (o <= 0) return null;
          const cl = capFor(k);
          const lh = cl.size * 1.28;
          const lines: KLine[] = cl.lines.map((row) => ({ size: cl.size, words: row.map((x) => ({ text: x.w, at: Math.round(x.at * fps), face: faceOf(x.i), pill: PILL.has(x.i) ? "free" : undefined })) }));
          return (
            <div key={k} style={{ position: "absolute", left: 112, top: 930 - cl.lines.length * lh - 18, opacity: o, padding: "14px 22px 10px 18px", borderRadius: 26,
              background: "rgba(250,250,252,0.94)", boxShadow: "0 0 34px 18px rgba(250,250,252,0.9)" }}>
              {/* solid mode: a word is full ink (or white on the pill) from its first frame and only rises 8 px (7:1 at every frame) */}
              <KineticText lines={lines} mode="solid" rise={8} dur={9} lineHeight={1.28} wordGap={0.26} frame={frame} pillHug hugDur={10} />
            </div>
          );
        })}

        <ToolBadge t={tp} frame={frame} passes={V.logoSheen} />
        <Lockup t={tp} />
      </AbsoluteFill>
    </LivePointContext.Provider>
  );
};
