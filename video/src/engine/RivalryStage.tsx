// Rivalry / tutorial episode stage, v2 (owner's "unified master overhaul", 15 Dec 2026). Driven by engine/rivalry/assemble.py's assembly.json.
//
// v1.9.0 (owner's "final hard-fail production build", 17 Dec 2026): the cast is AMBIENT (engine/autodynamic/AmbientActor.tsx): no card, border, frame, shadow or focus ring; the
// speaker at opacity 0.30, silent listeners at 0.16, on the BACKGROUND layer (z below every foreground element: AutoStageDirector.Z). The foreground is the presentation: the six real
// calendar sheets (SheetShowcase: hero / strip / fan), phone, chat bubble, receipt, Teardown, Tinycharts, white chips, meme pills (Telugu labels) and the bare captions. The
// v1.8.0 cards (CastCard.tsx), the spotlight veil and the orbit preview are no longer drawn (the orbit leaked the Build / Blocks tiles).
//
//  * Studio: off-white #F5F5F7, 56 px dot grid, 224 px "+" crosses, ONE glowing yellow "+" crosshair drifting node to node, a faint floor shade.
//  * Captions: BARE kinetic text (no card, no pill), strictly ONE line at a time, word-synced to the measured audio: base words #222 medium,
//    the key words of the line #111114 bold and larger with a scale-up on the beat.
//  * White feature chips (+ Zip File, + Lock Layers ...) pop up at the side exactly when the voice names the thing, never over the characters or
//    the phone (chipColumn / characterArea in engine/autodynamic/AutoStageDirector.ts).
//  * Characters stand on an open floor (no boxes, no borders) with soft ground shadows, side by side: the speaker at 100 %, listeners at 85 %,
//    listeners have Tom-and-Jerry antics, a listener about to interrupt leans in at 60 % of the clause, everybody jumps for joy at the finale.
//    v1.6.0: they are WHOLE-BODY photoreal plates (engine/autodynamic/RigPuppet.tsx, cut by scripts/make-plates.py): no drawn mouths, eyes or tears,
//    no layered arms. Speech and emotion are body language (a loudness-driven nod, lean and breath; a slump when he cries; Madam's three scolding
//    motions), plus a camera push-in on the speaker for the emotional beats. Madam is in the opening print shop only; the tutorial has Samba, with
//    Editor A and Chitti listening at the side.
//  * v1.6.0 engine modules (engine/autodynamic): Factory (the living isometric print shop, opening and closing scenes), Teardown (exploded .plp layers),
//    Tinycharts (hand-drawn price / time chart), SeeCodeFlow (workflow diagram), ShopCards (client chat, thermal receipt) and EffectOverlays
//    (spotlight, todo, apple-toggles, glass-widgets, orbit, match-cut). All are original implementations of the named patterns.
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
import { PhoneBody, PhoneScreen, PHONE_PX, PHONE_SCALE, type HintInfo, type PhoneCfg, type SlotInfo, type TapInfo } from "./PixelPhone";
import { AmbientActor } from "../../engine/autodynamic/AmbientActor";
import { SheetShowcase, type SheetRun } from "../../engine/autodynamic/SheetShowcase";
import { Factory } from "../../engine/autodynamic/Factory";
import { ExplodedLayers } from "../../engine/autodynamic/Teardown";
import { CompareChart } from "../../engine/autodynamic/Tinycharts";
import { WorkflowDiagram } from "../../engine/autodynamic/SeeCodeFlow";
import { OrderChat, ThermalReceipt } from "../../engine/autodynamic/ShopCards";
import { DateWarn, ZipBurst, type DateWarnInfo, type ZipBurstInfo } from "../../engine/autodynamic/MicroGraphics";
import { EndScreen, type Finale } from "../../engine/autodynamic/EndScreen";
import { AppleToggles, GlassWidgets, MatchCutVeil, TodoList } from "../../engine/autodynamic/EffectOverlays";
import * as Dir from "../../engine/autodynamic/AutoStageDirector";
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
export type SMeme = { pattern: number; title: string; label?: string; category?: string; turn: string; start_f: number; end_f: number; fx?: Dir.CamFx[] };
export type SBroll = { kind: "price_vs_free" | "zoom_split" | "order_chat" | "receipt" | "exploded_layers" | "workflow" | "chart_compare"; start_f: number; end_f: number };
export type SToggle = { label: string; turn: string; word?: string; start_f: number };
export type SMatchCut = { text: string; turn: string; word?: string; start_f: number };
export type StageInfo = {
  rasa?: string; chips?: SChip[]; taps?: TapInfo[]; phone?: PhoneCfg; phone_side?: "left" | "right"; callouts?: { target: string; text: string }[];
  meme?: SMeme; broll?: SBroll[]; flashback?: boolean; shake?: boolean; enter?: string; celebrate?: boolean; action?: string; highlight?: string[];
  cycle_sheets?: boolean; floor?: string; head?: string;
  scold?: Dir.ScoldKind; effects?: string[]; toggles?: SToggle[]; match_cut?: SMatchCut;
  comfort?: string;                                       // v1.7.0: the actor who stands beside Editor A with a hand on his shoulder
  walk?: string;                                          // v1.7.0: this actor walks forward from the counter during the first seconds of the scene
  cam?: { kind: Dir.ShotKind; focus?: string };            // v1.7.0: shot override (otherwise planned from the scene: scolds / crying = close, comfort = two-shot)
  sheets?: "hero" | "strip" | "fan";                        // v1.9.0: which showcase mode of the six calendar sheets this scene belongs to (planned into sheet_runs)
  preroll?: boolean;                                        // v2.0.0: a situation scene keeps the NEXT demo's phone on screen from its first frame (no empty dot grid while the problem is told)
  hints?: HintInfo[];                                       // v2.0.0: rings / warn / ok / info boxes on the phone, each locked to a spoken word
  zip_burst?: ZipBurstInfo;                                 // v2.0.0: S02S micro-graphic (locked ZIP box bursting into six .plp cards)
  date_warn?: DateWarnInfo;                                 // v2.0.0: S04S micro-graphic (red wobbling date box snapping to a green lock)
  no_sting?: boolean;                                       // v2.0.0: no rasa sting under this scene (audio_mix.py; the v1.9.0 bibhatsa sting was heard as a laugh at 00:54)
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
  sheet_runs?: SheetRun[];
  finale?: Finale | null;                                    // v2.0.0: the 6-sheet end screen with the three call-to-action badges (assemble.py plan_finale)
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
                color: big ? INK : BASE_INK, scale: `${1 + (big ? 0.26 : 0.08) * (1 - pop)}`, transformOrigin: "0% 78%",
                textShadow: "0 0 26px rgba(245,245,247,1), 0 0 12px rgba(245,245,247,0.95), 0 2px 0 rgba(245,245,247,0.9)",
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

const MemeIcon: React.FC<{ pattern: number; size?: number }> = ({ pattern, size = 118 }) => {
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
  return <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>{body}</svg>;
};

/** v2.0.0 (owner, 18 Dec 2026): the pill shows ONLY the Telugu punchline (the robotic "MEME REACTION #n" prefix is gone), is 22 % shorter (it ended at y 170 and touched the print
 * shop's "PRINT SHOP" sign at 00:17) and is centred in the area the phone leaves free (`area`), never over the phone. Its bottom edge stays above y 140 (tested). */
export const MEME_PILL = { top: 16, icon: 82, padY: 11 } as const;
const MemeCard: React.FC<{ m: SMeme; frame: number; fps: number; area: { x: number; w: number } }> = ({ m, frame, fps, area }) => {
  const u = (frame - m.start_f) / fps;
  if (u < 0 || frame > m.end_f + 10) return null;
  const p = sp(u, UI);
  const out = 1 - clamp01((frame - m.end_f) / 10);
  // the label is a short Telugu line (script, Noto Sans Telugu, OFL) in a pill that sits in the top band, clear of the sheets (y 214+), the phone and the captions
  return (
    <div data-meme-pill="1" style={{ position: "absolute", left: area.x, width: area.w, top: MEME_PILL.top, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: `${MEME_PILL.padY}px 30px ${MEME_PILL.padY}px 20px`, maxWidth: area.w - 40, borderRadius: 28, background: "#FFFFFF", border: "1.5px solid rgba(17,17,20,0.09)", boxShadow: "0 18px 38px -16px rgba(17,17,20,0.36), 0 5px 12px rgba(17,17,20,0.12)", opacity: clamp01(u / 0.1) * out, scale: `${0.6 + 0.4 * p}`, rotate: `${-1.5 + (1 - p) * -6}deg`, transformOrigin: "50% 60%" }}>
        <MemeIcon pattern={m.pattern} size={MEME_PILL.icon} />
        <div style={{ fontFamily: `${F.te}, ${F.ui}, "DejaVu Sans", sans-serif`, fontWeight: 800, fontSize: 38, letterSpacing: 0, color: INK, lineHeight: 1.3 }}>{m.label ?? m.title}</div>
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
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: "#8A8A93" }}>BLURRY SCREENSHOT</div>
          <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 40, color: "#6B6B73", lineHeight: 1.02, whiteSpace: "nowrap" }}>400% zoom</div>
        </div>
      </div>
      <div style={{ width: 8, background: `linear-gradient(180deg, ${C.accent}, ${C.accentGold})` }} />
      <div style={{ flex: 1, background: "#FFF8EC", display: "flex", alignItems: "center", padding: "0 26px", gap: 22 }}>
        <div style={{ width: 84, height: 84, flex: "none", borderRadius: 10, border: `3px solid ${C.accent}`, display: "grid", placeItems: "center", fontFamily: F.ui, fontWeight: 800, fontSize: 44, color: INK, background: "#FFFFFF" }}>Aa</div>
        <div>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: C.accent }}>REAL 4K ULTRA PNG</div>
          <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 31, color: INK, lineHeight: 1.04, whiteSpace: "nowrap" }}>4500 x 6000 px</div>
          <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 21, color: "#5A5A63", whiteSpace: "nowrap" }}>300 DPI · print clarity</div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ the cast: ambient silhouettes on the background layer */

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
    // v2.0.0: a situation scene with `preroll` keeps the NEXT demo's phone on its side from its first frame (the cast stands where the demo will put it, so nothing jumps at the cut)
    const nxt = a.scenes[a.scenes.indexOf(s) + 1];
    const phone = s.kind === "demo" && s.ui_on_screen ? (s.stage?.phone_side ?? "left")
      : s.stage?.preroll && nxt?.kind === "demo" && nxt.ui_on_screen ? (nxt.stage?.phone_side ?? "left") : null;
    const chips = !phone && (s.stage?.chips?.length ?? 0) > 0;
    // the chat bubble and the receipt need the upper right of the opening scene free
    const inserts = !phone && (s.stage?.broll ?? []).some((b) => b.kind === "order_chat" || b.kind === "receipt");
    return { present, x: Dir.ambientPositions(present, s.stage?.sheets, phone, chips, inserts), phone };
  });
};

