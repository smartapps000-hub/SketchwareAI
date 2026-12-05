// ACT 01 - The Problem (0-6 s): snap pull-back, "Laptop ledu" / "PC ledu" each cut in half by the
// knife on the spoken "ledu", fast jump cuts over the debris, "Mari ela?", 0.4 s strategic silence
// at 5.00 s, then a zoom-through into the orange core that becomes Act 02's vortex.
import React from "react";
import { AbsoluteFill } from "remotion";
import { StudioCanvas } from "../engine/Canvas";
import { KineticLine } from "../engine/Kinetic";
import { Desktop, KnifePass, Laptop, WarningBadge } from "../engine/Objects";
import { clamp01, drift, easeInCubic, HEAVY, ramp, SNAP, sp } from "../engine/motion";
import { C } from "../engine/tokens";
import { CUES, LINES, SLOTS } from "../data/videoData";
import { MascotSlot } from "../engine/Mascot";

const cueAt = (id: string) => CUES.find((c) => c.id === id)!.at;
const KNIFE_LAPTOP = () => cueAt("knife.laptop") + 0.075; // contact = the "tak"
const KNIFE_PC = () => cueAt("knife.pc") + 0.075;
const CUT1 = 1.86; // jump cut to the PC
const JUMPS = [3.2, 3.4, 3.6];
const MARI = 3.78;
const FREEZE: [number, number] = [5.0, 5.4];
const THROUGH = 5.4; // zoom-through starts

/** Two halves that settle on the floor with a heavy spring (overshoot = bounce). */
const Debris: React.FC<{
  t: number;
  at: number;
  w: number;
  h: number;
  angle: number;
  land: { a: [number, number, number]; b: [number, number, number] };
  children: React.ReactNode;
}> = ({ t, at, w, h, angle, land, children }) => {
  const a = (angle * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const L = Math.hypot(w, h);
  const ux = Math.cos(a) * L;
  const uy = Math.sin(a) * L;
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const poly = (s: number) =>
    `polygon(${cx - ux}px ${cy - uy}px, ${cx + ux}px ${cy + uy}px, ${cx + ux + s * nx * L}px ${cy + uy + s * ny * L}px, ${
      cx - ux + s * nx * L
    }px ${cy - uy + s * ny * L}px)`;
  if (t < at) return <div style={{ position: "relative", width: w, height: h }}>{children}</div>;
  const u = t - at;
  const k = sp(u, { f: 1.25, zeta: 0.42 });
  const kick = Math.exp(-u * 7) * Math.sin(Math.min(u * 18, Math.PI)) * 26; // instant separation along the normal
  const piece = (s: number, [dx, dy, rot]: [number, number, number]) => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: poly(s),
        translate: `${dx * k + s * nx * kick}px ${dy * k + s * ny * kick}px`,
        rotate: `${rot * k}deg`,
        transformOrigin: "50% 50%",
      }}
    >
      {children}
    </div>
  );
  const flash = 1 - clamp01(u / 0.28);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {piece(-1, land.a)}
      {piece(1, land.b)}
      {flash > 0 ? (
        <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line
            x1={cx - Math.cos(a) * w * 0.62}
            y1={cy - Math.sin(a) * w * 0.62}
            x2={cx + Math.cos(a) * w * 0.62}
            y2={cy + Math.sin(a) * w * 0.62}
            stroke="#fff"
            strokeWidth={12 * flash}
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 14px #FFB877)" }}
          />
        </svg>
      ) : null}
    </div>
  );
};

// world positions (px, 1920 x 1080 stage); the camera frames them per shot
const LAPTOP = { x: 1250, y: 520, w: 560, h: 370 };
const PC = { x: 640, y: 500, w: 600, h: 432 };
const ANG = -28;

const camera = (t: number) => {
  // returns scale and the stage point that sits at screen centre
  if (t < CUT1) {
    const k = sp(t, SNAP);
    return { s: 1.9 - 0.9 * k, cx: LAPTOP.x - 140 * (1 - k), cy: 540, blur: 14 * (1 - clamp01(t / 0.3)) };
  }
  if (t < JUMPS[0]) {
    const k = sp(t - CUT1, SNAP);
    return { s: 1.14 - 0.14 * k, cx: 900 - 60 * (1 - k), cy: 540, blur: 0 };
  }
  if (t < JUMPS[1]) return { s: 1.75, cx: LAPTOP.x + 20, cy: 700, blur: 0 };
  if (t < JUMPS[2]) return { s: 1.6, cx: PC.x + 40, cy: 690, blur: 0 };
  if (t < MARI) return { s: 1.12, cx: 960, cy: 600, blur: 0 };
  const k = sp(t - MARI, HEAVY);
  return { s: 1.12 - 0.12 * k, cx: 960, cy: 600 - 60 * k, blur: 0 };
};

