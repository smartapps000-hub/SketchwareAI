// SHORTS v3 (owner's directive of 12 Dec 2026) on the PERMANENT Shorts theme (CLAUDE.md Rule Q):
//   assets/reference-themes/shorts-permanent-theme/THEME-SPEC-AND-AUDIT.md + theme-tokens.json, with the measured forensics addendum
//   (12 Dec 2026: grid alpha 0.12 per bar / pitch 90 / tip-to-tip 20 / static in holds, entrance spring {1,100,20}, badge pop {1,220,16},
//   45 deg down-right shadows, hook camera pull-back 1.4 -> 1.0, motion-carried exits). Verify every render with
//   `python -I video/scripts/shorts-theme-check.py <mp4>`. No Jai Hind sting in Shorts / Reels: the last 5.6 s are the CTA end card.
//   short1  "Stop using plain photos: PixelLab PLP + 4K PNG free"            -> Part 1 (YouTube O4ixLYN2Bsk)
//   short2  "One PLP: Shop, Temple, Church, Masjid calendars in PixelLab"    -> Part 2 (YouTube M0jnoB1Ovh4)
// Picture system: off-white #F6F6F6 canvas, per-scene plus grid under the focal object, real calendar sheets, the owner's real PixelLab
// recordings in a bezel-less zero-notch phone (Rule O), white badges, one #111114 pill per scene at most.
// 3D layer (owner's extended directive, product layer only; type stays flat): opening wall-calendar flip in real CSS 3D, gentle
// perspective tilt (<= 4 deg) + slow push-in (5 %) per hold, grid parallax by camera scale, upper-left key light (down-right shadows),
// warm-white rim on sheet / phone edges, soft warm glow behind hero callouts, low-opacity glint sweeps on the FREE PLP / 4K / FULL VIDEO
// badges. Captions = Tanglish phrases of the voice (forced alignment): whole phrase grey (#505050, 7.5:1) from phrase start - 150 ms,
// each word inked (#111114) by its own start - 80 ms. Layout (px): PixelLab mark y 64-140 | headline y 160-380 | stage y 400-1110 |
// captions y 1124-1414 | footer baseline 1640 | bottom 250 clear.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { F } from "../engine/tokens";
import { ThemedSheet } from "./p2/ThemeSheets";
import TL from "../data/shortsTimeline.json";
import CLIPS from "../data/shortsClips.json";

export type ShortId = "short1" | "short2";
type Word = { i: number; tl: string; s: number; e: number };
type Phrase = { id: string; a: number; b: number; s: number; e: number; lines: number[][] };
type Scenes = Record<string, number>;
type Timeline = { fps: number; total: number; frames: number; v0: number; ctaAt: number; scenes: Scenes; lastWordEnd: number; words: Word[];
  phrases: Phrase[]; pills: Array<[number, number]>; glints: number[] };
type Clip = { file: string; at: number; dur: number };
const T = TL as unknown as Record<ShortId, Timeline>;
const CL = CLIPS as unknown as Record<ShortId, Clip[]>;
export const SHORT_FPS = 60;
export const shortFrames = (sid: ShortId) => T[sid].frames;

// ------------------------------------------------------------------------------------------------ theme tokens (+ measured addendum)
const W = 1080;
const BG = "#F6F6F6";
const INK = "#111114";
const GREY = "#505050";
const TURMERIC = "#E5A500";
const ORANGE = "#FF7900";
const GOLD = "#FFC247";
const GREEN = "#16A34A";
const RED = "#B60B15";
// shadows: one key light upper-left -> down-right 45 deg (measured key 17/18 blur 28 a .19; ambient 57/59 blur 64 a .28 on dark cards)
const SH_LIGHT = "3px 3px 6px rgba(0,0,0,.24), 17px 18px 28px rgba(0,0,0,.17), 40px 42px 64px rgba(0,0,0,.12)";
const SH_PRODUCT = "3px 3px 6px rgba(0,0,0,.30), 17px 18px 28px rgba(0,0,0,.19), 57px 59px 64px rgba(0,0,0,.22)";
const SH_SOFT = "2px 2px 5px rgba(0,0,0,.20), 12px 13px 24px rgba(0,0,0,.15), 30px 32px 56px rgba(0,0,0,.08)";
const RIM = "inset 1.5px 1.5px 0 rgba(255,255,255,0.95)";
const WARM_RIM = "inset 1.5px 1.5px 0 rgba(255,248,232,0.95), inset -1px -1px 0 rgba(0,0,0,0.07)";
const ENTER = { mass: 1, stiffness: 100, damping: 20 }; // measured typical entrance: no overshoot, 90 % at 0.43 s
const POP = { mass: 1, stiffness: 220, damping: 16 }; // measured elastic class (badges)
const PUSH = { mass: 1, stiffness: 320, damping: 30 };
const CAP_Y = 1124;
const CAP_H = 290;
const CARD_R = 25; // measured median card radius

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const prog = (t: number, at: number, dur: number) => clamp01((t - at) / Math.max(1e-6, dur));
const ease = (u: number) => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
const sp = (t: number, at: number, config = ENTER) => (t < at ? 0 : spring({ frame: Math.round((t - at) * SHORT_FPS), fps: SHORT_FPS, config }));
const mixHex = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((x, k) => Math.round(lerp(x, pb[k], clamp01(u)))).join(",")})`;
};
/** cubic-bezier easing (CSS semantics) */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  const u = clamp01(x);
  const cx = (s: number) => 3 * x1 * s * (1 - s) * (1 - s) + 3 * x2 * s * s * (1 - s) + s * s * s;
  const cy = (s: number) => 3 * y1 * s * (1 - s) * (1 - s) + 3 * y2 * s * s * (1 - s) + s * s * s;
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 30; k++) {
    const m = (lo + hi) / 2;
    if (cx(m) < u) lo = m;
    else hi = m;
  }
  return cy((lo + hi) / 2);
};
const HOOK_PULL = bezier(0.05, 0.9, 0.8, 0.95); // measured hook pull-back curve

// ------------------------------------------------------------------------------------------------ assets
const SHEET: Record<string, string> = {
  "01": "assets/p2sheets/small/01_January.jpg", "02": "assets/p2sheets/small/02_February.jpg", "03": "assets/p2sheets/small/03_March.jpg",
  "04": "assets/p2sheets/small/04_April.jpg", "05": "assets/p2sheets/small/05_May.jpg", "06": "assets/p2sheets/small/06_June.jpg",
  "07": "assets/p2sheets/small/07_July.jpg", "08": "assets/p2sheets/small/08_August.jpg", "09": "assets/p2sheets/small/09_September.jpg",
  "10": "assets/p2sheets/small/10_October.jpg", "11": "assets/p2sheets/small/11_November.jpg", "12": "assets/p2sheets/small/12_December.jpg",
};
const MONTHS: Record<ShortId, string[]> = { short1: ["01", "02", "03", "04", "05", "06"], short2: ["07", "08", "09", "10", "11", "12"] };
const FLIP: Record<ShortId, [string, string, string]> = { short1: ["06", "03", "01"], short2: ["12", "09", "07"] };
const PIXELLAB = "assets/brands/pixellab_original_logo.png";
const EMBLEM = "brand/aitechapp_emblem_clean.png";
// hook flip choreography (shorts-audio.py places the flip / thud sounds on the same numbers)
const FLIP1: [number, number] = [0.22, 0.62];
const FLIP2: [number, number] = [0.78, 1.25];
const SETTLE = 1.3;

// grid scenes (some, never all) and the focal point the grid patch sits under (x, y px)
const GRID_ON: Record<ShortId, string[]> = { short1: ["hook", "value", "howto", "cta"], short2: ["hook", "one", "value", "cta"] };

// ------------------------------------------------------------------------------------------------ canvas + plus grid (measured: pitch 90,
// tip-to-tip 20, two semi-transparent bars so the crossing is darker, soft patch under the focal object, static in holds)
const PlusGrid: React.FC<{ vis: number; fx: number; fy: number; scale: number }> = ({ vis, fx, fy, scale }) => {
  if (vis <= 0.001) return null;
  const mask = `radial-gradient(ellipse 470px 560px at ${fx}px ${fy}px, #000 0%, #000 55%, rgba(0,0,0,0.4) 78%, transparent 100%)`;
  return (
    <AbsoluteFill style={{ opacity: vis, maskImage: mask, WebkitMaskImage: mask }}>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, transformOrigin: `${fx}px ${fy}px`, transform: `scale(${scale})` }}>
        <defs>
          <pattern id="plus" width={90} height={90} patternUnits="userSpaceOnUse" x={fx % 90 - 45} y={fy % 90 - 45}>
            <path d="M45 35 V55" stroke="rgba(0,0,0,0.12)" strokeWidth={2.2} strokeLinecap="round" />
            <path d="M35 45 H55" stroke="rgba(0,0,0,0.12)" strokeWidth={2.2} strokeLinecap="round" />
          </pattern>
        </defs>
        <rect width={W} height={1920} fill="url(#plus)" />
      </svg>
    </AbsoluteFill>
  );
};

