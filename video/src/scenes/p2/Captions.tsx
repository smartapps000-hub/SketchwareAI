// Part 2 master: ONE caption style for the whole video (brief section 4, Rule O section 4).
// - The owner's Tanglish words from props/p2-captions-master.json (via clock.masterWords), never retyped; revealed word by word
//   on their MASTER start time `ms` ("solid" mode: a word is full ink from its first visible frame, it only rises 8 px).
// - Ink #111114 on a near-white plate (rgba(250,250,252,0.94) + soft glow): >= 7:1 on every frame. Plates cut hard (no fade).
// - Bottom-left, inside the bottom third (plate bottom at y 930, left 112, at most 2 lines, max text width 770 px), clear of the
//   AiTechApp lockup; never shown inside hold / face / outro segments.
// - Key words grow 1.6x-2.2x and carry sparse turmeric / kumkum pills: table src/data/p2-caption-emphasis.json (v3, below).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import emphJson from "../../data/p2-caption-emphasis.json";
import { CAPTION_BEATS, FPS, SEGMENTS, masterWords, segAt, segById, type MasterWord } from "./clock";

const INK = "#111114";
const TURMERIC = "#E5A500";
export const CAP_LEFT = 112;
export const CAP_BOTTOM = 930; // plate's text block ends here (y)
export const CAP_MAXW = 800;

