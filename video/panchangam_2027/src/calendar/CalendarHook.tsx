// AiTechApp 2027 "Traditional B&W Panchangam" calendar: the 10 s standalone sensory hook (CalHook, 1280 x 720, 30 fps, 300 frames).
// v3 grammar: five hard "tak-tak" cuts in 5 s (macro slide L->R, low snap R->L with the Jan lift, diagonal festival-date snap, side-parallax three-sheet
// ripple, full reveal) -> satin whip-pan onto an ivory canvas with the exploded layers -> PixelLab touch + 4500 x 6000 ink detail -> 12-sheet cascade ->
// micro-silence -> punch lock on the Blender-rendered 3D "2027 / TRADITIONAL CALENDAR" lockup (v4: Playfair Display Black + Cinzel Bold, both SIL OFL 1.1; layout
// proportions / tapered dividers / palette swatches checked in an Adobe Express guide document, only the OFL outlines are in the 3D mesh).
// Only the owner's own exported V10 PNG sheets are shown (public/calendar, git-ignored). Everything is a pure function of the frame: the wind model
// (windHook.ts) is closed-form, textures use seeded generators, no clocks and no Math.random.
import React, { useMemo } from "react";
import { AbsoluteFill, Img, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "../engine/fonts";
import { F } from "../engine/tokens";
import { clamp, pop, smooth } from "../../engine/autodynamic/Anima";
import { SHEET, sheetPositions, type SheetId } from "./windHook";
import { useTex, useWall } from "./CalendarTeaser";
import TL from "./hookTimeline.json";
import asmData from "./asmPieces.json";
import { CursiveSig } from "./CursiveSig";
import { camAt } from "./hookCam";

export const HOOK_TOTAL = TL.total;
const W = 1280, H = 720, FPS = TL.fps;
const INK = "#111114";
const VERIFY = (getInputProps() as { verifyAsm?: boolean }).verifyAsm === true;
const ROW_TEST = (getInputProps() as { rowTest?: boolean }).rowTest === true;
const SIG_TEST = (getInputProps() as { sigTest?: boolean }).sigTest === true;   // measuring aid: the brand row alone on white   // render check only: sheet without callouts / sheen
const IVORY_A = "#F5F0E8", IVORY_B = "#ECE4D7";
const cl = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => smooth(x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const ei = (x: number) => Math.pow(cl(x), 3);
const eio = (x: number) => { const t = cl(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

// ------------------------------------------------------------------ 3D hero
/** Paper fibre bump (seeded): fine grain + short fibres. Procedural: the PNG sheets are flat prints, the fibre relief is simulated. */
function usePaperBump(): THREE.Texture {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 1024;
    const g = c.getContext("2d")!;
    let s = 987654321; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const img = g.createImageData(1024, 1024);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (rnd() - 0.5) * 52; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    for (let k = 0; k < 3200; k++) {
      const x = rnd() * 1024, y = rnd() * 1024, a = rnd() * Math.PI, l = 8 + rnd() * 38;
      g.strokeStyle = rnd() < 0.5 ? "rgba(255,255,255,0.13)" : "rgba(0,0,0,0.13)"; g.lineWidth = 0.6 + rnd() * 0.9;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * 7, y + Math.sin(a) * l * 0.5 + (rnd() - 0.5) * 7, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.anisotropy = 8;
    return t;
  }, []);
}

const COLS = 48, ROWS = 96;
const HookSheet: React.FC<{ id: SheetId; tex: THREE.Texture; bump: THREE.Texture; t: number }> = ({ id, tex, bump, t }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(SHEET.W, SHEET.L, COLS, ROWS), []);
  sheetPositions(id, t, COLS, ROWS, geo.attributes.position.array as Float32Array);
  geo.attributes.position.needsUpdate = true;
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshPhysicalMaterial map={tex} bumpMap={bump} bumpScale={1.6} side={THREE.DoubleSide} roughness={0.9} metalness={0} color="#FFFFFF" sheen={0.55} sheenRoughness={0.6} sheenColor="#FFE6C4" />
    </mesh>
  );
};

const Rig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const c = camAt(frame);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(...c.l);
  return null;
};

type Tex3 = { jan: THREE.Texture; feb: THREE.Texture; mar: THREE.Texture; wall: THREE.Texture; bump: THREE.Texture };
const HookScene: React.FC<{ frame: number; tex: Tex3 }> = ({ frame, tex }) => {
  const { jan, feb, mar, wall, bump } = tex;
  const t = frame / FPS;
  const cord = useMemo(() => {
    const mk = (x0: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x0, 2.1, 0.05), new THREE.Vector3(x0 * 0.62, 3.9, 0.0), new THREE.Vector3(x0 * 0.1, 5.6, -0.2), new THREE.Vector3(0, 6.2, -0.3)]), 24, 0.022, 8);
    return [mk(-1.72), mk(1.72)];
  }, []);
  const flick = 1 + 0.03 * Math.sin(t * 5.1);
  // a low "satin" light that rides with the camera in the two close-ups (cut A macro slide, cut C date snap) and rakes the paper grain
  const cam = camAt(frame);
  const rakeOn = cam.cut === 0 || cam.cut === 2 ? 1 : 0;
  const rakePos: [number, number, number] = [cam.p[0] + 0.5, cam.p[1] - 0.2, 0.62];
  return (
    <>
      <Rig frame={frame} />
      <hemisphereLight args={["#FFF1E0", "#2A1608", 0.5]} />
      <directionalLight position={[-3.2, 4.6, 9]} intensity={2.2} color="#FFF4E8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={1} shadow-camera-far={30} shadow-bias={-0.0004} shadow-radius={5} />
      <pointLight position={rakePos} intensity={3.2 * rakeOn} color="#FFE9C6" distance={4} decay={2} />
      <pointLight position={[4.3, -1.9, 2.4]} intensity={20 * flick} color="#FFAE45" distance={14} decay={2} />
      <pointLight position={[-4.6, 3.2, 3.0]} intensity={7} color="#FFE9D0" distance={16} decay={2} />
      <mesh position={[0, 0, -0.5]} receiveShadow><planeGeometry args={[34, 20]} /><meshStandardMaterial map={wall} roughness={0.8} color="#E9C9A0" /></mesh>
      <mesh position={[0, 2.07, 0.05]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.075, 0.075, 3.7, 28]} /><meshStandardMaterial color="#3E2411" roughness={0.45} metalness={0.05} /></mesh>
      {[-1.85, 1.85].map((x) => (<mesh key={x} position={[x, 2.07, 0.05]} castShadow><sphereGeometry args={[0.1, 18, 14]} /><meshStandardMaterial color="#B98A3C" roughness={0.3} metalness={0.85} /></mesh>))}
      {cord.map((g, i) => (<mesh key={i} geometry={g} castShadow><meshStandardMaterial color="#EADFC9" roughness={0.9} /></mesh>))}
      <HookSheet id="back" tex={mar} bump={bump} t={t} />
      <HookSheet id="mid" tex={feb} bump={bump} t={t} />
      <HookSheet id="front" tex={jan} bump={bump} t={t} />
    </>
  );
};