/** soft warm glow behind a hero callout (light from upper-left) */
const Glow: React.FC<{ x: number; y: number; r: number; a?: number }> = ({ x, y, r, a = 0.22 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r,
    background: `radial-gradient(circle at 45% 45%, rgba(255,194,71,${a}) 0%, rgba(255,194,71,${a * 0.45}) 38%, rgba(255,194,71,0) 70%)` }} />
);

// ------------------------------------------------------------------------------------------------ small parts
const Sparkle: React.FC<{ size?: number; color?: string }> = ({ size = 36, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" style={{ flex: "none" }}>
    <path d="M18 0 C19.6 11 24 16.4 36 18 C24 19.6 19.6 25 18 36 C16.4 25 12 19.6 0 18 C12 16.4 16.4 11 18 0 Z" fill={color} />
  </svg>
);

type IconKind = "pixellab" | "4k" | "shop" | "download" | "temple" | "church" | "masjid" | "check";
const Icon: React.FC<{ kind: IconKind; size?: number }> = ({ kind, size = 52 }) => {
  const s = size;
  if (kind === "pixellab") return <Img src={staticFile(PIXELLAB)} style={{ width: s, height: s, borderRadius: s * 0.24, flex: "none" }} />;
  const box = (child: React.ReactNode, bg: string) => (
    <div style={{ width: s, height: s, borderRadius: s / 2, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{child}</div>
  );
  if (kind === "4k") return box(<span style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: s * 0.42, color: "#FFF", letterSpacing: -0.5 }}>4K</span>, INK);
  if (kind === "download")
    return box(<svg width={s * 0.56} height={s * 0.56} viewBox="0 0 30 30"><path d="M15 4 V19 M8 13 L15 20 L22 13" stroke="#FFF" strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M6 25 H24" stroke="#FFF" strokeWidth={3.6} strokeLinecap="round" /></svg>, GREEN);
  if (kind === "check")
    return box(<svg width={s * 0.56} height={s * 0.56} viewBox="0 0 30 30"><path d="M7 15.5 L13 21.5 L24 9" stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>, GREEN);
  if (kind === "shop")
    return box(<svg width={s * 0.6} height={s * 0.6} viewBox="0 0 32 32"><path d="M5 12 L7 5 H25 L27 12 Z" fill="#FFF" /><path d="M6 13 V27 H26 V13" stroke="#FFF" strokeWidth={3} fill="none" /><rect x={13} y={18} width={6} height={9} fill="#FFF" /></svg>, ORANGE);
  if (kind === "temple")
    return box(<svg width={s * 0.62} height={s * 0.62} viewBox="0 0 32 32"><path d="M16 3 L22 13 H10 Z" fill="#FFF" /><rect x={8} y={13} width={16} height={4} fill="#FFF" /><rect x={10} y={17} width={12} height={11} fill="#FFF" /><rect x={14} y={21} width={4} height={7} fill={RED} /></svg>, RED);
  if (kind === "church")
    return box(<svg width={s * 0.6} height={s * 0.6} viewBox="0 0 32 32"><path d="M14.5 2 H17.5 V6 H21 V9 H17.5 V13 H14.5 V9 H11 V6 H14.5 Z" fill="#FFF" /><path d="M8 18 L16 12 L24 18 V29 H8 Z" fill="#FFF" /><rect x={14} y={21} width={4} height={8} fill="#1E3A8A" /></svg>, "#1E3A8A");
  return box(<svg width={s * 0.62} height={s * 0.62} viewBox="0 0 32 32"><path d="M20.5 4 A9 9 0 1 0 27 18 A7 7 0 1 1 20.5 4 Z" fill="#FFF" /><path d="M6 29 V20 A6 6 0 0 1 18 20 V29 Z" fill="#FFF" /></svg>, "#047857");
};

/** low-opacity diagonal glint band (behind the label, so text contrast never changes) */
const GlintBand: React.FC<{ t: number; at?: number; dark?: boolean }> = ({ t, at, dark }) => {
  if (at === undefined || t < at || t > at + 0.7) return null;
  const u = easeOut(prog(t, at, 0.65));
  const x = lerp(-35, 135, u);
  const c = dark ? "rgba(255,194,71,0.30)" : "rgba(255,206,110,0.55)";
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
      background: `linear-gradient(110deg, rgba(255,255,255,0) ${x - 16}%, ${c} ${x}%, rgba(255,255,255,0) ${x + 16}%)` }} />
  );
};

const Badge: React.FC<{ icon: IconKind; label: string; h?: number; fs?: number; t?: number; glintAt?: number }> = ({ icon, label, h = 84, fs = 32, t = 0, glintAt }) => (
  <div style={{ position: "relative", overflow: "hidden", display: "inline-flex", alignItems: "center", gap: 16, height: h, padding: `0 ${h * 0.36}px 0 ${(h - h * 0.66) / 2}px`,
    borderRadius: h / 2, background: "#FFFFFF", boxShadow: `${RIM}, ${SH_LIGHT}`, whiteSpace: "nowrap", boxSizing: "border-box" }}>
    <GlintBand t={t} at={glintAt} />
    <div style={{ position: "relative", zIndex: 1, display: "flex" }}><Icon kind={icon} size={h * 0.66} /></div>
    <span style={{ position: "relative", zIndex: 1, fontFamily: F.body, fontWeight: 800, fontSize: fs, color: INK, letterSpacing: 0.2 }}>{label}</span>
  </div>
);

