// Part 2 master, password segments (agent B, 10 Dec 2026): p2-pw1 (card 2A, voice), p2-pw1-hold (6 s, no voice), p2-pw2 (card 2B +
// the join hint, voice), p2-pw2-hold (6 s, no voice). The card is PlpMaster's own PwP2 (imported, never edited): the half comes ONLY
// from getInputProps().pw at render time (--props=<folder outside the repo>/props.json); without it the card shows bullets and the
// red PLACEHOLDER chip. Nothing here reads, stores, logs or alters a password half.
// The holds keep the card up with a calm, countdown-free NOTE IT DOWN cue (a slow breathing pill), music + SFX only.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { C, F } from "../../engine/tokens";
import { clamp01, lerp, springHz } from "../../engine/motion";
import { PwP2 } from "../PlpMaster";
import { PhoneChassis } from "../../engine/PhoneChassis";
import { RecScreen } from "./EditKit";
import { FPS, masterWords, type Segment } from "./clock";

const TURMERIC = "#E5A500";
const ui = (size: number, weight = 700, ls = 2): React.CSSProperties => ({ fontFamily: F.uiTech, fontWeight: weight, fontSize: size, letterSpacing: ls, lineHeight: 1 });

const wordAt = (beat: number, word: string) => {
  const x = masterWords(beat).find((w) => w.w.replace(/[.,!?]/g, "").toLowerCase() === word.toLowerCase());
  if (!x) throw new Error(`Password: ${word} not in beat ${beat}`);
  return x.ms;
};
// master seconds of the words the pills follow
export const PW_T = {
  shown1: wordAt(5, "kanipistunnadi"),
  pause1: wordAt(5, "Pause"),
  shown2: wordAt(7, "kanipistunnadi"),
  kalipi: wordAt(7, "kalipi"),
  space: wordAt(7, "space"),
};

