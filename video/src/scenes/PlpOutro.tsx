// The closing of the PixelLab tutorial (owner's "emotional cinematic outro", 6 Dec 2026). One continuous story, meaning first, readable with the
// sound off and with every word removed:
//   A  "Mee andari"            people arrive from both sides and stand together in the studio (community; they carry lit phones)
//   B  "premabhimanaltho"      the camera moves in on Chitti, focus moves to him, a few small heart-shaped lights rise from the viewers to
//                              him, he nods warmly (warmth, gratitude)
//   C  "mee AiTechApp"         grid dots of the exact native size run along the four lattice axes and arrive on one node on the same frame:
//                              the unaltered AiTechApp circle ignites there, the studio light answers, Chitti turns his head to it and nods
//   D  "Jai Hind"              a motivated cut to a low-angle shot of the national flag moving in the light; the room takes a tricolour light
//   E  "Jai Bharat"            the camera pulls back through the studio: all of them together under the flag, the AiTechApp identity in the
//                              middle, the grid dots return along their paths; the picture settles and only breathes until the end.
// Everything lives in one CSS-3D stage (CinemaRig, perspective 1200 px): planes at Z -300 / -120 / 0 / +20 / +120 slide against each other.
// The people are plain neutral silhouettes (no real person is imitated), the flag is drawn in code to the official proportions and colours.
import React from "react";
import { AbsoluteFill } from "remotion";
import { StudioCanvas } from "../engine/Canvas";
import { C, F } from "../engine/tokens";
import { clamp01, easeInOutCubic, easeOutExpo, lerp, springHz, drift } from "../engine/motion";
import { Chitti, chittiIconPoint } from "../engine/Chitti";
import { RefCaption } from "../engine/RefCaption";
import { CinemaRig, GridLights, GroundShadow, Plane, camAtKeys, dofBlur, moveBlur, moveBlurFn, PERSPECTIVE, type Cam, type CamKey } from "../engine/CinemaRig";
import { CleanEmblem } from "./PlpExtras";

const KUMKUMA = "#DF142A";
const SAFFRON = "#FF9933";   // the national flag's saffron, green and navy (the owner's brand colours stay in the UI)
const FLAG_GREEN = "#138808";
const CHAKRA = "#000080";

// ---------------------------------------------------------------------------------------------------------------------
// world layout (canvas px, Z = depth towards the camera)
// ---------------------------------------------------------------------------------------------------------------------
const CH = { x: 560, y: 700, w: 620 };                 // Chitti, centre of his artwork
const CH_H = (1087 * CH.w) / 1447;
const CH_FEET = CH.y + CH_H / 2 - 4;
const EMB = { x: 1060, y: 300, size: 220 };             // the AiTechApp circle
const POLE = { x: 1850, top: 150, feet: 975, w: 420, h: 280 };
const Z_BACK = -300;
const Z_MID = -120;
const Z_FLAG = -60;
const Z_FG = 120;

type Fig = { x: number; h: number; v: number; tone: string; acc: string; ph: number };
const TONES = ["#43434E", "#3A3A44", "#4B4B57", "#36363F", "#50505C"];
const ACCENTS = [KUMKUMA, C.accentGold, SAFFRON, "#FFFFFF", FLAG_GREEN, "#7C7C80"];
const BACK: Fig[] = [-40, 150, 345, 540, 720, 905, 1085, 1265, 1450, 1630, 1805, 1975].map((x, i) => ({
  x, h: [300, 276, 322, 290, 312, 268, 330, 296, 284, 318, 272, 304][i], v: i % 5, tone: TONES[(i * 2) % 5], acc: ACCENTS[(i * 5) % 6], ph: i * 1.37,
}));

