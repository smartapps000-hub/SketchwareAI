// Segment id -> component for P2Master. Every one of the 17 ids of src/data/p2MasterClock.json is present; an unbuilt segment
// maps to SegmentPlaceholder. The agent that builds a segment replaces ONLY its own line (import + map entry).
// Signature of every segment: React.FC<{ seg: Segment }>, frames segment-relative (inside its <Sequence>).
import React from "react";
import type { Segment, SegmentId } from "./clock";
import { SegmentPlaceholder } from "./SegmentPlaceholder";
import { HookSeg } from "./Hook";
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

export const REGISTRY: Record<SegmentId, SegComponent> = {
  "p2-hook": HookSeg,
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
