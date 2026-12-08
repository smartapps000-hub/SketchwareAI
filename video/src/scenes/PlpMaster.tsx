// PixelLab calendar tutorial, Part 1: the full master. The edit decision list is src/data/plpTimeline.json (written by
// scripts/plp-build.py together with the audio plan), every scene is a pure function of its local time t. Picture rules
// (owner, 5 Dec 2026): #F5F5F7 canvas + 56 px grid behind media, flat black sparkle bullets, bezel-less gliding logos,
// ultra-thin phone, dashed curved arrows, no face-cam, phonetic captions in the measured reference style.
import { GateProbe } from "../engine/GateProbe";
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, getInputProps, staticFile, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { StudioCanvas, LivePointContext, type Focus } from "../engine/Canvas";
import { RefCaption } from "../engine/RefCaption";
import { C, F } from "../engine/tokens";
import { clamp01, easeInOutCubic, easeOutExpo, lerp, popIn, ramp, springHz } from "../engine/motion";
import { Cursor, DashedArrow, LogoGlide, ThinPhone, bezier, type CursorKey, type P } from "../engine/Glide";
import { Card, type MonthCard, type PushStep } from "./PlpHook";
import { PlpSampleScene } from "./PlpSample";
import { Sparkle } from "./PlpBoards";
import { AppPhone, MONTH_FILES, anchorOf, type AppSpec } from "./PlpApp";
import { CalZoom, CleanEmblem, IntroS, SavedPhoto, ZipFlow, livePoint, type CalRegion } from "./PlpExtras";
import { OutroS, OutroTextless } from "./PlpOutro";
import { Chitti } from "../engine/Chitti";
import timeline from "../data/plpTimeline.json";

type Page = { from: number; to: number; lines: Array<Array<{ w: string; at: number; em: boolean }>> };
type SceneT = { id: string; kind: string; start: number; dur: number; f0: number; frames: number; props: any; cap: string; pages: Page[] };
const TL = timeline as unknown as { fps: number; frames: number; total: number; scenes: SceneT[] };
export const MASTER_FPS = TL.fps;
export const MASTER_FRAMES = TL.frames;

const SHADOW = "0 2px 4px rgba(17,17,20,0.14), 0 20px 36px -10px rgba(17,17,20,0.26), 32px 52px 80px -20px rgba(17,17,20,0.16)";
const GREEN_LOGO = "assets/brands/Green_Pixellab_logo_hires.png";
const ORIG_LOGO = "assets/brands/pixellab_original_logo.png";
const PICS_LOGO = "assets/brands/PicsArt_logo.png";
const K4 = "assets/brands/4k_badge.png";

// ---------------------------------------------------------------------------------------------------------------------
// small parts
// ---------------------------------------------------------------------------------------------------------------------
const Bg: React.FC<{ t: number; focus: Focus[]; dim?: number }> = ({ t, focus, dim }) => (
  <StudioCanvas t={t} focus={focus} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} dim={dim} />
);

const Pop: React.FC<{ t: number; at: number; style?: React.CSSProperties; from?: number; children: React.ReactNode }> = ({ t, at, style, from = 0.6, children }) => {
  const dt = t - at;
  if (dt < -0.001) return null;
  const p = popIn(dt, { f: 2.3, zeta: 0.44 } as const, from);
  return (
    <div style={{ ...style, opacity: p.opacity, transform: `scale(${p.scale}) rotate(${p.rot * 0.3}deg)`, filter: `blur(${p.blur}px)`, transformOrigin: "50% 50%" }}>{children}</div>
  );
};

const Chip: React.FC<{ t: number; at: number; text: string; size?: number; x: number; y: number; solid?: boolean; fade?: number; icon?: "spark" | "check" | "lock" | "none" }> = ({ t, at, text, size = 1, x, y, solid, fade = 1, icon = "spark" }) => {
  const dt = t - at;
  if (dt < 0) return null;
  const e = 1 - Math.exp(-dt / 0.14);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 16 * size, height: 76 * size, padding: `0 ${34 * size}px 0 ${24 * size}px`, borderRadius: 999,
        background: solid ? C.ink : "#FFFFFF", border: solid ? "none" : "1px solid rgba(17,17,20,0.07)", boxShadow: "0 2px 4px rgba(17,17,20,0.12), 0 16px 28px -10px rgba(17,17,20,0.24)",
        opacity: e * fade, transform: `translateX(${(1 - e) * -26}px)`, filter: `blur(${(1 - e) * 8}px)`, width: "fit-content", whiteSpace: "nowrap",
      }}
    >
      {icon === "spark" ? <Sparkle size={34 * size} /> : null}
      {icon === "check" ? <div style={{ width: 34 * size, height: 34 * size, borderRadius: "50%", background: C.green, display: "grid", placeItems: "center", color: "#fff", fontSize: 22 * size, fontWeight: 800, fontFamily: F.body }}>&#10003;</div> : null}
      {icon === "lock" ? <LockIcon size={30 * size} color={solid ? "#fff" : C.ink} /> : null}
      <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 40 * size, color: solid ? "#fff" : C.ink, letterSpacing: -0.5 }}>{text}</span>
    </div>
  );
};

const LockIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 11H18V21H6Z M8.5 11V8A3.5 3.5 0 0 1 15.5 8V11" />
  </svg>
);

const Pill: React.FC<{ text: string; solid?: boolean; dashed?: boolean; size?: number }> = ({ text, solid, dashed, size = 1 }) => (
  <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30 * size, letterSpacing: 1.5, padding: `${14 * size}px ${30 * size}px`, borderRadius: 999, whiteSpace: "nowrap",
    background: solid ? C.ink : "#fff", color: solid ? "#fff" : C.ink, border: solid ? "none" : `2px ${dashed ? "dashed" : "solid"} rgba(17,17,20,0.7)`, boxShadow: solid ? "0 10px 24px -8px rgba(17,17,20,0.45)" : "none" }}>{text}</div>
);

// a key word: heavy italic on a gold highlighter swipe that draws across it (owner 6 Dec 2026: stronger bold + italic + highlight contrast)
const Key: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const e = easeOutExpo(clamp01((t - at) / 0.35));
  return (
    <span style={{ position: "relative", display: "inline-block", fontStyle: "italic", fontWeight: 900, padding: "0 0.14em" }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: "10%", bottom: 0, borderRadius: 10, background: `linear-gradient(100deg, ${C.accentGold}, #FFE08A)`, transformOrigin: "0% 50%", transform: `scaleX(${e}) skewX(-8deg)`, opacity: 0.92 }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

const Caps: React.FC<{ pages: Page[]; t: number; mode: string }> = ({ pages, t, mode }) => {
  if (mode === "none") return null;
  const pg = pages.find((p) => t >= p.from && t < p.to);
  if (!pg) return null;
  const inF = clamp01((t - pg.from) / 0.1);
  const outF = clamp01((pg.to - t) / 0.1);
  const o = Math.min(inF, outF);
  const right = mode === "right";
  const size = right ? 76 : 64;
  return (
    <div style={right ? { position: "absolute", left: 1040, top: 250, width: 800, opacity: o } : { position: "absolute", left: 0, right: 0, top: 812, display: "flex", justifyContent: "center", opacity: o }}>
      <RefCaption lines={pg.lines.map((words) => ({ words }))} t={t} size={size} gap={14} lineH={1.3} align={right ? "left" : "center"} />
    </div>
  );
};

const arrowCtl = (a: P, b: P, bend: number): { c1: P; c2: P } => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return { c1: [a[0] + dx * 0.3 - dy * bend, a[1] + dy * 0.3 + dx * bend], c2: [a[0] + dx * 0.72 - dy * bend * 0.6, a[1] + dy * 0.72 + dx * bend * 0.6] };
};
const Arrow2: React.FC<{ t: number; at: number; from: P; to: P; bend?: number; hideAt?: number; dur?: number; shorten?: number; color?: string }> = ({ t, at, from, to, bend = 0.22, hideAt, dur = 0.75, shorten = 0, color }) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const d = Math.hypot(dx, dy) || 1;
  const tip: P = [to[0] - (dx / d) * shorten, to[1] - (dy / d) * shorten];
  const { c1, c2 } = arrowCtl(from, tip, bend);
  return <DashedArrow t={t} at={at} dur={dur} a={from} c1={c1} c2={c2} b={tip} hideAt={hideAt} color={color} />;
};

