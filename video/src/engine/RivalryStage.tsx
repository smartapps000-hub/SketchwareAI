// Rivalry / tutorial episode stage, v2 (owner's "unified master overhaul", 15 Dec 2026). Driven by engine/rivalry/assemble.py's assembly.json.
//
//  * Studio: off-white #F5F5F7, 56 px dot grid, 224 px "+" crosses, ONE glowing yellow "+" crosshair drifting node to node, a faint floor shade.
//  * Captions: BARE kinetic text (no card, no pill), strictly ONE line at a time, word-synced to the measured audio: base words #222 medium,
//    the key words of the line #111114 bold and larger with a scale-up on the beat.
//  * White feature chips (+ Zip File, + Lock Layers ...) pop up at the side exactly when the voice names the thing, never over the characters or
//    the phone (chipColumn / characterArea in engine/autodynamic/AutoStageDirector.ts).
//  * Characters stand on an open floor (no boxes, no borders) with soft ground shadows, side by side: the speaker at 100 %, listeners at 85 %,
//    listeners have Tom-and-Jerry antics, a listener about to interrupt leans in at 60 % of the clause, everybody jumps for joy at the finale.
//    They are the V9.2 pack's layered 2D photo puppets (engine/autodynamic/RigPuppet.tsx): mouth shapes follow the measured audio (loudness and
//    zero-crossing rate per frame, NOT a phoneme alignment), blinks, arm poses; the whole-body editor poses (crying / celebrating) are single
//    pictures that animate by bob and squash only.
//  * The phone (PixelPhone.tsx) shows a mobile editor drawn in code with the supplied calendar page; a real capture replaces it when supplied
//    (shot.kind "capture"). It alternates left / right from one demo to the next.
//  * Meme cards (original pictograms, never third-party clips) and B-roll cards (price vs free, zoom vs real size) with camera punches.
//  * Every on-screen word is Latin letters (phonetic Telugu); fonts are OFL.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { Audio } from "@remotion/media";
import "./fonts";
import { C, F } from "./tokens";
import { clamp01, drift, easeInOutCubic, easeOutExpo, HEAVY, sp, UI } from "./motion";
import { PhoneBody, PhoneScreen, PHONE_NOTE, PHONE_PX, PHONE_SCALE, type PhoneCfg, type SlotInfo, type TapInfo } from "./PixelPhone";
import { RigPuppet, blinkAt, type ArmPose, type EditorPose, type RigKey } from "../../engine/autodynamic/RigPuppet";
import * as Dir from "../../engine/autodynamic/AutoStageDirector";
import { listenerState, type DTurn } from "../../engine/autodynamic/AutoDialogueDirector";
import type { PPhrase } from "./RivalryPreview";

/* ------------------------------------------------------------------ data shapes (assembly.json) */

export type SWord = { te?: string; roman: string; start_f: number; end_f: number };
export type SPhrase = Omit<PPhrase, "words"> & { words: SWord[] };
export type STurn = {
  id: string; actor: string; voice: string; emotion_tag: string; persona?: string | null; roman: string;
  start_f: number; end_f: number; seconds: number; envelope: number[]; phrases: SPhrase[];
  speech_start_f: number; speech_end_f: number; mouth?: string; gap_kind?: string; model?: string;
};
export type SChip = { text: string; start_f: number; end_f: number; index: number };
export type SMeme = { pattern: number; title: string; category?: string; turn: string; start_f: number; end_f: number; fx?: Dir.CamFx[] };
export type SBroll = { kind: "price_vs_free" | "zoom_split"; start_f: number; end_f: number };
export type StageInfo = {
  rasa?: string; chips?: SChip[]; taps?: TapInfo[]; phone?: PhoneCfg; phone_side?: "left" | "right"; callouts?: { target: string; text: string }[];
  meme?: SMeme; broll?: SBroll[]; flashback?: boolean; shake?: boolean; enter?: string; celebrate?: boolean; action?: string; highlight?: string[];
  cycle_sheets?: boolean; floor?: string; head?: string;
};
export type SShot =
  | { kind: "rig_placeholder" | "rig"; note?: string }
  | { kind: "capture"; capture: string; file: string }
  | { kind: "capture_placeholder"; capture: string; describe?: string }
  | { kind: "layout_map"; capture?: string | null; final_ok?: boolean }
  | { kind: "still"; files: string[]; label?: string; final_ok?: boolean };
