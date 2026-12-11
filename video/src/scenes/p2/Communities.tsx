// Segment p2-edit-communities (beat 8, master 150.04-211.20 s, 3,670 f): the same Universal sheet turned into a Christian
// (December) and a Muslim (August) calendar by editing its unlocked custom text layers, then Save as image (PNG, Ultra) and
// the 4K PNGs in the ZIP.
// - The sheets are the REAL Part 2 renders (public/assets/calendars/12_*, 08_*; 2880 x 3840) drawn at the .plp canvas size, so
//   the layer positions of src/data/p2Beat8Layers.json (festival rows x >= 1040 from y 764, shop strip text14 / text15, logo
//   frame shape22) land exactly. The edit is drawn in code ON the sheet: ink selection keyline, the old row erased, the new
//   row typed with a caret. No PixelLab UI is imitated.
// - Typed rows are clearly SAMPLE text in original wording (left panel chip "SAMPLE TEXT · TYPE YOUR OWN"); the only quoted
//   scripture is the public-domain KJV John 3:16 opening; Hijri / Milad-un-Nabi rows carry "*" = as per moon sighting. No
//   panchangam check is claimed.
// - Save as image uses the owner's real Part 1 PixelLab stills (public/assets/tutorial/ui/03, 05, 06) in the PhoneChassis.
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { PhoneChassis } from "../../engine/PhoneChassis";
import { ThemedSheet, type ThemeEdit } from "./ThemeSheets";
import { F } from "../../engine/tokens";
import { segFrame, type Segment } from "./clock";
import {
  CANVAS, CHRISTIAN_HEADER, CHRISTIAN_ROWS, CHRISTIAN_SUB, Chip, EditRow, EditStrip, INK, IconFile, IconLock, LIST_CLEAR_END, LogoMotif, MUSLIM_HEADER,
  MUSLIM_ROWS, MUSLIM_SUB, Panel, PanelRow, ROW_PITCH, ROW_Y0, SAMPLE_NOTE, SheetCanvas, SheetSweep, Shot, TURMERIC, TapRing, ValueBadge, between, clamp01,
  easeInOut, easeOut, lerp, prog, shotPt, type SheetMonth, type TypedRow,
} from "./EditKit";

/** the main sheet card on the stage (fixed outer card, clipped inner viewport; 3:4 like the sheet) */
const CARD = { x: 1030, y: 100, w: 690, h: 920 } as const;
type Rect = { x: number; y: number; w: number; h: number };
type Cam = { cx: number; cy: number; z: number };
const FULL: Cam = { cx: 720, cy: 960, z: 1 };
const LIST: Cam = { cx: 1127, cy: 945, z: 2.3 };
const STRIP: Cam = { cx: 720, cy: 1258, z: 1.45 };

/** camera from keyframes [frame, cam] with ease-in-out between consecutive keys */
const camAt = (f: number, keys: Array<[number, Cam]>): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, c1] = keys[i];
    const [f0, c0] = keys[i - 1];
    if (f <= f1) {
      const u = easeInOut((f - f0) / Math.max(1, f1 - f0));
      return { cx: lerp(c0.cx, c1.cx, u), cy: lerp(c0.cy, c1.cy, u), z: lerp(c0.z, c1.z, u) };
    }
  }
  return keys[keys.length - 1][1];
};

