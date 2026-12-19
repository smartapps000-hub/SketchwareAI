// The phone of the tutorial scenes, drawn in code (no screen recording exists yet; owner's rule: never an imitation presented as a recording).
//  * Phone body: 86 % of the 1080 canvas high, glossy black bezel, notch dot.
//  * Screen: a generic mobile editor in the look of the tutorial's tool, with NO third-party logo: top bar (back, project, undo / redo, save), the
//    COMPLETE 2027 Christian calendar page (header art, both months' dates, readings, footer) taken from the supplied .plp file's own preview
//    with the real header artwork on top, inside-screen zoom and pan, a Layers sheet with lock icons that scrolls, a file list for the ZIP, a
//    six-sheet grid, and a file-info card. The page is the file's 204 x 272 px preview scaled up (small text is soft: that is the source),
//    the header art is the file's full-resolution picture.
//  * Taps: a fingertip travels to the named hotspot and presses; the ripple lands TAP_DELAY 200 ms after the voice instruction (assemble.py
//    decides the frames, this file only draws them).
// A small label under the phone says what it is: "illustrative UI, page from the supplied file".
import React from "react";
import { Img, staticFile } from "remotion";
import { C, F } from "./tokens";
import { clamp01, easeInOutCubic, easeOutExpo } from "./motion";

export const PSCREEN = { w: 400, h: 889 };   // v1.7.0: 1080 x 2400 (0.45), the proportion of the owner's real phone screenshots
const BEZEL = 14;
export const PHONE_BOX = { w: PSCREEN.w + BEZEL * 2, h: PSCREEN.h + BEZEL * 2 };
export const PHONE_SCALE = 930 / PHONE_BOX.h;
export const PHONE_PX = { w: PHONE_BOX.w * PHONE_SCALE, h: 930 };

export type TapInfo = { target: string; word_f: number; tap_f: number };
/** v2.0.0: a visual-only hint locked to a spoken word. `ring` = a pulsing ring on a control (HOT), `warn` / `ok` / `info` = a red wobbling / green / orange box on a region of the page (REGION) or, for `row2`, on the header-artwork row of the layers panel. */
export type HintInfo = { target: string; kind: "ring" | "warn" | "ok" | "info"; start_f: number; end_f: number };
export type PhoneCfg = { view: "files" | "editor" | "sheets"; zoom?: number; focus?: string; panel?: string; info?: boolean };
export type SlotInfo = { role: string; x: number; y: number; size: number; chars: number };

/** Hotspots in screen px (400 x 860). */
const HOT: Record<string, [number, number]> = {
  // the home-screen folder (ZArchiver icon; PixelLab's is APP_PL), the code-drawn file list, and the REAL PixelLab toolbar / tray / tool bar (x 0.3704 of the 1080 px screenshots)
  app: [160, 329], zip: [170, 236], extract: [210, 372], open: [46, 678], file: [178, 678], layers: [346, 122], lock: [156, 167], row: [96, 256], keyboard: [200, 700],
  font: [118, 772], color: [200, 772], gallery: [54, 76], crop: [281, 772], save: [128, 76], saveas: [193, 159], png: [141, 607],
  lock2: [157, 253],   // v2.0.0: the lock of the HEADER ARTWORK row (the second row of the real layers panel: the picture thumbnail), not the transparent first layer
};
const APP_PL: [number, number] = [237, 329];   // the PixelLab icon in the same home-screen folder
const K = 400 / 1080;                          // screenshot px -> screen px
const CANVAS = { top: 386 * K, bot: 1728 * K };  // the real canvas rows between the toolbar and the "my projects" tray
const PL = (f: string) => staticFile(`captures/pixellab/${f}`);
const FOCUS: Record<string, [number, number]> = { center: [0.5, 0.52], photo: [0.5, 0.55], header: [0.5, 0.22], top: [0.5, 0.3] };
const PAGE = { w: 366, h: 488 };   // the page at zoom 1 (3:4), filling the real canvas
/** Regions of the calendar page as fractions [x, y, w, h] of the 960 x 1280 sheet (read from christian_01.jpg): header art, the two months' dates, the centre box (church name and details), the footer name. */
const REGION: Record<string, [number, number, number, number][]> = {
  header: [[0.02, 0.07, 0.96, 0.36]],
  dates: [[0.06, 0.48, 0.35, 0.38], [0.6, 0.48, 0.33, 0.38]],
  center: [[0.4, 0.49, 0.2, 0.36]],
  footer: [[0.12, 0.87, 0.76, 0.07]],
};
const HINT_COLOR = { warn: "#E5484D", ok: "#16A34A", info: "#FF7900" } as const;
/** The 2nd row of the real layers panel (the header-artwork picture), as fractions of the 592 x 1590 screenshot. */
const ROW2 = { x: 17 / 592, y: 234 / 1590, w: 563 / 592, h: 210 / 1590 };
const LOCK2 = { x: 374 / 592, y: 238 / 1590, w: 100 / 592, h: 98 / 1590 };
const MONTHS = ["Jan - Feb", "Mar - Apr", "May - Jun", "Jul - Aug", "Sep - Oct", "Nov - Dec"];

