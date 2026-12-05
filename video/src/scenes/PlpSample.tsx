// 10 s sample for the PixelLab calendar tutorial (half-res approval piece): the three hook sentences of the Google AI
// Studio voice, captions in the measured reference style, six calendar cards (Jan-Jun), sparkle-bullet tags that appear
// when "shop", "customer" and "printing" are spoken, then a blur transition to the phone ("mobile lone").
// Word times come from forced alignment of the AI clip (MMS_FA, scripts/voice-chain.py notes in docs): the words below
// are Telugu in English letters (owner's rule: phonetic only, never Telugu script, never a translation).
// Sound design is NOT in this piece: the voice (processed with the matching chain) and nothing else.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { StudioCanvas } from "../engine/Canvas";
import { RefCaption, type RefLine } from "../engine/RefCaption";
import { C, F } from "../engine/tokens";
import { clamp01, easeInOutCubic, lerp, ramp, springHz } from "../engine/motion";
import { Card, type MonthCard, type PushStep } from "./PlpHook";
import { Phone, Sparkle } from "./PlpBoards";

export const SAMPLE_FPS = 60;
export const SAMPLE_SECONDS = 10.4;

/** the voice starts 0.2 s into the video; a word shows 3 frames before the aligner's word start (M15) */
const V = (aligned: number) => aligned + 0.2 - 0.05;

const MONTHS: readonly MonthCard[] = [
  { file: "01_January_2880x3840.jpg", at: 0.0, from: { x: -120, y: -820 } },
  { file: "02_February_2880x3840.jpg", at: 0.7, from: { x: -460, y: 420 } },
  { file: "03_March_2880x3840.jpg", at: 1.4, from: { x: -80, y: -820 } },
  { file: "04_April_2880x3840.jpg", at: 2.1, from: { x: -520, y: 300 } },
  { file: "05_May_2880x3840.jpg", at: 2.8, from: { x: -120, y: -820 } },
  { file: "06_June_2880x3840.jpg", at: 3.5, from: { x: -520, y: 360 } },
];
const PUSH: PushStep = { dx: 40, dy: 11, sc: 0.028, rot: 0.9 };

type W = [string, number, boolean?];
const line = (...ws: W[]): RefLine => ({ words: ws.map(([w, at, em]) => ({ w, at: V(at), em: !!em })) });
type Block = { from: number; to: number; lines: RefLine[] };
// aligned word starts (seconds in the AI clip) -> phonetic words
const BLOCKS: Block[] = [
  { from: V(0.0), to: V(1.92), lines: [line(["Calendar", 0.0], ["designing", 0.46, true]), line(["kosam", 0.8], ["ika", 1.16], ["gantala", 1.44])] },
  { from: V(1.92), to: V(3.84), lines: [line(["tharabadi", 1.92]), line(["kashtapadalsina", 2.26]), line(["avasaram", 2.94], ["ledu", 3.28, true])] },
  { from: V(3.84), to: V(5.06), lines: [line(["Mee", 3.84], ["shop", 3.98, true], ["peru", 4.2]), line(["marchukondi", 4.42])] },
  { from: V(5.06), to: V(7.04), lines: [line(["mee", 5.06], ["customer", 5.22]), line(["logo", 5.76, true], ["add", 6.04]), line(["chesukondi", 6.24])] },
  { from: V(7.04), to: V(8.56), lines: [line(["printing", 7.04, true], ["ku", 7.481], ["siddham", 7.581]), line(["chesukondi", 7.841])] },
  { from: V(8.56), to: 99, lines: [line(["Adi", 8.561], ["kooda", 8.721]), line(["mee", 8.981], ["mobile", 9.181, true], ["lone", 9.501])] },
];

const TAGS: Array<{ text: string; at: number }> = [
  { text: "Shop name", at: V(3.98) },
  { text: "Customer logo", at: V(5.22) },
  { text: "Print ready", at: V(7.04) },
];

const Tag: React.FC<{ t: number; i: number; fade: number }> = ({ t, i, fade }) => {
  const dt = t - TAGS[i].at;
  if (dt < 0) return null;
  const e = 1 - Math.exp(-dt / 0.14);
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 16, height: 76, padding: "0 34px 0 24px", borderRadius: 999, background: "#FFFFFF",
        border: "1px solid rgba(17,17,20,0.07)", boxShadow: "0 2px 4px rgba(17,17,20,0.12), 0 16px 28px -10px rgba(17,17,20,0.24)",
        opacity: e * fade, transform: `translateX(${(1 - e) * -26}px)`, filter: `blur(${(1 - e) * 8}px)`, width: "fit-content",
      }}
    >
      <Sparkle size={34} />
      <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 40, color: C.ink, letterSpacing: -0.5 }}>{TAGS[i].text}</span>
    </div>
  );
};

export const PlpSampleScene: React.FC<{ t: number }> = ({ t }) => {
  // transition at the "mobile" sentence: cards go soft, small and back, the phone rises into the left third
  const tr = ramp(t, V(8.4), 0.7, easeInOutCubic);
  const phoneS = springHz(t - V(8.62), 1.4, 0.8);
  const block = BLOCKS.find((b) => t >= b.from && t < b.to) ?? BLOCKS[0];
  const bi = BLOCKS.indexOf(block);
  const inFade = clamp01((t - block.from) / 0.12);
  const outFade = bi < BLOCKS.length - 1 ? clamp01((block.to - t) / 0.12) : 1;
  const tagsFade = 1 - ramp(t, V(8.4), 0.35);
  const push = 1 + 0.03 * Math.min(1, t / SAMPLE_SECONDS);
  return (
    <AbsoluteFill>
      <StudioCanvas t={t} focus={[{ x: 640, y: 540, r: 520, strength: 1 }]} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "36% 50%" }}>
        <div style={{ position: "absolute", inset: 0, filter: `blur(${lerp(0, 9, tr)}px)`, opacity: lerp(1, 0.55, tr), transform: `translateX(${lerp(0, -70, tr)}px) scale(${lerp(1, 0.9, tr)})`, transformOrigin: "40% 50%" }}>
          {MONTHS.map((_, i) => (
            <Card key={i} t={t} i={i} months={MONTHS} push={PUSH} cx={620} />
          ))}
        </div>
        {phoneS > 0 ? (
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - phoneS) * 900}px)`, opacity: clamp01(phoneS * 3) }}>
            <Phone x={560} y={520} h={860} src="assets/tutorial/frame_april_clean.png" />
          </div>
        ) : null}
        <div style={{ position: "absolute", left: 1040, top: 270, opacity: Math.min(inFade, outFade) }}>
          <RefCaption lines={block.lines} t={t} size={80} gap={10} />
        </div>
        <div style={{ position: "absolute", left: 1040, top: 700, display: "flex", flexDirection: "column", gap: 14 }}>
          {TAGS.map((_, i) => (
            <Tag key={i} t={t} i={i} fade={tagsFade} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PlpSample: React.FC = () => {
  const t = useCurrentFrame() / SAMPLE_FPS;
  return (
    <AbsoluteFill>
      <PlpSampleScene t={t} />
      <Audio src={staticFile("assets/tutorial/sample_hook_voice.wav")} />
    </AbsoluteFill>
  );
};
