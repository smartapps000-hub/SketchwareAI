// Part 2 v2: two fully designed community calendar TEMPLATES drawn in code on the 1440 x 1920 sheet canvas (owner, 10 Dec 2026:
// "full Christian (December) and Muslim (August) calendar template B-rolls, not just text swaps"). They are what a church / masjid
// calendar can look like once the base layers are restyled: own banner art, colours, ornaments and a real month grid.
//   christian  church + steeple cross + Star of Bethlehem + pines under snow, burgundy / pine / antique-gold on cream, Sundays in
//              burgundy, Christmas Eve / Christmas Day / Watch Night, scripture strip (public-domain KJV John 3:16)
//   muslim     mosque with dome and two minarets under a crescent, emerald / teal / antique-gold on ivory with an eight-point-star
//              arabesque band, Fridays = Jummah, Milad-un-Nabi* (as per moon sighting), Hijri note
// Weekday maths only (Dec 1 2027 = Wednesday, Aug 1 2027 = Sunday); every text row is SAMPLE text (chip "SAMPLE TEXT · TYPE YOUR OWN" on the stage),
// nothing claims a panchangam / Hijri check. Original artwork only, no third-party image.
import React from "react";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { CHRISTIAN_HEADER, CHRISTIAN_SUB, MUSLIM_HEADER, MUSLIM_SUB } from "./EditKit";

export const THEME_W = 1440;
export const THEME_H = 1920;

