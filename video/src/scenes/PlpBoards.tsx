// Picture-lock boards for the PixelLab calendar tutorial (gate 1: stills only, no audio). 16:9, one board per beat type:
// editions (two PixelLab logos), phone (clean mobile framing), layers (the calendar's real layer groups, exploded),
// password (Part 1 / Part 2 cards), fourk (4K PNG, PicsArt). Layout rule: media left, caption right.
// Assets are git-ignored: public/assets/brands (third-party logos, nominative use only, never altered or redrawn),
// public/assets/tutorial (frames of the owner's recording with the face-cam patched out, layer renders of his calendar).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "../engine/fonts";
import { StudioCanvas } from "../engine/Canvas";
import { RefCaption, type RefLine } from "../engine/RefCaption";
import { C, F } from "../engine/tokens";

export type BoardId = "editions" | "phone" | "layers" | "layersArrow" | "password" | "fourk";
const W = (words: Array<string | [string, boolean]>, at0 = 0.2, step = 0.28): RefLine => ({
  words: words.map((w, i) => ({ w: Array.isArray(w) ? w[0] : w, em: Array.isArray(w) ? w[1] : false, at: at0 + i * step })),
});
const SHADOW = "0 2px 4px rgba(17,17,20,0.18), 0 22px 40px -10px rgba(17,17,20,0.28), 36px 60px 90px -22px rgba(17,17,20,0.18)";

// List bullets (owner, 5 Dec 2026: black 4-point sparkle for features / layers / benefits, numbers only for strict steps).
// Flat black, small, never a gradient or a hero mark. "arrow" = the reference clip's own bullet, kept as the alternative.
export const Sparkle: React.FC<{ size: number; halo?: boolean }> = ({ size, halo }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", overflow: "visible" }}>
    <path
      d="M12 0.6C12.8 7.4 16.6 11.2 23.4 12C16.6 12.8 12.8 16.6 12 23.4C11.2 16.6 7.4 12.8 0.6 12C7.4 11.2 11.2 7.4 12 0.6Z"
      fill="#111114"
      stroke={halo ? "#FFFFFF" : "none"}
      strokeWidth={halo ? 2.4 : 0}
      paintOrder="stroke"
    />
  </svg>
);
const Arrow: React.FC<{ size: number; halo?: boolean }> = ({ size, halo }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", overflow: "visible" }}>
    <path d="M3 12H20 M13 5L20 12L13 19" fill="none" stroke={halo ? "#FFFFFF" : "none"} strokeWidth={halo ? 6.4 : 0} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 12H20 M13 5L20 12L13 19" fill="none" stroke="#111114" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Tile: React.FC<{ x: number; y: number; size: number; src: string; box: number; label: string }> = ({ x, y, size, src, box, label }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
    <div style={{ width: size, height: size, borderRadius: size * 0.22, background: "#fff", boxShadow: SHADOW, display: "grid", placeItems: "center", border: "1px solid rgba(17,17,20,0.06)" }}>
      <Img src={staticFile(src)} style={{ width: box, height: box, objectFit: "contain" }} />
    </div>
    <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 36, color: C.ink, letterSpacing: -0.5 }}>{label}</div>
  </div>
);

export const Phone: React.FC<{ x: number; y: number; h: number; src: string }> = ({ x, y, h, src }) => {
  const w = Math.round((h * 720) / 1600) + 28;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 - 14, width: w, height: h + 28, borderRadius: 58, background: "#111114", boxShadow: SHADOW, padding: 14, boxSizing: "border-box" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, overflow: "hidden", position: "relative", background: "#000" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 32%)" }} />
      </div>
    </div>
  );
};

const Pill: React.FC<{ text: string; solid?: boolean }> = ({ text, solid }) => (
  <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 1.5, padding: "16px 34px", borderRadius: 999,
    background: solid ? C.ink : "#fff", color: solid ? "#fff" : C.ink, border: solid ? "none" : "2px solid rgba(17,17,20,0.85)", boxShadow: solid ? "0 10px 24px -8px rgba(17,17,20,0.45)" : "none" }}>{text}</div>
);

