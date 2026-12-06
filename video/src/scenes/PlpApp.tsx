// Coded stand-ins for the phone apps in the owner's hands-on walkthrough (the recording has the face-cam burned into every
// clip and inpainting left smears, so the screens are drawn: PixelLab's own screen order, an archive manager for the ZIP).
// The UI is stylised, not recorded: the report says so. Inner coordinates are 360 x 800 (anchors below); the phone scales it.
import React from "react";
import { Img, staticFile } from "remotion";
import { C, F } from "../engine/tokens";
import { clamp01, easeOutExpo } from "../engine/motion";
import { Cursor, ThinPhone, type CursorKey } from "../engine/Glide";

export const MONTH_FILES = [
  "01_January", "02_February", "03_March", "04_April", "05_May", "06_June",
  "07_July", "08_August", "09_September", "10_October", "11_November", "12_December",
].map((m) => `assets/calendars/${m}_2880x3840.jpg`);
export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export type ScreenName =
  | "canvas" | "menu" | "picker" | "picker2" | "dialog" | "projects" | "savemenu" | "export" | "layers"
  | "zip" | "zipmenu" | "zippw" | "zipdone"
  | "r01" | "r02" | "r03" | "r03c" | "r04" | "r05" | "r06";   // r*: the owner's real phone screenshots (public/assets/tutorial/ui/sNN.png)
export const REAL_FILE: Record<string, string> = { r01: "s01", r02: "s02", r03: "s03", r03c: "s03c", r04: "s04", r05: "s05", r06: "s06" };
export type ScreenKey = { t: number; name: ScreenName };
export type CursorSpec = { t: number; to: string; tap?: boolean };
export type Highlight = { t0: number; t1: number; to: string; w?: number; h?: number };
export type AppSpec = {
  screens: ScreenKey[];
  image?: number; // month index shown on the PixelLab canvas
  cursor?: CursorSpec[];
  hl?: Highlight[];
  exportDim?: Array<{ t: number; v: string }>;
  layerHl?: Array<{ t0: number; t1: number; row: number }>;
  checked?: Array<{ t: number; rows: number[] }>; // picker2 rows that get ticked
  addedAt?: number; // the opened project shows in "my projects" from this time
  typed?: Array<{ t: number; n: number }>; // password dots
  cam?: Array<{ t: number; cx: number; cy: number; s: number }>; // camera on the 360 x 800 screen (centre + scale), eased between keys
  toast?: { t: number; text: string }; // "Saved to Gallery" style toast at the bottom of the screen
};

export const camAt = (cam: AppSpec["cam"], t: number): { cx: number; cy: number; s: number } => {
  if (!cam || !cam.length || t <= cam[0].t) return cam && cam.length ? { cx: cam[0].cx, cy: cam[0].cy, s: cam[0].s } : { cx: 180, cy: 400, s: 1 };
  for (let i = 1; i < cam.length; i++) {
    if (t < cam[i].t) {
      const a = cam[i - 1];
      const b = cam[i];
      const u = easeInOut(clamp01((t - a.t) / Math.max(0.05, b.t - a.t)));
      return { cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, s: a.s + (b.s - a.s) * u };
    }
  }
  const z = cam[cam.length - 1];
  return { cx: z.cx, cy: z.cy, s: z.s };
};
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

// anchors in the 360 x 800 screen: [x, y]
const rowY = (i: number) => 190 + 54.5 * i;
export const ANCHOR: Record<string, [number, number]> = {
  plus: [48, 68], save: [114, 68], share: [179, 68], quote: [245, 68], dots: [311, 68], layersBtn: [311, 105], myprojects: [40, 615],
  "m.export": [238, 214], "m.open": [238, 430],
  "sm.project": [150, 108], "sm.image": [150, 142],
  "p.folder": [180, rowY(2)], "p.jan": [180, rowY(0)], "p.feb": [180, rowY(1)], "p.mar": [180, rowY(2)],
  "d.only": [129, 442], "d.add": [254, 442],
  "pr.0": [180, 153], "pr.1": [180, 218], "pr.2": [180, 283],
  "e.format": [180, 367], "e.quality": [180, 410], "e.dim": [180, 459], "e.gallery": [128, 553], "e.share": [289, 553],
  "l.0": [100, 172], "l.1": [100, 248], "l.2": [100, 324], "l.3": [100, 400], "l.4": [100, 476], "l.5": [100, 552], "l.lock": [140, 248], "l.edit": [176, 248],
  "z.zip": [180, 305], "z.extract": [150, 328], "z.ok": [276, 464], "z.field": [180, 411],
};
/** "name" from the table, or "@x,y" = an explicit point in the 360 x 800 screen (used with the real screenshots). */
export const anchorOf = (name: string): [number, number] => {
  if (name.startsWith("@")) {
    const [x, y] = name.slice(1).split(",").map(Number);
    return [x, y];
  }
  return ANCHOR[name] ?? [180, 400];
};

