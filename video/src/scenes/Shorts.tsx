// SHORTS v2 (owner's brief of 11 Dec 2026) built from the PERMANENT Shorts theme (CLAUDE.md Rule Q):
//   assets/reference-themes/shorts-permanent-theme/THEME-SPEC-AND-AUDIT.md + theme-tokens.json. Verify every render with
//   `python -I video/scripts/shorts-theme-check.py <mp4>`. No Jai Hind sting in Shorts / Reels: the last 5.6 s are the CTA end card (6e).
//   short1  "Stop using plain photos: PixelLab PLP + 4K PNG free"            -> Part 1 (YouTube O4ixLYN2Bsk)
//   short2  "One PLP: Shop, Temple, Church, Masjid calendars in PixelLab"    -> Part 2 (YouTube M0jnoB1Ovh4)
// Picture system: off-white #F6F6F6 canvas, per-scene radially faded plus grid (96 px, #DADADA), three-layer down-right shadows,
// springs slideIn {1,175,9} / popBadge {1,220,16} / linePush {1,320,30}, word-ink reveal #505050 -> #111114 (tau 0.23 s, rise 10 px),
// one #111114 pill per scene, own four-point sparkle bullets, white badges with a top-left rim.
// Rule O: the phone shows ONLY the owner's real PixelLab screen recordings (src/data/shortsClips.json from scripts/shorts-clips.py);
// the sheets are the real calendar sheets; church / masjid are the dedicated Part 2 templates (ThemedSheet), never Hindu deity art.
// Captions = Tanglish words of the voice (props/shorts-part1-part2-script.json, DRAFT for the owner), timed by forced alignment.
// Layout (px): PixelLab mark y 64-140 | headline y 160-380 | stage y 390-1300 | captions y 1345-1590 | footer baseline 1640 | bottom 250 clear.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import "../engine/fonts";
import { F } from "../engine/tokens";
import { ThemedSheet } from "./p2/ThemeSheets";
import TL from "../data/shortsTimeline.json";
import CLIPS from "../data/shortsClips.json";

export type ShortId = "short1" | "short2";
type Word = { i: number; tl: string; s: number; e: number };
type Scenes = Record<string, number>;
type Timeline = { fps: number; total: number; frames: number; v0: number; ctaAt: number; scenes: Scenes; lastWordEnd: number; words: Word[] };
type Clip = { file: string; at: number; dur: number };
const T = TL as unknown as Record<ShortId, Timeline>;
const CL = CLIPS as unknown as Record<ShortId, Clip[]>;
export const SHORT_FPS = 60;
export const shortFrames = (sid: ShortId) => T[sid].frames;