type Walker = Fig & { from: number; at: number; dur: number };
const MID: Walker[] = [
  { x: 92, from: -140, at: 0.10, dur: 1.05, h: 306, v: 1, tone: TONES[0], acc: ACCENTS[0], ph: 0.4 },
  { x: 210, from: -200, at: 0.24, dur: 1.05, h: 236, v: 3, tone: TONES[2], acc: ACCENTS[1], ph: 1.9 },
  { x: 968, from: 1400, at: 0.14, dur: 1.05, h: 312, v: 2, tone: TONES[1], acc: ACCENTS[2], ph: 2.6 },
  { x: 1104, from: 1520, at: 0.30, dur: 1.05, h: 284, v: 0, tone: TONES[3], acc: ACCENTS[4], ph: 3.3 },
  { x: 1236, from: 1640, at: 0.44, dur: 1.05, h: 326, v: 4, tone: TONES[4], acc: ACCENTS[3], ph: 4.4 },
  { x: 1390, from: 1780, at: 0.22, dur: 1.05, h: 252, v: 3, tone: TONES[1], acc: ACCENTS[5], ph: 5.1 },
  { x: 1545, from: 1930, at: 0.36, dur: 1.05, h: 300, v: 1, tone: TONES[2], acc: ACCENTS[0], ph: 0.9 },
  { x: 1690, from: 2080, at: 0.50, dur: 1.05, h: 290, v: 2, tone: TONES[0], acc: ACCENTS[1], ph: 2.1 },
];
const FEET_BACK = 930;
const FEET_MID = 945;

// ---------------------------------------------------------------------------------------------------------------------
// a neutral standing silhouette: key light from the upper left, warm rim from behind on the right, optional lit phone
// ---------------------------------------------------------------------------------------------------------------------
const lighten = (hex: string, d: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, v + d));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

