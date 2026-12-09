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
  // pill background hugs the words revealed so far (per-word tiles, each clip-revealed over `hugDur` frames as its word
  // arrives); default false keeps the stage-1 behaviour (one pill clip-revealed from its first word)
  pillHug?: boolean;
  hugDur?: number;
}> = ({ lines, mode = "solid", align = "left", color = C.ink, rise = 10, dur = 9, lineHeight = 1.2, wordGap = 0.28, frame, pillHug = false, hugDur = 9 }) => {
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
              const word = (w: KWord, wi: number, onPill: boolean, first = true, last = true, nextAt = Infinity) => {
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
                if (onPill && pillHug) {
                  // one tile of the pill: from the pill's left padding (first word) or the middle of the gap before this
                  // word, to the right padding (last word) or the middle of the gap after it. Tiles abut (1 px overlap, no
                  // seam), so the finished union is the single rounded pill. Tile AND white text share one clip whose right
                  // edge eases across the tile over hugDur frames: white glyphs are never shown off the ink.
                  const r = unit(ramp(f, w.at, w.at + hugDur));
                  const L = first ? 0.34 : wordGap / 2; // em the tile reaches left of the word box
                  const R = last ? 0.34 : wordGap / 2;
                  // v2 (9 Dec 2026, owner: "fully rounded ends on every frame"): the tile's width grows (no scaleX, which
                  // squashed its radius to a square sliver) and every later tile starts OV em inside the previous tile, so on
                  // the very frame the previous tile's right end turns square the new tile's rounded end already covers it.
                  const OV = first ? 0 : 0.34;
                  const rightInset = `calc(${(1 - r).toFixed(4)} * (100% + ${L + R}em) - ${R}em)`;
                  const geo: React.CSSProperties = {
                    position: "absolute", top: "-0.1em", bottom: "-0.14em", left: `-${L + OV}em`, right: rightInset,
                    borderTopLeftRadius: first ? "0.32em" : 0, borderBottomLeftRadius: first ? "0.32em" : 0,
                    // right ends stay rounded on every tile: once the next tile exists it starts OV (>= the radius) inside this
                    // one with square left corners and full height, so it fills this tile's rounded notch at the seam; the union
                    // is one pill whose right end is the newest tile's rounded end on every frame (v1 squared it, f543)
                    borderTopRightRadius: "0.32em", borderBottomRightRadius: "0.32em",
                  };
                  const clip = `inset(-0.3em ${rightInset} -0.4em calc(-${L + OV}em - 2px))`;
                  return (
                    <React.Fragment key={wi}>
                      {wi > 0 ? <span style={{ display: "inline-block", width: `${wordGap}em` }} /> : null}
                      <span style={{ display: "inline-block", position: "relative" }}>
                        {shown ? (
                          <span style={{ ...geo, left: first ? geo.left : `calc(-${L}em - 1px)`, zIndex: -2,
                            boxShadow: "0 2px 4px rgba(17,17,20,.16), 10px 16px 24px rgba(17,17,20,.18)" }} />
                        ) : null}
                        {/* the ink tile is a sibling of the clipped text (not inside it): the clip-path makes a stacking context,
                            and a tile inside it would paint over the previous word's glyphs where it overlaps (OV) */}
                        {shown ? <span style={{ ...geo, zIndex: -1, background: C.ink }} /> : null}
                        <span style={{ ...style, clipPath: clip }}>
                          {w.text}
                        </span>
                      </span>
                    </React.Fragment>
                  );
                }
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
              if (pillHug)
                return (
                  <React.Fragment key={gi}>
                    {gap}
                    <span style={{ display: "inline-block", position: "relative", margin: "0 -0.05em", verticalAlign: "baseline", isolation: "isolate" }}>
                      <span style={{ display: "inline-block", position: "relative", padding: "0.1em 0.34em 0.14em" }}>
                        {g.map((w, wi) => word({ ...w, at: Math.max(w.at, at) }, wi, true, wi === 0, wi === g.length - 1))}
                      </span>
                    </span>
                  </React.Fragment>
                );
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
