// Segment id -> component for P2Master. Every one of the 17 ids of src/data/p2MasterClock.json is present; an unbuilt segment
// maps to SegmentPlaceholder. The agent that builds a segment replaces ONLY its own line (import + map entry).
// Signature of every segment: React.FC<{ seg: Segment }>, frames segment-relative (inside its <Sequence>).
import React from "react";
import type { Segment, SegmentId } from "./clock";
import { SegmentPlaceholder } from "./SegmentPlaceholder";
import { HookSeg } from "./Hook";
import { FaceSeg } from "./Face";
import { Context } from "./Context";

export type SegComponent = React.FC<{ seg: Segment }>;

export const REGISTRY: Record<SegmentId, SegComponent> = {
  "p2-hook": HookSeg,
  "face-intro": FaceSeg,
  "p2-context-hook": Context,
  "p2-showcase": SegmentPlaceholder,
  "p2-tour": SegmentPlaceholder,
  "p2-pw1": SegmentPlaceholder,
  "p2-pw1-hold": SegmentPlaceholder,
  "p2-edit-base": SegmentPlaceholder,
  "p2-pw2": SegmentPlaceholder,
  "p2-pw2-hold": SegmentPlaceholder,
  "p2-edit-communities": SegmentPlaceholder,
  "p2-community-montage": SegmentPlaceholder,
  "p2-download-mid": SegmentPlaceholder,
  "p2-likes-unlock": SegmentPlaceholder,
  "p2-ending": SegmentPlaceholder,
  "p2-a4-teaser": SegmentPlaceholder,
  "p2-outro": SegmentPlaceholder,
};