export type SScene = {
  id: string; beat: string | null; kind: string | null; editorial_text: string; ui_on_screen: boolean;
  start_f: number; end_f: number; shot: SShot; turns: STurn[]; stage?: StageInfo;
};
export type PlpSlot = SlotInfo & { label: string; locked: boolean };
export type PlpInfo = { file: string; container: { w: number; h: number }; slots: PlpSlot[] };
export type CastEntry = { rig?: string | null; role?: string; head?: string };
export type StageAssembly = {
  title: string; episode: string; mode: string; fps: number; width: number; height: number; total_frames: number;
  scenes: SScene[]; voice_track?: { file: string }; mix_track?: { file: string }; cast?: Record<string, CastEntry>; plp?: PlpInfo | null;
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
const AMBER = "#FFC247";
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const rise = (f: number, start: number, secs: number, fps: number) => easeOutExpo((f - start) / (secs * fps));
const letters = (w: string) => w.replace(/[^A-Za-z0-9]/g, "");
const DEFAULT_RIG: Record<string, RigKey> = { A: "editor", B: "chitti", S: "samba", F: "ananya" };
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

const Sparkle: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 1 C12.9 7.4 16.6 11.1 23 12 C16.6 12.9 12.9 16.6 12 23 C11.1 16.6 7.4 12.9 1 12 C7.4 11.1 11.1 7.4 12 1Z" fill={C.accentGold} stroke="#E8A800" strokeWidth="0.8" />
  </svg>
);

/* ------------------------------------------------------------------ studio background */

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
  const u = easeOutExpo((t - k * hop) / 0.55);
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
      {/* the open studio floor: a soft shade from the characters' feet downwards */}
      <div style={{ position: "absolute", left: 0, right: 0, top: Dir.FLOOR_Y - 26, bottom: 0, background: "linear-gradient(180deg, rgba(17,17,20,0.045), rgba(17,17,20,0.015) 60%, rgba(17,17,20,0))" }} />
      <svg width={170} height={170} style={{ position: "absolute", left: px - 85, top: py - 85, opacity: pulse }}>
        <defs>
          <radialGradient id="rs-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={AMBER} stopOpacity="0.62" />
            <stop offset="0.5" stopColor="#FFE08A" stopOpacity="0.26" />
            <stop offset="1" stopColor="#FFE08A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="85" cy="85" r="83" fill="url(#rs-glow)" />
        <path d="M85 61 V109 M61 85 H109" stroke="#FFB400" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M85 66 V104 M66 85 H104" stroke="#FFF1B8" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", top: 20, right: 34, fontFamily: F.ui, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: INK, opacity: 0.26 }}>aitechapp.in</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ bare kinetic captions, one line at a time */

const STOP = new Set(["ra", "raa", "ki", "ni", "lo", "ee", "aa", "ey", "oka", "kaadu", "ante", "kani", "ayite", "anni", "mee", "naa", "nuvvu", "meeru"]);
/** The one or two words of a line that carry it: exclamations, numbers, tool and action words, the longest content word. */
const ACTION = /(nokk|ennuk|terav|teric|cheyan|chudan|chese|save|lock|open|extract|layer|undo|crop|resize|taip|maarch|maar|marchu|pettu|koorcho|mooses|moosi|pixel|plp|png|dpi|zip)/i;
export const emphasis = (words: { roman: string }[]): Set<number> => {
  const score = words.map((w, i) => {
    const l = letters(w.roman);
    if (l.length < 3 || STOP.has(l.toLowerCase())) return { i, s: -1 };
    return { i, s: l.length + (ACTION.test(l) ? 9 : 0) + (/[!]/.test(w.roman) ? 5 : 0) + (/[?]/.test(w.roman) ? 3 : 0) + (/[0-9]/.test(w.roman) ? 6 : 0) };
  });
  const ranked = score.filter((x) => x.s > 0).sort((p, q) => q.s - p.s);
  const take = words.length >= 6 ? 2 : 1;
  return new Set(ranked.slice(0, take).map((x) => x.i));
};

const BASE_PX = 46;
const EMPH_PX = 64;
const LINE_Y = 972;
const estWidth = (words: { roman: string }[], em: Set<number>) =>
  words.reduce((s, w, i) => s + Dir.wordWidth(w.roman, em.has(i) ? EMPH_PX : BASE_PX) + (i ? BASE_PX * 0.24 : 0), 0);

const CaptionLine: React.FC<{ line: Dir.CapLine; frame: number; fps: number; x: number; w: number }> = ({ line, frame, fps, x, w }) => {
  const em = React.useMemo(() => emphasis(line.words), [line]);
  const total = estWidth(line.words, em);
  const fit = Math.min(1, (w - 8) / Math.max(1, total));
  const enter = rise(frame, line.start_f - 6, 0.22, fps);
  return (
    <div style={{ position: "absolute", left: x, top: LINE_Y - 56, width: w, height: 112, display: "flex", justifyContent: "center", alignItems: "center", opacity: clamp01(enter * 2), translate: `0px ${(1 - enter) * 12}px` }}>
      <div style={{ display: "flex", alignItems: "baseline", whiteSpace: "nowrap", scale: `${fit}`, transformOrigin: "50% 60%" }}>
        {line.words.map((wd, i) => {
          const big = em.has(i);
          const spoken = frame >= wd.start_f;
          const age = (frame - wd.start_f) / fps;
          const size = big ? EMPH_PX : BASE_PX;
          const pop = spoken ? sp(age, UI) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block", marginRight: i < line.words.length - 1 ? BASE_PX * 0.24 : 0, visibility: spoken ? "visible" : "hidden",
                fontFamily: F.ui, fontWeight: big ? 800 : 500, fontSize: size, letterSpacing: big ? -size * 0.025 : -size * 0.008, lineHeight: 1.05,
                color: big ? INK : BASE_INK, scale: `${1 + (big ? 0.34 : 0.1) * (1 - pop)}`, transformOrigin: "50% 78%",
                textShadow: "0 0 14px rgba(245,245,247,0.95), 0 2px 0 rgba(245,245,247,0.9)",
              }}
            >
              {wd.roman}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ white feature chips and callout cards */

const FeatureChip: React.FC<{ text: string; start: number; end: number; frame: number; fps: number; x: number; y: number; w: number; fromRight: boolean }> = ({ text, start, end, frame, fps, x, y, w, fromRight }) => {
  const u = (frame - start) / fps;
  if (u < -0.02 || frame > end + 12) return null;
  const p = sp(u, UI);
  const out = 1 - clamp01((frame - end) / 12);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, maxWidth: w, display: "inline-flex", alignItems: "center", gap: 12, padding: "12px 24px 12px 16px", borderRadius: 999, background: "#FFFFFF",
        border: "1px solid rgba(17,17,20,0.07)", boxShadow: "0 8px 22px rgba(17,17,20,0.10), 0 2px 5px rgba(17,17,20,0.06), 0 18px 30px -18px rgba(17,17,20,0.22)",
        opacity: clamp01(u / 0.14) * out, scale: `${0.55 + 0.45 * p}`, rotate: `${(1 - p) * (fromRight ? 5 : -5)}deg`, translate: `${(1 - p) * (fromRight ? 46 : -46)}px 0px`,
        transformOrigin: fromRight ? "100% 50%" : "0% 50%", fontFamily: F.ui, fontWeight: 700, fontSize: 29, color: INK, lineHeight: 1.12,
      }}
    >
      <Sparkle size={26} />
      <span>{text.replace(/^\+\s*/, "")}</span>
    </div>
  );
};

const CalloutCard: React.FC<{ n: number; text: string; at: number; frame: number; fps: number; x: number; y: number; w: number }> = ({ n, text, at, frame, fps, x, y, w }) => {
  const u = (frame - at) / fps;
  if (u < 0) return null;
  const p = sp(u, UI);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", alignItems: "center", gap: 14, padding: "12px 20px 12px 14px", borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(17,17,20,0.07)", boxShadow: "0 12px 30px rgba(17,17,20,0.12), 0 3px 8px rgba(17,17,20,0.07)", opacity: clamp01(u / 0.12), scale: `${0.8 + 0.2 * p}`, transformOrigin: "0% 0%" }}>
      <div style={{ width: 40, height: 40, borderRadius: 20, background: `linear-gradient(135deg, ${C.accent}, ${C.accentGold})`, display: "grid", placeItems: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 22, color: "#FFFFFF", flex: "none" }}>{n}</div>
      <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 21, lineHeight: 1.14, color: INK }}>{text}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ meme and b-roll cards (original pictograms; no third-party clips) */