const Person: React.FC<{ id: string; f: Fig; feet: number; t: number; tone?: number; phone?: number; walk?: { dx: number; bob: number; lean: number }; far?: boolean; shadow?: number }> = ({
  id, f, feet, t, tone = 0, phone = 0, walk, far = false, shadow = 1,
}) => {
  const w = f.h * 0.5;
  const sway = Math.sin(t * 0.9 + f.ph) * 0.8;
  const breathe = 1 + 0.006 * Math.sin(t * 2.4 + f.ph);
  const a = lighten(f.tone, 14 + tone);
  const b = lighten(f.tone, -14 + tone);
  const hair = lighten(f.tone, -22 + tone);
  const child = f.v === 3;
  const hr = child ? 17 : 14;
  const hy = child ? 28 : 24;
  const legsA = lighten(f.tone, -22 + tone);
  const kurta = f.v === 2;
  return (
    <>
      <GroundShadow x={f.x + (walk?.dx ?? 0)} y={feet} w={w * 0.95} strength={shadow} />
      <div
        style={{
          position: "absolute", left: f.x - w / 2 + (walk?.dx ?? 0), top: feet - f.h - (walk?.bob ?? 0), width: w, height: f.h,
          transform: `rotate(${sway + (walk?.lean ?? 0)}deg) scaleY(${breathe})`, transformOrigin: "50% 100%",
        }}
      >
        <svg width={w} height={f.h} viewBox="0 0 100 200" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id={`fl${id}`} x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
            <linearGradient id={`lg${id}`} x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stopColor={lighten(f.tone, -10 + tone)} /><stop offset="1" stopColor={legsA} /></linearGradient>
            <linearGradient id={`rm${id}`} x1="0.2" y1="0" x2="1" y2="0.6"><stop offset="0.5" stopColor={C.accentGold} stopOpacity="0" /><stop offset="1" stopColor={C.accentGold} stopOpacity={far ? 0.55 : 0.9} /></linearGradient>
            <radialGradient id={`gl${id}`}><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.95" /><stop offset="0.35" stopColor={C.accentGold} stopOpacity="0.5" /><stop offset="1" stopColor={C.accentGold} stopOpacity="0" /></radialGradient>
          </defs>
          {/* legs */}
          <path d="M33 112 L49 112 L48 192 Q48 200 41 200 L36 200 Q31 200 31 192 Z" fill={`url(#lg${id})`} />
          <path d="M51 112 L67 112 L69 192 Q69 200 64 200 L59 200 Q52 200 52 192 Z" fill={`url(#lg${id})`} />
          {f.v === 2 ? <path d="M30 40 C28 10 72 10 70 40 L74 66 C62 56 38 56 26 66 Z" fill={hair} /> : null}
          {/* arms hang at the sides */}
          <path d="M17 56 Q8 88 11 124 Q12 129 19 128 Q25 126 25 120 L26 60 Z" fill={`url(#fl${id})`} />
          {phone > 0 ? null : <path d="M83 56 Q92 88 89 124 Q88 129 81 128 Q75 126 75 120 L74 60 Z" fill={`url(#fl${id})`} />}
          {/* torso, neck, head */}
          <path d="M27 44 Q50 38 73 44 Q83 47 84 58 L82 84 L81 122 L19 122 L18 84 L16 58 Q17 47 27 44 Z" fill={`url(#fl${id})`} />
          {kurta ? <path d="M19 100 L81 100 L90 162 L10 162 Z" fill={`url(#fl${id})`} /> : null}
          <rect x="45" y="32" width="10" height="16" rx="4" fill={`url(#fl${id})`} />
          <circle cx="50" cy={hy} r={hr} fill={`url(#fl${id})`} />
          {f.v === 0 ? <path d="M36 22 C36 8 64 8 64 22 C58 15 42 15 36 22 Z" fill={hair} /> : null}
          {f.v === 1 ? <><circle cx="50" cy="8" r="7" fill={hair} /><path d="M36 22 C37 10 63 10 64 22 C58 16 42 16 36 22 Z" fill={hair} /></> : null}
          {f.v === 3 ? <path d="M33 26 C33 8 67 8 67 26 C60 17 40 17 33 26 Z" fill={hair} /> : null}
          {f.v === 4 ? <path d="M35 21 C38 9 62 9 65 21 C58 16 42 16 35 21 Z" fill={hair} /> : null}
          {/* a scarf band in one of the colours of the studio */}
          <path d="M23 47 Q50 57 77 47 L78 59 Q50 69 22 59 Z" fill={f.acc} opacity={far ? 0.6 : 0.92} />
          {phone > 0 ? (
            <>
              <path d="M76 60 Q86 82 68 104" stroke={`url(#fl${id})`} strokeWidth="12" strokeLinecap="round" fill="none" />
              <circle cx="64" cy="94" r={36 * phone} fill={`url(#gl${id})`} opacity={0.55 + 0.25 * Math.sin(t * 3 + f.ph)} />
              <rect x="57" y="80" width="15" height="25" rx="3.5" fill="#FFF3D1" opacity={0.92} transform="rotate(14 64 94)" />
            </>
          ) : null}
          <path d="M27 44 Q50 38 73 44 Q83 47 84 58 L82 84" fill="none" stroke={`url(#rm${id})`} strokeWidth="2.4" />
          <circle cx="50" cy={hy} r={hr} fill="none" stroke={`url(#rm${id})`} strokeWidth="2.2" />
        </svg>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// the national flag, to the official 3 : 2 proportions: saffron / white / green, navy 24-spoke Ashoka Chakra (diameter 3/4 of the white band)
// ---------------------------------------------------------------------------------------------------------------------
const Flag: React.FC<{ t: number; px: number; top: number; w: number; h: number; amp: number }> = ({ t, px, top, w, h, amp }) => {
  const N = 44;
  const dy = (u: number) => amp * (6 + 15 * u) * u * (Math.sin(2 * Math.PI * (1.15 * u - 0.55 * t)) * 0.8 + 0.35 * Math.sin(2 * Math.PI * (2.3 * u - 0.9 * t) + 1.1));
  const X = (u: number) => px - u * w + 5 * u * u;
  const slope = (u: number) => (dy(u + 0.004) - dy(u - 0.004)) / (X(u - 0.004) - X(u + 0.004)) / 1;
  const band = (b: number, col: string) => {
    const top0 = top + (b * h) / 3;
    const bot0 = top + ((b + 1) * h) / 3;
    const up: string[] = [];
    const dn: string[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      up.push(`${X(u).toFixed(1)},${(top0 + dy(u)).toFixed(1)}`);
      dn.unshift(`${X(u).toFixed(1)},${(bot0 + dy(u)).toFixed(1)}`);
    }
    return <polygon key={b} points={[...up, ...dn].join(" ")} fill={col} />;
  };
  // cloth shading: fine slices (3.5 px) that overlap by a hair, so there is no banding; light and shadow stay weak so the official colours read true
  const shade: React.ReactNode[] = [];
  const NS = 128;
  for (let i = 0; i < NS; i++) {
    const u0 = i / NS;
    const u1 = Math.min(1, (i + 1.4) / NS);
    const s = slope((u0 + u1) / 2);
    const v = Math.max(-1, Math.min(1, s * 2.4));
    const pts = `${X(u0).toFixed(1)},${(top + dy(u0)).toFixed(1)} ${X(u1).toFixed(1)},${(top + dy(u1)).toFixed(1)} ${X(u1).toFixed(1)},${(top + h + dy(u1)).toFixed(1)} ${X(u0).toFixed(1)},${(top + h + dy(u0)).toFixed(1)}`;
    shade.push(<polygon key={i} points={pts} fill={v > 0 ? "#000" : "#fff"} opacity={Math.abs(v) * (v > 0 ? 0.2 : 0.12)} />);
  }
  const uc = 0.5;
  const cx = X(uc);
  const cy = top + h / 2 + dy(uc);
  const R = h / 8;
  const sq = 1 / Math.sqrt(1 + slope(uc) ** 2);
  return (
    <g>
      {band(0, SAFFRON)}
      {band(1, "#FFFFFF")}
      {band(2, FLAG_GREEN)}
      <g transform={`translate(${cx} ${cy}) scale(${sq} 1)`}>
        <circle r={R} fill="none" stroke={CHAKRA} strokeWidth={R * 0.1} />
        <circle r={R * 0.16} fill={CHAKRA} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <g key={i}>
              <line x1={Math.cos(a) * R * 0.16} y1={Math.sin(a) * R * 0.16} x2={Math.cos(a) * R * 0.92} y2={Math.sin(a) * R * 0.92} stroke={CHAKRA} strokeWidth={R * 0.05} />
              <circle cx={Math.cos(a + Math.PI / 24) * R * 0.86} cy={Math.sin(a + Math.PI / 24) * R * 0.86} r={R * 0.045} fill={CHAKRA} />
            </g>
          );
        })}
      </g>
      {shade}
    </g>
  );
};