const Ring: React.FC<{ t: number; at: number; x: number; y: number; r?: number }> = ({ t, at, x, y, r = 60 }) => {
  const dt = t - at;
  if (dt < 0 || dt > 0.9) return null;
  const e = easeOutExpo(dt / 0.9);
  return <div style={{ position: "absolute", left: x - r * (0.6 + e), top: y - r * (0.6 + e), width: 2 * r * (0.6 + e), height: 2 * r * (0.6 + e), borderRadius: "50%", border: `5px solid ${C.accent}`, opacity: 0.7 * (1 - e) }} />;
};

// ---------------------------------------------------------------------------------------------------------------------
// AI-voice scenes
// ---------------------------------------------------------------------------------------------------------------------
const Welcome: React.FC<{ t: number; p: any }> = ({ t, p }) => (
  <>
    <Bg t={t} focus={[{ x: 560, y: 520, r: 560, strength: 1 }]} />
    <LogoGlide t={t} at={p.emblemAt} w={400} h={400} path={{ from: [-240, 760], c1: [60, 260], c2: [300, 120], to: [560, 520] }} depth={1.2}>
      <CleanEmblem size={400} />
    </LogoGlide>
  </>
);

const AudienceS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const title = clamp01((t - p.titleAt) / 0.3);
  return (
    <>
      <Bg t={t} focus={[{ x: 560, y: 480, r: 600, strength: 1 }]} />
      {p.chips.map((c: any, i: number) => (
        <Chip key={i} t={t} at={c.at} text={c.text} x={170 + i * 36} y={170 + i * 124} size={1.18} fade={1 - 0.8 * title} />
      ))}
      <Pop t={t} at={p.titleAt} from={0.8} style={{ position: "absolute", left: 140, top: 400, width: 820 }}>
        <div style={{ background: "#fff", borderRadius: 36, padding: "44px 52px", boxShadow: SHADOW, border: "1px solid rgba(17,17,20,0.06)" }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: C.accent }}>TELUGU CALENDAR</div>
          <div style={{ fontFamily: F.heroWide, fontSize: 168, lineHeight: 1, color: C.ink, letterSpacing: -4, marginTop: 6 }}>2027</div>
          <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 56, color: C.ink, letterSpacing: -1.5, borderBottom: `8px solid ${C.accentGold}`, display: "inline-block", marginTop: 8 }}>Final Master Edition</div>
        </div>
      </Pop>
    </>
  );
};

const TwelveS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const W = 190;
  const H = Math.round((W * 4) / 3);
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 420, r: 900, strength: 1 }]} />
      {MONTH_FILES.map((f, i) => {
        const at = p.at0 + i * p.step;
        const col = i % 6;
        const row = Math.floor(i / 6);
        const x = 140 + col * (W + 30);
        const y = 70 + row * (H + 30);
        const dt = t - at;
        if (dt < 0) return null;
        const s = springHz(dt, 2.3, 0.5);
        return (
          <div key={f} style={{ position: "absolute", left: x, top: y + (1 - s) * 50, width: W, height: H, borderRadius: 14, overflow: "hidden", boxShadow: SHADOW, opacity: clamp01(dt / 0.15), transform: `scale(${lerp(0.82, 1, s)})` }}>
            <Img src={staticFile(f)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
      <Pop t={t} at={p.badgeAt} from={0.5} style={{ position: "absolute", left: 1580, top: 250 }}>
        <div style={{ background: C.ink, color: "#fff", borderRadius: 999, padding: "10px 44px", fontFamily: F.heroWide, fontSize: 120, letterSpacing: -2, boxShadow: SHADOW }}>12</div>
      </Pop>
      <Pop t={t} at={p.badge2At} from={0.7} style={{ position: "absolute", left: 1530, top: 430 }}>
        <div style={{ background: "#fff", border: "2px solid rgba(17,17,20,0.85)", color: C.ink, borderRadius: 999, padding: "10px 34px", fontFamily: F.uiTech, fontWeight: 700, fontSize: 34, letterSpacing: 3 }}>PREMIUM DESIGNS</div>
      </Pop>
    </>
  );
};

const PUSH: PushStep = { dx: 40, dy: 11, sc: 0.028, rot: 0.9 };
const PartsS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const months: MonthCard[] = [0, 1, 2, 3, 4, 5].map((i) => ({ file: MONTH_FILES[i].replace("assets/calendars/", ""), at: p.cards[0] + i * 0.28, from: i % 2 === 0 ? { x: -120, y: -820 } : { x: -480, y: 380 } }));
  const sel = t >= p.p1;
  return (
    <>
      <Bg t={t} focus={[{ x: 560, y: 520, r: 600, strength: 1 }]} />
      {months.map((_, i) => (
        <Card key={i} t={t} i={i} months={months} push={PUSH} cx={560} />
      ))}
      <Pop t={t} at={p.p2} style={{ position: "absolute", left: 1040, top: 800 }}>
        <Pill text="PART 2 · JUL – DEC" dashed />
      </Pop>
      <Pop t={t} at={Math.min(p.p2, p.p1)} style={{ position: "absolute", left: 1040, top: 730 }}>
        <Pill text="PART 1 · JAN – JUN" solid={sel} />
      </Pop>
    </>
  );
};

const ArtS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const W = 700;
  const H = 241;
  const items = [
    { m: 0, x: 130, y: 50 },
    { m: 2, x: 290, y: 280 },
    { m: 5, x: 450, y: 510 },
  ];
  const goldPulse = clamp01((t - p.gold) / 0.3) * (0.6 + 0.4 * Math.sin((t - p.gold) * 6));
  return (
    <>
      <Bg t={t} focus={[{ x: 760, y: 470, r: 760, strength: 1 }]} />
      {items.map((it, i) => {
        const dt = t - p.cards[i];
        if (dt < 0) return null;
        const s = springHz(dt, 1.73, 1.0);
        const pw = W / 0.88;
        const ph = (pw * 4) / 3;
        return (
          <div key={i} style={{ position: "absolute", left: it.x - (1 - s) * 520, top: it.y, width: W, height: H, borderRadius: 14, overflow: "hidden", boxShadow: `${SHADOW}${i === 0 ? `, 0 0 0 ${6 * goldPulse}px ${C.accentGold}` : ""}`, opacity: clamp01(dt / 0.15) }}>
            <Img src={staticFile(MONTH_FILES[it.m])} style={{ position: "absolute", width: pw, height: ph, left: -0.06 * pw, top: -0.07 * ph }} />
          </div>
        );
      })}
      <Pop t={t} at={p.gold} style={{ position: "absolute", left: 1290, top: 220 }}>
        <Pill text="ROYAL DOUBLE GOLD BORDER" />
      </Pop>
      <Arrow2 t={t} at={p.gold} from={[1280, 262]} to={[848, 110]} bend={-0.25} shorten={10} hideAt={p.colour + 0.2} />
      <Pop t={t} at={p.colour} style={{ position: "absolute", left: 1290, top: 650 }}>
        <Pill text="COLOUR COMBINATIONS" solid />
      </Pop>
      <Arrow2 t={t} at={p.colour} from={[1280, 692]} to={[1168, 640]} bend={0.3} shorten={10} />
    </>
  );
};

const PanchS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const pageA = 2533;
  const pageAh = (pageA * 4) / 3;
  const pageB = 1538;
  const pageBh = (pageB * 4) / 3;
  const A = { x: 360, y: 130, w: 760, h: 520 };
  const B = { x: 1190, y: 130, w: 400, h: 520 };
  const cardIn = springHz(t - 0.05, 1.73, 1.0);
  const targets: Record<string, P> = { fest: [B.x + 60, B.y + 120], tithi: [A.x + 80, A.y + 101], nak: [A.x + 80, A.y + 140], rahu: [A.x + 80, A.y + 174] };
  const pills: Record<string, P> = { fest: [B.x + 20, B.y - 70], tithi: [60, 170], nak: [60, 300], rahu: [60, 430] };
  return (
    <>
      <Bg t={t} focus={[{ x: 880, y: 400, r: 800, strength: 1 }]} />
      <div style={{ position: "absolute", left: A.x, top: A.y + (1 - cardIn) * 40, width: A.w, height: A.h, borderRadius: 18, overflow: "hidden", boxShadow: SHADOW, background: "#fff", opacity: clamp01(cardIn * 2) }}>
        <Img src={staticFile(MONTH_FILES[0])} style={{ position: "absolute", width: pageA, height: pageAh, left: -0.2 * pageA, top: -0.375 * pageAh + 34 }} />
      </div>
      <div style={{ position: "absolute", left: B.x, top: B.y + (1 - cardIn) * 60, width: B.w, height: B.h, borderRadius: 18, overflow: "hidden", boxShadow: SHADOW, background: "#fff", opacity: clamp01(cardIn * 2) }}>
        <Img src={staticFile(MONTH_FILES[0])} style={{ position: "absolute", width: pageB, height: pageBh, left: -0.72 * pageB, top: -0.375 * pageBh }} />
      </div>
      {p.labels.map((l: any, i: number) => {
        const pp = pills[l.k];
        return (
          <React.Fragment key={i}>
            <Pop t={t} at={l.at + 0.45} style={{ position: "absolute", left: pp[0], top: pp[1] }}>
              <Pill text={l.text.toUpperCase()} solid={l.k === "fest"} />
            </Pop>
            <Arrow2 t={t} at={l.at} from={l.k === "fest" ? [pp[0] + 110, pp[1] + 70] : [pp[0] + 250, pp[1] + 28]}   /* the festivals arrow leaves from under its pill: starting inside the pill crossed the word (gate COVER) */ to={targets[l.k]} bend={l.k === "fest" ? -0.2 : 0.22} shorten={8} dur={0.55} />
          </React.Fragment>
        );
      })}
    </>
  );
};