const SheetCard: React.FC<{ rect: Rect; cam: Cam; month: SheetMonth; opacity?: number; rot?: number; sweep?: number; children?: React.ReactNode }> = ({ rect, cam, month, opacity = 1, rot = 0, sweep = 0, children }) => {
  const sc = (rect.w / CANVAS.W) * cam.z;
  return (
    <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, opacity, transform: `rotate(${rot}deg)` }}>
      {/* grounding shadows (outside the clip): contact, directional, ambient */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, boxShadow: "0 2px 4px rgba(17,17,20,0.18), 14px 22px 26px rgba(17,17,20,0.16), 0 50px 80px rgba(17,17,20,0.08)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", background: "#FFFFFF" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: CANVAS.W, height: CANVAS.H, transformOrigin: "0 0",
          transform: `translate(${rect.w / 2}px, ${rect.h / 2}px) scale(${sc}) translate(${-cam.cx}px, ${-cam.cy}px)` }}>
          <SheetCanvas month={month}>{children}</SheetCanvas>
        </div>
        <SheetSweep u={sweep} w={rect.w} h={rect.h} radius={18} />
      </div>
      {/* fine gold keyline frame (the calendar's emboss frame, subtle) */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, boxShadow: "inset 0 0 0 2px rgba(201,154,46,0.55), inset 0 0 0 4px rgba(255,255,255,0.5)", pointerEvents: "none" }} />
    </div>
  );
};

const lerpRect = (a: Rect, b: Rect, u: number): Rect => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w: lerp(a.w, b.w, u), h: lerp(a.h, b.h, u) });

type RowPlan = { start: number; type: number; row: TypedRow; y: number };
/** per-row timing: erase 12 f, then type over `type` frames */
const rowPlans = (rows: TypedRow[], startsF: number[], endF: number): RowPlan[] =>
  rows.map((row, i) => {
    const next = i < rows.length - 1 ? startsF[i + 1] : endF;
    return { row, start: startsF[i], type: Math.max(14, Math.min(45, next - startsF[i] - 16)), y: ROW_Y0 + i * ROW_PITCH };
  });

const Rows: React.FC<{ f: number; plans: RowPlan[]; clearAt: number; clearEnd: number }> = ({ f, plans, clearAt, clearEnd }) => {
  const lastY = ROW_Y0 + plans.length * ROW_PITCH;
  return (
    <>
      {plans.map((p, i) => {
        const e = prog(f, p.start, 12);
        const t = prog(f, p.start + 12, p.type);
        const sel = f >= p.start && f < p.start + 12 + p.type + 12;
        return <EditRow key={i} y={p.y} row={p.row} e={e} t={t} sel={sel} f={f} />;
      })}
      <EditRow y={lastY} e={prog(f, clearAt, 18)} t={0} sel={false} f={f} band={[lastY - 6, clearEnd]} />
    </>
  );
};

type StripPlan = { selH: number; typeH: [number, number]; selS: number; typeS: [number, number]; logo: number };
const Strip: React.FC<{ f: number; p: StripPlan; header: string; sub: string; motif: "cross" | "crescent" }> = ({ f, p, header, sub, motif }) => (
  <>
    <EditStrip which="header" text={header} e={prog(f, p.selH + 4, 10)} t={prog(f, p.typeH[0], p.typeH[1] - p.typeH[0])} sel={f >= p.selH && f < p.typeH[1] + 10} f={f} />
    <EditStrip which="sub" text={sub} e={prog(f, p.selS + 4, 10)} t={prog(f, p.typeS[0], p.typeS[1] - p.typeS[0])} sel={f >= p.selS && f < p.typeS[1] + 10} f={f} />
    <LogoMotif kind={motif} u={prog(f, p.logo, 14)} />
  </>
);

const ReadyTag: React.FC<{ f: number; at: number; label: string }> = ({ f, at, label }) => {
  if (f < at) return null;
  const u = easeOut(prog(f, at, 14));
  return (
    <div style={{ position: "absolute", left: CARD.x + CARD.w / 2, top: CARD.y + 14, transform: `translate(-50%, 0) scale(${lerp(0.7, 1, u)})`, opacity: Math.min(1, u * 2),
      padding: "10px 26px 12px", borderRadius: 999, background: INK, color: "#FFFFFF", fontFamily: F.heroWide, fontSize: 30, letterSpacing: 1, whiteSpace: "nowrap",
      boxShadow: "0 3px 6px rgba(17,17,20,0.2), 10px 18px 26px rgba(17,17,20,0.18)", display: "flex", alignItems: "center", gap: 14 }}>
      <svg width={30} height={30} viewBox="0 0 20 20"><circle cx={10} cy={10} r={10} fill="#16A34A" /><path d="M5 10.5 L8.6 14 L15 6.5" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
      {label}
    </div>
  );
};

