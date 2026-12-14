// Rivalry / tutorial episode stage in the look of Part 1 (YouTube O4ixLYN2Bsk): off-white #F5F5F7 studio, a 56 px dot grid with small
// grey "+" markers, ONE glowing amber "+" crosshair that hops between grid nodes, "aitechapp.in" at the bottom centre. Captions sit on clean
// WHITE studio chips (#FFFFFF, a hairline border and a soft contact shadow; never a dark pill): base words Medium #222, the key action words
// larger and bold black #111114 (weight 800); the next phrase lands below, offset right.
// Left: a tall phone (about 86 % of the 1080 canvas) with an orange / black pointer cursor and dashed callout arrows to white cards on the
// right; white rounded feature pills with a gold sparkle. Everything is driven by engine/rivalry/assemble.py's assembly.json.
//
// What is drawn here and what is not:
//  * The phone shows the REAL recording when a capture file is supplied (shot.kind "capture"). Until then it shows a layout map drawn from
//    the real layers of the .plp file (positions of the date layers, the editable slots, the header-art box; engine/rivalry/plp_layers.py),
//    labelled as such. It is never an imitation of the PixelLab screen and never shows a result that has not happened.
//  * Characters (the owner's Character Pack V4, video/docs/character-pack-v4/README.md): the mascot is the V4 navy-suit proxy with the head the
//    scene names (cast.B.heads: Sketchware AI by default, the PixelLab icon, the ZArchiver icon ...); the creator is one of the ten D03 busts,
//    chosen by the scene's `action` or the line's emotion tag (cast.A.states). These are flat 2D stand-ins, not a rig. A file that is not in
//    public/characters/v4 yet (fetch-sources.sh makes them) leaves a labelled art slot; Samba and the female voice have no V4 art.
//  * Every on-screen word is Latin letters (phonetic Telugu), fonts are OFL (Plus Jakarta Sans for text, Space Grotesk / JetBrains Mono for small labels).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { Audio } from "@remotion/media";
import "./fonts";
import { C, F } from "./tokens";
import { clamp01, drift, easeInOutCubic, easeOutExpo, HEAVY, sp, UI } from "./motion";
import { Phone, PHONE } from "./App";
import type { PPhrase, PTurn, PWord } from "./RivalryPreview";

/* ------------------------------------------------------------------ data shapes (assembly.json) */

export type StageInfo = { pills?: string[]; highlight?: string[]; callouts?: { target: string; text: string }[]; cycle_sheets?: boolean; head?: string; action?: string };
export type SShot =
  | { kind: "rig_placeholder" | "rig"; note?: string }
  | { kind: "capture"; capture: string; file: string }
  | { kind: "capture_placeholder"; capture: string; describe?: string }
  | { kind: "layout_map"; capture?: string | null; final_ok?: boolean }
  | { kind: "still"; files: string[]; label?: string; final_ok?: boolean };
export type SScene = {
  id: string; beat: string | null; kind: string | null; editorial_text: string; ui_on_screen: boolean;
  start_f: number; end_f: number; shot: SShot; turns: PTurn[]; stage?: StageInfo;
};
export type PlpSlot = { role: string; label: string; x: number; y: number; size: number; chars: number; locked: boolean };
export type PlpInfo = {
  file: string; canvas: { w: number; h: number }; container: { w: number; h: number };
  layers: { total: number; text: number; other: number; locked: number; hidden: number; unlocked: number };
  slots: PlpSlot[]; date_points: [number, number][]; locked_points: [number, number][];
  header_art: { x: number; y: number; w: number; h: number }; header_still?: string; sheet_stills?: string[]; note?: string;
};
export type CastEntry = { rig?: string | null; role?: string; art?: string | null; states?: Record<string, string>; heads?: Record<string, string>; head_default?: string };
export type StageAssembly = {
  title: string; episode: string; mode: string; fps: number; width: number; height: number; total_frames: number;
  scenes: SScene[]; voice_track?: { file: string }; cast?: Record<string, CastEntry>; plp?: PlpInfo | null;
};
export type StageProps = { assembly: StageAssembly | null };

const STUB: StageAssembly = { title: "No assembly loaded", episode: "stub", mode: "draft", fps: 60, width: 1920, height: 1080, total_frames: 60, scenes: [] };
export const STAGE_DEFAULT: StageProps = { assembly: null };
export const stageMetadata: CalculateMetadataFunction<StageProps> = ({ props }) => {
  const a = props.assembly ?? STUB;
  return { durationInFrames: Math.max(1, a.total_frames), fps: a.fps, width: a.width, height: a.height };
};

/* ------------------------------------------------------------------ small helpers */

const INK = "#111114";
const BASE_INK = "#222226";
const AMBER = "#FFA500"; // the glowing crosshair (owner's brief); gradient partner = brand gold
const SPEAKER: Record<string, { name: string; color: string }> = {
  A: { name: "Creator", color: "#111114" },
  B: { name: "Chitti", color: "#FF7900" },
  S: { name: "Samba", color: "#16A34A" },
  F: { name: "Her voice", color: "#7C3AED" },
  H: { name: "Anchor", color: "#3F3F46" },
};
const who = (actor: string) => SPEAKER[actor] ?? { name: actor, color: INK };

