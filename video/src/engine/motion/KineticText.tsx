// Kinetic text with a RESERVED layout: every word is in the DOM from frame 0 with its final font, weight and slant, so an
// arriving word never moves a word already shown (transform / opacity / filter do not affect layout). Weight and slant
// are chosen per word at layout time (semantic, not animated). Only the faces fonts.ts actually loads are allowed:
// Open Sauce One 400/500/700/800 normal and 400/700/800 italic; font-synthesis is off, so a slant is never faked.
// Caption mode "solid" (AiTechApp rule: caption words are full ink from their first visible frame, >= 7:1) rises
// without opacity or blur; "soft" is the reference-style opacity + rise + blur for non-caption titles.
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F } from "../tokens";
import { ramp, unit } from "./math";

export type Face = "regular" | "medium" | "bold" | "italic" | "boldItalic";
const FACES: Record<Face, { fontWeight: number; fontStyle: "normal" | "italic" }> = {
  regular: { fontWeight: 400, fontStyle: "normal" },
  medium: { fontWeight: 500, fontStyle: "normal" },
  bold: { fontWeight: 800, fontStyle: "normal" },
  italic: { fontWeight: 400, fontStyle: "italic" },
  boldItalic: { fontWeight: 700, fontStyle: "italic" }, // 700 italic is loaded; 500 italic is not
};

export type KWord = {
  text: string;
  at: number; // reveal frame (local)
  face?: Face;
  size?: number; // px; default from the line
  pill?: string; // words sharing a pill id are drawn inside one black pill
  underline?: number; // frame the underline starts drawing
  counter?: { from: number; to: number; at: number; dur: number; digits: number; suffix?: string };
};
export type KLine = { words: KWord[]; size: number };

const DIGIT_W = 0.6; // em, fixed slot per digit (tabular whatever the font's own figures are)

const Counter: React.FC<{ c: NonNullable<KWord["counter"]>; f: number }> = ({ c, f }) => {
  const v = Math.round(c.from + (c.to - c.from) * ramp(f, c.at, c.at + c.dur));
  const s = String(v).padStart(c.digits, " ");
  return (
    <span style={{ whiteSpace: "pre" }}>
      {s.split("").map((ch, i) => (
        <span key={i} style={{ display: "inline-block", width: `${DIGIT_W}em`, textAlign: "center" }}>{ch === " " ? " " : ch}</span>
      ))}
      {c.suffix}
    </span>
  );
};

export const KineticText: React.FC<{
  lines: KLine[];
  mode?: "solid" | "soft";
  align?: "left" | "center";
  color?: string;
  rise?: number; // px
  dur?: number; // frames per word (6-12 at 60 fps)
  lineHeight?: number;
  wordGap?: number; // em
  frame?: number;
}> = ({ lines, mode = "solid", align = "left", color = C.ink, rise = 10, dur = 9, lineHeight = 1.2, wordGap = 0.28, frame }) => {
  const seq = useCurrentFrame();
  const f = frame ?? seq;
  return (
    <div style={{ fontFamily: F.body, color, textAlign: align, fontSynthesis: "none", fontKerning: "normal" }}>
      {lines.map((line, li) => {
        // group consecutive words that share a pill id
        const groups: KWord[][] = [];
        for (const w of line.words) {
          const last = groups[groups.length - 1];
          if (w.pill && last && last[0].pill === w.pill) last.push(w);
          else groups.push([w]);
        }
        return (
          <div key={li} style={{ fontSize: line.size, lineHeight, whiteSpace: "nowrap" }}>
            {groups.map((g, gi) => {
              const gap = gi > 0 ? <span style={{ display: "inline-block", width: `${wordGap}em` }} /> : null;
              const word = (w: KWord, wi: number, onPill: boolean) => {
                const p = ramp(f, w.at, w.at + dur);
                const shown = f >= w.at;
                const face = FACES[w.face ?? "regular"];
                const style: React.CSSProperties = {
                  display: "inline-block",
                  fontSize: w.size,
                  ...face,
                  // italic overhang: a little right padding keeps the slanted last glyph from touching the next word
                  paddingRight: face.fontStyle === "italic" ? "0.06em" : 0,
                  transform: `translateY(${((1 - p) * rise).toFixed(2)}px)`,
                  opacity: mode === "solid" ? (shown ? 1 : 0) : p,
                  filter: mode === "soft" && p < 1 ? `blur(${((1 - p) * 3).toFixed(2)}px)` : undefined,
                  color: onPill ? "#FFFFFF" : undefined,
                  position: "relative",
                };
                return (
                  <React.Fragment key={wi}>
                    {wi > 0 ? <span style={{ display: "inline-block", width: `${wordGap}em` }} /> : null}
                    <span style={style}>
                      {w.counter ? <Counter c={w.counter} f={f} /> : w.text}
                      {w.underline !== undefined ? (
                        <span style={{ position: "absolute", left: 0, right: face.fontStyle === "italic" ? "0.06em" : 0, bottom: "-0.02em", height: "0.075em", borderRadius: 4,
                          background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})`, transformOrigin: "0 50%",
                          transform: `scaleX(${ramp(f, w.underline, w.underline + 16).toFixed(4)})` }} />
                      ) : null}
                    </span>
                  </React.Fragment>
                );
              };
              if (!g[0].pill) return <React.Fragment key={gi}>{gap}{word(g[0], 0, false)}</React.Fragment>;
              // pill: snug dark rounded rect, revealed left -> right by a clip that also masks its text
              const at = g[0].at;
              const pr = ramp(f, at, at + 16);
              const sc = 0.96 + 0.04 * pr;
              return (
                <React.Fragment key={gi}>
                  {gap}
                  <span style={{ display: "inline-block", position: "relative", margin: "0 -0.05em", verticalAlign: "baseline", transform: `scale(${sc.toFixed(4)})`, transformOrigin: "0% 60%" }}>
                    {/* shadow on its own unclipped layer, growing with the reveal */}
                    <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(100 * unit(pr)).toFixed(2)}%`, borderRadius: "0.32em",
                      boxShadow: pr > 0 ? "0 2px 4px rgba(17,17,20,.16), 10px 16px 24px rgba(17,17,20,.18)" : "none" }} />
                    <span style={{ display: "inline-block", position: "relative", padding: "0.1em 0.34em 0.14em", borderRadius: "0.32em", background: C.ink,
                      clipPath: `inset(0 ${(100 * (1 - unit(pr))).toFixed(2)}% 0 0 round 0.32em)` }}>
                      {g.map((w, wi) => word({ ...w, at: Math.max(w.at, at) }, wi, true))}
                    </span>
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
