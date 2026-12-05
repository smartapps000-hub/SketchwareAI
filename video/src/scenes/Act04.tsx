// ACT 04 - Grand Finale (27.4-35 s): after the second strategic silence, "Thanks darling!": a flying
// kiss of hearts from the mascot's spot lands on the crowned app icon, a warm hug squeezes it, then
// the icon coin-flips into the AiTechApp emblem (designed match cut) on a 4x4 grid with a 35 deg cast
// shadow at 18%, "Make sure you / *Subscribe* / AiTechApp".
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { StudioCanvas } from "../engine/Canvas";
import { KineticLine } from "../engine/Kinetic";
import { AppIcon } from "../engine/App";
import { Check, Crown } from "../engine/Badges";
import { MascotSlot } from "../engine/Mascot";
import { clamp01, drift, easeInOutCubic, easeOutExpo, HEAVY, lerp, ramp, sp, UI } from "../engine/motion";
import { C } from "../engine/tokens";
import { BRAND, CUES, LINES, SLOTS } from "../data/videoData";

const START = 27.4;
const KISS = CUES.find((c) => c.id === "heart.kiss")!.at; // 28.1
const HUG = 29.45;
const FLIP = 30.85;
const FLIP_D = 0.55;
const MASCOT = { x: 1560, y: 600 };
const ICON0 = { x: 960, y: 520, s: 300 };
const EMBLEM = { x: 600, y: 540, s: 400 };

const Heart: React.FC<{ size: number; color?: string; stroke?: boolean; draw?: number }> = ({ size, color = C.orange, stroke, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 92" style={{ overflow: "visible" }}>
    <path
      d="M50 88 C20 66 2 48 2 28 C2 13 13 2 27 2 C37 2 45 8 50 16 C55 8 63 2 73 2 C87 2 98 13 98 28 C98 48 80 66 50 88 Z"
      fill={stroke ? "none" : color}
      stroke={stroke ? color : "none"}
      strokeWidth={stroke ? 3 : 0}
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={stroke ? 1 : undefined}
      strokeDashoffset={stroke ? 1 - draw : undefined}
    />
  </svg>
);

/** Hearts blown from the mascot's mouth along arcs to the icon, popping into sparkles on arrival. */
const Kiss: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 12 }).map((_, i) => {
      const t0 = KISS + i * 0.09;
      const u = (t - t0) / 0.75;
      if (u < 0 || u > 1.35) return null;
      const k = easeInOutCubic(clamp01(u));
      const bend = (random("kb" + i) - 0.5) * 420;
      const tx = ICON0.x + (random("kx" + i) - 0.5) * 140;
      const ty = ICON0.y + (random("ky" + i) - 0.5) * 140;
      const x = lerp(MASCOT.x, tx, k);
      const y = lerp(MASCOT.y - 60, ty, k) + Math.sin(k * Math.PI) * bend;
      const size = 64 + 52 * random("ks" + i);
      const burst = clamp01((u - 1) / 0.35);
      return (
        <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 }}>
          {burst === 0 ? (
            <div style={{ rotate: `${(random("kr" + i) - 0.5) * 50 + k * 30}deg`, scale: `${0.4 + 0.6 * Math.sin(Math.min(u, 0.5) * Math.PI)}` }}>
              <Heart size={size} color={i % 3 === 0 ? "#FF7A93" : C.orange} />
            </div>
          ) : (
            <svg width={size} height={size} style={{ overflow: "visible", opacity: 1 - burst }}>
              {Array.from({ length: 6 }).map((__, j) => {
                const a = (j / 6) * Math.PI * 2 + i;
                const r = 8 + 40 * easeOutExpo(burst);
                return <circle key={j} cx={size / 2 + Math.cos(a) * r} cy={size / 2 + Math.sin(a) * r} r={3.5 * (1 - burst) + 1} fill="#FFD166" />;
              })}
            </svg>
          )}
        </div>
      );
    })}
  </>
);

/** 4x4 grid of hairline tiles behind the emblem, entering in a diagonal wave. */
const Grid: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const tile = 118;
  const gap = 14;
  const span = tile * 4 + gap * 3;
  return (
    <div style={{ position: "absolute", left: EMBLEM.x - span / 2, top: EMBLEM.y - span / 2, width: span, height: span }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const k = sp(t - at - (r + c) * 0.045, UI);
        if (k <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c * (tile + gap),
              top: r * (tile + gap),
              width: tile,
              height: tile,
              borderRadius: 26,
              background: (r + c) % 2 ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.55)",
              border: "1.5px solid #E2E2E8",
              boxShadow: "0 10px 24px rgba(20,20,30,0.06)",
              scale: `${k}`,
              opacity: clamp01(k * 1.5),
              translate: `0 ${drift(t, "g" + i, 1.5)}px`,
            }}
          />
        );
      })}
    </div>
  );
};

