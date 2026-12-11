// Part 2 3D phone chassis (owner's spec of 10 Dec 2026, docs/p2-full-master-brief.md section 3). A coded CSS-3D render, not a photo.
// - Outer body 440 x 900, corner radius 58; inner screen 412 x 872 behind a 14 px black glass bezel, inner radius 46.
// - 16 px thick brushed stainless / titanium side rail (#F5F7FA -> #9AA3AD -> #E2E7EC -> #6E7781), machined side keys;
//   variant "titanium" = dark titanium (#4A4F55 -> #23262B -> #6C737C) for contrast scenes.
// - +-18 deg perspective tilt (tiltDeg is clamped to that range): NEVER a 90-degree edge-on flip.
// - A diagonal metallic specular sweep crosses the bezel about every 2.5 s (150 frames at 60 fps).
// - ZERO notch, ZERO cutout, ZERO chin (Rule O). A real-looking Android status bar (clock, signal, wifi, battery) and a
//   gesture-handle strip are drawn in code inside the screen (`chrome`, default on); children fill the content box between them.
// - v2 (10 Dec 2026, owner: "reads as flat black plastic"): the outer 6 px of the front face is a polished + brushed metal FRAME RING
//   (silver: #FBFCFE -> #AEB6C0 -> #EEF1F5 -> #7C858F, dark titanium: #6C737C -> #2A2D32 -> #8A919A -> #33373C), so the phone is read as
//   metal at any tilt; the black glass bezel inside it is 8 px. Total body 440 x 900 and screen 412 x 872 are unchanged. The sweep is
//   limited to the frame ring + glass bezel and a 3 % trace on the glass: months and text are never washed out.
// - Contact shadow + soft multi-layer studio shadows under the body. Everything is a pure function of the props and the frame.
// - v3 (11 Dec 2026, owner's final directive: "+-16 degree 3D perspective-tilted brushed silver/titanium metallic chassis ... with
//   machined side rail"): yaw clamped to +-16; a 40 px deep CSS-3D slab (26 rail slices with machined chamfer highlights at both
//   edges and per-slice brushed streaks, so the rail reads as metal and its visible width changes with the yaw); a continuous
//   1-2 deg float (yaw / pitch / roll / bob) so the phone is never frozen; a crisp spring entry (scale 0.6 -> 1 with overshoot,
//   rise, roll and yaw settle, after P2Preview30's phone entry, without its banned 270-degree spin) and an optional exit
//   (`exitFrame`); the diagonal brushed-metal shine sweep runs over the metal ring, bezel and the rails ONLY (never over the screen),
//   every SWEEP_EVERY frames: `chassisShineFrames()` lists the start frames for the metal_shimmer cue.
import React from "react";
import { useCurrentFrame } from "remotion";
import { F } from "./tokens";

export const CHASSIS = {
  W: 440,
  H: 900,
  R: 58,
  BEZEL: 14,
  SCR_W: 412,
  SCR_H: 872,
  SCR_R: 46,
  DEPTH: 40,
  STATUS_H: 32,
  NAV_H: 24,
  /** content box (inside the status bar and the gesture strip) when `chrome` is on */
  CONTENT_W: 412,
  CONTENT_H: 816,
  MAX_TILT: 16,
  SWEEP_EVERY: 240, // frames (4 s at 60 fps)
  SHINE_LEN: 54, // frames of one diagonal shine pass
  FRAME: 6, // metal frame ring on the front face (px), inside the 14 px bezel
} as const;

export type ChassisVariant = "silver" | "titanium";