/** the designed template wiped in over the edited sheet (same rect / opacity as the sheet card), left -> right, 18 px soft edge */
const TemplateReveal: React.FC<{ rect: Rect; opacity: number; kind: "christian" | "muslim"; from: number; dur: number }> = ({ rect, opacity, kind, from, dur }) => {
  const f = useCurrentFrame();
  const u = easeInOut(prog(f, from, dur));
  const edge = 100 * u;
  return (
    <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, opacity }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", clipPath: `inset(0 ${100 - edge}% 0 0)`, background: "#FFFFFF" }}>
        <ThemedSheet kind={kind} w={rect.w} />
      </div>
      {u > 0 && u < 1 ? <div style={{ position: "absolute", left: `${edge}%`, top: 0, width: 6, height: "100%", marginLeft: -3, background: "linear-gradient(180deg, rgba(255,255,255,0), #FFFFFF, rgba(255,255,255,0))", boxShadow: "0 0 24px 8px rgba(255,255,255,0.8)" }} /> : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, boxShadow: "inset 0 0 0 1.5px rgba(201,154,46,0.45)", pointerEvents: "none" }} />
    </div>
  );
};

// ---------------------------------------------------------------------------------------------- v3 themed edit (owner, 11 Dec 2026)
// The Christian template is the sheet face from the word "Andulo" (master 168.31) and the Muslim template from "Adevidhanga"
// (184.11): a 0.35 s left -> right wipe that STARTS on the word onset. The edit-in-place runs on the themed sheets (theme canvas
// 1440 x 1920, ThemeSheets.tsx): camera to the Sunday column / Christmas cell / title band / scripture strip (Christian), title
// band Hijri line / Milad-un-Nabi cell / Friday column / title band (Muslim), labels typed with a caret, ink + turmeric
// selection keylines, tap rings, festive cell pop, ready tags. Before 168.31 the base December sheet stays (layers unlocked).
const TH = { W: 1440, H: 1920 } as const;
const cellC = (start: number, day: number) => {
  const i = day - 1 + start;
  return { x: 43 + 193.4 * ((i % 7) + 0.5), y: 825 + 148 * (Math.floor(i / 7) + 0.5) };
};
const T_FULL: Cam = { cx: 720, cy: 960, z: 1 };
const T_SUN: Cam = { cx: 470, cy: 1270, z: 1.7 };
const T_XMAS: Cam = { cx: 1050, cy: 1330, z: 2.0 };
const T_HEAD: Cam = { cx: 1060, cy: 760, z: 1.9 };
const T_STRIP: Cam = { cx: 600, cy: 1355, z: 1.7 };
const T_MILAD: Cam = { cx: 400, cy: 1180, z: 1.85 };
const T_FRI: Cam = { cx: 1000, cy: 1180, z: 1.6 };
const typeU = (f: number, at: number, dur: number) => prog(f, at, dur);