/** Diagonal satin sheen that crosses the frame once in cut A (L -> R) and once in cut C (bottom-right -> top-left): the "specular glint" of the two close-ups. */
const SheenBand: React.FC<{ frame: number }> = ({ frame }) => {
  const a = cl((frame - TL.sheenA[0]) / (TL.sheenA[1] - TL.sheenA[0]));
  const c = cl((frame - TL.sheenC[0]) / (TL.sheenC[1] - TL.sheenC[0]));
  const on = frame >= TL.sheenA[0] && frame <= TL.sheenA[1] ? { k: a, dir: 1 } : frame >= TL.sheenC[0] && frame <= TL.sheenC[1] ? { k: c, dir: -1 } : null;
  if (!on) return null;
  const x = on.dir > 0 ? lerp(-420, W + 420, eio(on.k)) : lerp(W + 420, -420, eio(on.k));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: 0.85 * Math.sin(Math.PI * on.k) }}>
      <div style={{ position: "absolute", left: x - 170, top: -120, width: 340, height: H + 240, transform: `skewX(${on.dir > 0 ? -22 : 22}deg)`, background: "linear-gradient(90deg, rgba(255,236,200,0), rgba(255,228,176,0.20) 38%, rgba(255,248,226,0.46) 50%, rgba(255,228,176,0.16) 62%, rgba(255,236,200,0))", filter: "blur(6px)" }} />
    </AbsoluteFill>
  );
};

/** v5 opening touch (f0 -> f27, cut A only): a warm sunlit-morning sheen that is already on the page at frame 0 and drifts L -> R, and eight tiny faint dust glints drifting
 *  diagonally (up and to the right) across the crisp "2027 / JANUARY" ink. The ink itself is never touched (the glints are 3 px cores). Closed form, seeded. */
const GLINTS = Array.from({ length: 8 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin((i + 1) * 91.17 + n * 37.719) * 43758.5453; return x - Math.floor(x); };
  return { x0: 30 + r(1) * 1150, y0: 60 + r(2) * 200, v: 5.5 + r(3) * 5, ph: r(4) * 6.28, o: 0.34 + r(5) * 0.26, d: 12 + r(6) * 8 };
});
const Morning: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame > TL.cuts[1]) return null;
  const k = frame / TL.cuts[1];
  const x = lerp(250, 1070, ss(k));
  const env = 1 - ss((frame - 17) / 10);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x - 320, top: -120, width: 640, height: H + 240, transform: "skewX(-24deg)", background: "linear-gradient(90deg, rgba(255,196,96,0), rgba(255,188,80,0.12) 36%, rgba(255,212,136,0.20) 50%, rgba(255,188,80,0.09) 66%, rgba(255,196,96,0))", filter: "blur(8px)", opacity: env }} />
      {GLINTS.map((g, i) => {
        const gx = g.x0 + g.v * frame * 0.9, gy = g.y0 - g.v * frame * 0.42;
        const tw = 0.55 + 0.45 * Math.sin(frame * 0.55 + g.ph);
        return <div key={i} style={{ position: "absolute", left: gx - g.d / 2, top: gy - g.d / 2, width: g.d, height: g.d, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,251,238,1) 0%, rgba(255,228,160,0.85) 20%, rgba(255,200,110,0) 70%)", opacity: g.o * tw * env }} />;
      })}
    </AbsoluteFill>
  );
};

