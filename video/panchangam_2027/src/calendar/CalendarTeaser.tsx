// AiTechApp 2027 "Traditional B&W Panchangam" calendar teaser: Gate 2 stills and Gate 3 sample (1280 x 720, 30 fps).
// The sheets are the owner's own exported PNGs (4500 x 6000), down-scaled to textures (public/calendar, git-ignored). Everything here is a pure function of
// the frame: the wind model (windWave.ts) is closed-form, the wall texture uses a seeded generator, no clocks and no Math.random.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import "../engine/fonts";
import { F } from "../engine/tokens";
import { OrderChat, ThermalReceipt } from "../../engine/autodynamic/ShopCards";
import { AutoBoardEngine } from "../../engine/autodynamic/AutoBoardEngine";
import { clamp, pop, smooth, stagger } from "../../engine/autodynamic/Anima";
import type { CompiledBoard } from "../../engine/autodynamic/types";
import { SHEET, WAVE, sheetPositions, type SheetId } from "./windWave";
import boardsJson from "./boards.json";

const BOARDS = boardsJson as unknown as { hook: CompiledBoard; labels: CompiledBoard };
export const W = 1280, H = 720, FPS = 30;
export const HOOK_END = 48;          // hook content (pen strokes end at frame 47)
export const WIPE = [48, 60] as const;
export const HERO_START = 50;        // comp frame where the wind clock starts (t = 0)
export const HERO_MOUNT = 46;
export const TOTAL = 240;
const INK = "#111114", PAPER = "#F5F5F7";

// ---------- shared pieces ----------
const DotGrid: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER, backgroundImage: "radial-gradient(circle, #C9C9D0 2.2px, transparent 2.8px)", backgroundSize: "56px 56px", backgroundPosition: "28px 28px" }} />
);

/** Bare one-line kinetic caption: words pop in 2 frames apart, key word bold + larger. No card, no pill. */
const Caption: React.FC<{ text: string; from: number; to: number; frame: number; light?: boolean; y?: number; key2?: number; w?: number }> = ({ text, from, to, frame, light, y = 612, key2 = -1, w = W }) => {
  if (frame < from - 1 || frame > to + 2) return null;
  const words = text.split(" ");
  const out = 1 - smooth((frame - (to - 5)) / 6);
  return (
    <div style={{ position: "absolute", left: 0, width: w, top: y, textAlign: "center", opacity: out, fontFamily: F.body, whiteSpace: "nowrap" }}>
      {words.map((w, i) => {
        const p = pop(stagger(frame, from, i, 2.2, 7));
        const key = i === (key2 >= 0 ? key2 : words.length - 1);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 9px", opacity: clamp(p * 2), transform: `translateY(${(1 - p) * 18}px) scale(${0.86 + 0.14 * p + (key ? 0.04 : 0)})`, fontSize: key ? 56 : 44, fontWeight: key ? 800 : 600, color: light ? PAPER : INK, textShadow: light ? "0 2px 14px rgba(17,17,20,0.75)" : "none" }}>{w}</span>
        );
      })}
    </div>
  );
};

// ---------- hook ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <DotGrid />
      <OrderChat frame={frame} start={1} end={HOOK_END + 20} fps={FPS} x={70} y={150} />
      <ThermalReceipt frame={frame} start={3} end={HOOK_END + 20} fps={FPS} x={760} y={112} />
      <AutoBoardEngine board={BOARDS.hook} surface="b" rect={[0, 0, W, H]} overlay />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 210, background: "linear-gradient(to top, rgba(245,245,247,0.18), rgba(245,245,247,0))" }} />
      <Caption text="Bayata shop: Rs 2,000, 7 rojulu!" from={5} to={46} frame={frame} y={602} key2={3} />
    </AbsoluteFill>
  );
};

// ---------- hero (Three.js) ----------
export function useTex(url: string): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender(`texture ${url}`));
  useEffect(() => {
    new THREE.TextureLoader().load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
      setTex(t); continueRender(handle);
    }, undefined, (err) => { continueRender(handle); });
  }, [url, handle]);
  return tex;
}

/** Teak wall: seeded planks, grain lines and knots (deterministic). */
export function useWall(): THREE.Texture {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 1024;
    const g = c.getContext("2d")!;
    let s = 1234567; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const planks = 8, pw = 1024 / planks;
    for (let i = 0; i < planks; i++) {
      const l = 17 + rnd() * 6;
      g.fillStyle = `hsl(${24 + rnd() * 5}, ${48 + rnd() * 10}%, ${l}%)`; g.fillRect(i * pw, 0, pw, 1024);
      for (let k = 0; k < 90; k++) {
        const x = i * pw + rnd() * pw, w = 0.6 + rnd() * 1.6;
        g.strokeStyle = `hsla(${22 + rnd() * 8}, 55%, ${l + (rnd() - 0.5) * 9}%, ${0.14 + rnd() * 0.26})`; g.lineWidth = w;
        g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.011 + k) * 3 + (rnd() - 0.5) * 1.2, y); g.stroke();
      }
      g.fillStyle = "rgba(10,5,2,0.55)"; g.fillRect(i * pw, 0, 2.5, 1024);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 1.5); t.anisotropy = 8;
    return t;
  }, []);
}