/** element that enters with the measured spring (from dx, dy) */
const In: React.FC<{ t: number; at: number; dx?: number; dy?: number; rot?: number; scale?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  t, at, dx = 0, dy = 0, rot = 0, scale, style, children,
}) => {
  if (t < at) return null;
  const k = sp(t, at, scale ? POP : ENTER);
  return (
    <div style={{ ...style, transform: `${style?.transform ?? ""} translate(${(1 - k) * dx}px, ${(1 - k) * dy}px) rotate(${(1 - k) * rot}deg) scale(${scale ? lerp(0.9, 1, k) : 1})`,
      opacity: clamp01((t - at) / 0.06) }}>
      {children}
    </div>
  );
};

/** real printed sheet: paper corners, warm-white rim on the light side, a faint warm grade toward the key light */
const PaperFinish: React.FC = () => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,214,150,0.12) 0%, rgba(255,214,150,0) 42%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.035) 100%)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", boxShadow: WARM_RIM }} />
  </>
);
const Sheet: React.FC<{ m: string; w: number; children?: React.ReactNode; style?: React.CSSProperties; shadow?: string }> = ({ m, w, children, style, shadow = SH_PRODUCT }) => (
  <div style={{ position: "relative", width: w, height: (w * 4) / 3, borderRadius: Math.max(6, w * 0.02), overflow: "hidden", background: "#FFF", boxShadow: shadow, ...style }}>
    <Img src={staticFile(SHEET[m])} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} />
    <PaperFinish />
    {children}
  </div>
);

const Head: React.FC<{ t: number; at: number; lines: string[]; sizes?: number[]; icon?: boolean; op?: number }> = ({ t, at, lines, sizes, icon, op = 1 }) => {
  if (t < at) return null;
  const k = sp(t, at, PUSH);
  return (
    <div style={{ position: "absolute", left: 96, right: 96, top: 160, height: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6,
      opacity: op * clamp01((t - at) / 0.08), transform: `translateY(${(1 - k) * 26}px)` }}>
      {lines.map((ln, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: F.heroWide, fontSize: sizes?.[i] ?? 76, lineHeight: 1.05, color: INK, whiteSpace: "nowrap", textTransform: "uppercase" }}>
          {icon && i === 0 ? <Icon kind="pixellab" size={(sizes?.[0] ?? 76) * 1.05} /> : null}
          {ln}
        </div>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ wall calendar: our own sheets, bound at the top
const Binder: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <div style={{ position: "absolute", left: -6, top: 0, width: w + 12, height: h, borderRadius: 8, zIndex: 20,
    background: "linear-gradient(180deg, #3A3B42 0%, #1B1C21 55%, #111114 100%)", boxShadow: `inset 1.5px 1.5px 0 rgba(255,244,220,0.55), ${SH_SOFT}` }}>
    {Array.from({ length: 13 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 22 + (i * (w - 32)) / 12, top: h * 0.45, width: 9, height: h * 1.05, borderRadius: 5,
        background: "linear-gradient(90deg, #9AA0A8 0%, #F4F1EA 45%, #7C828A 100%)" }} />
    ))}
  </div>
);
const WallCalendar: React.FC<{ months: [string, string, string]; w: number; t: number }> = ({ months, w, t }) => {
  const h = (w * 4) / 3;
  const bar = Math.round(w * 0.055);
  const k1 = ease(prog(t, FLIP1[0], FLIP1[1] - FLIP1[0]));
  const k2 = ease(prog(t, FLIP2[0], FLIP2[1] - FLIP2[0]));
  // settle: the stack swings once when the second page lands (thud)
  const sw = t >= SETTLE - 0.05 && t < SETTLE + 0.5 ? Math.sin(((t - SETTLE + 0.05) / 0.55) * Math.PI * 2) * Math.exp(-(t - SETTLE) * 6) : 0;
  const page = (m: string, k: number, z: number) => {
    if (k >= 0.999) return null;
    const lift = Math.sin(k * Math.PI);
    return (
      <div style={{ position: "absolute", left: 0, top: bar * 0.55, width: w, height: h, transformOrigin: "50% 0%", transformStyle: "preserve-3d",
        transform: `rotateX(${k * 178}deg)`, zIndex: z }}>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", borderRadius: 6, overflow: "hidden", background: "#FFF" }}>
          <Img src={staticFile(SHEET[m])} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} />
          <PaperFinish />
          {/* paper curl: the lifting page catches the key light at its bend and darkens toward the free edge */}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,250,240,${0.22 * lift}) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,${0.28 * lift}) 100%)` }} />
          {/* thin warm rim on the free (bottom) edge */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: `rgba(255,236,200,${0.9 * lift})` }} />
        </div>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateX(180deg)", borderRadius: 6,
          background: `linear-gradient(0deg, #E9E5DC 0%, #F7F5F0 60%, #FFFFFF 100%)`, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)" }} />
      </div>
    );
  };
  // shadow the lifting page casts on the page below it (fades as it lifts past vertical)
  const cast = (k: number) => (k > 0 && k < 0.999 ? (
    <div style={{ position: "absolute", left: 0, top: bar * 0.55, width: w, height: h, zIndex: 1, borderRadius: 6, pointerEvents: "none",
      background: `linear-gradient(180deg, rgba(0,0,0,${0.30 * (1 - k)}) 0%, rgba(0,0,0,${0.10 * (1 - k)}) ${30 + 50 * k}%, rgba(0,0,0,0) 100%)` }} />
  ) : null);
  return (
    <div style={{ position: "relative", width: w, height: h + bar * 0.55, perspective: 1500, perspectiveOrigin: "50% -10%", transformOrigin: "50% 0%",
      transform: `rotate(${sw * 0.8}deg) translateY(${Math.abs(sw) * 4}px)` }}>
      {/* contact shadow of the whole stack on the wall */}
      <div style={{ position: "absolute", left: 0, top: bar * 0.55, width: w, height: h, borderRadius: 6, boxShadow: SH_PRODUCT }} />
      <div style={{ position: "absolute", left: 0, top: bar * 0.55, width: w, height: h, borderRadius: 6, overflow: "hidden", background: "#FFF", zIndex: 0 }}>
        <Img src={staticFile(SHEET[months[2]])} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} />
        <PaperFinish />
      </div>
      {/* page stack edges under the top pages */}
      <div style={{ position: "absolute", left: 3, top: bar * 0.55 + h - 2, width: w - 6, height: 5, borderRadius: 3, background: "linear-gradient(180deg,#E6E2D9,#CFCAC0)", zIndex: 0 }} />
      {cast(k2)}
      {page(months[1], k2, 2)}
      {k1 < 0.999 ? cast(k1) : null}
      {page(months[0], k1, 3)}
      <Binder w={w} h={bar} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ the bezel-less, zero-notch phone with the owner's recordings