const HeroLayer: React.FC<{ frame: number }> = ({ frame }) => {
  const jan = useTex(staticFile("calendar/sheets/m01_4500.jpg"));
  const feb = useTex(staticFile("calendar/sheets/m02_3072.jpg"));
  const mar = useTex(staticFile("calendar/sheets/m03_3072.jpg"));
  const wall = useWall();
  const bump = usePaperBump();
  const ready = jan && feb && mar;
  return (
    <AbsoluteFill style={{ background: "#0C0704" }}>
      <ThreeCanvas width={W} height={H} shadows camera={{ fov: 27, position: [0, -0.5, 12], near: 0.05, far: 80 }} gl={{ antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}>
        <color attach="background" args={["#1A0F07"]} />
        {ready ? <HookScene frame={frame} tex={{ jan, feb, mar, wall, bump }} /> : null}
      </ThreeCanvas>
      <SheenBand frame={frame} />
      <Morning frame={frame} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(10,5,2,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ satin ivory canvas (royal coffee-ivory, matte-glossy)
export const Satin: React.FC<{ frame: number; dim?: number }> = ({ frame, dim = 0 }) => {
  const sweep = ((frame * 5.5) % 2600) - 700;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${IVORY_A} 0%, #F0E9DD 52%, ${IVORY_B} 100%)`, filter: `brightness(${1 - dim})` }}>
      <AbsoluteFill style={{ background: "rgba(92,58,30,0.04)" }} />
      <MicroGrid />
      <AbsoluteFill style={{ background: `linear-gradient(112deg, rgba(255,250,240,0) ${sweep / 20 + 14}%, rgba(255,252,246,0.5) ${sweep / 20 + 26}%, rgba(255,243,222,0.22) ${sweep / 20 + 31}%, rgba(255,250,240,0) ${sweep / 20 + 44}%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: 0.045, mixBlendMode: "multiply" }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** v5 micro grid (never scaled: it lives on the canvas layer, which is only translated by the whip). v4's 5.5 % marks were only 1-8 grey levels off the ivory and the H.264
 *  encode wiped them; v5: warm espresso #6B5842 at 14 %, 2 x 2 px dots alternating with 5 px hairline "+" marks (1 px arms, one path = no double-covered centre) on the same
 *  28 px lattice, pixel-aligned with crispEdges; one node per 112 px cell carries the matched tiny yellow dot (2 x 2 px, #FFC247, 15 %: never enlarged). */
const GRID_A = 0.14, GRID_Y = 0.15;
export const MicroGrid: React.FC = () => {
  const nodes: React.ReactNode[] = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = 14 + i * 28, y = 14 + j * 28, k = `${i}${j}`;   // integer nodes inside the tile: no mark is ever cut by the tile edge
    if ((i + j) % 2 === 0) {
      if (i === 1 && j === 1) nodes.push(<rect key={k} x={x - 1} y={y - 1} width={2} height={2} fill="#FFC247" opacity={GRID_Y} />);
      else nodes.push(<rect key={k} x={x - 1} y={y - 1} width={2} height={2} fill="#6B5842" opacity={GRID_A} />);
    } else nodes.push(<path key={k} d={`M${x - 2} ${y}h5v1h-5zM${x} ${y - 2}h1v5h-1z`} fill="#6B5842" opacity={GRID_A} />);
  }
  return (
    <svg width={W} height={H} shapeRendering="crispEdges" style={{ position: "absolute", left: 0, top: 0 }}>
      <defs><pattern id="microgrid" width="112" height="112" patternUnits="userSpaceOnUse">{nodes}</pattern></defs>
      <rect width={W} height={H} fill="url(#microgrid)" />
    </svg>
  );
};

/** Ten warm-gold dust motes drifting slowly (seeded, closed-form), 2-4 % opacity, 2-4 px: present, never a distraction. */
const MOTES = Array.from({ length: 10 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: 80 + r(1) * (W - 160), y: 60 + r(2) * (H - 120), ax: 10 + r(3) * 26, ay: 8 + r(4) * 20, sp: 0.018 + r(5) * 0.03, ph: r(6) * 6.28, d: 2 + r(7) * 2.2, o: 0.02 + r(8) * 0.02 };
});
export const DustMotes: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {MOTES.map((m, i) => (
      <div key={i} style={{ position: "absolute", left: m.x + Math.sin(f * m.sp + m.ph) * m.ax - m.d / 2, top: m.y + Math.cos(f * m.sp * 0.8 + m.ph) * m.ay - m.d / 2, width: m.d, height: m.d, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,194,71,1) 0%, rgba(255,170,40,0.55) 55%, rgba(255,170,40,0) 100%)", opacity: m.o * (0.7 + 0.3 * Math.sin(f * 0.05 + m.ph)) }} />
    ))}
  </AbsoluteFill>
);

export const GlassCard: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", borderRadius: 24, background: "linear-gradient(160deg, rgba(255,252,246,0.93), rgba(246,237,223,0.80))", backdropFilter: "blur(16px) saturate(1.1)", border: "2px solid rgba(140,92,42,0.50)", boxShadow: "0 34px 46px -16px rgba(70,40,15,0.58), 0 10px 18px -6px rgba(70,40,15,0.30), inset 0 1.5px 0 rgba(255,255,255,1), inset 0 -3px 8px rgba(140,92,42,0.14)", ...style }}>{children}</div>
);

export const LockIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z" /></svg>
);


// ------------------------------------------------------------------ shot 4 (v5): 360-degree build-in of the REAL Jan V10 sheet
// Every piece below is cut out of the owner's own 4500 x 6000 January PNG (scripts: scratchpad v5/build_asm.py + build_sprites.py): each ink pixel belongs to exactly
// one piece, the pieces are white-with-alpha sprites (area-averaged to 504 x 672, cumulative rounding so that the sum is exact) added with `plus-lighter` in an isolated
// group that is turned black (`brightness(0)`) over a white paper card. At the lock every piece sits at its own integer position with no transform: the result is the
// real sheet, nothing is redrawn. Pieces: 4 border sides, 4 header frames, 7 weekday boxes, the festival box, 31 date cells, 4 icons, 31 + 7 + 1 text blocks, 3 footer
// parts, 8 header parts.
type AsmPiece = { key: string; kind: string; step: number; rect: [number, number, number, number]; full: number[]; ink: number };
const ASM = (asmData as unknown as { scale: number; w: number; h: number; pieces: AsmPiece[] });
const AW = ASM.w, AH = ASM.h, AS = ASM.scale;
const CARD_L = Math.round((W - AW) / 2), CARD_T = 24;
const DIRS: [number, number][] = [[-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, -1], [1, 1], [-1, 1]];
const eo4 = (x: number) => 1 - Math.pow(1 - cl(x), 4);
const eoBack = (x: number) => { const t = cl(x) - 1, c = 1.7; return 1 + (c + 1) * t * t * t + c * t * t; };
type Anim = { a: number; dur: number; dx: number; dy: number; rot: number; s0: number; mode: "fly" | "pop" | "snap" };
const ANIMS: Record<string, Anim> = (() => {
  const out: Record<string, Anim> = {};
  const byStep: Record<number, AsmPiece[]> = {};
  for (const p of ASM.pieces) (byStep[p.step] ||= []).push(p);
  const order = (s: number, ps: AsmPiece[]) => {
    if (s === 1) { const o = ["b_T", "b_R", "b_B", "b_L"]; return ps.sort((a, b) => o.indexOf(a.key) - o.indexOf(b.key)); }
    if (s === 7) { const o = ["h_strip", "h_hbox_l", "h_hbox_r", "h_logo", "h_title", "h_official", "h_year", "h_month"]; return ps.sort((a, b) => o.indexOf(a.key) - o.indexOf(b.key)); }
    return ps.sort((a, b) => (a.full[1] - b.full[1]) || (a.full[0] - b.full[0]));
  };
  for (const sKey of Object.keys(byStep)) {
    const s = Number(sKey);
    const ps = order(s, byStep[s]);
    const [t0, t1] = TL.asm.steps[s - 1];
    const n = ps.length;
    ps.forEach((p, i) => {
      const dur = s === 1 ? (t1 - t0) * 0.85 : s === 3 ? 6.5 : s === 5 ? 5.5 : s === 4 ? 6 : s === 6 ? (t1 - t0) * 0.7 : s === 7 ? (t1 - t0) * 0.62 : 5.5;
      const a = n > 1 ? t0 + (t1 - t0 - dur) * (i / (n - 1)) : t0;
      let dx = 0, dy = 0, rot = 0, s0 = 1, mode: Anim["mode"] = "fly";
      const cx = p.rect[0] + p.rect[2] / 2, cy = p.rect[1] + p.rect[3] / 2;
      if (s === 1) { const d = p.key === "b_T" ? [0, -300] : p.key === "b_B" ? [0, 300] : p.key === "b_L" ? [-300, 0] : [300, 0]; dx = d[0]; dy = d[1]; }
      else if (s === 2) { const th = (i * 137.5 + 20) * Math.PI / 180; dx = Math.cos(th) * 210; dy = Math.sin(th) * 210; s0 = 0.92; rot = (i % 2 ? 1 : -1) * 4; }
      else if (s === 3) { const d = DIRS[(Math.round(cy / 10) * 3 + Math.round(cx / 10) * 5) % 8 < 0 ? 0 : (Math.round(cy / 10) * 3 + Math.round(cx / 10) * 5) % 8]; const k = Math.hypot(d[0], d[1]); dx = d[0] / k * 240; dy = d[1] / k * 240; s0 = 0.86; rot = (i % 2 ? 1 : -1) * 7; }
      else if (s === 4) { mode = "pop"; }
      else if (s === 5) { mode = "snap"; s0 = 1.38; dy = -8; }
      else if (s === 6) { dy = 170; s0 = 1; }
      else if (s === 7) { dy = -120; s0 = p.key === "h_month" || p.key === "h_year" ? 1.14 : 1; }
      out[p.key] = { a, dur, dx, dy, rot, s0, mode };
    });
  }
  return out;
})();

const pieceStyle = (p: AsmPiece, f: number): React.CSSProperties => {
  const A = ANIMS[p.key];
  const base: React.CSSProperties = { position: "absolute", left: p.rect[0], top: p.rect[1], width: p.rect[2], height: p.rect[3], mixBlendMode: "plus-lighter" as const, willChange: "auto" };
  const k = (f - A.a) / A.dur;
  if (k >= 1) return base;                 // locked: identity, own integer position
  if (k <= 0) return { ...base, opacity: 0 };
  if (A.mode === "pop") { const sc = k < 0.55 ? lerp(0, 1.3, eo(k / 0.55)) : lerp(1.3, 1, ss((k - 0.55) / 0.45)); return { ...base, opacity: cl(k * 5), transform: `scale(${sc})`, transformOrigin: "50% 50%" }; }
  if (A.mode === "snap") { const e = eo4(k); return { ...base, opacity: cl(k * 4.5), transform: `translate(0px, ${(1 - e) * A.dy}px) scale(${lerp(A.s0, 1, e)})`, transformOrigin: "50% 50%" }; }
  const e = eo4(k);
  return { ...base, opacity: cl(k * 3.2), transform: `translate(${(1 - e) * A.dx}px, ${(1 - e) * A.dy}px) rotate(${(1 - e) * A.rot}deg) scale(${lerp(A.s0, 1, e)})`, transformOrigin: "50% 50%" };
};

const Chip: React.FC<{ f: number; at: number; x: number; y: number; w: number; text: string; tint: string; lock?: boolean; side: "l" | "r" }> = ({ f, at, x, y, w, text, tint, lock, side }) => {
  if (f < at) return null;
  const p = pop(clamp((f - at) / 7));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 54, transform: `scale(${0.72 + 0.28 * p}) translateX(${(1 - clamp(p)) * (side === "r" ? 26 : -26)}px)`, transformOrigin: side === "r" ? "0% 50%" : "100% 50%", opacity: clamp(p * 1.7) }}>
      <GlassCard style={{ inset: 0, borderRadius: 18, border: `2px solid ${tint}B0`, boxShadow: "0 18px 28px -12px rgba(70,40,15,0.55), 0 6px 12px -4px rgba(70,40,15,0.28), inset 0 1.5px 0 rgba(255,255,255,1)" }} />
      <div style={{ position: "absolute", left: 18, right: lock ? 46 : 16, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 11 }}>
        <div style={{ width: 13, height: 13, borderRadius: 7, background: tint, boxShadow: `0 0 9px ${tint}88`, flex: "none" }} />
        <div style={{ fontFamily: F.te, fontWeight: 800, fontSize: 30, lineHeight: 1.25, color: INK, whiteSpace: "nowrap" }}>{text}</div>
      </div>
      {lock ? <div style={{ position: "absolute", right: 12, top: 12, transform: "scale(0.78)", transformOrigin: "100% 0%" }}><LockIcon color={tint} /></div> : null}
    </div>
  );
};

/** target rectangles on the locked sheet (screen px) the three callouts point at */
const rectOf = (key: string, pad: number) => { const p = ASM.pieces.find((q) => q.key === key)!; return { x: CARD_L + p.rect[0] - pad, y: CARD_T + p.rect[1] - pad, w: p.rect[2] + 2 * pad, h: p.rect[3] + 2 * pad }; };
const Callouts: React.FC<{ f: number }> = ({ f }) => {
  const [c0, c1, c2] = TL.asm.callouts;
  const logo = rectOf("h_logo", 5), title = rectOf("h_title", 5);
  const grid = { x: CARD_L + 875 * AS - 4, y: CARD_T + 1500 * AS - 4, w: (4318 - 875) * AS + 8, h: (5350 - 1500) * AS + 8 };
  const one = (at: number, r: { x: number; y: number; w: number; h: number }, tint: string, d: string, ax: number, ay: number) => {
    if (f < at) return null;
    const line = ss((f - at) / 6), fade = 0.9 - 0.3 * ss((f - at - 8) / 8);
    return (
      <>
        <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, border: `2.5px solid ${tint}`, borderRadius: 7, opacity: fade * clamp((f - at) / 3), boxShadow: `0 0 0 3px ${tint}22, 0 0 14px ${tint}55`, pointerEvents: "none" }} />
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", filter: "drop-shadow(0 2px 3px rgba(70,40,15,0.3))" }}>
          <path d={d} fill="none" stroke={tint} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
          <circle cx={ax} cy={ay} r={6.5 * pop(clamp((f - at) / 5))} fill={tint} stroke="#FFFFFF" strokeWidth={2} />
        </svg>
      </>
    );
  };
  const ly = Math.round(logo.y + logo.h / 2), gy = Math.round(grid.y + grid.h / 2), tx = Math.round(title.x + title.w / 2);
  const CHIP_R = CARD_L + AW + 40;
  return (
    <>
      {one(c0, logo, "#E5484D", `M ${CARD_L - 34} ${ly} L ${logo.x} ${ly}`, logo.x, ly)}
      {one(c1, title, "#FF7900", `M ${CHIP_R} 46 L ${tx} 46 L ${tx} ${title.y}`, tx, title.y)}
      {one(c2, grid, "#16A34A", `M ${CHIP_R} ${gy} L ${grid.x + grid.w} ${gy}`, grid.x + grid.w, gy)}
      <Chip f={f} at={c0} x={CARD_L - 34 - 214} y={ly - 27} w={214} text="మీ లోగో" tint="#E5484D" side="l" />
      <Chip f={f} at={c1} x={CHIP_R} y={46 - 27} w={214} text="మీ పేరు" tint="#FF7900" side="r" />
      <Chip f={f} at={c2} x={CHIP_R} y={gy - 27} w={262} text="తేదీలు లాక్" tint="#16A34A" lock side="r" />
    </>
  );
};

const Assembly: React.FC<{ f: number; verify?: boolean }> = ({ f, verify }) => {
  const card = eo((f - TL.asm.card[0]) / (TL.asm.card[1] - TL.asm.card[0]));
  const [s0, s1] = TL.asm.sheen;
  const sh = (f - s0) / (s1 - s0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: CARD_L, top: CARD_T, width: AW, height: AH, background: "#FFFFFF", opacity: card, transform: `scale(${lerp(0.94, 1, card)})`, boxShadow: "0 34px 50px -20px rgba(70,40,15,0.55), 0 9px 18px -6px rgba(70,40,15,0.30)" }} />
      <div style={{ position: "absolute", left: CARD_L, top: CARD_T, width: AW, height: AH, isolation: "isolate", filter: "brightness(0)" }}>
        {ASM.pieces.map((p) => (
          <Img key={p.key} src={staticFile(`calendar/asm/${p.key}.png`)} style={pieceStyle(p, f)} />
        ))}
      </div>
      {!verify && sh > 0 && sh < 1 && (
        <div style={{ position: "absolute", left: CARD_L, top: CARD_T, width: AW, height: AH, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: lerp(-360, AW + 140, ss(sh)), top: -80, width: 220, height: AH + 160, transform: "skewX(-18deg)", background: "linear-gradient(90deg, rgba(255,214,150,0), rgba(255,206,130,0.20) 46%, rgba(255,240,205,0.16) 56%, rgba(255,214,150,0))" }} />
        </div>
      )}
      {!verify && <Callouts f={f} />}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ shot 5: PixelLab touch -> 4500 x 6000 ink detail
const FOCUS = { fx: 0.44, fy: 0.315 };
const PhoneProof: React.FC<{ f: number }> = ({ f }) => {
  const S = 0.25;
  const pw = 1080 * S, ph = 2400 * S;
  const sheetW = 1006 * S, sheetH = 1342 * S, sheetL = (pw - sheetW) / 2, sheetT = 386 * S;
  const phoneL = 640 - pw / 2, phoneT = (H - ph) / 2;
  const P = { x: sheetL + FOCUS.fx * sheetW, y: sheetT + FOCUS.fy * sheetH };
  const C = { x: pw / 2, y: ph / 2 };
  const slide = 1 - eo((f - TL.phoneIn[0]) / (TL.phoneIn[1] - TL.phoneIn[0]));
  // the phone never sits still: a gentle 3D push-in with a tilt that settles flat exactly as the zoom starts
  const on = cl((f - TL.phoneIn[0]) / (TL.zoom[0] - TL.phoneIn[0]));
  const push = 1 + 0.1 * eio(on);
  const tiltY = lerp(-16, 0, eio(on)), tiltX = lerp(6, 0, eio(on));
  const z = eio((f - TL.zoom[0]) / (TL.zoom[1] - TL.zoom[0]));
  const K = 15, KC = 330 / sheetW;
  const pb = eo((f - TL.pullBack[0]) / (TL.pullBack[1] - TL.pullBack[0]));
  const zoomPhase = f < TL.pullBack[0];
  const k = zoomPhase ? push * Math.exp(Math.log(K / push) * z) : Math.exp(lerp(Math.log(K), Math.log(KC), pb));
  const cardFocus = { x: 640 + (FOCUS.fx - 0.5) * 330, y: 480 + (FOCUS.fy - 0.5) * 440 };
  const cp = zoomPhase ? { x: lerp(C.x, P.x, z), y: lerp(C.y, P.y, z) } : P;
  const scr = zoomPhase ? { x: lerp(640, 640, z), y: lerp(phoneT + C.y, 360, z) } : { x: lerp(640, cardFocus.x, pb), y: lerp(360, cardFocus.y, pb) };
  const tx = scr.x - cp.x * k + slide * 760, ty = scr.y - cp.y * k;
  const phoneAlpha = 1 - ss((z - 0.42) / 0.14);   // v3: the phone body only fades once the zoom has carried the bezel out of the frame (v2 faded it from the first zoom frame: a grey veil)
  // finger tap on PixelLab's Layers icon (937, 318 in the 1080 x 2400 capture): a fine translucent ring, about 50 px at most
  const tapA = (f - TL.tap) / 8;
  const tapX = 937 * S, tapY = 318 * S;
  const sh = ss((f - TL.sheen[0]) / (TL.sheen[1] - TL.sheen[0]));
  const badgeP = pop(clamp((f - TL.proofBadge) / 8)) * (1 - ss((f - (TL.cascadeLaunch[0] - 1)) / 2));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: pw, height: ph, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${k})`, willChange: "transform" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: pw, height: ph, transformOrigin: "50% 50%", transform: `perspective(1000px) rotateY(${tiltY}deg) rotateX(${tiltX}deg)` }}>
          <div style={{ position: "absolute", left: -6, top: -6, width: pw + 12, height: ph + 12, borderRadius: 30, background: "#0B0B0D", opacity: phoneAlpha, boxShadow: "0 30px 60px -18px rgba(70,40,15,0.5), 0 8px 18px rgba(70,40,15,0.2)" }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: pw, height: ph, borderRadius: 24 * (phoneAlpha > 0 ? 1 : 0), overflow: phoneAlpha > 0.01 ? "hidden" : "visible", background: phoneAlpha > 0.01 ? "#FFFFFF" : "transparent" }}>
            <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: phoneAlpha }} />
          </div>
          <Img src={staticFile("calendar/sheets/m01_4500.jpg")} style={{ position: "absolute", left: sheetL, top: sheetT, width: sheetW, height: sheetH, boxShadow: f >= TL.pullBack[0] ? "0 20px 44px -18px rgba(70,40,15,0.45)" : "none" }} />
          <Img src={staticFile("captures/pixellab/chrome.png")} style={{ position: "absolute", left: 0, top: 0, width: pw, height: ph, opacity: phoneAlpha }} />
          {tapA > 0 && tapA < 1 && (
            <>
              <div style={{ position: "absolute", left: tapX - 9, top: tapY - 9, width: 18, height: 18, borderRadius: 9, border: "1.5px solid rgba(255,255,255,0.92)", boxShadow: "0 0 0 1px rgba(255,121,0,0.5)", transform: `scale(${1 + 2.0 * eo(tapA)})`, opacity: 0.95 * Math.pow(1 - tapA, 1.3) }} />
              <div style={{ position: "absolute", left: tapX - 8, top: tapY - 8, width: 16, height: 16, borderRadius: 8, background: "radial-gradient(circle, rgba(255,255,255,0.5), rgba(255,255,255,0) 70%)", transform: `scale(${0.8 + 1.2 * eo(tapA)})`, opacity: 0.85 * (1 - tapA) }} />
              <div style={{ position: "absolute", left: tapX - 4, top: tapY - 4, width: 8, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.85)", opacity: tapA < 0.35 ? 1 : 0, transform: `scale(${1 - 0.3 * eo(tapA / 0.35)})` }} />
            </>
          )}
        </div>
      </div>
      {/* PixelLab's own mark, native 860 x 909 aspect, beside the phone while it is on screen */}
      <Img src={staticFile("calendar/logos/pixellab_original.png")} style={{ position: "absolute", left: phoneL + pw + 70 + slide * 760, top: 118, width: 72 * (860 / 909), height: 72, opacity: phoneAlpha, filter: "drop-shadow(0 8px 14px rgba(70,40,15,0.25))" }} />
      {/* clean diagonal satin sheen across the ink detail */}
      {sh > 0 && sh < 1 && (
        <div style={{ position: "absolute", left: lerp(-480, W + 480, sh) - 190, top: -80, width: 380, height: H + 160, transform: "skewX(-18deg)", background: "linear-gradient(90deg, rgba(255,226,160,0), rgba(255,236,196,0.42) 42%, rgba(255,255,255,0.55) 52%, rgba(255,226,160,0))", filter: "blur(7px)", opacity: Math.sin(Math.PI * sh) }} />
      )}
      {badgeP > 0.01 && (
        <div style={{ position: "absolute", right: 48, bottom: 50, transform: `scale(${0.7 + 0.3 * badgeP})`, transformOrigin: "100% 100%", opacity: clamp(badgeP * 1.6) }}>
          <GlassCard style={{ position: "relative", padding: "12px 26px", borderRadius: 999 }}>
            <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 36, letterSpacing: 0.4, color: INK, whiteSpace: "nowrap" }}>{'15×20" · 4K'}</div>
          </GlassCard>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ shot 6: 12-sheet cascade -> micro-silence -> punch lock
const MONTHS = Array.from({ length: 12 }, (_, i) => `calendar/sheets/m${String(i + 1).padStart(2, "0")}_1536.jpg`);
const LAUNCH: number[] = (() => { const a = [TL.cascadeLaunch[0]]; for (const d of TL.cascadeIntervals) a.push(a[a.length - 1] + d); return a; })();
const CARD_W = 330, CARD_H = 440, PIVOT = { x: 640, y: 700 };

const Cascade: React.FC<{ f: number }> = ({ f }) => {
  const locked = f >= TL.lock;
  const breath = ss((f - TL.silence[0]) / (TL.silence[1] - TL.silence[0]));
  const back = eo(cl((f - (TL.lock - 6)) / 9));   // v3: the crown is already tone-on-tone when the title lands (the micro-silence 275-281 carries the fade), so the lockup never sits on crisp calendar text
  // at the lock the symmetric fan turns into a tone-on-tone "crown": coffee-brown ink on the ivory (multiply blend: the paper whites vanish into the canvas,
  // so there is no grey veil), settled lower so it frames the lockup from behind and around its lower outer edges
  return (
    <AbsoluteFill style={{ mixBlendMode: back > 0 ? "multiply" : "normal", opacity: lerp(1, 0.62, back), filter: `grayscale(${back}) sepia(${0.62 * back}) contrast(${lerp(1, 0.55, back)}) brightness(${lerp(1, 1.1, back)}) blur(${1.6 * back}px)`, transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`, transform: `translateY(${34 * back}px) scale(${lerp(1 + 0.012 * breath, 1.1, back)})` }}>
      {MONTHS.map((src, i) => {
        const sp = eo((f - LAUNCH[i]) / 7);
        const ang = lerp(-34, 34, i / 11) * sp;
        const z = locked ? 40 - Math.round(Math.abs(i - 5.5) * 2) : sp > 0.3 ? i : 100 - i;   // at the lock the stacking turns symmetric: the crown
        const shine = clamp((f - LAUNCH[i] - 1) / 9);
        const sh = 1 - back;
        return (
          <div key={src} style={{ position: "absolute", left: PIVOT.x - CARD_W / 2, top: PIVOT.y - CARD_H, width: CARD_W, height: CARD_H, transformOrigin: `${CARD_W / 2}px ${CARD_H}px`, transform: `rotate(${ang}deg)`, zIndex: z, boxShadow: `0 18px 36px -14px rgba(70,40,15,${0.5 * sh}), 0 3px 8px rgba(70,40,15,${0.18 * sh})`, background: "#fff" }}>
            <Img src={staticFile(src)} style={{ width: CARD_W, height: CARD_H, display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, rgba(255,214,150,0) ${lerp(-40, 120, shine) - 14}%, rgba(255,226,170,0.5) ${lerp(-40, 120, shine)}%, rgba(255,214,150,0) ${lerp(-40, 120, shine) + 14}%)`, opacity: shine > 0 && shine < 1 ? 1 : 0, mixBlendMode: "multiply" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** The title lockup. DEFAULT = the Blender sequence (frames 281..299) of true extruded + bevelled geometry built from the SIL OFL outlines of Playfair Display
 *  Black (lining figures) and Cinzel Bold, lit with a studio softbox rig; two strip lights really sweep the bevels (one across the numerals, one across the title
 *  that is still travelling at 10.00 s). Pose settles from rotateX 13 / rotateY -22 to 9 / -16. DROP-IN SLOT: put your own transparent PNG at
 *  public/assets/hero_title_lockup.png and set USE_STILL_LOCKUP = true (the same settle + a diagonal glint masked by the PNG's own alpha are then applied in CSS). */
const USE_STILL_LOCKUP = false;
const LOCK_IMG = { w: 1280, h: 640, show: 1240 };   // v4: the lockup is more compact than v3's, so it is shown 24 % larger (title cap height ~39 px at 720p)
const LockupArt: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.min(TL.total - 1, Math.max(TL.lock, f)) - TL.lock;
  const dw = LOCK_IMG.show, dh = (LOCK_IMG.show * LOCK_IMG.h) / LOCK_IMG.w;
  if (!USE_STILL_LOCKUP) return <Img src={staticFile(`assets/lockup/lockup_${TL.lock + k}.png`)} style={{ width: dw, height: dh, display: "block" }} />;
  const g = cl((f - TL.glintSweep[0]) / (TL.glintSweep[1] - 1 - TL.glintSweep[0]));
  const url = `url(${staticFile("assets/hero_title_lockup.png")})`;
  return (
    <div style={{ position: "relative", width: dw, height: dh }}>
      <Img src={staticFile("assets/hero_title_lockup.png")} style={{ width: dw, height: dh, display: "block" }} />
      {g > 0 && g < 1 && (
        <div style={{ position: "absolute", inset: 0, WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", mixBlendMode: "screen" }}>
          <div style={{ position: "absolute", left: lerp(-30, 110, g) + "%", top: "-20%", width: "16%", height: "140%", transform: "skewX(-28deg)", background: "linear-gradient(90deg, rgba(255,240,200,0), rgba(255,246,222,0.85) 50%, rgba(255,240,200,0))", filter: "blur(3px)" }} />
        </div>
      )}
    </div>
  );
};

const LOCK_TOP = -4;     // top of the 1240 x 620 art box. Title bottom (alpha > 50 %, final scale 1.03) = y 473
const ROW_TOP = 492;     // v5: flat brand row, common centre line y 522: ink top y 498 = 24.4 px under the title bottom at 09.40 s, 26.4 px at the end (title bottom y 473.6 -> 471.6, alpha > 50 %)
const ROW_H = 60;
const LOGO_VIS = 48;     // visible height of the AiTechApp mark in px = the ink height of the AiTechApp text (48 px at 51 px type); the PNG has 13.5 % transparent padding on every side, so its box is 48 / 0.75 = 64 px
// v5.1: the signature is the real cursive word "AiTechApp" (CursiveSig), written bottom-to-top in the clean left margin
const SIG_ANGLE = -72, SIG_LEN = 396, SIG_CX = 106, SIG_CY = 495;
const SIG_FR: [number, number] = [284.4, 299.4];   // 09.48 -> 09.98 s: first ink pixel -> nib lift-off

// ------------------------------------------------------------------ v5 dust: a 360-degree burst at the landing and a wispy trail behind the glint
const rnd = (i: number, n: number) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
const BURST = [TL.lock, TL.lock + 9.6];            // 09.367 -> 09.687 s
const TRAIL = [282.6, 298.5];                       // 09.42 -> 09.95 s
const BURST_P = Array.from({ length: 30 }, (_, i) => ({
  th: (i * 137.508 + rnd(i, 1) * 36) * Math.PI / 180, r1: 220 + rnd(i, 3) * 330, s0: 70 + rnd(i, 4) * 60, s1: 170 + rnd(i, 5) * 170, dl: rnd(i, 6) * 2, tone: rnd(i, 7),
}));
// glint energy measured on the Blender lockup frames (excess luminance of the gold above its resting level): centroid x / y in the 1280 x 640 art, relative strength
const GLINT: Record<number, [number, number, number]> = {
  282: [693, 305, 0.07], 283: [816, 233, 0.27], 284: [821, 244, 0.48], 285: [823, 255, 0.51], 286: [820, 267, 0.36], 287: [733, 313, 0.17], 288: [709, 322, 0.12], 289: [636, 288, 0.14],
  290: [605, 253, 0.41], 291: [658, 270, 0.77], 292: [721, 284, 1.0], 293: [758, 281, 0.94], 294: [837, 292, 0.73], 295: [851, 262, 0.55], 296: [804, 285, 0.23], 297: [738, 313, 0.15], 298: [730, 315, 0.13],
};
const Dust: React.FC<{ f: number; sc: number }> = ({ f, sc }) => {
  if (f < BURST[0] || f > TRAIL[1] + 10) return null;
  const toX = (ax: number) => 640 + (ax - 640) * (LOCK_IMG.show / LOCK_IMG.w) * sc;
  const toY = (ay: number) => 306 + (ay - 320) * (LOCK_IMG.show / LOCK_IMG.w) * sc;
  const blobs: React.ReactNode[] = [];
  const cx = 640, cy = 282;
  BURST_P.forEach((p, i) => {
    const k = (f - BURST[0] - p.dl) / (BURST[1] - BURST[0] - p.dl);
    if (k <= 0 || k >= 1) return;
    const e = eo4(k), pk = k < 0.16 ? k / 0.16 : 1 - ss((k - 0.16) / 0.84);
    const x = cx + Math.cos(p.th) * p.r1 * e * 1.5, y = cy + Math.sin(p.th) * p.r1 * e * 0.78, d = lerp(p.s0, p.s1, e), a = 0.60 * pk * (0.65 + 0.35 * p.tone);
    blobs.push(<div key={"b" + i} style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", background: `radial-gradient(circle, rgba(242,208,140,${a}) 0%, rgba(230,188,116,${a * 0.62}) 44%, rgba(232,194,126,0) 72%)` }} />);
  });
  for (let e0 = Math.ceil(TRAIL[0]); e0 <= Math.min(298, Math.floor(f)); e0++) {
    const g = GLINT[e0]; if (!g) continue;
    const age = f - e0; if (age >= 10) continue;
    const n = Math.round(1 + 6 * g[2]);
    for (let j = 0; j < n; j++) {
      const sd = e0 * 31 + j;
      const x = toX(g[0] - 18 - rnd(sd, 1) * 70 + (rnd(sd, 2) - 0.5) * 40) - age * 2.6, y = toY(g[1] + (rnd(sd, 3) - 0.5) * 190) - age * 1.1;
      const d = lerp(26, 92, eo(age / 10)), a = 0.30 * Math.pow(g[2], 0.55) * Math.sin(Math.PI * (age + 0.5) / 10);
      blobs.push(<div key={`t${e0}_${j}`} style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", background: `radial-gradient(circle, rgba(240,208,142,${a}) 0%, rgba(232,194,126,${a * 0.55}) 46%, rgba(232,194,126,0) 74%)` }} />);
    }
  }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="smoke" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.018" numOctaves={3} seed={11} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={64} xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: "url(#smoke)" }}>{blobs}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const BrandRow: React.FC<{ f: number }> = ({ f }) => {
  const at = 281.4, k = ss((f - at) / 4);
  if (f < at) return null;
  return (
    <>
    <div style={{ position: "absolute", left: 640 - 430, top: ROW_TOP + ROW_H / 2 - 105, width: 860, height: 210, opacity: k, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(247,242,234,0.45) 0%, rgba(247,242,234,0.40) 38%, rgba(247,242,234,0.18) 68%, rgba(247,242,234,0) 100%)", pointerEvents: "none" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: ROW_TOP, height: ROW_H, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: k, transform: `translateY(${(1 - k) * 6}px)` }}>
      <Img src={staticFile("calendar/logos/aitechapp.png")} style={{ height: LOGO_VIS / 0.75, width: LOGO_VIS / 0.75, margin: `0 ${-(LOGO_VIS / 0.75 - LOGO_VIS) / 2}px`, objectFit: "contain", display: "block" }} />
      <div style={{ fontFamily: F.heroWide, fontSize: 51, lineHeight: 1, color: INK, letterSpacing: 1, transform: "translateY(-2px)" }}>AiTechApp</div>
      <div style={{ fontFamily: F.te, fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: "#8A4B14", transform: "translateY(12px)" }}>ఏఐటెక్ యాప్</div>
    </div>
    </>
  );
};

const Lockup: React.FC<{ f: number }> = ({ f }) => {
  if (f < TL.lock) return null;
  const u = eo((f - TL.lock) / 9);
  const settle = 1.06 - 0.06 * u;                                                    // punch settle 1.06 -> 1.00
  const push = 0.03 * eo((f - (TL.lock + 3)) / (TL.total - 1 - (TL.lock + 3)));      // slow 1.00 -> 1.03 push, velocity -> 0 at 10.00 s (clean out-point)
  const feather = ss((f - TL.lock + 5) / 5);
  return (
    <AbsoluteFill>
      {/* wide, soft warm-ivory feather behind the text band: the crown's ghost sheets never run through the letters */}
      <div style={{ position: "absolute", left: 640 - 640, top: LOCK_TOP + 310 - 235, width: 1280, height: 470, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(247,242,234,0.93) 0%, rgba(247,242,234,0.88) 42%, rgba(247,242,234,0.5) 70%, rgba(247,242,234,0) 100%)", opacity: feather }} />
      <Dust f={f} sc={settle * (1 + push)} />
      <div style={{ position: "absolute", left: 640 - LOCK_IMG.show / 2, top: LOCK_TOP, transformOrigin: "50% 50%", transform: `scale(${settle * (1 + push)})` }}>
        <LockupArt f={f} />
      </div>
      <BrandRow f={f} />
      <CursiveSig f={f} start={SIG_FR[0]} end={SIG_FR[1]} cx={SIG_CX} cy={SIG_CY} length={SIG_LEN} angle={SIG_ANGLE} uid="teaser" />
    </AbsoluteFill>
  );
};

/** Shot 4 leaves to the left while the phone slides in from the right. */
const ExitWrap: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const x = ss((f - TL.phoneIn[0]) / 12);
  return <AbsoluteFill style={{ transform: `translateX(${-x * 520}px)`, opacity: 1 - ss((f - TL.phoneIn[0]) / 7) }}>{children}</AbsoluteFill>;   // v5: the sheet (drawn above the phone) is gone a few frames before the phone arrives
};

// ------------------------------------------------------------------ the 10 s hook
export const CalHook: React.FC = () => {
  const f = useCurrentFrame();
  if (SIG_TEST) return <AbsoluteFill style={{ background: "#FFFFFF" }}><CursiveSig f={f} start={SIG_FR[0]} end={SIG_FR[1]} cx={SIG_CX} cy={SIG_CY} length={SIG_LEN} angle={SIG_ANGLE} uid="teaser" /></AbsoluteFill>;
  if (ROW_TEST) return <AbsoluteFill style={{ background: "#FFFFFF" }}><BrandRow f={299} /></AbsoluteFill>;
  const [w0, w1] = TL.whip;
  const p = cl((f - w0) / (w1 - w0));
  const e = eio(p);
  const blur = 46 * Math.pow(Math.sin(Math.PI * p), 1.2);
  const showHero = f <= w1 + 1;
  const showCanvas = f >= w0 - 1;
  const bandX = lerp(W + 340, -560, e);
  const flash = f >= TL.lock && f < TL.lock + 4 ? 0.06 * (1 - (f - TL.lock) / 4) : 0;   // v4: soft 6 % bloom (v3: 16 %), no abrupt flash
  return (
    <AbsoluteFill style={{ background: "#0C0704" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="hb" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter>
      </svg>
      {showHero && (
        <AbsoluteFill style={{ transform: `translateX(${-e * W}px)`, filter: p > 0 && p < 1 ? "url(#hb)" : undefined }}>
          <HeroLayer frame={f} />
        </AbsoluteFill>
      )}
      {showCanvas && (
        <AbsoluteFill style={{ transform: `translateX(${(1 - e) * W}px)`, filter: p > 0 && p < 1 ? "url(#hb)" : undefined }}>
          <Satin frame={f} dim={0.05 * ss((f - TL.silence[0]) / 3) * (f < TL.lock ? 1 : 0)} />
          {f >= TL.phoneIn[0] - 2 && f < TL.cascadeLaunch[0] + 1 && <PhoneProof f={f} />}
          {f >= TL.pullBack[1] && <Cascade f={f} />}
          <Lockup f={f} />
        </AbsoluteFill>
      )}
      {f >= w0 && f <= w1 + 6 && (
        <div style={{ position: "absolute", left: bandX - 220, top: -60, width: 440, height: H + 120, transform: "skewX(-16deg)", background: "linear-gradient(90deg, rgba(255,232,190,0), rgba(255,236,200,0.78) 45%, rgba(255,246,226,0.6) 58%, rgba(255,232,190,0))", filter: "blur(10px)", opacity: 1 - ss((f - w1) / 6) }} />
      )}
      <DustMotes f={f} />
      {/* warm espresso vignette, 8.5 % at the corners, on every shot 1-6 (one fixed layer: no light / dark step at any cut) */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(42,22,8,0) 50%, rgba(42,22,8,0.085) 100%)" }} />
      {f >= w0 - 1 && f < TL.phoneIn[0] + 14 && (
        <AbsoluteFill style={{ transform: `translateX(${(1 - e) * W}px)`, filter: p > 0 && p < 1 ? "url(#hb)" : undefined }}>
          <ExitWrap f={f}><Assembly f={f} verify={VERIFY} /></ExitWrap>
        </AbsoluteFill>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,250,240,${flash})` }} />}
    </AbsoluteFill>
  );
};