export type PhoneChassisProps = {
  x: number; // centre on the canvas (px, 1920 x 1080 stage)
  y: number;
  scale?: number;
  /** rotateY in degrees, clamped to +-16 (owner's spec): positive turns the right edge away */
  tiltDeg?: number;
  /** small rotateX (degrees, clamped to +-10) */
  tiltX?: number;
  /** in-plane roll (degrees) */
  rollDeg?: number;
  variant?: ChassisVariant;
  opacity?: number;
  /** 0..1 entry progress (rise + scale + settle); default 1 = at rest. Ignored when entryFrame is given. */
  entry?: number;
  /** frame (same clock as `frame`) the standard entry starts on; its length is `entryDur` frames */
  entryFrame?: number;
  entryDur?: number;
  /** frame (same clock as `frame`) the exit starts on (drop, shrink, yaw away, fade); length `exitDur` frames */
  exitFrame?: number;
  exitDur?: number;
  /** continuous float amplitude (1 = 1-2 deg yaw / pitch, 4 px bob); 0 = frozen */
  float?: number;
  /** frame used for the sweep / entry; default = useCurrentFrame() of the enclosing Sequence */
  frame?: number;
  /** first frame of the specular sweep cycle (default 0) */
  sweepPhase?: number;
  sweep?: boolean;
  shadow?: number; // 0..1
  /** draw the Android status bar + gesture strip (default true) */
  chrome?: boolean;
  statusTime?: string;
  statusTone?: "dark" | "light"; // dark = dark bar, white icons (PixelLab's dark toolbar)
  battery?: number; // 0..100
  children?: React.ReactNode;
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const clamp01 = (v: number) => clamp(v, 0, 1);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: number[], b: number[], u: number) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
const rgb = (c: number[]) => `rgb(${c.join(",")})`;

/** machined rail profile across the slab thickness (u 0 = back edge, 1 = front edge): a bright chamfer at both edges, a brushed
 *  body whose brightness follows one key light (the yaw slides the lobe), and a fixed per-slice streak jitter (brushed grain). */
const RAIL: Record<ChassisVariant, { lo: number[]; mid: number[]; hi: number[]; edge: number[] }> = {
  silver: { lo: hex("#5F6873"), mid: hex("#A2ABB5"), hi: hex("#E9EDF1"), edge: hex("#FFFFFF") },
  titanium: { lo: hex("#23262B"), mid: hex("#4A4F55"), hi: hex("#8A919A"), edge: hex("#B8BEC6") },
};
const railAt = (v: ChassisVariant, u: number, light: number, i: number) => {
  const st = RAIL[v];
  const th = (u - 0.5) * Math.PI; // rail normal angle across the curved side
  const d = Math.max(0, Math.cos(th - 0.9 * light));
  let c = mix(st.lo, st.mid, Math.pow(d, 0.7));
  c = mix(c, st.hi, 0.75 * Math.pow(d, 14));
  const edge = Math.min(u, 1 - u);
  if (edge < 0.06) c = mix(c, st.edge, 0.85 * (1 - edge / 0.06)); // machined chamfer
  const jit = (((i * 73) % 11) - 5) * 2.2; // brushed streaks along the rail
  return c.map((x) => Math.max(0, Math.min(255, Math.round(x + jit))));
};

/** start frames of the diagonal shine sweep (cue "metal_shimmer") inside [from, to) for a chassis with this sweepPhase */
export const chassisShineFrames = (sweepPhase: number, from: number, to: number) => {
  const out: number[] = [];
  const E = CHASSIS.SWEEP_EVERY;
  let f = sweepPhase + Math.ceil((from - sweepPhase) / E) * E;
  for (; f < to; f += E) out.push(f);
  return out;
};

/** spring 0 -> 1 with one soft overshoot whose first peak lands at `dur` frames (same family as P2Preview30's phone springHz) */
const entrySpring = (d: number, dur: number) => {
  if (d <= 0) return 0;
  const fq = 0.577 / Math.max(0.2, dur / 60);
  const t = d / 60;
  const zeta = 0.5;
  const w = 2 * Math.PI * fq;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
};