const Editions: React.FC = () => (
  <>
    <Tile x={690} y={430} size={290} src="assets/brands/Green_Pixellab_logo_hires.png" box={184} label="Green PixelLab" />
    <Tile x={1230} y={430} size={290} src="assets/brands/pixellab_original_logo.png" box={190} label="Original PixelLab" />
    <div style={{ position: "absolute", left: 960 - 70, top: 400, width: 140, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 46, color: C.ink }}>.plp</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 740, display: "flex", justifyContent: "center" }}>
      <RefCaption lines={[W([["Rendu", true], "lo", "kuda"]), W(["open", "avuthundi"], 0.8)]} t={2.4} size={84} align="center" />
    </div>
  </>
);

const PhoneBoard: React.FC = () => (
  <>
    <Phone x={600} y={540} h={900} src="assets/tutorial/frame_april_clean.png" />
    <Img src={staticFile("assets/brands/Green_Pixellab_logo_hires.png")} style={{ position: "absolute", left: 770, top: 120, width: 96, height: 96, filter: "drop-shadow(0 10px 14px rgba(17,17,20,0.35))" }} />
    <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ position: "absolute", left: 884, top: 120, width: 96, height: 101, objectFit: "contain", filter: "drop-shadow(0 10px 14px rgba(17,17,20,0.35))" }} />
    <div style={{ position: "absolute", left: 1020, top: 250 }}>
      <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: C.accent, marginBottom: 22 }}>STEP 3</div>
      <RefCaption lines={[W(["PixelLab", "lo"]), W([[".plp", true], "file"], 0.7), W(["open", "cheyandi"], 1.2)]} t={2.6} size={84} />
      <div style={{ display: "flex", gap: 22, marginTop: 56 }}>
        <Pill text="OPEN ONLY" />
        <Pill text="OPEN AND ADD" solid />
      </div>
    </div>
  </>
);