const EditionsS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const lead = t < p.greenAt + 0.3 ? 1 - clamp01((t - (p.greenAt - 0.12)) / 0.3) : 0;
  const x = clamp01((t - p.kaduAt) / 0.35);
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 430, r: 640, strength: 1 }]} />
      {t >= p.mostAt && t < p.imgAt + 0.1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - clamp01((t - (p.imgAt - 0.3)) / 0.3) }}>
          <Pop t={t} at={p.mostAt} style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
            <Sparkle size={92} />
            <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 132, letterSpacing: -3, color: C.ink, whiteSpace: "nowrap" }}>Most important</span>
          </Pop>
          <div style={{ position: "absolute", left: 960 - 330, top: 540, width: 660 * clamp01((t - p.mostAt - 0.25) / 0.5), height: 8, borderRadius: 4, background: C.accentGold }} />
        </div>
      ) : null}
      {lead > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: lead }}>
          <Pop t={t} at={p.imgAt} style={{ position: "absolute", left: 960 - 165, top: 170, width: 330, height: 440, borderRadius: 16, overflow: "hidden", boxShadow: SHADOW, background: "#fff" }}>
            <Img src={staticFile(MONTH_FILES[0])} style={{ position: "absolute", width: 330 / 0.88, height: (330 / 0.88) * (4 / 3), left: -0.06 * (330 / 0.88), top: -0.02 * (330 / 0.88) * (4 / 3) }} />
          </Pop>
          <svg width={420} height={420} viewBox="-210 -210 420 420" style={{ position: "absolute", left: 960 - 210, top: 390 - 210, opacity: x > 0 ? 1 : 0 }}>
            <circle r={150} fill="rgba(245,245,247,0.55)" stroke={C.ink} strokeWidth={16} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, x * 1.6)} transform="rotate(-90)" />
            <path d="M-106 -106 L106 106" stroke={C.ink} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01((x - 0.35) / 0.65)} />
          </svg>
          <Pop t={t} at={p.imgAt + 0.2} style={{ position: "absolute", left: 960 - 130, top: 650 }}>
            <div style={{ width: 260, display: "flex", justifyContent: "center" }}><Pill text="IMAGES ONLY" solid={x > 0.3} /></div>
          </Pop>
        </div>
      ) : null}
      <LogoGlide t={t} at={p.greenAt} w={250} src={GREEN_LOGO} seed={1} depth={1.1}
        path={{ from: [-200, 220], c1: [80, 80], c2: [420, 160], to: [650, 420] }} exitAt={p.exitAt} exit={{ c1: [500, 300], c2: [300, 120], to: [-220, 60] }} />
      <LogoGlide t={t} at={p.origAt} w={236} h={250} src={ORIG_LOGO} seed={2} depth={0.9}
        path={{ from: [2140, 260], c1: [1840, 100], c2: [1500, 200], to: [1270, 420] }} exitAt={p.exitAt} exit={{ c1: [1500, 300], c2: [1700, 120], to: [2140, 60] }} />
      <Pop t={t} at={p.plpAt} style={{ position: "absolute", left: 960 - 110, top: 360 }}>
        <div style={{ width: 220, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 70, color: C.ink }}>.plp</div>
      </Pop>
      <Chip t={t} at={p.greenAt + 0.5} text="Green PixelLab" x={500} y={600} size={0.7} />
      <Chip t={t} at={p.origAt + 0.5} text="Original PixelLab" x={1060} y={600} size={0.7} />
      <Chip t={t} at={p.edAt} text="Editable" x={820} y={720} size={0.8} solid icon="none" />
    </>
  );
};

