// Segment id -> component for P2Master. Every one of the 17 ids of src/data/p2MasterClock.json is present; an unbuilt segment
// maps to SegmentPlaceholder. The agent that builds a segment replaces ONLY its own line (import + map entry).
// Signature of every segment: React.FC<{ seg: Segment }>, frames segment-relative (inside its <Sequence>).
import React from "react";
import type { Segment, SegmentId } from "./clock";
import { SegmentPlaceholder } from "./SegmentPlaceholder";
import { HookSeg } from "./Hook";
import { FreeSlam, Shockwave, ShakeWrap } from "./Reactions";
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

/** "100% free" lands at master 11.49 s (the owner's word "free"): angled FREE slab slams in (impact 8 f later = the word), ripples + shake */
const FREE_WORD_F = Math.round(11.49 * 60);
const HookWithFree: SegComponent = ({ seg }) => (
  <>
    <ShakeWrap at={[FREE_WORD_F]} amp={8}>
      <HookSeg seg={seg} />
    </ShakeWrap>
    <Shockwave at={FREE_WORD_F} x={500} y={380} maxR={1350} rings={4} />
    <FreeSlam at={FREE_WORD_F - 8} x={470} y={360} />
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
