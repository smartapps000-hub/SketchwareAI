// Part 2 full master (1080p60 DRAFT, brief docs/p2-full-master-brief.md): composition "P2Master", 1920 x 1080, 60 fps,
// TOTAL_FRAMES from src/data/p2MasterClock.json (17,787 f = 296.46 s). SILENT picture (voice + SFX are mixed separately from
// src/data/p2cues/*.json).
// Layers: studio stage (fills the short gaps between segments) -> one <Sequence> per segment (component from p2/registry)
// -> the global Tanglish caption layer (p2/Captions, hidden in hold / face / outro) -> corner marks (PixelLab tool badge
// top-right, AiTechApp lockup bottom-left; hidden on the face clip).
// Password cards read getInputProps().pw themselves (render with --props=<folder outside the repo>/props.json); this file never
// reads, stores or alters it.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { StudioCanvas } from "../engine/Canvas";
import { C } from "../engine/tokens";
import { FPS, SEGMENTS, TOTAL_FRAMES, segAt, type SegmentId } from "./p2/clock";
import { REGISTRY } from "./p2/registry";
import { Captions } from "./p2/Captions";
import { Lockup, ToolBadge } from "./p2/Marks";
import { hook30Master } from "../data/p2Preview30Times";

export const P2M_FPS = FPS;
export const P2M_FRAMES = TOTAL_FRAMES;

const SHEEN = hook30Master().V.logoSheen; // silver sheen passes over the PixelLab badge during the hook (master frames)
const MARKS_HIDDEN = new Set(["face"]);

const GlobalMarks: React.FC = () => {
  const f = useCurrentFrame();
  const seg = segAt(f);
  if (seg && MARKS_HIDDEN.has(seg.kind)) return null;
  const t = f / FPS;
  return (
    <>
      <ToolBadge t={t} frame={f} passes={SHEEN} />
      <Lockup t={t} />
    </>
  );
};

export const P2Master: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={f / FPS} focus={[{ x: 960, y: 540, r: 900, strength: 0.6 }]} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
      {SEGMENTS.map((seg) => {
        const Comp = REGISTRY[seg.id as SegmentId];
        return (
          <Sequence key={seg.id} from={seg.start_f} durationInFrames={seg.frames} name={seg.id}>
            <Comp seg={seg} />
          </Sequence>
        );
      })}
      <Captions />
      <GlobalMarks />
    </AbsoluteFill>
  );
};