const COLS = 48, ROWS = 96;
const Sheet: React.FC<{ id: SheetId; tex: THREE.Texture; t: number }> = ({ id, tex, t }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(SHEET.W, SHEET.L, COLS, ROWS), []);
  sheetPositions(id, t, COLS, ROWS, geo.attributes.position.array as Float32Array);
  geo.attributes.position.needsUpdate = true;
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.95} metalness={0} color="#FFFFFF" />
    </mesh>
  );
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Rig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  const e = smooth(clamp(t / 6.2));
  camera.position.set(lerp(-1.2, 0.5, e), lerp(-0.9, -0.5, e), lerp(13.0, 11.2, e));
  camera.lookAt(lerp(0.05, 0.2, e), lerp(-0.15, -0.3, e), 0);
  return null;
};

type Tex3 = { jan: THREE.Texture; feb: THREE.Texture; mar: THREE.Texture; wall: THREE.Texture };
const Hero3D: React.FC<{ t: number; tex: Tex3 }> = ({ t, tex }) => {
  const { jan, feb, mar, wall } = tex;
  const cord = useMemo(() => {
    const mk = (x0: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x0, 2.1, 0.05), new THREE.Vector3(x0 * 0.62, 3.9, 0.0), new THREE.Vector3(x0 * 0.1, 5.6, -0.2), new THREE.Vector3(0, 6.2, -0.3)]), 24, 0.022, 8);
    return [mk(-1.72), mk(1.72)];
  }, []);
  const flick = 1 + 0.07 * Math.sin(t * 13.1) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.03 * Math.sin(t * 41 + 0.4);
  return (
    <>
      <Rig t={t} />
      <hemisphereLight args={["#FFF1E0", "#2A1608", 0.62]} />
      <directionalLight position={[-3.2, 4.6, 9]} intensity={2.3} color="#FFF4E8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={1} shadow-camera-far={30} shadow-bias={-0.0004} shadow-radius={5} />
      <pointLight position={[4.3, -1.9, 2.4]} intensity={26 * flick} color="#FFAE45" distance={14} decay={2} />
      <pointLight position={[-4.6, 3.2, 3.0]} intensity={9} color="#FFE9D0" distance={16} decay={2} />
      <mesh position={[0, 0, -0.5]} receiveShadow><planeGeometry args={[34, 20]} /><meshStandardMaterial map={wall} roughness={0.8} color="#E9C9A0" /></mesh>
      {/* dowel + cotton cord */}
      <mesh position={[0, 2.07, 0.05]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.075, 0.075, 3.7, 28]} /><meshStandardMaterial color="#4A2B14" roughness={0.5} metalness={0.05} /></mesh>
      {[-1.85, 1.85].map((x) => (<mesh key={x} position={[x, 2.07, 0.05]} castShadow><sphereGeometry args={[0.1, 18, 14]} /><meshStandardMaterial color="#B98A3C" roughness={0.32} metalness={0.85} /></mesh>))}
      {cord.map((g, i) => (<mesh key={i} geometry={g} castShadow><meshStandardMaterial color="#EADFC9" roughness={0.9} /></mesh>))}
      <Sheet id="back" tex={mar} t={t} />
      <Sheet id="mid" tex={feb} t={t} />
      <Sheet id="front" tex={jan} t={t} />
    </>
  );
};

const HeroLayer: React.FC<{ frame: number }> = ({ frame }) => {
  const t = Math.max(0, (frame - HERO_START) / FPS);
  const jan = useTex(staticFile("calendar/sheets/m01_2304.jpg"));
  const feb = useTex(staticFile("calendar/sheets/m02_2304.jpg"));
  const mar = useTex(staticFile("calendar/sheets/m03_2304.jpg"));
  const wall = useWall();
  const ready = jan && feb && mar;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={W} height={H} shadows camera={{ fov: 27, position: [0, -0.5, 12], near: 0.1, far: 80 }} gl={{ antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true }}>
        <color attach="background" args={["#1A0F07"]} />
        {ready ? <Hero3D t={t} tex={{ jan, feb, mar, wall }} /> : null}
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(10,5,2,0.55) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 210, background: "linear-gradient(to top, rgba(245,245,247,0.18), rgba(245,245,247,0))" }} />
      <Caption text="Chinna gaali vachindi..." from={HERO_START + 12} to={HERO_START + 74} frame={frame} light key2={1} />
      <Caption text="Kindha Feb sheet kanipistondi!" from={HERO_START + 80} to={TOTAL + 4} frame={frame} light key2={1} />
    </AbsoluteFill>
  );
};