const HeartLight: React.FC<{ size: number; col: string }> = ({ size, col }) => (
  <svg width={size * 2.6} height={size * 2.6} viewBox="-12 -12 48 48" style={{ overflow: "visible" }}>
    <path d="M12 21C5 15.5 2 12.2 2 8.6A4.7 4.7 0 0 1 6.8 4C9 4 11 5.3 12 7.2C13 5.3 15 4 17.2 4A4.7 4.7 0 0 1 22 8.6C22 12.2 19 15.5 12 21Z" fill={col} opacity="0.55" style={{ filter: "blur(5px)" }} />
    <path d="M12 21C5 15.5 2 12.2 2 8.6A4.7 4.7 0 0 1 6.8 4C9 4 11 5.3 12 7.2C13 5.3 15 4 17.2 4A4.7 4.7 0 0 1 22 8.6C22 12.2 19 15.5 12 21Z" fill={col} opacity="0.85" />
    <path d="M7 7.6C7.4 6.6 8.6 6 9.6 6.3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.85" />
  </svg>
);

// ---------------------------------------------------------------------------------------------------------------------
// camera: A/B/C is one move, D/E the second after the cut. Hermite spline, never a stop between keys; the last two keys rest.
// ---------------------------------------------------------------------------------------------------------------------
const CAM_A: CamKey[] = [
  { t: 0.0, x: 980, y: 690, d: -150, rx: 2.5, ry: -5 },
  { t: 0.9, x: 930, y: 665, d: -55, rx: 1.5, ry: -3 },
  { t: 1.55, x: 700, y: 640, d: 215, rx: -1, ry: 3.5 },
  { t: 2.25, x: 760, y: 560, d: 150, rx: 0, ry: 5 },
  { t: 2.9, x: 1040, y: 430, d: 90, rx: -1, ry: 1.5 },
  { t: 3.6, x: 1140, y: 440, d: 130, rx: -1, ry: 0 },
];
// D/E: a slow drift in the flag shot, then ONE smoothstep pull-back (3.4 -> 4.75 s, peak about 750 px/s, no overshoot: a Hermite spline through
// an intermediate key wound up the wrong way and read as a jerk), then rest. The pose never stops completely (breath on top in OutroS).
const D0: Cam = { x: 1700, y: 400, d: 400, rx: 7, ry: -12, rz: 0 };
const D1: Cam = { x: 1688, y: 396, d: 426, rx: 6.6, ry: -11.4, rz: 0 };
const D2: Cam = { x: 1030, y: 520, d: -35, rx: 0.4, ry: -1.4, rz: 0 };
const DT = { drift: 3.0, go: 3.4, end: 4.75 };
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), d: lerp(a.d, b.d, u), rx: lerp(a.rx, b.rx, u), ry: lerp(a.ry, b.ry, u), rz: 0 });
const camD = (t: number): Cam => {
  if (t <= DT.go) return mixCam(D0, D1, clamp01((t - DT.drift) / (DT.go - DT.drift)));
  const u = clamp01((t - DT.go) / (DT.end - DT.go));
  return mixCam(D1, D2, u * u * (3 - 2 * u));
};

