// Shared kit of agent C's Part 2 scenes (p2-edit-base, p2-edit-communities, p2-community-montage).
// - RecScreen: one of the owner's REAL screen recordings inside the PhoneChassis content box (cover-fit of the measured
//   content rect, never stretched, only played at 1x or faster: the sources are variable-frame-rate).
// - Shot: a still screenshot (his own Part 1 PixelLab stills) cover-fitted the same way.
// - TapRing: deep-turmeric tap ring (#E5A500, ring shade #D99B00) with the 2-3 px ink keyline the colour roles require on
//   light surfaces (styleguide 17.6); one active highlight at a time.
// - Panel / PanelRow / ValueBadge / Chip: the left-hand explanation card (ink on near-white, >= 7:1), kept above the caption
//   band (y < 740) and left of the phone / sheet card.
// - SheetCanvas + the edit overlays: a real 2880 x 3840 sheet render drawn at the .plp canvas size (1440 x 1920) so the layer
//   coordinates of src/data/p2Beat8Layers.json land exactly; typing is drawn in code on the sheet (ink keyline + caret), never
//   as a fake PixelLab screen.
import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import "../../engine/fonts";
import { CHASSIS } from "../../engine/PhoneChassis";
import { C, F } from "../../engine/tokens";

export const INK = "#111114";
export const TURMERIC = "#E5A500";
export const TURMERIC_DEEP = "#D99B00";
export const SILVER = "#E5E5EA";

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
export const easeInOut = (u: number) => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** 0 -> 1 over `dur` frames starting at `at` */
export const prog = (f: number, at: number, dur: number) => clamp01((f - at) / Math.max(1, dur));

// ------------------------------------------------------------------------------------------------ recordings in the phone
/** native recording geometry (config/p2-recording-segments.json: 576 x 1280, content rect y 72-1148) */
export const REC = { W: 576, H: 1280, TOP: 72, CH: 1076 } as const;
const CW = CHASSIS.CONTENT_W;
const CH = CHASSIS.CONTENT_H;
/** cover-fit factor of the recording content rect into the chassis content box */
export const REC_K = Math.max(CW / REC.W, CH / REC.CH);
export const REC_DX = (REC.W * REC_K - CW) / 2;
/** native recording pixel (full 576 x 1280 frame) -> chassis content-box pixel */
export const recPt = (nx: number, ny: number) => ({ x: nx * REC_K - REC_DX, y: (ny - REC.TOP) * REC_K });

export type RecClipSpec = { file: string; from: number; to: number; src: number; rate: number };

/** a recording window: segment frames [from, to) show source seconds src .. src + (to - from) / 60 * rate */
export const RecScreen: React.FC<{ clip: RecClipSpec }> = ({ clip }) => (
  <Sequence from={clip.from} durationInFrames={Math.max(1, clip.to - clip.from)} layout="none">
    <div style={{ position: "absolute", left: -REC_DX, top: -REC.TOP * REC_K, width: REC.W * REC_K, height: REC.H * REC_K }}>
      <OffthreadVideo src={staticFile(`assets/p2rec/${clip.file}`)} trimBefore={Math.round(clip.src * 60)} playbackRate={clip.rate} muted
        style={{ position: "absolute", left: 0, top: 0, width: REC.W * REC_K, height: REC.H * REC_K }} />
    </div>
  </Sequence>
);

/** a still screenshot (1080 x 2016 Part 1 PixelLab stills, no status bar) cover-fitted into the content box */
export const SHOT = { W: 1080, H: 2016 } as const;
export const SHOT_K = Math.max(CW / SHOT.W, CH / SHOT.H);
export const SHOT_DX = (SHOT.W * SHOT_K - CW) / 2;
export const shotPt = (nx: number, ny: number) => ({ x: nx * SHOT_K - SHOT_DX, y: ny * SHOT_K });
export const Shot: React.FC<{ file: string }> = ({ file }) => (
  <Img src={staticFile(`assets/tutorial/ui/${file}`)} style={{ position: "absolute", left: -SHOT_DX, top: 0, width: SHOT.W * SHOT_K, height: SHOT.H * SHOT_K }} />
);