const ThemeCard: React.FC<{ rect: Rect; cam: Cam; kind: "christian" | "muslim"; edit: ThemeEdit; wipe: number; sweep?: number; opacity?: number; children?: React.ReactNode }> = ({ rect, cam, kind, edit, wipe, sweep = 0, opacity = 1, children }) => {
  const sc = (rect.w / TH.W) * cam.z;
  const edge = 100 * wipe;
  return (
    <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, opacity }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, boxShadow: "0 2px 4px rgba(17,17,20,0.18), 14px 22px 26px rgba(17,17,20,0.16), 0 50px 80px rgba(17,17,20,0.08)", clipPath: `inset(-120px ${100 - edge}% -120px -120px)` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", background: "#FFFFFF", clipPath: `inset(0 ${100 - edge}% 0 0)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: TH.W, height: TH.H, transformOrigin: "0 0",
          transform: `translate(${rect.w / 2}px, ${rect.h / 2}px) scale(${sc}) translate(${-cam.cx}px, ${-cam.cy}px)` }}>
          <ThemedSheet kind={kind} edit={edit} />
          {children}
        </div>
        <SheetSweep u={sweep} w={rect.w} h={rect.h} radius={18} />
      </div>
      {wipe > 0 && wipe < 1 ? <div style={{ position: "absolute", left: `${edge}%`, top: -6, width: 8, height: rect.h + 12, marginLeft: -4, background: "linear-gradient(180deg, rgba(255,255,255,0), #FFFFFF, rgba(255,255,255,0))", boxShadow: `0 0 0 2px ${INK}, 0 0 28px 10px rgba(229,165,0,0.55)` }} /> : null}
      {wipe >= 1 ? <div style={{ position: "absolute", inset: 0, borderRadius: 18, boxShadow: "inset 0 0 0 2px rgba(201,154,46,0.55), inset 0 0 0 4px rgba(255,255,255,0.5)", pointerEvents: "none" }} /> : null}
    </div>
  );
};

/** master seconds of the v3 Beat 8 events (exported for the cue file and the notes) */
export const B8V3 = {
  cxIn: 168.31, mxIn: 184.11, wipe: 0.35,
  sunType: [168.95, 169.25, 169.55, 169.85], xmasTap: 171.24, xmasType: 171.3, xmasFest: 171.78, eveType: 172.6, watchType: 173.1,
  cxHeadSel: 177.3, cxHeadType: 177.6, cxSubSel: 179.4, cxSubType: 179.55, cxReady: 182.4,
  hijriSel: 189.35, hijriType: 189.5, miladTap: 190.78, miladType: 190.82, miladFest: 191.5, friType: [193.0, 193.3, 193.6, 193.9],
  mxHeadSel: 196.3, mxHeadType: 196.56, mxReady: 198.49,
};

