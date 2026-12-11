// THEME LOCK (owner, 11 Dec 2026, CLAUDE.md Rule Q): visuals, motion, sound and QA numbers come from
//   assets/reference-themes/shorts-permanent-theme/THEME-SPEC-AND-AUDIT.md + theme-tokens.json; verify every render with
//   `python -I video/scripts/shorts-theme-check.py <mp4>`. No Jai Hind sting in Shorts / Reels; the end card is the CTA with the animated pointer.
// Two vertical Shorts / Reels (1080 x 1920, 60 fps), owner's task of 11 Dec 2026:
//   short1  "Jan-Jun 2027 festivals + PixelLab PLP"            -> Part 1 (YouTube O4ixLYN2Bsk)
//   short2  "Jul-Dec 2027 festivals + multi-community PLP"     -> Part 2 (YouTube M0jnoB1Ovh4)
// Everything is drawn in code over the REAL sheets (Part 1: public/assets/calendars/01-06 previews; Part 2: the corrected
// p2sheets PNGs) and the owner's REAL PixelLab pictures (tutorial/ui/02, 06b; Part 2 recording frame p2rec/short2_layers_aug.png).
// Timeline (word times on the video clock, screenshot hold, sting) = src/data/shortsTimeline.json from scripts/shorts-audio.py.
// Layout: brand y 90-170 | headline y 290-470 | stage y 490-1345 | Tanglish captions y 1370-1620 | bottom 250 px kept clear.
// Content that matters sits inside the central 1080 x 1350 (y 285-1635) so the Instagram 4:5 grid crop still reads.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { F } from "../engine/tokens";
import { PhoneChassis } from "../engine/PhoneChassis";
import { EditStrip, FinishedOverlay, LogoMotif } from "./p2/EditKit";
import TL from "../data/shortsTimeline.json";

export type ShortId = "short1" | "short2";
type Word = { i: number; tl: string; s: number; e: number };
type Timeline = { fps: number; total: number; frames: number; v0: number; gapAt: number; gap: number; stingAt: number; stingCut: number; lastWordEnd: number; words: Word[] };
const T = TL as unknown as Record<ShortId, Timeline>;
export const SHORT_FPS = 60;
export const shortFrames = (sid: ShortId) => T[sid].frames;

// ------------------------------------------------------------------------------------------------ tokens
const W = 1080;
const H = 1920;
const INK = "#111114";
const BG = "#F5F5F7";
const ORANGE = "#FF7900";
const GOLD = "#FFC247";
const SAFFRON = "#FF9933";
const GREEN_FLAG = "#138808";
const NAVY = "#000080";
const STAGE = { x: 80, y: 490, w: 920, h: 855 };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
const quart = (u: number) => 1 - Math.pow(1 - clamp01(u), 4);
const easeInOut = (u: number) => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const back = (u: number) => {
  const x = clamp01(u);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const prog = (t: number, at: number, dur: number) => clamp01((t - at) / Math.max(1e-6, dur));

// ------------------------------------------------------------------------------------------------ sheets and facts read off them
const P1: Record<string, string> = {
  "01": "assets/calendars/01_January_2880x3840.jpg",
  "02": "assets/calendars/02_February_2880x3840.jpg",
  "03": "assets/calendars/03_March_2880x3840.jpg",
  "04": "assets/calendars/04_April_2880x3840.jpg",
  "05": "assets/calendars/05_May_2880x3840.jpg",
  "06": "assets/calendars/06_June_2880x3840.jpg",
};
const P2: Record<string, string> = {
  "07": "assets/p2sheets/png/AiTechApp_2027_July_Print_Master_4K.png",
  "08": "assets/p2sheets/png/AiTechApp_2027_August_Print_Master_4K.png",
  "09": "assets/p2sheets/png/AiTechApp_2027_September_Print_Master_4K.png",
  "10": "assets/p2sheets/png/AiTechApp_2027_October_Print_Master_4K.png",
  "11": "assets/p2sheets/png/AiTechApp_2027_November_Print_Master_4K.png",
  "12": "assets/p2sheets/png/AiTechApp_2027_December_Print_Master_4K.png",
};
const MONTH: Record<string, string> = {
  "01": "JANUARY", "02": "FEBRUARY", "03": "MARCH", "04": "APRIL", "05": "MAY", "06": "JUNE",
  "07": "JULY", "08": "AUGUST", "09": "SEPTEMBER", "10": "OCTOBER", "11": "NOVEMBER", "12": "DECEMBER",
};
// festival rows: word index, sheet month, label, date as printed on the sheet, row centre y on the 2880 x 3840 sheet
type Fest = { w: number; m: string; label: string; date: string; y: number };
const FEST: Record<ShortId, Fest[]> = {
  short1: [
    { w: 12, m: "01", label: "SANKRANTI", date: "JAN 15", y: 1850 },
    { w: 13, m: "03", label: "MAHA SHIVARATRI", date: "MAR 06", y: 1670 },
    { w: 15, m: "04", label: "UGADI", date: "APR 07", y: 1796 },
    { w: 16, m: "04", label: "SRI RAMA NAVAMI", date: "APR 15", y: 1984 },
  ],
  short2: [
    { w: 12, m: "09", label: "VINAYAKA CHAVITHI", date: "SEP 04", y: 1550 },
    { w: 14, m: "10", label: "DASARA", date: "OCT 09", y: 1722 },
    { w: 15, m: "10", label: "DEEPAVALI", date: "OCT 29", y: 2302 },
    { w: 16, m: "12", label: "CHRISTMAS", date: "DEC 25", y: 2078 },
  ],
};
const MONTHS: Record<ShortId, string[]> = { short1: ["01", "02", "03", "04", "05", "06"], short2: ["07", "08", "09", "10", "11", "12"] };
const SRC: Record<ShortId, Record<string, string>> = { short1: P1, short2: P2 };
// beat word indices
const B = {
  short1: { shot: 10, fest: 12, grid: 17, payoff: 23, pix: 27, shop: 30, png: 36, print: 41, cta: 43, free: 50, link: 52 },
  short2: { shot: 10, fest: 12, grid: 17, payoff: 22, pix: 26, comm: 30, all: 38, cta: 41, free: 48, link: 50 },
} as const;
const PANEL = { x0: 2060, y0: 1400, x1: 2860, y1: 2440 }; // festival list box on every sheet (2880 x 3840)

// ------------------------------------------------------------------------------------------------ background + brand
const Stage: React.FC<{ t: number }> = ({ t }) => {
  const drift = (t * 6) % 56;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(circle, rgba(17,17,20,0.10) 1.6px, transparent 1.8px)",
          backgroundSize: "56px 56px",
          backgroundPosition: `${drift}px 0px`,
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(0,0,0,0.9), rgba(0,0,0,0.15) 75%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(0,0,0,0.9), rgba(0,0,0,0.15) 75%, transparent 100%)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(255,255,255,0.0) 55%, rgba(210,210,218,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const Brand: React.FC = () => (
  <div style={{ position: "absolute", left: 64, top: 92, display: "flex", alignItems: "center", gap: 16 }}>
    <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ width: 72, height: 72, borderRadius: 36, boxShadow: "0 3px 10px rgba(0,0,0,0.18)" }} />
    <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 36, color: INK, letterSpacing: 0.3 }}>AiTechApp</span>
    <div style={{ width: 2, height: 44, background: "rgba(17,17,20,0.18)", margin: "0 6px" }} />
    <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ width: 58, height: 58, borderRadius: 14 }} />
    <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 30, color: INK }}>PixelLab</span>
  </div>
);