const BAR = "#232326";
const BG = "#151517";
const TXT = "#EDEDED";
const DIM = "#9A9A9F";
const GREEN = C.appGreen;

const Icon: React.FC<{ d: string; size?: number; color?: string; stroke?: number; fill?: string }> = ({ d, size = 26, color = "#D8D8DC", stroke = 2.2, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const I = {
  plus: "M12 5V19 M5 12H19",
  save: "M5 3H16L20 7V21H5Z M8 3V8H15 M8 21V14H17V21",
  share: "M18 8A3 3 0 1 0 18 2A3 3 0 0 0 18 8Z M6 15A3 3 0 1 0 6 9A3 3 0 0 0 6 15Z M18 22A3 3 0 1 0 18 16A3 3 0 0 0 18 22Z M8.6 13.5L15.4 17.5 M15.4 6.5L8.6 10.5",
  quote: "M5 8H10V13C10 16 8 17 6 17 M14 8H19V13C19 16 17 17 15 17",
  dots: "M12 5.5V5.6 M12 12V12.1 M12 18.5V18.6",
  grid: "M4 4H20V20H4Z M4 12H20 M12 4V20 M4 8H20 M4 16H20 M8 4V20 M16 4V20",
  layers: "M12 3L22 8.5L12 14L2 8.5Z M2 12.5L12 18L22 12.5 M2 16L12 21.5L22 16",
  lock: "M6 11H18V21H6Z M8.5 11V8A3.5 3.5 0 0 1 15.5 8V11",
  edit: "M4 20H8L19 9L15 5L4 16Z M13 7L17 11",
  eye: "M2 12C5 6 9 5 12 5C15 5 19 6 22 12C19 18 15 19 12 19C9 19 5 18 2 12Z M12 15.2A3.2 3.2 0 1 0 12 8.8A3.2 3.2 0 0 0 12 15.2Z",
  eyeOff: "M3 3L21 21 M2 12C5 6 9 5 12 5 M22 12C19 18 15 19 12 19",
  trash: "M5 7H19 M9 7V4H15V7 M7 7L8 21H16L17 7",
  folder: "M3 6H10L12 8H21V19H3Z",
  up: "M12 19V6 M6 12L12 6L18 12",
  chev: "M6 9L12 15L18 9",
};

const Overlay: React.FC<{ since: number; t: number; dim?: number; children: React.ReactNode }> = ({ since, t, dim = 0.55, children }) => {
  const e = clamp01((t - since) / 0.16);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dim * e})` }} />
      <div style={{ position: "absolute", inset: 0, opacity: e, transform: `translateY(${(1 - easeOutExpo(e)) * 12}px)` }}>{children}</div>
    </>
  );
};

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; children: React.ReactNode; w?: number; align?: "left" | "center" }> = ({ x, y, size = 17, color = TXT, weight = 500, children, w, align = "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: F.ui, fontWeight: weight, fontSize: size, color, whiteSpace: "nowrap", textAlign: align, lineHeight: 1.2 }}>{children}</div>
);

// ---- PixelLab canvas -------------------------------------------------------------------------------------------------
const Canvas: React.FC<{ image: number }> = ({ image }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 800, background: BG }} />
    <div style={{ position: "absolute", left: 0, top: 28, width: 360, height: 98, background: BAR }} />
    {[["plus", 48], ["save", 114], ["share", 179], ["quote", 245], ["dots", 311]].map(([n, x]) => (
      <div key={n as string} style={{ position: "absolute", left: (x as number) - 13, top: 55 }}>
        <Icon d={I[n as keyof typeof I]} />
      </div>
    ))}
    <div style={{ position: "absolute", left: 247 - 13, top: 92 }}><Icon d={I.grid} size={24} /></div>
    <div style={{ position: "absolute", left: 311 - 13, top: 92 }}><Icon d={I.layers} size={24} /></div>
    <div style={{ position: "absolute", left: 14, top: 92, width: 44, height: 26, borderRadius: 13, background: "#3A3A3E" }} />
    <div style={{ position: "absolute", left: 10, top: 133, width: 340, height: 439, background: "#fff", overflow: "hidden" }}>
      <Img src={staticFile(MONTH_FILES[image])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 580, width: 360, height: 96, background: BAR }} />
    <div style={{ position: "absolute", left: 18, top: 592, width: 44, height: 44 }}><Icon d={I.folder} size={44} color="#EDEDED" fill="#EDEDED" /></div>
    <Txt x={14} y={646} size={14} color={TXT}>my projects</Txt>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: "absolute", left: 96 + i * 82, top: 592, width: 76, height: 64, background: "#fff", overflow: "hidden", border: "2px solid #333" }}>
        <Img src={staticFile(MONTH_FILES[i])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, top: 676, width: 360, height: 60, background: BG }} />
    {[36, 107, 180, 252, 324].map((x) => (
      <div key={x} style={{ position: "absolute", left: x - 16, top: 682, width: 32, height: 32, borderRadius: 8, border: "2px solid #8E8E93", opacity: 0.8 }} />
    ))}
    <div style={{ position: "absolute", left: 0, top: 744, width: 360, height: 56, background: "#000" }} />
    {[108, 180, 252].map((x, i) => (
      <div key={x} style={{ position: "absolute", left: x - 11, top: 762, width: 22, height: 22, borderRadius: i === 1 ? 11 : 4, background: "#BEBEC3", opacity: 0.7 }} />
    ))}
  </>
);

// ---- overlays --------------------------------------------------------------------------------------------------------
const MENU = ["image from gallery", "image from screen", "use image from camera", "export image", "image size", "contact us / report bug", "tutorials", "remove ads", "recover autosave", "open .plp file", "about", "exit"];
const MenuView: React.FC<{ since: number; t: number }> = ({ since, t }) => (
  <Overlay since={since} t={t} dim={0.1}>
    <div style={{ position: "absolute", left: 112, top: 86, width: 240, height: 440, background: "#ECECEF", boxShadow: "0 6px 18px rgba(0,0,0,0.5)" }}>
      {MENU.map((m, i) => (
        <div key={m} style={{ position: "absolute", left: 14, top: 8 + i * 36, fontFamily: F.ui, fontWeight: 500, fontSize: 16, color: "#1C1C1E", whiteSpace: "nowrap", lineHeight: "36px" }}>{m}</div>
      ))}
    </div>
  </Overlay>
);
const SaveMenu: React.FC<{ since: number; t: number }> = ({ since, t }) => (
  <Overlay since={since} t={t} dim={0.1}>
    <div style={{ position: "absolute", left: 60, top: 86, width: 190, height: 84, background: "#ECECEF", boxShadow: "0 6px 18px rgba(0,0,0,0.5)" }}>
      <Txt x={14} y={14} size={16} color="#1C1C1E">save project</Txt>
      <Txt x={14} y={48} size={16} color="#1C1C1E">save as image</Txt>
    </div>
  </Overlay>
);

/** a file name that has to fit the picker's width keeps its end (Jan-Jun / Jul-Dec tells the two folders apart): the middle becomes an ellipsis, like Android's own pickers */
const fit = (n: string, max: number) => (n.length <= max ? n : `${n.slice(0, Math.ceil((max - 1) / 2))}…${n.slice(n.length - Math.floor((max - 1) / 2))}`);
const FILES = [0, 1, 2, 3, 4, 5].map((i) => `AiTechApp_2027_${String(i + 1).padStart(2, "0")}_${MONTH_NAMES[i]}.plp`);
const Picker: React.FC<{ since: number; t: number; inside: boolean; ticks: number[] }> = ({ since, t, inside, ticks }) => (
  <Overlay since={since} t={t}>
    <div style={{ position: "absolute", left: 22, top: 56, width: 316, height: 652, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 52, background: "#2B2B2E" }} />
      <Txt x={18} y={14} size={17} weight={600} color="#fff">Open PixelLab project</Txt>
      <div style={{ position: "absolute", left: 14, top: 62, width: 26, height: 26 }}><Icon d={I.up} size={22} color="#6B6B70" /></div>
      <Txt x={48} y={66} size={15} color="#1C1C1E">{inside ? fit("/Download/AiTechApp_2027_Calendars_Jan-Jun_PLP", 32) : "/storage/emulated/0/Download"}</Txt>
      <div style={{ position: "absolute", left: 0, top: 96, width: "100%", height: 1, background: "#D8D8DC" }} />
      {(inside ? FILES : ["Telegram", "patches", "AiTechApp_2027_Calendars_Jan-Jun_PLP", "AiTechApp_2027_Calendars_Jul-Dec_PLP"]).map((n, i) => {
        const y = rowY(i) - 56 - 16;
        const ticked = inside && ticks.includes(i);
        return (
          <div key={n}>
            {ticked ? <div style={{ position: "absolute", left: 6, top: y - 14, width: 304, height: 42, background: "rgba(34,197,94,0.16)", borderRadius: 6 }} /> : null}
            <div style={{ position: "absolute", left: 16, top: y - 6, width: 24, height: 24 }}>
              <Icon d={I.folder} size={24} color={inside ? "#2B7BE4" : "#8E8E93"} fill={inside ? "#2B7BE4" : "#C8C8CC"} stroke={1} />
            </div>
            <Txt x={52} y={y - 4} size={inside ? 14 : 15} color="#1C1C1E">{fit(n, 29)}</Txt>
          </div>
        );
      })}
    </div>
  </Overlay>
);

const Dialog: React.FC<{ since: number; t: number; name: string }> = ({ since, t, name }) => (
  <Overlay since={since} t={t}>
    <div style={{ position: "absolute", left: 24, top: 290, width: 312, height: 184, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <Txt x={20} y={22} size={18} weight={700} color="#111114">opening project :</Txt>
      <Txt x={20} y={46} size={18} weight={700} color="#111114">{name}</Txt>
      <Txt x={20} y={88} size={17} weight={500} color="#111114">Do you want to add it to your</Txt>
      <Txt x={20} y={110} size={17} weight={500} color="#111114">projects as well ?</Txt>
      <Txt x={42} y={150} size={16} weight={700} color={GREEN}>OPEN ONLY</Txt>
      <Txt x={164} y={150} size={16} weight={700} color={GREEN}>OPEN AND ADD</Txt>
    </div>
  </Overlay>
);

const Projects: React.FC<{ since: number; t: number; added: boolean }> = ({ since, t, added }) => (
  <Overlay since={since} t={t} dim={0.6}>
    <div style={{ position: "absolute", left: 24, top: 82, width: 312, height: 620, background: "#F6F6F8", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 52, background: "#2B2B2E" }} />
      <Txt x={18} y={16} size={17} weight={700} color="#fff">my projects</Txt>
      {[2, 1, 0].filter((m) => added || m !== 2).map((m, i) => (
        <div key={m}>
          <div style={{ position: "absolute", left: 10, top: 62 + i * 65, width: 292, height: 62, background: "#fff", borderBottom: "1px solid #E3E3E7" }} />
          <div style={{ position: "absolute", left: 18, top: 68 + i * 65, width: 44, height: 50, overflow: "hidden" }}>
            <Img src={staticFile(MONTH_FILES[m])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <Txt x={74} y={76 + i * 65} size={14} weight={600} color="#1C1C1E">AiTechApp_2027_</Txt>
          <Txt x={74} y={94 + i * 65} size={14} weight={600} color="#1C1C1E">{MONTH_NAMES[m]}_Printable_Master1</Txt>
          <div style={{ position: "absolute", left: 238, top: 80 + i * 65 }}><Icon d={I.share} size={20} color="#6B6B70" /></div>
          <div style={{ position: "absolute", left: 272, top: 80 + i * 65 }}><Icon d={I.trash} size={20} color="#6B6B70" /></div>
        </div>
      ))}
    </div>
  </Overlay>
);

const Export: React.FC<{ since: number; t: number; dim: string }> = ({ since, t, dim }) => (
  <Overlay since={since} t={t}>
    <div style={{ position: "absolute", left: 22, top: 190, width: 316, height: 410, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <Txt x={18} y={14} size={18} weight={700} color="#111114">Quick share</Txt>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: 20 + i * 68, top: 52, width: 46, height: 46, borderRadius: 23, background: "#25252A" }} />
      ))}
      <Txt x={18} y={122} size={18} weight={700} color="#111114">Image format</Txt>
      <Txt x={18} y={170} size={18} weight={500} color="#111114">format :  png</Txt>
      <Txt x={18} y={214} size={18} weight={700} color="#111114">Quality</Txt>
      <Txt x={18} y={262} size={18} weight={500} color="#111114">dimensions :  {dim}</Txt>
      <Txt x={18} y={306} size={18} weight={700} color="#111114">Export image</Txt>
      <div style={{ position: "absolute", left: 14, top: 350, width: 152, height: 40, background: "#2B2B2E" }} />
      <div style={{ position: "absolute", left: 174, top: 350, width: 126, height: 40, background: "#2B2B2E" }} />
      <Txt x={14} y={360} size={15} weight={700} color="#fff" w={152} align="center">SAVE TO GALLERY</Txt>
      <Txt x={174} y={360} size={15} weight={700} color="#fff" w={126} align="center">SHARE</Txt>
    </div>
  </Overlay>
);

const LAYER_ROWS: Array<{ name: string; sub: string; art?: string }> = [
  { name: "Shop name", sub: "text  .  40 pt", art: "Jan_shop" },
  { name: "Customer logo", sub: "369 x 51 px", art: "Jan_footer" },
  { name: "ARTWORK / REPLACE", sub: "4K: 2784 x 880 px", art: "Jan_art" },
  { name: "Dates", sub: "70 images  .  156 texts", art: "Jan_grid" },
  { name: "Festival names", sub: "6 images  .  51 texts", art: "Jan_panel" },
  { name: "Month banner", sub: "6 images  .  6 texts", art: "Jan_header" },
];
const Layers: React.FC<{ since: number; t: number; hl: number }> = ({ since, t, hl }) => (
  <Overlay since={since} t={t} dim={0.08}>
    <div style={{ position: "absolute", left: 4, top: 132, width: 222, height: 560, background: "rgba(24,24,27,0.97)", boxShadow: "0 6px 18px rgba(0,0,0,0.5)" }}>
      {LAYER_ROWS.map((r, i) => (
        <div key={r.name} style={{ position: "absolute", left: 0, top: 6 + i * 76, width: "100%", height: 70, background: hl === i ? "rgba(255,121,0,0.20)" : "transparent", borderBottom: "1px solid #2E2E32" }}>
          <div style={{ position: "absolute", left: 6, top: 24, width: 10, height: 22, backgroundImage: "radial-gradient(#8E8E93 2px, transparent 2.5px)", backgroundSize: "10px 8px" }} />
          <div style={{ position: "absolute", left: 22, top: 10, width: 60, height: 50, background: "#fff", overflow: "hidden", border: "1px solid #444" }}>
            {r.art ? <Img src={staticFile(`assets/tutorial/${r.art}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} /> : null}
          </div>
          <Txt x={90} y={16} size={13} weight={700} color={TXT}>{r.name}</Txt>
          <Txt x={90} y={36} size={12} weight={500} color={DIM}>{r.sub}</Txt>
          <div style={{ position: "absolute", left: 182, top: 8 }}><Icon d={I.lock} size={18} color="#C9C9CE" /></div>
          <div style={{ position: "absolute", left: 182, top: 38 }}><Icon d={I.eye} size={18} color="#C9C9CE" /></div>
          <div style={{ position: "absolute", left: 152, top: 8 }}><Icon d={I.edit} size={18} color="#C9C9CE" /></div>
        </div>
      ))}
    </div>
  </Overlay>
);

