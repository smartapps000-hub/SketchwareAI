// Vector props drawn in code (owned art, no stock images): laptop, desktop PC, chef knife,
// warning badge, the slice split and its sparks.
import React from "react";
import { random } from "remotion";
import { C } from "./tokens";
import { clamp01, easeOutExpo, ramp, sp, UI } from "./motion";

export const Laptop: React.FC<{ w?: number }> = ({ w = 560 }) => {
  const h = w * 0.66;
  return (
    <svg width={w} height={h} viewBox="0 0 560 370">
      <defs>
        <linearGradient id="lt-scr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1E2230" />
          <stop offset="1" stopColor="#0E1018" />
        </linearGradient>
        <linearGradient id="lt-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9EAEE" />
          <stop offset="0.55" stopColor="#C9CBD2" />
          <stop offset="1" stopColor="#9FA2AB" />
        </linearGradient>
        <linearGradient id="lt-sheen" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="62" y="10" width="436" height="286" rx="18" fill="#2A2B30" />
      <rect x="74" y="22" width="412" height="262" rx="8" fill="url(#lt-scr)" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect
          key={i}
          x={98 + (i % 3) * 18}
          y={50 + i * 27}
          width={[160, 220, 120, 260, 180, 90, 230, 140][i]}
          height="9"
          rx="4.5"
          fill={["#F4511E", "#7C9CFF", "#A1A1AA", "#22C55E", "#7C9CFF", "#F5B301", "#A1A1AA", "#7C9CFF"][i]}
          opacity="0.85"
        />
      ))}
      <rect x="74" y="22" width="412" height="262" rx="8" fill="url(#lt-sheen)" />
      <path d="M18 300 H542 L560 336 Q560 346 548 346 H12 Q0 346 0 336 Z" fill="url(#lt-base)" />
      <rect x="230" y="300" width="100" height="10" rx="5" fill="#8E9099" />
      <path d="M0 336 Q0 346 12 346 H548 Q560 346 560 336" fill="none" stroke="#7D8089" strokeWidth="3" />
    </svg>
  );
};

export const Desktop: React.FC<{ w?: number }> = ({ w = 600 }) => {
  const h = w * 0.72;
  return (
    <svg width={w} height={h} viewBox="0 0 600 432">
      <defs>
        <linearGradient id="dk-scr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1B2233" />
          <stop offset="1" stopColor="#0C0F17" />
        </linearGradient>
        <linearGradient id="dk-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B9BCC4" />
          <stop offset="0.5" stopColor="#E6E7EB" />
          <stop offset="1" stopColor="#A4A7B0" />
        </linearGradient>
        <linearGradient id="dk-tower" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2E2F35" />
          <stop offset="1" stopColor="#1A1B1F" />
        </linearGradient>
      </defs>
      {/* tower */}
      <rect x="452" y="96" width="132" height="300" rx="14" fill="url(#dk-tower)" />
      <rect x="470" y="118" width="96" height="10" rx="5" fill="#3B3C43" />
      <circle cx="518" cy="360" r="9" fill="#22C55E" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="476" y={156 + i * 22} width="84" height="6" rx="3" fill="#3B3C43" />
      ))}
      {/* monitor */}
      <rect x="10" y="12" width="420" height="270" rx="16" fill="#26272C" />
      <rect x="22" y="24" width="396" height="246" rx="6" fill="url(#dk-scr)" />
      <rect x="22" y="24" width="396" height="26" rx="6" fill="#2D3446" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={40 + i * 16} cy="37" r="5" fill={["#E5484D", "#F5B301", "#22C55E"][i]} />
      ))}
      <rect x="44" y="72" width="150" height="160" rx="8" fill="#273047" />
      <rect x="210" y="72" width="186" height="72" rx="8" fill="#273047" />
      <rect x="210" y="160" width="186" height="72" rx="8" fill="#F4511E" opacity="0.85" />
      <path d="M190 282 L250 282 L262 360 L178 360 Z" fill="url(#dk-metal)" />
      <rect x="120" y="356" width="200" height="16" rx="8" fill="url(#dk-metal)" />
      {/* keyboard */}
      <rect x="60" y="392" width="330" height="26" rx="9" fill="#D9DAE0" />
      <rect x="60" y="392" width="330" height="6" rx="3" fill="#EEEFF2" />
    </svg>
  );
};

/** Chef knife pointing right, blade edge down. Length w px. */
export const Knife: React.FC<{ w?: number }> = ({ w = 460 }) => (
  <svg width={w} height={w * 0.24} viewBox="0 0 460 110">
    <defs>
      <linearGradient id="kn-blade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.35" stopColor="#E7E9EE" />
        <stop offset="0.8" stopColor="#A9AEB8" />
        <stop offset="1" stopColor="#F7F8FA" />
      </linearGradient>
      <linearGradient id="kn-handle" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3A3B40" />
        <stop offset="1" stopColor="#141417" />
      </linearGradient>
    </defs>
    <path d="M150 30 L420 34 Q452 40 458 54 Q440 78 380 86 L150 86 Z" fill="url(#kn-blade)" />
    <path d="M150 30 L420 34 Q452 40 458 54" fill="none" stroke="#8A8F99" strokeWidth="2" />
    <path d="M160 82 L380 84" stroke="#FFFFFF" strokeWidth="3" opacity="0.9" />
    <rect x="132" y="26" width="22" height="64" rx="6" fill="#C9CCD3" />
    <rect x="10" y="34" width="128" height="48" rx="20" fill="url(#kn-handle)" />
    {[40, 74, 108].map((x) => (
      <circle key={x} cx={x} cy="58" r="5" fill="#B8BCC4" />
    ))}
  </svg>
);