// ------------------------------------------------------------------------------------------------ sheet lens (camera over a real sheet)
type Cam = { cx: number; cy: number; z: number }; // cx, cy: sheet-normalized centre; z: image width / lens width
const fitZ = (w: number, h: number) => Math.min(1, ((h * 3) / 4) / w);
const Lens: React.FC<{ src: string; x: number; y: number; w: number; h: number; cam: Cam; radius?: number; children?: (iw: number, ih: number) => React.ReactNode; shadow?: boolean }> = ({
  src, x, y, w, h, cam, radius = 22, children, shadow = true,
}) => {
  const iw = w * cam.z;
  const ih = (iw * 4) / 3;
  let cy = cam.cy;
  if (ih > h) {
    const half = h / 2 / ih;
    cy = Math.min(1 - half, Math.max(half, cy));
  } else cy = 0.5;
  let cx = cam.cx;
  if (iw > w) {
    const half = w / 2 / iw;
    cx = Math.min(1 - half, Math.max(half, cx));
  } else cx = 0.5;
  const left = w / 2 - cx * iw;
  const top = h / 2 - cy * ih;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: radius, overflow: "hidden", background: "#FFFFFF",
      boxShadow: shadow ? "0 2px 4px rgba(0,0,0,0.10), 0 18px 40px rgba(17,17,20,0.20), 0 40px 80px rgba(17,17,20,0.10)" : undefined }}>
      <div style={{ position: "absolute", left, top, width: iw, height: ih }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: iw, height: ih }} />
        {children ? children(iw, ih) : null}
      </div>
    </div>
  );
};

/** a sheet as a plain card (3:4) */
const Card: React.FC<{ src: string; w: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, w, style, children }) => (
  <div style={{ position: "absolute", width: w, height: (w * 4) / 3, borderRadius: 14, overflow: "hidden", background: "#FFF",
    boxShadow: "0 2px 4px rgba(0,0,0,0.12), 0 14px 32px rgba(17,17,20,0.22)", ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
    {children}
  </div>
);

/** gold / silver specular sweep (aitechapp-video-style section 2) */
const Sweep: React.FC<{ u: number }> = ({ u }) => {
  if (u <= 0 || u >= 1) return null;
  const p = lerp(-30, 130, u);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "soft-light", opacity: Math.sin(Math.PI * u),
      background: `linear-gradient(120deg, rgba(255,255,255,0) ${p - 16}%, rgba(255,226,150,0.8) ${p - 5}%, rgba(255,255,255,0.95) ${p}%, rgba(220,226,236,0.7) ${p + 4}%, rgba(255,255,255,0) ${p + 16}%)` }} />
  );
};

// ------------------------------------------------------------------------------------------------ type helpers
const Pill: React.FC<{ children: React.ReactNode; dark?: boolean; gold?: boolean; size?: number; style?: React.CSSProperties }> = ({ children, dark, gold, size = 34, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: `${size * 0.32}px ${size * 0.62}px`, borderRadius: 999, fontFamily: F.body, fontWeight: 800, fontSize: size,
    letterSpacing: 0.6, whiteSpace: "nowrap",
    background: dark ? INK : gold ? GOLD : "#FFFFFF", color: dark ? "#FFFFFF" : INK,
    boxShadow: dark ? "0 6px 16px rgba(17,17,20,0.25)" : gold ? `inset 0 0 0 2px ${INK}, 0 6px 14px rgba(201,138,0,0.25)` : `inset 0 0 0 2px rgba(17,17,20,0.85), 0 4px 12px rgba(17,17,20,0.10)`,
    ...style }}>
    {children}
  </div>
);

const Pop: React.FC<{ t: number; at: number; children: React.ReactNode; from?: number; style?: React.CSSProperties }> = ({ t, at, children, from = 0.6, style }) => {
  if (t < at) return null;
  const k = back(prog(t, at, 0.22));
  return <div style={{ transform: `scale(${lerp(from, 1, k)})`, opacity: clamp01((t - at) / 0.08), ...style }}>{children}</div>;
};

const HeadZone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 288, height: 186, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>{children}</div>
);

