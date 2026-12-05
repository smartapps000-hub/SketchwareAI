// Optional design-skill sting (prop jaiHindSting), references/jai-hind-ending.md: "Jai Hind" / "Jai Bharat" in
// phonetic English letters, two slam strikes locked to the owner's recording, a hold, a hard cut to black.
//   0.00-0.30  the last lockup frame holds and pushes in 100 -> 104 %
//   0.30       strike 1 "JAI HIND": slams in from 130 % in 4 frames (30 fps), flash, 6 px shake, saffron burst
//   1.05       strike 2 "JAI BHARAT" (15 % bigger): from 150 %, tricolour bands wipe in 6 frames, 24-spoke
//              chakra turns in 8 frames, 10 px shake, flash, particles
//   1.05-1.55  hold, slow 3 % scale-up
//   1.55       hard cut to black (the "tak" click is on this frame, see STING_CUES)
// Flag colours are used as graphic elements only (bands, burst, particles, chakra line art): no flag image,
// no national emblem. The scene is a pure function of absolute time t, like every other scene.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { StudioCanvas } from "../engine/Canvas";
import { clamp01 } from "../engine/motion";
import { C, F } from "../engine/tokens";
import { DURATION_S, STING } from "../data/videoData";
import { Act04 } from "./Act04";

const SAFFRON = "#FF9933";
const GREEN = "#138808";
const NAVY = "#000080";
const FRAME = 1 / 30; // the skill counts frames at 30 fps; the engine renders 60

const quart = (x: number) => 1 - Math.pow(1 - clamp01(x), 4); // hard ease-out
const slam = (u: number, at: number, from: number) => 1 + (from - 1) * (1 - quart((u - at) / (4 * FRAME)));
const shake = (u: number, at: number, amp: number): [number, number] => {
  const p = (u - at) / (6 * FRAME);
  if (p < 0 || p > 1) return [0, 0];
  const d = 1 - p;
  return [Math.sin(u * 211) * amp * d, Math.cos(u * 263) * amp * d];
};
const flash = (u: number, at: number) => {
  const p = (u - at) / (2 * FRAME);
  return p < 0 || p > 1 ? 0 : 0.55 * (1 - p);
};

const Chakra: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="-110 -110 220 220" width={size} height={size} style={{ overflow: "visible" }}>
    <circle r={100} fill="none" stroke={NAVY} strokeWidth={5} />
    <circle r={14} fill="none" stroke={NAVY} strokeWidth={4} />
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i * 15 * Math.PI) / 180;
      return (
        <g key={i}>
          <line x1={Math.cos(a) * 14} y1={Math.sin(a) * 14} x2={Math.cos(a) * 96} y2={Math.sin(a) * 96} stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
          <circle cx={Math.cos(a + Math.PI / 24) * 88} cy={Math.sin(a + Math.PI / 24) * 88} r={3.2} fill={NAVY} />
        </g>
      );
    })}
  </svg>
);

const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  x: (random(`sp-x${i}`) - 0.5) * 1100,
  y: (random(`sp-y${i}`) - 0.5) * 520,
  rise: 70 + random(`sp-r${i}`) * 200,
  size: 6 + random(`sp-s${i}`) * 8,
  color: [SAFFRON, GREEN, "#FFFFFF"][i % 3],
  delay: random(`sp-d${i}`) * 0.12,
}));

