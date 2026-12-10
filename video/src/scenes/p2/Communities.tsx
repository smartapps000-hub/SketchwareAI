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
import { ThemedSheet } from "./ThemeSheets";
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

export const Communities: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const m = (s: number) => segFrame(seg, s);
  const END = seg.frames;

  // ------------------------------------------------------------------ phases (master seconds of the owner's words)
  const decIn = [m(158.3), m(159.3)];
  const swap = [m(185.7), m(186.6)];
  const saveIn = m(200.35);
  const zipIn = m(206.8);

  // December (Christian)
  const decRows = rowPlans(CHRISTIAN_ROWS, [168.35, 169.25, 170.05, 170.85, 171.55, 172.3, 172.95].map(m), m(173.7));
  const decStrip: StripPlan = { selH: m(177.4), typeH: [m(177.8), m(178.85)], selS: m(179.05), typeS: [m(179.4), m(181.1)], logo: m(181.45) };
  const decCam = camAt(f, [[decIn[1], FULL], [m(162.4), FULL], [m(163.4), LIST], [m(176.0), LIST], [m(176.9), STRIP], [m(182.3), STRIP], [m(183.2), FULL]]);
  // August (Muslim)
  const augRows = rowPlans(MUSLIM_ROWS, [189.4, 190.0, 190.45, 190.8, 192.4, 193.0, 193.55].map(m), m(194.0));
  const augStrip: StripPlan = { selH: m(196.3), typeH: [m(196.6), m(197.35)], selS: m(197.45), typeS: [m(197.65), m(198.4)], logo: m(198.45) };
  const augCam = camAt(f, [[swap[1], FULL], [m(187.6), FULL], [m(188.4), LIST], [m(195.5), LIST], [m(196.2), STRIP], [m(198.6), STRIP], [m(199.3), FULL]]);

  // ------------------------------------------------------------------ sheet rects
  const decIntro: Rect = { x: 1000, y: 200, w: 420, h: 560 };
  const augIntro: Rect = { x: 1450, y: 200, w: 420, h: 560 };
  const card: Rect = { ...CARD };
  const uIn = easeInOut(prog(f, decIn[0], decIn[1] - decIn[0]));
  const uSwap = easeInOut(prog(f, swap[0], swap[1] - swap[0]));
  const uSaveOut = easeInOut(prog(f, saveIn, 30));

  const decRect = f < decIn[1] ? lerpRect(decIntro, card, uIn) : { ...card, y: card.y + 160 * uSwap, x: card.x - 60 * uSwap };
  const decOp = f < swap[0] ? 1 : 1 - uSwap;
  const augRect = f < decIn[0] ? augIntro : f < swap[0] ? { ...augIntro, x: augIntro.x + 520 * uIn } : { ...card, x: card.x + 760 * (1 - uSwap) + 900 * uSaveOut };
  const augOp = f < decIn[0] ? 1 : f < swap[0] ? 1 - uIn : 1;
  const introEnter = easeOut(prog(f, 0, 24));

  // tap rings on the sheet keep a constant screen size: scale 1 / (card scale)
  const cardScale = (cam: Cam) => (CARD.w / CANVAS.W) * cam.z;

  const decVisible = f < swap[1];
  const augVisible = f < decIn[0] || (f >= swap[0] && f < saveIn + 32);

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
      <Panel f={f} from={decIn[0]} to={swap[0] + 6} kicker="CHRISTIAN · DECEMBER 2027" title="CHURCH CALENDAR">
        <PanelRow f={f} at={m(164.43)} active={between(f, m(164.43), m(168.3))} done={f >= m(168.3)} icon={<IconLock open />}>festival rows: unlocked</PanelRow>
        <PanelRow f={f} at={m(168.9)} active={between(f, m(168.9), m(176.46))} done={f >= m(176.46)}>
          Sunday · Christmas <ValueBadge f={f} at={m(174.4)}>25</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(176.8)} active={between(f, m(176.8), m(183.13))} done={f >= m(183.13)}>church name + John 3:16</PanelRow>
        <div style={{ height: 70, display: "flex", alignItems: "center" }}><Chip f={f} at={m(168.35)}>{SAMPLE_NOTE}</Chip></div>
      </Panel>
      <Panel f={f} from={swap[0] + 6} to={saveIn} kicker="MUSLIM · AUGUST 2027" title="MASJID CALENDAR">
        <PanelRow f={f} at={m(189.56)} active={between(f, m(189.56), m(192.48))} done={f >= m(192.48)}>Hijri dates · Milad-un-Nabi</PanelRow>
        <PanelRow f={f} at={m(192.48)} active={between(f, m(192.48), m(196.22))} done={f >= m(196.22)}>
          Friday Jumma times <ValueBadge f={f} at={m(194.5)}>25</ValueBadge>
        </PanelRow>
        <PanelRow f={f} at={m(196.56)} active={between(f, m(196.56), m(199.37))} done={f >= m(199.37)}>masjid / organisation name</PanelRow>
        <div style={{ height: 70, display: "flex", alignItems: "center" }}><Chip f={f} at={m(189.4)}>{SAMPLE_NOTE}</Chip></div>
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

      {/* ---------------------------------------------------------------- sheets */}
      {augVisible ? (
        <div style={{ opacity: f < decIn[0] ? introEnter : 1 }}>
          <SheetCard rect={augRect} cam={f >= swap[0] ? augCam : FULL} month="08" opacity={augOp} rot={f >= swap[0] ? 0 : 1.2 * (1 - uIn)} sweep={prog(f, m(199.3), 54)}>
            {f >= swap[0] ? (
              <>
                <Rows f={f} plans={augRows} clearAt={m(194.0)} clearEnd={LIST_CLEAR_END["08"]} />
                <Strip f={f} p={augStrip} header={MUSLIM_HEADER} sub={MUSLIM_SUB} motif="crescent" />
                <TapRing f={f} at={augRows[0].start} x={1240} y={ROW_Y0 + 12} scale={1 / cardScale(augCam)} />
                <TapRing f={f} at={augStrip.selH} x={720} y={1756} scale={1 / cardScale(augCam)} />
              </>
            ) : null}
          </SheetCard>
        </div>
      ) : null}
      {decVisible ? (
        <div style={{ opacity: f < decIn[0] ? introEnter : 1 }}>
          <SheetCard rect={decRect} cam={f >= decIn[1] ? decCam : FULL} month="12" opacity={decOp} rot={-1.2 * (1 - uIn)} sweep={prog(f, m(183.2), 54)}>
            <Rows f={f} plans={decRows} clearAt={m(173.7)} clearEnd={LIST_CLEAR_END["12"]} />
            <Strip f={f} p={decStrip} header={CHRISTIAN_HEADER} sub={CHRISTIAN_SUB} motif="cross" />
            <TapRing f={f} at={m(166.85)} x={1240} y={ROW_Y0 + 12} scale={1 / cardScale(decCam)} />
            <TapRing f={f} at={decStrip.selH} x={720} y={1756} scale={1 / cardScale(decCam)} />
          </SheetCard>
        </div>
      ) : null}
      {f < decIn[0] ? (
        <>
          <SheetLabel x={decIntro.x + decIntro.w / 2} y={decIntro.y + decIntro.h + 26} f={f} at={m(153.38)} text="CHRISTIAN · DEC" />
          <SheetLabel x={augIntro.x + augIntro.w / 2} y={augIntro.y + augIntro.h + 26} f={f} at={m(154.44)} text="MUSLIM · AUG" />
        </>
      ) : null}
      {/* v2: after the text edits the sheet is restyled into the FULL community template (own banner art, colours, grid) */}
      {f >= m(183.6) && f < swap[1] ? <TemplateReveal rect={decRect} opacity={decOp} kind="christian" from={m(183.6)} dur={54} /> : null}
      {f >= m(199.55) && f < saveIn + 32 ? <TemplateReveal rect={augRect} opacity={augOp} kind="muslim" from={m(199.55)} dur={42} /> : null}
      {between(f, m(183.13), swap[0] + 4) ? <ReadyTag f={f} at={m(183.13)} label="CHRISTIAN CALENDAR READY" /> : null}
      {between(f, m(199.37), saveIn + 6) ? <ReadyTag f={f} at={m(199.37)} label="MUSLIM CALENDAR READY" /> : null}

      {/* ---------------------------------------------------------------- Save as image on the phone */}
      {phoneOn ? (
        <div style={{ opacity: 1 - phoneOut, transform: `translateY(${120 * phoneOut}px)` }}>
          <PhoneChassis x={1392} y={548} tiltDeg={-7} tiltX={2} entryFrame={saveIn} entryDur={34} statusTone="dark" statusTime="10:31">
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