// real layer groups of the January template (counts read from its data.plab: 325 visible objects)
const LAYERS: Array<{ id: string; name: string; fact: string }> = [
  { id: "base", name: "Page", fact: "2 images" },
  { id: "art", name: "Artwork", fact: "4K 2784 x 880 px, replace it" },
  { id: "header", name: "Month banner", fact: "6 images, 6 texts" },
  { id: "grid", name: "Dates and panchangam", fact: "70 images, 156 texts" },
  { id: "panel", name: "Festival names", fact: "6 images, 51 texts" },
  { id: "shop", name: "Shop name", fact: "text, 40 pt, edit it" },
  { id: "footer", name: "Customer logo", fact: "badge slot 369 x 51 px" },
];
const Layers: React.FC<{ arrow?: boolean }> = ({ arrow }) => {
  const Bullet = arrow ? Arrow : Sparkle;
  const pw = 500, ph = Math.round((pw * 4) / 3), gap = 72;
  const chipY = [0, 0.14, 0.33, 0.58, 0.58, 0.92, 0.985]; // where each layer's content sits on the page
  return (
    <>
      <div style={{ position: "absolute", left: 240, top: 300, width: pw, height: ph, perspective: 2600 }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(48deg) rotateZ(-20deg) translateZ(${-gap * 2}px)` }}>
          {LAYERS.map((l, i) => (
            <div key={l.id} style={{ position: "absolute", inset: 0, width: pw, height: ph, transform: `translateZ(${i * gap}px)`,
              outline: i === 0 ? "none" : "1px solid rgba(17,17,20,0.07)", outlineOffset: -1,
              filter: i === 0 ? "drop-shadow(34px 34px 28px rgba(17,17,20,0.30))" : "drop-shadow(8px 10px 9px rgba(17,17,20,0.22))" }}>
              <Img src={staticFile(`assets/tutorial/Jan_${l.id}.png`)} style={{ position: "absolute", inset: 0, width: pw, height: ph }} />
              {i > 0 ? (
                <div style={{ position: "absolute", right: -30, top: Math.round(chipY[i] * ph) - 24, filter: "drop-shadow(0 4px 6px rgba(17,17,20,0.30))" }}>
                  <Bullet size={48} halo />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 1010, top: 150, width: 800 }}>
        <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.accent, marginBottom: 26 }}>LAYER BY LAYER · JANUARY 2027</div>
        {LAYERS.slice(1).map((l, i) => (
          <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 26, height: 104 }}>
            <div style={{ width: 52, display: "grid", placeItems: "center" }}>
              <Bullet size={arrow ? 46 : 42} />
            </div>
            <div>
              <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.ink, letterSpacing: -1 }}>{l.name}</div>
              <div style={{ fontFamily: F.body, fontWeight: 400, fontSize: 28, color: "#6B6B70" }}>{l.fact}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

const PwCard: React.FC<{ y: number; part: string; file: string; pw: string }> = ({ y, part, file, pw }) => (
  <div style={{ position: "absolute", left: 260, top: y, width: 1400, height: 290, borderRadius: 40, background: "#fff", boxShadow: SHADOW, border: "1px solid rgba(17,17,20,0.06)", padding: "34px 54px", boxSizing: "border-box" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: C.accent }}>{part}</div>
      <div style={{ fontFamily: F.mono, fontWeight: 400, fontSize: 26, color: "#6B6B70" }}>{file}</div>
    </div>
    <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 40, color: "#6B6B70" }}>Password</div>
      <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 112, color: C.ink, letterSpacing: -2, borderBottom: `8px solid ${C.accentGold}`, lineHeight: 1.05 }}>{pw}</div>
    </div>
  </div>
);
const Password: React.FC = () => (
  <>
    <PwCard y={150} part="PART 1 · JAN – JUN" file="AiTechApp_2027_Calendars_Jan-Jun_PLP.zip" pw="AiTechApp2027" />
    <PwCard y={470} part="PART 2 · JUL – DEC" file="AiTechApp_2027_Calendars_Jul-Dec_PLP.zip" pw="AiTechApp2027Jul" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center" }}>
      <RefCaption lines={[W(["Ee", ["password", true], "note", "chesukondi"], 0.2, 0.25)]} t={2.6} size={80} align="center" />
    </div>
  </>
);

const FourK: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 520 - 145, top: 235, width: 290, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ width: 290, height: 290, display: "grid", placeItems: "center" }}>
        <Img src={staticFile("assets/brands/4k_badge.png")} style={{ width: 290, height: 290, objectFit: "contain", filter: "drop-shadow(18px 28px 30px rgba(17,17,20,0.30))" }} />
      </div>
      <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 36, color: C.ink, letterSpacing: -0.5 }}>4K PNG</div>
    </div>
    <Tile x={960} y={380} size={290} src="assets/brands/pixellab_original_logo.png" box={190} label="PixelLab" />
    <Tile x={1400} y={380} size={290} src="assets/brands/PicsArt_logo.png" box={196} label="PicsArt" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 740, display: "flex", justifyContent: "center" }}>
      <RefCaption lines={[W([["4K", true], "PNG", "ni", "PicsArt", "lo", "kuda"], 0.2, 0.26), W(["edit", "cheyochu"], 1.8)]} t={3.2} size={80} align="center" />
    </div>
  </>
);

// grid shows behind the hero media (devices, cards, tiles) and fades out before the caption text: 0 % behind text
const FOCUS: Record<BoardId, Array<{ x: number; y: number; r: number; strength: number }>> = {
  editions: [{ x: 960, y: 400, r: 600, strength: 1 }],
  phone: [{ x: 600, y: 520, r: 600, strength: 1 }],
  layers: [{ x: 500, y: 600, r: 560, strength: 1 }],
  layersArrow: [{ x: 500, y: 600, r: 560, strength: 1 }],
  password: [{ x: 960, y: 380, r: 640, strength: 1 }],
  fourk: [{ x: 960, y: 390, r: 620, strength: 1 }],
};

export const PlpBoard: React.FC<{ board: BoardId }> = ({ board }) => (
  <AbsoluteFill>
    <StudioCanvas t={2} focus={FOCUS[board]} gridBoost={1.9} marks={{ sketch: 0, aitech: 0 }} />
    {board === "editions" ? <Editions /> : null}
    {board === "phone" ? <PhoneBoard /> : null}
    {board === "layers" ? <Layers /> : null}
    {board === "layersArrow" ? <Layers arrow /> : null}
    {board === "password" ? <Password /> : null}
    {board === "fourk" ? <FourK /> : null}
  </AbsoluteFill>
);
