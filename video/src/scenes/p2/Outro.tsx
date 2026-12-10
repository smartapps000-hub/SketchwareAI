// p2-outro (6 s): the meaning-first closing of design-skill rule 22, reusing Part 1's approved PlpOutro scene (OutroS, not edited)
// on a time warp, so its beats land on the Part 2 audio the lead mixes: the owner's own line "Mee andari prema abhimanalatho
// AiTechApp, Jai Hind, Jai Bharat" (3.2 s at +0.3 s, word onsets read from the line's energy envelope) and the Jai Hind impact
// sting (1.77 s at +3.6 s; strikes at +0.3 / +1.05 s into the sting, as in Part 1's STING). The flag cut (OutroS "hindAt") lands on
// the sting's first strike and the pull-back ("bharatAt") on its second; the picture then settles and breathes on a clean hold.
// No giant type, no flash, no shake (rule 22). Our brands only: the AiTechApp circle + name, Chitti, a flag drawn in code.
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { OutroS } from "../PlpOutro";
import type { Segment } from "./clock";

// segment seconds -> Part 1 OutroS seconds (piecewise linear). Part 1 keys: Mee 0.07, prema 0.79, brand 2.52, cut 3.04, hind 3.16, bharat 3.9
const LINE_AT = 0.3;
const STING_AT = 3.6;
const S1 = STING_AT + 0.3;
const S2 = STING_AT + 1.05;
const KEYS: Array<[number, number]> = [
  [0, 0],
  [LINE_AT + 0.4, 0.07], // "Mee"
  [LINE_AT + 1.1, 0.79], // "prema"
  [LINE_AT + 1.75, 2.47], // "AiTechApp"
  [S1 - 0.12, 3.04], // the motivated cut leads the strike by 0.12 s (J-cut)
  [S1, 3.16], // sting strike 1 = "Jai Hind"
  [S2, 3.9], // sting strike 2 = "Jai Bharat"
  [6.0, 5.25], // settle and breathe to the last frame
];
const warp = (s: number) => {
  if (s <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) {
    const [a0, b0] = KEYS[i - 1];
    const [a1, b1] = KEYS[i];
    if (s <= a1) return b0 + ((s - a0) / (a1 - a0)) * (b1 - b0);
  }
  return KEYS[KEYS.length - 1][1];
};

// small phonetic words in OutroS's own caption corner, in OutroS time (the global caption layer is off in the outro)
const W = (w: string, segAt: number, em = false) => ({ w, at: warp(segAt), em });
const PAGES = [
  {
    from: 0.02,
    to: 5.33,
    lines: [
      [W("Mee", LINE_AT + 0.4), W("andari", LINE_AT + 0.65), W("prema", LINE_AT + 1.1, true), W("abhimanalatho,", LINE_AT + 1.4, true)],
      [W("AiTechApp,", LINE_AT + 1.75, true)],
      [W("Jai Hind,", S1), W("Jai Bharat!", S2, true)],
    ],
  },
];
const PROPS = { startAt: 0.12, premaAt: 0.84, meeAt: 2.04, brandAt: 2.52, hindAt: 3.16, bharatAt: 3.9, speechEnd: warp(S2 + 0.4) };

export const Outro: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  void seg;
  return <OutroS t={warp(f / 60)} p={PROPS} pages={PAGES} />;
};