const SCR_W = 500;
const SCR_H = 934;
const PH_W = SCR_W + 28;
const PH_H = SCR_H + 28;
const Phone: React.FC<{ sid: ShortId; t: number }> = ({ sid, t }) => {
  const sweep = ((t % 2.5) / 2.5) * 220 - 60;
  return (
    <div style={{ position: "relative", width: PH_W, height: PH_H, borderRadius: 66, padding: 5, boxSizing: "border-box",
      background: "linear-gradient(135deg, #FBF7EE 0%, #9AA3AD 32%, #E2E7EC 58%, #6E7781 100%)", boxShadow: `inset 2px 2px 0 rgba(255,246,226,0.95), ${SH_PRODUCT}` }}>
      <div style={{ position: "absolute", right: -5, top: 190, width: 5, height: 92, borderRadius: 3, background: "linear-gradient(90deg,#6E7781,#C9CFD6)" }} />
      <div style={{ position: "absolute", right: -5, top: 300, width: 5, height: 56, borderRadius: 3, background: "linear-gradient(90deg,#6E7781,#C9CFD6)" }} />
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 61, background: "#050506", padding: 9, boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ position: "relative", width: SCR_W, height: SCR_H, borderRadius: 52, overflow: "hidden", background: "#1B1B1B" }}>
          {CL[sid].map((c) => (
            <Sequence key={c.file} from={Math.round(c.at * SHORT_FPS)} durationInFrames={Math.round(c.dur * SHORT_FPS) + 1} layout="none">
              <OffthreadVideo src={staticFile(c.file)} muted style={{ position: "absolute", left: 0, top: 0, width: SCR_W, height: SCR_H }} />
            </Sequence>
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", borderRadius: 61,
          background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep - 14}%, rgba(255,255,255,0.10) ${sweep}%, rgba(255,255,255,0) ${sweep + 14}%)` }} />
      </div>
      {/* warm-white specular rim along the lit (left / top) bezel edge */}
      <div style={{ position: "absolute", left: 3, top: 40, width: 2, height: PH_H - 80, borderRadius: 1, background: "linear-gradient(180deg, rgba(255,244,220,0), rgba(255,244,220,0.9) 30%, rgba(255,244,220,0.3) 80%, rgba(255,244,220,0))" }} />
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Tanglish captions
// whole phrase grey (#505050, 7.5:1 on #F6F6F6) from phrase start - 150 ms (lines rise 14 px out of a clip: no opacity ramp, so every
// visible pixel keeps >= 7:1); each word ramps to ink over 160 ms ending 80 ms BEFORE its spoken start; a pill appears in one frame at
// its first word - 200 ms (white on #111114) and only scales 0.92 -> 1.
const W_LEAD_END = 0.08;
const W_RAMP = 0.16;
const P_LEAD = 0.15;
const Captions: React.FC<{ sid: ShortId; t: number }> = ({ sid, t }) => {
  const tl = T[sid];
  let p: Phrase | null = null;
  for (const x of tl.phrases) if (t >= x.s - P_LEAD) p = x;
  if (!p) return null;
  const wmap: Record<number, Word> = {};
  tl.words.forEach((w) => { wmap[w.i] = w; });
  const pillOf = (i: number) => tl.pills.find(([a, b]) => i >= a && i <= b);
  const rise = easeOut(prog(t, p.s - P_LEAD, 0.1));
  const nLines = p.lines.length;
  const maxChars = Math.max(...p.lines.map((ln) => ln.map((i) => wmap[i].tl).join(" ").length));
  const fs = nLines > 3 || maxChars > 22 ? 62 : 70;
  const wordEl = (w: Word) => {
    const u = easeOut(prog(t, w.s - W_LEAD_END - W_RAMP, W_RAMP));
    return <span key={w.i} style={{ color: mixHex(GREY, INK, u) }}>{w.tl}</span>;
  };
  return (
    <div style={{ position: "absolute", left: 96, right: 96, top: CAP_Y, height: CAP_H, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
      {p.lines.map((ln, li) => {
        const groups: Array<{ pill: [number, number] | undefined; words: Word[] }> = [];
        ln.forEach((i) => {
          const pr = pillOf(i);
          const last = groups[groups.length - 1];
          if (last && pr && last.pill === pr) last.words.push(wmap[i]);
          else groups.push({ pill: pr, words: [wmap[i]] });
        });
        return (
          <div key={li} style={{ overflow: "hidden", padding: "6px 14px 10px", margin: "-6px -14px -10px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", columnGap: 18, transform: `translateY(${(1 - rise) * 14}px)`,
              fontFamily: F.body, fontWeight: 800, fontSize: fs, lineHeight: 1.18, whiteSpace: "nowrap" }}>
              {groups.map((g, gi) => {
                if (!g.pill) return <React.Fragment key={gi}>{g.words.map(wordEl)}</React.Fragment>;
                const at = g.words[0].s - 0.2;
                if (t < at) return <span key={gi} style={{ display: "inline-flex", gap: 18 }}>{g.words.map(wordEl)}</span>;
                const k = ease(prog(t, at, 0.12));
                return (
                  <span key={gi} style={{ display: "inline-flex", gap: 16, background: INK, color: "#FFFFFF", borderRadius: 14, padding: "2px 22px 6px",
                    boxShadow: "6px 7px 16px rgba(0,0,0,.22)", transform: `scale(${lerp(0.92, 1, k)})` }}>
                    {g.words.map((w) => <span key={w.i}>{w.tl}</span>)}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ hand pointer (own SVG, the 👇 of the CTA)
const Hand: React.FC<{ size?: number }> = ({ size = 170 }) => {
  const shapes = (
    <>
      <rect x={24} y={10} width={74} height={70} rx={26} />
      <rect x={46} y={56} width={28} height={98} rx={14} />
      <rect x={8} y={34} width={26} height={50} rx={13} transform="rotate(-22 21 59)" />
      <rect x={72} y={50} width={26} height={40} rx={13} />
      <rect x={24} y={0} width={74} height={18} rx={7} />
    </>
  );
  return (
    <svg width={size} height={(size * 160) / 120} viewBox="-6 -6 132 172" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="handg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={GOLD} />
          <stop offset="1" stopColor={ORANGE} />
        </linearGradient>
      </defs>
      <g fill={INK} stroke={INK} strokeWidth={10} strokeLinejoin="round">{shapes}</g>
      <g fill="url(#handg)">{shapes}</g>
      <rect x={24} y={0} width={74} height={18} rx={7} fill="#FFFFFF" />
      <path d="M52 132 Q60 140 68 132" stroke={INK} strokeWidth={3} fill="none" opacity={0.35} />
    </svg>
  );
};

// ------------------------------------------------------------------------------------------------ PART card (shown exactly 3.0 s)
const FullVideoCard: React.FC<{ sid: ShortId; t: number; at: number }> = ({ sid, t, at }) => {
  const months = MONTHS[sid];
  const cw = 860;
  const ch = 484;
  const pulse = 1 + 0.06 * Math.max(0, Math.sin((t - at) * Math.PI * 1.6));
  return (
    <div style={{ position: "relative", width: cw, height: ch, borderRadius: CARD_R, background: "#FFFFFF", boxShadow: `${RIM}, ${SH_LIGHT}`, overflow: "hidden" }}>
      <GlintBand t={t} at={at + 1.3} />
      {months.slice(0, 3).map((m, i) => {
        const k = sp(t, at + 0.2 + i * 0.07, ENTER);
        return (
          <div key={m} style={{ position: "absolute", left: 470 + i * 96, top: 52 + i * 12, transform: `rotate(${(i - 1) * 8 * k + 3 * Math.sin((t - at) * 3.2 + i)}deg) translateY(${(1 - k) * 260 + 8 * Math.sin((t - at) * 2.6 + i * 1.3)}px)`, zIndex: 3 - i }}>
            <Sheet m={m} w={230} shadow={SH_SOFT} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 46, top: 50, fontFamily: F.heroWide, fontSize: 104, lineHeight: 0.96, color: INK }}>PART {sid === "short1" ? "1" : "2"}</div>
      <div style={{ position: "absolute", left: 50, top: 160, fontFamily: F.body, fontWeight: 800, fontSize: 46, color: INK }}>{sid === "short1" ? "Jan – Jun 2027" : "Jul – Dec 2027"}</div>
      <div style={{ position: "absolute", left: 50, top: 222, display: "flex", alignItems: "center", gap: 12 }}>
        <Icon kind="pixellab" size={46} />
        <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 34, color: GREY }}>PixelLab PLP</span>
      </div>
      <div style={{ position: "absolute", left: 50, bottom: 50, width: 116, height: 116, borderRadius: 58, background: RED, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "4px 4px 14px rgba(0,0,0,.28)", transform: `scale(${pulse})` }}>
        <svg width={54} height={54} viewBox="0 0 52 52"><path d="M17 9 L44 26 L17 43 Z" fill="#FFF" /></svg>
      </div>
      <div style={{ position: "absolute", left: 186, bottom: 82, fontFamily: F.body, fontWeight: 800, fontSize: 38, color: INK }}>Full video</div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ camera (product layer only; type stays flat)
type Cam = { s: number; rx: number; ry: number; op: number; blur: number };
const EXIT = 0.22;
const holdCam = (t: number, s0: number, s1: number, dir: number, opts?: { noRx?: boolean; push?: number; noExit?: boolean }): Cam => {
  const u = ease(prog(t, s0, s1 - s0));
  const e = opts?.noExit ? 0 : prog(t, s1 - EXIT, EXIT);
  const push = 1 + (opts?.push ?? 0.05) * u;
  return {
    s: push * (1 + 0.09 * e * e),
    rx: opts?.noRx ? 0 : lerp(2.0, 0.5, u),
    ry: dir * lerp(4.0, 1.5, u),
    op: 1 - e,
    blur: e > 0.55 ? (e - 0.55) * 7 : 0,
  };
};
// the product layer never enters the caption band: anything rising from below emerges through a soft edge at y 1080-1116
const STAGE_MASK = "linear-gradient(180deg, #000 0px, #000 1080px, transparent 1116px)";
const Stage: React.FC<{ cam: Cam; ox: number; oy: number; children: React.ReactNode }> = ({ cam, ox, oy, children }) => (
  <div style={{ position: "absolute", inset: 0, perspective: 2400, perspectiveOrigin: `${ox}px ${oy}px`, opacity: cam.op, maskImage: STAGE_MASK, WebkitMaskImage: STAGE_MASK }}>
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${ox}px ${oy}px`, transformStyle: "preserve-3d",
      transform: `scale(${cam.s}) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg)`, filter: cam.blur > 0.05 ? `blur(${cam.blur}px)` : undefined }}>
      {children}
    </div>
  </div>
);