const LAYER_ORDER = ["base", "art", "header", "grid", "panel", "shop", "footer"];
const LAYER_LABEL: Record<string, [string, string]> = {
  art: ["Artwork", "4K 2784 x 880 px, replace it"], header: ["Month banner", "6 images, 6 texts"], grid: ["Dates and panchangam", "70 images, 156 texts"],
  panel: ["Festival names", "6 images, 51 texts"], shop: ["Shop name", "text, 40 pt, edit it"], footer: ["Customer logo", "badge slot 369 x 51 px"],
};
const LayersS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const pw = 500, ph = Math.round((pw * 4) / 3), gap = 72;
  const chipY = [0, 0.14, 0.33, 0.58, 0.58, 0.92, 0.985];
  const at: Record<string, number> = {};
  p.rows.forEach((r: any) => { at[r.id === "logo" ? "footer" : r.id] = r.at; });
  const order = p.rows.map((r: any) => (r.id === "logo" ? "footer" : r.id));
  return (
    <>
      <Bg t={t} focus={[{ x: 520, y: 620, r: 600, strength: 1 }]} />
      <div style={{ position: "absolute", left: 240, top: 290, width: pw, height: ph, perspective: 2600 }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(48deg) rotateZ(-20deg) translateZ(${-gap * 2}px)` }}>
          {LAYER_ORDER.map((id, i) => {
            const a = i === 0 ? p.t0 : at[id];
            const dt = t - a;
            if (dt < 0) return null;
            const s = springHz(dt, 1.4, 0.8);
            return (
              <div key={id} style={{ position: "absolute", inset: 0, width: pw, height: ph, transform: `translateZ(${i * gap * s + (1 - s) * 260}px)`, opacity: clamp01(dt / 0.2),
                filter: i === 0 ? "drop-shadow(34px 34px 28px rgba(17,17,20,0.30))" : "drop-shadow(8px 10px 9px rgba(17,17,20,0.22))" }}>
                <Img src={staticFile(`assets/tutorial/Jan_${id}.png`)} style={{ position: "absolute", inset: 0, width: pw, height: ph }} />
                {i > 0 ? <div style={{ position: "absolute", right: -30, top: Math.round(chipY[i] * ph) - 24 }}><Sparkle size={48} halo /></div> : null}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 1010, top: 130, width: 800 }}>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.accent, marginBottom: 20 }}>LAYER BY LAYER · JANUARY 2027</div>
        {order.map((id: string) => {
          const dt = t - at[id];
          if (dt < 0) return <div key={id} style={{ height: 104 }} />;
          const e = 1 - Math.exp(-dt / 0.14);
          return (
            <div key={id} style={{ display: "flex", alignItems: "center", gap: 26, height: 104, opacity: e, transform: `translateX(${(1 - e) * -26}px)` }}>
              <div style={{ width: 52, display: "grid", placeItems: "center" }}><Sparkle size={42} /></div>
              <div>
                <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.ink, letterSpacing: -1 }}>{LAYER_LABEL[id][0]}</div>
                <div style={{ fontFamily: F.body, fontWeight: 400, fontSize: 28, color: "#6B6B70" }}>{LAYER_LABEL[id][1]}</div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

const Mono: React.FC<{ text: string; t: number; at: number; size: number; color?: string; cps?: number }> = ({ text, t, at, size, color = C.ink, cps = 16 }) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((t - at) * cps)));
  return (
    <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: size, color, letterSpacing: -2, whiteSpace: "pre" }}>
      {text.slice(0, n)}
      <span style={{ opacity: n < text.length ? 1 : 0, color: C.accent }}>|</span>
    </span>
  );
};

const PwS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const a = p.part === "1A";
  const word = a ? "AiTechApp" : "2027";
  const land = springHz(t - p.at, 1.4, 0.6);
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 380, r: 760, strength: 1 }]} />
      <div style={{ position: "absolute", left: 260, top: 130 + (1 - land) * 90, width: 1400, height: 440, borderRadius: 44, background: "#fff", boxShadow: SHADOW, border: "1px solid rgba(17,17,20,0.06)", padding: "40px 60px", boxSizing: "border-box", opacity: clamp01((t - p.at) / 0.15) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.accent, whiteSpace: "nowrap" }}>PASSWORD · {a ? "FIRST" : "SECOND"} HALF</div>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: "#6B6B70", whiteSpace: "nowrap" }}>AiTechApp_2027_Calendars_Jan-Jun_PLP.zip</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 36, marginTop: 52 }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 100, color: C.accentGold, border: `6px solid ${C.accentGold}`, borderRadius: 26, padding: "0 30px", lineHeight: 1.18 }}>{p.part}</div>
          {!a ? <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 96, color: "#C9C9CE", letterSpacing: -2 }}>AiTechApp</span> : null}
          <div style={{ borderBottom: `8px solid ${C.accentGold}`, lineHeight: 1.1 }}>
            <Mono text={word} t={t} at={p.typeAt} size={a ? 150 : 170} />
          </div>
        </div>
        <div style={{ position: "relative", height: 52, marginTop: 40 }}>
          <Chip t={t} at={p.at + 0.2} text="Note it down" x={0} y={0} size={0.62} icon="check" />
        </div>
      </div>
      <Ring t={t} at={p.typeAt + 0.2} x={960} y={350} r={120} />
    </>
  );
};

// Part 2 password cards 2A / 2B (owner, 7 Dec 2026: a brand-new password, never in a tracked file or in git history). The halves are NOT in
// this repository: they arrive at render time from an untracked file made by `scripts/pw-tool.py gen --dir <folder outside the repo>`
// (`remotion render ... --props=<folder>/props.json`, read here as getInputProps().pw). Without it the card shows bullets and a red
// PLACEHOLDER chip, so a still, a gate run or a sample render can neither leak nor invent a password.
const PW2_ZIP = "2027-Telugu-Calendar-Part2-Jul-Dec.zip"; // owner, 8 Dec 2026: clean direct-download name (hosting/part2-direct-download); build the ZIP with --zip-name <this>
export const PwP2: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const a = p.part === "2A";
  const ip = getInputProps() as { pw?: { first?: string; second?: string } };
  const first = ip.pw?.first ?? "";
  const mine = (a ? first : ip.pw?.second ?? "") || "\u2022".repeat(6);
  const loaded = !!(a ? first : ip.pw?.second);
  const land = springHz(t - p.at, 1.4, 0.6);
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 380, r: 760, strength: 1 }]} />
      <div style={{ position: "absolute", left: 260, top: 130 + (1 - land) * 90, width: 1400, height: 440, borderRadius: 44, background: "#fff", boxShadow: SHADOW, border: "1px solid rgba(17,17,20,0.06)", padding: "40px 60px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.accent, whiteSpace: "nowrap" }}>PASSWORD · {a ? "FIRST" : "SECOND"} HALF</div>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: "#6B6B70", whiteSpace: "nowrap" }}>{PW2_ZIP}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 36, marginTop: 52 }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 100, color: C.accentGold, border: `6px solid ${C.accentGold}`, borderRadius: 26, padding: "0 30px", lineHeight: 1.18 }}>{p.part}</div>
          {!a ? <span style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 96, color: "#C9C9CE", letterSpacing: -2 }}>{first || "\u2022".repeat(6)}</span> : null}
          <div style={{ borderBottom: `8px solid ${C.accentGold}`, lineHeight: 1.1 }}>
            <Mono text={mine} t={t} at={p.typeAt} size={150} />
          </div>
        </div>
        <div style={{ position: "relative", height: 52, marginTop: 40 }}>
          <Chip t={t} at={p.at + 0.2} text="Note it down" x={0} y={0} size={0.62} icon="check" />
          {!loaded ? <span style={{ position: "absolute", left: 420, top: 4, fontFamily: F.uiTech, fontWeight: 700, fontSize: 26, color: "#fff", background: "#D92D20", borderRadius: 12, padding: "4px 16px" }}>PLACEHOLDER: no password loaded</span> : null}
        </div>
      </div>
      <Ring t={t} at={p.typeAt + 0.2} x={960} y={350} r={120} />
    </>
  );
};

const CrownsS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const x = 560, y = 540, H = 820, W = (H * 3) / 4;
  const e = springHz(t - p.cardAt, 1.4, 0.7);
  const crown: P = [x - W / 2 + 0.52 * W, y - H / 2 + 0.105 * H];
  return (
    <>
      <Bg t={t} focus={[{ x, y, r: 640, strength: 1 }]} />
      <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2 + (1 - e) * 80, width: W, height: H, borderRadius: 16, overflow: "hidden", boxShadow: SHADOW, opacity: clamp01((t - p.cardAt) / 0.2) }}>
        <Img src={staticFile(MONTH_FILES[0])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <Pop t={t} at={p.labelAt} style={{ position: "absolute", left: 1040, top: 610 }}>
        <Chip t={9999} at={0} text="Crowns never cut at the border" x={0} y={0} size={0.78} />
      </Pop>
      <Arrow2 t={t} at={p.arrowAt} from={[1030, 650]} to={crown} bend={0.3} shorten={26} dur={0.9} />
      <Ring t={t} at={p.arrowAt + 0.95} x={crown[0]} y={crown[1]} r={46} />
    </>
  );
};

const PinS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const x = 560, y = 540, H = 820, W = (H * 3) / 4;
  const top: P = [x, y - H / 2 + 20];
  const band = clamp01((t - p.arrowAt - 0.4) / 0.4);
  return (
    <>
      <Bg t={t} focus={[{ x, y, r: 640, strength: 1 }]} />
      <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, borderRadius: 16, overflow: "hidden", boxShadow: SHADOW }}>
        <Img src={staticFile(MONTH_FILES[0])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 48, background: `rgba(255,121,0,${0.22 * band})`, borderBottom: `4px dashed rgba(255,121,0,${band})` }} />
      </div>
      <Pop t={t} at={p.labelAt} style={{ position: "absolute", left: 1040, top: 600 }}>
        <Chip t={9999} at={0} text="1.5 inch white space to pin" x={0} y={0} size={0.78} />
      </Pop>
      <Arrow2 t={t} at={p.arrowAt} from={[1030, 640]} to={[top[0] + 150, top[1]]} bend={-0.28} shorten={20} dur={0.9} />
    </>
  );
};

// the ready-made 4K sheets of the pack slide out from behind the 4K badge and fan across (outer sheets first in z-order, the middle ones on top)
const SheetFan: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <>
    {[0, 5, 1, 4, 2, 3].map((i) => {
      const k = i - 2.5;
      const dt = t - (at + Math.abs(k) * 0.06);
      if (dt < 0) return null;
      const sp = springHz(dt, 1.5, 0.72);
      const x = 960 + k * 156 * sp;
      const y = 330 + Math.abs(k) * 20 * sp + Math.sin(t * 0.8 + i * 1.3) * 5 * sp;
      const rot = k * 7.5 * sp + Math.sin(t * 0.55 + i) * 1.1 * sp;
      return (
        <div key={i} style={{ position: "absolute", left: x - 100, top: y - 134, width: 200, height: 267, borderRadius: 8, overflow: "hidden", opacity: clamp01(dt / 0.12), transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * sp})`, transformOrigin: "50% 100%",
          boxShadow: "0 3px 4px rgba(17,17,20,0.30), 0 16px 20px -4px rgba(17,17,20,0.34), 22px 42px 50px -14px rgba(17,17,20,0.30)", border: "1px solid rgba(17,17,20,0.08)" }}>
          <Img src={staticFile(MONTH_FILES[i])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      );
    })}
  </>
);

