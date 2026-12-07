// Scenes and parts added for the 6 Dec 2026 revision of the PixelLab tutorial: coded channel intro, the closing, the ZArchiver ->
// PixelLab flow, the layer-by-layer calendar camera, the saved-photo showcase, the living grid point and the kicker.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { StudioCanvas, type LivePoint } from "../engine/Canvas";
import { C, F } from "../engine/tokens";
import { clamp01, easeInOutCubic, easeOutExpo, lerp, springHz } from "../engine/motion";
import { DashedArrow, LogoGlide, bezier, type P } from "../engine/Glide";
import { Chitti, chittiIconPoint } from "../engine/Chitti";
import { RefCaption } from "../engine/RefCaption";
import { camAt } from "./PlpApp";

const SHADOW = "0 2px 4px rgba(17,17,20,0.14), 0 20px 36px -10px rgba(17,17,20,0.26), 32px 52px 80px -20px rgba(17,17,20,0.16)";
export const EMBLEM = "brand/aitechapp_emblem_clean.png";
const ZA_LOGO = "assets/brands/ZArchiver_logo.png";
const GREEN_LOGO = "assets/brands/Green_Pixellab_logo_hires.png";
const ORIG_LOGO = "assets/brands/pixellab_original_logo.png";

/** The official AiTechApp circle, cropped from the clean emblem (no "TECH APPS" lettering anywhere). */
export const CleanEmblem: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", overflow: "hidden", background: "#fff", position: "relative" }}>
    <Img src={staticFile(EMBLEM)} style={{ position: "absolute", width: size * 1.3333, height: size * 1.3333, left: -size * 0.1667, top: -size * 0.1667 }} />
  </div>
);

// ---------------------------------------------------------------------------------------------------------------------
// living grid point: where it sits at scene time t
// ---------------------------------------------------------------------------------------------------------------------
const NODE: Record<string, [number, number]> = {
  welcome: [560, 520], audience: [560, 480], twelve: [960, 420], parts: [560, 520], art: [760, 470], panch: [880, 400], editions: [1560, 800],
  layers: [520, 620], pw1a: [960, 380], pw1b: [960, 380], pw2a: [960, 380], pw2b: [960, 380], crowns: [560, 540], pinspace: [560, 540], fourk: [960, 380], slots: [960, 450],
  download: [960, 380], app: [230, 520], likes: [960, 480], commercial: [960, 520], part2a: [960, 400], part2b: [560, 460], cta: [960, 430],
  hook: [960, 540], intro: [200, 880], outro: [1700, 900],
};
export const livePoint = (kinds: string[], idx: number, t: number): LivePoint => {
  const here = NODE[kinds[idx]] ?? [960, 540];
  const was = idx > 0 ? NODE[kinds[idx - 1]] ?? [960, 540] : here;
  const u = easeInOutCubic(clamp01(t / 1.1));
  const wave = 1 - 0.0 * u;
  const x = lerp(was[0], here[0], u) + 16 * Math.sin(t * 0.8 + idx) * wave;
  const y = lerp(was[1], here[1], u) + 12 * Math.cos(t * 0.65 + idx * 1.7) * wave;
  return { x, y, k: 1, hue: idx % 2 };
};