const MemeIcon: React.FC<{ pattern: number }> = ({ pattern }) => {
  const ink = INK, gold = C.accentGold, deep = C.goldDeep;
  const body = (() => {
    switch (pattern) {
      case 13: // budget audition: a rupee coin and a judge's bell
        return (<><circle cx="38" cy="58" r="30" fill={gold} stroke={deep} strokeWidth="4" /><text x="38" y="68" textAnchor="middle" fontFamily={F.uiTech} fontWeight={700} fontSize="26" fill={ink}>Rs</text><path d="M62 30 C62 18 84 18 84 30 L88 46 H58 Z" fill="#FFFFFF" stroke={ink} strokeWidth="4" strokeLinejoin="round" /><circle cx="73" cy="52" r="4" fill={ink} /></>);
      case 18: // fake expert entry: glasses, a moustache and a badge
        return (<><circle cx="32" cy="40" r="15" fill="#FFFFFF" stroke={ink} strokeWidth="4.5" /><circle cx="68" cy="40" r="15" fill="#FFFFFF" stroke={ink} strokeWidth="4.5" /><path d="M47 40 H53" stroke={ink} strokeWidth="4.5" /><path d="M24 68 C34 58 46 64 50 70 C54 64 66 58 76 68 C70 80 56 76 50 74 C44 76 30 80 24 68Z" fill={ink} /><rect x="30" y="82" width="40" height="14" rx="7" fill={C.accent} /></>);
      case 4: // wrong audition entry: the wrong door
        return (<><rect x="26" y="12" width="48" height="80" rx="5" fill="#FFFFFF" stroke={ink} strokeWidth="4.5" /><circle cx="64" cy="54" r="4" fill={ink} /><path d="M20 20 L80 84 M80 20 L20 84" stroke={C.alert} strokeWidth="7" strokeLinecap="round" /></>);
      case 9: // confused applause: two hands and a question mark
        return (<><path d="M14 66 L38 40 L52 54 L28 80Z" fill="#FFFFFF" stroke={ink} strokeWidth="4.5" strokeLinejoin="round" /><path d="M86 66 L62 40 L48 54 L72 80Z" fill="#FFFFFF" stroke={ink} strokeWidth="4.5" strokeLinejoin="round" /><path d="M50 30 V14 M34 32 L26 20 M66 32 L74 20" stroke={C.accent} strokeWidth="5" strokeLinecap="round" /><text x="50" y="96" textAnchor="middle" fontFamily={F.uiTech} fontWeight={700} fontSize="26" fill={ink}>?</text></>);
      case 94: // invisible ink: a pen and a fading dashed line
        return (<><path d="M22 74 L66 22 L80 34 L36 86 L20 90Z" fill={gold} stroke={ink} strokeWidth="4.5" strokeLinejoin="round" /><path d="M14 94 H30" stroke={ink} strokeWidth="5" strokeLinecap="round" /><path d="M40 94 H52" stroke={ink} strokeWidth="5" strokeLinecap="round" opacity="0.6" /><path d="M62 94 H70" stroke={ink} strokeWidth="5" strokeLinecap="round" opacity="0.3" /><path d="M80 94 H84" stroke={ink} strokeWidth="5" strokeLinecap="round" opacity="0.12" /></>);
      case 96: // zoom equals font: a magnifier over "Aa"
        return (<><circle cx="42" cy="42" r="28" fill="#FFFFFF" stroke={ink} strokeWidth="5" /><text x="42" y="52" textAnchor="middle" fontFamily={F.ui} fontWeight={800} fontSize="30" fill={ink}>Aa</text><path d="M64 64 L90 90" stroke={C.accent} strokeWidth="9" strokeLinecap="round" /></>);
      default:
        return <path d="M50 8 L61 38 L92 38 L67 57 L77 88 L50 69 L23 88 L33 57 L8 38 L39 38Z" fill={gold} stroke={deep} strokeWidth="4" strokeLinejoin="round" />;
    }
  })();
  return <svg width={118} height={118} viewBox="0 0 100 100" style={{ overflow: "visible" }}>{body}</svg>;
};

