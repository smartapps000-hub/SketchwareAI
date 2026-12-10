// Part 2 full master clock (pure data, no React). Source of truth: src/data/p2MasterClock.json (scripts/p2-master-clock.py from
// config/p2-master-edl.json) and props/p2-captions-master.json (the owner's Tanglish words with MASTER times ms / me).
// Never re-derive times here: every scene reads its own Segment and works in segment-relative frames.
import clockJson from "../../data/p2MasterClock.json";
import capsJson from "../../../props/p2-captions-master.json";

export type SegmentKind = "voice" | "face" | "hold" | "outro";
export type Segment = {
  id: string;
  kind: SegmentKind;
  start_s: number;
  end_s: number;
  seconds: number;
  start_f: number;
  end_f: number;
  frames: number;
  beat?: number;
  voice_s?: number;
  voice_e?: number;
  after_beat?: number;
  label?: string;
  brief?: string;
  file?: string;
  line_at_s?: number;
  sting_at_s?: number;
};

type ClockJson = { fps: number; total_s: number; total_frames: number; segments: Segment[] };
const CLOCK = clockJson as unknown as ClockJson;

export const FPS = CLOCK.fps; // 60
export const TOTAL_FRAMES = CLOCK.total_frames; // 17,787
export const SEGMENTS: Segment[] = CLOCK.segments;

export const SEGMENT_IDS = [
  "p2-hook", "face-intro", "p2-context-hook", "p2-showcase", "p2-tour", "p2-pw1", "p2-pw1-hold", "p2-edit-base", "p2-pw2", "p2-pw2-hold",
  "p2-edit-communities", "p2-community-montage", "p2-download-mid", "p2-likes-unlock", "p2-ending", "p2-a4-teaser", "p2-outro",
] as const;
export type SegmentId = (typeof SEGMENT_IDS)[number];

if (SEGMENTS.length !== SEGMENT_IDS.length || SEGMENTS.some((s, i) => s.id !== SEGMENT_IDS[i])) {
  throw new Error("p2 clock: p2MasterClock.json segments differ from the 17 expected ids");
}

export const segById = (id: string): Segment => {
  const s = SEGMENTS.find((x) => x.id === id);
  if (!s) throw new Error(`p2 clock: no segment ${id}`);
  return s;
};

/** the segment containing a master frame (gaps between segments return the previous one), or undefined before frame 0 */
export const segAt = (masterFrame: number): Segment | undefined => {
  let cur: Segment | undefined;
  for (const s of SEGMENTS) if (masterFrame >= s.start_f) cur = s;
  return cur;
};

// ------------------------------------------------------------------------------------------------ captions
export type MasterWord = { w: string; ms: number; me: number; i: number };
type CapBeat = { id: string; master_s: number; master_e: number; words: Array<{ w: string; ms: number; me: number }> };
const CAPS = (capsJson as unknown as { fps: number; beats: Record<string, CapBeat> }).beats;

/** the owner's Tanglish caption words of a beat, MASTER seconds (ms / me), in order. Never retype them. */
export const masterWords = (beat: number | string): MasterWord[] => {
  const b = CAPS[String(beat)];
  if (!b) return [];
  return b.words.map((x, i) => ({ w: x.w, ms: x.ms, me: x.me, i }));
};

/** the caption beats present in the captions JSON (1, 3-10) with their segment id */
export const CAPTION_BEATS: Array<{ beat: number; segId: string }> = Object.entries(CAPS).map(([k, v]) => ({ beat: Number(k), segId: v.id }));

/** master seconds -> segment-relative frame */
export const segFrame = (seg: Segment, masterSec: number) => Math.round(masterSec * FPS) - seg.start_f;
/** segment-relative frame -> master seconds */
export const masterSec = (seg: Segment, frame: number) => (seg.start_f + frame) / FPS;