const FourKS: React.FC<{ t: number; p: any }> = ({ t, p }) => (
  <>
    <Bg t={t} focus={[{ x: 960, y: 380, r: 820, strength: 1 }]} />
    {p.stackAt !== undefined ? <SheetFan t={t} at={p.stackAt} /> : null}
    <LogoGlide t={t} at={p.plpAt} w={230} h={243} src={ORIG_LOGO} seed={3} ground path={{ from: [-200, 600], c1: [60, 160], c2: [260, 200], to: [380, 360] }} />
    <Pop t={t} at={p.plpAt + 0.45} style={{ position: "absolute", left: 250, top: 520 }}>
      <Pill text=".PLP · FOR EDITING" size={0.85} />
    </Pop>
    <Pop t={t} at={p.fourAt} from={0.5} style={{ position: "absolute", left: 960 - 150, top: 220 }}>
      <Img src={staticFile(K4)} style={{ width: 300, height: 300, objectFit: "contain", filter: "drop-shadow(18px 28px 30px rgba(17,17,20,0.30))" }} />
    </Pop>
    <Pop t={t} at={p.fourAt + 0.3} style={{ position: "absolute", left: 810, top: 540 }}>
      <Pill text="4K PNG · FOR PRINTING" solid size={0.85} />
    </Pop>
    <Ring t={t} at={p.k4} x={960} y={370} r={150} />
    <Arrow2 t={t} at={p.plpAt + 0.6} from={[520, 330]} to={[790, 360]} bend={-0.3} shorten={0} dur={0.6} hideAt={p.fourAt + 1.2} />
    <LogoGlide t={t} at={p.picsAt} w={230} src={PICS_LOGO} seed={4} ground path={{ from: [2140, 640], c1: [1860, 160], c2: [1700, 200], to: [1520, 360] }} />
    <Pop t={t} at={p.picsAt + 0.45} style={{ position: "absolute", left: 1400, top: 520 }}>
      <Pill text="OPENS IN PICSART TOO" size={0.8} />
    </Pop>
  </>
);

const Pw1B = PwS;

const SlotsS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const W = 380, G = 36, X0 = 146, Y = 300, H = 300;
  const slots = [
    { k: "1A", text: "AiTechApp", at: p.s1, on: true },
    { k: "1B", text: "2027", at: p.s2, on: true },
    { k: "2A", text: "", at: p.t4, on: false },
    { k: "2B", text: "", at: p.t4 + 0.12, on: false },
  ];
  const pulse = clamp01((t - p.lock) / 0.4) * (0.5 + 0.5 * Math.sin((t - p.lock) * 6));
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 450, r: 900, strength: 1 }]} />
      {slots.map((s, i) => {
        const dt = t - s.at;
        if (dt < 0) return null;
        const sp = springHz(dt, 2.0, 0.5);
        return (
          <div key={s.k} style={{ position: "absolute", left: X0 + i * (W + G), top: Y + (1 - sp) * 50, width: W, height: H, borderRadius: 36, background: s.on ? "#fff" : "rgba(255,255,255,0.55)", opacity: clamp01(dt / 0.18),
            boxShadow: s.on ? SHADOW : `0 0 0 ${3 + 5 * pulse}px rgba(17,17,20,${0.18 + 0.4 * pulse})`, border: s.on ? "1px solid rgba(17,17,20,0.06)" : "3px dashed rgba(17,17,20,0.35)" }}>
            <div style={{ position: "absolute", left: 28, top: 22, fontFamily: F.uiTech, fontWeight: 700, fontSize: 40, color: s.on ? C.accent : "#8E8E93", letterSpacing: 2 }}>{s.k}</div>
            {s.on ? (
              <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: i === 0 ? 62 : 90, color: C.ink, letterSpacing: -2 }}>{s.text}</div>
            ) : (
              <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                <LockIcon size={84} color="#6B6B70" />
                <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "#6B6B70" }}>PART 2 VIDEO</div>
              </div>
            )}
          </div>
        );
      })}
      <Pop t={t} at={p.first2} style={{ position: "absolute", left: X0, top: 200 }}>
        <Pill text="THIS VIDEO" solid size={0.8} />
      </Pop>
      <Pop t={t} at={p.lock} style={{ position: "absolute", left: X0 + 2 * (W + G), top: 200 }}>
        <Pill text="PART 2 VIDEO" dashed size={0.8} />
      </Pop>
      <Pop t={t} at={p.t4} style={{ position: "absolute", left: 1090, top: 660 }}>
        <Chip t={9999} at={0} text="4 password parts in all" x={0} y={0} size={0.7} icon="lock" />
      </Pop>
    </>
  );
};