// ------------------------------------------------------------------------------------------------ theme tokens (theme-tokens.json)
const W = 1080;
const BG = "#F6F6F6";
const INK = "#111114";
const GREY = "#505050";
const GRID = "#DADADA";
const TURMERIC = "#E5A500";
const ORANGE = "#FF7900";
const GOLD = "#FFC247";
const GREEN = "#16A34A";
const RED = "#B60B15";
const SH3 = "3px 4px 6px rgba(0,0,0,.28), 14px 22px 40px rgba(0,0,0,.22), 24px 44px 110px rgba(0,0,0,.10)";
const SH3_SOFT = "2px 3px 5px rgba(0,0,0,.22), 10px 16px 30px rgba(0,0,0,.18), 18px 34px 80px rgba(0,0,0,.08)";
const RIM = "inset 1.5px 1.5px 0 rgba(255,255,255,0.95)";
const SLIDE = { mass: 1, stiffness: 175, damping: 9 };
const POP = { mass: 1, stiffness: 220, damping: 16 };
const PUSH = { mass: 1, stiffness: 320, damping: 30 };
const CAP_Y = 1345;
const CAP_H = 245;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const prog = (t: number, at: number, dur: number) => clamp01((t - at) / Math.max(1e-6, dur));
const ease = (u: number) => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const sp = (t: number, at: number, config = SLIDE) => (t < at ? 0 : spring({ frame: Math.round((t - at) * SHORT_FPS), fps: SHORT_FPS, config }));
const mixHex = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((x, k) => Math.round(lerp(x, pb[k], clamp01(u)))).join(",")})`;
};

// ------------------------------------------------------------------------------------------------ assets
const SHEET: Record<string, string> = {
  "01": "assets/p2sheets/small/01_January.jpg", "02": "assets/p2sheets/small/02_February.jpg", "03": "assets/p2sheets/small/03_March.jpg",
  "04": "assets/p2sheets/small/04_April.jpg", "05": "assets/p2sheets/small/05_May.jpg", "06": "assets/p2sheets/small/06_June.jpg",
  "07": "assets/p2sheets/small/07_July.jpg", "08": "assets/p2sheets/small/08_August.jpg", "09": "assets/p2sheets/small/09_September.jpg",
  "10": "assets/p2sheets/small/10_October.jpg", "11": "assets/p2sheets/small/11_November.jpg", "12": "assets/p2sheets/small/12_December.jpg",
};
const MONTHS: Record<ShortId, string[]> = { short1: ["01", "02", "03", "04", "05", "06"], short2: ["07", "08", "09", "10", "11", "12"] };
const PIXELLAB = "assets/brands/pixellab_original_logo.png";
const EMBLEM = "brand/aitechapp_emblem_clean.png";

// which scenes show the plus grid (40-60 % of scenes, never all) and the pill word range of each scene
const GRID_ON: Record<ShortId, string[]> = { short1: ["hook", "sheet", "payoff", "cta"], short2: ["hook", "value", "cta"] };
const PILLS: Record<ShortId, Array<[number, number]>> = {
  short1: [[7, 7], [12, 13], [28, 28], [33, 35], [43, 44], [61, 62], [68, 69]],
  short2: [[0, 1], [20, 21], [25, 26], [43, 44], [59, 59], [65, 66]],
};

// ------------------------------------------------------------------------------------------------ canvas + plus grid
const PlusGrid: React.FC<{ t: number; vis: number; cx?: number; cy?: number }> = ({ t, vis, cx = 50, cy = 45 }) => {
  if (vis <= 0.001) return null;
  const dx = (t * 7) % 96;
  const dy = (t * 3) % 96;
  const mask = `radial-gradient(ellipse 62% 44% at ${cx}% ${cy}%, #000 0%, #000 30%, rgba(0,0,0,0.35) 70%, transparent 100%)`;
  return (
    <AbsoluteFill style={{ opacity: vis, maskImage: mask, WebkitMaskImage: mask }}>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="plus" width={96} height={96} patternUnits="userSpaceOnUse" patternTransform={`translate(${dx} ${dy})`}>
            <path d="M48 40.5 V55.5 M40.5 48 H55.5" stroke={GRID} strokeWidth={2} strokeLinecap="round" />
          </pattern>
        </defs>
        <rect width={W} height={1920} fill="url(#plus)" />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ small parts
const Sparkle: React.FC<{ size?: number; color?: string }> = ({ size = 36, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" style={{ flex: "none" }}>
    <path d="M18 0 C19.6 11 24 16.4 36 18 C24 19.6 19.6 25 18 36 C16.4 25 12 19.6 0 18 C12 16.4 16.4 11 18 0 Z" fill={color} />
  </svg>
);

type IconKind = "pixellab" | "4k" | "shop" | "download" | "temple" | "church" | "masjid" | "check";
const Icon: React.FC<{ kind: IconKind; size?: number }> = ({ kind, size = 52 }) => {
  const s = size;
  if (kind === "pixellab") return <Img src={staticFile(PIXELLAB)} style={{ width: s, height: s, borderRadius: s * 0.24, flex: "none" }} />;
  const box = (child: React.ReactNode, bg: string) => (
    <div style={{ width: s, height: s, borderRadius: s / 2, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{child}</div>
  );
  if (kind === "4k") return box(<span style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: s * 0.42, color: "#FFF", letterSpacing: -0.5 }}>4K</span>, INK);
  if (kind === "download")
    return box(<svg width={s * 0.56} height={s * 0.56} viewBox="0 0 30 30"><path d="M15 4 V19 M8 13 L15 20 L22 13" stroke="#FFF" strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M6 25 H24" stroke="#FFF" strokeWidth={3.6} strokeLinecap="round" /></svg>, GREEN);
  if (kind === "check")
    return box(<svg width={s * 0.56} height={s * 0.56} viewBox="0 0 30 30"><path d="M7 15.5 L13 21.5 L24 9" stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>, GREEN);
  if (kind === "shop")
    return box(<svg width={s * 0.6} height={s * 0.6} viewBox="0 0 32 32"><path d="M5 12 L7 5 H25 L27 12 Z" fill="#FFF" /><path d="M6 13 V27 H26 V13" stroke="#FFF" strokeWidth={3} fill="none" /><rect x={13} y={18} width={6} height={9} fill="#FFF" /></svg>, ORANGE);
  if (kind === "temple")
    return box(<svg width={s * 0.62} height={s * 0.62} viewBox="0 0 32 32"><path d="M16 3 L22 13 H10 Z" fill="#FFF" /><rect x={8} y={13} width={16} height={4} fill="#FFF" /><rect x={10} y={17} width={12} height={11} fill="#FFF" /><rect x={14} y={21} width={4} height={7} fill={RED} /></svg>, RED);
  if (kind === "church")
    return box(<svg width={s * 0.6} height={s * 0.6} viewBox="0 0 32 32"><path d="M14.5 2 H17.5 V6 H21 V9 H17.5 V13 H14.5 V9 H11 V6 H14.5 Z" fill="#FFF" /><path d="M8 18 L16 12 L24 18 V29 H8 Z" fill="#FFF" /><rect x={14} y={21} width={4} height={8} fill="#1E3A8A" /></svg>, "#1E3A8A");
  return box(<svg width={s * 0.62} height={s * 0.62} viewBox="0 0 32 32"><path d="M20.5 4 A9 9 0 1 0 27 18 A7 7 0 1 1 20.5 4 Z" fill="#FFF" /><path d="M6 29 V20 A6 6 0 0 1 18 20 V29 Z" fill="#FFF" /></svg>, "#047857");
};

const Badge: React.FC<{ icon: IconKind; label: string; h?: number; fs?: number }> = ({ icon, label, h = 84, fs = 32 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 16, height: h, padding: `0 ${h * 0.36}px 0 ${(h - h * 0.66) / 2}px`, borderRadius: h / 2, background: "#FFFFFF",
    boxShadow: `${RIM}, ${SH3}`, whiteSpace: "nowrap", boxSizing: "border-box" }}>
    <Icon kind={icon} size={h * 0.66} />
    <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: fs, color: INK, letterSpacing: 0.2 }}>{label}</span>
  </div>
);

/** element that slides in with the measured spring (from dx, dy) and pops scale */
const In: React.FC<{ t: number; at: number; dx?: number; dy?: number; rot?: number; scale?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  t, at, dx = 0, dy = 0, rot = 0, scale, style, children,
}) => {
  if (t < at) return null;
  const k = sp(t, at, scale ? POP : SLIDE);
  return (
    <div style={{ ...style, transform: `${style?.transform ?? ""} translate(${(1 - k) * dx}px, ${(1 - k) * dy}px) rotate(${(1 - k) * rot}deg) scale(${scale ? lerp(0.85, 1, k) : 1})`,
      opacity: clamp01((t - at) / 0.06) }}>
      {children}
    </div>
  );
};