export const Act01: React.FC<{ t: number; grain: boolean; mascotOutline: boolean }> = ({ t: real, grain, mascotOutline }) => {
  // strategic silence: the picture holds its breath (grain keeps moving)
  const t = real >= FREEZE[0] && real < FREEZE[1] ? FREEZE[0] : real;
  const cam = camera(t);
  const through = ramp(real, THROUGH, 0.6, easeInCubic);
  const textAway = ramp(t, MARI, 0.5); // debris steps back behind "Mari ela?"
  const kL = KNIFE_LAPTOP();
  const kP = KNIFE_PC();
  const laptopIn = sp(t - 0.04, HEAVY);
  const pcIn = t >= CUT1 ? sp(t - CUT1, { f: 2.2, zeta: 0.5 }) : 0;
  const focus =
    t < CUT1
      ? [{ x: 960 + (LAPTOP.x - cam.cx) * cam.s, y: 540, r: 520 }]
      : t < MARI
        ? [
            { x: 960 + (PC.x - cam.cx) * cam.s, y: 540, r: 520 },
            { x: 960 + (LAPTOP.x - cam.cx) * cam.s, y: 640, r: 380, strength: 0.6 },
          ]
        : [];
  return (
    <AbsoluteFill>
      <StudioCanvas t={real} focus={focus} grain={grain} dim={0} />
      {/* stage */}
      <AbsoluteFill
        style={{
          translate: `${960 - cam.cx * cam.s}px ${540 - cam.cy * cam.s}px`,
          scale: `${cam.s * (1 + through * 0.6)}`,
          transformOrigin: "0 0",
          filter: `blur(${cam.blur + textAway * 7 + through * 10}px)`,
          opacity: 1 - textAway * 0.55 - through * 0.45,
        }}
      >
        {/* contact shadows */}
        <div
          style={{
            position: "absolute",
            left: LAPTOP.x - 300,
            top: 790,
            width: 600,
            height: 60,
            borderRadius: "50%",
            background: "radial-gradient(closest-side, rgba(20,20,30,0.22), rgba(20,20,30,0))",
            opacity: laptopIn,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: LAPTOP.x - LAPTOP.w / 2,
            top: LAPTOP.y - LAPTOP.h / 2 + drift(t, "lap", 2) + (1 - laptopIn) * 160,
            scale: `${0.6 + 0.4 * laptopIn}`,
            opacity: clamp01(t / 0.2),
          }}
        >
          <Debris t={t} at={kL} w={LAPTOP.w} h={LAPTOP.h} angle={ANG} land={{ a: [-70, 150, -11], b: [90, 230, 16] }}>
            <Laptop w={LAPTOP.w} />
          </Debris>
          <div style={{ position: "absolute", right: -30, top: -70, opacity: t < kL ? 1 : 1 - clamp01((t - kL) / 0.15) }}>
            <WarningBadge t={t} at={cueAt("alert.laptop")} />
          </div>
        </div>
        {t >= CUT1 ? (
          <>
            <div
              style={{
                position: "absolute",
                left: PC.x - 320,
                top: 790,
                width: 640,
                height: 60,
                borderRadius: "50%",
                background: "radial-gradient(closest-side, rgba(20,20,30,0.22), rgba(20,20,30,0))",
                opacity: pcIn,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: PC.x - PC.w / 2,
                top: PC.y - PC.h / 2 + drift(t, "pc", 2),
                scale: `${0.55 + 0.45 * pcIn}`,
              }}
            >
              <Debris t={t} at={kP} w={PC.w} h={PC.h} angle={ANG + 6} land={{ a: [-60, 150, -9], b: [80, 200, 13] }}>
                <Desktop w={PC.w} />
              </Debris>
              <div style={{ position: "absolute", right: 120, top: -84, opacity: t < kP ? 1 : 1 - clamp01((t - kP) / 0.15) }}>
                <WarningBadge t={t} at={cueAt("alert.pc")} />
              </div>
            </div>
          </>
        ) : null}
        <KnifePass t={t} at={kL} x={LAPTOP.x} y={LAPTOP.y} angle={ANG} />
        <KnifePass t={t} at={kP} x={PC.x} y={PC.y} angle={ANG + 6} />
        {SLOTS.mascot || mascotOutline ? (
          <MascotSlot t={t} x={t < CUT1 ? LAPTOP.x + 380 : PC.x + 420} y={560} dashAt={t < CUT1 ? kL - 0.45 : kP - 0.45} outline={mascotOutline} />
        ) : null}
      </AbsoluteFill>
      {/* captions (screen space) */}
      <AbsoluteFill style={{ scale: `${1 + through * 5}`, opacity: 1 - through, filter: `blur(${through * 18}px)` }}>
        {LINES.filter((l) => l.in < 6).map((l) => (
          <KineticLine key={l.id} line={l} t={t} />
        ))}
      </AbsoluteFill>
      {/* orange core blooming out of the zoom-through: Act 02 opens on the same disc */}
      {real >= THROUGH ? <CoreDisc u={ramp(real, THROUGH, 0.6)} /> : null}
      {/* jump-cut flash frames */}
      {[CUT1, ...JUMPS].map((j) =>
        real >= j && real < j + 0.05 ? <AbsoluteFill key={j} style={{ background: "#fff", opacity: 0.55 }} /> : null,
      )}
    </AbsoluteFill>
  );
};

export const CoreDisc: React.FC<{ u: number }> = ({ u }) => {
  const r = 10 + 150 * easeInCubic(u);
  return (
    <div
      style={{
        position: "absolute",
        left: 960 - r,
        top: 540 - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: `radial-gradient(circle at 45% 40%, #FFE3A0, ${C.accentGold} 45%, ${C.accent} 100%)`,
        boxShadow: `0 0 ${60 + 80 * u}px rgba(255,121,0,${0.35 + 0.4 * u})`,
        opacity: clamp01(u * 4),
      }}
    />
  );
};