export const Communities: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const m = (s: number) => segFrame(seg, s);
  const END = seg.frames;
  const V = B8V3;

  // ------------------------------------------------------------------ phases (master seconds of the owner's words)
  const decIn = [m(158.3), m(159.3)];
  const cxIn = m(V.cxIn);
  const mxIn = m(V.mxIn);
  const wipeF = Math.round(V.wipe * 60);
  const saveIn = m(200.35);
  const zipIn = m(206.8);

  // base December sheet camera (before the template): full -> festival list (layers unlocked)
  const decCam = camAt(f, [[decIn[1], FULL], [m(162.4), FULL], [m(163.4), LIST]]);
  // Christian template camera
  const cxCam = camAt(f, [[cxIn, T_FULL], [m(168.5), T_FULL], [m(168.92), T_SUN], [m(170.3), T_SUN], [m(170.95), T_XMAS], [m(174.2), T_XMAS],
    [m(176.4), T_XMAS], [m(177.05), T_HEAD], [m(178.95), T_HEAD], [m(179.5), T_STRIP], [m(181.5), T_STRIP], [m(182.3), T_FULL]]);
  // Muslim template camera (slow push while the voice names the month, so the full sheet is never a still)
  const mxCam = camAt(f, [[mxIn, T_FULL], [m(188.25), { ...T_FULL, z: 1.07 }], [m(188.95), T_HEAD], [m(190.3), T_HEAD], [m(190.75), T_MILAD], [m(191.95), T_MILAD],
    [m(192.5), T_FRI], [m(195.55), T_FRI], [m(196.2), T_HEAD], [m(197.95), T_HEAD], [m(198.55), T_FULL]]);

  const xs = 3; // December 2027 starts on a Wednesday
  const cxEdit: ThemeEdit = {
    labels: {
      5: typeU(f, m(V.sunType[0]), 16), 12: typeU(f, m(V.sunType[1]), 16), 19: typeU(f, m(V.sunType[2]), 16), 26: typeU(f, m(V.sunType[3]), 16),
      25: typeU(f, m(V.xmasType), 28), 24: typeU(f, m(V.eveType), 22), 31: typeU(f, m(V.watchType), 22),
    },
    pop: { 25: prog(f, m(V.xmasFest), 18) },
    header: typeU(f, m(V.cxHeadType), 66),
    sub: typeU(f, m(V.cxSubType), 98),
    sel: between(f, m(V.sunType[0]) - 6, m(170.2)) ? "d5" : between(f, m(V.xmasTap), m(172.4)) ? "d25" : between(f, m(V.eveType), m(173.6)) ? (f < m(V.watchType) ? "d24" : "d31")
      : between(f, m(V.cxHeadSel), m(179.0)) ? "header" : between(f, m(V.cxSubSel), m(181.6)) ? "sub" : null,
  };
  const ms = 0; // August 2027 starts on a Sunday
  const mxEdit: ThemeEdit = {
    labels: {
      15: typeU(f, m(V.miladType), 36),
      6: typeU(f, m(V.friType[0]), 16), 13: typeU(f, m(V.friType[1]), 16), 20: typeU(f, m(V.friType[2]), 16), 27: typeU(f, m(V.friType[3]), 16),
    },
    pop: { 15: prog(f, m(V.miladFest), 18) },
    hijri: typeU(f, m(V.hijriType), 40),
    header: typeU(f, m(V.mxHeadType), 56),
    sub: 1,
    sel: between(f, m(V.hijriSel), m(190.4)) ? "hijri" : between(f, m(V.miladTap) - 4, m(191.9)) ? "d15" : between(f, m(V.friType[0]) - 6, m(194.4)) ? "d6"
      : between(f, m(V.mxHeadSel), m(197.9)) ? "header" : null,
  };

  // ------------------------------------------------------------------ sheet rects
  const decIntro: Rect = { x: 1000, y: 200, w: 420, h: 560 };
  const augIntro: Rect = { x: 1450, y: 200, w: 420, h: 560 };
  const card: Rect = { ...CARD };
  const uIn = easeInOut(prog(f, decIn[0], decIn[1] - decIn[0]));
  const uSaveOut = easeInOut(prog(f, saveIn, 30));

  const decRect = f < decIn[1] ? lerpRect(decIntro, card, uIn) : card;
  const augRect = { ...augIntro, x: augIntro.x + 520 * uIn };
  const augOp = f < decIn[0] ? 1 : 1 - uIn;
  const introEnter = easeOut(prog(f, 0, 24));
  const cxWipe = easeInOut(prog(f, cxIn, wipeF));
  const mxWipe = easeInOut(prog(f, mxIn, wipeF));
  const mxRect: Rect = { ...card, x: card.x + 900 * uSaveOut };

  // tap rings on the sheet keep a constant screen size: scale 1 / (card scale)
  const cardScale = (cam: Cam) => (CARD.w / CANVAS.W) * cam.z;
  const thScale = (cam: Cam) => (CARD.w / TH.W) * cam.z;

  const decVisible = f < cxIn + wipeF + 1;
  const augVisible = f < decIn[1];
  const cxVisible = f >= cxIn && f < mxIn + wipeF + 1;
  const mxVisible = f >= mxIn && f < saveIn + 32;
  const c25 = cellC(xs, 25);
  const c15 = cellC(ms, 15);
  const c6 = cellC(ms, 6);
  const c5 = cellC(xs, 5);

  // ------------------------------------------------------------------ save-as-image phone (his real Part 1 stills)
  const phoneOn = f >= saveIn && f < zipIn + 30;
  const phoneOut = easeInOut(prog(f, zipIn, 24));
  const shot = f < m(202.2) ? "03_pixellab_save_as_image_menu.png" : f < m(204.3) ? "05_pixellab_dimensions_ultra_dropdown.png" : "06_pixellab_export_png_ultra_ready.png";
  const rings = [
    { at: m(201.45), p: shotPt(510, 294), light: true }, // "save as image"
    { at: m(202.53), p: shotPt(330, 849), light: true }, // format : png
    { at: m(203.97), p: shotPt(435, 1020), light: true }, // ultra
    { at: m(204.65), p: shotPt(384, 1506), light: false }, // SAVE TO GALLERY (dark button)
  ];

  return (
    <>
      {/* ---------------------------------------------------------------- left panels */}
      <Panel f={f} from={0} to={decIn[0]} kicker="UNIVERSAL CALENDAR · PRACTICAL" title="CUSTOM LAYER EDIT">
        <PanelRow f={f} at={m(153.38)} active={between(f, m(153.38), m(154.44))} done={f >= m(154.44)}>Christian · December</PanelRow>
        <PanelRow f={f} at={m(154.44)} active={f >= m(154.44)}>Muslim · August</PanelRow>
      </Panel>
      <Panel f={f} from={decIn[0]} to={mxIn + 6} kicker="CHRISTIAN · DECEMBER 2027" title="CHURCH CALENDAR">
        <PanelRow f={f} at={m(164.43)} active={between(f, m(164.43), m(168.3))} done={f >= m(168.3)} icon={<IconLock open />}>festival rows: unlocked</PanelRow>
        <PanelRow f={f} at={m(168.9)} active={between(f, m(168.9), m(176.46))} done={f >= m(176.46)}>
          Sunday · Christmas <ValueBadge f={f} at={m(174.4)}>25</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(176.8)} active={between(f, m(176.8), m(182.4))} done={f >= m(182.4)}>church name + John 3:16</PanelRow>
        <div style={{ height: 70, display: "flex", alignItems: "center" }}><Chip f={f} at={m(168.35)}>{SAMPLE_NOTE}</Chip></div>
      </Panel>
      <Panel f={f} from={mxIn + 6} to={saveIn} kicker="MUSLIM · AUGUST 2027" title="MASJID CALENDAR">
        <PanelRow f={f} at={m(189.56)} active={between(f, m(189.56), m(192.48))} done={f >= m(192.48)}>Hijri dates · Milad-un-Nabi</PanelRow>
        <PanelRow f={f} at={m(192.48)} active={between(f, m(192.48), m(196.22))} done={f >= m(196.22)}>
          Friday Jumma times <ValueBadge f={f} at={m(194.5)}>25</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(196.56)} active={between(f, m(196.56), m(198.49))} done={f >= m(198.49)}>masjid / organisation name</PanelRow>
        <div style={{ height: 70, display: "flex", alignItems: "center" }}><Chip f={f} at={m(184.2)}>{SAMPLE_NOTE}</Chip></div>
      </Panel>
      <Panel f={f} from={saveIn} to={zipIn} kicker="LAST STEP" title="SAVE AS IMAGE">
        <PanelRow f={f} at={m(201.23)} active={between(f, m(201.23), m(202.53))} done={f >= m(202.53)}>Save → save as image</PanelRow>
        <PanelRow f={f} at={m(202.53)} active={between(f, m(202.53), m(203.97))} done={f >= m(203.97)}>
          format <ValueBadge f={f} at={m(202.53)}>PNG</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(203.35)} active={between(f, m(203.97), m(205.41))} done={f >= m(205.41)}>
          dimensions <ValueBadge f={f} at={m(203.97)}>Ultra</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(205.41)} active={f >= m(205.41)}>4K print ready</PanelRow>
      </Panel>
      <Panel f={f} from={zipIn} to={END + 1} kicker="NO TIME TO EDIT?" title="4K PNG IN THE ZIP">
        <PanelRow f={f} at={m(208.55)} active={between(f, m(208.55), m(210.1))} done={f >= m(210.1)} icon={<IconFile label="ZIP" />}>print straight from the ZIP</PanelRow>
        <PanelRow f={f} at={m(210.1)} active={f >= m(210.1)}>6 PLP + 6 PNG · 2880 × 3840</PanelRow>
      </Panel>

      {/* ---------------------------------------------------------------- base sheets (intro + December before the template) */}
      {augVisible ? (
        <div style={{ opacity: f < decIn[0] ? introEnter : 1 }}>
          <SheetCard rect={augRect} cam={FULL} month="08" opacity={augOp} rot={1.2 * (1 - uIn)} />
        </div>
      ) : null}
      {decVisible ? (
        <div style={{ opacity: f < decIn[0] ? introEnter : 1 }}>
          <SheetCard rect={decRect} cam={f >= decIn[1] ? decCam : FULL} month="12" rot={-1.2 * (1 - uIn)}>
            <TapRing f={f} at={m(166.85)} x={1240} y={ROW_Y0 + 12} scale={1 / cardScale(decCam)} />
          </SheetCard>
        </div>
      ) : null}
      {f < decIn[0] ? (
        <>
          <SheetLabel x={decIntro.x + decIntro.w / 2} y={decIntro.y + decIntro.h + 26} f={f} at={m(153.38)} text="CHRISTIAN · DEC" />
          <SheetLabel x={augIntro.x + augIntro.w / 2} y={augIntro.y + augIntro.h + 26} f={f} at={m(154.44)} text="MUSLIM · AUG" />
        </>
      ) : null}

      {/* ---------------------------------------------------------------- v3: the themed sheets ARE the sheet face from the word onsets */}
      {cxVisible ? (
        <ThemeCard rect={card} cam={cxCam} kind="christian" edit={cxEdit} wipe={cxWipe} sweep={prog(f, m(182.35), 54)}>
          <TapRing f={f} at={m(V.sunType[0]) - 4} x={c5.x} y={c5.y} scale={1 / thScale(cxCam)} />
          <TapRing f={f} at={m(V.xmasTap)} x={c25.x} y={c25.y} scale={1 / thScale(cxCam)} />
          <TapRing f={f} at={m(V.cxHeadSel)} x={1180} y={680} scale={1 / thScale(cxCam)} />
          <TapRing f={f} at={m(V.cxSubSel)} x={420} y={1700} scale={1 / thScale(cxCam)} />
        </ThemeCard>
      ) : null}
      {mxVisible ? (
        <ThemeCard rect={mxRect} cam={mxCam} kind="muslim" edit={mxEdit} wipe={mxWipe} sweep={prog(f, m(198.6), 54)}>
          <TapRing f={f} at={m(V.hijriSel)} x={1200} y={712} scale={1 / thScale(mxCam)} />
          <TapRing f={f} at={m(V.miladTap)} x={c15.x} y={c15.y} scale={1 / thScale(mxCam)} />
          <TapRing f={f} at={m(V.friType[0]) - 4} x={c6.x} y={c6.y} scale={1 / thScale(mxCam)} />
          <TapRing f={f} at={m(V.mxHeadSel)} x={1200} y={680} scale={1 / thScale(mxCam)} />
        </ThemeCard>
      ) : null}
      {between(f, m(V.cxReady), mxIn + 4) ? <ReadyTag f={f} at={m(V.cxReady)} label="CHRISTIAN CALENDAR READY" /> : null}
      {between(f, m(V.mxReady), saveIn + 6) ? <ReadyTag f={f} at={m(V.mxReady)} label="MUSLIM CALENDAR READY" /> : null}

      {/* ---------------------------------------------------------------- Save as image on the phone */}
      {phoneOn ? (
        <div style={{ opacity: 1 - phoneOut, transform: `translateY(${120 * phoneOut}px)` }}>
          <PhoneChassis x={1392} y={548} tiltDeg={-16} tiltX={2} entryFrame={saveIn} entryDur={34} statusTone="dark" statusTime="10:31">
            <div style={{ position: "absolute", inset: 0, background: "#1B1B1B" }}>
              <Shot file={shot} />
              {rings.map((r, i) => <TapRing key={i} f={f} at={r.at} x={r.p.x} y={r.p.y} light={r.light} />)}
            </div>
          </PhoneChassis>
        </div>
      ) : null}

      {/* ---------------------------------------------------------------- the ZIP holds the 4K PNGs */}
      {f >= zipIn ? <ZipFan f={f} at={zipIn} fan={m(209.38)} badge={m(210.1)} /> : null}
    </>
  );
};