// ------------------------------------------------------------------------------------------------ Android status bar
export const AndroidStatusBar: React.FC<{ time?: string; tone?: "dark" | "light"; battery?: number; height?: number; width?: number }> = ({
  time = "10:24",
  tone = "dark",
  battery = 82,
  height = CHASSIS.STATUS_H,
  width = CHASSIS.SCR_W,
}) => {
  const fg = tone === "dark" ? "#FFFFFF" : "#111114";
  const bg = tone === "dark" ? "#1C1C1E" : "#F2F2F4";
  const b = clamp(battery, 0, 100);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, background: bg, display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "2px 26px 0 30px", boxSizing: "border-box", color: fg, fontFamily: F.ui, fontWeight: 600, fontSize: 14.5, letterSpacing: 0.2, lineHeight: 1 }}>
      <span>{time}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
        {/* wifi */}
        <svg width={16} height={13} viewBox="0 0 24 20">
          <path d="M12 19 L1 7.5 A16 16 0 0 1 23 7.5 Z" fill={fg} />
        </svg>
        {/* cellular signal: 4 bars (the last one dim) */}
        <svg width={15} height={13} viewBox="0 0 20 18">
          <path d="M19 1 L19 17 L1 17 Z" fill={fg} opacity={0.35} />
          <path d="M14.5 5.5 L14.5 17 L1 17 Z" fill={fg} />
        </svg>
        {/* battery */}
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ position: "relative", width: 11, height: 18, borderRadius: 2.5, border: `1.6px solid ${fg}`, boxSizing: "border-box" }}>
            <span style={{ position: "absolute", left: 2.5, right: 2.5, top: -3.6, height: 2, borderRadius: 1, background: fg }} />
            <span style={{ position: "absolute", left: 1.4, right: 1.4, bottom: 1.4, height: `${(b / 100) * 12.4}px`, borderRadius: 1, background: fg }} />
          </span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{Math.round(b)}%</span>
        </span>
      </span>
    </div>
  );
};

/** Android gesture-navigation strip with its handle */
const GestureStrip: React.FC<{ tone: "dark" | "light" }> = ({ tone }) => (
  <div style={{ position: "absolute", left: 0, bottom: 0, width: CHASSIS.SCR_W, height: CHASSIS.NAV_H, background: tone === "dark" ? "#1C1C1E" : "#F2F2F4" }}>
    <div style={{ position: "absolute", left: CHASSIS.SCR_W / 2 - 54, top: CHASSIS.NAV_H / 2 - 2, width: 108, height: 4, borderRadius: 2, background: tone === "dark" ? "rgba(255,255,255,0.88)" : "rgba(17,17,20,0.8)" }} />
  </div>
);