// ---------------------------------------------------------------------------------------------------------------------
// coded channel intro (4.6 s): the official AiTechApp circle glides in, the wordmark follows, a Subscribe pill is tapped
// ---------------------------------------------------------------------------------------------------------------------
export const IntroS: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const word = springHz(t - p.wordAt, 2.0, 0.55);
  const tag = clamp01((t - p.tagAt) / 0.3);
  const sub = springHz(t - p.subAt, 2.2, 0.5);
  const tapped = t >= p.subTap;
  const press = t >= p.subTap && t < p.subTap + 0.22 ? 1 - 0.1 * Math.sin(((t - p.subTap) / 0.22) * Math.PI) : 1;
  const wave = (i: number) => Math.sin(t * 1.4 + i) * 5;
  return (
    <AbsoluteFill style={{ background: C.canvas }}>
      <StudioCanvas t={t} focus={[{ x: 960, y: 470, r: 760, strength: 1 }]} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
      <LogoGlide t={t} at={p.emblemAt} w={330} h={330} depth={1.1} path={{ from: [-260, 780], c1: [100, 240], c2: [400, 160], to: [520, 400] }}>
        <CleanEmblem size={330} />
      </LogoGlide>
      <div style={{ position: "absolute", left: 735, top: 318 + (1 - word) * 40 + wave(1), opacity: clamp01((t - p.wordAt) / 0.15), filter: `blur(${(1 - clamp01((t - p.wordAt) / 0.2)) * 8}px)` }}>
        <div style={{ fontFamily: F.heroWide, fontSize: 150, color: C.ink, letterSpacing: -4, lineHeight: 1 }}>AiTechApp</div>
        <div style={{ height: 10, width: 820 * clamp01((t - p.wordAt - 0.2) / 0.5), borderRadius: 5, background: `linear-gradient(90deg, ${C.accent}, ${C.accentGold})`, marginTop: 6 }} />
      </div>
      <div style={{ position: "absolute", left: 743, top: 520 + wave(2), opacity: tag, transform: `translateY(${(1 - tag) * 14}px)`, fontFamily: F.body, fontWeight: 600, fontSize: 44, color: "#3A3A3F", letterSpacing: -0.5 }}>
        Telugu fonts · Mobile design · AI apps
      </div>
      {t >= p.subAt ? (
        <div style={{ position: "absolute", left: 743, top: 640, height: 96, width: 430, borderRadius: 48, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: clamp01((t - p.subAt) / 0.15),
          transform: `translateY(${(1 - sub) * 40}px) scale(${lerp(0.85, 1, sub) * press})`, background: tapped ? "#E5E5EA" : C.ink, color: tapped ? C.ink : "#fff", boxShadow: SHADOW }}>
          <svg width={42} height={42} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3A6 6 0 0 0 6 9V14L4 17H20L18 14V9A6 6 0 0 0 12 3Z M10 20A2 2 0 0 0 14 20" /></svg>
          <span style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 40, letterSpacing: 2 }}>{tapped ? "SUBSCRIBED" : "SUBSCRIBE"}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// ZArchiver -> PixelLab flow (h1): the ZArchiver logo, the .zip badge, an arrow, then the two PixelLab logos
// ---------------------------------------------------------------------------------------------------------------------
export const ZipFlow: React.FC<{ t: number; p: any }> = ({ t, p }) => {
  const Y = 850;
  const label = (at: number, x: number, a: string, b: string, w = 260, exit = false) => {
    const e = clamp01((t - at) / 0.25);
    return (
      <div style={{ position: "absolute", left: x - w / 2, top: Y + 96, width: w, textAlign: "center", opacity: e * (exit ? 1 - clamp01((t - p.exitAt) / 0.25) : 1), transform: `translateY(${(1 - e) * 12}px)` }}>
        <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 30, color: C.ink, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{a}</div>
        <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 24, color: "#6B6B70", whiteSpace: "nowrap" }}>{b}</div>
      </div>
    );
  };
  const zipPop = springHz(t - p.zipAt, 2.3, 0.46);
  return (
    <>
      <LogoGlide t={t} at={p.logoAt} w={140} src={ZA_LOGO} seed={7} depth={0.8} round={0.22} ground path={{ from: [2100, 1100], c1: [1900, 860], c2: [1500, 940], to: [1080, Y] }} />
      {label(p.logoAt + 0.4, 1080, "ZArchiver", "Unzip .zip File")}
      {t >= p.zipAt ? (
        <div style={{ position: "absolute", left: 1210, top: Y - 36, opacity: clamp01((t - p.zipAt) / 0.12), transform: `scale(${lerp(0.5, 1, zipPop)})`, transformOrigin: "50% 50%" }}>
          <div style={{ height: 72, padding: "0 30px", display: "flex", alignItems: "center", borderRadius: 18, background: C.ink, color: "#fff", fontFamily: F.mono, fontWeight: 700, fontSize: 38, boxShadow: SHADOW }}>.zip</div>
        </div>
      ) : null}
      <DashedArrow t={t} at={p.arrowAt} dur={0.7} a={[1330, Y]} c1={[1400, Y - 80]} c2={[1480, Y - 80]} b={[1550, Y]} />
      <LogoGlide t={t} at={p.plpAt} w={118} src={GREEN_LOGO} seed={8} depth={0.7} ground path={{ from: [1760, 1140], c1: [1700, 900], c2: [1640, 860], to: [1625, Y] }} exitAt={p.exitAt} exit={{ c1: [1700, 600], c2: [1850, 300], to: [2100, 120] }} />
      <LogoGlide t={t} at={p.plpAt + 0.25} w={110} h={116} src={ORIG_LOGO} seed={9} depth={0.7} ground path={{ from: [2100, 1100], c1: [1950, 900], c2: [1860, 860], to: [1750, Y] }} exitAt={p.exitAt} exit={{ c1: [1850, 600], c2: [1950, 300], to: [2150, 160] }} />
      {label(p.plpAt + 0.5, 1688, "PixelLab", "Edit .plp File", 300, true)}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// calendar camera: the real calendar photo with dynamic zoom-in / highlight / zoom-out per layer
// ---------------------------------------------------------------------------------------------------------------------
export type CalRegion = { t0: number; t1: number; cx: number; cy: number; w: number; h: number; label: string; sub?: string; chain?: boolean };
export const CalZoom: React.FC<{ t: number; x: number; y: number; w: number; image: string; regions: CalRegion[]; accent?: string; appearAt?: number }> = ({ t, x, y, w, image, regions, accent = C.accent, appearAt = 0 }) => {
  // the label pill sits on the card's top-left; when the card is near the right edge the pill (up to ~560 px) would leave the canvas: it is measured and shifted left (gate OUTSIDE)
  const pillRef = React.useRef<HTMLDivElement>(null);
  const [pillW, setPillW] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = pillRef.current;
    const wv = el ? el.offsetWidth : 0;
    if (wv !== pillW) setPillW(wv);
    // the web font may arrive after the first measure (a still rendered in a fresh page measured the fallback width: the pill's end left the canvas): measure again whenever the pill's size changes
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => setPillW(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  });
  const pillShift = pillW ? Math.min(0, 1860 - (x + pillW)) : 0;
  const h = Math.round((w * 4) / 3);
  const ph = Math.round(h * 0.92);
  const keys: Array<{ t: number; cx: number; cy: number; s: number }> = [{ t: 0, cx: 0.5, cy: 0.5, s: 1 }];
  regions.forEach((r, ri) => {
    const s = Math.min(3.6, 0.94 / r.w);
    if (!r.chain) keys.push({ t: r.t0 - 0.05, cx: keys[keys.length - 1].cx, cy: keys[keys.length - 1].cy, s: keys[keys.length - 1].s });
    keys.push({ t: r.t0 + (r.chain ? 0.55 : 0.7), cx: r.cx, cy: r.cy, s });          // a chained region pans on from the one before (no zoom-out between)
    keys.push({ t: Math.max(r.t0 + 0.8, r.t1 - 0.45), cx: r.cx, cy: r.cy, s });
    if (!regions[ri + 1]?.chain) keys.push({ t: r.t1 + 0.05, cx: 0.5, cy: 0.5, s: 1.0 });
  });
  keys.sort((a, b) => a.t - b.t);
  const cam0 = camAt(keys, t);
  const act0 = regions.find((r) => t >= r.t0 && t < r.t1);
  const creep = act0 ? 1 + 0.05 * clamp01((t - act0.t0) / Math.max(0.5, act0.t1 - act0.t0)) : 1;   // a slow push-in while a layer is held: never a dead stop
  const cam = { ...cam0, s: cam0.s * creep };
  // keep the picture inside the panel
  const vx = 1 / cam.s;
  const vy = ph / (h * cam.s);
  const cx = Math.min(1 - vx / 2, Math.max(vx / 2, cam.cx));
  const cy = Math.min(1 - vy / 2, Math.max(vy / 2, cam.cy));
  const tx = w / 2 - cx * w * cam.s;
  const ty = ph / 2 - cy * h * cam.s;
  const active = regions.find((r) => t >= r.t0 && t < r.t1);
  const enter = springHz(t - appearAt, 1.5, 0.74);
  const lab = active ? clamp01((t - active.t0) / 0.25) * clamp01((active.t1 - t) / 0.2) : 0;
  const float = Math.sin(t * 0.8) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - enter) * 100 + float, width: w, height: ph, opacity: clamp01((t - appearAt) / 0.2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", boxShadow: SHADOW, background: "#fff" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `translate(${tx}px, ${ty}px) scale(${cam.s})`, transformOrigin: "0 0" }}>
          <Img src={staticFile(image)} style={{ position: "absolute", inset: 0, width: w, height: h }} />
          {regions.map((r, i) => {
            const on = clamp01((t - r.t0 - 0.35) / 0.2) * clamp01((r.t1 - t) / 0.2);
            if (on <= 0) return null;
            const pulse = 0.5 + 0.5 * Math.sin((t - r.t0) * 7);
            return (
              <div key={i} style={{ position: "absolute", left: (r.cx - r.w / 2) * w, top: (r.cy - r.h / 2) * h, width: r.w * w, height: r.h * h, borderRadius: 10 / cam.s, border: `${4 / cam.s}px solid ${accent}`,
                boxShadow: `0 0 ${18 / cam.s}px rgba(255,121,0,${0.4 + 0.3 * pulse})`, opacity: on, background: "rgba(255,194,71,0.10)" }} />
            );
          })}
        </div>
      </div>
      {active ? (
        <div ref={pillRef} style={{ position: "absolute", left: pillShift, top: -92, opacity: lab, transform: `translateY(${(1 - lab) * 14}px)`, display: "flex", alignItems: "center", gap: 16, height: 76, padding: "0 32px 0 24px", borderRadius: 999, background: C.ink, boxShadow: SHADOW, whiteSpace: "nowrap" }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: accent }} />
          <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 38, color: "#fff", letterSpacing: -0.5 }}>{active.label}</span>
          {active.sub ? <span style={{ fontFamily: F.body, fontWeight: 400, fontSize: 28, color: "#C9C9CE" }}>{active.sub}</span> : null}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// the saved photo coming out of the phone (h5): the real high-resolution calendar, "Saved to Gallery", the 4K badge
