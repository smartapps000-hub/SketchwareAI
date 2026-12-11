// Segment p2-edit-base (beat 6, master 85.16-132.65 s, 2,849 f): how the grid was set up and how the base layers are changed.
// Picture = the owner's REAL PixelLab screen recordings (public/assets/p2rec/screen-20261209-221241.mp4 = A,
// screen-20261209-222020.mp4 = B; windows from config/p2-recording-segments.json, only 1x or faster) inside the 3D PhoneChassis,
// tap rings at the real tap positions, and a left explanation panel per phrase (mute-test). Every action is timed to the
// owner's caption words (clock.masterWords(6), master seconds -> segment frames with segFrame).
// v2 (10 Dec 2026): the two former "CLIP DROPS HERE" slots are filled with his REAL footage. A frame-by-frame OCR scan of both
// recordings (2 s steps over all 786 s, then 0.5 s steps over every window where the tool row shows size / align) found the tool
// labels (size, align, relative position, font) and the LOGO layer rows, but never a size 40 / 25 entry, a Center choice or a
// 130 x 84 entry (the CANCEL / OK dialogs are the font picker). So slot 1 = B 2:19-2:28 (header layer selected, tool row scrolling to
// size / align), slot 2 = A 1:32-1:45 (layers panel, the logo layer and the logo sitting in the shop strip), each with turmeric
// VALUE CALLOUTS (40 / 25 / Center / unhide / 130 x 84) laid over the real footage: annotations, never a fake app screen. A real
// typing take (P2_T3_size-align-logo.mp4, docs/part2-pixellab-asset-request.md section F) can still replace both windows.
// XRecorder_20261205_01.mp4 (his Part-1-era take) is not used: his face bubble sits over the layers panel and the canvas in
// every usable window, and A / B already cover the same steps without it.
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { PhoneChassis } from "../../engine/PhoneChassis";
import { F } from "../../engine/tokens";
import { segFrame, type Segment } from "./clock";
import {
  Chip, INK, IconAlign, IconEye, IconInfo, IconLayers, IconLock, Panel, PanelRow, RecScreen, TapRing, ValueBadge,
  between, clamp01, easeOut, prog, recPt, type RecClipSpec,
} from "./EditKit";

const A = "screen-20261209-221241.mp4";
const B = "screen-20261209-222020.mp4";

/** the two windows of the Beat6Clip slot in MASTER seconds (reported to the lead; the drop-in clip fills both) */
export const BEAT6_SLOT_MASTER: Array<[number, number]> = [
  [107.2, 116.6], // "header name layer select chesi 40 font size ... sub-header ... 25 size lo center align cheyandi."
  [124.3, 132.645], // "Tarvata hide chesi unna logo layer ... unhide chesi ... 130x84 size lo vesukondi." (to the segment end)
];

/** native recording points (576 x 1280 frame) of the taps, measured on extracted frames */
const TAP = {
  openPlp: { x: 392, y: 698 }, // A 7.0 s "open .plp file" row highlighted
  openAdd: { x: 402, y: 705 }, // A 19.8 s "OPEN AND ADD"
  relPos: { x: 62, y: 980 }, // B 74 s tool row, left-most "relative position" tool
  layers: { x: 495, y: 168 }, // A 54.5 s layers icon
};

