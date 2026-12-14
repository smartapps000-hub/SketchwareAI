// Draft animatic for a rivalry / tutorial episode, driven by engine/rivalry/assemble.py's assembly.json.
// It draws only what exists: the measured voice track, the Roman-Telugu captions, who is speaking (voice, tag), the editorial text,
// real stills when they are supplied, and a labelled "CAPTURE NEEDED" card where a phone capture has not been recorded yet.
// It never draws app UI, calendar grids or results. The characters are not built yet: speaking turns show a voice tile with the
// measured level, labelled as such. Latin letters only (owner's rule: every on-screen word is phonetic Telugu in English letters).
import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { Audio } from "@remotion/media";
import "./fonts";
import { C, F } from "./tokens";

export type PWord = { roman: string; start_f: number; end_f: number };
export type PPhrase = { roman: string; start_f: number; end_f: number; words: PWord[] };
export type PTurn = {
  id: string; actor: string; voice: string; emotion_tag: string; persona?: string | null; roman: string;
  start_f: number; end_f: number; seconds: number; envelope: number[]; phrases: PPhrase[];
};
export type PShot =
  | { kind: "rig_placeholder"; note?: string }
  | { kind: "rig"; note?: string }
  | { kind: "capture"; capture: string; file: string }
  | { kind: "capture_placeholder"; capture: string; describe: string }
  | { kind: "still"; files: string[]; label?: string; final_ok?: boolean };
export type PScene = {
  id: string; beat: string | null; kind: string | null; editorial_text: string; ui_on_screen: boolean;
  start_f: number; end_f: number; shot: PShot; turns: PTurn[];
};
export type Assembly = {
  title: string; episode: string; mode: string; fps: number; width: number; height: number; total_frames: number;
  scenes: PScene[]; voice_track?: { file: string }; captions_alignment?: string;
};
export type PreviewProps = { assembly: Assembly | null };

const STUB: Assembly = { title: "No assembly loaded", episode: "stub", mode: "draft", fps: 60, width: 1280, height: 720, total_frames: 60, scenes: [] };

export const PREVIEW_DEFAULT: PreviewProps = { assembly: null };

export const previewMetadata: CalculateMetadataFunction<PreviewProps> = ({ props }) => {
  const a = props.assembly ?? STUB;
  return { durationInFrames: Math.max(1, a.total_frames), fps: a.fps, width: a.width, height: a.height };
};

const ACTOR: Record<string, { name: string; color: string }> = {
  A: { name: "CREATOR", color: "#111114" },
  B: { name: "CHITTI", color: "#FF7900" },
  F: { name: "FEMALE VOICE", color: "#7C3AED" },
  H: { name: "ANCHOR", color: "#16A34A" },
};
const actorOf = (t: PTurn) => ACTOR[t.actor] ?? { name: t.actor, color: C.ink };

const TAG_LABEL: Record<string, string> = {
  SAD_HEARTBROKEN: "sad", EMPATHY_SUPPORT: "empathy", REGULAR_ANCHOR: "anchor", CHALLENGING_RIVALRY: "rivalry",
  COMEDIC_PLAYFUL: "playful", FEMALE_INTERFERENCE: "female",
};

const find = <T extends { start_f: number; end_f: number }>(list: T[], f: number): T | undefined =>
  list.find((x) => f >= x.start_f && f < x.end_f);

const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const Tile: React.FC<{ turn: PTurn; on: boolean; level: number; w: number }> = ({ turn, on, level, w }) => {
  const a = actorOf(turn);
  return (
    <div style={{
      width: w, height: 188, borderRadius: 22, background: on ? "#FFFFFF" : "rgba(255,255,255,0.55)",
      border: `3px solid ${on ? a.color : "rgba(17,17,20,0.12)"}`, boxShadow: on ? `0 10px 30px ${a.color}33` : "none",
      display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "16px 18px", fontFamily: F.body,
    }}>
      <div>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: a.color }}>{a.name}</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: C.ink, marginTop: 4 }}>{turn.voice}</div>
        <div style={{ fontFamily: F.mono, fontSize: 15, color: "#6B6B73", marginTop: 2 }}>{TAG_LABEL[turn.emotion_tag] ?? turn.emotion_tag}</div>
      </div>
      <div style={{ height: 34, display: "flex", alignItems: "flex-end", gap: 5 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const lv = Math.pow(level, 0.55);
          const h = on ? Math.max(0.1, lv * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + level * 9)))) : 0.1;
          return <div key={i} style={{ width: 8, height: `${Math.round(h * 100)}%`, borderRadius: 4, background: on ? a.color : "rgba(17,17,20,0.18)" }} />;
        })}
      </div>
    </div>
  );
};

const RigCard: React.FC<{ scene: PScene; frame: number; turn?: PTurn }> = ({ scene, frame, turn }) => {
  // one tile per distinct actor in this scene, in the order they first speak
  const seen: PTurn[] = [];
  for (const t of scene.turns) if (!seen.some((s) => s.actor === t.actor)) seen.push(t);
  const level = turn ? turn.envelope[frame - turn.start_f] ?? 0 : 0;
  const w = seen.length >= 3 ? 330 : 400;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", gap: 26 }}>
        {seen.map((t) => <Tile key={t.actor} turn={t} on={!!turn && turn.actor === t.actor} level={turn && turn.actor === t.actor ? level : 0} w={w} />)}
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 15, letterSpacing: 1.5, color: "#8A8A93" }}>
        ANIMATIC · CHARACTER RIG NOT BUILT YET · BARS = MEASURED VOICE LEVEL
      </div>
    </div>
  );
};