const MemeCard: React.FC<{ m: SMeme; frame: number; fps: number }> = ({ m, frame, fps }) => {
  const u = (frame - m.start_f) / fps;
  if (u < 0 || frame > m.end_f + 10) return null;
  const p = sp(u, UI);
  const out = 1 - clamp01((frame - m.end_f) / 10);
  return (
    <div style={{ position: "absolute", left: 960 - 330, top: 38, width: 660, display: "flex", alignItems: "center", gap: 22, padding: "16px 30px 16px 22px", borderRadius: 30, background: "#FFFFFF", border: "1.5px solid rgba(17,17,20,0.09)", boxShadow: "0 22px 44px -16px rgba(17,17,20,0.36), 0 6px 14px rgba(17,17,20,0.12)", opacity: clamp01(u / 0.1) * out, scale: `${0.6 + 0.4 * p}`, rotate: `${-3 + (1 - p) * -6}deg`, transformOrigin: "50% 60%" }}>
      <MemeIcon pattern={m.pattern} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 19, letterSpacing: 3.2, color: C.accent }}>MEME REACTION #{m.pattern}</div>
        <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 46, letterSpacing: -1, color: INK, lineHeight: 1.04 }}>{m.title}</div>
      </div>
    </div>
  );
};

const BrollCard: React.FC<{ b: SBroll; frame: number; fps: number; x: number; w: number }> = ({ b, frame, fps, x, w }) => {
  const u = (frame - b.start_f) / fps;
  if (u < 0 || frame > b.end_f + 12) return null;
  const p = sp(u, UI);
  const out = 1 - clamp01((frame - b.end_f) / 12);
  const shell: React.CSSProperties = { position: "absolute", left: x, top: 28, width: w, height: 168, borderRadius: 34, background: "#FFFFFF", border: "1.5px solid rgba(17,17,20,0.09)", boxShadow: "0 24px 48px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.12)", overflow: "hidden", display: "flex", opacity: clamp01(u / 0.1) * out, scale: `${0.7 + 0.3 * p}`, transformOrigin: "50% 0%" };
  if (b.kind === "price_vs_free") {
    const strike = easeOutExpo((u - 0.35) / 0.4);
    return (
      <div style={shell}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#F3F3F5", position: "relative" }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: "#8A8A93" }}>PRINTING SHOP QUOTE</div>
          <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 72, color: "#8A8A93", position: "relative" }}>
            Rs 2,000
            <div style={{ position: "absolute", left: -6, top: "54%", height: 8, width: `${strike * 104}%`, background: C.alert, borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ width: 8, background: `linear-gradient(180deg, ${C.accent}, ${C.accentGold})` }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#F0FBF4" }}>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: "#15803D" }}>ON YOUR PHONE</div>
          <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 72, color: C.green, lineHeight: 1 }}>Rs 0 <span style={{ fontSize: 42, letterSpacing: 2 }}>FREE</span></div>
        </div>
      </div>
    );
  }
  // zoom_split: a zoomed (blocky) view vs the file's real size
  const cells = Array.from({ length: 6 * 4 });
  return (
    <div style={shell}>
      <div style={{ flex: 1, position: "relative", background: "#F3F3F5", display: "flex", alignItems: "center", padding: "0 22px", gap: 18 }}>
        <div style={{ width: 120, height: 96, flex: "none", display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gridTemplateRows: "repeat(4, 1fr)", borderRadius: 10, overflow: "hidden", border: "2px solid #C9C9CF" }}>
          {cells.map((_, i) => <div key={i} style={{ background: (i + Math.floor(i / 6)) % 2 ? "#6B6B73" : "#D6D6DB" }} />)}
        </div>
        <div>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: "#8A8A93" }}>ONLY A VIEW</div>
          <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 44, color: "#6B6B73", lineHeight: 1.02, whiteSpace: "nowrap" }}>400% zoom</div>
        </div>
      </div>
      <div style={{ width: 8, background: `linear-gradient(180deg, ${C.accent}, ${C.accentGold})` }} />
      <div style={{ flex: 1, background: "#FFF8EC", display: "flex", alignItems: "center", padding: "0 26px", gap: 22 }}>
        <div style={{ width: 84, height: 84, flex: "none", borderRadius: 10, border: `3px solid ${C.accent}`, display: "grid", placeItems: "center", fontFamily: F.ui, fontWeight: 800, fontSize: 44, color: INK, background: "#FFFFFF" }}>Aa</div>
        <div>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: C.accent }}>WHAT PRINTS</div>
          <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 31, color: INK, lineHeight: 1.04, whiteSpace: "nowrap" }}>4500 x 6000 px</div>
          <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 21, color: "#5A5A63", whiteSpace: "nowrap" }}>300 DPI · print clarity</div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ the cast on the open floor */

