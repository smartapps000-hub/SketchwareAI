// Bezel-less flagship phone in CSS 3D (owner, 9 Dec 2026, second correction): one uninterrupted edge-to-edge screen,
// NO notch, NO dynamic-island cutout, NO chin. Ultra-thin UNIFORM micro-bezel (same on all four sides) inside a thin
// brushed-titanium frame; the frame is a stack of rounded slices whose chamfer highlight sweeps as the phone turns.
// Physical keys: action + volume up / down on the left rail, power on the right rail. Subtle glass reflection sheen,
// soft multi-layer studio shadows. No logo or brand mark anywhere on the body. A coded render, not a photograph.
// Everything is a pure function of the props (no CSS transitions).
import React from "react";

export type Phone3DProps = {
  x: number; // centre on the canvas
  y: number;
  w: number; // body width
  h: number; // body height
  depth?: number; // body thickness in px
  rx?: number; // degrees
  ry?: number;
  rz?: number;
  scale?: number;
  opacity?: number;
  screen: React.ReactNode; // laid out in (w - 2 * PHONE_INSET) x (h - 2 * PHONE_INSET)
  shadow?: number; // 0..1 strength of the floor shadow
  // v2 (9 Dec 2026, P2HookMaster): "silver" = curved, polished silver-titanium side rail (Pro Max / Ultra style) lit by
  // one key light; `shine` (0..1, undefined = none) sweeps one extra specular edge highlight across the curved rail.
  // Default "titanium" keeps the earlier look for every other caller.
  finish?: "titanium" | "silver";
  shine?: number;
};

/** titanium frame seen from the front (px) */
export const PHONE_FRAME = 3;
/** black micro-bezel between frame and screen, identical on all four sides (px) */
export const PHONE_BEZEL = 6;
/** screen inset from the body edge on every side */
export const PHONE_INSET = PHONE_FRAME + PHONE_BEZEL;

const mix = (a: number[], b: number[], u: number) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
const rgb = (c: number[]) => `rgb(${c.join(",")})`;
// natural titanium
const HI = [236, 233, 227];
const TI = [158, 154, 147];
const DARK = [72, 70, 66];

/** chamfer profile across the rail (u 0..1 from back to front), shifted by the current light angle */
const railColour = (u: number, light: number) => {
  const e = Math.min(u, 1 - u) * 2; // 0 at an edge, 1 in the middle
  let c = e < 0.22 ? mix(HI, TI, e / 0.22) : e < 0.75 ? mix(TI, DARK, (e - 0.22) / 0.53) : DARK;
  const band = Math.exp(-((u - (0.5 + 0.45 * light)) ** 2) / 0.012);
  c = mix(c, HI, 0.8 * band);
  return rgb(c);
};

// silver: the rail is a half-cylinder (normal angle th = -90 deg at the back edge .. +90 at the front edge); diffuse +
// a tight specular lobe from the key light (angle follows the body's turn) + an optional sweeping edge shine
const S_LOW = [104, 106, 112];
const S_MID = [196, 199, 205];
const S_HI = [252, 252, 254];
const silverColour = (u: number, light: number, shine: number | undefined) => {
  const th = (u - 0.5) * Math.PI;
  const ph = 0.95 * light;
  const d = Math.max(0, Math.cos(th - ph));
  let c = mix(S_LOW, S_MID, Math.pow(d, 0.8));
  c = mix(c, S_HI, 0.85 * Math.pow(d, 28));
  if (shine !== undefined && shine > 0 && shine < 1) {
    const sh = (shine * 2 - 1) * (Math.PI / 2) * 1.15;
    const k = Math.exp(-((th - sh) ** 2) / 0.03) * Math.sin(Math.PI * shine);
    c = mix(c, S_HI, 0.9 * k);
  }
  return rgb(c);
};