/** real sheet as a floating card: three-layer shadow, rim */
const Sheet: React.FC<{ m: string; w: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ m, w, children, style }) => (
  <div style={{ position: "relative", width: w, height: (w * 4) / 3, borderRadius: Math.max(8, w * 0.025), overflow: "hidden", background: "#FFF", boxShadow: `${RIM}, ${SH3}`, ...style }}>
    <Img src={staticFile(SHEET[m])} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }} />
    {children}
  </div>
);

const Themed: React.FC<{ kind: "christian" | "muslim"; w: number }> = ({ kind, w }) => (
  <div style={{ position: "relative", width: w, height: (w * 4) / 3, borderRadius: Math.max(8, w * 0.025), overflow: "hidden", background: "#FFF", boxShadow: `${RIM}, ${SH3}` }}>
    <ThemedSheet kind={kind} w={w} />
  </div>
);

const Head: React.FC<{ t: number; at: number; lines: string[]; sizes?: number[]; icon?: boolean }> = ({ t, at, lines, sizes, icon }) => {
  const k = sp(t, at, PUSH);
  return (
    <div style={{ position: "absolute", left: 96, right: 96, top: 160, height: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6,
      opacity: clamp01((t - at) / 0.08), transform: `translateY(${(1 - k) * 26}px)` }}>
      {lines.map((ln, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: F.heroWide, fontSize: sizes?.[i] ?? 76, lineHeight: 1.05, color: INK, whiteSpace: "nowrap", textTransform: "uppercase" }}>
          {icon && i === 0 ? <Icon kind="pixellab" size={(sizes?.[0] ?? 76) * 1.05} /> : null}
          {ln}
        </div>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ the bezel-less, zero-notch phone with the owner's recordings
const SCR_W = 500;
const SCR_H = 934;
const Phone: React.FC<{ sid: ShortId; t: number; frame: number }> = ({ sid, t, frame }) => {
  const sweep = ((t % 2.5) / 2.5) * 220 - 60;
  return (
    <div style={{ position: "relative", width: SCR_W + 28, height: SCR_H + 28, borderRadius: 62, padding: 5, boxSizing: "border-box",
      background: "linear-gradient(135deg, #F5F7FA 0%, #9AA3AD 32%, #E2E7EC 58%, #6E7781 100%)", boxShadow: SH3 }}>
      <div style={{ position: "absolute", right: -5, top: 190, width: 5, height: 92, borderRadius: 3, background: "linear-gradient(90deg,#6E7781,#C9CFD6)" }} />
      <div style={{ position: "absolute", right: -5, top: 300, width: 5, height: 56, borderRadius: 3, background: "linear-gradient(90deg,#6E7781,#C9CFD6)" }} />
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 57, background: "#050506", padding: 9, boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ position: "relative", width: SCR_W, height: SCR_H, borderRadius: 48, overflow: "hidden", background: "#1B1B1B" }}>
          {CL[sid].map((c) => (
            <Sequence key={c.file} from={Math.round(c.at * SHORT_FPS)} durationInFrames={Math.round(c.dur * SHORT_FPS) + 1} layout="none">
              <OffthreadVideo src={staticFile(c.file)} muted style={{ position: "absolute", left: 0, top: 0, width: SCR_W, height: SCR_H }} />
            </Sequence>
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", borderRadius: 57,
          background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep - 14}%, rgba(255,255,255,0.10) ${sweep}%, rgba(255,255,255,0) ${sweep + 14}%)` }} />
      </div>
      {frame < 0 ? null : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ Tanglish captions: word-ink reveal on the spoken word times
type Phrase = { words: Word[]; from: number; to: number };
const buildPhrases = (sid: ShortId): Phrase[] => {
  const tl = T[sid];
  const pills = PILLS[sid];
  const inPill = (i: number) => pills.find(([a, b]) => i >= a && i <= b);
  const out: Phrase[] = [];
  let cur: Word[] = [];
  let chars = 0;
  tl.words.forEach((w, k) => {
    cur.push(w);
    chars += w.tl.length + 1;
    const nx = tl.words[k + 1];
    const p = inPill(w.i);
    const holdPill = p && nx && nx.i <= p[1];
    if (!holdPill && (/[,.!…]$/.test(w.tl) || chars >= 24 || cur.length >= 4)) {
      out.push({ words: cur, from: 0, to: 0 });
      cur = [];
      chars = 0;
    }
  });
  if (cur.length) out.push({ words: cur, from: 0, to: 0 });
  out.forEach((p, i) => {
    p.from = p.words[0].s - 0.05;
    p.to = i + 1 < out.length ? out[i + 1].words[0].s - 0.05 : tl.total + 1;
  });
  return out;
};

const Captions: React.FC<{ sid: ShortId; t: number; y: number }> = ({ sid, t, y }) => {
  const ps = React.useMemo(() => buildPhrases(sid), [sid]);
  const p = ps.find((x) => t >= x.from && t < x.to);
  if (!p) return null;
  const pills = PILLS[sid];
  const groups: Array<{ pill: boolean; words: Word[] }> = [];
  p.words.forEach((w) => {
    const isPill = !!pills.find(([a, b]) => w.i >= a && w.i <= b);
    const last = groups[groups.length - 1];
    if (last && last.pill && isPill) last.words.push(w);
    else groups.push({ pill: isPill, words: [w] });
  });
  const wordEl = (w: Word, onDark: boolean) => {
    const on = t >= w.s - 0.04;
    const u = 1 - Math.exp(-Math.max(0, t - (w.s - 0.04)) / 0.23);
    return (
      <span key={w.i} style={{ display: "inline-block", opacity: on ? 1 : 0, transform: `translateY(${(1 - u) * 10}px)`,
        color: onDark ? "#FFFFFF" : mixHex(GREY, INK, u) }}>
        {w.tl}
      </span>
    );
  };
  return (
    <div style={{ position: "absolute", left: 96, right: 96, top: y, height: CAP_H, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: 20, rowGap: 6, maxWidth: 888,
        fontFamily: F.body, fontWeight: 800, fontSize: 74, lineHeight: 1.18, textAlign: "center" }}>
        {groups.map((g, gi) => {
          if (!g.pill) return <React.Fragment key={gi}>{g.words.map((w) => wordEl(w, false))}</React.Fragment>;
          const at = g.words[0].s - 0.04;
          if (t < at) return <span key={gi} style={{ opacity: 0 }}>{g.words.map((w) => w.tl).join(" ")}</span>;
          const k = sp(t, at, POP);
          return (
            <span key={gi} style={{ display: "inline-flex", gap: 18, background: INK, borderRadius: 14, padding: "6px 24px 10px", boxShadow: "6px 10px 22px rgba(0,0,0,.22)",
              transform: `scale(${lerp(0.85, 1, k)})` }}>
              {g.words.filter((w) => t >= w.s - 0.04).map((w) => wordEl(w, true))}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ hand pointer (own SVG, the 👇 of the CTA)
const Hand: React.FC<{ size?: number }> = ({ size = 170 }) => {
  const shapes = (
    <>
      <rect x={24} y={10} width={74} height={70} rx={26} />
      <rect x={46} y={56} width={28} height={98} rx={14} />
      <rect x={8} y={34} width={26} height={50} rx={13} transform="rotate(-22 21 59)" />
      <rect x={72} y={50} width={26} height={40} rx={13} />
      <rect x={24} y={0} width={74} height={18} rx={7} />
    </>
  );
  return (
    <svg width={size} height={(size * 160) / 120} viewBox="-6 -6 132 172" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="handg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={GOLD} />
          <stop offset="1" stopColor={ORANGE} />
        </linearGradient>
      </defs>
      <g fill={INK} stroke={INK} strokeWidth={10} strokeLinejoin="round">{shapes}</g>
      <g fill="url(#handg)">{shapes}</g>
      <rect x={24} y={0} width={74} height={18} rx={7} fill="#FFFFFF" />
      <path d="M52 132 Q60 140 68 132" stroke={INK} strokeWidth={3} fill="none" opacity={0.35} />
    </svg>
  );
};

// ------------------------------------------------------------------------------------------------ scene pieces
const FullVideoCard: React.FC<{ sid: ShortId; t: number; at: number }> = ({ sid, t, at }) => {
  const months = MONTHS[sid];
  const cw = 860;
  const ch = 484;
  const pulse = 1 + 0.06 * Math.max(0, Math.sin((t - at) * Math.PI * 1.6));
  return (
    <div style={{ position: "relative", width: cw, height: ch, borderRadius: 30, background: "#FFFFFF", boxShadow: `${RIM}, ${SH3}`, overflow: "hidden" }}>
      {months.slice(0, 3).map((m, i) => {
        const k = sp(t, at + 0.25 + i * 0.07, SLIDE);
        return (
          <div key={m} style={{ position: "absolute", left: 470 + i * 96, top: 52 + i * 12, transform: `rotate(${(i - 1) * 8 * k}deg) translateY(${(1 - k) * 260}px)`, zIndex: 3 - i }}>
            <Sheet m={m} w={230} style={{ boxShadow: SH3_SOFT }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 46, top: 50, fontFamily: F.heroWide, fontSize: 104, lineHeight: 0.96, color: INK }}>PART {sid === "short1" ? "1" : "2"}</div>
      <div style={{ position: "absolute", left: 50, top: 160, fontFamily: F.body, fontWeight: 800, fontSize: 46, color: INK }}>{sid === "short1" ? "Jan – Jun 2027" : "Jul – Dec 2027"}</div>
      <div style={{ position: "absolute", left: 50, top: 222, display: "flex", alignItems: "center", gap: 12 }}>
        <Icon kind="pixellab" size={46} />
        <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 34, color: GREY }}>PixelLab PLP</span>
      </div>
      <div style={{ position: "absolute", left: 50, bottom: 50, width: 116, height: 116, borderRadius: 58, background: RED, display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "4px 8px 18px rgba(0,0,0,.28)", transform: `scale(${pulse})` }}>
        <svg width={54} height={54} viewBox="0 0 52 52"><path d="M17 9 L44 26 L17 43 Z" fill="#FFF" /></svg>
      </div>
      <div style={{ position: "absolute", left: 186, bottom: 82, fontFamily: F.body, fontWeight: 800, fontSize: 38, color: INK }}>Full video</div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ the composition
export const ShortVideo: React.FC<{ sid: ShortId }> = ({ sid }) => {
  const frame = useCurrentFrame();
  const t = frame / SHORT_FPS;
  const tl = T[sid];
  const sc = tl.scenes;
  const w = tl.words;
  const ws = (i: number) => w[i].s;
  const order = Object.entries(sc).sort((a, b) => a[1] - b[1]);
  let scene = order[0][0];
  order.forEach(([n, s]) => { if (t >= s) scene = n; });
  const sceneStart = sc[scene];
  const nextStart = order.find(([, s]) => s > sceneStart)?.[1] ?? tl.total;
  // grid visibility: 15-frame fades at scene boundaries
  const idx = order.findIndex(([n]) => n === scene);
  const g = GRID_ON[sid];
  const prevOn = idx > 0 && g.includes(order[idx - 1][0]);
  const nextOn = idx + 1 < order.length && g.includes(order[idx + 1][0]);
  const vis = g.includes(scene) ? Math.min(prevOn ? 1 : prog(t, sceneStart, 0.25), nextOn ? 1 : 1 - prog(t, nextStart - 0.25, 0.25)) : 0;
  const bob = (amp: number, hz = 0.5, ph = 0) => amp * Math.sin(2 * Math.PI * hz * t + ph);
  const months = MONTHS[sid];
  const out = (end: number) => 1 - prog(t, end - 0.14, 0.14);

  const isS1 = sid === "short1";
  const phoneScenes = ["proof", "bullets"];
  const capY = scene === "cta" ? 1080 : CAP_Y;

  // ---- phone (proof + bullets scenes): enters from below, moves left for the bullet list
  let phone: React.ReactNode = null;
  if (phoneScenes.includes(scene)) {
    const kin = sp(t, sc.proof, SLIDE);
    const kleft = sp(t, sc.bullets, PUSH);
    const end = sc[isS1 ? "sheet" : "value"];
    const o = out(end);
    const cx = lerp(540, 300, kleft);
    const s = lerp(0.97, 0.8, kleft);
    const top = lerp(368, 400, kleft);
    phone = (
      <div style={{ position: "absolute", left: cx - (SCR_W + 28) / 2, top, transformOrigin: "50% 0%", opacity: o,
        transform: `translateY(${(1 - kin) * 1200 + bob(5, 0.45)}px) scale(${s}) rotate(${(1 - kin) * 6 + bob(0.4, 0.3)}deg)` }}>
        <Phone sid={sid} t={t} frame={frame} />
      </div>
    );
  }

  let body: React.ReactNode = null;
  if (scene === "hook" && isS1) {
    const k = sp(t, 0, SLIDE);
    const o = out(sc.proof);
    const xAt = 1.95;
    const xu = prog(t, xAt, 0.16);
    const badges: Array<[IconKind, string, number]> = [["pixellab", "PixelLab PLP", 2.55], ["4k", "4K Print-Ready PNG", 3.05], ["shop", "Custom Shop Logo", 3.55], ["download", "Free Download", 4.05]];
    body = (
      <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <Head t={t} at={0.02} lines={["2027", "Telugu Calendar"]} sizes={[132, 64]} />
        <div style={{ position: "absolute", left: 90, top: 440, transform: `translateX(${(1 - k) * -620}px) rotate(${lerp(-12, -3, k) + bob(0.6, 0.4)}deg) translateY(${bob(6, 0.5)}px)` }}>
          <Sheet m="01" w={480}>
            {t >= 1.35 ? (
              <div style={{ position: "absolute", left: 0, top: 0, width: 480, height: 640, background: `rgba(246,246,246,${0.55 * prog(t, 1.35, 0.2)})` }} />
            ) : null}
          </Sheet>
          {t >= 1.35 ? (
            <div style={{ position: "absolute", left: 240 - 86, top: 320 - 86, width: 172, height: 172, borderRadius: 36, background: "#FFFFFF", boxShadow: `${RIM}, ${SH3}`,
              display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lerp(0.85, 1, sp(t, 1.35, POP))})` }}>
              <svg width={120} height={96} viewBox="0 0 60 48"><rect x={3} y={9} width={54} height={36} rx={7} fill="none" stroke={INK} strokeWidth={4} /><circle cx={30} cy={27} r={10} fill="none" stroke={INK} strokeWidth={4} /><rect x={20} y={3} width={20} height={8} rx={2} fill={INK} /></svg>
              <svg width={172} height={172} viewBox="0 0 172 172" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                <path d={`M${lerp(18, 154, xu)} ${lerp(18, 154, xu)} L18 18`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={t >= xAt ? 1 : 0} />
                <path d={`M154 18 L${lerp(154, 18, clamp01(xu * 1.4 - 0.4))} ${lerp(18, 154, clamp01(xu * 1.4 - 0.4))}`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={t >= xAt + 0.06 ? 1 : 0} />
              </svg>
            </div>
          ) : null}
        </div>
        <div style={{ position: "absolute", left: 604, top: 520, display: "flex", flexDirection: "column", gap: 40, alignItems: "flex-start" }}>
          {badges.map(([ic, lb, at], i) => (
            <In key={lb} t={t} at={at} dx={360} style={{ transform: `translateY(${bob(4, 0.5, i)}px)` }}><Badge icon={ic} label={lb} h={80} fs={28} /></In>
          ))}
        </div>
      </div>
    );
  } else if (scene === "hook") {
    const k = sp(t, 0, SLIDE);
    const o = out(sc.comm);
    body = (
      <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <Head t={t} at={0.02} lines={["2027", "Telugu Calendar"]} sizes={[132, 64]} />
        <div style={{ position: "absolute", left: 540 - 250, top: 420, transform: `translateX(${(1 - k) * 700}px) rotate(${lerp(10, 2, k) + bob(0.6, 0.4)}deg) translateY(${bob(6, 0.5)}px)` }}>
          <Sheet m="10" w={500} />
        </div>
        <In t={t} at={ws(5) - 0.05} dx={300} style={{ position: "absolute", left: 590, top: 1110 }}><Badge icon="pixellab" label="PixelLab PLP" /></In>
        <In t={t} at={1.2} dx={-300} style={{ position: "absolute", left: 120, top: 980 }}>
          <div style={{ fontFamily: F.heroWide, fontSize: 64, color: "#FFF", background: INK, borderRadius: 14, padding: "8px 26px 14px", boxShadow: SH3_SOFT, transform: `rotate(-4deg)` }}>1 PLP</div>
        </In>
      </div>
    );
  } else if (scene === "comm") {
    const o = out(sc.proof);
    const items: Array<{ key: string; label: string; icon: IconKind; at: number; el: React.ReactNode }> = [
      { key: "shop", label: "Shop", icon: "shop", at: ws(7) - 0.08, el: (
        <Sheet m="07" w={330}>
          <div style={{ position: "absolute", left: 6, top: 330 * 4 / 3 * 0.888, width: 318, height: 330 * 4 / 3 * 0.075, borderRadius: 6, boxShadow: `0 0 0 3px ${INK}, 0 0 0 7px ${TURMERIC}` }} />
        </Sheet>) },
      { key: "temple", label: "Temple", icon: "temple", at: ws(8) - 0.08, el: <Sheet m="10" w={330} /> },
      { key: "church", label: "Church", icon: "church", at: ws(9) - 0.08, el: <Themed kind="christian" w={330} /> },
      { key: "masjid", label: "Masjid", icon: "masjid", at: ws(10) - 0.08, el: <Themed kind="muslim" w={330} /> },
    ];
    body = (
      <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <Head t={t} at={sc.comm} lines={["Shop · Temple", "Church · Masjid"]} sizes={[70, 70]} />
        {items.map((it, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          return (
            <In key={it.key} t={t} at={it.at} dx={col ? 520 : -520} rot={col ? 8 : -8}
              style={{ position: "absolute", left: 195 + col * 360, top: 398 + row * 470, transform: `translateY(${bob(5, 0.5, i * 1.3)}px) rotate(${(col ? 1.5 : -1.5) + bob(0.5, 0.35, i)}deg)` }}>
              {it.el}
              <div style={{ position: "absolute", left: 18, bottom: 16 }}><Badge icon={it.icon} label={it.label} h={66} fs={30} /></div>
            </In>
          );
        })}
      </div>
    );
  } else if (scene === "proof") {
    body = <Head t={t} at={sc.proof} lines={["Edit Name & Logo", "in Mobile"]} sizes={[64, 64]} />;
  } else if (scene === "bullets") {
    const items: Array<[string, number]> = isS1
      ? [["No Photoshop needed", ws(21) - 0.05], ["Edit Name & Logo in Mobile", ws(24) - 0.05], ["4K Print-Ready PNG + PLP", ws(26) - 0.05]]
      : [["No Photoshop needed", ws(23) - 0.05], ["Edit Name & Logo in Mobile", ws(28) - 0.05], ["4K Print-Ready PNG + PLP", ws(33) - 0.05]];
    body = (
      <>
        <Head t={t} at={sc.bullets} lines={["PixelLab PLP"]} sizes={[78]} icon />
        <div style={{ position: "absolute", left: 556, top: 470, width: 430, display: "flex", flexDirection: "column", gap: 54, opacity: out(sc[isS1 ? "sheet" : "value"]) }}>
          {items.map(([txt, at], i) => (
            <In key={txt} t={t} at={at} dx={260} style={{ transform: `translateY(${bob(3, 0.5, i)}px)` }}>
              <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
                <div style={{ marginTop: 10, transform: `scale(${lerp(0.4, 1, sp(t, at, POP))})` }}><Sparkle size={40} /></div>
                <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 50, lineHeight: 1.14, color: INK }}>{txt}</div>
              </div>
            </In>
          ))}
        </div>
      </>
    );
  } else if (scene === "sheet") {
    const o = out(sc.value);
    const k = sp(t, sc.sheet, SLIDE);
    const lensAt = sc.sheet + 0.75;
    const pan = ease(prog(t, ws(33), 1.6));
    const LW = 440;
    const LH = 580;
    const iw = LW / 0.272;
    const ih = (iw * 4) / 3;
    body = (
      <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <Head t={t} at={sc.sheet} lines={["2027 · Jan – Jun"]} sizes={[80]} />
        <div style={{ position: "absolute", left: 96, top: 470, transform: `translateX(${(1 - k) * 700}px) rotate(${lerp(8, -2, k) + bob(0.5, 0.4)}deg) translateY(${bob(5, 0.5)}px)` }}>
          <Sheet m="01" w={430}>
            {t >= lensAt ? <div style={{ position: "absolute", left: 430 * 0.715, top: 573 * 0.355, width: 430 * 0.272, height: 573 * 0.28, borderRadius: 4, boxShadow: `0 0 0 2px ${INK}, 0 0 0 5px ${TURMERIC}`, opacity: prog(t, lensAt, 0.15) }} /> : null}
          </Sheet>
        </div>
        <In t={t} at={lensAt} dx={500} rot={6} style={{ position: "absolute", left: 548, top: 560, transform: `translateY(${bob(5, 0.5, 2)}px)` }}>
          <div style={{ position: "relative", width: LW, height: LH, borderRadius: 22, overflow: "hidden", background: "#FFF", boxShadow: `${RIM}, ${SH3}` }}>
            <Img src={staticFile(SHEET["01"])} style={{ position: "absolute", width: iw, height: ih, left: -0.715 * iw, top: -lerp(0.352, 0.43, pan) * ih }} />
          </div>
        </In>
        <In t={t} at={ws(33) - 0.05} dx={-300} scale style={{ position: "absolute", left: 140, top: 1110 }}><Badge icon="pixellab" label="PixelLab PLP" /></In>
      </div>
    );
  } else if (scene === "value") {
    const o = out(sc.payoff);
    const vb: Array<[IconKind, string, number]> = isS1
      ? [["pixellab", "6 PLP Files", ws(37) - 0.05], ["4k", "6 × 4K PNG", ws(40) - 0.05]]
      : [["pixellab", "PixelLab PLP", ws(37) - 0.05], ["4k", "4K Print-Ready PNG", ws(40) - 0.05], ["shop", "Custom Shop Logo", ws(42) - 0.05], ["download", "Free Download", ws(44) - 0.08]];
    const angs = [-15, -9, -3, 3, 9, 15];
    body = (
      <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <div style={{ position: "absolute", left: 96, right: 96, top: isS1 ? 230 : 180, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: isS1 ? 24 : 18 }}>
          {vb.map(([ic, lb, at], i) => (
            <In key={lb} t={t} at={at} dy={-160} scale><Badge icon={ic} label={lb} h={isS1 ? 88 : 76} fs={isS1 ? 34 : 28} /></In>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1670, overflow: "hidden", WebkitMaskImage: "linear-gradient(to bottom, #000 0, #000 1540px, transparent 1665px)", maskImage: "linear-gradient(to bottom, #000 0, #000 1540px, transparent 1665px)" }}>
        {months.map((m, i) => {
          const at = sc.value + 0.067 * i;
          const k = sp(t, at, SLIDE);
          const a = angs[i] * k + bob(0.6, 0.35, i);
          const R = 640;
          const cx = 540 + R * Math.sin((a * Math.PI) / 180);
          const cy = 1400 - R * Math.cos((a * Math.PI) / 180);
          const cw = 400;
          return (
            <div key={m} style={{ position: "absolute", left: cx - cw / 2, top: cy - (cw * 4) / 6 - (1 - k) * 1100, transform: `rotate(${a}deg)`, opacity: t < at ? 0 : 1, zIndex: i }}>
              <Sheet m={m} w={cw} />
            </div>
          );
        })}
        </div>
      </div>
    );
  } else if (scene === "payoff") {
    const o = out(sc.cta);
    const k = sp(t, sc.payoff, SLIDE);
    const eAt = ws(isS1 ? 51 : 52) - 0.05;
    const dAt = ws(isS1 ? 55 : 56) - 0.05;
    body = (
      <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <Head t={t} at={sc.payoff} lines={[isS1 ? "Part 1 · Jan – Jun" : "Part 2 · Jul – Dec"]} sizes={[70]} />
        <div style={{ position: "absolute", left: 110, top: 430, transform: `translateX(${(1 - k) * 900}px) rotate(${(1 - k) * 6 + bob(0.4, 0.35)}deg) translateY(${bob(5, 0.5)}px)` }}>
          <FullVideoCard sid={sid} t={t} at={sc.payoff} />
        </div>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1000, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <In t={t} at={eAt} dx={-420} style={{ transform: `translateY(${bob(3, 0.5, 1)}px)` }}><Badge icon="pixellab" label="Edit Name & Logo in Mobile" h={88} fs={32} /></In>
          <In t={t} at={dAt} dx={420} style={{ transform: `translateY(${bob(3, 0.5, 2)}px)` }}><Badge icon="download" label="Free Download" h={88} fs={34} /></In>
        </div>
      </div>
    );
  } else if (scene === "cta") {
    const at = sc.cta;
    const kE = sp(t, at + 0.1, POP);
    const handAt = at + 0.9;
    const hb = t >= handAt ? 24 * Math.sin(2 * Math.PI * 1.6 * (t - handAt)) : 0;
    body = (
      <div style={{ position: "absolute", inset: 0 }}>
        <In t={t} at={at} dy={-60} style={{ position: "absolute", left: 96, right: 96, top: 172, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 46, color: GREY }}>{isS1 ? "Part 1 · Jan – Jun 2027" : "Part 2 · Jul – Dec 2027"}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <span style={{ fontFamily: F.body, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: INK }}>watch on</span>
            <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 72, color: INK }}>AiTechApp</span>
          </div>
        </In>
        {t >= at + 0.1 ? (
          <div style={{ position: "absolute", left: 540 - 150, top: 440, width: 300, height: 300, borderRadius: 150, background: "#FFFFFF", boxShadow: `${RIM}, ${SH3}`,
            transform: `scale(${lerp(0.85, 1, kE)}) translateY(${bob(6, 0.5)}px) rotate(${bob(2, 0.4)}deg)`, opacity: clamp01((t - at - 0.1) / 0.08), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile(EMBLEM)} style={{ width: 270, height: 270, borderRadius: 135 }} />
          </div>
        ) : null}
        <In t={t} at={at + 0.35} dy={60} style={{ position: "absolute", left: 96, right: 96, top: 790, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <div style={{ fontFamily: F.heroWide, fontSize: 112, lineHeight: 1, color: INK }}>FULL VIDEO</div>
          <Badge icon="check" label="6 PLP + 6 4K PNG · FREE" h={80} fs={32} />
        </In>
        {t >= handAt ? (
          <div style={{ position: "absolute", left: 540 - 85, top: 1335 + hb, transform: `scale(${lerp(0.85, 1, sp(t, handAt, POP))})`, filter: "drop-shadow(8px 14px 16px rgba(0,0,0,.25))" }}>
            <Hand size={170} />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <PlusGrid t={t} vis={vis} cy={scene === "cta" ? 32 : 45} />
      {phone}
      {body}
      {/* tool mark: PixelLab icon (PixelLab Shorts show the PixelLab icon, never the Sketchware tile) */}
      <div style={{ position: "absolute", right: 96, top: 64, display: "flex", alignItems: "center", gap: 12, padding: "8px 18px 8px 8px", borderRadius: 40, background: "#FFFFFF", boxShadow: `${RIM}, ${SH3_SOFT}` }}>
        <Icon kind="pixellab" size={56} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 28, color: INK }}>PixelLab</span>
      </div>
      <Captions sid={sid} t={t} y={capY} />
      {/* footer: bottom-left AiTechApp above the 250 px clear zone, baseline y 1640 */}
      <div style={{ position: "absolute", left: 80, top: 1596, display: "flex", alignItems: "center", gap: 12 }}>
        <Img src={staticFile(EMBLEM)} style={{ width: 48, height: 48, borderRadius: 24 }} />
        <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 40, color: GREY }}>AiTechApp</span>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ cover stills (same theme; the hook phrase in the ONE pill; central 1080 x 1350 readable)
export const ShortCover: React.FC<{ sid: ShortId }> = ({ sid }) => {
  const isS1 = sid === "short1";
  const months = MONTHS[sid];
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <PlusGrid t={0} vis={1} cy={55} />
      <div style={{ position: "absolute", left: 96, right: 96, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <div style={{ fontFamily: F.heroWide, fontSize: 210, lineHeight: 0.95, color: INK }}>2027</div>
        <div style={{ fontFamily: F.heroWide, fontSize: 78, lineHeight: 1.05, color: INK, textTransform: "uppercase" }}>Telugu Calendar</div>
        <div style={{ marginTop: 22, fontFamily: F.body, fontWeight: 800, fontSize: isS1 ? 56 : 48, whiteSpace: "nowrap", color: "#FFF", background: INK, borderRadius: 14, padding: "8px 30px 14px", boxShadow: "6px 10px 22px rgba(0,0,0,.22)" }}>
          {isS1 ? "PixelLab PLP + 4K PNG FREE" : "Shop · Temple · Church · Masjid"}
        </div>
      </div>
      {isS1 ? (
        months.map((m, i) => {
          const a = [-15, -9, -3, 3, 9, 15][i];
          const R = 640;
          const cx = 540 + R * Math.sin((a * Math.PI) / 180);
          const cy = 1560 - R * Math.cos((a * Math.PI) / 180);
          return (
            <div key={m} style={{ position: "absolute", left: cx - 190, top: cy - 200, transform: `rotate(${a}deg)`, zIndex: i }}>
              <Sheet m={m} w={380} />
            </div>
          );
        })
      ) : (
        <>
          {[
            { el: <Sheet m="07" w={300} />, l: "Shop", ic: "shop" as IconKind },
            { el: <Sheet m="10" w={300} />, l: "Temple", ic: "temple" as IconKind },
            { el: <Themed kind="christian" w={300} />, l: "Church", ic: "church" as IconKind },
            { el: <Themed kind="muslim" w={300} />, l: "Masjid", ic: "masjid" as IconKind },
          ].map((c, i) => (
            <div key={c.l} style={{ position: "absolute", left: 50 + i * 245, top: 870 + (i % 2) * 40, transform: `rotate(${[-6, -2, 2, 6][i]}deg)`, zIndex: i }}>
              {c.el}
              <div style={{ position: "absolute", left: 12, bottom: 14 }}><Badge icon={c.ic} label={c.l} h={58} fs={26} /></div>
            </div>
          ))}
        </>
      )}
      <div style={{ position: "absolute", right: 96, top: 120, display: "flex", alignItems: "center", gap: 12, padding: "8px 18px 8px 8px", borderRadius: 40, background: "#FFFFFF", boxShadow: `${RIM}, ${SH3_SOFT}` }}>
        <Icon kind="pixellab" size={56} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 28, color: INK }}>PixelLab</span>
      </div>
      <div style={{ position: "absolute", left: 96, top: 1440, display: "flex", alignItems: "center", gap: 12, zIndex: 40, background: "rgba(255,255,255,0.92)", borderRadius: 30, padding: "6px 16px 6px 6px", boxShadow: SH3_SOFT }}>
        <Img src={staticFile(EMBLEM)} style={{ width: 56, height: 56, borderRadius: 28 }} />
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 36, color: INK }}>AiTechApp</span>
      </div>
    </AbsoluteFill>
  );
};