const BASE_H = 680;   // the speaker's height in px (feet on Dir.FLOOR_Y)
type ActorId = Dir.ActorId;
type Plan = { present: ActorId[]; x: Record<string, number>; phone: "left" | "right" | null };

const planScenes = (a: StageAssembly): Plan[] => {
  const entered = new Set<string>();
  return a.scenes.map((s) => {
    if (s.stage?.enter) entered.add(s.stage.enter);
    const base = Dir.presentActors(s.kind ?? "", s.turns.map((t) => t.actor), s.stage?.enter);
    const set = new Set<string>(base);
    // an actor who has walked in stays on the floor through the story scenes that follow
    if (s.kind === "hook") entered.forEach((e) => set.add(e));
    const present = Dir.SEAT_ORDER.filter((x) => set.has(x));
    const phone = s.kind === "demo" && s.ui_on_screen ? (s.stage?.phone_side ?? "left") : null;
    const chips = !phone && (s.stage?.chips?.length ?? 0) > 0;
    const x = Dir.seats(present, Dir.characterArea(phone, chips), phone === "left");
    return { present, x, phone };
  });
};

type Look = { tint?: string; opacity: number };
const ActorView: React.FC<{
  actor: ActorId; a: StageAssembly; scene: SScene; si: number; plans: Plan[]; frame: number; fps: number;
  turnNow: STurn | undefined; byActor: Record<string, STurn[]>; look: Look;
}> = ({ actor, a, scene, si, plans, frame, fps, turnNow, byActor, look }) => {
  const t = frame / fps;
  const plan = plans[si];
  const prev = si > 0 ? plans[si - 1] : null;
  const curX = plan.x[actor];
  const prevX = prev ? prev.x[actor] : undefined;
  const sf = frame - scene.start_f;
  const glide = Dir.ss(sf / 36);
  const edge = (x: number) => (x < 960 ? -280 : 2200);
  let x: number, bob = 0, here = 1;
  if (curX !== undefined) {
    if (prevX !== undefined || si === 0 || (scene.stage?.flashback && actor === "F")) x = lerp(prevX ?? curX, curX, glide);
    else { const w = Dir.walkIn(edge(curX), curX, sf / fps, 1.3); x = w.x; bob = w.bob; }
  } else {
    // leaving: slide to the nearest edge during the first 0.6 s of this scene (only drawn then)
    const from = prevX ?? 960;
    x = lerp(from, edge(from), Dir.ss(sf / 36));
    here = 1;
  }

  // who speaks: smooth 0..1
  const turns = byActor[actor] ?? [];
  let w = 0;
  for (const tr of turns) w = Math.max(w, Dir.ss((frame - (tr.speech_start_f - 8)) / 8) * (1 - Dir.ss((frame - (tr.speech_end_f - 2)) / 10)));
  const speakingTurn = turns.find((tr) => frame >= tr.start_f && frame < tr.end_f && frame <= tr.speech_end_f + 4);
  const level = speakingTurn ? Math.pow(speakingTurn.envelope[frame - speakingTurn.start_f] ?? 0, 0.55) : 0;
  const mouth = speakingTurn && speakingTurn.mouth ? speakingTurn.mouth[frame - speakingTurn.start_f] ?? "r" : "r";
  const height = BASE_H * lerp(Dir.LISTENER_SCALE, Dir.SPEAKER_SCALE, w);
  const y = Dir.FLOOR_Y - (1 - w) * 14;

  // the emotion this actor is playing: the line being spoken, else the actor's latest line before now
  const latest = [...turns].reverse().find((tr) => tr.start_f <= frame) ?? turns[0];
  const tag = (speakingTurn ?? latest)?.emotion_tag ?? "";
  const rigKey = (a.cast?.[actor]?.rig as RigKey | undefined) ?? DEFAULT_RIG[actor];

  // antics of a listener (Tom and Jerry) and the lean-in of one about to interrupt; everybody jumps at the finale
  let pose: Dir.Pose = Dir.NEUTRAL;
  let lean = 0;
  const dirTo = (sx: number) => (sx > x ? 1 : -1);
  if (speakingTurn === undefined && turnNow && turnNow.actor !== actor && curX !== undefined && actor !== "F" && !scene.stage?.flashback) {
    const plan2 = Dir.planAntic(scene.id, actor, turnNow.id);
    const sx = plan.x[turnNow.actor] ?? x;
    const s0 = turnNow.speech_start_f + plan2.at * (turnNow.speech_end_f - turnNow.speech_start_f);
    pose = Dir.anticPose(plan2.kind, (frame - s0) / (plan2.secs * fps), dirTo(sx));
    const dts: DTurn[] = scene.turns.map((tr) => ({ id: tr.id, actor: tr.actor, emotion_tag: tr.emotion_tag, start_f: tr.start_f, end_f: tr.end_f, speech_start_f: tr.speech_start_f, speech_end_f: tr.speech_end_f, phrases: tr.phrases, gap_kind: tr.gap_kind }));
    const ls = listenerState(dts, actor, frame);
    lean = ls.leanIn * dirTo(sx);
  }
  const joyOn = !!scene.stage?.celebrate && curX !== undefined;
  if (joyOn) {
    const k = Dir.ss((frame - scene.start_f - 20) / 30);
    const j = Dir.joyPose((frame - scene.start_f) / fps, "ABFS".indexOf(actor) * 0.23);
    pose = { dx: pose.dx, dy: pose.dy + j.dy * k * (w > 0.5 ? 0.55 : 1), rot: pose.rot + j.rot * k, sx: lerp(1, j.sx, k), sy: lerp(1, j.sy, k) };
  }

  // arms and the editor's whole-body poses
  const phoneSide = plan.phone;
  let arm: ArmPose = "idle", leftArm: ArmPose = "idle";
  let editorPose: EditorPose | undefined;
  const phraseIdx = speakingTurn ? Math.max(0, speakingTurn.phrases.findIndex((p) => frame >= p.start_f && frame < p.end_f)) : 0;
  if (rigKey === "editor") {
    if (joyOn) editorPose = "celebrating";
    else if (tag === "SAD_HEARTBROKEN") editorPose = "crying";
  }
  if (!editorPose && rigKey !== "chitti") {
    // measured on the pack's pictures: arm_point_screen reaches to the viewer's RIGHT, arm_left_point_screen to the viewer's LEFT
    if (actor === "S" && phoneSide && curX !== undefined) { if (phoneSide === "right") arm = "point_screen"; else leftArm = "point_screen"; }
    else if (speakingTurn && w > 0.5) { if (phraseIdx % 2 === 1) arm = "explain_open"; else if (phraseIdx % 4 === 2) leftArm = "explain_open"; }
    else if (lean !== 0 && Math.abs(lean) > 0.5) arm = "explain_open";   // a hand up: "wait, let me say something"
  }
  // the whole-body crying picture has no mouth layers: it sobs (a quick small shake and sag) so the sadness reads at any distance
  const sob = editorPose === "crying" ? Math.sin(t * 13.5) * (1.6 + level * 2.4) : 0;
  const sway = Math.sin(t * 1.35 + hash(actor)) * 2.2;
  const nod = speakingTurn ? Math.sin(t * 5.4) * 2.4 * level : Math.sin(t * 1.1 + hash(actor)) * 1.2;
  const flash = scene.stage?.flashback && actor === "F";
  const popF = flash ? sp(sf / fps, UI) : 1;
  const opacity = here * (curX === undefined ? 1 - Dir.ss((sf - 22) / 14) : 1) * (flash ? clamp01(sf / 8) : 1) * look.opacity;

  return (
    <RigPuppet
      rig={rigKey} x={x} y={y + bob} height={height * (flash ? 0.9 + 0.1 * popF : 1)} mouth={mouth} blink={blinkAt(frame, fps, actor)}
      arm={arm} leftArm={leftArm} shoulder={Math.sin(t * 1.7 + hash(actor)) * 2.5 + level * 6} elbow={Math.sin(t * 2.1 + 1) * 3 + level * 8}
      headTilt={nod + lean * 3} torso={sway * 0.4 + lean * 2} breath={Math.sin(t * 1.9 + hash(actor)) * 4} pose={editorPose} tearT={editorPose === "crying" ? t : undefined}
      head={scene.stage?.head ?? a.cast?.[actor]?.head ?? "aitechapp"}
      dx={pose.dx + lean * 16} dy={pose.dy + (speakingTurn ? -level * 7 : 0) + Math.abs(sob)} rot={pose.rot + sob * 0.35} sx={pose.sx * (1 + level * 0.012)} sy={pose.sy * (1 - level * 0.01)}
      opacity={opacity} tint={look.tint}
    />
  );
};

