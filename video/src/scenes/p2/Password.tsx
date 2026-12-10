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
      <NoteIt t={t} at={rel(seg, PW_T.pause1)} />
    </AbsoluteFill>
  );
};

export const Pw1Hold: React.FC<{ seg: Segment }> = ({ seg }) => {
  const t = segT(seg, useCurrentFrame());
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <PwP2 t={t + 30} p={{ part: "2A", at: 0, typeAt: 0 }} />
      <NoteIt t={t + 30} at={0} />
    </AbsoluteFill>
  );
};

export const Pw2: React.FC<{ seg: Segment }> = ({ seg }) => {
  const t = segT(seg, useCurrentFrame());
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <PwP2 t={t} p={{ part: "2B", at: 0, typeAt: Math.max(0.3, rel(seg, PW_T.shown2)) }} />
      <JoinHint t={t} at={rel(seg, PW_T.kalipi)} noSpaceAt={rel(seg, PW_T.space)} />
    </AbsoluteFill>
  );
};

export const Pw2Hold: React.FC<{ seg: Segment }> = ({ seg }) => {
  const t = segT(seg, useCurrentFrame());
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <PwP2 t={t + 30} p={{ part: "2B", at: 0, typeAt: 0 }} />
      <JoinHint t={t + 30} at={0} noSpaceAt={0} y={630} />
      <NoteIt t={t + 30} at={0} y={760} />
    </AbsoluteFill>
  );
};