// ------------------------------------------------------------------------------------------------ the composition
export const ShortVideo: React.FC<{ sid: ShortId }> = ({ sid }) => {
  const frame = useCurrentFrame();
  const t = frame / SHORT_FPS;
  const tl = T[sid];
  const sc = tl.scenes;
  const w = tl.words;
  const ws = (i: number) => w[i].s;
  const order = Object.entries(sc).sort((a, b) => a[1] - b[1]);
  let idx = 0;
  order.forEach(([, s], i) => { if (t >= s) idx = i; });
  const scene = order[idx][0];
  const s0 = order[idx][1];
  const s1 = idx + 1 < order.length ? order[idx + 1][1] : tl.total;
  const isS1 = sid === "short1";
  const dir = idx % 2 === 0 ? 1 : -1;
  const months = MONTHS[sid];
  const bob = (amp: number, hz = 0.5, ph = 0) => amp * Math.sin(2 * Math.PI * hz * t + ph);
  const headOp = 1 - prog(t, s1 - EXIT, EXIT * 0.8);
  const G = tl.glints;

  // grid: on in some scenes, fades 15 frames in / out, scales with the scene camera about the focal point
  const g = GRID_ON[sid];
  const prevOn = idx > 0 && g.includes(order[idx - 1][0]);
  const nextOn = idx + 1 < order.length && g.includes(order[idx + 1][0]);
  const gridVis = g.includes(scene) ? Math.min(prevOn ? 1 : prog(t, s0, 0.25), nextOn ? 1 : 1 - prog(t, s1 - 0.25, 0.25)) : 0;

  let cam: Cam = holdCam(t, s0, s1, dir);
  let focal: [number, number] = [540, 760];
  let head: React.ReactNode = null;
  let prod: React.ReactNode = null;
  let flat: React.ReactNode = null; // flat (non-camera) elements of a scene, e.g. the CTA pill

  // ---- phone layer (proof + bullets): continuous across the two scenes, own camera with its origin at the phone's top edge (fix b)
  const PH_S = 0.7;
  const PH_X = 300;
  const PH_TOP = 430; // headline box ends at y 380: >= 40 px clear at every frame (top origin: push-in / tilt never move the top edge up)
  let phone: React.ReactNode = null;
  if (scene === "proof" || scene === "bullets") {
    const pc = holdCam(t, sc.proof, sc.value, 1, { noRx: true, push: 0.05 });
    const kin = sp(t, sc.proof, ENTER);
    phone = (
      <Stage cam={pc} ox={PH_X} oy={PH_TOP}>
        <Glow x={PH_X} y={PH_TOP + 330} r={420} a={0.16} />
        <div style={{ position: "absolute", left: PH_X - PH_W / 2, top: PH_TOP, transformOrigin: "50% 0%",
          transform: `translateY(${(1 - kin) * 1250}px) scale(${PH_S}) rotate(${(1 - kin) * 5}deg)` }}>
          <Phone sid={sid} t={t} />
        </div>
      </Stage>
    );
  }

  if (scene === "hook") {
    // 0-2 s: wall-calendar flip from our own sheets; camera starts at 1.4x and pulls back (measured curve), origin at the stack's foot
    const pull = lerp(1.4, 1.0, HOOK_PULL(prog(t, 0, 0.8)));
    const hc = holdCam(t, 1.4, s1, 1, { push: 0.03 });
    cam = { ...hc, s: pull * hc.s, rx: t < 1.4 ? 0 : hc.rx, ry: t < 1.4 ? 0 : hc.ry };
    const mv = ease(prog(t, 2.0, 0.6));
    const CW = 490;
    const left = lerp(540 - CW / 2, 112, mv); // rest pose inside the 96 px side margin (camera push included)
    const top = lerp(430, 440, mv);
    const sc2 = lerp(1, 0.86, mv);
    focal = [lerp(540, 300, mv), 780];
    const badges: Array<[IconKind, string, number]> = [["pixellab", "PixelLab PLP", 2.15], ["download", "Free Download", ws(6) - 0.05],
      ["shop", "Custom Shop Logo", ws(7) - 0.05], ["4k", "4K Print-Ready PNG", ws(9) - 0.05]];
    head = <Head t={t} at={1.32} lines={["2027", "Telugu Calendar"]} sizes={[124, 62]} op={headOp} />;
    prod = (
      <>
        <Glow x={lerp(540, 300, mv)} y={760} r={520} a={0.2} />
        <div style={{ position: "absolute", left, top, transformOrigin: "0% 0%", transform: `scale(${sc2}) rotate(${mv * -2 + bob(0.3, 0.4) * mv}deg)` }}>
          <WallCalendar months={FLIP[sid]} w={CW} t={t} />
        </div>
        <div style={{ position: "absolute", left: 572, top: 480, display: "flex", flexDirection: "column", gap: 36, alignItems: "flex-start" }}>
          {badges.map(([ic, lb, at], i) => (
            <In key={lb} t={t} at={Math.max(2.15, at)} dx={360} scale style={{ transform: `translateY(${bob(3, 0.5, i)}px)` }}><Badge icon={ic} label={lb} h={78} fs={26} /></In>
          ))}
        </div>
      </>
    );
  } else if (scene === "photo") {
    focal = [540, 740];
    const ovAt = ws(15) - 0.05;
    const xAt = ws(18) - 0.05;
    const xu = prog(t, xAt, 0.16);
    const k = sp(t, s0, ENTER);
    head = <Head t={t} at={s0} lines={["Stop using", "plain photos"]} sizes={[84, 84]} op={headOp} />;
    prod = (
      <>
        <Glow x={540} y={740} r={480} a={0.16} />
        <div style={{ position: "absolute", left: 540 - 235, top: 420, transform: `translate(${lerp(40, -40, ease(prog(t, s0, s1 - s0)))}px, ${(1 - k) * 200 + bob(7, 0.55)}px) rotate(${lerp(-6, -2, k) + bob(1.2, 0.45)}deg)` }}>
          <Sheet m="01" w={470}>
            {t >= ovAt ? <div style={{ position: "absolute", inset: 0, background: `rgba(246,246,246,${0.6 * prog(t, ovAt, 0.25)})` }} /> : null}
          </Sheet>
          {t >= ovAt ? (
            <div style={{ position: "absolute", left: 235 - 90, top: 313 - 90, width: 180, height: 180, borderRadius: 42, background: "#FFFFFF", boxShadow: `${RIM}, ${SH_LIGHT}`,
              display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lerp(0.9, 1, sp(t, ovAt, POP))})` }}>
              <svg width={120} height={96} viewBox="0 0 60 48"><rect x={3} y={9} width={54} height={36} rx={7} fill="none" stroke={INK} strokeWidth={4} /><circle cx={30} cy={27} r={10} fill="none" stroke={INK} strokeWidth={4} /><rect x={20} y={3} width={20} height={8} rx={2} fill={INK} /></svg>
              <svg width={180} height={180} viewBox="0 0 180 180" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                <path d={`M${lerp(20, 160, xu)} ${lerp(20, 160, xu)} L20 20`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={t >= xAt ? 1 : 0} />
                <path d={`M160 20 L${lerp(160, 20, clamp01(xu * 1.4 - 0.4))} ${lerp(20, 160, clamp01(xu * 1.4 - 0.4))}`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={t >= xAt + 0.06 ? 1 : 0} />
              </svg>
            </div>
          ) : null}
        </div>
      </>
    );
  } else if (scene === "one") {
    focal = [520, 760];
    const k = sp(t, s0, ENTER);
    head = <Head t={t} at={s0} lines={["One PLP file", "every calendar"]} sizes={[80, 58]} op={headOp} />;
    prod = (
      <>
        <Glow x={540} y={760} r={500} a={0.18} />
        <div style={{ position: "absolute", left: 540 - 230, top: 420, transform: `translate(${(1 - k) * 600 + lerp(30, -50, ease(prog(t, s0, s1 - s0)))}px, ${bob(7, 0.55)}px) rotate(${lerp(8, 2, k) + bob(1.2, 0.45)}deg)` }}>
          <Sheet m="10" w={460} />
        </div>
        <In t={t} at={ws(12) - 0.05} dx={-300} style={{ position: "absolute", left: 150, top: 880 }}>
          <div style={{ fontFamily: F.heroWide, fontSize: 64, color: "#FFF", background: INK, borderRadius: 14, padding: "8px 26px 14px", boxShadow: SH_SOFT, transform: "rotate(-4deg)" }}>1 PLP</div>
        </In>
        <In t={t} at={ws(16) - 0.05} dx={300} scale style={{ position: "absolute", left: 560, top: 960 }}><Badge icon="pixellab" label="PixelLab PLP" /></In>
      </>
    );
  } else if (scene === "comm") {
    // fix (c): 2 x 2 grid of the four real sheets, 816 px = 75.6 % of the width, fully opaque, held to the proof scene (>= 3.5 s)
    focal = [540, 640];
    cam = holdCam(t, s0, s1, dir, { push: 0.03 });
    cam = { ...cam, rx: cam.rx * 0.5, ry: cam.ry * 0.5 };
    const CWD = 400;
    const CHT = 450;
    const sh = (CWD * 4) / 3;
    const items: Array<{ key: string; label: string; icon: IconKind; at: number; el: React.ReactNode; off: number }> = [
      { key: "shop", label: "Shop", icon: "shop", at: ws(18) - 0.12, off: sh - CHT, el: (
        <Sheet m="07" w={CWD} shadow="none">
          <div style={{ position: "absolute", left: 6, top: sh * 0.888, width: CWD - 12, height: sh * 0.075, borderRadius: 6, boxShadow: `0 0 0 3px ${INK}, 0 0 0 7px ${TURMERIC}` }} />
        </Sheet>) },
      { key: "temple", label: "Temple", icon: "temple", at: ws(19) - 0.12, off: 0, el: <Sheet m="10" w={CWD} shadow="none" /> },
      { key: "church", label: "Church", icon: "church", at: ws(20) - 0.12, off: 0, el: <ThemedSheet kind="christian" w={CWD} /> },
      { key: "masjid", label: "Masjid", icon: "masjid", at: ws(21) - 0.12, off: 0, el: <ThemedSheet kind="muslim" w={CWD} /> },
    ];
    prod = (
      <>
        {items.map((it, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          return (
            <In key={it.key} t={t} at={it.at} dx={col ? 420 : -420} dy={40}
              style={{ position: "absolute", left: 132 + col * 416, top: 176 + row * 466 }}>
              <div style={{ position: "relative", width: CWD, height: CHT, borderRadius: 12, overflow: "hidden", background: "#FFF", boxShadow: SH_PRODUCT }}>
                <div style={{ position: "absolute", left: 0, top: -it.off, width: CWD, height: sh }}>{it.el}</div>
                <PaperFinish />
              </div>
              <div style={{ position: "absolute", left: 16, bottom: 16 }}><Badge icon={it.icon} label={it.label} h={66} fs={30} /></div>
            </In>
          );
        })}
      </>
    );
  } else if (scene === "proof" || scene === "bullets") {
    cam = { s: 1, rx: 0, ry: 0, op: 1 - prog(t, s1 - EXIT, EXIT), blur: 0 };
    focal = [PH_X, 760];
    if (scene === "proof") {
      head = <Head t={t} at={s0} lines={isS1 ? ["Edit Name & Logo", "in Mobile"] : ["Edit in PixelLab", "on Mobile"]} sizes={[64, 64]} op={headOp} />;
      const bs: Array<[IconKind, string, number]> = isS1
        ? [["check", "In 1 Minute", ws(23) - 0.05], ["shop", "Your Shop Name", ws(26) - 0.05], ["pixellab", "Your Logo", ws(28) - 0.05]]
        : [["pixellab", "Free in PixelLab", ws(28) - 0.05], ["check", "Edit on Mobile", ws(29) - 0.05], ["4k", "4K Print", ws(31) - 0.05]];
      prod = (
        <div style={{ position: "absolute", left: 560, top: 520, display: "flex", flexDirection: "column", gap: 44, alignItems: "flex-start" }}>
          {bs.map(([ic, lb, at], i) => (
            <In key={lb} t={t} at={at} dx={320} scale style={{ transform: `translateY(${bob(3, 0.5, i)}px)` }}><Badge icon={ic} label={lb} h={80} fs={30} /></In>
          ))}
        </div>
      );
    } else {
      head = <Head t={t} at={s0} lines={[isS1 ? "PixelLab PLP" : "One PLP file"]} sizes={[78]} icon op={headOp} />;
      const items: Array<[string, number]> = isS1
        ? [["Editable PLP files", ws(32) - 0.05], ["4K PNG sheets", ws(35) - 0.05], ["100 % FREE", ws(39) - 0.05]]
        : [["One PLP file", ws(36) - 0.05], ["Edit in PixelLab", ws(39) - 0.05], ["Your own calendar", ws(44) - 0.05]];
      prod = (
        <div style={{ position: "absolute", left: 556, top: 500, width: 430, display: "flex", flexDirection: "column", gap: 50 }}>
          {items.map(([txt, at], i) => (
            <In key={txt} t={t} at={at} dx={260} style={{ transform: `translateY(${bob(3, 0.5, i)}px)` }}>
              <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
                <div style={{ marginTop: 10, transform: `scale(${lerp(0.4, 1, sp(t, at, POP))}) rotate(${(1 - sp(t, at, POP)) * 90}deg)` }}><Sparkle size={40} /></div>
                <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 52, lineHeight: 1.12, color: INK }}>{txt}</div>
              </div>
            </In>
          ))}
        </div>
      );
    }
  } else if (scene === "value") {
    focal = [540, 620];
    const angs = [-15, -9, -3, 3, 9, 15];
    const fan = (
      <>
        <Glow x={540} y={640} r={520} a={0.2} />
        {months.map((m, i) => {
          const at = s0 + 0.067 * i;
          const k = sp(t, at, ENTER);
          const a = angs[i] * k + bob(0.5, 0.35, i);
          const R = 560;
          const cw = 320;
          const cx = 540 + R * Math.sin((a * Math.PI) / 180);
          const cy = 1190 - R * Math.cos((a * Math.PI) / 180);
          return (
            <div key={m} style={{ position: "absolute", left: cx - cw / 2, top: cy - (cw * 4) / 6 + (1 - k) * 900, transform: `rotate(${a}deg)`, opacity: t < at ? 0 : 1, zIndex: i }}>
              <Sheet m={m} w={cw} />
            </div>
          );
        })}
      </>
    );
    if (isS1) {
      const vb: Array<[IconKind, string, number, number]> = [["pixellab", "6 × FREE PLP", ws(41) - 0.05, G[0]], ["4k", "6 × 4K PRINT READY", ws(44) - 0.05, G[1]]];
      prod = (
        <>
          {fan}
          <div style={{ position: "absolute", left: 96, right: 96, top: 176, display: "flex", flexDirection: "column", alignItems: "center", gap: 24, zIndex: 10 }}>
            {vb.map(([ic, lb, at, gl]) => (
              <In key={lb} t={t} at={at} dy={-140} scale><Badge icon={ic} label={lb} h={88} fs={34} t={t} glintAt={gl} /></In>
            ))}
          </div>
        </>
      );
    } else {
      // fix (c): four pills in a clean, non-overlapping 2 x 2 grid (fixed 420 px cells, badges centred)
      const vb: Array<[IconKind, string, number, number | undefined]> = [["pixellab", "PixelLab PLP", ws(48) - 0.05, undefined], ["4k", "4K Print-Ready PNG", ws(51) - 0.05, G[0]],
        ["shop", "Custom Shop Logo", ws(53) - 0.05, undefined], ["download", "Free Download", ws(55) - 0.05, G[1]]];
      prod = (
        <>
          {fan}
          {vb.map(([ic, lb, at, gl], i) => (
            <div key={lb} style={{ position: "absolute", left: 120 + (i % 2) * 420, top: 176 + Math.floor(i / 2) * 106, width: 420, display: "flex", justifyContent: "center", zIndex: 10 }}>
              <In t={t} at={at} dy={-120} scale><Badge icon={ic} label={lb} h={80} fs={27} t={t} glintAt={gl} /></In>
            </div>
          ))}
        </>
      );
    }
  } else if (scene === "payoff") {
    focal = [540, 660];
    const k = sp(t, s0, ENTER);
    head = <Head t={t} at={s0} lines={[isS1 ? "Part 1 · Jan – Jun" : "Part 2 · Jul – Dec"]} sizes={[70]} op={headOp} />;
    prod = (
      <>
        <Glow x={540} y={660} r={520} a={0.18} />
        <div style={{ position: "absolute", left: 110, top: 420, transform: `translate(${(1 - k) * 900 + lerp(0, -30, ease(prog(t, s0, s1 - s0)))}px, ${bob(9, 0.6)}px) rotate(${(1 - k) * 5 + bob(1.4, 0.5)}deg)` }}>
          <FullVideoCard sid={sid} t={t} at={s0} />
        </div>
      </>
    );
  } else if (scene === "howto") {
    focal = [540, 700];
    const k = sp(t, s0, ENTER);
    const eAt = ws(isS1 ? 55 : 63) - 0.05;
    const dAt = ws(isS1 ? 59 : 67) - 0.05;
    head = <Head t={t} at={s0} lines={["Edit & download", "in the full video"]} sizes={[70, 58]} op={headOp} />;
    prod = (
      <>
        <Glow x={540} y={690} r={480} a={0.18} />
        <div style={{ position: "absolute", left: 540 - 200, top: 410, transform: `translateY(${(1 - k) * 160}px) rotate(${lerp(6, -3, k) + bob(0.4, 0.4)}deg)` }}>
          <Sheet m={MONTHS[sid][0]} w={400} />
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 884, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <In t={t} at={Math.max(s0 + 0.1, eAt)} dx={-420} scale><Badge icon="pixellab" label="Edit Name & Logo in Mobile" h={84} fs={31} /></In>
          <In t={t} at={dAt} dx={420} scale><Badge icon="download" label="Free Download" h={84} fs={33} /></In>
        </div>
      </>
    );
  } else if (scene === "cta") {
    focal = [540, 560];
    cam = holdCam(t, s0, s1, 1, { push: 0.03, noExit: true });
    const at = s0;
    const kE = sp(t, at + 0.1, POP);
    const pillAt = at + 0.35;
    const kP = sp(t, pillAt, POP);
    const handAt = at + 0.9;
    const hb = t >= handAt ? 16 * Math.abs(Math.sin(Math.PI * 1.7 * (t - handAt))) : 0;
    head = (
      <In t={t} at={at} dy={-60} style={{ position: "absolute", left: 96, right: 96, top: 172, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 46, color: GREY }}>{isS1 ? "Part 1 · Jan – Jun 2027" : "Part 2 · Jul – Dec 2027"}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <span style={{ fontFamily: F.body, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: INK }}>watch on</span>
          <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 72, color: INK }}>AiTechApp</span>
        </div>
      </In>
    );
    prod = (
      <>
        <Glow x={540} y={470} r={300} a={0.22} />
        {t >= at + 0.1 ? (
          <div style={{ position: "absolute", left: 540 - 105, top: 360, width: 210, height: 210, borderRadius: 105, background: "#FFFFFF", boxShadow: `${RIM}, ${SH_LIGHT}`,
            transform: `translateX(${-200 * sp(t, at + 2.9, ENTER)}px) scale(${lerp(0.9, 1, kE)}) translateY(${bob(5, 0.5)}px)`, opacity: clamp01((t - at - 0.1) / 0.08), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile(EMBLEM)} style={{ width: 188, height: 188, borderRadius: 94 }} />
          </div>
        ) : null}
        {months.slice(0, 3).map((m, i) => (
          <In key={m} t={t} at={at + 2.9 + i * 0.08} dx={520} rot={10} style={{ position: "absolute", left: 560 + i * 92, top: 330 + i * 10, zIndex: 3 - i, transform: `rotate(${(i - 1) * 7}deg)` }}>
            <Sheet m={m} w={180} shadow={SH_SOFT} />
          </In>
        ))}
      </>
    );
    // the FULL VIDEO pill is the scene's one dark pill: drops in (lands ~0.3 s after pillAt), glint sweep, bouncing pointer below
    flat = (
      <>
        {t >= pillAt ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center", transform: `translateY(${(1 - kP) * -220}px)`, opacity: clamp01((t - pillAt) / 0.05) }}>
            <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 22, background: INK, borderRadius: 22, padding: "14px 40px 20px",
              boxShadow: SH_PRODUCT, transform: `scale(${1 + 0.03 * Math.sin(Math.PI * 1.7 * Math.max(0, t - handAt))})` }}>
              <GlintBand t={t} at={G[G.length - 1]} dark />
              <span style={{ position: "relative", zIndex: 1, fontFamily: F.heroWide, fontSize: 100, lineHeight: 1, color: "#FFFFFF" }}>FULL VIDEO</span>
              <div style={{ position: "relative", zIndex: 1, width: 64, height: 86, transform: "translateY(4px)" }}><Hand size={64} /></div>
            </div>
          </div>
        ) : null}
        {t >= pillAt + 0.25 ? (
          <In t={t} at={pillAt + 0.25} dy={50} style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
            <Badge icon="check" label="6 PLP + 6 4K PNG · FREE" h={80} fs={32} />
          </In>
        ) : null}
        {t >= handAt ? (
          <div style={{ position: "absolute", left: 540 - 75, top: 900 + hb, transform: `scale(${lerp(0.9, 1, sp(t, handAt, POP))})`, filter: "drop-shadow(8px 9px 12px rgba(0,0,0,.25))" }}>
            <Hand size={150} />
          </div>
        ) : null}
      </>
    );
  }

  const gridScale = scene === "hook" ? cam.s : 1 + (cam.s - 1) * 0.3;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <PlusGrid vis={gridVis} fx={focal[0]} fy={focal[1]} scale={gridScale} />
      {phone}
      {prod ? <Stage cam={cam} ox={focal[0]} oy={scene === "hook" ? 1110 : focal[1]}>{prod}</Stage> : null}
      {head}
      {flat}
      {/* tool mark: PixelLab icon (PixelLab Shorts show the PixelLab icon, never the Sketchware tile) */}
      <div style={{ position: "absolute", right: 96, top: 64, display: "flex", alignItems: "center", gap: 12, padding: "8px 18px 8px 8px", borderRadius: 40, background: "#FFFFFF", boxShadow: `${RIM}, ${SH_SOFT}`, zIndex: 30 }}>
        <Icon kind="pixellab" size={56} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 28, color: INK }}>PixelLab</span>
      </div>
      <Captions sid={sid} t={t} />
      {/* footer: bottom-left AiTechApp above the 250 px clear zone, baseline y 1640 */}
      <div style={{ position: "absolute", left: 80, top: 1596, display: "flex", alignItems: "center", gap: 12 }}>
        <Img src={staticFile(EMBLEM)} style={{ width: 48, height: 48, borderRadius: 24 }} />
        <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 40, color: GREY }}>AiTechApp</span>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ cover stills (same look; the hook phrase in the ONE pill; central 1080 x 1350 readable)
export const ShortCover: React.FC<{ sid: ShortId }> = ({ sid }) => {
  const isS1 = sid === "short1";
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <PlusGrid vis={1} fx={540} fy={isS1 ? 1050 : 1060} scale={1} />
      <Glow x={540} y={isS1 ? 1080 : 1080} r={560} a={0.2} />
      <div style={{ position: "absolute", left: 96, right: 96, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <div style={{ fontFamily: F.heroWide, fontSize: 200, lineHeight: 0.95, color: INK }}>2027</div>
        <div style={{ fontFamily: F.heroWide, fontSize: 76, lineHeight: 1.05, color: INK, textTransform: "uppercase" }}>Telugu Calendar</div>
        <div style={{ marginTop: 22, fontFamily: F.body, fontWeight: 800, fontSize: isS1 ? 54 : 46, whiteSpace: "nowrap", color: "#FFF", background: INK, borderRadius: 14, padding: "8px 30px 14px", boxShadow: "6px 7px 18px rgba(0,0,0,.22)" }}>
          {isS1 ? "PixelLab PLP + 4K PNG FREE" : "Shop · Temple · Church · Masjid"}
        </div>
      </div>
      {isS1 ? (
        <div style={{ position: "absolute", left: 540 - 250, top: 780, transform: "rotate(-2deg)" }}>
          <WallCalendar months={FLIP.short1} w={500} t={2} />
        </div>
      ) : (
        <>
          {[
            { el: <Sheet m="07" w={250} />, l: "Shop", ic: "shop" as IconKind },
            { el: <Sheet m="10" w={250} />, l: "Temple", ic: "temple" as IconKind },
            { el: <div style={{ width: 250, height: 333, borderRadius: 6, overflow: "hidden", boxShadow: SH_PRODUCT }}><ThemedSheet kind="christian" w={250} /></div>, l: "Church", ic: "church" as IconKind },
            { el: <div style={{ width: 250, height: 333, borderRadius: 6, overflow: "hidden", boxShadow: SH_PRODUCT }}><ThemedSheet kind="muslim" w={250} /></div>, l: "Masjid", ic: "masjid" as IconKind },
          ].map((c, i) => (
            <div key={c.l} style={{ position: "absolute", left: 108 + i * 196, top: 880 + (i % 2) * 40, transform: `rotate(${[-6, -2, 2, 6][i]}deg)`, zIndex: i }}>
              {c.el}
              <div style={{ position: "absolute", left: 12, bottom: 14 }}><Badge icon={c.ic} label={c.l} h={58} fs={26} /></div>
            </div>
          ))}
        </>
      )}
      <div style={{ position: "absolute", right: 96, top: 120, display: "flex", alignItems: "center", gap: 12, padding: "8px 18px 8px 8px", borderRadius: 40, background: "#FFFFFF", boxShadow: `${RIM}, ${SH_SOFT}` }}>
        <Icon kind="pixellab" size={56} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 28, color: INK }}>PixelLab</span>
      </div>
      <div style={{ position: "absolute", left: 96, top: 1460, display: "flex", alignItems: "center", gap: 12, zIndex: 40, background: "rgba(255,255,255,0.92)", borderRadius: 30, padding: "6px 16px 6px 6px", boxShadow: SH_SOFT }}>
        <Img src={staticFile(EMBLEM)} style={{ width: 56, height: 56, borderRadius: 28 }} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 36, color: INK }}>AiTechApp</span>
      </div>
    </AbsoluteFill>
  );
};