/** turmeric value callout laid over the real footage (ink text, ink keyline): pops in over 12 f, leaves over 8 f */
const PhoneCallout: React.FC<{ f: number; from: number; to: number; label: string; value: string }> = ({ f, from, to, label, value }) => {
  if (f < from || f >= to) return null;
  const u = easeOut(prog(f, from, 12));
  const out = clamp01((to - f) / 8);
  return (
    <div style={{ position: "absolute", left: 206, top: 92, transform: `translate(-50%, 0) scale(${0.72 + 0.28 * u})`, opacity: Math.min(1, u * 2) * out, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ padding: "3px 14px", borderRadius: 999, background: "#FFFFFF", boxShadow: `0 0 0 2px ${INK}`, fontFamily: F.uiTech, fontWeight: 700, fontSize: 16, letterSpacing: 3, color: INK }}>{label}</div>
      <div style={{ padding: "6px 26px 8px", borderRadius: 18, background: "#E5A500", boxShadow: `0 0 0 3px ${INK}, 4px 8px 14px rgba(17,17,20,0.28)`, fontFamily: F.display, fontSize: 52, lineHeight: 1.05, letterSpacing: 1, color: INK, whiteSpace: "nowrap" }}>{value}</div>
    </div>
  );
};

export const EditBase: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const m = (s: number) => segFrame(seg, s); // master seconds -> segment frame
  const END = seg.frames;

  // recording windows (segment frames), timed to the caption words
  const clips: RecClipSpec[] = [
    { file: A, from: 0, to: m(87.9), src: 4.8, rate: 1 }, // menu -> "open .plp file" (tap 7.0 s)
    { file: A, from: m(87.9), to: m(89.1), src: 11.0, rate: 2 }, // file picker, AiTechApp_2027_*.plp
    { file: A, from: m(89.1), to: m(91.0), src: 18.4, rate: 1 }, // "opening project ... OPEN AND ADD" (tap 19.8 s)
    { file: A, from: m(91.0), to: m(95.35), src: 31.0, rate: 1 }, // the August sheet at 100 %
    { file: B, from: m(95.35), to: m(97.9), src: 72.9, rate: 1 }, // tool row: relative position / size / padding
    { file: A, from: m(97.9), to: m(103.3), src: 112.0, rate: 3 }, // layers panel: locked grid rows (lock icons)
    { file: A, from: m(103.3), to: m(107.2), src: 49.38, rate: 1.6 }, // zoom to the shop strip, layers icon tap (54.5 s)
    { file: B, from: m(116.6), to: m(124.3), src: 77.0, rate: 2.5 }, // font picker: Anu fonts, then Telugu-Fonts-150+
    { file: B, from: m(107.2), to: m(116.6), src: 139.0, rate: 1 }, // slot 1: header layer selected, tool row scrolls to size / align
    { file: A, from: m(124.3), to: seg.frames, src: 92.0, rate: 1.6 }, // slot 2: layers panel + the logo layer sitting in the shop strip
  ];
  // tap times in segment frames (source tap second -> master second of that window)
  const tapAt = (c: RecClipSpec, srcSec: number) => c.from + Math.round(((srcSec - c.src) / c.rate) * 60);
  const taps = [
    { at: tapAt(clips[0], 7.0), p: recPt(TAP.openPlp.x, TAP.openPlp.y), light: true },
    { at: tapAt(clips[2], 19.8), p: recPt(TAP.openAdd.x, TAP.openAdd.y), light: true },
    { at: m(96.45), p: recPt(TAP.relPos.x, TAP.relPos.y), light: false },
    { at: tapAt(clips[6], 54.5), p: recPt(TAP.layers.x, TAP.layers.y), light: false },
  ];

  // day-row guides on the 100 % sheet (A 31-35 s): sheet native rect x 25-550, y 213-913 (0.3646 px per canvas px),
  // day rows SUN..SAT from canvas y 704, pitch 145, grid x 28-1030
  const K = 525 / 1440;
  const gA = m(91.3);
  const guides = Array.from({ length: 7 }, (_, i) => {
    const p0 = recPt(25 + 28 * K, 213 + (704 + i * 145) * K);
    const p1 = recPt(25 + 1030 * K, 213 + (704 + (i + 1) * 145) * K - 3);
    return { x: p0.x, y: p0.y, w: p1.x - p0.x, h: p1.y - p0.y, at: gA + i * 7 };
  });
  const showGuides = between(f, gA, m(95.35));
  const eqAt = m(93.7); // "samana dooram"

  const S1 = [m(107.2), m(116.6)];
  const S2 = [m(124.3), END];

  return (
    <>
      {/* ---------------------------------------------------------------- left explanation panels (mute-test) */}
      <Panel f={f} from={0} to={m(91.0)} kicker="BASE LAYERS · STEP 1" title="OPEN THE .PLP FILE">
        <PanelRow f={f} at={6} active={f < taps[0].at} done={f >= taps[0].at}>⋮ Menu</PanelRow>
        <PanelRow f={f} at={taps[0].at} active={between(f, taps[0].at, taps[1].at)} done={f >= taps[1].at}>open .plp file</PanelRow>
        <PanelRow f={f} at={m(89.1)} active={f >= taps[1].at}>OPEN AND ADD</PanelRow>
      </Panel>
      <Panel f={f} from={m(91.0)} to={m(99.45)} kicker="HOW THE GRID WAS SET" title="7 DAYS · EQUAL BOXES">
        <PanelRow f={f} at={m(91.16)} active={f < m(95.39)} done={f >= m(95.39)}>7 day rows, same size</PanelRow>
        <PanelRow f={f} at={m(93.77)} active={false} done={f >= m(95.39)}>equal spacing</PanelRow>
        <PanelRow f={f} at={m(95.39)} active={between(f, m(95.39), m(98.51))} done={f >= m(98.51)}>position + relative position</PanelRow>
        <PanelRow f={f} at={m(98.51)} active={f >= m(98.51)} icon={<IconLock />}>grid locked</PanelRow>
      </Panel>
      <Panel f={f} from={m(99.45)} to={m(104.2)} kicker="WHY IT IS LOCKED" title="GRID LOCKED = PRINT MARGINS SAFE">
        <MarginDiagram f={f} at={m(101.81)} />
      </Panel>
      <Panel f={f} from={m(104.2)} to={S1[0]} kicker="BASE LAYERS · YOUR NAME" title="TAP THE LAYERS ICON">
        <PanelRow f={f} at={m(106.16)} active icon={<IconLayers />}>layers</PanelRow>
      </Panel>
      <Panel f={f} from={S1[0]} to={S1[1]} kicker="SHOP STRIP · TEXT LAYERS" title="NAME + ADDRESS">
        <PanelRow f={f} at={m(107.3)} active={between(f, m(107.3), m(111.61))} done={f >= m(111.61)}>
          header name <ValueBadge f={f} at={m(109.1)}>40</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(111.61)} active={between(f, m(111.61), m(115.49))} done={f >= m(115.49)}>
          phone + address <ValueBadge f={f} at={m(114.39)}>25</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(115.49)} active={f >= m(115.49)} icon={<IconAlign />}>center align</PanelRow>
      </Panel>
      <Panel f={f} from={S1[1]} to={S2[0]} kicker="YOUR FAVOURITE FONTS" title="ANU + TELUGU FONTS">
        <div style={{ display: "flex", gap: 18, height: 70, alignItems: "center" }}>
          <Chip f={f} at={m(117.81)}>ANU FONTS</Chip>
          <Chip f={f} at={m(118.83)}>TELUGU FONTS</Chip>
        </div>
        <PanelRow f={f} at={m(120.87)} active icon={<IconInfo />}>
          install videos: card + description
        </PanelRow>
      </Panel>
      <Panel f={f} from={S2[0]} to={END + 1} kicker="SHOP STRIP · LOGO" title="UNHIDE THE LOGO">
        <PanelRow f={f} at={m(125.12)} active={between(f, m(125.12), m(127.8))} done={f >= m(127.8)} icon={<IconLayers />}>hidden logo layer</PanelRow>
        <PanelRow f={f} at={m(127.8)} active={between(f, m(127.8), m(129.42))} done={f >= m(129.42)} icon={<IconEye />}>unhide</PanelRow>
        <PanelRow f={f} at={m(129.42)} active={f >= m(129.42)}>
          logo, no background <ValueBadge f={f} at={m(130.42)}>130x84</ValueBadge>
        </PanelRow>
      </Panel>

      {/* ---------------------------------------------------------------- the phone with his real recordings */}
      <PhoneChassis x={1392} y={548} tiltDeg={-16} tiltX={2} entryFrame={0} entryDur={34} statusTone="dark" statusTime="10:24">
        <div style={{ position: "absolute", inset: 0, background: "#000" }}>
          {clips.map((c, i) => <RecScreen key={i} clip={c} />)}
          {/* value callouts over his real footage (annotations): header 40, sub-header 25 + Center, unhide, logo 130 x 84 */}
          <PhoneCallout f={f} from={m(108.7)} to={m(111.4)} label="HEADER NAME" value="SIZE 40" />
          <PhoneCallout f={f} from={m(113.9)} to={m(115.3)} label="SUB-HEADER" value="SIZE 25" />
          <PhoneCallout f={f} from={m(115.49)} to={m(116.6)} label="ALIGN" value="CENTER" />
          <PhoneCallout f={f} from={m(127.6)} to={m(130.0)} label="LOGO LAYER" value="UNHIDE" />
          <PhoneCallout f={f} from={m(130.3)} to={END} label="LOGO SIZE" value="130 × 84" />
          {/* day-row guides + equal-spacing ticks on the real sheet */}
          {showGuides
            ? guides.map((g, i) => {
                if (f < g.at) return null;
                const u = easeOut(prog(f, g.at, 10));
                const fade = clamp01((m(95.35) - f) / 8);
                return (
                  <div key={i} style={{ position: "absolute", left: g.x, top: g.y, width: g.w * u, height: g.h, borderRadius: 4, boxSizing: "border-box", opacity: fade,
                    border: `2px solid ${INK}`, boxShadow: "0 0 0 1.5px rgba(255,255,255,0.85)" }} />
                );
              })
            : null}
          {showGuides && f >= eqAt
            ? guides.slice(0, 6).map((g, i) => {
                const u = easeOut(prog(f, eqAt + i * 4, 10));
                const x = g.x + g.w + 6;
                return (
                  <div key={`eq${i}`} style={{ position: "absolute", left: x, top: g.y + g.h - 5, width: 14, height: 10, opacity: u * clamp01((m(95.35) - f) / 8) }}>
                    <div style={{ position: "absolute", left: 0, top: 1, width: 14, height: 3, background: INK, borderRadius: 2 }} />
                    <div style={{ position: "absolute", left: 0, top: 6, width: 14, height: 3, background: INK, borderRadius: 2 }} />
                  </div>
                );
              })
            : null}
          {taps.map((t, i) => <TapRing key={i} f={f} at={t.at} x={t.p.x} y={t.p.y} light={t.light} />)}
        </div>
      </PhoneChassis>
    </>
  );
};

/** a print sheet with its safe margin dashed and a green check (ours, schematic) */
const MarginDiagram: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const u = easeOut(prog(f, at, 14));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30, height: 190 }}>
      <svg width={150} height={190} viewBox="0 0 150 190">
        <rect x={6} y={6} width={138} height={178} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
        <rect x={22} y={22} width={106} height={146} rx={4} fill="none" stroke={INK} strokeWidth={2.5} strokeDasharray="7 6" opacity={0.35 + 0.65 * u} />
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 3 }, (_, c) => (
          <rect key={`${r}_${c}`} x={30 + c * 31} y={34 + r * 31} width={27} height={27} rx={3} fill="#EDEDF1" stroke={INK} strokeWidth={1.4} />
        )))}
      </svg>
      <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 32, lineHeight: 1.35, color: INK, opacity: u }}>
        nothing moves,
        <br />
        nothing is cut
        <br />
        when you print
      </div>
    </div>
  );
};