/** Long cast shadow at 35 deg, 18% at the emblem fading to 0: the circle swept along the light direction. */
const CastShadow: React.FC<{ r: number; length: number; opacity: number }> = ({ r, length, opacity }) => {
  const a = (35 * Math.PI) / 180;
  const dx = Math.cos(a) * length;
  const dy = Math.sin(a) * length;
  const nx = -Math.sin(a) * r;
  const ny = Math.cos(a) * r;
  const pad = r + length;
  const cx = pad;
  const cy = pad;
  const d = `M${cx + nx} ${cy + ny} L${cx + dx + nx} ${cy + dy + ny} A${r} ${r} 0 0 0 ${cx + dx - nx} ${cy + dy - ny} L${cx - nx} ${cy - ny} Z`;
  return (
    <svg width={pad * 2} height={pad * 2} style={{ position: "absolute", left: -pad, top: -pad, overflow: "visible", opacity }}>
      <defs>
        <linearGradient id="cast" gradientUnits="userSpaceOnUse" x1={cx} y1={cy} x2={cx + dx} y2={cy + dy}>
          <stop offset="0" stopColor="#1D1D1F" stopOpacity="0.18" />
          <stop offset="1" stopColor="#1D1D1F" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#cast)" />
    </svg>
  );
};

export const Act04: React.FC<{ t: number; grain: boolean; mascotOutline: boolean }> = ({ t, grain, mascotOutline }) => {
  const flip = ramp(t, FLIP, FLIP_D, easeInOutCubic);
  const travel = sp(t - FLIP, { f: 1.4, zeta: 0.62 });
  const ex = lerp(ICON0.x, EMBLEM.x, travel);
  const ey = lerp(ICON0.y, EMBLEM.y, travel);
  const size = lerp(ICON0.s, EMBLEM.s, travel);
  const showLogo = flip >= 0.5;
  const rotY = flip * 180;
  // hug: a heart outline draws itself around the icon, then squeezes it
  const hugDraw = ramp(t, HUG - 0.45, 0.45, easeOutExpo);
  const squeeze = t >= HUG ? sp(t - HUG, { f: 1.6, zeta: 0.35 }) : 0;
  const squash = t >= HUG ? 1 - 0.07 * Math.sin(Math.min(1, (t - HUG) / 0.5) * Math.PI) : 1;
  const hugOut = ramp(t, FLIP - 0.25, 0.3);
  const checkOut = 1 - ramp(t, START, 0.35);
  const crownDrop = sp(t - (FLIP + FLIP_D - 0.1), HEAVY);
  const shadow = ramp(t, FLIP + FLIP_D - 0.1, 0.5);
  const focus = t < FLIP ? [{ x: ICON0.x, y: ICON0.y, r: 460 }] : [{ x: EMBLEM.x, y: EMBLEM.y, r: 520, strength: 0.9 }];
  return (
    <AbsoluteFill>
      <StudioCanvas t={t} focus={focus} grain={grain} marks={{ sketch: ramp(t, FLIP + 0.1, 0.5), aitech: 1 - ramp(t, FLIP, 0.4) }} />
      {t >= FLIP - 0.05 ? <Grid t={t} at={FLIP} /> : null}
      {/* hearts glow behind the icon during the kiss and the hug */}
      {t < FLIP + 0.2 ? (
        <div
          style={{
            position: "absolute",
            left: ICON0.x - 330,
            top: ICON0.y - 300,
            opacity: (1 - hugOut) * hugDraw,
            scale: `${1 + 0.06 * squeeze * Math.exp(-(t - HUG) * 2)}`,
          }}
        >
          <Heart size={660} color={C.orange} stroke draw={hugDraw} />
        </div>
      ) : null}
      {/* the icon, coin-flipping into the AiTechApp emblem */}
      <div style={{ position: "absolute", left: ex, top: ey + drift(t, "em", 3) }}>
        {showLogo ? <CastShadow r={size / 2} length={300} opacity={shadow} /> : null}
        <div
          style={{
            position: "absolute",
            left: -size / 2,
            top: -size / 2,
            width: size,
            height: size,
            transform: `perspective(1200px) rotateY(${showLogo ? rotY - 180 : rotY}deg)`,
            scale: `${1 / squash} ${squash}`,
            filter: showLogo ? "drop-shadow(0 22px 30px rgba(20,20,30,0.16))" : "drop-shadow(0 30px 40px rgba(20,20,30,0.22))",
          }}
        >
          {showLogo ? (
            <Img src={staticFile(BRAND.logo)} style={{ width: size, height: size, clipPath: "circle(37.6% at 50.6% 50.3%)", scale: "1.33" }} />
          ) : (
            <AppIcon size={size} glow={12} />
          )}
        </div>
        {/* crown: on the app icon until the flip, then lands on the emblem */}
        <div
          style={{
            position: "absolute",
            left: -size * 0.3,
            top: -size / 2 - size * 0.5 - (t >= FLIP ? 220 * (1 - crownDrop) : 0),
            rotate: `${t >= FLIP ? -10 * crownDrop + 14 * (1 - crownDrop) : 0}deg`,
            opacity: t >= FLIP && t < FLIP + FLIP_D - 0.1 ? 0 : 1,
          }}
        >
          <Crown size={size * 0.6} label={t >= FLIP ? "" : "#1"} />
        </div>
        {checkOut > 0 ? (
          <div style={{ position: "absolute", left: size / 2 - 50, top: size / 2 - 70, opacity: checkOut }}>
            <Check size={110} draw={1} />
          </div>
        ) : null}
      </div>
      <Kiss t={t} />
      {SLOTS.mascot || mascotOutline ? <MascotSlot t={t} x={MASCOT.x} y={MASCOT.y} dashAt={START + 0.15} outline={mascotOutline} /> : null}
      {LINES.filter((l) => l.in >= START).map((l) => (
        <KineticLine key={l.id} line={l} t={t} />
      ))}
    </AbsoluteFill>
  );
};
