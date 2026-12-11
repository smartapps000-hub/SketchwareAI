// Segment id -> component for P2Master. Every one of the 17 ids of src/data/p2MasterClock.json is present; an unbuilt segment
// maps to SegmentPlaceholder. The agent that builds a segment replaces ONLY its own line (import + map entry).
// Signature of every segment: React.FC<{ seg: Segment }>, frames segment-relative (inside its <Sequence>).
import React from "react";
import type { Segment, SegmentId } from "./clock";
import { SegmentPlaceholder } from "./SegmentPlaceholder";
import { HookSeg } from "./Hook";
import { FreeSlam, FREE_SLAM_IMPACT, Shockwave, ShakeWrap, WaveRipple, WAVE_FRAMES } from "./Reactions";
import { FaceSeg } from "./Face";
import { Context } from "./Context";
import { Showcase } from "./Showcase";
import { Tour } from "./Tour";
import { Pw1, Pw1Hold, Pw2, Pw2Hold } from "./Password";
import { Download } from "./Download";
import { Unlock } from "./Unlock";
import { Ending } from "./Ending";
import { A4Teaser } from "./A4Teaser";
import { Outro } from "./Outro";
import { EditBase } from "./EditBase";
import { Communities } from "./Communities";
import { Montage } from "./Montage";

export type SegComponent = React.FC<{ seg: Segment }>;

/** "100% free" lands at master 11.49 s (the owner's word "free"): the Telugu "phreega!" slab slams in on a diagonal (impact on the word),
 *  2-frame hit-stop, then a screen-wide water-wave displacement of the whole hook scene (filter mounted only for WAVE_FRAMES), ring
 *  ripples and a decaying camera shake. Events (segment frames = master frames, the hook starts at 0): slab enters FREE_WORD_F - 8,
 *  impact / ripple / shake FREE_WORD_F, ripple ends FREE_WORD_F + WAVE_FRAMES, slab exits FREE_WORD_F + 80 .. + 92. */
export const FREE_WORD_F = Math.round(11.49 * 60);
const SLAM_X = 500;
const SLAM_Y = 360;
const HookWithFree: SegComponent = ({ seg }) => (
  <>
    <ShakeWrap at={[FREE_WORD_F]} amp={15} len={38} rot={0.7}>
      <WaveRipple at={FREE_WORD_F} x={SLAM_X} y={SLAM_Y} len={WAVE_FRAMES} strength={80}>
        <HookSeg seg={seg} />
      </WaveRipple>
    </ShakeWrap>
    <Shockwave at={FREE_WORD_F} x={SLAM_X} y={SLAM_Y} maxR={1500} rings={5} />
    <FreeSlam at={FREE_WORD_F - FREE_SLAM_IMPACT} x={SLAM_X - 20} y={SLAM_Y} />
  </>
);

export const REGISTRY: Record<SegmentId, SegComponent> = {
  "p2-hook": HookWithFree,
  "face-intro": FaceSeg,
  "p2-context-hook": Context,
  "p2-showcase": Showcase,
  "p2-tour": Tour,
  "p2-pw1": Pw1,
  "p2-pw1-hold": Pw1Hold,
  "p2-edit-base": EditBase,
  "p2-pw2": Pw2,
  "p2-pw2-hold": Pw2Hold,
  "p2-edit-communities": Communities,
  "p2-community-montage": Montage,
  "p2-download-mid": Download,
  "p2-likes-unlock": Unlock,
  "p2-ending": Ending,
  "p2-a4-teaser": A4Teaser,
  "p2-outro": Outro,
};