const findIn = <T extends { start_f: number; end_f: number }>(list: T[], f: number): T | undefined => list.find((x) => f >= x.start_f && f < x.end_f);
const rise = (f: number, start: number, secs: number, fps: number) => easeOutExpo((f - start) / (secs * fps));

/** One gold four-point sparkle (the "+" of the feature pills). */
const Sparkle: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 1 C12.9 7.4 16.6 11.1 23 12 C16.6 12.9 12.9 16.6 12 23 C11.1 16.6 7.4 12.9 1 12 C7.4 11.1 11.1 7.4 12 1Z" fill={C.accentGold} stroke="#E8A800" strokeWidth="0.8" />
  </svg>
);

/* ------------------------------------------------------------------ studio background (Part 1) */

const NODE = 56;
const StageBackground: React.FC<{ t: number }> = ({ t }) => {
  const gx = drift(t, "grid-x", 3);
  const gy = drift(t, "grid-y", 3);
  // the crosshair hops to a new grid node every 1.3 s (closed-form ease, so any frame renders alike)
  const hop = 1.3;
  const k = Math.floor(t / hop);
  const node = (i: number) => ({ x: 1 + Math.floor(random(`cx${i}`) * 32), y: 1 + Math.floor(random(`cy${i}`) * 17) });
  const a = node(k - 1);
  const b = node(k);
  const u = easeOutExpo(((t - k * hop) / 0.55));
  const px = -NODE + 28 + gx + (a.x + (b.x - a.x) * u) * NODE;
  const py = -NODE + 28 + gy + (a.y + (b.y - a.y) * u) * NODE;
  const pulse = 0.82 + 0.18 * Math.sin(t * 5.2);
  return (
    <AbsoluteFill style={{ background: C.canvas, overflow: "hidden" }}>
      <svg width={1920 + 112} height={1080 + 112} style={{ position: "absolute", left: -NODE + gx, top: -NODE + gy }}>
        <defs>
          <pattern id="rs-dots" width={NODE} height={NODE} patternUnits="userSpaceOnUse">
            <circle cx="28" cy="28" r="2.1" fill={INK} opacity="0.2" />
          </pattern>
          <pattern id="rs-cross" width={NODE * 4} height={NODE * 4} patternUnits="userSpaceOnUse">
            <path d="M28 17 V39 M17 28 H39" stroke={INK} strokeWidth="2" opacity="0.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rs-dots)" />
        <rect width="100%" height="100%" fill="url(#rs-cross)" />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(229,229,234,0) 55%, ${C.vignette} 100%)`, opacity: 0.8 }} />
      {/* the one animated amber "+" crosshair with its soft glow */}
      <svg width={160} height={160} style={{ position: "absolute", left: px - 80, top: py - 80, opacity: pulse }}>
        <defs>
          <radialGradient id="rs-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={AMBER} stopOpacity="0.55" />
            <stop offset="0.5" stopColor={C.accentGold} stopOpacity="0.22" />
            <stop offset="1" stopColor={C.accentGold} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="80" r="78" fill="url(#rs-glow)" />
        <path d="M80 58 V102 M58 80 H102" stroke={AMBER} strokeWidth="6" strokeLinecap="round" />
        <path d="M80 62 V98 M62 80 H98" stroke={C.accentGold} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: F.ui, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: INK, opacity: 0.28 }}>
        aitechapp.in
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ bare captions (no pill box) */

const STOP = new Set(["ra", "raa", "ki", "ni", "lo", "ee", "aa", "ey", "oka", "kaadu", "ante", "kani", "ayite", "anni", "mee", "naa", "nuvvu", "meeru"]);
const letters = (w: string) => w.replace(/[^A-Za-z0-9]/g, "");

/** The one or two words of a phrase that carry it: exclamations, numbers, the longest content word. */
const ACTION = /(nokk|ennuk|terav|teric|cheyan|chudan|chese|save|lock|open|extract|layer|undo|crop|resize|taip|maarch|maar|marchu|pettu|koorcho|mooses|moosi)/i;
const emphasis = (words: PWord[]): Set<number> => {
  const score = words.map((w, i) => {
    const l = letters(w.roman);
    if (l.length < 4 || STOP.has(l.toLowerCase())) return { i, s: -1 };
    return { i, s: l.length + (ACTION.test(l) ? 9 : 0) + (/[!]/.test(w.roman) ? 5 : 0) + (/[?]/.test(w.roman) ? 3 : 0) + (/[0-9]/.test(w.roman) ? 6 : 0) };
  });
  const ranked = score.filter((x) => x.s > 0).sort((p, q) => q.s - p.s);
  const take = words.length >= 7 ? 2 : 1;
  return new Set(ranked.slice(0, take).map((x) => x.i));
};

const BASE_PX = 46;
const EMPH_PX = 64;
/** The white studio chip behind one phrase: pure white, a hairline border and a soft contact shadow (no dark pill). */
const CHIP = { padX: 30, padTop: 12, padBot: 17, gap: 14, pill: 46 };
const CHIP_STYLE: React.CSSProperties = {
  background: "#FFFFFF", border: "1.5px solid rgba(17,17,20,0.09)", borderRadius: 32,
  padding: `${CHIP.padTop}px ${CHIP.padX}px ${CHIP.padBot}px`,
  boxShadow: "0 1px 0 rgba(17,17,20,0.04), 0 4px 10px -2px rgba(17,17,20,0.14), 0 22px 38px -22px rgba(17,17,20,0.30)",
};

const Phrase: React.FC<{ p: PPhrase; frame: number; fps: number; firstOfTurn: boolean; actor: string; out: number; rowX: number; maxW: number }> = ({
  p, frame, fps, firstOfTurn, actor, out, rowX, maxW,
}) => {
  const emph = React.useMemo(() => emphasis(p.words), [p]);
  const enter = rise(frame, p.start_f - 6, 0.55, fps);
  const sp0 = who(actor);
  return (
    <div
      style={{
        marginLeft: rowX, maxWidth: maxW, display: "flex", flexDirection: "column", alignItems: "flex-start",
        opacity: clamp01(enter * 1.5) * (1 - out), translate: `0px ${(1 - enter) * 34 - out * 18}px`,
        filter: enter < 0.97 ? `blur(${(1 - enter) * 9}px)` : undefined,
      }}
    >
      {firstOfTurn ? (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8, padding: "5px 14px 5px 10px", borderRadius: 999, background: "#FFFFFF", boxShadow: "0 3px 10px rgba(17,17,20,0.10)", border: "1px solid rgba(17,17,20,0.06)" }}>
          <span style={{ width: 14, height: 14, borderRadius: 7, background: sp0.color, display: "inline-block" }} />
          <span style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 21, letterSpacing: 2.2, color: INK, textTransform: "uppercase" }}>{sp0.name}</span>
        </div>
      ) : null}
      <div style={CHIP_STYLE}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: 0, rowGap: 2, lineHeight: 1.08 }}>
          {p.words.map((w, i) => {
            const big = emph.has(i);
            const spoken = frame >= w.start_f;
            const snap = spoken ? sp((frame - w.start_f) / fps, UI) : 0;
            const size = big ? EMPH_PX : BASE_PX;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block", marginRight: size * 0.22,
                  fontFamily: F.ui, fontWeight: big ? 800 : 500, fontSize: size, letterSpacing: big ? -size * 0.025 : -size * 0.008,
                  color: spoken ? (big ? INK : BASE_INK) : "rgba(17,17,20,0.18)",
                  scale: spoken ? `${1 + (big ? 0.07 : 0.03) * (1 - snap)}` : "1", transformOrigin: "50% 80%",
                }}
              >
                {w.roman}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const OFFS = [0, 96, 40];
/** Rough height of a phrase chip once wrapped (Plus Jakarta Sans is about 0.56 em per Latin letter), with its padding and the gap below. */
const phraseHeight = (p: PPhrase, maxW: number): number => {
  const em = emphasis(p.words);
  let width = 0;
  p.words.forEach((w, i) => { const size = em.has(i) ? EMPH_PX : BASE_PX; width += letters(w.roman).length * size * 0.58 + size * 0.22; });
  const lines = Math.max(1, Math.ceil(width / (maxW - 2 * CHIP.padX - 110)));
  return lines * (em.size ? EMPH_PX : BASE_PX) * 1.08 + CHIP.padTop + CHIP.padBot + CHIP.gap + 6;
};
type CapPage = { appear: number; items: { p: PPhrase; i: number }[] };
/** Phrases of one turn grouped into pages that fit the caption area; inside a page each chip lands below the one before. */
const pagesOf = (turn: PTurn, areaH: number, maxW: number): CapPage[] => {
  const pages: CapPage[] = [];
  let cur: CapPage | null = null;
  let y = 0;
  turn.phrases.forEach((p, i) => {
    const h = phraseHeight(p, maxW) + (i === 0 ? CHIP.pill : 0);
    if (!cur || y + h > areaH) { cur = { appear: p.start_f - 6, items: [] }; pages.push(cur); y = 0; }
    cur.items.push({ p, i });
    y += h;
  });
  return pages;
};

const Captions: React.FC<{ turn: PTurn; frame: number; fps: number; x: number; y: number; w: number; h: number }> = ({ turn, frame, fps, x, y, w, h }) => {
  const pages = React.useMemo(() => pagesOf(turn, h, w), [turn, h, w]);
  const nodes: React.ReactNode[] = [];
  pages.forEach((pg, k) => {
    if (frame < pg.appear) return;
    const gone = k + 1 < pages.length ? pages[k + 1].appear : turn.end_f - 10;
    if (frame >= gone + 10) return;
    const out = clamp01((frame - gone) / 10);
    const shown = pg.items.filter(({ p }) => frame >= p.start_f - 6);
    nodes.push(
      <div key={k} style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: CHIP.gap }}>
        {shown.map(({ p, i }, n) => {
          const off = OFFS[n % 3];
          return <Phrase key={i} p={p} frame={frame} fps={fps} firstOfTurn={i === 0} actor={turn.actor} out={out} rowX={off} maxW={w - off} />;
        })}
      </div>,
    );
  });
  return <>{nodes}</>;
};

/* ------------------------------------------------------------------ characters */

const CharacterCard: React.FC<{ actor: string; cast?: CastEntry; active: boolean; level: number; w: number; h: number; showSlot: boolean; tag?: string; head?: string; action?: string }> = ({ actor, cast, active, level, w, h, showSlot, tag, head, action }) => {
  const s = who(actor);
  // the creator: the D03 bust named by the scene's action, else the one that fits the line's emotion tag. The mascot: the V4 proxy that carries
  // the head the scene names (a flat 2D stand-in from the owner's pack, not a rig).
  const pose = cast?.states ? cast.states[action ?? ""] ?? cast.states[tag ?? ""] ?? cast.states.default : undefined;
  const headSrc = cast?.heads ? cast.heads[head ?? cast.head_default ?? ""] ?? cast.heads[cast.head_default ?? ""] : undefined;
  const art = pose ?? headSrc ?? cast?.art;
  const bust = !!pose;
  const lift = active ? -8 - level * 14 : 0;
  const slot = actor === "A" ? "ART SLOT · V4 DEVELOPER BUST" : actor === "B" ? "ART SLOT · V4 MASCOT" : "VOICE ONLY · NO V4 ART";
  return (
    <div
      style={{
        width: w, height: h, borderRadius: 26, background: "#FFFFFF", position: "relative", overflow: "hidden",
        border: `${active ? 4 : 1}px solid ${active ? C.accent : "rgba(17,17,20,0.10)"}`,
        boxShadow: active ? `0 18px 40px rgba(255,121,0,0.28), 0 4px 10px rgba(17,17,20,0.10)` : "0 6px 16px rgba(17,17,20,0.08)",
        translate: `0px ${lift}px`, scale: active ? `${1.03 + level * 0.025}` : "1", opacity: active ? 1 : 0.86,
      }}
    >
      {art ? (
        <Img
          src={staticFile(art)}
          style={bust
            ? { position: "absolute", left: "3%", bottom: 40, width: "94%", height: "auto", filter: "drop-shadow(0 10px 12px rgba(17,17,20,0.20))" }
            : { position: "absolute", left: "50%", bottom: 34, height: "82%", width: "auto", translate: "-50% 0", filter: "drop-shadow(0 12px 12px rgba(17,17,20,0.22))" }}
        />
      ) : (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, background: "linear-gradient(180deg,#FAFAFB,#EEEEF1)" }}>
          <div style={{ width: w * 0.42, height: w * 0.42, borderRadius: "50%", border: `3px dashed ${s.color}`, display: "grid", placeItems: "center", fontFamily: F.ui, fontWeight: 800, fontSize: w * 0.2, color: s.color }}>
            {s.name[0]}
          </div>
          {showSlot ? <div style={{ fontFamily: F.mono, fontSize: 13, letterSpacing: 1.2, color: "#8A8A93", textAlign: "center", padding: "0 12px" }}>{slot}</div> : null}
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "10px 14px", background: "linear-gradient(0deg, rgba(255,255,255,0.96), rgba(255,255,255,0))", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: s.color }} />
        <span style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: Math.min(26, w * 0.09), letterSpacing: 2, color: INK, textTransform: "uppercase" }}>{s.name}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ feature pills and callout cards */

const FeaturePill: React.FC<{ text: string; at: number; frame: number; fps: number; maxW: number }> = ({ text, at, frame, fps, maxW }) => {
  const u = (frame - at) / fps;
  if (u < -0.02) return null;
  const p = sp(u, UI);
  return (
    <div
      style={{
        display: "inline-flex", alignItems: "center", gap: 12, padding: "13px 26px 13px 18px", borderRadius: 999, background: "#FFFFFF", maxWidth: maxW,
        border: "1px solid rgba(17,17,20,0.07)", boxShadow: "0 8px 22px rgba(17,17,20,0.10), 0 2px 5px rgba(17,17,20,0.06)",
        opacity: clamp01(u / 0.15), scale: `${0.55 + 0.45 * p}`, rotate: `${(1 - p) * -5}deg`, transformOrigin: "0% 50%", fontFamily: F.ui, fontWeight: 700, fontSize: 29, color: INK, lineHeight: 1.1,
      }}
    >
      <Sparkle size={26} />
      <span>{text}</span>
    </div>
  );
};

/* ------------------------------------------------------------------ the layout map inside the phone */

const SCREEN = { w: PHONE.w - PHONE.bezel * 2, h: PHONE.h - PHONE.bezel * 2 }; // 378 x 818
const BASE_K = 358 / 704; // container units -> phone-screen px at zoom 1
const MAP_CY = 120 + (939 * BASE_K) / 2; // screen y of the page centre at zoom 1

type Cam = { cx: number; cy: number; z: number };
const PAGE_CAM: Cam = { cx: 352, cy: 470, z: 1 };

/** Container-unit anchor (where the cursor taps) and camera for a callout target. */
const boxOf = (s: PlpSlot) => ({ x: s.x - 5, y: s.y - 3, w: s.chars * s.size * 0.48 + 10, h: s.size * 1.55 });
const resolveTarget = (target: string, plp: PlpInfo): { anchor: [number, number]; cam: Cam } => {
  const slot = plp.slots.find((s) => s.role === target);
  if (slot) {
    const b = boxOf(slot);
    const anchor: [number, number] = [b.x + b.w * 0.55, b.y + b.h * 0.6];
    const footer = slot.y >= 800;
    return { anchor, cam: footer ? { cx: 352, cy: 868, z: 1.75 } : { cx: 352, cy: 612, z: 2.15 } };
  }
  if (target === "header_art") { const h = plp.header_art; return { anchor: [h.x + h.w * 0.5, h.y + h.h * 0.5], cam: { cx: 352, cy: h.y + h.h / 2, z: 1.5 } }; }
  if (target === "photo") return { anchor: [352, 604], cam: { cx: 352, cy: 612, z: 2.3 } };
  if (target === "dates") return { anchor: [176, 560], cam: { cx: 352, cy: 560, z: 1.12 } };
  return { anchor: [352, 440], cam: PAGE_CAM };
};

const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, z: a.z * Math.pow(b.z / a.z, u) });
const project = (c: Cam, x: number, y: number): [number, number] => {
  const k = BASE_K * c.z;
  return [SCREEN.w / 2 + (x - c.cx) * k, MAP_CY + (y - c.cy) * k];
};

const Pointer: React.FC<{ x: number; y: number; tapU: number }> = ({ x, y, tapU }) => (
  <>
    {tapU > 0 && tapU < 1 ? (
      <div style={{ position: "absolute", left: x - 8 - tapU * 30, top: y - 8 - tapU * 30, width: 16 + tapU * 60, height: 16 + tapU * 60, borderRadius: 999, border: `3px solid rgba(255,121,0,${0.85 * (1 - tapU)})` }} />
    ) : null}
    <svg width="44" height="52" viewBox="0 0 28 34" style={{ position: "absolute", left: x - 4, top: y - 3, overflow: "visible", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.45))", scale: `${1 - 0.12 * Math.sin(clamp01(tapU) * Math.PI)}` }}>
      <path d="M3 3 L3 27 L9.5 21 L14 31 L18.5 29 L14 19.5 L23 19.5 Z" fill={INK} stroke={C.accent} strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  </>
);

type MapState = { cam: Cam; cursor: [number, number]; tapU: number; active: number; anchors: [number, number][]; times: number[] };

/** Camera, cursor and which callout is active at `frame`, from the scene's callouts (evenly spread over the live part of the scene). */
const mapState = (scene: SScene, plp: PlpInfo, frame: number): MapState => {
  const co = scene.stage?.callouts ?? [];
  const D = Math.max(1, scene.end_f - scene.start_f);
  const targets = co.map((c) => resolveTarget(c.target, plp));
  const times = co.map((_, k) => scene.start_f + D * (0.14 + (0.78 * k) / Math.max(1, co.length)));
  let cam = PAGE_CAM;
  let cursor: [number, number] = [352, 905];
  let tapU = 0;
  let active = -1;
  let prevCam = PAGE_CAM;
  let prevAnchor: [number, number] = [352, 905];
  for (let k = 0; k < targets.length; k++) {
    const tk = times[k];
    const start = tk - 30;
    const u = easeInOutCubic((frame - start) / 26);
    if (frame >= start) {
      cam = mixCam(prevCam, targets[k].cam, u);
      cursor = [prevAnchor[0] + (targets[k].anchor[0] - prevAnchor[0]) * u, prevAnchor[1] + (targets[k].anchor[1] - prevAnchor[1]) * u];
      if (frame >= tk - 4) { active = k; tapU = clamp01((frame - (tk - 4)) / 30); }
    }
    prevCam = targets[k].cam;
    prevAnchor = targets[k].anchor;
  }
  return { cam, cursor, tapU, active, anchors: targets.map((t) => t.anchor), times };
};

const LayoutMap: React.FC<{ plp: PlpInfo; scene: SScene | null; frame: number; st: MapState }> = ({ plp, scene, frame, st }) => {
  const hl = new Set(scene?.stage?.highlight ?? []);
  const k = BASE_K * st.cam.z;
  const tx = SCREEN.w / 2 - st.cam.cx * k;
  const ty = MAP_CY - st.cam.cy * k;
  const pulse = 0.65 + 0.35 * Math.sin(frame / 7);
  const left = plp.date_points.filter((p) => p[0] < 352);
  const right = plp.date_points.filter((p) => p[0] >= 352);
  const bounds = (pts: [number, number][]) => {
    const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
    return { x: Math.min(...xs) - 6, y: Math.min(...ys) - 6, w: Math.max(...xs) - Math.min(...xs) + 40, h: Math.max(...ys) - Math.min(...ys) + 22 };
  };
  const ha = plp.header_art;
  const stroke = { stroke: C.accent, strokeWidth: 3, vectorEffect: "non-scaling-stroke" as const };
  const activeRole = st.active >= 0 ? scene?.stage?.callouts?.[st.active]?.target : undefined;
  const slotsOn = plp.slots.filter((s) => hl.has(s.role));
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 60% at 0% 100%, rgba(244,81,30,0.20), rgba(11,11,13,0) 60%), #0B0B0D", overflow: "hidden", fontFamily: F.ui }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: plp.container.w, height: plp.container.h, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})`, background: "#FFFFFF", boxShadow: "0 0 0 1px rgba(255,255,255,0.12)" }}>
        {plp.header_still ? <Img src={staticFile(plp.header_still)} style={{ position: "absolute", left: ha.x, top: ha.y, width: ha.w, height: ha.h, objectFit: "cover" }} /> : null}
        <svg width={plp.container.w} height={plp.container.h} style={{ position: "absolute", inset: 0 }}>
          {/* every date layer of the file, at its real position */}
          {plp.date_points.map((p, i) => (<circle key={i} cx={p[0] + 6} cy={p[1] + 5} r={1.7} fill="#6B6B73" opacity={0.55} />))}
          <rect x={290} y={464} width={124} height={312} rx={8} fill="none" stroke="#9AA0A6" strokeWidth={1} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" opacity={0.55} />
          {hl.has("page") ? <rect x={3} y={3} width={plp.container.w - 6} height={plp.container.h - 6} rx={6} fill="none" {...stroke} opacity={pulse} /> : null}
          {hl.has("dates") ? (
            <>
              <rect {...bounds(left)} rx={6} fill="rgba(255,121,0,0.10)" {...stroke} strokeDasharray="8 6" opacity={pulse} />
              <rect {...bounds(right)} rx={6} fill="rgba(255,121,0,0.10)" {...stroke} strokeDasharray="8 6" opacity={pulse} />
            </>
          ) : null}
          {hl.has("header_art") ? <rect x={ha.x} y={ha.y} width={ha.w} height={ha.h} rx={4} fill="rgba(255,121,0,0.08)" {...stroke} opacity={pulse} /> : null}
          {hl.has("photo") ? <rect x={298} y={552} width={108} height={106} rx={6} fill="rgba(255,121,0,0.10)" {...stroke} strokeDasharray="8 6" opacity={pulse} /> : null}
          {slotsOn.map((s) => {
            const b = boxOf(s);
            const on = activeRole === s.role;
            return (
              <g key={s.role + s.y}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill={on ? "rgba(255,121,0,0.22)" : "rgba(255,121,0,0.10)"} {...stroke} strokeWidth={on ? 4 : 2.4} opacity={on ? 1 : 0.8} />
                <text x={b.x + 3} y={b.y + b.h * 0.7} fontFamily={F.uiTech} fontWeight={700} fontSize={Math.min(7.2, b.h * 0.5)} fill="#9A3B00">{s.label.replace(" (line 1)", "").replace(" (line 2)", "")}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {plp.sheet_stills && plp.sheet_stills.length === 6 ? <SheetGrid stills={plp.sheet_stills} alpha={clamp01((1.3 - st.cam.z) / 0.25)} active={scene?.stage?.cycle_sheets && scene ? Math.min(5, Math.floor(((frame - scene.start_f) / Math.max(1, scene.end_f - scene.start_f)) * 6)) : 0} /> : null}
      <Pointer x={project(st.cam, st.cursor[0], st.cursor[1])[0]} y={project(st.cam, st.cursor[0], st.cursor[1])[1]} tapU={st.tapU} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 62, background: "linear-gradient(180deg, #0B0B0D 55%, rgba(11,11,13,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: F.mono, fontSize: 12, letterSpacing: 1.4, color: "rgba(245,245,247,0.66)" }}>
        LAYOUT MAP · DRAWN FROM THE .PLP FILE
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 56, background: "linear-gradient(0deg, #0B0B0D 50%, rgba(11,11,13,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontFamily: F.mono, fontSize: 12, letterSpacing: 1.1, color: "rgba(245,245,247,0.66)" }}>
        {plp.layers.total} layers · {plp.layers.locked} locked · {plp.layers.unlocked} free
      </div>
    </div>
  );
};

const MONTHS = ["JAN-FEB", "MAR-APR", "MAY-JUN", "JUL-AUG", "SEP-OCT", "NOV-DEC"];
/** The six real header arts of the six PLP files, under the page: what the zip holds (screen space, fades out when the camera zooms in). */
const SheetGrid: React.FC<{ stills: string[]; alpha: number; active: number }> = ({ stills, alpha, active }) => (
  <div style={{ position: "absolute", left: 14, right: 14, top: 596, opacity: alpha, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px 8px" }}>
    {stills.map((f, i) => (
      <div key={f} style={{ opacity: i === active ? 1 : 0.62 }}>
        <div style={{ width: "100%", aspectRatio: "2 / 1", borderRadius: 5, overflow: "hidden", outline: i === active ? `2.5px solid ${C.accent}` : "1px solid rgba(255,255,255,0.18)", background: "#222" }}>
          <Img src={staticFile(f)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 10, letterSpacing: 0.8, color: "rgba(245,245,247,0.7)", textAlign: "center", marginTop: 3 }}>{MONTHS[i]}</div>
      </div>
    ))}
  </div>
);

const PhoneScreen: React.FC<{ plp: PlpInfo | null | undefined; scene: SScene; frame: number }> = ({ plp, scene, frame }) => {
  const shot = scene.shot;
  if (shot.kind === "capture") {
    return <OffthreadVideo src={staticFile(shot.file)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  }
  if (!plp) return <div style={{ position: "absolute", inset: 0, background: C.appBg }} />;
  const live = scene.ui_on_screen;
  const st = live ? mapState(scene, plp, frame) : { cam: PAGE_CAM, cursor: [352, 905] as [number, number], tapU: 0, active: -1, anchors: [], times: [] };
  return <LayoutMap plp={plp} scene={live ? scene : null} frame={frame} st={st} />;
};

/* ------------------------------------------------------------------ the stage */

const PH_SCALE = 930 / PHONE.h; // 86 % of the 1080 canvas
const PH_W = PHONE.w * PH_SCALE;
const PH_X = 96;
const PH_Y = 75;

export const RivalryStage: React.FC<StageProps> = ({ assembly }) => {
  const frame = useCurrentFrame();
  const a = assembly ?? STUB;
  const fps = a.fps;
  const t = frame / fps;
  const scene = findIn(a.scenes, frame) ?? a.scenes[a.scenes.length - 1];
  if (!scene) return <AbsoluteFill style={{ background: C.canvas, fontFamily: F.ui, alignItems: "center", justifyContent: "center", fontSize: 40 }}>no assembly loaded</AbsoluteFill>;
  const turn = findIn(scene.turns, frame);
  const level = turn ? turn.envelope[frame - turn.start_f] ?? 0 : 0;
  const lvl = Math.pow(level, 0.55);

  // phone: in from the first UI scene until the payoff
  const firstUi = a.scenes.find((s) => s.ui_on_screen);
  const payoff = a.scenes.find((s) => s.kind === "payoff");
  const tIn = firstUi ? firstUi.start_f / fps : 1e9;
  const tOut = payoff ? payoff.start_f / fps : 1e9;
  const enterP = sp(t - tIn, HEAVY);
  const exitP = clamp01((t - tOut) / 0.5);
  const phoneOn = t >= tIn - 0.01 && t < tOut + 0.55;
  const phoneX = PH_X - (1 - enterP) * 620 - easeInOutCubic(exitP) * 620;
  const withPhone = phoneOn && exitP < 1;

  const demoScene = scene.ui_on_screen;
  const cast = a.cast ?? {};
  const actorsHere: string[] = [];
  scene.turns.forEach((x) => { if (!actorsHere.includes(x.actor) && x.actor !== "H") actorsHere.push(x.actor); });
  const hookLike = !withPhone;
  // the emotion tag a character is playing now (or in its first line of this scene while someone else speaks)
  const tagOf = (ac: string): string | undefined => (turn?.actor === ac ? turn.emotion_tag : scene.turns.find((x) => x.actor === ac)?.emotion_tag);
  const cards = hookLike ? ["A", "B", "S"] : actorsHere;

  const captionX = withPhone ? 640 : 130;
  const captionW = withPhone ? 1220 : 1560;
  const captionY = withPhone ? 78 : 96;
  const captionH = withPhone ? 500 : 480;

  // callout cards (right of the phone) and their arrows
  const plp = a.plp;
  const co = scene.stage?.callouts ?? [];
  const mst = withPhone && demoScene && plp ? mapState(scene, plp, frame) : null;
  const CARD = { x: 660, y: 596, w: 800, h: 92, gap: 14 };
  const arrowFrom = (anchor: [number, number], cam: Cam): [number, number] => {
    const [sx, sy] = project(cam, anchor[0], anchor[1]);
    return [phoneX + (PHONE.bezel + sx) * PH_SCALE, PH_Y + (PHONE.bezel + sy) * PH_SCALE];
  };

  const pills = scene.stage?.pills ?? [];
  const pillsX = withPhone ? 1500 : 1330;
  const pillsY = withPhone ? 604 : 640;

  return (
    <AbsoluteFill style={{ fontFamily: F.ui }}>
      {a.voice_track ? <Audio src={staticFile(a.voice_track.file)} /> : null}
      <StageBackground t={t} />

      {/* characters: three cards while the story is told, small cards of whoever speaks beside the phone */}
      {hookLike ? (
        <div style={{ position: "absolute", left: 130, top: 590, display: "flex", gap: 34 }}>
          {cards.map((ac) => (
            <CharacterCard key={ac} actor={ac} cast={cast[ac]} active={turn?.actor === ac} level={turn?.actor === ac ? lvl : 0} w={300} h={400} showSlot tag={tagOf(ac)} head={scene.stage?.head} action={scene.stage?.action} />
          ))}
        </div>
      ) : !demoScene ? (
        <div style={{ position: "absolute", left: 660, top: 640, display: "flex", gap: 26 }}>
          {cards.map((ac) => (
            <CharacterCard key={ac} actor={ac} cast={cast[ac]} active={turn?.actor === ac} level={turn?.actor === ac ? lvl : 0} w={236} h={316} showSlot={false} tag={tagOf(ac)} head={scene.stage?.head} action={scene.stage?.action} />
          ))}
        </div>
      ) : null}

      {/* the phone */}
      {withPhone ? (
        <div style={{ position: "absolute", left: phoneX, top: PH_Y, width: PH_W, height: PHONE.h * PH_SCALE, transformOrigin: "0 0" }}>
          <div style={{ width: PHONE.w, height: PHONE.h, transformOrigin: "0 0", transform: `scale(${PH_SCALE})`, translate: `0px ${drift(t, "ph", 3)}px` }}>
            <Phone sheen={0}>
              <PhoneScreen plp={plp} scene={scene} frame={frame} />
            </Phone>
          </div>
        </div>
      ) : null}

      {/* dashed arrow from the tapped place in the phone to its card */}
      {withPhone && demoScene && mst && plp ? (
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {co.map((c, k) => {
            if (k > mst.active) return null;
            const isNow = k === mst.active;
            const tgt = resolveTarget(c.target, plp);
            const [ax, ay] = arrowFrom(tgt.anchor, tgt.cam);
            const cy = CARD.y + k * (CARD.h + CARD.gap) + CARD.h / 2;
            const drawU = clamp01((frame - mst.times[k]) / 18);
            const d = `M ${ax} ${ay} C ${ax + 150} ${ay}, ${CARD.x - 150} ${cy}, ${CARD.x} ${cy}`;
            return (
              <g key={k} opacity={isNow ? 1 : 0.28}>
                <path d={d} fill="none" stroke={C.accent} strokeWidth={4} strokeLinecap="round" strokeDasharray="14 11" strokeDashoffset={-frame * 0.9} pathLength={1} style={{ clipPath: `inset(0 ${(1 - drawU) * 100}% 0 0)` }} />
                <circle cx={ax} cy={ay} r={9} fill={C.accent} opacity={drawU} />
                <circle cx={ax} cy={ay} r={17} fill="none" stroke={C.accent} strokeWidth={3} opacity={drawU * 0.5} />
              </g>
            );
          })}
        </svg>
      ) : null}
      {withPhone && demoScene && mst
        ? co.map((c, k) => {
            if (k > mst.active) return null;
            const u = sp((frame - mst.times[k]) / fps, UI);
            return (
              <div
                key={k}
                style={{
                  position: "absolute", left: CARD.x, top: CARD.y + k * (CARD.h + CARD.gap), width: CARD.w, height: CARD.h, borderRadius: 22, background: "#FFFFFF",
                  border: "1px solid rgba(17,17,20,0.07)", boxShadow: "0 12px 30px rgba(17,17,20,0.12), 0 3px 8px rgba(17,17,20,0.07)", display: "flex", alignItems: "center", gap: 20, padding: "0 28px 0 22px",
                  opacity: clamp01((frame - mst.times[k]) / 10), scale: `${0.7 + 0.3 * u}`, transformOrigin: "0% 50%",
                }}
              >
                <div style={{ width: 48, height: 48, borderRadius: 24, background: `linear-gradient(135deg, ${C.accent}, ${C.accentGold})`, display: "grid", placeItems: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 27, color: "#FFFFFF", flex: "none" }}>{k + 1}</div>
                <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 32, lineHeight: 1.12, color: INK }}>{c.text}</div>
              </div>
            );
          })
        : null}

      {/* feature pills */}
      <div style={{ position: "absolute", left: pillsX, top: pillsY, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
        {pills.map((p, i) => (
          <FeaturePill key={scene.id + i} text={p} at={scene.start_f + 10 + i * 9} frame={frame} fps={fps} maxW={withPhone ? 380 : 560} />
        ))}
      </div>

      {/* bare captions of the current turn */}
      {turn ? <Captions key={turn.id} turn={turn} frame={frame} fps={fps} x={captionX} y={captionY} w={captionW} h={captionH} /> : null}

      {/* review labels (draft only) */}
      {a.mode === "draft" ? (
        <>
          <div style={{ position: "absolute", left: 28, top: 20, fontFamily: F.mono, fontSize: 14, letterSpacing: 1.2, color: "rgba(17,17,20,0.38)" }}>DRAFT ANIMATIC · {a.episode}</div>
          {turn ? (
            <div style={{ position: "absolute", left: 28, bottom: 18, fontFamily: F.mono, fontSize: 13, color: "rgba(17,17,20,0.4)" }}>
              {turn.id} · {who(turn.actor).name} · {turn.voice} · {turn.emotion_tag}
            </div>
          ) : null}
        </>
      ) : null}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(frame / a.total_frames) * 100}%`, background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})` }} />
    </AbsoluteFill>
  );
};