const DownloadS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const bIn = springHz(t - p.siteAt, 1.7, 1.0);
  const dIn = springHz(t - p.browserAt, 1.7, 1.0);
  const keys: CursorKey[] = [{ t: p.tapAt - 0.9, x: 560, y: 330 }, { t: p.tapAt, x: 230, y: 214, tap: true }];
  const typed = "aitechapp.in";
  const n = Math.max(0, Math.min(typed.length, Math.floor((t - p.typeAt) * 14)));
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 380, r: 860, strength: 1 }]} />
      <div style={{ position: "absolute", left: 150, top: 150 + (1 - dIn) * 60, width: 700, height: 420, borderRadius: 30, background: "#fff", boxShadow: SHADOW, padding: "34px 40px", boxSizing: "border-box", opacity: clamp01((t - p.browserAt) / 0.15) }}>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.accent }}>VIDEO DESCRIPTION</div>
        <div style={{ marginTop: 26, height: 14, width: 520, borderRadius: 7, background: "#E5E5EA" }} />
        <div style={{ marginTop: 16, height: 14, width: 430, borderRadius: 7, background: "#E5E5EA" }} />
        <div style={{ marginTop: 36, display: "flex", alignItems: "center", gap: 18, height: 84, padding: "0 28px", borderRadius: 18, background: p.descAt <= t ? "rgba(255,121,0,0.10)" : "#F5F5F7", border: `2px solid ${p.descAt <= t ? C.accent : "rgba(17,17,20,0.08)"}` }}>
          <svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round"><path d="M10 14A4 4 0 0 0 15.7 14.3L19 11A4 4 0 0 0 13.3 5.3L12 6.6 M14 10A4 4 0 0 0 8.3 9.7L5 13A4 4 0 0 0 10.7 18.7L12 17.4" /></svg>
          <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 36, color: C.ink, textDecoration: "underline" }}>Download link</span>
        </div>
        <Cursor keys={keys} t={t} scale={0.9} />
      </div>
      <Arrow2 t={t} at={p.arrowAt} from={[600, 585]} to={[1080, 585]} bend={0.35} dur={0.9} shorten={0} />
      <Pop t={t} at={p.arrowAt + 0.3} style={{ position: "absolute", left: 790, top: 650 }}>
        <Chip t={9999} at={0} text="or" x={0} y={0} size={0.6} icon="none" />
      </Pop>
      <div style={{ position: "absolute", left: 1000, top: 150 + (1 - bIn) * 60, width: 760, height: 420, borderRadius: 30, background: "#fff", boxShadow: SHADOW, overflow: "hidden", opacity: clamp01((t - p.siteAt) / 0.15) }}>
        <div style={{ height: 82, background: "#ECECEF", display: "flex", alignItems: "center", padding: "0 26px", gap: 14 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
          <div style={{ marginLeft: 18, flex: 1, height: 46, borderRadius: 23, background: "#fff", display: "flex", alignItems: "center", padding: "0 24px", fontFamily: F.body, fontWeight: 600, fontSize: 28, color: C.ink }}>
            {typed.slice(0, n)}
            <span style={{ color: C.accent, opacity: n < typed.length ? 1 : 0 }}>|</span>
          </div>
        </div>
        <div style={{ padding: "50px 56px" }}>
          <div style={{ fontFamily: F.heroWide, fontSize: 70, color: C.ink, letterSpacing: -2, lineHeight: 1 }}>2027 Telugu</div>
          <div style={{ fontFamily: F.heroWide, fontSize: 70, color: C.ink, letterSpacing: -2, lineHeight: 1.05 }}>Calendars</div>
          <div style={{ marginTop: 40, display: "inline-block", fontFamily: F.uiTech, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: "#fff", background: "#C64F14", borderRadius: 999, padding: "18px 44px" }}>DOWNLOAD PART 1</div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// the owner's hands-on voice: phone with his real PixelLab screenshots (home, layers, save flow); picker, menu, dialog, projects and ZArchiver screens are coded
// ---------------------------------------------------------------------------------------------------------------------
const PY = 548, PH = 900;
const gA = (name: string, px: number): P => {
  const [ax, ay] = anchorOf(name);
  const k = PH / 800;
  return [px - (PH * 0.45) / 2 + ax * k, PY - PH / 2 + ay * k];
};
const AppS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const flip = !!p.flip;
  const PX = flip ? 1380 : 540;
  const colX = flip ? 140 : 980;
  const zoom = p.zoom ? 1 + (p.zoom.to - 1) * ramp(t, p.zoom.at, 0.9, easeInOutCubic) : 1;
  const spec = p.app as AppSpec;
  const enter = p.cont ? 1 : springHz(t - 0.05, 1.3, 0.78);       // a continued scene keeps the phone exactly where the last one left it
  const ti = p.key ? String(p.title).indexOf(p.key) : -1;
  const titleEl = ti >= 0 ? <>{String(p.title).slice(0, ti)}<Key t={t} at={0.45}>{p.key}</Key>{String(p.title).slice(ti + p.key.length)}</> : p.title;
  const cal = p.cal as { image: string; regions: CalRegion[]; x?: number; y?: number; w?: number; accent?: string } | undefined;
  return (
    <>
      <Bg t={t} focus={[{ x: PX, y: PY, r: 640, strength: 1 }, { x: flip ? 560 : 1380, y: 620, r: cal ? 520 : 300, strength: cal ? 0.9 : 0.2 }]} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - enter) * 120}px) scale(${zoom})`, transformOrigin: `${PX}px ${PY - 120}px`, opacity: p.cont ? 1 : clamp01((t - 0.02) / 0.2) }}>
        <AppPhone t={t} x={PX} y={PY} h={PH} spec={spec} />
      </div>
      <div style={{ position: "absolute", left: colX, top: 118 }}>
        <Pop t={t} at={0.1} from={0.9} style={{}}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: flip ? C.goldDeep : C.accent }}>{p.step}</div>
          <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: p.title.length > 22 ? 56 : 68, color: C.ink, letterSpacing: -1.8, marginTop: 6, lineHeight: 1.05, width: flip ? 1000 : 800, whiteSpace: "nowrap" }}>{titleEl}</div>
        </Pop>
      </div>
      {(p.items ?? []).map((it: any, i: number) => (
        <Chip key={i} t={t} at={it.at} text={it.text} x={colX} y={330 + (it.slot ?? i) * 90} size={0.74} icon={it.icon ?? "spark"} fade={it.hideAt !== undefined ? 1 - clamp01((t - it.hideAt) / 0.3) : 1} />
      ))}
      {cal ? <CalZoom t={t} x={cal.x ?? (flip ? 170 : 1120)} y={cal.y ?? 338} w={cal.w ?? 520} image={cal.image} regions={cal.regions} accent={cal.accent} appearAt={0.2} /> : null}
      {(p.cards ?? []).map((c: any, i: number) => {
        const nextAt = (p.cards ?? [])[i + 1]?.at;                         // the next card replaces this one at once (its taller text showed under the new card)
        const endT = nextAt !== undefined ? Math.min(c.to + 0.6, nextAt) : c.to + 0.6;
        const vis = t >= c.at && t < endT;
        if (!vis) return null;
        const out = clamp01((endT - t) / (nextAt !== undefined ? 0.1 : 0.3));
        return (
          <Pop key={i} t={t} at={c.at} style={{ position: "absolute", left: colX, top: 560, opacity: out }}>
            <div style={{ width: 800, borderRadius: 30, background: "#fff", boxShadow: SHADOW, padding: "26px 40px", border: "1px solid rgba(17,17,20,0.06)" }}>
              <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 40, letterSpacing: 3, color: i === 0 ? C.ink : C.accent }}>{c.head}</div>
              <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 38, color: "#3A3A3F", marginTop: 8, lineHeight: 1.2 }}>{c.text}</div>
            </div>
          </Pop>
        );
      })}
      {p.saved ? <SavedPhoto t={t} at={p.saved.at} image={MONTH_FILES[5]} x={1420} y={320} w={420} /> : null}
      {p.badge ? (
        <Pop t={t} at={p.badge.at} from={0.5} style={{ position: "absolute", left: 1500, top: 690 }}>
          <Img src={staticFile(K4)} style={{ width: 250, height: 250, objectFit: "contain", filter: "drop-shadow(18px 28px 30px rgba(17,17,20,0.30))" }} />
        </Pop>
      ) : null}
      {p.logos ? (
        <>
          <LogoGlide t={t} at={p.logos.greenAt} w={96} src={GREEN_LOGO} seed={5} depth={0.7} path={{ from: [2060, 180], c1: [1900, 60], c2: [1800, 90], to: [1700, 190] }} exitAt={p.logos.exitAt} exit={{ c1: [1800, 300], c2: [1900, 120], to: [2060, 40] }} />
          <LogoGlide t={t} at={p.logos.origAt} w={90} h={96} src={ORIG_LOGO} seed={6} depth={0.6} path={{ from: [2060, 300], c1: [1960, 120], c2: [1900, 140], to: [1820, 190] }} exitAt={p.logos.exitAt} exit={{ c1: [1900, 300], c2: [2000, 120], to: [2100, 60] }} />
        </>
      ) : null}
      {p.zx ? <ZipFlow t={t} p={p.zx} /> : null}
      {(p.arrows ?? []).map((a: any, i: number) => (
        <Arrow2 key={i} t={t} at={a.at} from={a.from as P} to={gA(a.toA, PX)} bend={a.bend ?? 0.22} shorten={a.shorten ?? 34} hideAt={a.hideAt} />
      ))}
      {(p.tags ?? []).map((tg: any, i: number) => {
        const [tx, ty] = gA(tg.to, PX);
        return <Pop key={i} t={t} at={tg.at} from={0.7} style={{ position: "absolute", left: tx + (tg.dx ?? 0), top: ty + (tg.dy ?? 0) }}><Pill text={tg.text} solid={tg.solid} size={0.62} /></Pop>;
      })}
    </>
  );
};

// three layers of calendar sheets drift behind the callout cards at different speeds (parallax); the near layer arrives with "ela intlone tayaru"
const LayerCalendars: React.FC<{ t: number; at: number; at2: number }> = ({ t, at, at2 }) => {
  const layers = [
    { xs: [240, 720, 1200, 1680], w: 380, op: 0.34, blur: 3, sp: 0.3, amp: 30, at, y0: 575, ya: 40 },
    { xs: [330, 960, 1590], w: 300, op: 0.5, blur: 1.2, sp: 0.5, amp: 44, at: at + 0.3, y0: 610, ya: 56 },
    { xs: [90, 680, 1240, 1830], w: 230, op: 0.8, blur: 0, sp: 0.7, amp: 26, at: at2, y0: 640, ya: 40 },
  ];
  return (
    <>
      {layers.flatMap((L, li) => L.xs.map((bx, i) => {
        const dt = t - L.at - i * 0.12;
        if (dt < 0) return null;
        const e = easeOutExpo(clamp01(dt / 0.7));
        const h = Math.round((L.w * 4) / 3);
        const x = bx + Math.sin(t * L.sp + i * 1.9 + li) * L.amp - (1 - e) * 120;
        const y = L.y0 + Math.sin(t * 0.6 * L.sp + i * 2.3) * L.ya + (1 - e) * 60;
        const rot = (i % 2 ? 1 : -1) * (3.5 + li * 2.5) + Math.sin(t * 0.4 + i + li) * 2;
        return (
          <div key={`${li}-${i}`} style={{ position: "absolute", left: x - L.w / 2, top: y - h / 2, width: L.w, height: h, borderRadius: 6, overflow: "hidden", opacity: L.op * e, transform: `rotate(${rot}deg)`, filter: `blur(${L.blur}px)`,
            boxShadow: "0 3px 4px rgba(17,17,20,0.24), 0 14px 18px -4px rgba(17,17,20,0.28)" }}>
            <Img src={staticFile(MONTH_FILES[(i + li * 2) % 6])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      }))}
    </>
  );
};

const CommercialS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const call = p.call as undefined | { at: number; layer2: number; like: number; count0: number; count1: number; a4: number; home: number; again: number };
  const out1 = call ? 1 - clamp01((t - (call.at - 0.1)) / 0.3) : 1;       // the list of uses gives way to the 50-likes callout
  // a month card cycles up from the pill (print it -> publish it -> sell it) so the long list is never a dead stop
  const loop = (at: number, x: number, dur: number, file: string, rise: number) => {
    if (t < at || out1 <= 0.003) return null;
    const cyc = ((t - at) % dur) / dur;
    const e = easeInOutCubic(clamp01(cyc / 0.8));
    return (
      <div key={`${x}-${at}`} style={{ position: "absolute", left: x - 62, top: 690 - rise * e, width: 124, height: 165, borderRadius: 6, overflow: "hidden", boxShadow: SHADOW, opacity: clamp01(cyc / 0.08) * (1 - clamp01((cyc - 0.82) / 0.18)) * out1, transform: `rotate(${(1 - e) * -4}deg)` }}>
        <Img src={staticFile(file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  };
  const n = call ? Math.round(50 * easeInOutCubic(clamp01((t - call.count0) / 1.3))) : 0;
  const again = call && t > call.again ? 1 + 0.06 * Math.sin((t - call.again) * 12) * Math.exp(-(t - call.again) * 2) : 1;
  const node = (x: number, y: number, children: React.ReactNode, at: number) => (
    <Pop t={t} at={at} from={0.6} style={{ position: "absolute", left: x - 230 + Math.sin(t * 0.9 + x) * 5, top: y - 190 + Math.sin(t * 1.1 + x * 0.01) * 8, width: 460, height: 380 }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#fff", boxShadow: SHADOW, border: "1px solid rgba(17,17,20,0.06)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>{children}</div>
    </Pop>
  );
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 520, r: 900, strength: 1 }]} />
      {call ? <LayerCalendars t={t} at={call.at} at2={call.layer2} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center" }}>
        <Pop t={t} at={p.head} from={0.9} style={{}}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: C.accent }}>COMING NEXT</div>
          <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 88, color: C.ink, letterSpacing: -2 }}>Print it. Publish it. <Key t={t} at={p.sellAt ?? 1.5}>Sell it.</Key></div>
        </Pop>
      </div>
      {p.chips.map((c: any, i: number) => (
        <Chip key={i} t={t} at={c.at} text={c.text} x={i < 3 ? 190 : 1130} y={380 + (i % 3) * 130 + Math.sin(t * 1.15 + i * 1.3) * 7} size={0.95} solid={i === 1} icon={i === 1 ? "none" : "spark"} fade={out1} />
      ))}
      {loop(p.head + 0.5, 900, 3.2, MONTH_FILES[0], 300)}
      {loop(p.head + 1.4, 960, 3.2, MONTH_FILES[3], 360)}
      {loop(p.head + 2.3, 1020, 3.2, MONTH_FILES[5], 300)}
      {call ? (
        <>
          <Pop t={t} at={call.at + 0.05} from={0.9} style={{ position: "absolute", left: 0, right: 0, top: 286, textAlign: "center" }}>
            <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: C.accent }}>NEXT VIDEO · <Key t={t} at={call.at + 0.3}>MAKE IT AT HOME</Key></div>
          </Pop>
          {node(400, 570, (
            <>
              <svg width={140} height={140} viewBox="0 0 24 24" fill={C.accent} stroke={C.accent} strokeWidth={1} strokeLinejoin="round"><path d="M2 21H6V10H2Z M8 10L12 3C13.5 3 14.5 4 14 6L13 9H19A2 2 0 0 1 21 11.4L19.6 19A2 2 0 0 1 17.7 21H8Z" /></svg>
              <div style={{ transform: `scale(${again})`, fontFamily: F.heroWide, fontSize: 130, color: C.ink, letterSpacing: -3, lineHeight: 1 }}>{call.count0 <= t ? n : 0}<span style={{ fontSize: 50 }}> LIKES</span></div>
            </>
          ), call.like)}
          {node(960, 570, (
            <>
              <svg width={150} height={150} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M7 9V3H17V9 M7 17H5A2 2 0 0 1 3 15V10A2 2 0 0 1 5 8H19A2 2 0 0 1 21 10V15A2 2 0 0 1 19 17H17 M7 14H17V21H7Z" /></svg>
              <Pill text="A4 PRINTER" solid />
            </>
          ), call.a4)}
          {node(1520, 570, (
            <>
              <svg width={150} height={150} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M3 11L12 3L21 11 M5 10V21H19V10 M10 21V14H14V21" /></svg>
              <Pill text="CALENDAR AT HOME" />
            </>
          ), call.home)}
          <Arrow2 t={t} at={call.a4 - 0.1} from={[640, 410]} to={[730, 410]} bend={-0.35} dur={0.5} shorten={0} />
          <Arrow2 t={t} at={call.home - 0.1} from={[1190, 410]} to={[1290, 410]} bend={-0.35} dur={0.5} shorten={0} />
          {t > call.a4 + 0.8 ? (() => {
            const cyc = ((t - call.a4 - 0.8) % 3.4) / 3.4;
            const e = easeInOutCubic(clamp01(cyc / 0.75));
            return (
              <div style={{ position: "absolute", left: 960 - 55, top: 430 - 96 * e, width: 110, height: 146, borderRadius: 6, overflow: "hidden", boxShadow: SHADOW, opacity: clamp01(cyc / 0.1) * (1 - clamp01((cyc - 0.8) / 0.2)), transform: `rotate(${(1 - e) * -4}deg)` }}>
                <Img src={staticFile(MONTH_FILES[5])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            );
          })() : null}
        </>
      ) : null}
      <Pop t={t} at={p.next} from={0.8} style={{ position: "absolute", left: 640, top: 830 }}>
        <Pill text="LIKE · COMMENT · SUBSCRIBE" size={0.9} />
      </Pop>
      <Chitti t={t} x={1700} y={900} w={380} seed={2} opacity={clamp01((t - p.head) / 0.4)} cheers={[...p.chips.map((c: any) => ({ at: c.at + 0.1 })), ...(call ? [{ at: call.like + 0.2 }, { at: call.a4 + 0.1 }, { at: call.home + 0.1 }, { at: call.again }] : [])]} />
    </>
  );
};

const Part2aS: React.FC<{ t: number; p: any }> = ({ t, p }) => (
  <>
    <Bg t={t} focus={[{ x: 960, y: 400, r: 900, strength: 1 }]} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const at = p.cards[i];
      const dt = t - at;
      if (dt < 0) return null;
      const s = springHz(dt, 2.3, 0.5);
      const W = 230, H = 307;
      const tick = t >= p.check + i * 0.06;
      return (
        <div key={i} style={{ position: "absolute", left: 160 + i * 262, top: 190 + (1 - s) * 60, width: W, height: H, borderRadius: 14, overflow: "hidden", boxShadow: SHADOW, opacity: clamp01(dt / 0.15), transform: `scale(${lerp(0.8, 1, s)})` }}>
          <Img src={staticFile(MONTH_FILES[i])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          {tick ? <div style={{ position: "absolute", right: 12, top: 12, width: 52, height: 52, borderRadius: 26, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontSize: 32, fontWeight: 800, fontFamily: F.body }}>&#10003;</div> : null}
        </div>
      );
    })}
    <Pop t={t} at={p.check} style={{ position: "absolute", left: 700, top: 560 }}>
      <Pill text="PART 1 · JAN – JUN · SEEN" solid />
    </Pop>
  </>
);

const Part2bS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const pinOn = t >= p.pin;
  const cardsIn = t >= p.cards;
  const W = 250, H = 333;
  return (
    <>
      <Bg t={t} focus={[{ x: 560, y: 460, r: 640, strength: 1 }]} />
      {[6, 7, 8, 9, 10, 11].map((m, i) => {
        const at = p.cards + (i % 6) * 0.1;
        const dt = t - at;
        if (!cardsIn || dt < 0) return null;
        const s = springHz(dt, 2.0, 0.55);
        const col = i % 3;
        const row = Math.floor(i / 3);
        const reveal = m === 8 && t >= p.chips[0].at && !pinOn;        // September: the Vinayaka art is shown when "Vinayaka" is said
        return (
          <div key={m} style={{ position: "absolute", left: 140 + col * (W + 30), top: 110 + row * (H + 30) + (1 - s) * 60, width: W, height: H, borderRadius: 14, overflow: "hidden", boxShadow: SHADOW, opacity: clamp01(dt / 0.15) }}>
            <Img src={staticFile(MONTH_FILES[m])} style={{ width: "100%", height: "100%", objectFit: "cover", filter: reveal ? "none" : "blur(7px) saturate(0.9)", transform: "scale(1.06)" }} />
            {reveal ? <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 5px ${C.accent}` }} /> : <div style={{ position: "absolute", inset: 0, background: "rgba(245,245,247,0.35)", display: "grid", placeItems: "center" }}><LockIcon size={64} color={C.ink} /></div>}
          </div>
        );
      })}
      {!pinOn ? p.chips.map((c: any, i: number) => <Chip key={i} t={t} at={c.at} text={c.text} x={1040} y={640 + i * 86} size={0.8} />) : null}
      <Pop t={t} at={p.part2} from={0.8} style={{ position: "absolute", left: 170, top: 56 }}>
        <Pill text="PART 2 · JUL – DEC" solid size={0.8} />
      </Pop>
      {pinOn ? (
        <Pop t={t} at={p.pin + 0.55} from={0.85} style={{ position: "absolute", left: 1040, top: 600 }}>
          <div style={{ width: 760, borderRadius: 30, background: "#fff", boxShadow: SHADOW, padding: "26px 36px", border: "1px solid rgba(17,17,20,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <svg width={44} height={44} viewBox="0 0 24 24" fill={C.accent} stroke={C.accent} strokeWidth={1.2} strokeLinejoin="round"><path d="M9 3H15L14 9L18 13V15H13V21H11V15H6V13L10 9Z" /></svg>
              <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: C.accent }}>PINNED COMMENT</div>
            </div>
            <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 40, color: C.ink, marginTop: 10 }}>Part 2 video link</div>
          </div>
        </Pop>
      ) : null}
      {pinOn ? <Arrow2 t={t} at={p.pin} from={[1030, 560]} to={[1090, 640]} bend={0.4} dur={0.55} shorten={0} /> : null}
    </>
  );
};