export const Phone3D: React.FC<Phone3DProps> = ({ x, y, w, h, depth = 26, rx = 0, ry = 0, rz = 0, scale = 1, opacity = 1, screen, shadow = 1, finish = "titanium", shine }) => {
  const R = w * 0.135; // continuous corner radius
  const N = finish === "silver" ? 26 : 20;
  const rail = (u: number) => (finish === "silver" ? silverColour(u, light, shine) : railColour(u, light));
  const rad = (ry * Math.PI) / 180;
  const light = Math.sin(rad * 1.0 + ((rz * Math.PI) / 180) * 0.6);
  const facing = Math.cos(rad); // > 0: front visible
  const sheen = 30 * Math.sin(rad) + 8 * Math.sin((rz * Math.PI) / 180);
  const slices = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const z = -depth / 2 + depth * u;
    slices.push(<div key={i} style={{ position: "absolute", inset: 0, borderRadius: R, background: rail(u), transform: `translateZ(${z}px)` }} />);
  }
  // keys: left rail = action button + volume up + volume down; right rail = power
  const keys = [
    { side: "L", top: h * 0.17, len: h * 0.04 },
    { side: "L", top: h * 0.245, len: h * 0.075 },
    { side: "L", top: h * 0.335, len: h * 0.075 },
    { side: "R", top: h * 0.27, len: h * 0.11 },
  ] as const;
  const keyLayers = [-5, -1.7, 1.7, 5];
  const keyBg = `linear-gradient(90deg, ${rail(0.3)}, ${rgb(finish === "silver" ? S_HI : HI)} 45%, ${rail(0.6)})`;
  const shadowK = shadow * Math.max(0.25, Math.abs(facing));
  const sR = R - PHONE_INSET; // screen corner radius (concentric)
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity, perspective: 2400, perspectiveOrigin: "50% 45%" }}>
      {/* multi-layer studio shadows (2D, behind the body): contact, mid and wide ambient */}
      {[
        { o: 0.34, b: 10, dx: -4, dy: 10, sx: 1, sy: 1 },
        { o: 0.22, b: 32, dx: -18, dy: 34, sx: 1, sy: 1 },
        { o: 0.12, b: 70, dx: -10, dy: 70, sx: 1.06, sy: 0.92 },
      ].map((s, i) => (
        <div key={i} style={{ position: "absolute", inset: 0, borderRadius: R, background: "rgba(17,17,20,1)", opacity: s.o * shadowK, filter: `blur(${s.b * scale}px)`,
          transform: `translate(${s.dx * scale}px, ${s.dy * scale}px) rotate(${rz}deg) scale(${scale * s.sx * Math.max(0.2, Math.abs(facing))}, ${scale * s.sy})` }} />
      ))}
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `scale(${scale}) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        {slices}
        {keys.map((k, i) =>
          keyLayers.map((z) => (
            <div key={`${i}_${z}`} style={{ position: "absolute", left: k.side === "R" ? w - 2.5 : -3.5, top: k.top, width: 6, height: k.len, borderRadius: 3, background: keyBg, transform: `translateZ(${z}px)`, boxShadow: "inset 0 0 0 1px rgba(17,17,20,0.22)" }} />
          )),
        )}
        {/* back plate: frosted titanium glass, camera island, no logo */}
        <div style={{ position: "absolute", inset: 0, borderRadius: R, transform: `rotateY(180deg) translateZ(${depth / 2 + 0.6}px)`, backfaceVisibility: "hidden", overflow: "hidden",
          background: finish === "silver" ? "linear-gradient(135deg, #C9CCD2 0%, #EEF0F3 38%, #BFC3CA 62%, #9DA1A8 100%)" : "linear-gradient(135deg, #8F8B85 0%, #B9B5AE 38%, #8A867F 62%, #6E6B66 100%)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.2)" }}>
          <div style={{ position: "absolute", left: w * 0.07, top: w * 0.07, width: w * 0.42, height: w * 0.42, borderRadius: w * 0.11, background: "linear-gradient(135deg,#A4A09A,#7C7973)", boxShadow: "0 6px 14px rgba(0,0,0,0.35), inset 0 0 0 1.5px rgba(255,255,255,0.3)" }}>
            {[[0.27, 0.27], [0.73, 0.5], [0.27, 0.73]].map(([cx, cy], i) => (
              <div key={i} style={{ position: "absolute", left: `${cx * 100}%`, top: `${cy * 100}%`, width: w * 0.15, height: w * 0.15, marginLeft: -w * 0.075, marginTop: -w * 0.075, borderRadius: "50%",
                background: "radial-gradient(circle at 38% 35%, #5C6B8A 0%, #10131A 45%, #050608 100%)", boxShadow: "0 0 0 3px #2A2A2E, 0 0 0 5px #C9C5BE" }} />
            ))}
          </div>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${25 + sheen}%, rgba(255,255,255,0.22) ${38 + sheen}%, rgba(255,255,255,0) ${52 + sheen}%)` }} />
        </div>
        {/* front: titanium frame -> uniform black micro-bezel -> edge-to-edge screen (no notch, no island, no chin) */}
        <div style={{ position: "absolute", inset: PHONE_FRAME, borderRadius: R - PHONE_FRAME, transform: `translateZ(${depth / 2 + 0.6}px)`, backfaceVisibility: "hidden", background: "#050507", overflow: "hidden",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.16)" }}>
          <div style={{ position: "absolute", inset: PHONE_BEZEL, borderRadius: sR, overflow: "hidden", background: "#000" }}>{screen}</div>
          {/* subtle glass reflection sheen + edge light */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen",
            background: `linear-gradient(118deg, rgba(255,255,255,0) ${8 + sheen}%, rgba(255,255,255,0.16) ${20 + sheen}%, rgba(255,255,255,0.05) ${30 + sheen}%, rgba(255,255,255,0) ${44 + sheen}%)` }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: R - PHONE_FRAME, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.6)", pointerEvents: "none" }} />
        </div>
      </div>
    </div>
  );
};