/* ------------------------------------------------------------------ the stage */

const PH_Y = 75;
const findIn = <T extends { start_f: number; end_f: number }>(list: T[], f: number): T | undefined => list.find((x) => f >= x.start_f && f < x.end_f);

export const RivalryStage: React.FC<StageProps> = ({ assembly }) => {
  const frame = useCurrentFrame();
  const a = assembly ?? STUB;
  const fps = a.fps;
  const t = frame / fps;
  const plans = React.useMemo(() => planScenes(a), [a]);
  const byActor = React.useMemo(() => {
    const m: Record<string, STurn[]> = {};
    a.scenes.forEach((s) => s.turns.forEach((tr) => { (m[tr.actor] ||= []).push(tr); }));
    return m;
  }, [a]);
  // meme cards, b-roll cards and their camera punches may run past the end of the scene that starts them
  const memes = React.useMemo(() => a.scenes.flatMap((s) => (s.stage?.meme ? [s.stage.meme] : [])), [a]);
  const brolls = React.useMemo(() => a.scenes.flatMap((s) => s.stage?.broll ?? []), [a]);
  const allFx = React.useMemo(() => memes.flatMap((m) => m.fx ?? []), [memes]);
  const si = Math.max(0, a.scenes.findIndex((s) => frame >= s.start_f && frame < s.end_f));
  const scene = a.scenes[si >= 0 && a.scenes.length ? si : 0];
  const lineCache = React.useRef(new Map<string, Dir.CapLine[]>());
  if (!scene) return <AbsoluteFill style={{ background: C.canvas, fontFamily: F.ui, alignItems: "center", justifyContent: "center", fontSize: 40 }}>no assembly loaded</AbsoluteFill>;
  const turn = findIn(scene.turns, frame);
  const plan = plans[si];
  const prevPlan = si > 0 ? plans[si - 1] : null;
  const st = scene.stage ?? {};
  const sf = frame - scene.start_f;

  // camera: meme / reaction punches and the flashback shake
  const cam = Dir.camAt(allFx, frame, st.shake ? scene.start_f : null, fps);

  // phone: only in demo scenes, alternating sides; slides in at the start and out at the end
  const demo = scene.kind === "demo" && scene.ui_on_screen;
  const side = plan.phone;
  const inP = sp(sf / fps, HEAVY);
  const outP = easeInOutCubic((frame - (scene.end_f - 22)) / 22);
  const phoneX = side === "left" ? 96 - (1 - inP) * 620 - outP * 620 : 1920 - 96 - PHONE_PX.w + (1 - inP) * 620 + outP * 620;
  const taps = st.taps ?? [];
  const plp = a.plp ?? null;

  // chips and callouts live in the column the phone leaves free
  const col = Dir.chipColumn(side);
  const chips = st.chips ?? [];
  const callouts = st.callouts ?? [];
  const D = Math.max(1, scene.end_f - scene.start_f);
  const calloutAt = (k: number) => scene.start_f + D * (0.14 + (0.78 * k) / Math.max(1, callouts.length));
  let callIdx = -1;
  callouts.forEach((_, k) => { if (frame >= calloutAt(k)) callIdx = k; });

  // bare captions: ONE line at a time, in the area the phone and the chips leave free
  const capArea = side === "left" ? { x: 560, w: 1300 } : side === "right" ? { x: 60, w: 1290 } : chips.length ? { x: 100, w: 1180 } : { x: 120, w: 1680 };
  let line: Dir.CapLine | null = null;
  if (turn) {
    const key = `${turn.id}:${capArea.w}`;
    let lines = lineCache.current.get(key);
    if (!lines) {
      const words: Dir.CapWord[] = turn.phrases.flatMap((p) => p.words.map((w) => ({ te: w.te ?? "", roman: w.roman, start_f: w.start_f, end_f: w.end_f })));
      lines = Dir.captionLines(words, capArea.w - 20, BASE_PX + 6, turn.end_f);
      lineCache.current.set(key, lines);
    }
    line = Dir.lineAt(lines, frame, 6);
  }

  // who is drawn: this scene's cast, plus the actors of the scene before while they walk out
  const drawn: ActorId[] = [...plan.present];
  if (prevPlan && sf < 40) prevPlan.present.forEach((x) => { if (!drawn.includes(x)) drawn.push(x); });
  const look: Look = st.flashback ? { tint: "sepia(0.5) saturate(0.75) contrast(1.06) brightness(0.98)", opacity: 1 } : { opacity: 1 };

  const audioFile = a.mix_track?.file ?? a.voice_track?.file;
  const shot = scene.shot;

  return (
    <AbsoluteFill style={{ fontFamily: F.ui }}>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
      <StageBackground t={t} />

      <AbsoluteFill style={{ transform: `translate(${cam.dx}px, ${cam.dy}px) scale(${cam.scale})`, transformOrigin: "50% 55%" }}>
        {/* the open floor: characters side by side, soft ground shadows, no boxes */}
        {drawn.map((ac) => (
          <ActorView key={ac} actor={ac} a={a} scene={scene} si={si} plans={plans} frame={frame} fps={fps} turnNow={turn} byActor={byActor} look={look} />
        ))}
        {st.flashback ? (
          <div style={{ position: "absolute", left: 40, top: 70, fontFamily: F.uiTech, fontWeight: 700, fontSize: 22, letterSpacing: 6, color: "#7A4B1E", opacity: 0.8 * clamp01(sf / 10) }}>FLASHBACK</div>
        ) : null}

        {/* the phone, alternating left / right */}
        {demo && side && sf < D ? (
          <div style={{ position: "absolute", left: phoneX, top: PH_Y, width: PHONE_PX.w, height: PHONE_PX.h }}>
            <div style={{ width: PHONE_PX.w / PHONE_SCALE, height: PHONE_PX.h / PHONE_SCALE, transformOrigin: "0 0", transform: `scale(${PHONE_SCALE})`, translate: `0px ${drift(t, "ph", 3)}px` }}>
              <PhoneBody>
                {shot.kind === "capture" ? (
                  <OffthreadVideo src={staticFile(shot.file)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <PhoneScreen cfg={st.phone ?? { view: "editor" }} frame={frame} start={scene.start_f} end={scene.end_f} taps={taps} slots={plp?.slots} container={plp?.container} />
                )}
              </PhoneBody>
            </div>
            {shot.kind !== "capture" ? (
              <div style={{ position: "absolute", left: 0, right: 0, top: PHONE_PX.h + 6, textAlign: "center", fontFamily: F.mono, fontSize: 11, letterSpacing: 1.1, color: "rgba(17,17,20,0.42)", opacity: 1 - outP }}>{PHONE_NOTE}</div>
            ) : null}
          </div>
        ) : null}

        {/* side callout card (above the chips) and the white feature chips */}
        {demo && callIdx >= 0 ? <CalloutCard key={`${scene.id}-${callIdx}`} n={callIdx + 1} text={callouts[callIdx].text} at={calloutAt(callIdx)} frame={frame} fps={fps} x={col.x} y={52} w={col.w} /> : null}
        {chips.map((c) => (
          <FeatureChip key={`${scene.id}-${c.index}`} text={c.text} start={c.start_f} end={c.end_f} frame={frame} fps={fps} x={col.x} y={Dir.chipTop(c.index)} w={col.w} fromRight={side !== "right"} />
        ))}

        {/* meme and b-roll cards */}
        {memes.filter((m) => frame >= m.start_f && frame <= m.end_f + 10).map((m) => <MemeCard key={m.turn} m={m} frame={frame} fps={fps} />)}
        {brolls.filter((b) => frame >= b.start_f && frame <= b.end_f + 12).map((b, i) => <BrollCard key={`${b.kind}-${i}`} b={b} frame={frame} fps={fps} x={side === "left" ? 1000 : side === "right" ? 60 : 520} w={880} />)}

        {/* bare kinetic caption: one line */}
        {line ? <CaptionLine key={`${turn?.id}-${line.start_f}`} line={line} frame={frame} fps={fps} x={capArea.x} w={capArea.w} /> : null}
      </AbsoluteFill>

      {cam.flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${0.55 * cam.flash})` }} /> : null}

      {a.mode === "draft" ? (
        <>
          <div style={{ position: "absolute", left: 28, top: 20, fontFamily: F.mono, fontSize: 14, letterSpacing: 1.2, color: "rgba(17,17,20,0.38)" }}>DRAFT PREVIEW · {a.episode}</div>
          {turn ? (
            <div style={{ position: "absolute", left: 28, bottom: 18, fontFamily: F.mono, fontSize: 13, color: "rgba(17,17,20,0.4)" }}>{turn.id} · {turn.actor} · {turn.voice} · {turn.emotion_tag}{st.rasa ? ` · ${st.rasa}` : ""}</div>
          ) : null}
        </>
      ) : null}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(frame / a.total_frames) * 100}%`, background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})` }} />
    </AbsoluteFill>
  );
};