// phrase starts (word indices) where the owner's line has a natural break the auto rule would miss
const PHRASE_STARTS: Record<number, number[]> = {
  1: [0, 7, 13, 19, 24, 27, 32], // the hook's seven phrases A-G (P2Preview30)
  3: [0, 6, 12, 21], // beat 3 to "undi," (then automatic)
};
// v3 (owner's final directive, 11 Dec 2026): Part 1 pattern = setup words regular, key words LARGE. Each phrase lets at most two
// words grow 1.6x-2.2x (bold / bold-italic / Anton caps by role) and at most one carries a pill (deep turmeric #E5A500 with ink
// text, or kumkum #B60B15 with white text); never pills on two phrases in a row. The whole table lives in
// src/data/p2-caption-emphasis.json (one data file).
type Face = "display" | "boldItalic" | "bold";
type Emph = { rank: number; scale: number; face: Face; pill?: "turmeric" | "kumkum" };
const EMPH = emphJson as unknown as { base_sizes: number[]; words: Record<string, Emph> };
const KUMKUM = "#B60B15";
const keyOf = (w: string) => w.toLowerCase().replace(/^[“"'(]+/, "").replace(/[.,!?;:"”')]+$/, "");
/** per-word role of one phrase: scale (1 = setup word), face, pill */
type Role = { scale: number; face: Face | "medium"; pill?: "turmeric" | "kumkum" };

type Phrase = { words: MasterWord[]; beat: number; roles: Role[] };

const rolesOf = (words: MasterWord[], allowPill: boolean): Role[] => {
  const cand = words.map((w, k) => ({ k, e: EMPH.words[keyOf(w.w)] })).filter((x) => x.e);
  const grow = cand.filter((x) => x.e.rank >= 2).sort((a, b) => b.e.rank - a.e.rank || a.k - b.k).slice(0, 2).map((x) => x.k);
  const pillK = allowPill ? cand.filter((x) => grow.includes(x.k) && x.e.pill).sort((a, b) => b.e.rank - a.e.rank || a.k - b.k)[0]?.k : undefined;
  return words.map((w, k) => {
    const e = EMPH.words[keyOf(w.w)];
    if (grow.includes(k)) return { scale: e.scale, face: e.face, pill: k === pillK ? e.pill : undefined };
    if (e) return { scale: 1, face: "bold" };
    return { scale: 1, face: "medium" };
  });
};

const splitPhrases = (beat: number): MasterWord[][] => {
  const ws = masterWords(beat);
  if (!ws.length) return [];
  const starts = new Set(PHRASE_STARTS[beat] ?? []);
  const lastFixed = Math.max(-1, ...(PHRASE_STARTS[beat] ?? [-1]));
  const out: MasterWord[][] = [];
  let cur: MasterWord[] = [];
  const push = () => {
    if (cur.length) out.push(cur);
    cur = [];
  };
  ws.forEach((w, i) => {
    let brk = starts.has(i);
    if (!brk && i > 0 && i > lastFixed && cur.length) {
      const prev = ws[i - 1];
      const end = prev.w.slice(-1);
      if (cur.length >= 3 && /[.?!]/.test(end)) brk = true;
      else if (cur.length >= 6 && end === ",") brk = true;
      else if (cur.length >= 9) brk = true;
      else if (w.ms - prev.me >= 0.6 && cur.length >= 2) brk = true;
      // the last fixed phrase (beat 3 "Inkoka ... undi,") closes at its own punctuation
      if (cur[0].i === lastFixed && /[.?!,]/.test(end)) brk = true;
    }
    if (brk) push();
    cur.push(w);
  });
  push();
  return out;
};

type Laid = { lines: number[][]; size: number };
const CHAR_W: Record<Face | "medium", number> = { medium: 0.53, bold: 0.57, boldItalic: 0.57, display: 0.47 };
const wordW = (x: MasterWord, r: Role, size: number) => {
  const txt = r.face === "display" ? x.w.toUpperCase() : x.w;
  return txt.length * CHAR_W[r.face] * size * r.scale + (r.pill ? 0.7 * size * r.scale : 0);
};
const layout = (p0: Phrase, maxW = CAP_MAXW): Laid => {
  const sizes = EMPH.base_sizes;
  // 1-2 lines: try the table's scales at every base size, then the same with grown words capped at 1.6x
  let last: Laid = { lines: [p0.words.map((_, k) => k)], size: sizes[sizes.length - 1] };
  for (const cap of [99, 1.6]) {
  const p: Phrase = { ...p0, roles: p0.roles.map((r) => ({ ...r, scale: Math.min(cap, r.scale) })) };
  for (const size of sizes) {
    const lines: number[][] = [];
    let row: number[] = [];
    let w = 0;
    p.words.forEach((x, k) => {
      const ww = wordW(x, p.roles[k], size) + 0.26 * size;
      if (row.length && w + ww > maxW) {
        lines.push(row);
        row = [];
        w = 0;
      }
      row.push(k);
      w += ww;
    });
    if (row.length) lines.push(row);
    last = { lines, size };
    if (lines.length <= 2) {
      if (cap < 99) p0.roles.forEach((r) => (r.scale = Math.min(cap, r.scale)));
      return { lines, size };
    }
  }
  }
  p0.roles.forEach((r) => (r.scale = Math.min(1.6, r.scale)));
  return last; // 3 lines at the smallest size with grown words at 1.6x (a long phrase; rare)
};

// every phrase of the video with its display window in MASTER frames
type Shown = { p: Phrase; from: number; to: number; laid: Laid };
const ALL: Shown[] = (() => {
  const res: Shown[] = [];
  let lastHadPill = false;
  for (const { beat, segId } of CAPTION_BEATS) {
    const seg = segById(segId);
    const ps = splitPhrases(beat);
    ps.forEach((words, k) => {
      const roles = rolesOf(words, !lastHadPill);
      lastHadPill = roles.some((r) => r.pill);
      const p: Phrase = { words, beat, roles };
      const from = Math.round(words[0].ms * FPS);
      const next = k < ps.length - 1 ? Math.round(ps[k + 1][0].ms * FPS) - 1 : Math.min(seg.end_f, Math.round((words[words.length - 1].me + 0.6) * FPS));
      res.push({ p, from, to: Math.max(from + 1, next), laid: layout(p) });
    });
  }
  return res;
})();

/** the caption plate (exported so the face subtitle and any scene-owned caption use the same look) */
export const CaptionPlate: React.FC<{ children: React.ReactNode; left?: number; bottom?: number; center?: boolean; style?: React.CSSProperties }> = ({ children, left = CAP_LEFT, bottom = CAP_BOTTOM, center = false, style }) => (
  <div style={{ position: "absolute", left: center ? "50%" : left, top: bottom, transform: center ? "translate(-50%, -100%)" : "translate(0, -100%)", marginTop: -18,
    padding: "14px 22px 10px 18px", borderRadius: 26, background: "rgba(250,250,252,0.94)", boxShadow: "0 0 34px 18px rgba(250,250,252,0.9)", ...style }}>
    {children}
  </div>
);

const FACE_CSS: Record<Face | "medium", React.CSSProperties> = {
  medium: { fontFamily: F.body, fontWeight: 500, fontStyle: "normal" },
  bold: { fontFamily: F.body, fontWeight: 800, fontStyle: "normal", letterSpacing: "-0.01em" },
  boldItalic: { fontFamily: F.body, fontWeight: 900, fontStyle: "italic", letterSpacing: "-0.015em" },
  display: { fontFamily: F.display, fontWeight: 400, fontStyle: "normal", textTransform: "uppercase", letterSpacing: "0.01em" },
};

/** one line of caption words; `f` = master frame (words reveal on their own ms; a grown word pops 1.14 -> 1 over 10 f) */
const Line: React.FC<{ p: Phrase; row: number[]; size: number; f: number }> = ({ p, row, size, f }) => (
  <div style={{ display: "flex", alignItems: "baseline", whiteSpace: "nowrap", columnGap: `${0.26 * size}px` }}>
    {row.map((k) => {
      const w = p.words[k];
      const r = p.roles[k];
      const at = Math.round(w.ms * FPS);
      const shown = f >= at;
      const u = shown ? Math.min(1, (f - at) / 10) : 0;
      const e = 1 - (1 - u) * (1 - u);
      const grown = r.scale > 1;
      const fs = size * r.scale;
      const pop = grown ? 1 + 0.14 * (1 - e) : 1;
      const pillBg = r.pill === "kumkum" ? KUMKUM : TURMERIC;
      const color = r.pill === "kumkum" ? "#FFFFFF" : INK;
      return (
        <span key={k} style={{ position: "relative", display: "inline-block", ...FACE_CSS[r.face], fontSize: fs, lineHeight: grown ? 1.0 : 1.22, color, opacity: shown ? 1 : 0,
          padding: r.pill ? "0.04em 0.26em 0.02em" : r.face === "boldItalic" ? "0 0.06em 0 0" : 0, transform: `translateY(${((1 - e) * 8).toFixed(2)}px) scale(${pop})`, transformOrigin: "50% 80%" }}>
          {r.pill && shown ? (
            <span style={{ position: "absolute", left: 0, top: "0.02em", bottom: "-0.04em", width: `${e * 100}%`, borderRadius: "0.22em", background: pillBg, zIndex: 0,
              boxShadow: `0 0 0 ${r.pill === "kumkum" ? 0 : 2}px ${INK}, 0 2px 4px rgba(17,17,20,.16), 6px 12px 20px rgba(17,17,20,.16)` }} />
          ) : null}
          <span style={{ position: "relative", zIndex: 1, color: r.pill && e < 0.6 ? INK : color }}>{w.w}</span>
        </span>
      );
    })}
  </div>
);

/** captions are never drawn inside these segment kinds (holds have product labels only; face = his own clip; outro) */
const HIDDEN_KINDS = new Set(["hold", "face", "outro"]);

/** the global caption layer of P2Master: reads the MASTER frame (it sits outside every segment Sequence) */
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const seg = segAt(f);
  if (!seg || HIDDEN_KINDS.has(seg.kind)) return null;
  const cur = ALL.find((s) => f >= s.from && f <= s.to);
  if (!cur) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <CaptionPlate>
        <div style={{ fontFamily: F.body, color: INK, fontSynthesis: "none", fontKerning: "normal" }}>
          {cur.laid.lines.map((row, li) => <Line key={li} p={cur.p} row={row} size={cur.laid.size} f={f} />)}
        </div>
      </CaptionPlate>
    </AbsoluteFill>
  );
};

/** for checks: every phrase with its master window */
export const captionPhrases = () => ALL.map((s) => ({ beat: s.p.beat, text: s.p.words.map((w) => w.w).join(" "), from: s.from, to: s.to, size: s.laid.size, lines: s.laid.lines.length,
  grown: s.p.words.filter((_, k) => s.p.roles[k].scale > 1).map((w) => w.w), pill: s.p.words.find((_, k) => s.p.roles[k].pill)?.w ?? null }));
export const _segmentsForCaptions = SEGMENTS.length;
