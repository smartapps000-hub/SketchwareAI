// Part 2 master: ONE caption style for the whole video (brief section 4, Rule O section 4).
// - The owner's Tanglish words from props/p2-captions-master.json (via clock.masterWords), never retyped; revealed word by word
//   on their MASTER start time `ms` ("solid" mode: a word is full ink from its first visible frame, it only rises 8 px).
// - Ink #111114 on a near-white plate (rgba(250,250,252,0.94) + soft glow): >= 7:1 on every frame. Plates cut hard (no fade).
// - Bottom-left, inside the bottom third (plate bottom at y 930, left 112, at most 2 lines, max text width 770 px), clear of the
//   AiTechApp lockup; never shown inside hold / face / outro segments.
// - Deep turmeric #E5A500 highlight pill (ink text, 2 px ink keyline) only on the elevated words listed in HIGHLIGHT.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { CAPTION_BEATS, FPS, SEGMENTS, masterWords, segAt, segById, type MasterWord } from "./clock";

const INK = "#111114";
const TURMERIC = "#E5A500";
export const CAP_LEFT = 112;
export const CAP_BOTTOM = 930; // plate's text block ends here (y)
export const CAP_MAXW = 770;

// phrase starts (word indices) where the owner's line has a natural break the auto rule would miss
const PHRASE_STARTS: Record<number, number[]> = {
  1: [0, 7, 13, 19, 24, 27, 32], // the hook's seven phrases A-G (P2Preview30)
  3: [0, 6, 12, 21], // beat 3 to "undi," (then automatic)
};
// semantic faces (chosen at layout time, never animated)
const BOLD: Record<number, number[]> = {
  1: [4, 19, 20, 21, 22, 27, 28, 36, 37, 38], // PLP · 2027 Premium Universal Calendar · 100% free · simple shortcut steps
  3: [1, 6, 8, 10, 14, 16, 22],
};
const ITAL: Record<number, number[]> = { 1: [12, 33, 40] };
/** elevated words on a deep-turmeric pill (sparingly: brief section 4) */
export const HIGHLIGHT: Record<number, number[]> = {
  1: [27, 28], // "100% free" (replaces the preview's sudden black pill)
};
const AUTO_BOLD = /^(\d.*|PLP|PNG|4K|PixelLab|Ultra|AiTechApp|Part)[.,!?]?$/i;

type Phrase = { words: MasterWord[]; beat: number };