/** NOTE IT DOWN: pencil + note pill, a slow breathing scale (no countdown) */
const NoteIt: React.FC<{ t: number; at: number; y?: number }> = ({ t, at, y = 650 }) => {
  if (t < at) return null;
  const s = springHz(t - at, 2.2, 0.6);
  const breathe = 1 + 0.025 * Math.sin((t - at) * 2.2);
  return (
    <div style={{ position: "absolute", left: 960, top: y, transform: `translate(-50%, 0) scale(${lerp(0.7, 1, s) * breathe})`, opacity: clamp01((t - at) / 0.12),
      height: 84, padding: "0 38px 0 26px", borderRadius: 42, background: "#FFFFFF", border: `3px solid ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18,
      boxShadow: `0 5px 0 ${C.ink}, 0 18px 30px rgba(17,17,20,0.22)`, whiteSpace: "nowrap" }}>
      <svg width={52} height={52} viewBox="0 0 100 100" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
        <rect x={14} y={16} width={54} height={70} rx={8} fill="#FFFFFF" />
        <path d="M26 36 H54 M26 50 H50 M26 64 H42" />
        <path d="M84 22 L58 74 L50 80 L52 70 L78 18 Z" fill={TURMERIC} />
      </svg>
      <span style={{ fontFamily: F.display, fontSize: 56, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>NOTE IT DOWN</span>
    </div>
  );
};

/** card 2B's join hint: "TYPE BOTH PARTS TOGETHER · NO SPACE" (NO SPACE on deep turmeric) */
const JoinHint: React.FC<{ t: number; at: number; noSpaceAt: number; y?: number }> = ({ t, at, noSpaceAt, y = 640 }) => {
  if (t < at) return null;
  const s = springHz(t - at, 2.2, 0.6);
  const ns = springHz(t - noSpaceAt, 2.6, 0.5);
  return (
    <div style={{ position: "absolute", left: 960, top: y, transform: `translate(-50%, ${(1 - s) * 18}px)`, opacity: clamp01((t - at) / 0.12),
      display: "flex", alignItems: "center", gap: 16, whiteSpace: "nowrap" }}>
      <div style={{ height: 84, padding: "0 30px", borderRadius: 42, background: "#FFFFFF", border: `3px solid ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 14,
        boxShadow: `0 5px 0 ${C.ink}, 0 18px 30px rgba(17,17,20,0.20)` }}>
        <span style={{ fontFamily: F.display, fontSize: 52, lineHeight: 1, color: C.ink, letterSpacing: 1.2 }}>2A + 2B</span>
        <span style={{ width: 2, height: 44, background: "rgba(17,17,20,0.25)" }} />
        <span style={ui(30, 700, 2.5)}>TYPE BOTH PARTS TOGETHER</span>
      </div>
      {t >= noSpaceAt ? (
        <div style={{ height: 84, padding: "0 28px", borderRadius: 20, background: TURMERIC, border: `3px solid ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center",
          boxShadow: `0 5px 0 ${C.ink}, 0 18px 30px rgba(17,17,20,0.20)`, transform: `scale(${ns})` }}>
          <span style={{ fontFamily: F.display, fontSize: 56, lineHeight: 1, color: C.ink, letterSpacing: 1.5 }}>NO SPACE</span>
        </div>
      ) : null}
    </div>
  );
};

const segT = (seg: Segment, frame: number) => frame / FPS;
const rel = (seg: Segment, master: number) => master - seg.start_f / FPS;

export const Pw1: React.FC<{ seg: Segment }> = ({ seg }) => {
  const t = segT(seg, useCurrentFrame());
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <PwP2 t={t} p={{ part: "2A", at: 0, typeAt: Math.max(0.3, rel(seg, PW_T.shown1)) }} />
      <NoteIt t={t} at={rel(seg, PW_T.pause1)} y={596} />
    </AbsoluteFill>
  );
};

export const Pw1Hold: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = segT(seg, f);
  const card = holdCardOpacity(f);
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      {card > 0 ? (
        <AbsoluteFill style={{ opacity: card }}>
          <PwP2 t={t + 30} p={{ part: "2A", at: 0, typeAt: 0 }} />
          <NoteIt t={t + 30} at={0} />
        </AbsoluteFill>
      ) : null}
      <HoldBroll f={f} spec={HOLD1} />
    </AbsoluteFill>
  );
};

export const Pw2: React.FC<{ seg: Segment }> = ({ seg }) => {
  const t = segT(seg, useCurrentFrame());
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <PwP2 t={t} p={{ part: "2B", at: 0, typeAt: Math.max(0.3, rel(seg, PW_T.shown2)) }} />
      <JoinHint t={t} at={rel(seg, PW_T.kalipi)} noSpaceAt={rel(seg, PW_T.space)} y={596} />
    </AbsoluteFill>
  );
};

export const Pw2Hold: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = segT(seg, f);
  const card = holdCardOpacity(f);
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      {card > 0 ? (
        <AbsoluteFill style={{ opacity: card }}>
          <PwP2 t={t + 30} p={{ part: "2B", at: 0, typeAt: 0 }} />
          <JoinHint t={t + 30} at={0} noSpaceAt={0} y={630} />
          <NoteIt t={t + 30} at={0} y={760} />
        </AbsoluteFill>
      ) : null}
      <HoldBroll f={f} spec={HOLD2} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ v3 hold B-roll (owner, 11 Dec 2026)
// "Trim Password 1 and Password 2 to 1.5-2.0 s each ... pack the freed seconds with real PixelLab screen recordings": the card stays
// exactly 2.0 s (frames 0-119), a 0.25 s crossfade (120-135), then 3.75 s of his REAL recording in the PhoneChassis with 3 turmeric
// callout pills timed to what the footage shows. Windows (config/p2-recording-segments.json), never used elsewhere in the master:
//   hold 1  A 236.0 s, 3x (A09: zoom 214 % -> 354 % -> 500 % into the festival cells, then the layers panel)
//   hold 2  B 324.0 s, 3x (B10: layers panel of the festival rows -> edit -> the text dialog with the keyboard typing a row value)
const CARD_F = 120; // 2.0 s
const XF = 15; // 0.25 s
const holdCardOpacity = (f: number) => 1 - clamp01((f - CARD_F) / XF);
type HoldSpec = { file: string; src: number; rate: number; pills: Array<{ at: number; text: string; value?: string }>; tag: string };
const HOLD1: HoldSpec = {
  file: "screen-20261209-221241.mp4", src: 236.0, rate: 3, tag: "REAL PIXELLAB · AUGUST SHEET",
  pills: [
    { at: 2.35, text: "ZOOM", value: "214%" },
    { at: 4.0, text: "4K DETAIL", value: "500%" },
    { at: 5.5, text: "EVERY CELL A", value: "LAYER" },
  ],
};
const HOLD2: HoldSpec = {
  file: "screen-20261209-222020.mp4", src: 324.0, rate: 3, tag: "REAL PIXELLAB · TEXT LAYERS",
  pills: [
    { at: 2.35, text: "UNLOCKED", value: "ROWS" },
    { at: 3.9, text: "TAP", value: "EDIT" },
    { at: 4.6, text: "TYPE YOUR", value: "TEXT" },
  ],
};
/** hold-frame (segment frames) at which a HOLD cue fires; exported for the cue notes */
export const HOLD_BROLL_AT_S = CARD_F / FPS;

const HoldBroll: React.FC<{ f: number; spec: HoldSpec }> = ({ f, spec }) => {
  if (f < CARD_F - 2) return null;
  const t = f / FPS;
  const fade = clamp01((f - CARD_F) / XF);
  const enter = springHz(t - CARD_F / FPS, 1.6, 0.7);
  const recFrom = CARD_F; // the footage starts under the crossfade
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <PhoneChassis x={700} y={548} tiltDeg={16} tiltX={2} entryFrame={CARD_F} entryDur={30} statusTone="dark" statusTime="10:24">
        <div style={{ position: "absolute", inset: 0, background: "#000" }}>
          <RecScreen clip={{ file: spec.file, from: recFrom, to: 400, src: spec.src, rate: spec.rate }} />
        </div>
      </PhoneChassis>
      {/* kicker tag over the callout column */}
      <div style={{ position: "absolute", left: 1080, top: 250 + (1 - enter) * 30, opacity: clamp01(enter * 1.5), height: 54, padding: "0 26px", borderRadius: 27, background: "#FFFFFF",
        border: `2.5px solid ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap", boxShadow: "0 3px 0 rgba(17,17,20,0.9), 0 14px 24px rgba(17,17,20,0.16)" }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: "#D92D20", opacity: 0.6 + 0.4 * Math.sin(t * 6) }} />
        <span style={ui(26, 700, 3)}>{spec.tag}</span>
      </div>
      {spec.pills.map((p, i) => {
        if (t < p.at) return null;
        const s = springHz(t - p.at, 2.4, 0.5);
        return (
          <div key={i} style={{ position: "absolute", left: 1080, top: 360 + i * 150, transform: `translateX(${(1 - s) * 60}px) scale(${lerp(0.8, 1, s)})`, transformOrigin: "0% 50%",
            opacity: clamp01((t - p.at) / 0.1), display: "flex", alignItems: "center", gap: 16, whiteSpace: "nowrap" }}>
            <svg width={64} height={24} viewBox="0 0 64 24"><path d="M60 12 H8 M18 3 L6 12 L18 21" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div style={{ height: 96, padding: "0 30px", borderRadius: 24, background: "#FFFFFF", border: `3px solid ${C.ink}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18,
              boxShadow: `0 5px 0 ${C.ink}, 0 18px 30px rgba(17,17,20,0.18)` }}>
              <span style={ui(34, 700, 3)}>{p.text}</span>
              {p.value ? (
                <span style={{ padding: "6px 18px 8px", borderRadius: 16, background: TURMERIC, boxShadow: `0 0 0 2.5px ${C.ink}`, fontFamily: F.display, fontSize: 52, lineHeight: 1, color: C.ink, letterSpacing: 1 }}>{p.value}</span>
              ) : null}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