const Icon: React.FC<{ d: string; size?: number; color?: string; stroke?: number; fill?: string }> = ({ d, size = 26, color = "#F5F5F7", stroke = 2.2, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const I = {
  back: "M15 5 L8 12 L15 19", undo: "M9 7 L4 12 L9 17 M4 12 H14 a5 5 0 0 1 0 10 H11", redo: "M15 7 L20 12 L15 17 M20 12 H10 a5 5 0 0 0 0 10 H13",
  layers: "M12 3 L3 8 L12 13 L21 8 Z M3 13 L12 18 L21 13", lock: "M7 11 V8 a5 5 0 0 1 10 0 V11 M5 11 H19 V20 H5 Z", unlock: "M7 11 V8 a5 5 0 0 1 9.5 -2 M5 11 H19 V20 H5 Z",
  save: "M5 4 H16 L20 8 V20 H5 Z M8 4 V9 H15 V4 M8 20 V14 H17 V20", folder: "M3 6 H10 L12 8 H21 V19 H3 Z", text: "M5 6 V4 H19 V6 M12 4 V20 M9 20 H15", image: "M4 5 H20 V19 H4 Z M4 16 L9 11 L14 16 L17 13 L20 16",
  crop: "M7 3 V17 H21 M3 7 H17 V21", check: "M5 12 L10 17 L19 7", file: "M6 3 H14 L19 8 V21 H6 Z M14 3 V8 H19", zip: "M6 3 H18 V21 H6 Z M12 3 V8 M10 8 H14 M10 11 H14 M10 14 H14",
};

const Row: React.FC<{ y: number; title: string; sub?: string; icon: string; sel?: boolean; tag?: string }> = ({ y, title, sub, icon, sel, tag }) => (
  <div style={{ position: "absolute", left: 14, right: 14, top: y, height: 64, borderRadius: 14, background: sel ? "rgba(255,121,0,0.20)" : "rgba(255,255,255,0.05)", border: sel ? "1.5px solid #FF7900" : "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 12, padding: "0 12px" }}>
    <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,0.08)", display: "grid", placeItems: "center" }}><Icon d={icon} size={24} /></div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 15, color: "#F5F5F7", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
      {sub ? <div style={{ fontFamily: F.ui, fontWeight: 500, fontSize: 12, color: "#A1A1AA", marginTop: 3 }}>{sub}</div> : null}
    </div>
    {tag ? <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 11, letterSpacing: 1, color: "#FFC247", border: "1px solid rgba(255,194,71,0.5)", borderRadius: 6, padding: "2px 6px" }}>{tag}</div> : null}
  </div>
);

const TopBar: React.FC<{ title: string; sub?: string; mode: "files" | "editor" }> = ({ title, sub, mode }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 80, background: "#141416", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
    <div style={{ position: "absolute", left: 14, top: 26, display: "flex", alignItems: "center", gap: 8 }}><Icon d={I.back} size={26} /></div>
    <div style={{ position: "absolute", left: 52, top: 18, right: mode === "editor" ? 164 : 56 }}>
      <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 15, color: "#F5F5F7", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</div>
      {sub ? <div style={{ fontFamily: F.ui, fontWeight: 500, fontSize: 12, color: "#A1A1AA", marginTop: 3 }}>{sub}</div> : null}
    </div>
    {mode === "editor" ? (
      <div style={{ position: "absolute", right: 14, top: 26, display: "flex", gap: 16, alignItems: "center" }}>
        <Icon d={I.undo} size={24} /><Icon d={I.redo} size={24} /><Icon d={I.folder} size={24} /><Icon d={I.save} size={24} color="#FFC247" />
      </div>
    ) : (
      <div style={{ position: "absolute", right: 14, top: 28 }}><Icon d={I.folder} size={24} /></div>
    )}
  </div>
);

const LAYER_ROWS: [string, string, boolean][] = [
  ["Header artwork", "picture · locked", true], ["Church name", "text · middle box", false], ["Photo box", "picture", false], ["Pastor name", "text", false],
  ["Church address", "text", false], ["Phone number", "text", false], ["Church name", "text · footer", false], ["Footer strip", "text", false],
  ["Reading note", "text", false], ["Source line", "text", false], ["27", "date · Jan", false], ["26", "date · Jan", false], ["25", "date · Jan", false], ["24", "date · Jan", false],
];

export const PhoneScreen: React.FC<{ cfg: PhoneCfg; frame: number; start: number; end: number; taps: TapInfo[]; hints?: HintInfo[]; slots?: SlotInfo[]; container?: { w: number; h: number } }> = ({ cfg, frame, start, end, taps, hints = [], slots, container }) => {
  const done = taps.filter((t) => frame >= t.tap_f);
  const has = (name: string) => done.some((t) => t.target === name);
  const since = (name: string) => { const t = done.find((x) => x.target === name); return t ? frame - t.tap_f : -1; };
  const u = clamp01((frame - start) / Math.max(1, end - start));
  const page = (n: number) => staticFile(`plp-pages/christian_0${n}.jpg`);
  const panelOpen = cfg.panel === "layers" && (has("layers") || cfg.view === "editor" && taps.every((t) => t.target !== "layers"));
  const panelU = cfg.panel === "layers" ? (has("layers") ? easeOutExpo(since("layers") / 22) : taps.some((t) => t.target === "layers") ? 0 : easeOutExpo((frame - start) / 30)) : 0;

  let body: React.ReactNode = null;
  if (cfg.view === "files") {
    const extracted = has("extract");
    const menu = has("zip") && !extracted;
    const homeUntil = taps.some((t) => t.target === "app") && !has("app");
    body = (
      <>
        <TopBar title={extracted ? "Calendars_2027" : "Downloads"} sub={extracted ? "6 items · extracted" : "Files · 23 items"} mode="files" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 80, bottom: 0 }}>
          {extracted ? (
            <>
              {MONTHS.map((m, i) => <Row key={m} y={14 + i * 72} title={`AiTechApp_2027_Christian_0${i + 1}_${m.replace(" - ", "_")}_V5.plp`} sub={`${m} · editable project`} icon={I.file} tag="PLP" sel={i === 0 && since("extract") > 40} />)}
            </>
          ) : (
            <>
              <Row y={14} title="Christian_Calendars_2027.zip" sub="ZIP · 6 projects" icon={I.zip} sel={has("zip")} tag="ZIP" />
              <Row y={86} title="church_photo_01.jpg" sub="JPG · 2.4 MB" icon={I.image} />
              <Row y={158} title="bible_readings_2027.pdf" sub="PDF · 1.1 MB" icon={I.file} />
              <Row y={230} title="price_quote.png" sub="PNG · 0.4 MB" icon={I.image} />
            </>
          )}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, background: "#141416", borderTop: "1px solid rgba(255,255,255,0.07)", display: "flex", justifyContent: "space-around", alignItems: "center" }}>
            {["Copy", "Move", "Share", "Delete"].map((n) => <span key={n} style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 12, color: "#A1A1AA" }}>{n}</span>)}
          </div>
          {menu ? (
            <div style={{ position: "absolute", left: 96, top: 90, width: 250, borderRadius: 16, background: "#26262B", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 18px 40px rgba(0,0,0,0.55)", padding: 8, opacity: clamp01(since("zip") / 6), scale: `${0.85 + 0.15 * easeOutExpo(since("zip") / 10)}`, transformOrigin: "20% 0%" }}>
              {["Open", "Extract here", "Extract to…", "Share"].map((t, i) => (
                <div key={t} style={{ padding: "11px 14px", borderRadius: 10, fontFamily: F.ui, fontWeight: 600, fontSize: 16, color: i === 1 ? "#0B0B0D" : "#F5F5F7", background: i === 1 ? "linear-gradient(135deg,#FF7900,#FFC247)" : "transparent" }}>{t}</div>
              ))}
            </div>
          ) : null}
        </div>
        {homeUntil ? <Img src={PL("home_folder.jpg")} style={{ position: "absolute", left: 0, top: 0, width: PSCREEN.w, height: PSCREEN.h }} /> : null}
      </>
    );
  } else if (cfg.view === "sheets") {
    const active = Math.min(5, Math.floor(u * 6));
    body = (
      <>
        <TopBar title="My projects" sub="6 designs · Christian 2027" mode="files" />
        <div style={{ position: "absolute", left: 14, right: 14, top: 92, bottom: 8, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(3, 1fr)", gap: 6 }}>
          {[1, 2, 3, 4, 5, 6].map((n, i) => (
            <div key={n} style={{ opacity: i === active ? 1 : 0.7, scale: i === active ? "1.03" : "1", display: "flex", flexDirection: "column", alignItems: "center", minHeight: 0 }}>
              <div style={{ flex: 1, minHeight: 0, aspectRatio: "3 / 4", borderRadius: 10, overflow: "hidden", background: "#fff", outline: i === active ? "3px solid #FF7900" : "1px solid rgba(255,255,255,0.12)", position: "relative" }}>
                <Img src={page(n)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                {i <= active ? <div style={{ position: "absolute", right: 6, top: 6, width: 24, height: 24, borderRadius: 12, background: "#16A34A", display: "grid", placeItems: "center" }}><Icon d={I.check} size={15} stroke={3} /></div> : null}
              </div>
              <div style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 12, color: "#F5F5F7", textAlign: "center", marginTop: 3, height: 16 }}>{MONTHS[i]}</div>
            </div>
          ))}
        </div>
      </>
    );
  } else {
    // editor (v1.7.0): the REAL PixelLab toolbar, tray and tool bar (the owner's own phone screenshots, staged by scripts/make-pixellab-frames.py) around
    // the complete Christian page on the real white canvas; the real layers panel slides in from the left; the real save-as popup and export card appear
    // on the taps. Before the first "open the app" tap the screen is the owner's real home-screen folder. Taps are choreography on real stills.
    const z0 = cfg.zoom ?? 1;
    const zIn = easeInOutCubic((frame - start - 8) / 36);
    const z = 1 + (z0 - 1) * zIn;
    const [fx, fy] = FOCUS[cfg.focus ?? "center"] ?? FOCUS.center;
    const fyEff = 0.5 + (fy - 0.5) * zIn;
    const fxEff = 0.5 + (fx - 0.5) * zIn;
    const cvH = CANVAS.bot - CANVAS.top;
    const pw = PAGE.w * z, ph = PAGE.h * z;
    const px = PSCREEN.w / 2 - fxEff * pw, py = cvH / 2 - fyEff * ph;
    const selected = has("row") || has("keyboard") || has("lock");
    const slot = slots?.find((s) => s.role === (cfg.focus === "photo" ? "photo_line_1" : cfg.focus === "header" ? "none" : "church_name"));
    const sel = slot && container && selected ? { x: (slot.x - 4) / container.w, y: (slot.y - 3) / container.h, w: (slot.chars * slot.size * 0.5 + 8) / container.w, h: (slot.size * 1.6) / container.h } : null;
    const homeFirst = taps.some((t) => t.target === "app") && !has("app");   // the home-screen folder shows until the app is opened
    const showHome = homeFirst || (taps.some((t) => t.target === "app") && frame < start + 4);
    const dialogs = !!cfg.info && u <= 0.62;
    // v2.0.0: the format dialogs SWAP instantly (the v1.9.0 cross-fade laid "jpg (no transparency)" over "png" and printed doubled letters, "transppggncys"): at most ONE dialog picture is
    // ever on the screen, the png card replaces the jpg card on the very frame of the tap
    const showPng = dialogs && has("png");
    const showJpg = dialogs && has("saveas") && !showPng;
    const jpgK = showJpg ? clamp01(since("saveas") / 8) : 0;
    const pngK = showPng ? 1 : 0;
    const menuK = !cfg.info && has("save") && !has("saveas") ? easeOutExpo(since("save") / 10) : 0;
    const dlgW = 986 * K, dlgL = 47 * K;
    body = (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: CANVAS.top, height: cvH, overflow: "hidden", background: "#FAFAFA" }}>
          <div style={{ position: "absolute", left: px, top: py, width: pw, height: ph, boxShadow: "0 2px 10px rgba(0,0,0,0.25)", background: "#fff" }}>
            <Img src={page(1)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {sel ? <div style={{ position: "absolute", left: `${sel.x * 100}%`, top: `${sel.y * 100}%`, width: `${sel.w * 100}%`, height: `${sel.h * 100}%`, border: "2px dashed #FF7900", background: "rgba(255,121,0,0.10)", borderRadius: 3 }} /> : null}
            {has("lock") ? <div style={{ position: "absolute", left: "2%", top: "13%", width: "96%", height: "27%", border: "2.5px solid #FFC247", background: "rgba(255,194,71,0.12)", borderRadius: 3 }} /> : null}
            {hints.filter((h): h is HintInfo & { kind: "warn" | "ok" | "info" } => h.kind !== "ring" && !!REGION[h.target] && frame >= h.start_f && frame < h.end_f).map((h, n) => {
              const a = clamp01((frame - h.start_f) / 6) * (1 - clamp01((frame - (h.end_f - 8)) / 8));
              const wob = h.kind === "warn" ? Math.sin((frame - h.start_f) * 0.85) * 3.2 * (1 - clamp01((frame - h.start_f) / 150)) + Math.sin((frame - h.start_f) * 0.85) * 1.2 : 0;
              const col = HINT_COLOR[h.kind];
              return REGION[h.target].map((r, k) => (
                <div key={`${n}-${k}`} style={{ position: "absolute", left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%`, border: `3px ${h.kind === "info" ? "dashed" : "solid"} ${col}`, background: `${col}22`, borderRadius: 6, opacity: a, translate: `${wob}px 0px`, boxShadow: h.kind === "ok" ? "0 0 0 3px rgba(22,163,74,0.18)" : undefined }}>
                  {h.kind === "ok" && k === 0 ? <div style={{ position: "absolute", right: 4, top: 4, width: 30, height: 30, borderRadius: 15, background: "#16A34A", display: "grid", placeItems: "center" }}><Icon d={I.lock} size={18} stroke={2.6} /></div> : null}
                </div>
              ));
            })}
          </div>
        </div>
        <Img src={PL("chrome.png")} style={{ position: "absolute", left: 0, top: 0, width: PSCREEN.w, height: PSCREEN.h }} />
        {panelU > 0.01 ? (
          <div style={{ position: "absolute", left: -(1 - panelU) * 230, top: 396 * K, width: 592 * K, height: 1590 * K, boxShadow: "6px 0 18px rgba(0,0,0,0.35)" }}>
            <Img src={PL("layers_panel.png")} style={{ width: "100%", height: "100%", display: "block" }} />
            {hints.filter((h) => h.target === "row2" && frame >= h.start_f && frame < h.end_f).map((h, n) => {
              const a = clamp01((frame - h.start_f) / 6) * (1 - clamp01((frame - (h.end_f - 8)) / 8));
              const pulse = 0.65 + 0.35 * Math.sin((frame - h.start_f) * 0.28);
              return <div key={n} style={{ position: "absolute", left: `${ROW2.x * 100}%`, top: `${ROW2.y * 100}%`, width: `${ROW2.w * 100}%`, height: `${ROW2.h * 100}%`, border: "3.5px solid #FF7900", borderRadius: 6, background: "rgba(255,121,0,0.10)", boxShadow: `0 0 ${10 + 12 * pulse}px rgba(255,121,0,${0.5 * pulse})`, opacity: a }} />;
            })}
            {has("lock2") ? (
              <div style={{ position: "absolute", left: `${LOCK2.x * 100}%`, top: `${LOCK2.y * 100}%`, width: `${LOCK2.w * 100}%`, height: `${LOCK2.h * 100}%`, background: "#F4F4F4", display: "grid", placeItems: "center", border: "3px solid #FF7900", borderRadius: 6, scale: `${0.7 + 0.3 * easeOutExpo(since("lock2") / 8)}` }}>
                <Icon d={I.unlock} size={30} color="#FF7900" stroke={3} />
              </div>
            ) : null}
          </div>
        ) : null}
        {menuK > 0.01 ? <Img src={PL("menu_save.png")} style={{ position: "absolute", left: 284 * K, top: 262 * K, width: 482 * K, height: 216 * K, opacity: menuK, scale: `${0.85 + 0.15 * menuK}`, transformOrigin: "20% 0%", boxShadow: "0 8px 18px rgba(0,0,0,0.35)" }} /> : null}
        {showJpg || showPng ? <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" }} /> : null}
        {showJpg ? <Img src={PL("dlg_jpg.png")} style={{ position: "absolute", left: dlgL, top: 445 * K, width: dlgW, height: 1390 * K, opacity: jpgK }} /> : null}
        {showPng ? <Img src={PL("dlg_png.png")} style={{ position: "absolute", left: dlgL, top: 545 * K, width: dlgW, height: 1190 * K }} /> : null}
        {has("keyboard") ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "#232328", borderTop: "1px solid rgba(255,255,255,0.1)", opacity: clamp01(since("keyboard") / 6) }}>
            <div style={{ margin: 12, padding: "10px 14px", borderRadius: 12, background: "#141416", fontFamily: F.ui, fontWeight: 600, fontSize: 18, color: "#F5F5F7" }}>Mee Church Peru<span style={{ opacity: Math.floor(frame / 15) % 2 }}>|</span></div>
            {[0, 1, 2].map((r) => (<div key={r} style={{ display: "flex", gap: 6, margin: "8px 12px" }}>{Array.from({ length: 9 }).map((_, k) => <div key={k} style={{ flex: 1, height: 38, borderRadius: 8, background: "rgba(255,255,255,0.10)" }} />)}</div>))}
          </div>
        ) : null}
        {showHome ? <Img src={PL("home_folder.jpg")} style={{ position: "absolute", left: 0, top: 0, width: PSCREEN.w, height: PSCREEN.h }} /> : null}
        {cfg.info && u > 0.62 ? (
          <div style={{ position: "absolute", left: 28, right: 28, top: 250, borderRadius: 22, background: "#26262B", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 24px 60px rgba(0,0,0,0.6)", padding: 22, opacity: clamp01((u - 0.62) / 0.05), scale: `${0.9 + 0.1 * easeOutExpo((u - 0.62) / 0.06)}` }}>
            <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 20, color: "#F5F5F7", marginBottom: 12 }}>File info</div>
            {[["Format", "PNG"], ["Size", "4500 × 6000 px"], ["Density", "300 DPI"], ["Print", "15 × 20 in"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid rgba(255,255,255,0.08)", fontFamily: F.ui, fontSize: 17 }}><span style={{ color: "#A1A1AA", fontWeight: 600 }}>{k}</span><span style={{ color: k === "Size" ? "#FFC247" : "#F5F5F7", fontWeight: 800 }}>{v}</span></div>
            ))}
          </div>
        ) : null}
      </>
    );
  }

  // v2.0.0 ring hints: a pulsing ring on a control (visual only; the taps above are the real presses)
  const rings = hints.filter((h) => h.kind === "ring" && frame >= h.start_f && frame < h.end_f).map((h, n) => {
    const hot = h.target === "app" && cfg.view === "editor" ? APP_PL : HOT[h.target];
    if (!hot) return null;
    const k = frame - h.start_f;
    const a = clamp01(k / 6) * (1 - clamp01((frame - (h.end_f - 8)) / 8));
    const pulse = (k % 48) / 48;
    return (
      <React.Fragment key={`ring${n}`}>
        <div style={{ position: "absolute", left: hot[0] - 26, top: hot[1] - 26, width: 52, height: 52, borderRadius: 999, border: "5px solid #FF7900", background: "rgba(255,194,71,0.30)", opacity: a, boxShadow: "0 0 22px rgba(255,121,0,0.7)" }} />
        <div style={{ position: "absolute", left: hot[0] - 26 - pulse * 26, top: hot[1] - 26 - pulse * 26, width: 52 + pulse * 52, height: 52 + pulse * 52, borderRadius: 999, border: "4px solid rgba(255,121,0,0.95)", opacity: a * (1 - pulse) }} />
      </React.Fragment>
    );
  });

  // fingertip: travels from one hotspot to the next, presses at tap_f
  let finger: React.ReactNode = null;
  const ordered = [...taps].sort((a, b) => a.tap_f - b.tap_f);
  const idx = ordered.findIndex((t) => frame < t.tap_f + 22);
  if (idx >= 0) {
    const t = ordered[idx];
    const hotOf = (name: string) => (name === "app" && cfg.view === "editor" ? APP_PL : HOT[name] ?? [200, 600]);
    const to = hotOf(t.target);
    const prev = idx > 0 ? ordered[idx - 1] : null;
    const from: [number, number] = prev ? hotOf(prev.target) : [330, 770];
    const t0 = prev ? prev.tap_f + 10 : t.tap_f - 40;
    const k = easeInOutCubic((frame - t0) / Math.max(10, t.tap_f - 4 - t0));
    const x = from[0] + (to[0] - from[0]) * k, y = from[1] + (to[1] - from[1]) * k;
    const press = frame >= t.tap_f ? clamp01((frame - t.tap_f) / 18) : 0;
    const down = frame >= t.tap_f - 3 && frame < t.tap_f + 7;
    finger = (
      <>
        {press > 0 && press < 1 ? <div style={{ position: "absolute", left: x - 10 - press * 44, top: y - 10 - press * 44, width: 20 + press * 88, height: 20 + press * 88, borderRadius: 999, border: `4px solid rgba(255,121,0,${0.9 * (1 - press)})`, background: `rgba(255,194,71,${0.25 * (1 - press)})` }} /> : null}
        <div style={{ position: "absolute", left: x - 21, top: y - 21, width: 42, height: 42, borderRadius: 999, background: "rgba(245,245,247,0.55)", border: "2px solid rgba(255,255,255,0.9)", boxShadow: "0 6px 14px rgba(0,0,0,0.5)", scale: down ? "0.82" : "1", opacity: frame < t0 - 4 ? 0 : 1 }} />
      </>
    );
  }
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0B0B0D", overflow: "hidden", fontFamily: F.ui }}>
      {body}
      {rings}
      {finger}
    </div>
  );
};

/** The phone body around a screen; scaled to 86 % of the canvas height by the caller's wrapper. */
export const PhoneBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ width: PHONE_BOX.w, height: PHONE_BOX.h, borderRadius: 64, background: "linear-gradient(145deg,#2B2B31,#0D0D10 60%,#1B1B20)", boxShadow: "0 40px 70px -20px rgba(17,17,20,0.45), 0 12px 24px rgba(17,17,20,0.25), inset 0 0 0 2px rgba(255,255,255,0.10)", position: "relative" }}>
    <div style={{ position: "absolute", left: BEZEL, top: BEZEL, width: PSCREEN.w, height: PSCREEN.h, borderRadius: 50, overflow: "hidden", background: "#000" }}>{children}</div>
    <div style={{ position: "absolute", left: "50%", top: BEZEL + 12, width: 14, height: 14, marginLeft: -7, borderRadius: 7, background: "#050507", boxShadow: "inset 0 0 0 2px #17171B" }} />
  </div>
);

export { C };