export const WarningBadge: React.FC<{ t: number; at: number; size?: number }> = ({ t, at, size = 96 }) => {
  if (t < at) return null;
  const s = sp(t - at, UI);
  const pulse = 1 + 0.06 * Math.max(0, Math.sin((t - at) * 2 * Math.PI * 3)) * Math.exp(-(t - at) * 3);
  return (
    <div style={{ width: size, height: size, scale: `${s * pulse}`, filter: `blur(${(1 - clamp01((t - at) / 0.2)) * 10}px)` }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <path d="M50 8 L94 86 Q96 92 90 92 H10 Q4 92 6 86 Z" fill={C.alert} />
        <rect x="45" y="34" width="10" height="32" rx="5" fill="#fff" />
        <circle cx="50" cy="77" r="6" fill="#fff" />
      </svg>
    </div>
  );
};

/**
 * Renders `children` twice, clipped either side of a straight cut through (cx, cy) at `angle` deg,
 * and throws the halves apart after `at`: one up/right, one down/left with gravity and spin.
 * Before `at` it is one whole object.
 */
export const Sliced: React.FC<{
  t: number;
  at: number;
  w: number;
  h: number;
  angle: number;
  children: React.ReactNode;
}> = ({ t, at, w, h, angle, children }) => {
  const a = (angle * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const L = Math.hypot(w, h);
  const dx = Math.cos(a) * L;
  const dy = Math.sin(a) * L;
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const p1 = [cx - dx, cy - dy];
  const p2 = [cx + dx, cy + dy];
  const polyA = `polygon(${p1[0]}px ${p1[1]}px, ${p2[0]}px ${p2[1]}px, ${p2[0] - nx * L}px ${p2[1] - ny * L}px, ${
    p1[0] - nx * L
  }px ${p1[1] - ny * L}px)`;
  const polyB = `polygon(${p1[0]}px ${p1[1]}px, ${p2[0]}px ${p2[1]}px, ${p2[0] + nx * L}px ${p2[1] + ny * L}px, ${
    p1[0] + nx * L
  }px ${p1[1] + ny * L}px)`;
  const u = Math.max(0, t - at);
  const sep = 60 * easeOutExpo(u / 0.5) + 30 * u;
  const g = 900 * u * u;
  const fade = 1 - ramp(u, 0.75, 0.35);
  const half = (sign: number, poly: string): React.ReactNode => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: poly,
        translate: `${-nx * sep * sign + sign * 40 * u}px ${-ny * sep * sign + (sign > 0 ? g * 0.35 : g)}px`,
        rotate: `${sign * (14 * easeOutExpo(u / 0.6) + 22 * u)}deg`,
        opacity: fade,
      }}
    >
      {children}
    </div>
  );
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {t < at ? (
        children
      ) : (
        <>
          {half(1, polyA)}
          {half(-1, polyB)}
          {/* bright cut line + glow, 0.3 s */}
          <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line
              x1={p1[0] * 0.25 + cx * 0.75}
              y1={p1[1] * 0.25 + cy * 0.75}
              x2={p2[0] * 0.25 + cx * 0.75}
              y2={p2[1] * 0.25 + cy * 0.75}
              stroke="#fff"
              strokeWidth={10 * (1 - clamp01(u / 0.3))}
              opacity={1 - clamp01(u / 0.3)}
              style={{ filter: "drop-shadow(0 0 12px #FFD9B8)" }}
            />
          </svg>
          <Sparks u={u} cx={cx} cy={cy} seed={`sp${at}`} />
        </>
      )}
    </div>
  );
};

const Sparks: React.FC<{ u: number; cx: number; cy: number; seed: string }> = ({ u, cx, cy, seed }) => {
  if (u > 0.7) return null;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      {Array.from({ length: 16 }).map((_, i) => {
        const ang = random(seed + i) * Math.PI * 2;
        const v = 380 + 520 * random(seed + "v" + i);
        const x = cx + Math.cos(ang) * v * u;
        const y = cy + Math.sin(ang) * v * u + 700 * u * u;
        const len = 18 * (1 - u / 0.7);
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - Math.cos(ang) * len}
            y2={y - Math.sin(ang) * len}
            stroke={i % 3 === 0 ? C.accent : C.accentGold}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={1 - u / 0.7}
          />
        );
      })}
    </svg>
  );
};

/**
 * The knife pass: flies in from the upper right, cuts along `angle` through the target centre at
 * `at` (contact = the "tak"), leaves down-left. Motion streak drawn as a fading wedge.
 */
export const KnifePass: React.FC<{ t: number; at: number; x: number; y: number; angle: number }> = ({
  t,
  at,
  x,
  y,
  angle,
}) => {
  const u = (t - at) / 0.16; // -1 .. 1 over 0.32 s
  if (u < -1.4 || u > 1.6) return null;
  const a = (angle * Math.PI) / 180;
  const reach = 520;
  const px = x - Math.cos(a) * reach * u;
  const py = y - Math.sin(a) * reach * u;
  const trailOpacity = clamp01(1 - Math.abs(u) * 0.6);
  return (
    <>
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}
      >
        <defs>
          <linearGradient id={`trail${at}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <g transform={`translate(${px} ${py}) rotate(${angle + 180})`} opacity={trailOpacity}>
          <polygon points="-420,-3 0,-16 0,16 -420,3" fill={`url(#trail${at})`} style={{ filter: "blur(2px)" }} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: px - 230,
          top: py - 55,
          rotate: `${angle + 180}deg`,
          filter: `blur(${Math.abs(u) < 0.5 ? 1.5 : 0.5}px) drop-shadow(0 18px 18px rgba(0,0,0,0.18))`,
        }}
      >
        <Knife w={460} />
      </div>
    </>
  );
};