const CtaS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const defs = [
    { k: "like", at: p.likeIn, tap: p.tap[0], label: "LIKE", done: "LIKED", x: 160, icon: "M2 21H6V10H2Z M8 10L12 3C13.5 3 14.5 4 14 6L13 9H19A2 2 0 0 1 21 11.4L19.6 19A2 2 0 0 1 17.7 21H8Z" },
    { k: "share", at: p.shareIn, tap: p.tap[1], label: "SHARE", done: "SHARED", x: 700, icon: "M18 8A3 3 0 1 0 18 2A3 3 0 0 0 18 8Z M6 15A3 3 0 1 0 6 9A3 3 0 0 0 6 15Z M18 22A3 3 0 1 0 18 16A3 3 0 0 0 18 22Z M8.6 13.5L15.4 17.5 M15.4 6.5L8.6 10.5" },
    { k: "sub", at: p.subIn, tap: p.tap[2], label: "SUBSCRIBE", done: "SUBSCRIBED", x: 1240, icon: "M12 3A6 6 0 0 0 6 9V14L4 17H20L18 14V9A6 6 0 0 0 12 3Z M10 20A2 2 0 0 0 14 20" },
  ];
  const W = 520, H = 170, Y = 340;
  const keys: CursorKey[] = [];
  defs.forEach((d) => keys.push({ t: d.tap - 0.55, x: d.x + W - 80, y: Y + H + 60 }, { t: d.tap, x: d.x + W / 2 + 40, y: Y + H / 2 + 20, tap: true }));
  return (
    <>
      <Bg t={t} focus={[{ x: 960, y: 430, r: 900, strength: 1 }]} />
      {defs.map((d, i) => {
        const dt = t - d.at;
        if (dt < 0) return null;
        const s = springHz(dt, 2.2, 0.5);
        const done = t >= d.tap;
        const press = t >= d.tap && t < d.tap + 0.25 ? 1 - 0.1 * Math.sin(((t - d.tap) / 0.25) * Math.PI) : 1;
        return (
          <div key={d.k} style={{ position: "absolute", left: d.x, top: Y + (1 - s) * 70, width: W, height: H, borderRadius: 999, opacity: clamp01(dt / 0.15), transform: `scale(${lerp(0.8, 1, s) * press})`,
            background: done ? (d.k === "sub" ? "#E5E5EA" : C.ink) : "#fff", color: done ? (d.k === "sub" ? C.ink : "#fff") : C.ink, boxShadow: SHADOW, border: "1px solid rgba(17,17,20,0.06)", display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
            <svg width={64} height={64} viewBox="0 0 24 24" fill={done && d.k !== "sub" ? C.accentGold : "none"} stroke={done && d.k !== "sub" ? C.accentGold : "currentColor"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={d.icon} /></svg>
            <span style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 52, letterSpacing: 2 }}>{done ? d.done : d.label}</span>
          </div>
        );
      })}
      <Cursor keys={keys} t={t} scale={1.2} />
      {defs.map((d) => <Ring key={d.k} t={t} at={d.tap} x={d.x + W / 2} y={Y + H / 2} r={70} />)}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// shell + composition
// ---------------------------------------------------------------------------------------------------------------------
const renderScene = (s: SceneT, t: number): React.ReactNode => {
  const p = s.props;
  switch (s.kind) {
    case "hook": return <PlpSampleScene t={t} />;
    case "intro": return <IntroS t={t} p={p} />;
    case "welcome": return <Welcome t={t} p={p} />;
    case "audience": return <AudienceS t={t} p={p} />;
    case "twelve": return <TwelveS t={t} p={p} />;
    case "parts": return <PartsS t={t} p={p} />;
    case "art": return <ArtS t={t} p={p} />;
    case "panch": return <PanchS t={t} p={p} />;
    case "editions": return <EditionsS t={t} p={p} />;
    case "layers": return <LayersS t={t} p={p} />;
    case "pw1a": return <PwS t={t} p={p} />;
    case "pw1b": return <Pw1B t={t} p={p} />;
    case "pw2a": return <PwP2 t={t} p={p} />;
    case "pw2b": return <PwP2 t={t} p={p} />;
    case "crowns": return <CrownsS t={t} p={p} />;
    case "pinspace": return <PinS t={t} p={p} />;
    case "fourk": return <FourKS t={t} p={p} />;
    case "slots": return <SlotsS t={t} p={p} />;
    case "download": return <DownloadS t={t} p={p} />;
    case "app": return <AppS t={t} p={p} />;
    case "commercial": return <CommercialS t={t} p={p} />;
    case "part2a": return <Part2aS t={t} p={p} />;
    case "part2b": return <Part2bS t={t} p={p} />;
    case "cta": return <CtaS t={t} p={p} />;
    case "outro": return <OutroS t={t} p={p} pages={s.pages} />;
    default: return null;
  }
};

const NO_SHELL = new Set(["hook", "intro", "outro"]);
const KINDS = TL.scenes.map((x) => x.kind);
const SceneShell: React.FC<{ s: SceneT; idx: number }> = ({ s, idx }) => {
  const f = useCurrentFrame();
  const t = (f + s.f0) / TL.fps - s.start;
  const plain = NO_SHELL.has(s.kind);
  // a hard cut that settles (blur + 10 px rise over 0.16 s): never a fade, so two scenes can never show the washed-out canvas between them
  const inE = plain || s.props?.cont ? 1 : easeOutExpo(clamp01(t / 0.16));
  const u = clamp01(t / Math.max(1, s.dur));
  const live = s.kind === "hook" ? null : livePoint(KINDS, idx, t);
  return (
    <LivePointContext.Provider value={live}>
      <AbsoluteFill style={{ filter: plain ? undefined : `blur(${(1 - inE) * 8}px)`, transform: plain ? undefined : `translateY(${(1 - inE) * 10}px)` }}>
        <AbsoluteFill style={plain ? undefined : { transform: `translate(${Math.sin(t * 0.5 + idx) * 5}px, ${Math.cos(t * 0.42 + idx) * 4}px) scale(${1 + 0.014 * u})`, transformOrigin: "50% 50%" }}>
          {renderScene(s, t)}
        </AbsoluteFill>
        {s.kind === "outro" ? null : <Caps pages={s.pages} t={t} mode={s.cap} />}
      </AbsoluteFill>
    </LivePointContext.Provider>
  );
};

export const PlpTutorial: React.FC<{ withAudio?: boolean; textless?: boolean }> = ({ withAudio = true, textless = false }) => (
  <OutroTextless.Provider value={textless}>
  <AbsoluteFill data-gate-root="1" style={{ background: C.canvas }}>
    {TL.scenes.map((s, i) => (
      <Sequence key={s.id} from={s.f0} durationInFrames={s.frames}>
        <SceneShell s={s} idx={i} />
      </Sequence>
    ))}
    {withAudio ? <Audio src={staticFile("assets/tutorial/master_audio.wav")} /> : null}
    <GateProbe />
  </AbsoluteFill>
  </OutroTextless.Provider>
);