const CaptureCard: React.FC<{ shot: Extract<PShot, { kind: "capture_placeholder" }> }> = ({ shot }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 34, fontFamily: F.body }}>
    <div style={{
      width: 214, height: 372, borderRadius: 32, background: "#0B0B0D", border: "6px solid #1D1D1F", position: "relative",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: "#F5F5F7", textAlign: "center",
    }}>
      <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: "#FFC247" }}>CAPTURE NEEDED</div>
      <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 44 }}>{shot.capture}</div>
      <div style={{ fontSize: 14, color: "#A1A1AA", padding: "0 18px" }}>real phone recording goes here</div>
    </div>
    <div style={{ width: 520 }}>
      <div style={{ fontFamily: F.mono, fontSize: 16, letterSpacing: 2, color: "#FF7900", marginBottom: 10 }}>WHAT TO RECORD</div>
      <div style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.3, color: C.ink }}>{shot.describe}</div>
    </div>
  </div>
);

const StillsCard: React.FC<{ shot: Extract<PShot, { kind: "still" }>; frame: number; start: number; end: number }> = ({ shot, frame, start, end }) => {
  const n = shot.files.length;
  const cols = n > 4 ? 3 : 2;
  const p = interpolate(frame, [start, start + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const per = (end - start) / n;
  const hot = Math.min(n - 1, Math.floor((frame - start) / per));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: p }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 300px)`, gap: 14 }}>
        {shot.files.map((f, i) => (
          <div key={f} style={{ borderRadius: 12, overflow: "hidden", border: `4px solid ${i === hot ? "#FF7900" : "rgba(17,17,20,0.1)"}`, background: "#fff" }}>
            <Img src={staticFile(f)} style={{ width: "100%", display: "block" }} />
          </div>
        ))}
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 14, letterSpacing: 1.5, color: "#8A8A93" }}>{shot.label ?? "real stills from the supplied files"}</div>
    </div>
  );
};

const Caption: React.FC<{ turn: PTurn; frame: number }> = ({ turn, frame }) => {
  const ph = turn.phrases.find((p) => frame >= p.start_f && frame < p.end_f)
    ?? [...turn.phrases].reverse().find((p) => frame >= p.start_f);
  if (!ph) return null;
  const a = actorOf(turn);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{
        background: "rgba(17,17,20,0.92)", color: "#F5F5F7", borderRadius: 18, padding: "16px 28px", maxWidth: 1100, textAlign: "center",
        fontFamily: F.body, fontSize: 40, lineHeight: 1.25, fontWeight: 600, borderLeft: `8px solid ${a.color}`,
      }}>
        {ph.words.map((w, i) => {
          const hot = frame >= w.start_f && frame < w.end_f;
          return <span key={i} style={{ color: hot ? "#FFC247" : "#F5F5F7", fontWeight: hot ? 800 : 600 }}>{w.roman}{i < ph.words.length - 1 ? " " : ""}</span>;
        })}
      </div>
    </div>
  );
};

export const RivalryPreview: React.FC<PreviewProps> = ({ assembly }) => {
  const frame = useCurrentFrame();
  const a = assembly ?? STUB;
  const scene = find(a.scenes, frame) ?? a.scenes[a.scenes.length - 1];
  if (!scene) return <AbsoluteFill style={{ background: C.canvas, fontFamily: F.body, alignItems: "center", justifyContent: "center", fontSize: 40 }}>no assembly loaded</AbsoluteFill>;
  const turn = find(scene.turns, frame);
  const t = frame / a.fps;
  const sceneP = interpolate(frame, [scene.start_f, scene.start_f + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shot = scene.shot;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${C.canvas} 0%, ${C.vignette} 100%)`, fontFamily: F.body }}>
      {a.voice_track ? <Audio src={staticFile(a.voice_track.file)} /> : null}
      <div style={{ position: "absolute", left: 40, top: 28, fontFamily: F.mono, fontSize: 16, letterSpacing: 1.5, color: "#8A8A93" }}>
        {a.mode.toUpperCase()} ANIMATIC · {a.episode}
      </div>
      <div style={{ position: "absolute", right: 40, top: 28, fontFamily: F.mono, fontSize: 16, letterSpacing: 1.5, color: "#8A8A93" }}>
        {scene.id} · {scene.beat ?? ""} · {mm(t)}
      </div>
      {scene.editorial_text ? (
        <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center", fontFamily: F.display, fontSize: 64, letterSpacing: 2, color: C.ink, opacity: sceneP }}>
          {scene.editorial_text}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: scene.editorial_text ? 160 : 110, height: 400, display: "flex", alignItems: "center", justifyContent: "center", opacity: sceneP }}>
        {shot.kind === "capture_placeholder" ? <CaptureCard shot={shot} />
          : shot.kind === "still" ? <StillsCard shot={shot} frame={frame} start={scene.start_f} end={scene.end_f} />
          : <RigCard scene={scene} frame={frame} turn={turn} />}
      </div>
      {turn ? <Caption turn={turn} frame={frame} /> : null}
      {turn ? (
        <div style={{ position: "absolute", left: 40, bottom: 26, fontFamily: F.mono, fontSize: 15, color: "#6B6B73" }}>
          {turn.id} · {actorOf(turn).name} · {turn.voice} · {turn.emotion_tag}{turn.persona ? ` · ${turn.persona}` : ""}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(frame / a.total_frames) * 100}%`, background: "linear-gradient(90deg,#FF7900,#FFC247)" }} />
    </AbsoluteFill>
  );
};