const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------------------------------------ Christian banner
const Pine: React.FC<{ x: number; y: number; s: number; lights?: boolean }> = ({ x, y, s, lights = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={-6} width={18} height={30} fill="#4B2E1A" />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M0 ${-250 + i * 62} L${46 + i * 22} ${-170 + i * 62} H${-46 - i * 22} Z`} fill={i % 2 ? "#1B5742" : "#216B51"} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <path key={`s${i}`} d={`M0 ${-250 + i * 62} L${14 + i * 7} ${-228 + i * 62} Q0 ${-218 + i * 62} ${-14 - i * 7} ${-228 + i * 62} Z`} fill="#FFFFFF" opacity={0.95} />
    ))}
    {lights
      ? Array.from({ length: 13 }, (_, i) => {
          const row = Math.floor(i / 4);
          const px = (rnd(i, 3) - 0.5) * (50 + row * 34);
          return <circle key={i} cx={px} cy={-196 + row * 62 + rnd(i, 5) * 36} r={4.5} fill={["#FFD479", "#FF8A65", "#FFFFFF"][i % 3]} />;
        })
      : null}
    <path d="M0 -270 L7 -252 L26 -250 L12 -238 L16 -220 L0 -230 L-16 -220 L-12 -238 L-26 -250 L-7 -252 Z" fill="#FFD479" />
  </g>
);

const ChristianBanner: React.FC = () => (
  <svg width={THEME_W} height={640} viewBox="0 0 1440 640" style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <linearGradient id="cx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1838" /><stop offset="0.55" stopColor="#27427F" /><stop offset="1" stopColor="#6E86BE" /></linearGradient>
      <radialGradient id="cx-star" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF3C4" stopOpacity="0.95" /><stop offset="0.4" stopColor="#FFD479" stopOpacity="0.45" /><stop offset="1" stopColor="#FFD479" stopOpacity="0" /></radialGradient>
      <radialGradient id="cx-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFC857" stopOpacity="0.7" /><stop offset="1" stopColor="#FFC857" stopOpacity="0" /></radialGradient>
      <linearGradient id="cx-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A3" /><stop offset="1" stopColor="#F0A030" /></linearGradient>
    </defs>
    <rect width={1440} height={640} fill="url(#cx-sky)" />
    {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i, 1) * 1440} cy={rnd(i, 2) * 300} r={0.8 + rnd(i, 4) * 2} fill="#FFFFFF" opacity={0.35 + rnd(i, 6) * 0.6} />)}
    {/* Star of Bethlehem */}
    <circle cx={1120} cy={130} r={150} fill="url(#cx-star)" />
    <path d="M1120 50 L1134 112 L1196 130 L1134 148 L1120 210 L1106 148 L1044 130 L1106 112 Z" fill="#FFF3C4" />
    <path d="M1120 84 L1127 122 L1164 130 L1127 138 L1120 176 L1113 138 L1076 130 L1113 122 Z" fill="#FFFFFF" />
    {/* hills + snow */}
    <path d="M0 470 C200 410 420 470 640 430 S1100 400 1440 450 V640 H0Z" fill="#9FB1D6" opacity={0.55} />
    <path d="M0 520 C260 486 560 548 860 512 S1280 486 1440 520 V640 H0Z" fill="#F3F6FB" />
    <path d="M0 585 C300 560 700 610 1000 580 S1300 570 1440 590 V640 H0Z" fill="#DCE4F2" />
    {/* church */}
    <ellipse cx={650} cy={548} rx={330} ry={26} fill="#C3CFE6" opacity={0.7} />
    <rect x={430} y={340} width={440} height={204} fill="#F5EFE3" />
    <rect x={770} y={340} width={100} height={204} fill="#E0D6C2" />
    <path d="M404 348 L650 232 L896 348 L880 360 L650 252 L420 360 Z" fill="#2D3A66" />
    <path d="M404 348 L650 232 L896 348" fill="none" stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={334} y={226} width={106} height={318} fill="#F5EFE3" />
    <rect x={398} y={226} width={42} height={318} fill="#E0D6C2" />
    <path d="M322 232 L387 62 L452 232 Z" fill="#2D3A66" />
    <path d="M322 232 L387 62 L452 232" fill="none" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={382} y={8} width={10} height={64} rx={3} fill="#E8C25A" />
    <rect x={366} y={26} width={42} height={10} rx={3} fill="#E8C25A" />
    <path d="M360 306 V268 A27 27 0 0 1 414 268 V306 Z" fill="#17204A" />
    <circle cx={387} cy={292} r={9} fill="#E8C25A" />
    <path d="M360 410 V378 A27 27 0 0 1 414 378 V410 Z" fill="url(#cx-win)" />
    <path d="M387 352 V410 M360 384 H414" stroke="#7A4B12" strokeWidth={3} />
    {/* nave windows + door + rose window */}
    {[520, 780].map((x) => (
      <g key={x}>
        <path d={`M${x - 24} 440 V400 A24 24 0 0 1 ${x + 24} 400 V440 Z`} fill="url(#cx-win)" />
        <path d={`M${x} 376 V440 M${x - 24} 410 H${x + 24}`} stroke="#7A4B12" strokeWidth={3} />
      </g>
    ))}
    <circle cx={650} cy={500} r={150} fill="url(#cx-glow)" opacity={0.55} />
    <path d="M612 544 V470 A38 38 0 0 1 688 470 V544 Z" fill="#7B2A1E" />
    <path d="M650 432 V544" stroke="#4B170F" strokeWidth={3} />
    <circle cx={650} cy={318} r={30} fill="url(#cx-win)" stroke="#2D3A66" strokeWidth={5} />
    <path d="M650 288 V348 M620 318 H680 M629 297 L671 339 M671 297 L629 339" stroke="#7A4B12" strokeWidth={2.5} />
    <path d="M586 548 H714 L726 560 H574 Z" fill="#E4D9C4" />
    {/* pines */}
    <Pine x={150} y={560} s={1.05} />
    <Pine x={268} y={578} s={0.74} />
    <Pine x={1000} y={566} s={0.95} />
    <Pine x={1196} y={582} s={1.18} />
    <Pine x={1340} y={560} s={0.8} />
    {/* snowfall */}
    {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={rnd(i, 9) * 1440} cy={rnd(i, 11) * 600} r={1.6 + rnd(i, 13) * 3.2} fill="#FFFFFF" opacity={0.45 + rnd(i, 15) * 0.5} />)}
    <rect x={0} y={560} width={1440} height={80} fill="#F3F6FB" opacity={0} />
  </svg>
);

// ------------------------------------------------------------------------------------------------ Muslim banner
const Minaret: React.FC<{ x: number; h: number }> = ({ x, h }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-17} y={560 - h} width={34} height={h} fill="#0F6A5D" />
    <rect x={-17} y={560 - h} width={11} height={h} fill="#14897A" />
    <rect x={-28} y={560 - h + 70} width={56} height={13} rx={4} fill="#E8C25A" />
    <rect x={-28} y={560 - h + 150} width={56} height={13} rx={4} fill="#E8C25A" />
    <path d={`M-22 ${560 - h} Q0 ${560 - h - 70} 22 ${560 - h} Z`} fill="#E8C25A" />
    <path d={`M0 ${560 - h - 64} V${560 - h - 96}`} stroke="#E8C25A" strokeWidth={4} />
    <path d={`M7 ${560 - h - 96} A11 11 0 1 0 7 ${560 - h - 120} A8.5 8.5 0 1 1 7 ${560 - h - 96} Z`} fill="#F2D27A" />
    {[0, 1, 2].map((i) => <path key={i} d={`M-6 ${560 - h + 100 + i * 70} v-20 a6 6 0 0 1 12 0 v20 Z`} fill="#FFD479" />)}
  </g>
);

const MuslimBanner: React.FC = () => (
  <svg width={THEME_W} height={640} viewBox="0 0 1440 640" style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <linearGradient id="mx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06182A" /><stop offset="0.55" stopColor="#0E4A5E" /><stop offset="1" stopColor="#3C9C92" /></linearGradient>
      <radialGradient id="mx-moon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF3C4" stopOpacity="0.8" /><stop offset="1" stopColor="#FFF3C4" stopOpacity="0" /></radialGradient>
      <linearGradient id="mx-dome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7E3A1" /><stop offset="0.55" stopColor="#E0B955" /><stop offset="1" stopColor="#A67C1C" /></linearGradient>
      <linearGradient id="mx-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F7F78" /><stop offset="1" stopColor="#0A3A44" /></linearGradient>
    </defs>
    <rect width={1440} height={640} fill="url(#mx-sky)" />
    {Array.from({ length: 80 }, (_, i) => <circle key={i} cx={rnd(i, 21) * 1440} cy={rnd(i, 22) * 330} r={0.8 + rnd(i, 24) * 2.1} fill="#FFFFFF" opacity={0.3 + rnd(i, 26) * 0.65} />)}
    {/* crescent + star */}
    <circle cx={1150} cy={150} r={170} fill="url(#mx-moon)" />
    <path d="M1184 78 A78 78 0 1 0 1184 222 A62 62 0 1 1 1184 78 Z" fill="#F6E4A6" />
    <path d="M1238 112 L1246 134 L1269 136 L1251 150 L1257 172 L1238 159 L1219 172 L1225 150 L1207 136 L1230 134 Z" fill="#F6E4A6" />
    {/* ground, pool, reflection */}
    <rect x={0} y={560} width={1440} height={80} fill="#062B33" />
    <rect x={430} y={566} width={560} height={64} rx={8} fill="url(#mx-pool)" opacity={0.9} />
    <path d="M520 574 H900 M540 590 H880 M560 606 H860" stroke="#F6E4A6" strokeWidth={2} opacity={0.35} />
    {/* mosque */}
    <Minaret x={372} h={440} />
    <Minaret x={1068} h={440} />
    <rect x={470} y={410} width={500} height={152} fill="#0F6A5D" />
    <rect x={470} y={410} width={110} height={152} fill="#14897A" />
    <path d="M470 410 H970 V424 H470 Z" fill="#E8C25A" />
    {[510, 610, 710, 810, 910].map((x) => <path key={x} d={`M${x - 24} 562 V486 A24 24 0 0 1 ${x + 24} 486 V562 Z`} fill="#FFD479" opacity={0.92} />)}
    {[510, 610, 710, 810, 910].map((x) => <path key={`l${x}`} d={`M${x - 24} 562 V486 A24 24 0 0 1 ${x + 24} 486 V562 Z`} fill="none" stroke="#0A4A41" strokeWidth={5} />)}
    <path d="M560 410 C560 250 880 250 880 410 Z" fill="url(#mx-dome)" />
    <path d="M610 410 C612 300 700 270 760 292" fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.35} />
    <path d="M720 262 V196" stroke="#E8C25A" strokeWidth={6} />
    <path d="M730 196 A16 16 0 1 0 730 164 A12 12 0 1 1 730 196 Z" fill="#F2D27A" />
    {[{ x: 512, r: 58 }, { x: 928, r: 58 }].map((d) => <path key={d.x} d={`M${d.x - d.r} 410 C${d.x - d.r} 330 ${d.x + d.r} 330 ${d.x + d.r} 410 Z`} fill="url(#mx-dome)" />)}
    <rect x={0} y={560} width={1440} height={10} fill="#041C22" opacity={0.6} />
  </svg>
);

// ------------------------------------------------------------------------------------------------ v3 edit-in-place model
// (owner, 11 Dec 2026: "switch immediately to the full custom Christian / Muslim templates in lockstep with the narration"; the
// edit animation runs ON the themed sheet). Without `edit` the sheet is drawn finished (Montage uses it that way).
//   labels: day -> typed fraction 0..1 of that day's label (a day not listed has no label yet); a festival cell turns festive at 1
//   header / sub / hijri: typed fraction of the band name, the scripture / greeting strip, the band's Hijri subline
//   sel: the layer with the ink + turmeric selection keyline ("d<day>", "header", "sub", "hijri")
export type ThemeEdit = { labels?: Record<number, number>; header?: number; sub?: number; hijri?: number; sel?: string | null; pop?: Record<number, number> };
const typedText = (text: string, u: number | undefined) => (u === undefined ? text : text.slice(0, Math.round(text.length * Math.max(0, Math.min(1, u)))));
const Caret: React.FC<{ u: number | undefined; color: string; h: number }> = ({ u, color, h }) =>
  u !== undefined && u > 0 && u < 1 ? <span style={{ display: "inline-block", width: Math.max(3, h * 0.08), height: h, marginLeft: 3, verticalAlign: "-0.12em", background: color }} /> : null;
const SelBox: React.FC<{ on: boolean; inset?: number; r?: number }> = ({ on, inset = 4, r = 10 }) =>
  on ? <div style={{ position: "absolute", inset, borderRadius: r, boxShadow: "0 0 0 4px #111114, 0 0 0 9px rgba(229,165,0,0.85), 0 0 26px 10px rgba(229,165,0,0.35)", pointerEvents: "none" }} /> : null;

// ------------------------------------------------------------------------------------------------ the month grid
type DayInfo = { label?: string; tone?: "festival" | "worship" | "special" };
const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const Grid: React.FC<{ kind: "christian" | "muslim"; start: number; days: number; edit?: ThemeEdit }> = ({ kind, start, days, edit }) => {
  const xmas = kind === "christian";
  const accent = xmas ? "#7A1424" : "#0B6B58";
  const gold = "#B98A1E";
  const info = (d: number, dow: number): DayInfo => {
    if (xmas) {
      if (d === 24) return { label: "Christmas Eve", tone: "special" };
      if (d === 25) return { label: "Christmas Day", tone: "festival" };
      if (d === 31) return { label: "Watch Night", tone: "special" };
      if (dow === 0) return { label: "Sunday Worship", tone: "worship" };
      return {};
    }
    if (d === 15) return { label: "Milad-un-Nabi*", tone: "festival" };
    if (dow === 5) return { label: "Jumma 1:30 PM", tone: "worship" };
    return {};
  };
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < 35; i++) {
    const d = i - start + 1;
    const dow = i % 7;
    const real = d >= 1 && d <= days;
    const inf = real ? info(d, dow) : {};
    const lab = edit ? (edit.labels?.[d] ?? 0) : 1; // typed fraction of this day's label
    const festival = inf.tone === "festival" && lab >= 1;
    const special = inf.tone === "special" && lab > 0;
    const worship = inf.tone === "worship" && lab > 0;
    const pop = edit?.pop?.[d] ?? 0;
    const num = real ? String(d) : "";
    const numColor = festival ? "#FFFFFF" : worship || dow === 0 ? accent : "#1B1F2A";
    cells.push(
      <div key={i} style={{ position: "relative", borderRight: "1.5px solid rgba(17,17,20,0.14)", borderBottom: "1.5px solid rgba(17,17,20,0.14)", boxSizing: "border-box",
        background: festival ? (xmas ? "linear-gradient(160deg, #A21C32, #6E0E1F)" : "linear-gradient(160deg, #13806B, #0A5546)") : worship ? (xmas ? "#FBEFEF" : "#E9F5F0") : special ? (xmas ? "#FFF6DC" : "#FFF6DC") : real ? "#FFFFFF" : "#F1EEE6" }}>
        {real ? (
          <>
            <div style={{ position: "absolute", left: 14, top: 8, fontFamily: F.display, fontSize: 62, lineHeight: 1, color: numColor }}>{num}</div>
            {inf.label && lab > 0 ? (
              <div style={{ position: "absolute", left: 14, right: 8, bottom: 12, fontFamily: F.uiTech, fontWeight: 700, fontSize: 21, letterSpacing: 0.4, lineHeight: 1.05, color: festival ? "#FFE9A8" : accent }}>
                {typedText(inf.label, lab)}<Caret u={lab} color={accent} h={22} />
              </div>
            ) : null}
            {pop > 0 && pop < 1 ? <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: 0.55 * (1 - pop) }} /> : null}
            <SelBox on={edit?.sel === `d${d}`} />
            {festival ? (
              <svg width={46} height={46} viewBox="0 0 46 46" style={{ position: "absolute", right: 10, top: 10 }}>
                {xmas ? <path d="M23 3 L35 20 H29 L38 33 H26 V43 H20 V33 H8 L17 20 H11 Z" fill="#FFD479" /> : <path d="M28 6 A18 18 0 1 0 28 40 A14 14 0 1 1 28 6 Z" fill="#FFD479" />}
              </svg>
            ) : null}
            {special ? <div style={{ position: "absolute", right: 12, top: 14, width: 18, height: 18, borderRadius: "50%", background: gold }} /> : null}
          </>
        ) : null}
      </div>,
    );
  }
  return (
    <div style={{ position: "absolute", left: 40, top: 762, width: 1360, border: `3px solid ${accent}`, borderRadius: 18, overflow: "hidden", background: "#FFFFFF", boxShadow: "0 10px 24px rgba(17,17,20,0.14)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", background: accent }}>
        {DOW.map((d, i) => (
          <div key={d} style={{ textAlign: "center", padding: "12px 0 10px", fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: !xmas && i === 5 ? "#FFE9A8" : "#FFFFFF" }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridAutoRows: 148 }}>{cells}</div>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------ the sheets
export const ThemedSheet: React.FC<{ kind: "christian" | "muslim"; w?: number; edit?: ThemeEdit }> = ({ kind, w = THEME_W, edit }) => {
  const xmas = kind === "christian";
  const k = w / THEME_W;
  const band = xmas ? "linear-gradient(180deg, #8A1730, #5E0B1B)" : "linear-gradient(180deg, #0E7C69, #08493F)";
  const paper = xmas ? "#FBF6EC" : "#F7F2E3";
  const accent = xmas ? "#7A1424" : "#0B6B58";
  return (
    <div style={{ position: "relative", width: w, height: THEME_H * k, overflow: "hidden", background: paper }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: THEME_W, height: THEME_H, transformOrigin: "0 0", transform: `scale(${k})` }}>
        {xmas ? <ChristianBanner /> : <MuslimBanner />}
        {/* title band */}
        <div style={{ position: "absolute", left: 0, top: 640, width: THEME_W, height: 100, background: band, boxShadow: "inset 0 -6px 0 #E8C25A, inset 0 6px 0 #E8C25A" }}>
          {!xmas ? (
            <svg width={THEME_W} height={100} style={{ position: "absolute", inset: 0, opacity: 0.16 }}>
              <defs>
                <pattern id="mx-pat" width={50} height={50} patternUnits="userSpaceOnUse">
                  <rect x={9} y={9} width={32} height={32} fill="none" stroke="#F6E4A6" strokeWidth={2} />
                  <rect x={9} y={9} width={32} height={32} fill="none" stroke="#F6E4A6" strokeWidth={2} transform="rotate(45 25 25)" />
                </pattern>
              </defs>
              <rect width={THEME_W} height={100} fill="url(#mx-pat)" />
            </svg>
          ) : null}
          <div style={{ position: "absolute", left: 46, top: 8, fontFamily: F.heroWide, fontSize: 70, color: "#FFF3C4", letterSpacing: 3, lineHeight: "84px" }}>{xmas ? "DECEMBER 2027" : "AUGUST 2027"}</div>
          <div style={{ position: "absolute", right: 46, top: 18, textAlign: "right", fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: "#FFE9A8", lineHeight: 1.25, minWidth: 420 }}>
            <SelBox on={edit?.sel === "header"} inset={-8} />
            {typedText(xmas ? CHRISTIAN_HEADER : MUSLIM_HEADER, edit ? edit.header ?? 0 : undefined)}<Caret u={edit?.header} color="#FFE9A8" h={30} />
            {edit && !(edit.header ?? 0) ? <span style={{ opacity: 0.45 }}>{xmas ? "CHURCH NAME" : "MASJID NAME"}</span> : null}
            <div style={{ position: "relative", fontWeight: 500, fontSize: 22, letterSpacing: 2, color: "#FFFFFF", opacity: 0.9 }}>
              <SelBox on={edit?.sel === "hijri"} inset={-6} r={8} />
              {xmas ? "Advent · Christmas · Watch Night" : typedText("Hijri 1449 · Rabi I*", edit ? edit.hijri ?? 0 : undefined)}
              {!xmas ? <Caret u={edit?.hijri} color="#FFFFFF" h={22} /> : null}
              {!xmas && edit && !(edit.hijri ?? 0) ? <span style={{ opacity: 0.5 }}>Hijri dates</span> : null}
            </div>
          </div>
        </div>
        <Grid kind={kind} start={xmas ? 3 : 0} days={31} edit={edit} />
        {/* scripture / greeting strip */}
        <div style={{ position: "absolute", left: 40, top: 1660, width: 1360, height: 120, borderRadius: 16, background: "#FFFFFF", boxShadow: `inset 0 0 0 3px #E8C25A, 0 6px 16px rgba(17,17,20,0.12)`, display: "flex", alignItems: "center", gap: 26, padding: "0 34px", boxSizing: "border-box" }}>
          <svg width={64} height={64} viewBox="0 0 64 64" style={{ flex: "none" }}>
            {xmas ? <path d="M27 6 H37 V24 H56 V34 H37 V60 H27 V34 H8 V24 H27 Z" fill={accent} /> : <path d="M40 8 A26 26 0 1 0 40 56 A21 21 0 1 1 40 8 Z" fill={accent} />}
          </svg>
          <SelBox on={edit?.sel === "sub"} inset={-2} r={16} />
          <div style={{ fontFamily: F.story, fontStyle: "italic", fontWeight: 600, fontSize: 38, lineHeight: 1.2, color: "#1B1F2A" }}>
            {typedText(xmas ? CHRISTIAN_SUB : MUSLIM_SUB, edit ? edit.sub ?? 0 : undefined)}<Caret u={edit?.sub} color="#1B1F2A" h={38} />
            {edit && !(edit.sub ?? 0) ? <span style={{ opacity: 0.35 }}>{xmas ? "sub-header: Bible verse" : "sub-header: greeting"}</span> : null}
            <div style={{ fontFamily: F.uiTech, fontStyle: "normal", fontWeight: 600, fontSize: 21, letterSpacing: 2, color: accent, marginTop: 4 }}>{xmas ? "SAMPLE TEXT · TYPE YOUR OWN VERSE" : "* AS PER MOON SIGHTING · SAMPLE TEXT"}</div>
          </div>
        </div>
        {/* shop-strip style footer */}
        <div style={{ position: "absolute", left: 0, top: 1810, width: THEME_W, height: 110, background: band, boxShadow: "inset 0 5px 0 #E8C25A", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 52px", boxSizing: "border-box" }}>
          <div style={{ fontFamily: F.heroWide, fontSize: 40, letterSpacing: 1.5, color: "#FFF3C4", whiteSpace: "nowrap" }}>{xmas ? "YOUR CHURCH / ORGANISATION NAME HERE" : "YOUR MASJID / ORGANISATION NAME HERE"}</div>
          <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: "#FFFFFF", opacity: 0.85 }}>aitechapp.in</div>
        </div>
      </div>
    </div>
  );
};