/** where a world point (X, Y) on plane Z lands on the screen (rotation ignored: only used to put the grid target near the circle) */
const project = (cam: { x: number; y: number; d: number }, X: number, Y: number, Z: number): [number, number] => {
  const s = PERSPECTIVE / (PERSPECTIVE - (cam.d + Z));
  return [960 + (X - cam.x) * s, 540 + (Y - cam.y) * s];
};

/** the "textless pass" of the closing test: every word (captions, the name, the address) hidden, the picture alone must still tell the story */
export const OutroTextless = React.createContext(false);

type OutroProps = { startAt?: number; premaAt?: number; meeAt?: number; brandAt?: number; hindAt?: number; bharatAt?: number; speechEnd?: number };

export const OutroS: React.FC<{ t: number; p: OutroProps; pages: any[] }> = ({ t, p, pages }) => {
  const textless = React.useContext(OutroTextless);
  const brandAt = p.brandAt ?? 2.52;
  const hindAt = p.hindAt ?? 3.16;
  const bharatAt = p.bharatAt ?? 3.9;
  const premaAt = p.premaAt ?? 0.84;
  const speechEnd = p.speechEnd ?? 4.42;
  const CUT = hindAt - 0.12;                                // the picture leads the word by 0.12 s (J-cut)
  const afterCut = t >= CUT;
  const cam = afterCut ? camD(t) : camAtKeys(CAM_A, t);
  // the camera never fully stops: a 1-2 px breath on every axis, on top of the settled pose
  const breath = (s: string, a: number) => drift(t, s, a);
  const cam2 = { ...cam, x: cam.x + breath("ox", 2.2), y: cam.y + breath("oy", 1.6), ry: cam.ry + breath("ory", 0.12), rx: cam.rx + breath("orx", 0.08) };

  const mblur = Math.abs(t - CUT) < 0.02 ? 0 : afterCut ? moveBlurFn(camD, t) : moveBlur(CAM_A, t);
  // rack focus: crowd -> Chitti -> emblem -> flag -> everyone
  const focusZ = t < 0.9 ? Z_MID : t < 1.3 ? lerp(Z_MID, 0, easeInOutCubic((t - 0.9) / 0.4)) : !afterCut ? 0 : t < CUT + 0.5 ? Z_FLAG : t < CUT + 1.1 ? lerp(Z_FLAG, 0, easeInOutCubic((t - CUT - 0.5) / 0.6)) : 0;
  const K = 1.0;

  // --- light ---------------------------------------------------------------------------------------------------------
  const lightIn = easeOutExpo(clamp01(t / 0.6));
  const bl1 = t < brandAt - 0.04 ? 0 : Math.exp(-Math.max(0, t - brandAt - 0.15) / 0.7) * Math.min(1, (t - brandAt + 0.04) / 0.2);
  const bl2 = t < 4.4 ? 0 : 0.85 * Math.exp(-Math.max(0, t - 4.55) / 0.7) * Math.min(1, (t - 4.4) / 0.15);
  const brandLight = Math.max(bl1, bl2);
  const wash = clamp01((t - (CUT - 0.1)) / 0.45) * (1 - 0.4 * clamp01((t - 4.4) / 0.6));
  const pool = (0.55 + 0.45 * lightIn) * (1 + 0.28 * brandLight);

  // --- the people ----------------------------------------------------------------------------------------------------
  const walkers = MID.map((m, i) => {
    const u = clamp01((t - m.at) / m.dur);
    const e = u * u * (3 - 2 * u);
    const moving = u > 0 && u < 1 ? 1 : 0;
    const dx = lerp(m.from - m.x, 0, e);
    const step = Math.abs(Math.sin(u * Math.PI * 6.5 + i)) * 7 * moving * (1 - u * 0.4);
    const lean = (m.from < 0 ? 1 : -1) * 2.2 * moving * (1 - u);
    const lit = clamp01((t - (m.at + m.dur * 0.55)) / 0.3);
    return { m, i, dx, step, lean, lit, visible: t >= m.at - 0.02 };
  });

  // --- hearts: from the viewers' phones to Chitti's raised icon (A -> B) ---------------------------------------------
  const [ix, iy] = chittiIconPoint(CH.x, CH.y, CH.w);
  const hearts = [0, 2, 3, 5, 6, 1, 4].flatMap((wi, i) => {
    const m = MID[wi];
    const at = premaAt + 0.02 + i * 0.13;
    const dur = 0.95;
    const sx = m.x + (m.from < 0 ? 22 : -22);
    const sy = FEET_MID - m.h * 0.62;
    const col = i % 2 ? C.accentGold : KUMKUMA;
    // the heart and three fading echoes behind it: a visible stream of light from the viewers to Chitti's raised icon
    return [0, 1, 2, 3].map((k) => {
      const u = (t - at) / dur - k * 0.05;
      if (u < 0 || u > 1) return null;
      const e = easeInOutCubic(u);
      const hx = lerp(sx, ix, e) + Math.sin(u * 5 + i) * 14 * (1 - u);
      const hy = lerp(sy, iy + 10, e) - Math.sin(u * Math.PI) * 120;
      const a = Math.min(clamp01(u / 0.18), 1 - clamp01((u - 0.8) / 0.2)) * (k === 0 ? 0.95 : 0.38 / k);
      const sc = (0.7 + 0.3 * easeOutExpo(clamp01(u / 0.3))) * (k === 0 ? 1 : 1 - 0.16 * k);
      return (
        <div key={`${i}-${k}`} style={{ position: "absolute", left: hx - 65, top: hy - 65, opacity: a, transform: `scale(${sc})` }}>
          <HeartLight size={50} col={col} />
        </div>
      );
    });
  });
  const crownGlow = (() => {
    let g = 0;
    for (let i = 0; i < 7; i++) {
      const arr = premaAt + 0.02 + i * 0.13 + 0.95;
      if (t >= arr) g += Math.exp(-(t - arr) / 0.35) * 0.5;
    }
    return Math.min(1, g);
  })();

  // --- Chitti: nods on the thanks, turns to the circle, nods again --------------------------------------------------------
  const look = 7 * easeInOutCubic(clamp01((t - (brandAt - 0.18)) / 0.35)) * (1 - easeInOutCubic(clamp01((t - 3.5) / 0.5)));
  const chittiIn = clamp01(t / 0.12);
  const cheers = [{ at: 0.2, amp: 0.5 }, { at: premaAt + 0.1, amp: 1 }, { at: brandAt + 0.04, amp: 1 }, { at: bharatAt + 0.62, amp: 1 }];

  // --- the circle -----------------------------------------------------------------------------------------------------------
  const idBack = clamp01((t - 4.2) / 0.35);                 // the identity steps aside while the flag is the subject and returns with the pull-back
  const idShow = t < CUT ? 1 : idBack;
  const emIn = t < brandAt - 0.04 ? 0 : t < CUT ? springHz(t - brandAt + 0.04, 1.8, 0.62) : lerp(0.94, 1, easeOutExpo(idBack));
  const emOp = clamp01((t - brandAt + 0.04) / 0.18) * idShow;
  const glint = t < CUT ? clamp01((t - brandAt - 0.18) / 0.7) : clamp01((t - 4.35) / 0.7);
  const wordU = textless ? 0 : clamp01((t - brandAt - 0.06) / 0.34) * idShow;
  const urlU = clamp01((t - bharatAt - 0.2) / 0.5) * idShow;

  // --- the grid: native-size lit dots to the node under the circle, return along the same paths ---------------------------
  const camBrand = camAtKeys(CAM_A, brandAt);
  const [gtx, gty] = project(camBrand, EMB.x, EMB.y, 0);
  const R_DOT = 2.1 * 1.4;

  // --- flag ----------------------------------------------------------------------------------------------------------------
  const flagAmp = 0.45 + 0.55 * clamp01((t - CUT) / 0.7);

  const pg = textless ? null : pages[0];
  const capOut = 1 - clamp01((t - (speechEnd + 0.1)) / 0.4);

  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={t} focus={[{ x: 960, y: 540, r: 1250, strength: 1 }]} gridBoost={1.4} marks={{ sketch: 0, aitech: 0 }} watermark={false} />
      {afterCut ? null : <GridLights t={t} tx={gtx} ty={gty} go={brandAt - 0.04 - 0.6} dur={0.6} dwell={0.1} backDur={0.4} n={9} r={R_DOT} />}

      <CinemaRig cam={cam2} blur={mblur}>
        {/* far light: a warm rim glow high on the right (rear rim light) */}
        <Plane z={-520}>
          <div style={{ position: "absolute", left: -1500, top: -1500, width: 4800, height: 3400, background: "radial-gradient(ellipse 1000px 760px at 3200px 1600px, rgba(255,194,71,0.22), rgba(255,194,71,0) 100%)", opacity: lightIn }} />
        </Plane>
        {/* the floor pool of the key light: the studio answers the circle with a little more light */}
        <Plane z={-20}>
          <div style={{ position: "absolute", left: CH.x - 760, top: 780, width: 2000, height: 330, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,247,230,0.95), rgba(255,247,230,0) 68%)", opacity: Math.min(1, pool * 0.8), filter: "blur(10px)" }} />
        </Plane>

        {/* back row of the crowd: far, soft, cooler */}
        <Plane z={Z_BACK} blur={dofBlur(Z_BACK, focusZ, K)} opacity={0.82}>
          {BACK.map((f, i) => (
            <div key={i} style={{ opacity: easeOutExpo(clamp01((t - 0.35 - i * 0.07) / 0.7)) }}>
              <Person id={`b${i}`} f={f} feet={FEET_BACK} t={t} tone={30} far shadow={0.6} />
            </div>
          ))}
        </Plane>

        {/* the flag stands behind the circle and Chitti: in the cut it is the subject */}
        {afterCut ? (
          <Plane z={Z_FLAG} blur={dofBlur(Z_FLAG, focusZ, K)}>
            <GroundShadow x={POLE.x} y={POLE.feet} w={46} />
            <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <defs>
                <linearGradient id="pole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F2F2F5" /><stop offset="0.5" stopColor="#B9B9C2" /><stop offset="1" stopColor="#7D7D87" /></linearGradient>
                <radialGradient id="finial" cx="0.35" cy="0.35"><stop offset="0" stopColor="#FFE9A8" /><stop offset="1" stopColor="#C98A00" /></radialGradient>
              </defs>
              <rect x={POLE.x - 3} y={POLE.top - 12} width={7} height={POLE.feet - POLE.top + 12} rx={3.5} fill="url(#pole)" />
              <circle cx={POLE.x + 0.5} cy={POLE.top - 18} r={9} fill="url(#finial)" />
              <Flag t={t} px={POLE.x - 3} top={POLE.top - 8} w={POLE.w} h={POLE.h} amp={flagAmp} />
            </svg>
          </Plane>
        ) : null}

        {/* the mid row: the people who arrive, phones lit */}
        <Plane z={Z_MID} blur={dofBlur(Z_MID, focusZ, K)}>
          {walkers.map(({ m, i, dx, step, lean, lit, visible }) =>
            visible ? (
              <div key={i} style={{ opacity: clamp01((t - m.at + 0.02) / 0.15) }}>
                <Person id={`m${i}`} f={m} feet={FEET_MID} t={t} phone={lit} walk={{ dx, bob: step, lean }} />
              </div>
            ) : null,
          )}
        </Plane>

        {/* Chitti, the star of the room */}
        <Plane z={0} blur={dofBlur(0, focusZ, K)}>
          <GroundShadow x={CH.x - 4} y={CH_FEET} w={530} />
          <div style={{ opacity: chittiIn, transform: `translateY(${(1 - easeOutExpo(chittiIn)) * 28}px)` }}>
            <Chitti t={t} x={CH.x} y={CH.y} w={CH.w} cheers={cheers} seed={3} look={look} flat />
          </div>
          {/* the raised icon takes the warmth of the hearts */}
          {crownGlow > 0.02 ? <div style={{ position: "absolute", left: ix - 90, top: iy - 90, width: 180, height: 180, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,194,71,${0.55 * crownGlow}), rgba(255,194,71,0) 70%)` }} /> : null}
        </Plane>

        {/* the AiTechApp identity: the unaltered circle, then the name */}
        <Plane z={0} blur={dofBlur(0, focusZ, K)}>
          {emOp > 0 ? (
            <div style={{ position: "absolute", left: EMB.x - EMB.size / 2, top: EMB.y - EMB.size / 2 + Math.sin(t * 1.3) * 5, width: EMB.size, height: EMB.size, opacity: emOp, transform: `scale(${lerp(0.82, 1, emIn)})` }}>
              <div style={{ position: "absolute", left: -90, top: -90, width: EMB.size + 180, height: EMB.size + 180, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,194,71,${0.5 * brandLight}), rgba(255,194,71,0) 66%)` }} />
              <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: "50%", boxShadow: `0 0 0 ${EMB.size * 0.03}px #fff, 0 0 0 ${EMB.size * 0.045}px rgba(255,121,0,0.85), 0 22px 40px -12px rgba(17,17,20,0.3)` }}>
                <CleanEmblem size={EMB.size} />
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(105deg, rgba(255,255,255,0) ${glint * 140 - 40}%, rgba(255,255,255,0.7) ${glint * 140 - 24}%, rgba(255,255,255,0) ${glint * 140 - 8}%)`, opacity: glint > 0 && glint < 1 ? 1 : 0 }} />
              </div>
            </div>
          ) : null}
          {wordU > 0 ? (
            <div style={{ position: "absolute", left: EMB.x - 330, top: EMB.y + EMB.size / 2 + 22, width: 660, textAlign: "center", opacity: wordU, transform: `translateY(${(1 - easeOutExpo(wordU)) * 16}px)`, filter: `blur(${(1 - wordU) * 6}px)` }}>
              <div style={{ fontFamily: F.heroWide, fontSize: 88, color: C.ink, letterSpacing: -3, lineHeight: 1 }}>AiTechApp</div>
              <div style={{ height: 7, margin: "10px auto 0", width: 520 * easeOutExpo(clamp01((t - brandAt - 0.3) / 0.4)), borderRadius: 4, background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})` }} />
              <div style={{ marginTop: 14, fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 7, color: C.ink, opacity: 0.55 * urlU }}>aitechapp.in</div>
            </div>
          ) : null}
        </Plane>

        {/* hearts and a few warm dust motes in front of the stage */}
        <Plane z={20}>{hearts}</Plane>
        <Plane z={60} blur={2.2} opacity={0.8}>
          {Array.from({ length: 12 }, (_, i) => {
            const bx = (i * 331 + 120) % 1900;
            const by = 360 + ((i * 197) % 520);
            const u = (t * 0.07 + i * 0.137) % 1;
            return <div key={i} style={{ position: "absolute", left: bx + Math.sin(t * 0.6 + i) * 22, top: by - u * 110, width: 5 + (i % 3) * 3, height: 5 + (i % 3) * 3, borderRadius: "50%", background: C.accentGold, opacity: 0.22 * Math.sin(u * Math.PI) * lightIn }} />;
          })}
        </Plane>

        {/* the near framing: one out-of-focus person at the left edge (soft foreground depth); gone before the cut */}
        {!afterCut ? (
          <Plane z={Z_FG} blur={5.5} opacity={0.75 * (1 - clamp01((t - 2.3) / 0.55))}>
            <Person id="f0" f={{ x: -40, h: 520, v: 1, tone: TONES[0], acc: ACCENTS[0], ph: 0.7 }} feet={1050} t={t} tone={22} shadow={0} />
          </Plane>
        ) : null}
      </CinemaRig>

      {/* the tricolour light: saffron from above left, green from below right, a white bloom between; never a flat band */}
      {wash > 0 ? (
        <AbsoluteFill style={{ opacity: wash, pointerEvents: "none", background: "radial-gradient(ellipse 70% 55% at 8% 0%, rgba(255,153,51,0.30), rgba(255,153,51,0) 70%), radial-gradient(ellipse 70% 55% at 96% 102%, rgba(19,136,8,0.26), rgba(19,136,8,0) 70%), radial-gradient(ellipse 45% 45% at 50% 50%, rgba(255,255,255,0.12), rgba(255,255,255,0) 75%)" }} />
      ) : null}
      {/* soft vignette keeps the eye in the centre */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 80% 76% at 50% 50%, rgba(229,229,234,0) 62%, rgba(229,229,234,0.55) 100%)" }} />

      {/* small phonetic words, only while they are spoken: the picture carries the meaning without them */}
      {pg ? (
        <div style={{ position: "absolute", left: 110, top: 86, opacity: capOut }}>
          <RefCaption lines={pg.lines.map((words: any) => ({ words }))} t={t} size={48} gap={6} lineH={1.25} align="left" />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