// ---------------------------------------------------------------------------------------------------------------------
export const SavedPhoto: React.FC<{ t: number; at: number; image: string; x: number; y: number; w: number }> = ({ t, at, image, x, y, w }) => {
  const dt = t - at;
  if (dt < 0) return null;
  const h = Math.round((w * 4) / 3);
  const fly = springHz(dt, 1.35, 0.68);
  const px = lerp(x + 70, x, fly);    // flies in from the right, but its label never leaves the frame (dense gate, 6 Dec 2026): from the left it crossed the chips of the column
  const rot = lerp(-9, 0, fly) + Math.sin(t * 0.7) * 1.2;
  const floatY = Math.sin(t * 0.9) * 9;
  const badge = springHz(dt - 0.5, 2.2, 0.45);
  return (
    <>
      <div style={{ position: "absolute", left: px, top: y + floatY, width: w, height: h, opacity: clamp01(dt / 0.15), transform: `rotate(${rot}deg) scale(${lerp(0.5, 1, fly)})`, transformOrigin: "30% 50%", borderRadius: 14, overflow: "hidden", boxShadow: SHADOW, background: "#fff" }}>
        <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "linear-gradient(0deg, rgba(17,17,20,0.7), rgba(17,17,20,0))" }} />
        <div style={{ position: "absolute", left: 18, bottom: 14, fontFamily: F.uiTech, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: "#fff" }}>GALLERY · ULTRA PNG</div>
      </div>
      {dt > 0.5 ? (
        <div style={{ position: "absolute", left: px + w - 130, top: y - 40 + floatY, transform: `scale(${lerp(0.4, 1, badge)})`, opacity: clamp01((dt - 0.5) / 0.1) }}>
          <Img src={staticFile("assets/brands/4k_badge.png")} style={{ width: 170, height: 170, objectFit: "contain", filter: "drop-shadow(14px 22px 24px rgba(17,17,20,0.3))" }} />
        </div>
      ) : null}
    </>
  );
};

export { bezier };