/** tap ring: expands over 24 f, holds the dot for `hold` frames; light = ink keyline (light surface) */
export const TapRing: React.FC<{ f: number; at: number; x: number; y: number; light?: boolean; hold?: number; scale?: number }> = ({ f, at, x, y, light = true, hold = 36, scale = 1 }) => {
  const d = f - at;
  if (d < 0 || d > hold + 10) return null;
  const ring = clamp01(d / 24);
  const R = (12 + 26 * easeOut(ring)) * scale;
  const out = d > hold ? 1 - (d - hold) / 10 : 1;
  const dot = 9 * scale * (d < 4 ? lerp(1.35, 1, d / 4) : 1) * out;
  const sw = Math.max(1.5, 3.5 * (1 - ring)) * scale;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      {ring < 1 ? (
        <div style={{ position: "absolute", left: -R, top: -R, width: 2 * R, height: 2 * R, borderRadius: "50%", border: `${sw}px solid ${TURMERIC_DEEP}`, boxSizing: "border-box",
          boxShadow: light ? `0 0 0 2.5px ${INK}, inset 0 0 0 2.5px ${INK}` : undefined }} />
      ) : null}
      {dot > 0.5 ? (
        <div style={{ position: "absolute", left: -dot, top: -dot, width: 2 * dot, height: 2 * dot, borderRadius: "50%", background: TURMERIC, border: `2px solid ${TURMERIC_DEEP}`, boxSizing: "border-box",
          boxShadow: light ? `0 0 0 2.5px ${INK}` : undefined }} />
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ explanation panel
export const PANEL = { x: 112, y: 176, w: 760 } as const;

/** a left-hand card that cuts in (rise 18 px over 12 f) at `from` and out at `to` (segment frames) */
export const Panel: React.FC<{ f: number; from: number; to: number; kicker: string; title: string; children?: React.ReactNode; y?: number }> = ({ f, from, to, kicker, title, children, y = PANEL.y }) => {
  if (f < from || f >= to) return null;
  const u = easeOut(prog(f, from, 12));
  const o = clamp01((to - f) / 8);
  return (
    <div style={{ position: "absolute", left: PANEL.x, top: y + 18 * (1 - u), width: PANEL.w, opacity: Math.min(u * 1.4, 1) * o, padding: "26px 34px 30px", borderRadius: 30,
      background: "rgba(255,255,255,0.96)", boxShadow: "0 2px 4px rgba(17,17,20,0.14), 12px 20px 26px rgba(17,17,20,0.14), 0 40px 70px rgba(17,17,20,0.08)", color: INK, boxSizing: "border-box" }}>
      <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: "#4A4A50" }}>{kicker}</div>
      <div style={{ fontFamily: F.heroWide, fontSize: 54, lineHeight: 1.08, marginTop: 8, letterSpacing: 0.5 }}>{title}</div>
      <div style={{ marginTop: 14 }}>{children}</div>
    </div>
  );
};

/** one row of the panel: appears at `at` (opaque rise), `active` draws the turmeric bullet (one at a time) */
export const PanelRow: React.FC<{ f: number; at: number; active?: boolean; done?: boolean; icon?: React.ReactNode; children: React.ReactNode }> = ({ f, at, active, done, icon, children }) => {
  if (f < at) return <div style={{ height: 62 }} />;
  const u = easeOut(prog(f, at, 10));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, height: 62, transform: `translateY(${(1 - u) * 10}px)` }}>
      <div style={{ width: 30, height: 30, flex: "0 0 30px", borderRadius: "50%", boxSizing: "border-box",
        background: active ? TURMERIC : done ? C.green : "#FFFFFF", border: `2.5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {done && !active ? (
          <svg width={18} height={18} viewBox="0 0 20 20"><path d="M4 10.5 L8.5 15 L16 5.5" fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
        ) : null}
      </div>
      {icon ? <div style={{ width: 44, height: 44, flex: "0 0 44px", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div> : null}
      <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 34, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 14 }}>{children}</div>
    </div>
  );
};

/** key value callout (40, 25, 130x84, PNG, Ultra): turmeric pill, ink text, 2.5 px ink keyline, springy pop at `at` */
export const ValueBadge: React.FC<{ f: number; at: number; children: React.ReactNode; size?: number }> = ({ f, at, children, size = 36 }) => {
  if (f < at) return <span style={{ display: "inline-block", width: 0 }} />;
  const s = prog(f, at, 16);
  const k = s < 1 ? 0.5 + 0.5 * easeOut(s) + 0.16 * Math.sin(Math.PI * s) : 1;
  return (
    <span style={{ display: "inline-block", padding: "2px 16px 4px", borderRadius: 14, background: TURMERIC, boxShadow: `0 0 0 2.5px ${INK}, 4px 8px 14px rgba(17,17,20,0.18)`,
      fontFamily: F.uiTech, fontWeight: 700, fontSize: size, color: INK, transform: `scale(${Math.max(0.2, k)})`, lineHeight: 1.15 }}>
      {children}
    </span>
  );
};

/** white chip with an ink keyline (font names, labels) */
export const Chip: React.FC<{ f: number; at: number; children: React.ReactNode; dark?: boolean }> = ({ f, at, children, dark }) => {
  if (f < at) return null;
  const u = easeOut(prog(f, at, 12));
  return (
    <span style={{ display: "inline-block", padding: "8px 20px", borderRadius: 999, background: dark ? INK : "#FFFFFF", color: dark ? "#FFFFFF" : INK, boxShadow: `0 0 0 2.5px ${INK}, 3px 6px 12px rgba(17,17,20,0.14)`,
      fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 2, transform: `scale(${lerp(0.7, 1, u)})`, opacity: Math.min(1, u * 2) }}>
      {children}
    </span>
  );
};

// small line icons (ours, drawn in code)
export const IconLock: React.FC<{ open?: boolean; size?: number }> = ({ open, size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    <path d={open ? "M13 18 V12 A7 7 0 0 1 26.5 9.5" : "M13 18 V12 A7 7 0 0 1 27 12 V18"} />
    <rect x={8} y={18} width={24} height={17} rx={4} fill="#FFFFFF" />
    <circle cx={20} cy={26.5} r={2.2} fill={INK} stroke="none" />
  </svg>
);
export const IconLayers: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={INK} strokeWidth={3.2} strokeLinejoin="round">
    <path d="M20 6 L35 14 L20 22 L5 14 Z" fill="#FFFFFF" />
    <path d="M7.5 20.5 L20 27 L32.5 20.5" />
    <path d="M7.5 26.5 L20 33 L32.5 26.5" />
  </svg>
);
export const IconEye: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round">
    <path d="M4 20 C10 10 30 10 36 20 C30 30 10 30 4 20 Z" fill="#FFFFFF" />
    <circle cx={20} cy={20} r={5} fill={INK} stroke="none" />
  </svg>
);
export const IconAlign: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round">
    <path d="M8 10 H32 M13 17 H27 M8 24 H32 M13 31 H27" />
  </svg>
);
export const IconInfo: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={16} fill={INK} />
    <circle cx={20} cy={12.5} r={2.6} fill="#FFFFFF" />
    <rect x={17.8} y={17} width={4.4} height={12} rx={2} fill="#FFFFFF" />
  </svg>
);
export const IconFile: React.FC<{ size?: number; label?: string }> = ({ size = 40, label = "PLP" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round">
    <path d="M9 4 H25 L32 11 V36 H9 Z" fill="#FFFFFF" />
    <path d="M25 4 V11 H32" />
    <text x={20.5} y={29} textAnchor="middle" fontFamily={F.uiTech} fontWeight={700} fontSize={8.5} fill={INK} stroke="none">{label}</text>
  </svg>
);

// ------------------------------------------------------------------------------------------------ sheets
export const CANVAS = { W: 1440, H: 1920 } as const;
export type SheetMonth = "07" | "08" | "10" | "12";
const SHEET_FILE: Record<SheetMonth, string> = {
  "07": "07_July_2880x3840.jpg",
  "08": "08_August_2880x3840.jpg",
  "10": "10_October_2880x3840.jpg",
  "12": "12_December_2880x3840.jpg",
};
/** the real sheet at .plp canvas size; children are drawn in canvas coordinates (x, y of the layer JSON) */
export const SheetCanvas: React.FC<{ month: SheetMonth; children?: React.ReactNode }> = ({ month, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: CANVAS.W, height: CANVAS.H, background: "#FFFFFF" }}>
    <Img src={staticFile(`assets/calendars/${SHEET_FILE[month]}`)} style={{ position: "absolute", left: 0, top: 0, width: CANVAS.W, height: CANVAS.H }} />
    {children}
  </div>
);

/** gold / silver diagonal specular sweep over a sheet (aitechapp-video-style section 2): `u` 0..1 across, subtle */
export const SheetSweep: React.FC<{ u: number; w: number; h: number; radius?: number }> = ({ u, w, h, radius = 0 }) => {
  if (u <= 0 || u >= 1) return null;
  const p = lerp(-30, 130, u);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: radius, overflow: "hidden", pointerEvents: "none", mixBlendMode: "soft-light",
      background: `linear-gradient(120deg, rgba(255,255,255,0) ${p - 16}%, rgba(255,226,150,0.75) ${p - 5}%, rgba(255,255,255,0.95) ${p}%, rgba(220,226,236,0.7) ${p + 4}%, rgba(255,255,255,0) ${p + 16}%)`,
      opacity: Math.sin(Math.PI * u) }} />
  );
};

const LIST_BG = "#FFFCF5"; // the festival list box (measured: 255,252,245)
const STRIP_BG = "#FFFCF2";

export type TypedRow = { num: string; numColor?: string; text: string };

/** one festival-list row replaced in place: band erased right -> left (e 0..1), then the new row typed (t 0..1);
 *  `sel` draws the ink selection keyline + caret while it is being edited. Canvas coordinates. */
export const EditRow: React.FC<{ y: number; row?: TypedRow; e: number; t: number; sel: boolean; f: number; size?: number; band?: [number, number]; x0?: number; x1?: number }> = ({
  y, row, e, t, sel, f, size = 25, band, x0 = 1044, x1 = 1414,
}) => {
  if (e <= 0 && !sel) return null;
  const [b0, b1] = band ?? [y - 6, y + size + 6];
  const ew = (x1 - x0) * easeOut(e);
  const full = row ? `${row.num}${row.num ? "  " : ""}${row.text}` : "";
  const n = Math.floor(full.length * clamp01(t) + 1e-6);
  const shownNum = row ? row.num.slice(0, Math.min(row.num.length, n)) : "";
  const restN = row ? Math.max(0, n - row.num.length - (row.num ? 2 : 0)) : 0;
  const shownText = row ? row.text.slice(0, restN) : "";
  const typing = t > 0 && t < 1;
  const caretOn = sel && (typing || Math.floor(f / 18) % 2 === 0);
  return (
    <>
      {e > 0 ? <div style={{ position: "absolute", left: x1 - ew, top: b0, width: ew, height: b1 - b0, background: LIST_BG }} /> : null}
      {row && t > 0 ? (
        <div style={{ position: "absolute", left: 1053, top: y - 3, height: size * 1.3, display: "flex", alignItems: "center", whiteSpace: "nowrap", fontSize: size, lineHeight: 1.2 }}>
          <span style={{ fontFamily: F.body, fontWeight: 800, color: row.numColor ?? "#7B7300", width: row.num ? 53 : 0, display: "inline-block" }}>{shownNum}</span>
          <span style={{ fontFamily: F.body, fontWeight: 700, color: "#000000" }}>{shownText}</span>
          {caretOn ? <span style={{ display: "inline-block", width: 2.5, height: size * 1.05, background: INK, marginLeft: 2 }} /> : null}
        </div>
      ) : sel && caretOn ? (
        <div style={{ position: "absolute", left: 1053, top: y - 2, width: 2.5, height: size * 1.05, background: INK }} />
      ) : null}
      {sel ? (
        <div style={{ position: "absolute", left: x0 - 2, top: b0 - 1, width: x1 - x0 + 4, height: b1 - b0 + 2, borderRadius: 6, boxSizing: "border-box",
          border: `2.5px solid ${INK}`, boxShadow: "0 0 0 2px rgba(255,255,255,0.9)" }} />
      ) : null}
    </>
  );
};

/** a shop-strip text layer (text14 header / text15 sub-header) replaced: erase the old line, type the new one centred on x 720 */
export const EditStrip: React.FC<{ which: "header" | "sub"; text: string; e: number; t: number; sel: boolean; f: number }> = ({ which, text, e, t, sel, f }) => {
  if (e <= 0 && !sel) return null;
  const header = which === "header";
  const top = header ? 1729 : 1786;
  const h = header ? 54 : 36;
  const x0 = header ? 240 : 360;
  const x1 = header ? 1200 : 1080;
  const ew = (x1 - x0) * easeOut(e);
  const n = Math.floor(text.length * clamp01(t) + 1e-6);
  const typing = t > 0 && t < 1;
  const caretOn = sel && (typing || Math.floor(f / 18) % 2 === 0);
  const size = header ? 40 : 25;
  return (
    <>
      {e > 0 ? <div style={{ position: "absolute", left: x1 - ew, top: top, width: ew, height: h, background: STRIP_BG }} /> : null}
      <div style={{ position: "absolute", left: 0, width: CANVAS.W, top: top, height: h, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: F.story, fontWeight: header ? 900 : 700, fontSize: size, color: header ? "#8E0C20" : "#AD7B1E", letterSpacing: header ? 1 : 0.5 }}>{t > 0 ? text.slice(0, n) : ""}</span>
        {caretOn ? <span style={{ display: "inline-block", width: 3, height: size * 1.05, background: INK, marginLeft: 3 }} /> : null}
      </div>
      {sel ? (
        <div style={{ position: "absolute", left: x0 - 4, top: top - 3, width: x1 - x0 + 8, height: h + 6, borderRadius: 8, boxSizing: "border-box",
          border: `3px solid ${INK}`, boxShadow: "0 0 0 2px rgba(255,255,255,0.9)" }} />
      ) : null}
    </>
  );
};

/** the hidden logo frame of the shop strip (shape22: 130 x 84 at 64, 1745) filled with a community motif (ours, no copied logo) */
export const LogoMotif: React.FC<{ kind: "cross" | "crescent" | "shop" | "temple"; u: number }> = ({ kind, u }) => {
  if (u <= 0) return null;
  const bg = kind === "cross" ? "linear-gradient(135deg, #1D3F94, #0F2A6B)" : kind === "crescent" ? "linear-gradient(135deg, #0E7A4E, #075437)" : kind === "temple" ? "linear-gradient(135deg, #9C2A12, #6E1A0A)" : "linear-gradient(135deg, #2B2F38, #15171C)";
  const gold = "#E8C25A";
  const k = easeOut(u);
  return (
    <div style={{ position: "absolute", left: 64, top: 1745, width: 130, height: 84, borderRadius: 12, background: bg, boxShadow: `inset 0 0 0 3px ${gold}, 0 3px 8px rgba(0,0,0,0.25)`,
      transform: `scale(${lerp(0.6, 1, k)})`, opacity: Math.min(1, u * 2), display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={70} height={70} viewBox="0 0 70 70">
        {kind === "cross" ? <path d="M31 10 H39 V26 H54 V34 H39 V60 H31 V34 H16 V26 H31 Z" fill={gold} /> : null}
        {kind === "crescent" ? (
          <>
            <path d="M44 12 A24 24 0 1 0 44 58 A19 19 0 1 1 44 12 Z" fill={gold} />
            <path d="M50 26 L52.5 32 L59 32.5 L54 36.5 L55.8 43 L50 39.3 L44.2 43 L46 36.5 L41 32.5 L47.5 32 Z" fill={gold} />
          </>
        ) : null}
        {kind === "temple" ? <path d="M35 8 L42 22 H28 Z M24 24 H46 V30 H24 Z M20 32 H50 V60 H42 V44 A7 7 0 0 0 28 44 V60 H20 Z" fill={gold} /> : null}
        {kind === "shop" ? <path d="M12 26 L18 12 H52 L58 26 Z M14 30 H56 V58 H40 V42 H30 V58 H14 Z" fill={gold} /> : null}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ community contents
export const CHRISTIAN_ROWS: TypedRow[] = [
  { num: "05", text: "Sunday Worship · Advent II" },
  { num: "12", text: "Sunday Worship · Advent III" },
  { num: "19", text: "Sunday Worship · Advent IV" },
  { num: "24", text: "Christmas Eve Service" },
  { num: "25", numColor: "#AD1028", text: "Christmas Day" },
  { num: "26", text: "Sunday Worship" },
  { num: "31", text: "Watch Night Service" },
];
export const CHRISTIAN_HEADER = "GRACE COMMUNITY CHURCH";
export const CHRISTIAN_SUB = "“For God so loved the world” — John 3:16";

export const MUSLIM_ROWS: TypedRow[] = [
  { num: "", text: "Hijri: Safar / Rabi-ul-Awwal 1449*" },
  { num: "06", text: "Jumma Prayer 1:30 PM" },
  { num: "13", text: "Jumma Prayer 1:30 PM" },
  { num: "15", numColor: "#A51A2C", text: "Milad-un-Nabi*" },
  { num: "20", text: "Jumma Prayer 1:30 PM" },
  { num: "27", text: "Jumma Prayer 1:30 PM" },
  { num: "", text: "* as per moon sighting · sample times" },
];
export const MUSLIM_HEADER = "AL-NOOR MASJID";
export const MUSLIM_SUB = "Jumma Mubarak · Friday Prayer 1:30 PM";

/** first row top and pitch of the festival list (both sheets start at y 764; size-25 rows on the 33 px pitch of December) */
export const ROW_Y0 = 764;
export const ROW_PITCH = 33;
/** bottom of the old festival rows to clear (December last row 1094 + 25; August 1139 + 19) */
export const LIST_CLEAR_END: Record<"12" | "08", number> = { "12": 1128, "08": 1166 };

/** a finished community sheet (montage / end states): every edit applied */
export const FinishedOverlay: React.FC<{ kind: "christian" | "muslim" | "shop" | "temple"; f?: number }> = ({ kind, f = 0 }) => {
  if (kind === "christian" || kind === "muslim") {
    const rows = kind === "christian" ? CHRISTIAN_ROWS : MUSLIM_ROWS;
    const end = LIST_CLEAR_END[kind === "christian" ? "12" : "08"];
    const lastY = ROW_Y0 + rows.length * ROW_PITCH;
    return (
      <>
        {rows.map((r, i) => <EditRow key={i} y={ROW_Y0 + i * ROW_PITCH} row={r} e={1} t={1} sel={false} f={f} />)}
        <EditRow y={lastY} e={1} t={0} sel={false} f={f} band={[lastY - 6, end]} />
        <EditStrip which="header" text={kind === "christian" ? CHRISTIAN_HEADER : MUSLIM_HEADER} e={1} t={1} sel={false} f={f} />
        <EditStrip which="sub" text={kind === "christian" ? CHRISTIAN_SUB : MUSLIM_SUB} e={1} t={1} sel={false} f={f} />
        <LogoMotif kind={kind === "christian" ? "cross" : "crescent"} u={1} />
      </>
    );
  }
  return (
    <>
      <EditStrip which="header" text={kind === "shop" ? "SRI SAI STORES" : "SRI VENKATESWARA TEMPLE"} e={1} t={1} sel={false} f={f} />
      <EditStrip which="sub" text={kind === "shop" ? "Ph: 98765 43210 · Main Road, Your Town" : "Daily Puja 6:00 AM · Evening Aarti 7:00 PM"} e={1} t={1} sel={false} f={f} />
      <LogoMotif kind={kind === "shop" ? "shop" : "temple"} u={1} />
    </>
  );
};

/** helper so a component can say "show between master seconds a and b" in segment frames */
export const between = (f: number, a: number, b: number) => f >= a && f < b;
export const SAMPLE_NOTE = "SAMPLE TEXT · TYPE YOUR OWN";
export { C };