const phrasesOf = (beat: number): Phrase[] => {
  const ws = masterWords(beat);
  if (!ws.length) return [];
  const starts = new Set(PHRASE_STARTS[beat] ?? []);
  const lastFixed = Math.max(-1, ...(PHRASE_STARTS[beat] ?? [-1]));
  const out: Phrase[] = [];
  let cur: MasterWord[] = [];
  const push = () => {
    if (cur.length) out.push({ words: cur, beat });
    cur = [];
  };
  ws.forEach((w, i) => {
    let brk = starts.has(i);
    if (!brk && i > 0 && i > lastFixed && cur.length) {
      const prev = ws[i - 1];
      const end = prev.w.slice(-1);
      if (cur.length >= 3 && /[.?!]/.test(end)) brk = true;
      else if (cur.length >= 6 && end === ",") brk = true;
      else if (cur.length >= 10) brk = true;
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

type Laid = { lines: MasterWord[][]; size: number };
const est = (row: MasterWord[], size: number, beat: number) =>
  row.reduce((a, x) => a + x.w.length * 0.55 * size * (isBold(beat, x) ? 1.06 : 1) + (isHi(beat, x.i) ? 0.62 : 0.26) * size, 0);
const isBold = (beat: number, x: MasterWord) => (BOLD[beat] ? BOLD[beat].includes(x.i) : AUTO_BOLD.test(x.w));
const isHi = (beat: number, i: number) => (HIGHLIGHT[beat] ?? []).includes(i);
const layout = (p: Phrase, maxW = CAP_MAXW): Laid => {
  for (const size of [66, 58, 52, 46, 42]) {
    const lines: MasterWord[][] = [];
    let row: MasterWord[] = [];
    for (const x of p.words) {
      if (row.length && est([...row, x], size, p.beat) > maxW) {
        lines.push(row);
        row = [];
      }
      row.push(x);
    }
    if (row.length) lines.push(row);
    if (lines.length <= 2 || size === 42) return { lines, size };
  }
  return { lines: [p.words], size: 42 };
};

// every phrase of the video with its display window in MASTER frames
type Shown = { p: Phrase; from: number; to: number; laid: Laid };
const ALL: Shown[] = (() => {
  const res: Shown[] = [];
  for (const { beat, segId } of CAPTION_BEATS) {
    const seg = segById(segId);
    const ps = phrasesOf(beat);
    ps.forEach((p, k) => {
      const from = Math.round(p.words[0].ms * FPS);
      const next = k < ps.length - 1 ? Math.round(ps[k + 1].words[0].ms * FPS) - 1 : Math.min(seg.end_f, Math.round((p.words[p.words.length - 1].me + 0.6) * FPS));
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

const FACES = { medium: { fontWeight: 500, fontStyle: "normal" }, bold: { fontWeight: 800, fontStyle: "normal" }, italic: { fontWeight: 400, fontStyle: "italic" } } as const;

/** one line of caption words; `f` = master frame (words reveal on their own ms) */
const Line: React.FC<{ row: MasterWord[]; size: number; beat: number; f: number }> = ({ row, size, beat, f }) => {
  // group consecutive highlighted words into one pill
  const groups: MasterWord[][] = [];
  for (const w of row) {
    const last = groups[groups.length - 1];
    if (last && isHi(beat, w.i) && isHi(beat, last[0].i)) last.push(w);
    else groups.push([w]);
  }
  const word = (w: MasterWord) => {
    const at = Math.round(w.ms * FPS);
    const shown = f >= at;
    const p = shown ? Math.min(1, (f - at) / 9) : 0;
    const face = isBold(beat, w) ? FACES.bold : (ITAL[beat] ?? []).includes(w.i) ? FACES.italic : FACES.medium;
    return (
      <span key={w.i} style={{ display: "inline-block", ...face, paddingRight: face.fontStyle === "italic" ? "0.06em" : 0, opacity: shown ? 1 : 0,
        transform: `translateY(${((1 - (1 - (1 - p) * (1 - p))) * 8).toFixed(2)}px)` }}>{w.w}</span>
    );
  };
  return (
    <div style={{ fontSize: size, lineHeight: 1.28, whiteSpace: "nowrap" }}>
      {groups.map((g, gi) => {
        const gap = gi > 0 ? <span style={{ display: "inline-block", width: "0.26em" }} /> : null;
        if (!isHi(beat, g[0].i)) return <React.Fragment key={gi}>{gap}{word(g[0])}</React.Fragment>;
        const at = Math.round(g[0].ms * FPS);
        const r = f >= at ? Math.min(1, (f - at) / 10) : 0;
        const ease = 1 - (1 - r) * (1 - r);
        return (
          <React.Fragment key={gi}>
            {gap}
            <span style={{ position: "relative", display: "inline-block", padding: "0 0.3em" }}>
              {r > 0 ? (
                <span style={{ position: "absolute", left: 0, top: "-0.06em", bottom: "-0.1em", width: `${ease * 100}%`, borderRadius: "0.32em", background: TURMERIC,
                  boxShadow: `0 0 0 2px ${INK}, 0 2px 4px rgba(17,17,20,.16), 8px 14px 22px rgba(17,17,20,.16)` }} />
              ) : null}
              <span style={{ position: "relative" }}>
                {g.map((w, wi) => (
                  <React.Fragment key={w.i}>
                    {wi > 0 ? <span style={{ display: "inline-block", width: "0.26em" }} /> : null}
                    {word(w)}
                  </React.Fragment>
                ))}
              </span>
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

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
          {cur.laid.lines.map((row, li) => <Line key={li} row={row} size={cur.laid.size} beat={cur.p.beat} f={f} />)}
        </div>
      </CaptionPlate>
    </AbsoluteFill>
  );
};

/** for checks: every phrase with its master window */
export const captionPhrases = () => ALL.map((s) => ({ beat: s.p.beat, text: s.p.words.map((w) => w.w).join(" "), from: s.from, to: s.to, size: s.laid.size, lines: s.laid.lines.length }));
export const _segmentsForCaptions = SEGMENTS.length;