const Hero: React.FC<{ text: string; size?: number; color?: string; grad?: boolean; t: number; at: number }> = ({ text, size = 120, color = INK, grad, t, at }) => {
  const k = quart(prog(t, at, 0.16));
  return (
    <div style={{ fontFamily: F.display, fontSize: size, lineHeight: 1, textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap",
      transform: `scale(${lerp(1.18, 1, k)})`, opacity: t < at ? 0 : 1,
      ...(grad ? { backgroundImage: `linear-gradient(180deg, ${GOLD} 0%, ${ORANGE} 70%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        filter: "drop-shadow(0 6px 0 rgba(17,17,20,0.85)) drop-shadow(0 14px 18px rgba(17,17,20,0.25))" } : { color, textShadow: "0 8px 18px rgba(17,17,20,0.12)" }) }}>
      {text}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Tanglish captions (word by word on the voice's word times)
type Phrase = { words: Word[]; from: number; to: number };
const phrases = (tl: Timeline): Phrase[] => {
  const out: Phrase[] = [];
  let cur: Word[] = [];
  tl.words.forEach((w) => {
    cur.push(w);
    if (/[,.!]$/.test(w.tl) || cur.length >= 6) {
      out.push({ words: cur, from: 0, to: 0 });
      cur = [];
    }
  });
  if (cur.length) out.push({ words: cur, from: 0, to: 0 });
  out.forEach((p, i) => {
    p.from = p.words[0].s - 0.06;
    p.to = i + 1 < out.length ? out[i + 1].words[0].s - 0.06 : tl.stingAt + STRIKE1 - 0.05;
  });
  return out;
};

const Captions: React.FC<{ sid: ShortId; t: number }> = ({ sid, t }) => {
  const tl = T[sid];
  const ps = React.useMemo(() => phrases(tl), [tl]);
  const p = ps.find((x) => t >= x.from && t < x.to);
  if (!p) return null;
  const k = easeOut(prog(t, p.from, 0.12));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1372, height: 250, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: 16, rowGap: 10, maxWidth: 900, padding: "22px 30px", borderRadius: 30,
        background: "rgba(255,255,255,0.96)", boxShadow: "0 2px 4px rgba(0,0,0,0.06), 0 12px 30px rgba(17,17,20,0.14)", transform: `translateY(${(1 - k) * 18}px)`, opacity: k }}>
        {p.words.map((w) => {
          const on = t >= w.s - 0.04;
          const active = t >= w.s - 0.04 && t < w.e + 0.08;
          const a = easeOut(prog(t, w.s - 0.04, 0.12));
          return (
            <span key={w.i} style={{ fontFamily: F.body, fontWeight: 800, fontSize: 62, lineHeight: 1.12, color: INK, padding: "2px 12px", borderRadius: 14,
              background: active ? GOLD : "transparent", boxShadow: active ? `inset 0 0 0 2px ${INK}` : undefined,
              opacity: on ? 1 : 0, transform: `translateY(${(1 - a) * 10}px)` }}>
              {w.tl}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ hook: riffle fan of the six sheets
const fanPose = (k: number) => {
  const c = k - 2.5;
  return { x: 540 + c * 92, y: 930 + Math.abs(c) * 14, r: c * 6.5 };
};
const Fan: React.FC<{ sid: ShortId; t: number; collapse: number }> = ({ sid, t, collapse }) => {
  const months = MONTHS[sid];
  const cw = 470;
  const ch = (cw * 4) / 3;
  return (
    <>
      {months.map((m, i) => {
        const k = months.length - 1 - i; // draw last month first, first month on top
        const idx = months.length - 1 - k;
        const at = 0.05 + 0.16 * idx;
        const u = quart(prog(t, at, 0.14));
        const pose = fanPose(idx);
        const fx = lerp(pose.x + 900, pose.x, u);
        const top = idx === 0;
        // collapse: every card slides under the first; the first grows toward the full-stage lens
        const cx = lerp(fx, 540, collapse);
        const cy = lerp(pose.y, STAGE.y + STAGE.h / 2 + 24, collapse);
        const sc = top ? lerp(1, (STAGE.h * 0.75 * 0.93) / cw, collapse) : lerp(1, 0.9, collapse);
        const rot = lerp(lerp(pose.r + 20, pose.r, u), 0, collapse);
        const op = t < at ? 0 : top ? 1 : 1 - clamp01((collapse - 0.5) * 2);
        return (
          <Card key={m} src={SRC[sid][months[idx]]} w={cw}
            style={{ left: cx - cw / 2, top: cy - ch / 2, transform: `rotate(${rot}deg) scale(${sc})`, opacity: op, zIndex: 10 - idx }}>
            {top ? <Sweep u={prog(t, 1.2, 1.1)} /> : null}
          </Card>
        );
      }).reverse()}
    </>
  );
};

// ------------------------------------------------------------------------------------------------ festival zooms
const festCam = (f: Fest): Cam => ({ cx: 0.848, cy: f.y / 3840, z: 2.75 });
const FestRowMark: React.FC<{ iw: number; ih: number; y: number; k: number }> = ({ iw, ih, y, k }) => {
  const sx = iw / 2880;
  const sy = ih / 3840;
  const x0 = 2088 * sx;
  const x1 = 2836 * sx;
  const h = 66 * sy;
  const top = y * sy - h / 2;
  const ww = (x1 - x0) * easeOut(k);
  return (
    <>
      <div style={{ position: "absolute", left: x0, top, width: ww, height: h, borderRadius: 10, background: "rgba(255,194,71,0.42)", boxShadow: `inset 0 0 0 3px ${INK}` }} />
      <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: "absolute", left: x0 - 66 + (1 - easeOut(k)) * -30, top: top + h / 2 - 30, opacity: k }}>
        <path d="M6 22 H32 V8 L56 30 L32 52 V38 H6 Z" fill={ORANGE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </>
  );
};

const FestScene: React.FC<{ sid: ShortId; t: number; start: number; end: number }> = ({ sid, t, start, end }) => {
  const tl = T[sid];
  const fs = FEST[sid];
  const lens = { x: STAGE.x, y: STAGE.y + 20, w: STAGE.w, h: STAGE.h - 40 };
  // which festival is current
  let i = 0;
  fs.forEach((f, k) => {
    if (t >= tl.words[f.w].s - 0.12) i = k;
  });
  const f = fs[i];
  const fAt = tl.words[f.w].s - 0.12;
  const prev = i > 0 ? fs[i - 1] : null;
  const sameSheet = prev && prev.m === f.m;
  const u = easeInOut(prog(t, fAt, 0.2));
  const full: Cam = { cx: 0.5, cy: 0.5, z: fitZ(lens.w, lens.h) };
  let cam: Cam = festCam(f);
  if (i === 0) {
    // zoom from the full first sheet into its festival list
    const zu = easeInOut(prog(t, start, 0.32));
    cam = { cx: lerp(0.5, cam.cx, zu), cy: lerp(0.5, cam.cy, zu), z: lerp(full.z, cam.z, zu) };
  } else if (sameSheet && prev) {
    const pc = festCam(prev);
    cam = { cx: cam.cx, cy: lerp(pc.cy, cam.cy, u), z: cam.z };
  }
  const slide = !sameSheet && i > 0 ? u : 1;
  const out = prog(t, end - 0.2, 0.2);
  const rowK = sameSheet ? prog(t, fAt + 0.12, 0.18) : prog(t, fAt + (i === 0 ? 0.3 : 0.16), 0.18);
  return (
    <>
      {prev && !sameSheet && slide < 1 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${-slide * 1100}px) rotate(${-slide * 6}deg)` }}>
          <Lens src={SRC[sid][prev.m]} {...lens} cam={festCam(prev)}>{(iw, ih) => <FestRowMark iw={iw} ih={ih} y={prev.y} k={1} />}</Lens>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - slide) * 1100}px) rotate(${(1 - slide) * 6}deg) scale(${lerp(1, 0.92, out)})`, opacity: 1 - out }}>
        <Lens src={SRC[sid][f.m]} {...lens} cam={cam}>{(iw, ih) => <FestRowMark iw={iw} ih={ih} y={f.y} k={rowK} />}</Lens>
        <div style={{ position: "absolute", left: lens.x + 26, top: lens.y + 24 }}>
          <Pill dark size={30}>{MONTH[f.m]} 2027</Pill>
        </div>
      </div>
      <HeadZone>
        <Hero key={`h${i}`} text={f.label} size={f.label.length > 13 ? 96 : 118} t={t} at={fAt} />
        <Pop t={t} at={fAt + 0.08}><Pill gold size={36}>{f.date} · 2027</Pill></Pop>
      </HeadZone>
    </>
  );
};

// ------------------------------------------------------------------------------------------------ six festival lists (screenshot moment)
const GridScene: React.FC<{ sid: ShortId; t: number; start: number; end: number }> = ({ sid, t, start, end }) => {
  const months = MONTHS[sid];
  const cw = 296;
  const chh = (cw * (PANEL.y1 - PANEL.y0)) / (PANEL.x1 - PANEL.x0);
  const gx = 14;
  const gy = 50;
  const x0 = (W - (3 * cw + 2 * gx)) / 2 - 18;
  const y0 = STAGE.y + 46;
  const out = prog(t, end - 0.18, 0.18);
  const tl = T[sid];
  const flash = t >= tl.gapAt && t < tl.gapAt + 0.1 ? 0.75 * (1 - (t - tl.gapAt) / 0.1) : 0;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
        {months.map((m, i) => {
          const at = start + 0.07 * i;
          const k = back(prog(t, at, 0.24));
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = x0 + col * (cw + gx);
          const y = y0 + row * (chh + gy);
          const iw = (cw * 2880) / (PANEL.x1 - PANEL.x0);
          const ih = (iw * 4) / 3;
          return (
            <div key={m} style={{ position: "absolute", left: x, top: y, width: cw, opacity: t < at ? 0 : 1, transform: `translateY(${(1 - k) * 60}px) scale(${lerp(0.85, 1, k)})` }}>
              <div style={{ position: "absolute", left: 0, top: -42, fontFamily: F.body, fontWeight: 800, fontSize: 28, color: INK, letterSpacing: 1 }}>{MONTH[m]}</div>
              <div style={{ position: "relative", width: cw, height: chh, borderRadius: 12, overflow: "hidden", background: "#FFF", boxShadow: "0 2px 4px rgba(0,0,0,0.10), 0 10px 24px rgba(17,17,20,0.18)" }}>
                <Img src={staticFile(SRC[sid][m])} style={{ position: "absolute", width: iw, height: ih, left: (-PANEL.x0 * iw) / 2880, top: (-PANEL.y0 * ih) / 3840 }} />
              </div>
            </div>
          );
        })}
      </div>
      <HeadZone>
        <Hero text={sid === "short1" ? "JAN – JUN FESTIVALS" : "JUL – DEC FESTIVALS"} size={104} t={t} at={start} />
        <Pop t={t} at={tl.gapAt}>
          <Pill dark size={34}>
            <svg width={38} height={30} viewBox="0 0 38 30"><rect x={1} y={6} width={36} height={23} rx={5} fill="none" stroke="#FFF" strokeWidth={3} /><circle cx={19} cy={17.5} r={6.5} fill="none" stroke="#FFF" strokeWidth={3} /><rect x={12} y={1} width={14} height={6} rx={2} fill="#FFF" /></svg>
            PAUSE &amp; SCREENSHOT
          </Pill>
        </Pop>
      </HeadZone>
      <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash, pointerEvents: "none" }} />
    </>
  );
};

// ------------------------------------------------------------------------------------------------ phone with a real PixelLab picture
const PhoneScene: React.FC<{ sid: ShortId; t: number; start: number; pixAt: number; end: number }> = ({ sid, t, start, pixAt, end }) => {
  const fps = SHORT_FPS;
  const f = Math.round(t * fps);
  const out = prog(t, end - 0.2, 0.2);
  // before "PixelLab": the sheet card turns over like paper (it is not a plain photo)
  const pre = t < pixAt - 0.15;
  const flipU = easeInOut(prog(t, start, 0.5));
  const src = sid === "short1" ? SRC.short1["01"] : SRC.short2["08"];
  const cardW = 560;
  return (
    <>
      {pre || t < pixAt + 0.2 ? (
        <div style={{ position: "absolute", inset: 0, opacity: pre ? 1 : 1 - prog(t, pixAt - 0.15, 0.3) }}>
          <Card src={src} w={cardW} style={{ left: 540 - cardW / 2, top: STAGE.y + (STAGE.h - (cardW * 4) / 3) / 2, transform: `perspective(1600px) rotateY(${lerp(-18, 12, flipU)}deg) rotateZ(${lerp(-3, 2, flipU)}deg)` }}>
            <Sweep u={prog(t, start + 0.1, 0.9)} />
          </Card>
          <div style={{ position: "absolute", left: 540 + 120, top: STAGE.y + 120, transform: "rotate(-8deg)" }}>
            <Pop t={t} at={start + 0.35}>
              <div style={{ position: "relative", fontFamily: F.display, fontSize: 92, color: INK, padding: "4px 26px", background: "#FFFFFF", borderRadius: 16, boxShadow: `inset 0 0 0 4px ${INK}, 0 10px 24px rgba(17,17,20,0.2)` }}>
                PHOTO?
                <svg width={240} height={110} viewBox="0 0 240 110" style={{ position: "absolute", left: 0, top: 0 }}><path d="M14 96 L226 14" stroke="#B60B15" strokeWidth={12} strokeLinecap="round" /></svg>
              </div>
            </Pop>
          </div>
        </div>
      ) : null}
      {t >= pixAt - 0.2 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
          <PhoneChassis x={540} y={STAGE.y + STAGE.h / 2 + 6} scale={0.93} tiltDeg={-10} tiltX={2} entryFrame={Math.round((pixAt - 0.2) * fps)} entryDur={22} frame={f}
            statusTone="dark" statusTime="10:24" float={0.6}>
            <div style={{ position: "absolute", inset: 0, background: "#1B1B1B" }}>
              {sid === "short1" ? (
                <Img src={staticFile("assets/tutorial/ui/02_pixellab_layers_panel_june2027.png")} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
              ) : (
                <Img src={staticFile("assets/p2rec/short2_layers_aug.png")} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
              )}
            </div>
          </PhoneChassis>
        </div>
      ) : null}
      <HeadZone>
        {t < pixAt - 0.15 ? (
          <Hero text="NOT A PHOTO" size={124} t={t} at={start} />
        ) : (
          <>
            <Hero text="PixelLab .PLP FILE" size={104} t={t} at={pixAt - 0.1} />
            <Pop t={t} at={pixAt + 0.4}><Pill gold size={34}>EVERY LAYER EDITABLE</Pill></Pop>
          </>
        )}
      </HeadZone>
    </>
  );
};

// ------------------------------------------------------------------------------------------------ short1: shop name typed on the strip, 4K PNG, print
const ShopScene: React.FC<{ t: number; start: number; end: number }> = ({ t, start, end }) => {
  const tl = T.short1;
  const w = tl.words;
  const lens = { x: STAGE.x, y: STAGE.y + 20, w: STAGE.w, h: STAGE.h - 40 };
  const pngAt = w[B.short1.png].s - 0.1;
  const zin = easeInOut(prog(t, start, 0.35));
  const zout = easeInOut(prog(t, pngAt, 0.4));
  const full = fitZ(lens.w, lens.h);
  const cam: Cam = { cx: 0.5, cy: lerp(0.5, 0.92, zin * (1 - zout)), z: lerp(full, 1.55, zin * (1 - zout)) };
  const headT = clamp01((t - w[31].s) / Math.max(0.3, w[32].e - w[31].s));
  const subT = clamp01((t - w[33].s) / Math.max(0.3, w[35].e - w[33].s));
  const f = Math.round(t * SHORT_FPS);
  const out = prog(t, end - 0.2, 0.2);
  const chips: Array<[number, string]> = [[w[37].s, "PNG"], [w[38].s + 0.05, "ULTRA"], [w[39].s, "2880 × 3840"]];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `scale(${lerp(1, 0.94, out)})` }}>
        <Lens src={SRC.short1["01"]} {...lens} cam={cam}>
          {(iw) => (
            <div style={{ position: "absolute", left: 0, top: 0, width: 1440, height: 1920, transform: `scale(${iw / 1440})`, transformOrigin: "0 0" }}>
              <EditStrip which="header" text="SRI SAI STORES" e={clamp01((t - w[31].s + 0.1) / 0.2)} t={headT} sel={t >= w[31].s - 0.1 && t < w[33].s} f={f} />
              <EditStrip which="sub" text="Ph: 98765 43210 · Main Road, Your Town" e={clamp01((t - w[33].s + 0.1) / 0.2)} t={subT} sel={t >= w[33].s - 0.1 && t < pngAt} f={f} />
              <LogoMotif kind="shop" u={prog(t, w[35].s, 0.25)} />
            </div>
          )}
        </Lens>
        <div style={{ position: "absolute", left: lens.x + 26, top: lens.y + 24 }}>
          <Pop t={t} at={w[31].s}><Pill size={26}>SAMPLE TEXT · TYPE YOUR OWN</Pill></Pop>
        </div>
        <div style={{ position: "absolute", right: 100, top: lens.y + 90, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14 }}>
          {chips.map(([at, label]) => (
            <Pop key={label} t={t} at={at}><Pill gold size={40}>{label}</Pill></Pop>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: lens.y + lens.h - 120, display: "flex", justifyContent: "center" }}>
          <Pop t={t} at={w[B.short1.print].s - 0.05}>
            <Pill dark size={40}>
              <svg width={40} height={40} viewBox="0 0 40 40"><circle cx={20} cy={20} r={18} fill="#16A34A" /><path d="M11 20.5 L17.5 27 L29.5 14" stroke="#FFF" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              PRINT READY
            </Pill>
          </Pop>
        </div>
      </div>
      <HeadZone>
        {t < pngAt ? (
          <>
            <Hero text="YOUR SHOP NAME" size={116} t={t} at={start} />
            <Pop t={t} at={w[33].s}><Pill gold size={34}>+ PHONE NUMBER + LOGO</Pill></Pop>
          </>
        ) : (
          <Hero text="SAVE 4K PNG → PRINT" size={100} t={t} at={pngAt} />
        )}
      </HeadZone>
    </>
  );
};

// ------------------------------------------------------------------------------------------------ short2: one PLP, four community calendars
const COMM: Array<{ kind: "shop" | "temple" | "christian" | "muslim"; m: string; label: string }> = [
  { kind: "shop", m: "07_July", label: "SHOP" },
  { kind: "temple", m: "10_October", label: "TEMPLE" },
  { kind: "christian", m: "12_December", label: "CHURCH" },
  { kind: "muslim", m: "08_August", label: "MASJID" },
];
const CommSheet: React.FC<{ c: (typeof COMM)[number]; w: number }> = ({ c, w }) => (
  <div style={{ position: "relative", width: w, height: (w * 4) / 3, borderRadius: 14, overflow: "hidden", background: "#FFF", boxShadow: "0 2px 4px rgba(0,0,0,0.12), 0 14px 32px rgba(17,17,20,0.22)" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1440, height: 1920, transform: `scale(${w / 1440})`, transformOrigin: "0 0" }}>
      <Img src={staticFile(`assets/calendars/${c.m}_2880x3840.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1440, height: 1920 }} />
      <FinishedOverlay kind={c.kind} />
    </div>
  </div>
);
const CommScene: React.FC<{ t: number; start: number; end: number }> = ({ t, start, end }) => {
  const w = T.short2.words;
  const ats = [w[30].s, w[32].s, w[34].s, w[36].s].map((x) => x - 0.12);
  const allAt = w[B.short2.all].s - 0.12;
  const out = prog(t, end - 0.2, 0.2);
  let cur = 0;
  ats.forEach((a, i) => { if (t >= a) cur = i; });
  const big = 620;
  const small = 300;
  const gu = easeInOut(prog(t, allAt, 0.35));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
        {COMM.map((c, i) => {
          if (t < ats[i]) return null;
          const k = back(prog(t, ats[i], 0.24));
          // single-card position (stacked, newest on top) -> 2 x 2 grid
          const sx = 540 - big / 2 + (i - cur) * 18;
          const sy = STAGE.y + (STAGE.h - (big * 4) / 3) / 2 + 8;
          const col = i % 2;
          const row = Math.floor(i / 2);
          const gx = 540 - small - 12 + col * (small + 24);
          const gy = STAGE.y + 22 + row * ((small * 4) / 3 + 24);
          const x = lerp(sx, gx, gu);
          const y = lerp(sy, gy, gu);
          const s = lerp(1, small / big, gu);
          const rot = lerp((1 - k) * 14 + (i - cur) * -3, 0, gu);
          return (
            <div key={c.label} style={{ position: "absolute", left: x, top: y, transformOrigin: "0 0", transform: `translateX(${(1 - k) * 700}px) scale(${s}) rotate(${rot}deg)`, zIndex: i }}>
              <CommSheet c={c} w={big} />
              <div style={{ position: "absolute", left: 22, top: 22, transform: `scale(${1 / Math.max(0.6, s)})`, transformOrigin: "0 0" }}>
                <Pill dark size={34}>{c.label}</Pill>
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: STAGE.y + STAGE.h - 40, display: "flex", justifyContent: "center", zIndex: 50 }}>
          <Pop t={t} at={ats[0] + 0.3}><Pill size={26}>SAMPLE TEXT · TYPE YOUR OWN</Pill></Pop>
        </div>
      </div>
      <HeadZone>
        <Hero text="ONE PLP · 4 CALENDARS" size={100} t={t} at={start} />
        <div style={{ display: "flex", gap: 10 }}>
          {COMM.map((c, i) => (
            <Pill key={c.label} gold={t >= ats[i] && (i === cur || t >= allAt)} size={28} style={{ opacity: t >= ats[i] ? 1 : 0.35 }}>{c.label}</Pill>
          ))}
        </div>
      </HeadZone>
    </>
  );
};

// ------------------------------------------------------------------------------------------------ CTA: what is free, then the full video
const CtaScene: React.FC<{ sid: ShortId; t: number; start: number }> = ({ sid, t, start }) => {
  const tl = T[sid];
  const bb = B[sid];
  const freeAt = tl.words[bb.free].s - 0.05;
  const linkAt = tl.words[bb.link].s - 0.08;
  const months = MONTHS[sid];
  const toLink = easeInOut(prog(t, linkAt, 0.35));
  const bob = Math.sin((t - linkAt) * 7) * 10;
  const thumbW = 760;
  const thumbH = (thumbW * 9) / 16;
  return (
    <>
      {/* six sheets fan + the FREE stamp */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toLink, transform: `scale(${lerp(1, 0.9, toLink)})` }}>
        {months.map((m, i) => {
          const at = start + 0.06 * i;
          const k = back(prog(t, at, 0.24));
          const c = i - 2.5;
          const cw = 300;
          return (
            <Card key={m} src={SRC[sid][m]} w={cw}
              style={{ left: 540 + c * 112 - cw / 2, top: STAGE.y + 210 + Math.abs(c) * 16, transform: `rotate(${c * 7 * k}deg) translateY(${(1 - k) * 200}px)`, opacity: t < at ? 0 : 1, zIndex: 6 - Math.abs(Math.round(c)) }} />
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: STAGE.y + 40, display: "flex", justifyContent: "center", gap: 18, zIndex: 20 }}>
          <Pop t={t} at={start}><Pill dark size={44}>6 × .PLP</Pill></Pop>
          <Pop t={t} at={tl.words[bb.cta + 3].s}><Pill dark size={44}>6 × 4K PNG</Pill></Pop>
        </div>
        {t >= freeAt ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: STAGE.y + 520, display: "flex", justifyContent: "center", zIndex: 30 }}>
            <div style={{ transform: `rotate(-6deg) scale(${lerp(1.6, 1, quart(prog(t, freeAt, 0.14)))})`, opacity: clamp01((t - freeAt) / 0.06), fontFamily: F.display, fontSize: 150, lineHeight: 1,
              color: INK, background: GOLD, padding: "10px 46px 14px", borderRadius: 22, boxShadow: `inset 0 0 0 6px ${INK}, 0 18px 36px rgba(17,17,20,0.3)` }}>
              FREE
            </div>
          </div>
        ) : null}
      </div>
      {/* the full video card + arrow to the link */}
      {t >= linkAt ? (
        <div style={{ position: "absolute", inset: 0, opacity: toLink }}>
          <div style={{ position: "absolute", left: 540 - thumbW / 2, top: STAGE.y + 70, width: thumbW, height: thumbH, borderRadius: 26, overflow: "hidden",
            background: "linear-gradient(135deg, #FFF7E8, #FFE2B8)", boxShadow: `inset 0 0 0 4px ${INK}, 0 22px 50px rgba(17,17,20,0.28)`, transform: `scale(${lerp(0.85, 1, toLink)})` }}>
            {months.slice(0, 3).map((m, i) => (
              <Card key={m} src={SRC[sid][m]} w={190} style={{ left: 420 + i * 90, top: 40 + i * 14, transform: `rotate(${(i - 1) * 8}deg)`, zIndex: 3 - i }} />
            ))}
            <div style={{ position: "absolute", left: 40, top: 54, fontFamily: F.display, fontSize: 92, lineHeight: 0.95, color: INK }}>
              PART {sid === "short1" ? "1" : "2"}
              <div style={{ fontSize: 56, color: ORANGE, WebkitTextStroke: `2px ${INK}` }}>{sid === "short1" ? "JAN – JUN" : "JUL – DEC"}</div>
            </div>
            <div style={{ position: "absolute", left: 44, bottom: 40, width: 110, height: 110, borderRadius: 55, background: "#B60B15", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(0,0,0,0.25)" }}>
              <svg width={52} height={52} viewBox="0 0 52 52"><path d="M16 8 L44 26 L16 44 Z" fill="#FFF" /></svg>
            </div>
            <div style={{ position: "absolute", left: 172, bottom: 64, fontFamily: F.body, fontWeight: 800, fontSize: 34, color: INK }}>FULL TUTORIAL</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: STAGE.y + 70 + thumbH + 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Pill dark size={46}>FULL VIDEO LINK BELOW</Pill>
            <svg width={120} height={150} viewBox="0 0 120 150" style={{ transform: `translateY(${bob}px)` }}>
              <path d="M44 6 H76 V86 H108 L60 144 L12 86 H44 Z" fill={ORANGE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      ) : null}
      <HeadZone>
        {t < linkAt ? (
          <>
            <Hero text="6 PLP + 6 4K PNG" size={118} t={t} at={start} />
            <Pop t={t} at={freeAt}><Pill gold size={36}>100% FREE · PIXELLAB</Pill></Pop>
          </>
        ) : (
          <Hero text="WATCH FULL VIDEO" size={118} t={t} at={linkAt} />
        )}
      </HeadZone>
    </>
  );
};

// ------------------------------------------------------------------------------------------------ hook headline
const HookHead: React.FC<{ sid: ShortId; t: number }> = ({ sid, t }) => {
  const tl = T[sid];
  const shotAt = tl.words[B[sid].shot].s - 0.08;
  return (
    <HeadZone>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Hero text="2027" size={176} grad t={t} at={0} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Hero text="PANDUGALU" size={84} t={t} at={0.06} />
          <Pop t={t} at={tl.words[1].s}><Pill gold size={32}>{sid === "short1" ? "JANUARY – JUNE" : "JULY – DECEMBER"}</Pill></Pop>
        </div>
      </div>
      {t >= shotAt ? (
        <Pop t={t} at={shotAt}><Pill dark size={32}>SCREENSHOT TEESUKONDI</Pill></Pop>
      ) : null}
    </HeadZone>
  );
};

// ------------------------------------------------------------------------------------------------ Jai Hind sting (vertical; design-skill references/jai-hind-ending.md, timing of Sting.tsx locked to the owner's take)
const FR = 1 / 30;
const STRIKE1 = 0.3;
const STRIKE2 = 1.05;
const slam = (u: number, at: number, from: number) => 1 + (from - 1) * (1 - quart((u - at) / (4 * FR)));
const shakeAt = (u: number, at: number, amp: number) => {
  const p = (u - at) / (6 * FR);
  if (p < 0 || p > 1) return [0, 0];
  const d = 1 - p;
  return [Math.sin(u * 211) * amp * d, Math.cos(u * 263) * amp * d];
};
const Chakra: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="-110 -110 220 220" width={size} height={size}>
    <circle r={100} fill="none" stroke={NAVY} strokeWidth={5} />
    <circle r={14} fill="none" stroke={NAVY} strokeWidth={4} />
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i * 15 * Math.PI) / 180;
      return <line key={i} x1={Math.cos(a) * 14} y1={Math.sin(a) * 14} x2={Math.cos(a) * 96} y2={Math.sin(a) * 96} stroke={NAVY} strokeWidth={3} strokeLinecap="round" />;
    })}
  </svg>
);
const StingV: React.FC<{ t: number; at: number; cut: number }> = ({ t, at, cut }) => {
  const u = t - at + 1e-6;
  if (u >= cut) return <AbsoluteFill style={{ background: "#000" }} />;
  const [x1, y1] = shakeAt(u, STRIKE1, 6);
  const [x2, y2] = shakeAt(u, STRIKE2, 10);
  const on1 = u >= STRIKE1;
  const on2 = u >= STRIKE2;
  const bands = clamp01((u - STRIKE2) / (6 * FR));
  const ch = quart((u - STRIKE2) / (8 * FR));
  const fl = Math.max(u >= STRIKE1 && u < STRIKE1 + 2 * FR ? 0.55 : 0, u >= STRIKE2 && u < STRIKE2 + 2 * FR ? 0.55 : 0);
  const hold = 1 + 0.03 * clamp01((u - STRIKE2 - 4 * FR) / (cut - STRIKE2 - 4 * FR));
  return (
    <AbsoluteFill style={{ background: BG, opacity: on1 ? 1 : clamp01(u / 0.12) }}>
      <AbsoluteFill style={{ transform: `translate(${x1 + x2}px, ${y1 + y2}px) scale(${hold})` }}>
        <div style={{ position: "absolute", left: 540 - 420, top: 900 - 420, width: 840, height: 840, borderRadius: "50%", background: `radial-gradient(circle, ${SAFFRON} 0%, rgba(255,153,51,0) 68%)`,
          opacity: on1 ? 0.5 * (1 - clamp01((u - STRIKE1) / 0.45)) : 0, transform: `scale(${0.5 + quart((u - STRIKE1) / 0.45)})` }} />
        {on2 ? (
          <div style={{ position: "absolute", left: 540 - 320, top: 930 - 320, opacity: 0.24 * clamp01(ch * 1.6), transform: `rotate(${-90 * (1 - ch)}deg)` }}><Chakra size={640} /></div>
        ) : null}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: F.display, fontSize: 196, lineHeight: 1, color: INK, opacity: on1 ? 1 : 0, transform: `scale(${on1 ? slam(u, STRIKE1, 1.3) : 1.3})` }}>JAI HIND</div>
          <div style={{ fontFamily: F.display, fontSize: 214, lineHeight: 1, color: ORANGE, marginTop: 36, opacity: on2 ? 1 : 0, transform: `scale(${on2 ? slam(u, STRIKE2, 1.5) : 1.5})`,
            filter: `drop-shadow(0 5px 0 ${INK})` }}>JAI BHARAT</div>
          <div style={{ display: "flex", width: 800, height: 16, marginTop: 56, borderRadius: 8, overflow: "hidden", clipPath: `inset(0 ${(1 - bands) * 100}% 0 0)` }}>
            <div style={{ flex: 1, background: SAFFRON }} />
            <div style={{ flex: 1, background: "#FFFFFF", boxShadow: "inset 0 0 0 1px #D1D1D6" }} />
            <div style={{ flex: 1, background: GREEN_FLAG }} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: GOLD, opacity: fl }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ the composition