// ---------- 8 s sample ----------
export const CalSample: React.FC = () => {
  const frame = useCurrentFrame();
  const k = smooth((frame - WIPE[0]) / (WIPE[1] - WIPE[0]));
  const x = k * (W + 190) - 190;
  return (
    <AbsoluteFill style={{ background: "#0C0704" }}>
      <Sequence from={HERO_MOUNT}><HeroLayerLocal /></Sequence>
      {frame < WIPE[1] + 1 && (
        <AbsoluteFill style={{ clipPath: `polygon(${x + 95}px 0px, ${W}px 0px, ${W}px ${H}px, ${x + 95}px ${H}px)` }}>
          <Hook />
        </AbsoluteFill>
      )}
      {frame >= WIPE[0] && frame <= WIPE[1] && (
        <div style={{ position: "absolute", left: x, top: 0, width: 190, height: H, background: "linear-gradient(90deg, #FF7900, #FFC247)", boxShadow: "0 0 60px rgba(255,121,0,0.55)" }} />
      )}
    </AbsoluteFill>
  );
};
const HeroLayerLocal: React.FC = () => {
  const local = useCurrentFrame();
  return <HeroLayer frame={local + HERO_MOUNT} />;
};

// ---------- exploded .plp + PixelLab frame + lockup ----------
type Plane = { id: string; rect: [number, number, number, number]; tint: string };
// Crops of the owner's exported Jan sheet (fractions x0, y0, x1, y1 of the 4500 x 6000 page); the roles (logo, editable title, 92 locked boxes) come from data.plab.
const PLANES: Plane[] = [
  { id: "footer", rect: [0.04, 0.895, 0.96, 0.975], tint: "#8A8A93" },
  { id: "grid", rect: [0.04, 0.25, 0.96, 0.893], tint: "#16A34A" },
  { id: "banner", rect: [0.04, 0.17, 0.96, 0.246], tint: "#5E8BC9" },
  { id: "name", rect: [0.33, 0.07, 0.67, 0.135], tint: "#FF7900" },
  { id: "logo", rect: [0.048, 0.076, 0.124, 0.136], tint: "#E5484D" },
];
const PAGE_W = 250, PAGE_H = 333;
const sub = (prefix: string, pressure: number): CompiledBoard => ({ ...BOARDS.labels, strokes: BOARDS.labels.strokes.filter((s) => s.id.startsWith(prefix)).map((s) => ({ ...s, pressure })) });
const LABELS = [
  { id: "l_logo", text: "మీ లోగో", note: "picture layer · unlocked", tint: "#E5484D", w: 250 },
  { id: "l_name", text: "మీ పేరు", note: "title text · editable", tint: "#FF7900", w: 250 },
  { id: "l_lock", text: "తేదీలు లాక్", note: "92 date boxes · locked", tint: "#16A34A", w: 330 },
];

const Lock: React.FC<{ color: string }> = ({ color }) => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z" /></svg>
);