// ---- archive manager (ZIP) -------------------------------------------------------------------------------------------
const Zip: React.FC<{ screen: ScreenName; since: number; t: number; dots: number }> = ({ screen, since, t, dots }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "#FFFFFF" }} />
    <div style={{ position: "absolute", left: 0, top: 28, width: 360, height: 60, background: "#2F4156" }} />
    <Txt x={18} y={46} size={20} weight={700} color="#fff">ZArchiver</Txt>
    <Txt x={18} y={104} size={14} color="#6B6B70">/storage/emulated/0/Download</Txt>
    {[
      ["Telegram", true, false],
      ["AiTechApp_2027_Calendars_Jul-Dec_PLP.zip", false, false],
      ["AiTechApp_2027_Calendars_Jan-Jun_PLP.zip", false, true],
    ].map(([n, folder, hot], i) => (
      <div key={n as string}>
        {hot ? <div style={{ position: "absolute", left: 0, top: 140 + i * 66, width: 360, height: 66, background: "rgba(255,121,0,0.14)" }} /> : null}
        <div style={{ position: "absolute", left: 14, top: 148 + i * 66, width: 38, height: 38 }}>
          <Icon d={I.folder} size={38} color={folder ? "#2B7BE4" : "#C98A00"} fill={folder ? "#2B7BE4" : "#FFC247"} stroke={1} />
        </div>
        <Txt x={64} y={152 + i * 66} size={13} weight={600} color="#1C1C1E">{(n as string).length > 30 ? (n as string).slice(0, 30) : (n as string)}</Txt>
        <Txt x={64} y={172 + i * 66} size={12} color="#8E8E93">{folder ? "folder" : "zip archive"}</Txt>
      </div>
    ))}
    {screen === "zipdone" ? (
      <Overlay since={since} t={t} dim={0}>
        <div style={{ position: "absolute", left: 0, top: 226, width: 360, height: 2, background: "transparent" }} />
        <div style={{ position: "absolute", left: 14, top: 352, width: 332, height: 220, background: "#F4F6FA", border: "1px solid #D8DCE6" }}>
          <Txt x={14} y={14} size={14} weight={700} color="#1C1C1E">AiTechApp_2027_Calendars_Jan-Jun_PLP</Txt>
          {FILES.map((n, i) => (
            <Txt key={n} x={14} y={44 + i * 26} size={13} color="#2B7BE4">{n}</Txt>
          ))}
        </div>
      </Overlay>
    ) : null}
    {screen === "zipmenu" ? (
      <Overlay since={since} t={t} dim={0.35}>
        <div style={{ position: "absolute", left: 30, top: 300, width: 300, height: 210, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
          {["Extract here", "Extract to ./AiTechApp_2027_Calendars_Jan-Jun_PLP/", "View archive", "Test archive"].map((m, i) => (
            <Txt key={m} x={18} y={18 + i * 46} size={i === 1 ? 12.5 : 16} weight={500} color="#1C1C1E">{m}</Txt>
          ))}
        </div>
      </Overlay>
    ) : null}
    {screen === "zippw" ? (
      <Overlay since={since} t={t} dim={0.45}>
        <div style={{ position: "absolute", left: 30, top: 330, width: 300, height: 170, background: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
          <Txt x={18} y={16} size={17} weight={700} color="#111114">Enter password</Txt>
          <div style={{ position: "absolute", left: 18, top: 62, width: 264, height: 38, border: "2px solid #2F4156", display: "flex", alignItems: "center", padding: "0 10px", boxSizing: "border-box", gap: 6 }}>
            {Array.from({ length: dots }).map((_, i) => (
              <div key={i} style={{ width: 8, height: 8, borderRadius: 4, background: "#111114" }} />
            ))}
          </div>
          <Txt x={150} y={126} size={15} weight={700} color="#2F4156">CANCEL</Txt>
          <Txt x={236} y={126} size={15} weight={700} color="#2F4156">OK</Txt>
        </div>
      </Overlay>
    ) : null}
  </>
);

// ---- real screenshots -------------------------------------------------------------------------------------------------
const RealShot: React.FC<{ name: string; opacity?: number }> = ({ name, opacity = 1 }) => (
  <Img src={staticFile(`assets/tutorial/ui/${REAL_FILE[name]}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 360, height: 800, opacity }} />
);
const Toast: React.FC<{ since: number; t: number; text: string }> = ({ since, t, text }) => {
  const dt = t - since;
  if (dt < 0 || dt > 2.8) return null;
  const e = clamp01(dt / 0.2) * clamp01((2.8 - dt) / 0.3);
  return (
    <div style={{ position: "absolute", left: 22, top: 668 + (1 - easeOutExpo(clamp01(dt / 0.25))) * 24, width: 316, height: 46, borderRadius: 23, background: "rgba(36,36,40,0.96)", opacity: e, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 6px 16px rgba(0,0,0,0.5)" }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: C.green, color: "#fff", fontSize: 15, fontWeight: 800, display: "grid", placeItems: "center", fontFamily: F.body }}>&#10003;</div>
      <span style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 15, color: "#fff" }}>{text}</span>
    </div>
  );
};

// ---- the phone with its screens, cursor and highlight rings ------------------------------------------------------------
const lastBefore = <T extends { t: number }>(arr: T[] | undefined, t: number): T | undefined => {
  let r: T | undefined;
  for (const a of arr ?? []) if (a.t <= t) r = a;
  return r;
};

export const AppPhone: React.FC<{ t: number; x: number; y: number; h: number; spec: AppSpec }> = ({ t, x, y, h, spec }) => {
  const k = h / 800;
  const w = Math.round(h * 0.45);
  const left = x - w / 2;
  const top = y - h / 2;
  const cur = lastBefore(spec.screens, t) ?? { t: 0, name: "canvas" as ScreenName };
  const prev = (() => {
    let r: ScreenKey | undefined;
    for (const sc of spec.screens) if (sc.t < cur.t) r = sc;
    return r;
  })();
  const name = cur.name;
  const isReal = name.startsWith("r0");
  const isZip = name.startsWith("zip");
  const dim = lastBefore(spec.exportDim, t)?.v ?? "normal";
  const checked = lastBefore(spec.checked, t)?.rows ?? [];
  const dots = lastBefore(spec.typed, t)?.n ?? 0;
  const layerHl = (spec.layerHl ?? []).find((l) => t >= l.t0 && t < l.t1)?.row ?? -1;
  const projAdded = spec.addedAt !== undefined && t >= spec.addedAt;
  const cam = camAt(spec.cam, t);
  const camT = `translate(${180 - cam.cx * cam.s}px, ${400 - cam.cy * cam.s}px) scale(${cam.s})`;
  const keys: CursorKey[] = (spec.cursor ?? []).map((c) => {
    const [ax, ay] = anchorOf(c.to);
    const cm = camAt(spec.cam, c.t);
    return { t: c.t, x: left + (180 + (ax - cm.cx) * cm.s) * k, y: top + (400 + (ay - cm.cy) * cm.s) * k, tap: c.tap };
  });
  const dialogName = "AiTechApp_2027_March_Pr...";
  const fade = clamp01((t - cur.t) / 0.18);
  return (
    <>
      <ThinPhone x={x} y={y} h={h}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 800, transform: `scale(${k})`, transformOrigin: "0 0" }}>
         <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 800, transform: camT, transformOrigin: "0 0" }}>
          {isReal ? (
            <>
              {prev && prev.name.startsWith("r0") && fade < 1 ? <RealShot name={prev.name} /> : null}
              <RealShot name={name} opacity={prev && prev.name.startsWith("r0") ? fade : 1} />
            </>
          ) : isZip ? (
            <Zip screen={name} since={cur.t} t={t} dots={dots} />
          ) : (
            <>
              <Canvas image={spec.image ?? 0} />
              {name === "menu" ? <MenuView since={cur.t} t={t} /> : null}
              {name === "savemenu" ? <SaveMenu since={cur.t} t={t} /> : null}
              {name === "picker" || name === "picker2" ? <Picker since={cur.t} t={t} inside={name === "picker2"} ticks={checked} /> : null}
              {name === "dialog" ? <Dialog since={cur.t} t={t} name={dialogName} /> : null}
              {name === "projects" ? <Projects since={cur.t} t={t} added={projAdded} /> : null}
              {name === "export" ? <Export since={cur.t} t={t} dim={dim} /> : null}
              {name === "layers" ? <Layers since={cur.t} t={t} hl={layerHl} /> : null}
            </>
          )}
          {(spec.hl ?? []).map((hl, i) => {
            if (t < hl.t0 || t > hl.t1) return null;
            const [ax, ay] = anchorOf(hl.to);
            const ww = hl.w ?? 130;
            const hh = hl.h ?? 44;
            const pulse = 0.5 + 0.5 * Math.sin((t - hl.t0) * 7);
            const e = clamp01((t - hl.t0) / 0.15) * clamp01((hl.t1 - t) / 0.15);
            return (
              <div key={i} style={{ position: "absolute", left: ax - ww / 2, top: ay - hh / 2, width: ww, height: hh, borderRadius: 10, border: `${3 / Math.max(1, cam.s * 0.7)}px solid ${C.accent}`, boxShadow: `0 0 ${10 + 10 * pulse}px rgba(255,121,0,${0.5 + 0.3 * pulse})`, opacity: e }} />
            );
          })}
         </div>
         {spec.toast ? <Toast since={spec.toast.t} t={t} text={spec.toast.text} /> : null}
        </div>
      </ThinPhone>
      <Cursor keys={keys} t={t} scale={1.0} />
    </>
  );
};