export const ShortVideo: React.FC<{ sid: ShortId }> = ({ sid }) => {
  const frame = useCurrentFrame();
  const t = frame / SHORT_FPS;
  const tl = T[sid];
  const w = tl.words;
  const bb = B[sid] as Record<string, number>;
  const festStart = w[bb.fest].s - 0.12;
  const gridStart = w[bb.grid].s - 0.1;
  const payStart = w[bb.payoff].s - 0.12;
  const pixAt = w[bb.pix].s - 0.05;
  const midStart = w[sid === "short1" ? bb.shop : bb.comm].s - 0.15;
  const ctaStart = w[bb.cta].s - 0.12;
  const shotAt = w[bb.shot].s - 0.1;
  const collapse = easeInOut(prog(t, shotAt, 0.45));

  if (t >= tl.stingAt + STRIKE1 - 1 / SHORT_FPS) return <StingV t={t} at={tl.stingAt} cut={tl.stingCut} />;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Stage t={t} />
      {t < festStart + 0.05 ? (
        <>
          <Fan sid={sid} t={t} collapse={collapse} />
          <HookHead sid={sid} t={t} />
          {t >= shotAt && t < shotAt + 0.1 ? <AbsoluteFill style={{ background: "#FFF", opacity: 0.7 * (1 - (t - shotAt) / 0.1) }} /> : null}
        </>
      ) : t < gridStart ? (
        <FestScene sid={sid} t={t} start={festStart} end={gridStart} />
      ) : t < payStart ? (
        <GridScene sid={sid} t={t} start={gridStart} end={payStart} />
      ) : t < midStart ? (
        <PhoneScene sid={sid} t={t} start={payStart} pixAt={pixAt} end={midStart} />
      ) : t < ctaStart ? (
        sid === "short1" ? <ShopScene t={t} start={midStart} end={ctaStart} /> : <CommScene t={t} start={midStart} end={ctaStart} />
      ) : (
        <CtaScene sid={sid} t={t} start={ctaStart} />
      )}
      <Brand />
      <Captions sid={sid} t={t} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ cover stills (thumbnail), Clean High-CTR standard adapted to 9:16
export const ShortCover: React.FC<{ sid: ShortId }> = ({ sid }) => {
  const months = MONTHS[sid];
  const cw = 380;
  return (
    <AbsoluteFill style={{ background: "#F7F7F8", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 62%, rgba(255,255,255,1) 40%, rgba(222,222,228,1) 100%)" }} />
      {/* fanned real sheets (product), lower half of the 4:5 safe area */}
      {months.map((m, i) => {
        const c = i - 2.5;
        return (
          <Card key={m} src={SRC[sid][m]} w={cw}
            style={{ left: 540 + c * 100 - cw / 2, top: 930 + Math.abs(c) * 18, transform: `rotate(${c * 6.5}deg)`, zIndex: 10 - Math.abs(Math.round(c * 2)),
              boxShadow: "0 3px 6px rgba(0,0,0,0.12), 0 24px 44px rgba(17,17,20,0.25)" }} />
        );
      })}
      {/* type, flat and stroke-free, one gold hook box */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ fontFamily: F.display, fontSize: 250, lineHeight: 0.9, color: INK, textShadow: "0 10px 24px rgba(17,17,20,0.18)" }}>2027</div>
        <div style={{ fontFamily: F.display, fontSize: 112, lineHeight: 1, color: INK, letterSpacing: 1, textShadow: "0 8px 18px rgba(17,17,20,0.14)" }}>
          {sid === "short1" ? "JAN – JUN PANDUGALU" : "JUL – DEC PANDUGALU"}
        </div>
        <div style={{ marginTop: 18, fontFamily: F.display, fontSize: sid === "short1" ? 96 : 66, lineHeight: 1, color: "#000000", background: "#FFE600", padding: "14px 34px 18px", borderRadius: 10,
          boxShadow: "0 12px 26px rgba(17,17,20,0.22)" }}>
          {sid === "short1" ? "PIXELLAB PLP FREE" : "SHOP · TEMPLE · CHURCH · MASJID"}
        </div>
      </div>
      <div style={{ position: "absolute", left: 64, top: 1500, display: "flex", alignItems: "center", gap: 14, zIndex: 40 }}>
        <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ width: 78, height: 78, borderRadius: 39, boxShadow: "0 3px 10px rgba(0,0,0,0.2)" }} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 38, color: INK, background: "rgba(255,255,255,0.92)", padding: "6px 16px", borderRadius: 12 }}>AiTechApp</span>
      </div>
      <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ position: "absolute", right: 70, top: 1508, width: 76, height: 76, borderRadius: 18, zIndex: 40, boxShadow: "0 3px 10px rgba(0,0,0,0.2)" }} />
    </AbsoluteFill>
  );
};