// ------------------------------------------------------------------------------------------------ the chassis
export const PhoneChassis: React.FC<PhoneChassisProps> = ({
  x, y, scale = 1, tiltDeg = -8, tiltX = 0, rollDeg = 0, variant = "silver", opacity = 1, entry, entryFrame, entryDur = 40, exitFrame, exitDur = 22, float = 1, frame, sweepPhase = 0, sweep = true, shadow = 1,
  chrome = true, statusTime = "10:24", statusTone = "dark", battery = 82, children,
}) => {
  const seqFrame = useCurrentFrame();
  const f = frame ?? seqFrame;
  const { W, H, R, BEZEL, SCR_R, DEPTH, FRAME } = CHASSIS;
  // entry: crisp spring (scale 0.6 -> 1 with a soft overshoot, rise, roll + yaw settle; never edge-on)
  const es = entryFrame !== undefined ? entrySpring(f - entryFrame, entryDur) : clamp01(entry ?? 1);
  const eLin = entryFrame !== undefined ? clamp01((f - entryFrame) / 6) : clamp01((entry ?? 1) / 0.18);
  // exit: drop, shrink, yaw away and fade
  const xu = exitFrame !== undefined ? clamp01((f - exitFrame) / Math.max(1, exitDur)) : 0;
  const xe = xu * xu * xu;
  const enterY = (1 - es) * 150 + xe * 220;
  const enterS = lerp(0.6, 1, es) * (1 - 0.32 * xe);
  const enterTilt = (1 - es) * 20 * (tiltDeg >= 0 ? 1 : -1) + xe * 22 * (tiltDeg >= 0 ? -1 : 1);
  const enterRoll = (1 - es) * -14 + xe * 9;
  const op = opacity * eLin * (1 - xu * xu);
  // continuous float: the phone is never frozen (1-2 deg yaw / pitch, half a degree of roll, a few px of bob)
  const ts = f / 60;
  const fy = float * (1.4 * Math.sin(ts * 0.9 + 0.3) + 0.5 * Math.sin(ts * 2.1 + 1.7));
  const fx = float * 0.9 * Math.sin(ts * 0.7 + 2.2);
  const fr = float * 0.5 * Math.sin(ts * 0.55 + 0.9);
  const fb = float * 4 * Math.sin(ts * 1.15 + 0.4);
  const ry = clamp(tiltDeg + enterTilt + fy, -CHASSIS.MAX_TILT, CHASSIS.MAX_TILT);
  const rx = clamp(tiltX + fx, -10, 10);
  const roll = rollDeg + enterRoll + fr;
  const rad = (ry * Math.PI) / 180;
  const light = Math.sin(rad * 2.2 + (roll * Math.PI) / 180 * 0.6);
  const sc = scale * enterS;

  // specular sweep (every SWEEP_EVERY frames, SHINE_LEN-frame diagonal pass) over the metal only: ring, bezel and the rails
  const cyc = ((f - sweepPhase) % CHASSIS.SWEEP_EVERY + CHASSIS.SWEEP_EVERY) % CHASSIS.SWEEP_EVERY;
  const su = sweep ? clamp01(cyc / CHASSIS.SHINE_LEN) : 1;
  const sweepOn = sweep && su > 0 && su < 1 && es > 0.6;
  const bandPos = lerp(-22, 122, su); // % across the diagonal
  const sweepA = Math.sin(Math.PI * su);
  const ringBand = `linear-gradient(158deg, rgba(255,255,255,0) ${bandPos - 9}%, rgba(236,240,246,0.85) ${bandPos - 2.5}%, rgba(255,255,255,1) ${bandPos}%, rgba(214,222,232,0.85) ${bandPos + 2.5}%, rgba(255,255,255,0) ${bandPos + 9}%)`;
  const glassBand = `linear-gradient(158deg, rgba(255,255,255,0) ${bandPos - 7}%, rgba(205,214,226,0.6) ${bandPos - 1.5}%, rgba(255,255,255,0.95) ${bandPos}%, rgba(205,214,226,0.6) ${bandPos + 1.5}%, rgba(255,255,255,0) ${bandPos + 7}%)`;
  const railBand = sweepOn
    ? `linear-gradient(158deg, rgba(255,255,255,0) ${bandPos - 8}%, rgba(255,255,255,${sweepA}) ${bandPos}%, rgba(255,255,255,0) ${bandPos + 8}%), `
    : "";

  // rail: stacked rounded slices across the thickness (true 3D edge when tilted; its visible width follows the yaw)
  const N = 26;
  const slices: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const z = -DEPTH / 2 + DEPTH * u;
    slices.push(<div key={i} style={{ position: "absolute", inset: 0, borderRadius: R, background: `${railBand}${rgb(railAt(variant, u, light, i))}`, transform: `translateZ(${z.toFixed(2)}px)` }} />);
  }
  // machined keys: volume up / down on the left rail, power on the right rail
  const keys = [
    { side: "L", top: H * 0.2, len: H * 0.075 },
    { side: "L", top: H * 0.29, len: H * 0.075 },
    { side: "R", top: H * 0.24, len: H * 0.11 },
  ] as const;
  const keyHi = variant === "silver" ? "#FBFCFE" : "#9AA1AA";
  const keyLo = variant === "silver" ? "#7E8792" : "#1E2125";
  const keyBg = `linear-gradient(90deg, ${keyLo} 0%, ${keyHi} 38%, ${keyHi} 52%, ${keyLo} 100%)`;
  const keyLayers = [-9, -5, -1, 3, 7];

  const facing = Math.cos(rad);
  const front = variant === "silver" ? "#050507" : "#060608";
  const rimHi = variant === "silver" ? "rgba(255,255,255,0.85)" : "rgba(214,220,228,0.5)";
  // metal ring: a diagonal four-stop gradient whose position drifts a little with the light angle (metal turning under one key light)
  const gp = 50 + 30 * Math.sin(rad * 1.6);
  const frameGrad = variant === "silver"
    ? `linear-gradient(${128 + 8 * Math.sin(rad)}deg, #E6EAEE 0%, #A3ACB6 ${gp - 25}%, #D3D9DF ${gp}%, #78818B ${gp + 22}%, #C2C9D0 100%)`
    : `linear-gradient(${128 + 8 * Math.sin(rad)}deg, #7B838C 0%, #3A3E44 ${gp - 25}%, #8F969F ${gp}%, #2A2D32 ${gp + 22}%, #5C636B 100%)`;
  const rollDeg2 = roll;

  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, opacity: op, perspective: 2200, perspectiveOrigin: "50% 45%", pointerEvents: "none" }}>
      {/* contact shadow + studio shadows (2D, behind the body; light from the upper left: falls right and down) */}
      {[
        { o: 0.42, b: 8, dx: 4, dy: 12, sx: 0.98, sy: 0.99 },
        { o: 0.24, b: 30, dx: 14, dy: 34, sx: 1, sy: 1 },
        { o: 0.13, b: 70, dx: 24, dy: 74, sx: 1.06, sy: 0.94 },
      ].map((s, i) => (
        <div key={i} style={{ position: "absolute", inset: 0, borderRadius: R, background: "rgba(17,17,20,1)", opacity: s.o * shadow, filter: `blur(${s.b * sc}px)`,
          transform: `translate(${s.dx * sc}px, ${(s.dy + enterY + fb * 0.5) * sc}px) rotate(${rollDeg2}deg) scale(${sc * s.sx * Math.max(0.7, Math.abs(facing))}, ${sc * s.sy})` }} />
      ))}
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d",
        transform: `translateY(${enterY + fb}px) scale(${sc}) rotateZ(${rollDeg2}deg) rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        {slices}
        {/* brushed texture on the outermost rail slice (fine horizontal grain) */}
        <div style={{ position: "absolute", inset: 0, borderRadius: R, transform: `translateZ(${(DEPTH / 2 - 0.4).toFixed(2)}px)`,
          background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0) 1px, rgba(0,0,0,0.06) 2px, rgba(255,255,255,0) 3px)" }} />
        {keys.map((k, i) =>
          keyLayers.map((z) => (
            <div key={`${i}_${z}`} style={{ position: "absolute", left: k.side === "R" ? W - 2.2 : -3.8, top: k.top, width: 6, height: k.len, borderRadius: 3, background: keyBg,
              transform: `translateZ(${z}px)`, boxShadow: "inset 0 0 0 1px rgba(17,17,20,0.25), inset 0 2px 0 rgba(255,255,255,0.35)" }} />
          )),
        )}
        {/* back plate (only seen if something turns it round; the tilt never does) */}
        <div style={{ position: "absolute", inset: 0, borderRadius: R, transform: `rotateY(180deg) translateZ(${DEPTH / 2 + 0.5}px)`, backfaceVisibility: "hidden",
          background: variant === "silver" ? "linear-gradient(135deg, #DDE1E6, #AEB5BE)" : "linear-gradient(135deg, #4A4F55, #23262B)" }} />
        {/* front: thin polished rim -> 14 px black glass bezel -> the screen (no notch, no island, no chin) */}
        <div style={{ position: "absolute", inset: 0, borderRadius: R, transform: `translateZ(${DEPTH / 2 + 0.5}px)`, backfaceVisibility: "hidden", overflow: "hidden",
          background: frameGrad }}>
          {/* brushed grain on the metal ring */}
          <div style={{ position: "absolute", inset: 0, borderRadius: R, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0) 1px, rgba(0,0,0,0.05) 2px, rgba(255,255,255,0) 3px)", mixBlendMode: "overlay" }} />
          {/* hairline: outer chamfer highlight and the dark gap between metal and glass */}
          <div style={{ position: "absolute", inset: 0, borderRadius: R, boxShadow: `inset 0 0 0 1px ${rimHi}, inset 0 0 0 ${FRAME}px rgba(0,0,0,0)` }} />
          {/* diagonal shine on the metal ring (the glass + screen below cover the rest of this layer) */}
          {sweepOn ? <div style={{ position: "absolute", inset: 0, borderRadius: R, pointerEvents: "none", background: ringBand, opacity: sweepA }} /> : null}
          <div style={{ position: "absolute", left: FRAME, top: FRAME, right: FRAME, bottom: FRAME, borderRadius: R - FRAME, background: front, overflow: "hidden",
            boxShadow: "inset 0 0 0 1.5px rgba(0,0,0,0.9), inset 0 0 0 2.5px rgba(255,255,255,0.05)" }}>
            {/* the same diagonal shine on the black glass bezel, in body coordinates; the opaque screen box covers it, so it never washes the screen */}
            {sweepOn ? <div style={{ position: "absolute", left: -FRAME, top: -FRAME, width: W, height: H, pointerEvents: "none", background: glassBand, opacity: sweepA }} /> : null}
            <div style={{ position: "absolute", left: BEZEL - FRAME, top: BEZEL - FRAME, width: CHASSIS.SCR_W, height: CHASSIS.SCR_H, borderRadius: SCR_R, overflow: "hidden", background: "#000", isolation: "isolate" }}>
              {chrome ? (
                <>
                  <div style={{ position: "absolute", left: 0, top: CHASSIS.STATUS_H, width: CHASSIS.CONTENT_W, height: CHASSIS.CONTENT_H, overflow: "hidden", background: "#000" }}>{children}</div>
                  <AndroidStatusBar time={statusTime} tone={statusTone} battery={battery} />
                  <GestureStrip tone={statusTone} />
                </>
              ) : (
                children
              )}
            </div>
          </div>
          {/* faint static glass reflection over the whole front */}
          <div style={{ position: "absolute", left: FRAME, top: FRAME, right: FRAME, bottom: FRAME, borderRadius: R - FRAME, mixBlendMode: "screen", pointerEvents: "none",
            background: `linear-gradient(118deg, rgba(255,255,255,0) ${10 + 20 * Math.sin(rad)}%, rgba(255,255,255,0.045) ${22 + 20 * Math.sin(rad)}%, rgba(255,255,255,0) ${36 + 20 * Math.sin(rad)}%)` }} />
        </div>
      </div>
    </div>
  );
};

/** screen-space rectangle of the content box for a chassis at rest (tilt ignored), for placing overlays aligned to the screen */
export const chassisContentRect = (x: number, y: number, scale = 1, chrome = true) => {
  const w = CHASSIS.CONTENT_W * scale;
  const h = (chrome ? CHASSIS.CONTENT_H : CHASSIS.SCR_H) * scale;
  const left = x - (CHASSIS.SCR_W / 2) * scale;
  const top = y - (CHASSIS.SCR_H / 2) * scale + (chrome ? CHASSIS.STATUS_H * scale : 0);
  return { x: left, y: top, w, h };
};