export const CalExplode: React.FC = () => {
  const frame = useCurrentFrame();
  const e = smooth((frame - 6) / 40);
  const S = 596 / 2400;      // PixelLab 1080 x 2400 -> 596 px high
  const px = 58, py = 30;
  const sheetW = 1006 * S, sheetH = 1342 * S;   // the canvas of the real app is 1080 x 1342 between toolbar and tray
  const gap = 82, order = PLANES.map((p) => p.id);
  return (
    <AbsoluteFill>
      <DotGrid />
      {/* the authentic PixelLab frame (clean 1080 x 2400 screenshots) with the owner's Jan sheet in its canvas */}
      <div style={{ position: "absolute", left: px - 7, top: py - 7, width: 1080 * S + 14, height: 2400 * S + 14, borderRadius: 34, background: "#0B0B0D", boxShadow: "0 30px 60px -18px rgba(17,17,20,0.5), 0 8px 18px rgba(17,17,20,0.2)" }} />
      <div style={{ position: "absolute", left: px, top: py, width: 1080 * S, height: 2400 * S, borderRadius: 28, overflow: "hidden", background: "#FFFFFF" }}>
        <Img src={staticFile("calendar/sheets/m01_1536.jpg")} style={{ position: "absolute", left: (1080 * S - sheetW) / 2, top: 386 * S, width: sheetW, height: sheetH }} />
        <Img src={staticFile("captures/pixellab/chrome.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080 * S, height: 2400 * S }} />
      </div>
      {/* exploded layers */}
      <div style={{ position: "absolute", left: 340, top: 60, width: 470, height: 560, perspective: 1500, perspectiveOrigin: "50% 40%" }}>
        <div style={{ position: "absolute", left: 470 / 2 - PAGE_W / 2, top: 560 / 2 - PAGE_H / 2 + 20, width: PAGE_W, height: PAGE_H, scale: "1.18", transformStyle: "preserve-3d", transform: `rotateX(${58 - 6 * e}deg) rotateZ(${-34}deg) translateZ(${-gap * 1.3 * e}px)` }}>
          <div style={{ position: "absolute", inset: 0, border: "2px dashed rgba(17,17,20,0.22)", borderRadius: 6 }} />
          {order.map((id, k) => {
            const p = PLANES.find((q) => q.id === id)!;
            const [x0, y0, x1, y1] = p.rect;
            const pin = pop(stagger(frame, 10, k, 3, 14));
            return (
              <div key={id} style={{ position: "absolute", left: x0 * PAGE_W, top: y0 * PAGE_H, width: (x1 - x0) * PAGE_W, height: (y1 - y0) * PAGE_H, transformStyle: "preserve-3d", transform: `translateZ(${k * gap * e}px)`, opacity: clamp(0.3 + 0.7 * pin) }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 3, border: `2.6px solid ${p.tint}`, boxShadow: `0 ${6 + 8 * e}px ${12 + 14 * e}px rgba(17,17,20,${0.1 + 0.16 * e})`, overflow: "hidden", background: "#FFFFFF" }}>
                  <Img src={staticFile("calendar/sheets/m01_1536.jpg")} style={{ position: "absolute", left: -x0 * PAGE_W, top: -y0 * PAGE_H, width: PAGE_W, height: PAGE_H }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* legend: the three real V10 slots, handwritten in Telugu (font-skeleton path, approximate order) */}
      {LABELS.map((L, i) => {
        const y = 78 + i * 128;
        const start = [10, 140, 270][i];
        const pin = pop(stagger(frame, 40 + i * 14, 0, 1, 16));
        return (
          <div key={L.id} style={{ position: "absolute", left: 832, top: y, width: 410, height: 112, opacity: clamp(pin * 1.4), transform: `translateX(${(1 - clamp(pin)) * 30}px)` }}>
            <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, borderRadius: 22, background: "#FFFFFF", border: `2.6px solid ${L.tint}`, boxShadow: "0 12px 26px -10px rgba(17,17,20,0.3)" }} />
            <div style={{ position: "absolute", left: 18, top: 16, width: 16, height: 16, borderRadius: 8, background: L.tint }} />
            <Sequence from={0}><AutoBoardEngine board={sub(L.id, 0.72)} surface="b" rect={[48 - 0, y * 0 + 12, L.w, 52]} overlay /></Sequence>
            <div style={{ position: "absolute", left: 48, top: 76, fontFamily: F.uiTech, fontWeight: 700, fontSize: 19, letterSpacing: 0.6, color: "#4A4A53" }}>{L.note}</div>
            {i === 2 ? <div style={{ position: "absolute", right: 16, top: 14 }}><Lock color={L.tint} /></div> : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 832, top: 468, width: 410, height: 98, borderRadius: 22, background: "#FFFFFF", border: "1.5px solid rgba(17,17,20,0.1)", boxShadow: "0 12px 26px -10px rgba(17,17,20,0.25)", display: "flex", alignItems: "center", gap: 14, padding: "0 18px", boxSizing: "border-box" }}>
        <Img src={staticFile("calendar/logos/aitechapp.png")} style={{ width: 62, height: 62, objectFit: "contain" }} />
        <div style={{ fontFamily: F.te, fontWeight: 800, fontSize: 36, color: INK, lineHeight: 1 }}>ఏఐటెక్‌యాప్</div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
          <Img src={staticFile("calendar/logos/pixellab_original.png")} style={{ width: 62 * (860 / 909), height: 62 }} />
          <Img src={staticFile("calendar/logos/za.png")} style={{ width: 52, height: 52, borderRadius: 10 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "linear-gradient(to top, rgba(245,245,247,0.18), rgba(245,245,247,0))" }} />
      <div style={{ position: "absolute", left: 350, width: 900, top: 0, height: 0 }}><Caption text="Nee logo, nee peru: anni layers neevi!" from={60} to={TOTAL_EXPLODE} frame={frame} y={648} key2={4} w={900} /></div>
    </AbsoluteFill>
  );
};
export const TOTAL_EXPLODE = 424;