export const Sting: React.FC<{ t: number; grain: boolean }> = ({ t, grain }) => {
  const u = t - STING.at + 1e-6; // frame times like 36.55 - 35 come out as 1.5499999: without this the cut lands a frame late
  const { strike1: s1, strike2: s2, cut } = STING;

  // 1) the last lockup frame holds and pushes in until strike 1
  if (u < s1) {
    const k = clamp01(u / s1);
    return (
      <AbsoluteFill style={{ background: C.canvas }}>
        <AbsoluteFill style={{ scale: `${1 + 0.04 * k * k}` }}>
          <Act04 t={DURATION_S - 1 / 60} grain={grain} mascotOutline={false} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 4) hard cut to black
  if (u >= cut) return <AbsoluteFill style={{ background: "#000" }} />;

  // 2-3) strikes and hold
  const [x1, y1] = shake(u, s1, 6);
  const [x2, y2] = shake(u, s2, 10);
  const hold = 1 + 0.03 * clamp01((u - s2 - 4 * FRAME) / (cut - s2 - 4 * FRAME));
  const on2 = u >= s2;
  const bands = clamp01((u - s2) / (6 * FRAME));
  const chakra = quart((u - s2) / (8 * FRAME));
  const burst = (at: number, big: number) => {
    const p = clamp01((u - at) / 0.45);
    return { scale: 0.5 + big * quart(p), opacity: u < at ? 0 : 0.5 * (1 - p) };
  };
  const b1 = burst(s1, 1.0);
  const b2 = burst(s2, 1.5);
  const fl = Math.max(flash(u, s1), flash(u, s2));
  const pu = clamp01((u - s2) / (cut - s2));

  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={t} focus={[]} grain={grain} />
      <AbsoluteFill style={{ translate: `${x1 + x2}px ${y1 + y2}px`, scale: `${hold}` }}>
        {/* saffron bursts behind the text */}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              position: "absolute",
              width: 760,
              height: 760,
              borderRadius: "50%",
              top: 540 - 380 - 110,
              background: `radial-gradient(circle, ${SAFFRON} 0%, rgba(255,153,51,0) 68%)`,
              scale: `${b1.scale}`,
              opacity: b1.opacity,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 900,
              height: 900,
              borderRadius: "50%",
              top: 540 - 450 + 80,
              background: `radial-gradient(circle, ${C.accentGold} 0%, rgba(255,194,71,0) 68%)`,
              scale: `${b2.scale}`,
              opacity: b2.opacity,
            }}
          />
        </AbsoluteFill>

        {/* 24-spoke chakra, navy line art at 24 %, behind the words, turns in with strike 2 */}
        {on2 ? (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                opacity: 0.24 * clamp01(chakra * 1.6),
                rotate: `${-90 * (1 - chakra)}deg`,
                filter: "drop-shadow(0 0 18px rgba(0,0,128,0.35))",
                marginTop: -10,
              }}
            >
              <Chakra size={500} />
            </div>
          </AbsoluteFill>
        ) : null}

        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div
            style={{
              fontFamily: F.display,
              fontSize: 200,
              lineHeight: 1,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: C.ink,
              scale: `${slam(u, s1, 1.3)}`,
            }}
          >
            {STING.words[0]}
          </div>
          {on2 ? (
            <div
              style={{
                fontFamily: F.display,
                fontSize: 230,
                lineHeight: 1,
                textTransform: "uppercase",
                letterSpacing: 2,
                color: C.accent,
                marginTop: 40,
                scale: `${slam(u, s2, 1.5)}`,
              }}
            >
              {STING.words[1]}
            </div>
          ) : (
            <div style={{ height: 270 }} />
          )}
          <div style={{ display: "flex", width: 900, height: 14, marginTop: 56, borderRadius: 7, overflow: "hidden", clipPath: `inset(0 ${(1 - bands) * 100}% 0 0)` }}>
            <div style={{ flex: 1, background: SAFFRON }} />
            <div style={{ flex: 1, background: "#FFFFFF", boxShadow: "inset 0 0 0 1px #D1D1D6" }} />
            <div style={{ flex: 1, background: GREEN }} />
          </div>
        </AbsoluteFill>

        {/* particles in the flag colours drift up through the hold */}
        {on2
          ? PARTICLES.map((p, i) => {
              const k = clamp01((pu - p.delay) / (1 - p.delay));
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 960 + p.x,
                    top: 540 + p.y - p.rise * k,
                    width: p.size,
                    height: p.size,
                    borderRadius: "50%",
                    background: p.color,
                    boxShadow: p.color === "#FFFFFF" ? "0 0 0 1px #C7C7CC" : undefined,
                    opacity: Math.min(1, k * 8) * (1 - k * k) * 0.9,
                  }}
                />
              );
            })
          : null}
      </AbsoluteFill>
      {/* 2-frame impact flash on each strike (gold on the light canvas: white would not show) */}
      <AbsoluteFill style={{ background: C.accentGold, opacity: fl, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