/** The turn being spoken at `frame` (or, between turns of one scene, the one that just ended). */
const speakerOf = (scene: SScene, frame: number): STurn | undefined => scene.turns.find((tr) => frame >= tr.start_f && frame < tr.end_f) ?? [...scene.turns].reverse().find((tr) => tr.start_f <= frame);

const ENTER_S = 0.9;
const POSE_FADE_S = 0.32;   // a pose change is a soft cross-fade, never a hard cut

/** One character as an ambient silhouette (v1.9.0). Position: glides between scenes, slides in from its side when it arrives, slides out when it leaves. Opacity: smooth
 * between the listener value (0.16) and the speaker value (0.30), synced to the measured voice (Dir.ambientOpacity); nothing else may raise it. */
const ActorView: React.FC<{
  actor: ActorId; scene: SScene; si: number; plans: Plan[]; frame: number; fps: number; poses: Record<string, { start_f: number; pose: string }[]>;
  turnNow: STurn | undefined; byActor: Record<string, STurn[]>;
}> = ({ actor, scene, si, plans, frame, fps, poses, turnNow, byActor }) => {
  const t = frame / fps;
  const plan = plans[si];
  const prev = si > 0 ? plans[si - 1] : null;
  const curX = plan.x[actor];
  const prevX = prev ? prev.x[actor] : undefined;
  const sf = frame - scene.start_f;
  const glide = Dir.ss(sf / 36);
  const st = scene.stage ?? {};
  const W = Dir.AMBIENT.slot;
  let x: number;
  if (curX !== undefined) {
    if (prevX !== undefined || si === 0) {
      // the first scene: Editor A slides in from the left edge (he walks in to the print shop counter)
      if (si === 0 && st.walk === actor) x = lerp(-W, curX, Dir.ss(sf / (ENTER_S * fps * 1.6)));
      else x = lerp(prevX ?? curX, curX, glide);
    } else {
      // somebody arriving: from the edge they will stand nearest to (Editor A from the left, everyone else from the right)
      const others = Object.entries(plan.x).filter(([k]) => k !== actor).map(([, v]) => v);
      const fromRight = actor !== "A" && (others.length ? curX >= Math.min(...others) : true);
      const from = fromRight ? 1920 + W : -W;
      const secs = st.scold === "aggressive" && actor === "F" ? 0.55 : ENTER_S;
      x = lerp(from, curX, Dir.ss(sf / (secs * fps)));
    }
  } else {
    const from = prevX ?? 960;
    x = lerp(from, from < 960 ? -W : 1920 + W, Dir.ss(sf / 36));
  }

  // who speaks: smooth 0..1 (it eases in 8 frames before the first word and out over 10 frames after the last)
  const turns = byActor[actor] ?? [];
  let w = 0;
  for (const tr of turns) w = Math.max(w, Dir.ss((frame - (tr.speech_start_f - 8)) / 8) * (1 - Dir.ss((frame - (tr.speech_end_f - 2)) / 10)));
  const speakingTurn = turns.find((tr) => frame >= tr.start_f && frame < tr.end_f && frame <= tr.speech_end_f + 4);
  const level = speakingTurn ? Math.pow(speakingTurn.envelope[frame - speakingTurn.start_f] ?? 0, 0.55) : 0;
  const here = speakerOf(scene, frame);
  const scolding = !!st.scold && here?.actor === "F";

  // listeners' antics (Tom and Jerry nudge / slip / jump) and the finale's hops: translations and scales only
  let pose: Dir.Pose = Dir.NEUTRAL;
  if (speakingTurn === undefined && turnNow && turnNow.actor !== actor && curX !== undefined && !scolding) {
    const plan2 = Dir.planAntic(scene.id, actor, turnNow.id);
    const sx0 = plan.x[turnNow.actor] ?? x;
    const s0 = turnNow.speech_start_f + plan2.at * (turnNow.speech_end_f - turnNow.speech_start_f);
    pose = Dir.anticPose(plan2.kind, (frame - s0) / (plan2.secs * fps), sx0 > x ? 1 : -1);
  }
  if (st.celebrate && curX !== undefined) {
    const k = Dir.ss((frame - scene.start_f - 20) / 30);
    const j = Dir.joyPose((frame - scene.start_f) / fps, "ABFS".indexOf(actor) * 0.23);
    pose = { dx: pose.dx, dy: pose.dy + j.dy * k * 0.6, rot: 0, sx: lerp(1, j.sx, k), sy: lerp(1, j.sy, k) };
  }
  let extraDx = 0, extraDy = 0, extraSx = 1, extraSy = 1;
  const tag = (speakingTurn ?? [...turns].reverse().find((tr) => tr.start_f <= frame) ?? turns[0])?.emotion_tag ?? "";
  if (tag === "SAD_HEARTBROKEN" && actor === "A") { extraDx += Math.sin(t * 13.5) * (1.6 + level * 2.4); extraDy += 6 + Math.sin(t * 2.2) * 1.5; extraSy *= 0.99; }
  if (st.scold && scene.turns.length) {
    const sp0 = here?.speech_start_f ?? scene.start_f;
    if (actor === "F" && speakingTurn) {
      const m = Dir.scoldMotion(st.scold, (frame - sp0) / fps, level, 1);
      extraDx += m.lunge * 0.5 + m.shakeX + m.lean * 2; extraSx *= m.sx; extraSy *= m.sy;
    } else if (actor === "A" && curX !== undefined && here?.actor === "F") {
      const f = Dir.flinch(st.scold, Math.pow(here.envelope[frame - here.start_f] ?? 0, 0.55)) * Dir.ss((frame - here.speech_start_f + 10) / 12);
      extraDx += -16 * f + Math.sin(t * 38) * 1.4 * f; extraSy *= 1 - 0.03 * f;
    }
  }
  const appear = curX === undefined ? 1 - Dir.ss((sf - 22) / 14) : 1;

  // pose cut-out (Chitti cycles his poses; humans keep their one clean pose), soft cross-fade at each new line
  const tl = poses[actor] ?? [{ start_f: -1e9, pose: "neutral" }];
  const pa = Dir.poseAt(tl, frame, Math.round(POSE_FADE_S * fps));
  return (
    <AmbientActor
      actor={actor} x={x} pose={pa} opacity={Dir.ambientOpacity(w, appear)}
      breath={Dir.breathScale(t, hash(actor) % 7, w)} dx={pose.dx + extraDx} dy={pose.dy + extraDy - (speakingTurn ? level * 3 : 0)} sx={pose.sx * extraSx} sy={pose.sy * extraSy}
    />
  );
};