const SheetLabel: React.FC<{ x: number; y: number; f: number; at: number; text: string }> = ({ x, y, f, at, text }) => {
  if (f < at) return null;
  const u = easeOut(prog(f, at, 12));
  return (
    <div style={{ position: "absolute", left: x, top: y + 10 * (1 - u), transform: "translate(-50%, 0)", opacity: Math.min(1, u * 2), padding: "6px 18px 8px", borderRadius: 999,
      background: "#FFFFFF", boxShadow: `0 0 0 2.5px ${INK}, 3px 6px 12px rgba(17,17,20,0.14)`, fontFamily: F.uiTech, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: INK, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

/** a ZIP card (drawn) from which the real August and December sheets fan out, "4K PNG" value badge */
const ZipFan: React.FC<{ f: number; at: number; fan: number; badge: number }> = ({ f, at, fan, badge }) => {
  const u = easeOut(prog(f, at + 10, 20));
  const v = easeOut(prog(f, fan, 26));
  const cx = 1380;
  const sheets: Array<{ month: SheetMonth; dx: number; rot: number }> = [
    { month: "08", dx: -170, rot: -8 },
    { month: "12", dx: 170, rot: 8 },
  ];
  return (
    <>
      {sheets.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: cx - 165 + s.dx * v, top: 210 + 120 * (1 - v), width: 330, height: 440, opacity: v, transform: `rotate(${s.rot * v}deg)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 12, boxShadow: "0 2px 4px rgba(17,17,20,0.18), 12px 20px 24px rgba(17,17,20,0.16)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: CANVAS.W, height: CANVAS.H, transformOrigin: "0 0", transform: `scale(${330 / CANVAS.W})` }}>
              <SheetCanvas month={s.month} />
            </div>
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: cx - 150, top: 560 + 30 * (1 - u), width: 300, height: 230, opacity: u, borderRadius: 26, background: "linear-gradient(160deg, #FFFFFF, #E5E5EA)",
        boxShadow: `0 0 0 3px ${INK}, 0 3px 6px rgba(17,17,20,0.16), 14px 24px 30px rgba(17,17,20,0.16)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {/* zipper */}
        <div style={{ position: "absolute", left: 140, top: 0, width: 20, height: 120, background: `repeating-linear-gradient(180deg, ${INK} 0 8px, transparent 8px 14px)`, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 132, top: 116, width: 36, height: 30, borderRadius: 8, background: INK }} />
        <div style={{ marginTop: 120, fontFamily: F.heroWide, fontSize: 40, color: INK }}>.ZIP</div>
      </div>
      {f >= badge ? (
        <div style={{ position: "absolute", left: cx, top: 820, transform: "translate(-50%, 0)" }}>
          <span style={{ display: "inline-block", padding: "6px 24px 8px", borderRadius: 16, background: TURMERIC, boxShadow: `0 0 0 3px ${INK}, 4px 8px 14px rgba(17,17,20,0.18)`,
            fontFamily: F.uiTech, fontWeight: 700, fontSize: 44, color: INK, transform: `scale(${0.5 + 0.5 * easeOut(prog(f, badge, 14)) + 0.14 * Math.sin(Math.PI * clamp01((f - badge) / 14))})`, whiteSpace: "nowrap" }}>
            4K PNG · 2880 × 3840
          </span>
        </div>
      ) : null}
    </>
  );
};