/* ------------------------------------------------------------------ the stage */

const PH_Y = 75;
const findIn = <T extends { start_f: number; end_f: number }>(list: T[], f: number): T | undefined => list.find((x) => f >= x.start_f && f < x.end_f);

const shopOf = (sc: SScene | undefined) => sc?.stage?.floor === "shop";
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
  // the pose of each actor from each of his turns on (Chitti cycles a pool by emotion / scene; humans keep their one clean pose)
  const poses = React.useMemo(() => {
    const m: Record<string, { start_f: number; pose: string }[]> = {};
    (["A", "B", "S", "F"] as ActorId[]).forEach((ac) => {
      const ctx: Dir.PoseCtx[] = a.scenes.flatMap((sc) => sc.turns.filter((tr) => tr.actor === ac).map((tr) => ({ start_f: tr.start_f, tag: tr.emotion_tag ?? "", demo: sc.kind === "demo", celebrate: !!sc.stage?.celebrate })));
      m[ac] = Dir.poseTimeline(ac, ctx);
    });
    return m;
  }, [a]);
  // meme cards, b-roll cards and their camera punches may run past the end of the scene that starts them
  const memes = React.useMemo(() => a.scenes.flatMap((s) => (s.stage?.meme ? [s.stage.meme] : [])), [a]);
  const brolls = React.useMemo(() => a.scenes.flatMap((s, i) => (s.stage?.broll ?? []).map((b) => ({ ...b, si: i }))), [a]);
  const allFx = React.useMemo(() => memes.flatMap((m) => m.fx ?? []), [memes]);
  const si = Math.max(0, a.scenes.findIndex((s) => frame >= s.start_f && frame < s.end_f));
  const scene = a.scenes[si >= 0 && a.scenes.length ? si : 0];
  const lineCache = React.useRef(new Map<string, Dir.CapLine[]>());
  if (!scene) return <AbsoluteFill style={{ background: C.canvas, fontFamily: F.ui, alignItems: "center", justifyContent: "center", fontSize: 40 }}>no assembly loaded</AbsoluteFill>;
  const turn = findIn(scene.turns, frame);
  const plan = plans[si];
  const prevPlan = si > 0 ? plans[si - 1] : null;
  const prevScene = si > 0 ? a.scenes[si - 1] : undefined;
  const st = scene.stage ?? {};
  const sf = frame - scene.start_f;

  // camera: only the meme / reaction punches and the shake of a scolding (v1.8.0: the cards are already waist-up, so there is no world pan / zoom)
  const cam = Dir.camAt(allFx, frame, st.shake ? scene.start_f : null, fps);

  // phone: only in demo scenes, alternating sides; slides in at the start and out at the end
  const demo = scene.kind === "demo" && scene.ui_on_screen;
  const side = plan.phone;
  // v2.0.0: a preroll situation scene shows the next demo's phone; the demo that follows keeps it where it is (no second slide-in) and slides it out at its own end
  const nextScene = a.scenes[si + 1];
  const prerollNext = !!st.preroll && nextScene?.kind === "demo" && !!nextScene.ui_on_screen ? nextScene : null;
  const phoneScene = demo ? scene : prerollNext;
  const heldFromPreroll = demo && !!prevScene?.stage?.preroll && prevPlan?.phone === side;
  const inP = heldFromPreroll ? 1 : sp(sf / fps, HEAVY);
  const outP = demo ? easeInOutCubic((frame - (scene.end_f - 22)) / 22) : 0;
  const phoneX = side === "left" ? 96 - (1 - inP) * 620 - outP * 620 : 1920 - 96 - PHONE_PX.w + (1 - inP) * 620 + outP * 620;
  const plp = a.plp ?? null;

  // chips and callouts live in the column the phone leaves free
  const col = Dir.chipColumn(side);
  const chips = st.chips ?? [];
  const callouts = st.callouts ?? [];
  const D = Math.max(1, scene.end_f - scene.start_f);
  const calloutAt = (k: number) => scene.start_f + D * (0.14 + (0.78 * k) / Math.max(1, callouts.length));
  let callIdx = -1;
  callouts.forEach((_, k) => { if (frame >= calloutAt(k)) callIdx = k; });
  const fx = new Set(st.effects ?? []);
  // v1.9.0: the workflow diagram owns the top band while it is up, so the callout card waits (it used to run under the diagram)
  const workflowOn = brolls.some((b) => b.kind === "workflow" && frame >= b.start_f && frame <= b.end_f + 12);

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

  // the shop floor: visible in the opening and the closing scenes, a soft 0.6 s fade at each end
  const shopK = shopOf(scene) ? (prevScene && !shopOf(prevScene) ? Dir.ss(sf / (0.6 * fps)) : 1) : prevScene && shopOf(prevScene) ? 1 - Dir.ss(sf / (0.6 * fps)) : 0;
  const shopRasa = shopOf(scene) ? st.rasa : prevScene?.stage?.rasa;

  // the area a meme pill is centred in: what the phone of its scene leaves free
  const memeAreaOf = (m: SMeme): { x: number; w: number } => {
    const i = a.scenes.findIndex((x) => m.start_f >= x.start_f && m.start_f < x.end_f);
    const ph = i >= 0 ? plans[i].phone : null;
    return ph === "left" ? { x: 560, w: 1300 } : ph === "right" ? { x: 60, w: 1290 } : { x: 0, w: 1920 };
  };
  // the end screen quiets the print-shop backdrop (its "PRINT SHOP" sign sits right of the heading)
  const finaleK = a.finale ? Dir.ss((frame - a.finale.start_f) / (0.5 * fps)) : 0;
  const audioFile = a.mix_track?.file ?? a.voice_track?.file;
  const shot = scene.shot;
  const sceneChips = chips.map((c) => ({ text: c.text, start_f: c.start_f, end_f: c.end_f }));
  const sheetRuns = a.sheet_runs ?? [];
  // the workers of the print-shop backdrop never walk behind an ambient actor (this scene's seats, and the last scene's while the actors still glide)
  const shopAvoid = [...Object.values(plans[si]?.x ?? {}), ...(si > 0 && frame - scene.start_f < 40 ? Object.values(plans[si - 1].x) : [])];

  return (
    <AbsoluteFill style={{ fontFamily: F.ui }}>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
      <AbsoluteFill style={{ zIndex: Dir.Z.studio }}><StageBackground t={t} /></AbsoluteFill>

      {/* the print shop, a quiet blurred backdrop in the opening and the closing scenes (layer: studio + 1) */}
      <AbsoluteFill style={{ zIndex: Dir.Z.shop, transform: `translate(${cam.dx}px, ${cam.dy}px) scale(${cam.scale})`, transformOrigin: "50% 50%" }}>
        {shopK > 0.01 ? <Factory frame={frame} fps={fps} rasa={shopRasa} opacity={shopK * 0.35 * (1 - 0.6 * finaleK)} avoid={shopAvoid} avoidHalf={Dir.AMBIENT.slot * 0.38} /> : null}
      </AbsoluteFill>

      {/* the cast: AMBIENT silhouettes on the BACKGROUND layer (zIndex below the floor fade and every foreground element). No box, border, ring or shadow (AmbientActor.tsx). */}
      <AbsoluteFill data-layer="cast" style={{ zIndex: Dir.Z.cast, transform: `translate(${cam.dx}px, ${cam.dy}px) scale(${cam.scale})`, transformOrigin: "50% 50%" }}>
        {drawn.map((ac) => (
          <ActorView key={ac} actor={ac} scene={scene} si={si} plans={plans} frame={frame} fps={fps} poses={poses} turnNow={turn} byActor={byActor} />
        ))}
      </AbsoluteFill>

      {/* the studio floor: the bottom 18 % fades into the light studio colour, so the bare black captions never sit on anything dark */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: Dir.CAPTION_FADE_H, zIndex: Dir.Z.floorFade, background: "linear-gradient(to top, #F5F5F7 0%, rgba(245,245,247,0.94) 42%, rgba(245,245,247,0) 100%)" }} />

      <AbsoluteFill data-layer="foreground" style={{ zIndex: Dir.Z.foreground, transform: `translate(${cam.dx}px, ${cam.dy}px) scale(${cam.scale})`, transformOrigin: "50% 55%" }}>
        {/* the six calendar sheets (hero / strip / fan): the presentation layer of the opening */}
        {sheetRuns.filter((r) => frame >= r.start_f - Math.round(0.2 * fps) && frame <= r.end_f + Math.round(0.6 * fps)).map((r) => <SheetShowcase key={`${r.mode}-${r.start_f}`} run={r} frame={frame} fps={fps} />)}

        {/* the phone, alternating left / right */}
        {phoneScene && side && sf < D ? (
          <div data-phone={demo ? "demo" : "preroll"} style={{ position: "absolute", left: phoneX, top: PH_Y, width: PHONE_PX.w, height: PHONE_PX.h }}>
            <div style={{ width: PHONE_PX.w / PHONE_SCALE, height: PHONE_PX.h / PHONE_SCALE, transformOrigin: "0 0", transform: `scale(${PHONE_SCALE})`, translate: `0px ${drift(t, "ph", 3)}px` }}>
              <PhoneBody>
                {phoneScene.shot.kind === "capture" ? (
                  <OffthreadVideo src={staticFile(phoneScene.shot.file)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <PhoneScreen cfg={phoneScene.stage?.phone ?? { view: "editor" }} frame={frame} start={phoneScene.start_f} end={phoneScene.end_f} taps={phoneScene.stage?.taps ?? []} hints={st.hints ?? []} slots={plp?.slots} container={plp?.container} />
                )}
              </PhoneBody>
            </div>
          </div>
        ) : null}

        {/* side callout card (above the chips), then the white feature chips or, with the todo effect, the same chips as a live checklist */}
        {demo && callIdx >= 0 && !workflowOn ? <CalloutCard key={`${scene.id}-${callIdx}`} n={callIdx + 1} text={callouts[callIdx].text} at={calloutAt(callIdx)} frame={frame} fps={fps} x={col.x} y={52} w={col.w} /> : null}
        {fx.has("todo") && demo ? (
          <TodoList items={sceneChips} frame={frame} fps={fps} sceneStart={scene.start_f} x={col.x} y={160} w={col.w} step={Dir.chipTop(1) - Dir.chipTop(0)} />
        ) : (
          chips.map((c) => <FeatureChip key={`${scene.id}-${c.index}`} text={c.text} start={c.start_f} end={c.end_f} frame={frame} fps={fps} x={col.x} y={Dir.chipTop(c.index)} w={col.w} fromRight={side !== "right"} />)
        )}
        {fx.has("toggles") && demo && (st.toggles?.length ?? 0) > 0 ? <AppleToggles items={st.toggles!.map((x) => ({ label: x.label, start_f: x.start_f }))} frame={frame} fps={fps} sceneStart={scene.start_f} x={col.x} y={620} w={col.w} /> : null}
        {fx.has("glass_widgets") ? (
          demo ? <GlassWidgets texts={["6 Designs", "12 Months", "4K PNG"]} frame={frame} fps={fps} sceneStart={scene.start_f} x={col.x} y={470} w={col.w} vertical /> : <GlassWidgets texts={["Rs 0 · FREE", "2 Mins", "6 Designs"]} frame={frame} fps={fps} sceneStart={scene.start_f} x={420} y={46} w={1080} />
        ) : null}

        {/* meme and b-roll cards */}
        {memes.filter((m) => frame >= m.start_f && frame <= m.end_f + 10).map((m) => <MemeCard key={m.turn} m={m} frame={frame} fps={fps} area={memeAreaOf(m)} />)}
        {brolls.filter((b) => frame >= b.start_f && frame <= b.end_f + 12).map((b, i) => {
          const bs = plans[b.si].phone;
          const px = bs === "left" ? 96 : 1920 - 96 - PHONE_PX.w;
          if (b.kind === "order_chat") return <OrderChat key={`${b.kind}-${i}`} frame={frame} start={b.start_f} end={b.end_f} fps={fps} x={Dir.INSERT_X + 120} y={86} />;
          if (b.kind === "receipt") return <ThermalReceipt key={`${b.kind}-${i}`} frame={frame} start={b.start_f} end={b.end_f} fps={fps} x={Dir.INSERT_X + 400} y={120} />;
          if (b.kind === "exploded_layers") return <ExplodedLayers key={`${b.kind}-${i}`} frame={frame} start={b.start_f} end={b.end_f} fps={fps} x={px - 4} y={PH_Y + 40} w={PHONE_PX.w + 8} h={PHONE_PX.h - 120} />;
          if (b.kind === "workflow") return <WorkflowDiagram key={`${b.kind}-${i}`} frame={frame} start={b.start_f} end={b.end_f} fps={fps} x={bs === "left" ? 570 : 50} y={30} w={1290} h={150} />;
          if (b.kind === "chart_compare") return <CompareChart key={`${b.kind}-${i}`} frame={frame} start={b.start_f} end={b.end_f} fps={fps} x={330} y={120} w={1260} h={610} />;
          return <BrollCard key={`${b.kind}-${i}`} b={b} frame={frame} fps={fps} x={bs === "left" ? 1000 : bs === "right" ? 60 : 520} w={880} />;
        })}

        {/* v2.0.0 micro-graphics of the situation scenes and the 6-sheet end screen */}
        {st.zip_burst ? <ZipBurst info={st.zip_burst} frame={frame} fps={fps} /> : null}
        {st.date_warn ? <DateWarn info={st.date_warn} frame={frame} fps={fps} /> : null}
        {a.finale ? <EndScreen finale={a.finale} frame={frame} fps={fps} /> : null}

        {/* match-cut: the keyword stays locked while the scene dissolves softly behind it */}
        {st.match_cut ? <MatchCutVeil text={st.match_cut.text} at={st.match_cut.start_f} frame={frame} fps={fps} x={960} y={470} /> : null}

        {/* bare kinetic caption: one line */}
        {line ? <CaptionLine key={`${turn?.id}-${line.start_f}`} line={line} frame={frame} fps={fps} x={capArea.x} w={capArea.w} /> : null}
      </AbsoluteFill>

      {cam.flash > 0 ? <AbsoluteFill style={{ zIndex: Dir.Z.flash, background: `rgba(255,255,255,${0.55 * cam.flash})` }} /> : null}

    </AbsoluteFill>
  );
};
