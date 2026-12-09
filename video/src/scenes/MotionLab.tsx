// Motion Lab (9 Dec 2026): six targeted tests of the aitechapp-motion-master mechanics, rebuilt with our own assets.
// 1920 x 1080, 60 fps, 4-5 s each. Not a timeline: nothing here is applied to Part 2 until the lead has inspected it.
// Real assets only: the owner's PixelLab screenshots (public/assets/tutorial/ui, gitignored), the Part 2 month sheets
// (public/assets/p2hook/months m07-m12 and public/assets/calendars 2880 x 3840, gitignored), the PixelLab icon and
// the AiTechApp emblem. Caption words are the owner's Tanglish line (docs/part2-tanglish-captions.md, beat 1 / beat 3),
// excerpts copied verbatim.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../engine/fonts";
import { C, F } from "../engine/tokens";
import {
  CameraStage, cardRect, coverScale, DepthLayer, ExternalCard, GridObject, impactReaction, KineticText, lerp, MaskedViewport, PaperStack,
  PhoneWrap, ramp, screenToFrame, shadowCss, ShadowRig, wrapPose, type CardProps, type KLine, type ScrollKey, type StageCam, type WrapPose,
} from "../engine/motion/index";

export const ML_FPS = 60;
const W = 1920;
const H = 1080;
const UI = (n: string) => staticFile(`assets/tutorial/ui/${n}`);
const MONTH = (m: string) => staticFile(`assets/p2hook/months/m${m}.jpg`);

// ------------------------------------------------------------------------------------------------ shared brand pieces
const Lockup: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const size = 50;
  const k = size / 481.3;
  return (
    <div style={{ position: "absolute", left: 56, bottom: 44, opacity: o, display: "flex", alignItems: "center", gap: 12, padding: "6px 22px 6px 6px", borderRadius: 999, background: C.ink, boxShadow: "0 10px 22px rgba(17,17,20,0.2)" }}>
      <div style={{ position: "relative", width: size, height: size, borderRadius: "50%", overflow: "hidden", background: "#FFF", boxShadow: "0 0 0 2.5px #FF9A2E" }}>
        <Img src={staticFile("brand/aitechapp_emblem_clean.png")} style={{ position: "absolute", width: 640 * k, height: 640 * k, left: size / 2 - 325 * k, top: size / 2 - 322 * k }} />
      </div>
      <div style={{ fontFamily: F.body, fontWeight: 800, fontSize: 28, letterSpacing: -0.5, whiteSpace: "nowrap", lineHeight: 1 }}>
        <span style={{ background: "linear-gradient(90deg,#FF7900,#FFC247)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Ai</span>
        <span style={{ color: "#FFFFFF" }}>TechApp</span>
      </div>
    </div>
  );
};
/** PixelLab tool badge (top-right): the original blue icon, never the Sketchware AI tile. */
const PixelLabBadge: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: "absolute", right: 56, top: 44, width: 96, height: 96, borderRadius: 24, background: "#FFFFFF", opacity: o, boxShadow: shadowCss(0.2, 0.8),
    display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("assets/brands/pixellab_original_logo.png")} style={{ width: 74, height: 74, objectFit: "contain" }} />
  </div>
);
const Studio: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: C.canvas, overflow: "hidden" }}>{children}</AbsoluteFill>;

// ------------------------------------------------------------------------------------------------ 1 kinetic typography
// Beat 1 (p2-hook) excerpt, verbatim: "mee peru, mee branding logo tho 2027 Premium Universal Calendar ni mee mobile lone 100% free files tho"
export const KINETIC_LINES: KLine[] = [
  { size: 64, words: [
    { text: "mee", at: 12, face: "italic" }, { text: "peru,", at: 20, face: "italic" },
    { text: "mee", at: 30, face: "regular" }, { text: "branding", at: 38 }, { text: "logo", at: 48 }, { text: "tho", at: 56 },
  ] },
  { size: 92, words: [
    { text: "2027", at: 74, face: "bold", counter: { from: 2020, to: 2027, at: 74, dur: 26, digits: 4 } },
    { text: "Premium", at: 92, face: "medium" }, { text: "Universal", at: 104, face: "medium" },
    { text: "Calendar", at: 118, face: "bold", underline: 130 },
  ] },
  { size: 64, words: [
    { text: "ni", at: 156 }, { text: "mee", at: 164 }, { text: "mobile", at: 172, face: "boldItalic" }, { text: "lone", at: 182, face: "boldItalic" },
    { text: "100%", at: 198, face: "bold", pill: "p" }, { text: "free", at: 204, face: "bold", pill: "p" },
    { text: "files", at: 228 }, { text: "tho", at: 238 },
  ] },
];
export const KINETIC_ORIGIN = { x: 170, y: 330 };
export const MLKinetic: React.FC = () => (
  <Studio>
    <div style={{ position: "absolute", left: KINETIC_ORIGIN.x, top: KINETIC_ORIGIN.y }}>
      <KineticText lines={KINETIC_LINES} mode="solid" lineHeight={1.34} />
    </div>
    <Lockup />
  </Studio>
);

// ------------------------------------------------------------------------------------------------ 2 phone wrap
export const SCREEN = { w: 1080, h: 2016 }; // the owner's screenshots are 1080 x 2016
export const WRAP_START = 60;
export const WRAP_DUR = 72; // ~1.2 s pull-back (V1 37.0-38.5 settles over about 1.5 s)
const FINAL_SCALE = 860 / SCREEN.h;
export const WRAP_FROM: WrapPose = { s: coverScale(W, H, SCREEN.w, SCREEN.h), cx: W / 2, cy: H / 2 };
export const WRAP_TO: WrapPose = { s: FINAL_SCALE, cx: 1230, cy: 540 };
export const SAVE_ICON = { x: 340, y: 72 }; // save icon in 02_pixellab_layers_panel (screen px)
export const TAP_AT = 160;
/** The scene inside the phone: one component, one local clock, same before and after the wrap. */
const WrapScene: React.FC<{ f: number }> = ({ f }) => {
  const mix = ramp(f, TAP_AT + 6, TAP_AT + 14);
  const hl = ramp(f, 118, 128) * (1 - ramp(f, TAP_AT + 2, TAP_AT + 8));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={UI("02_pixellab_layers_panel_june2027.png")} style={{ position: "absolute", inset: 0, width: SCREEN.w, height: SCREEN.h }} />
      {mix > 0 ? <Img src={UI("03_pixellab_save_as_image_menu.png")} style={{ position: "absolute", inset: 0, width: SCREEN.w, height: SCREEN.h, opacity: mix }} /> : null}
      {/* anchored highlight on the real save icon (screen space) */}
      {hl > 0 ? <div style={{ position: "absolute", left: SAVE_ICON.x - 52, top: SAVE_ICON.y - 48, width: 104, height: 96, borderRadius: 20, border: `7px solid ${C.accent}`, opacity: hl, boxSizing: "border-box" }} /> : null}
    </AbsoluteFill>
  );
};
export const wrapPoseAt = (f: number) => wrapPose(f, WRAP_START, WRAP_DUR, WRAP_FROM, WRAP_TO);
export const MLPhoneWrap: React.FC<{ bare?: boolean }> = ({ bare = false }) => {
  const f = useCurrentFrame();
  const pose = wrapPoseAt(f);
  const chrome = ramp(f, WRAP_START, WRAP_START + WRAP_DUR);
  // independent tap layer, projected onto the save icon through the current pose
  const icon = screenToFrame(SAVE_ICON, pose, SCREEN.w, SCREEN.h);
  const appr = ramp(f, TAP_AT - 14, TAP_AT);
  const press = f >= TAP_AT ? Math.exp(-(f - TAP_AT) / 4) : 0;
  const tapO = ramp(f, TAP_AT - 16, TAP_AT - 10) * (1 - ramp(f, TAP_AT + 24, TAP_AT + 34));
  return (
    <Studio>
      <PhoneWrap sw={SCREEN.w} sh={SCREEN.h} pose={pose} finalScale={FINAL_SCALE} chrome={chrome} bare={bare}>
        <WrapScene f={f} />
      </PhoneWrap>
      {bare ? null : (
        <>
          <div style={{ position: "absolute", left: 150, top: 420, opacity: f >= 124 ? 1 : 0 }}>
            <KineticText mode="solid" lines={[
              { size: 64, words: [{ text: "ee", at: 124 }, { text: "simple", at: 132, face: "bold" }] },
              { size: 64, words: [{ text: "shortcut", at: 142, face: "bold" }, { text: "steps", at: 152 }] },
              { size: 64, words: [{ text: "lo", at: 160 }, { text: "chuddam.", at: 168, face: "italic" }] },
            ]} />
          </div>
          {tapO > 0 ? (
            <div style={{ position: "absolute", left: icon.x + (1 - appr) * 70 - 22, top: icon.y + (1 - appr) * 90 - 22, width: 44, height: 44, borderRadius: "50%",
              background: "rgba(255,255,255,0.92)", border: `3px solid ${C.ink}`, opacity: tapO, transform: `scale(${1 - 0.22 * press})`, boxShadow: shadowCss(0.3, 0.5) }} />
          ) : null}
          {f >= TAP_AT ? (
            <div style={{ position: "absolute", left: icon.x - 40, top: icon.y - 40, width: 80, height: 80, borderRadius: "50%", border: `3px solid ${C.accent}`,
              opacity: 1 - ramp(f, TAP_AT, TAP_AT + 20), transform: `scale(${0.4 + 0.9 * ramp(f, TAP_AT, TAP_AT + 20)})` }} />
          ) : null}
          <PixelLabBadge o={ramp(f, 104, 116)} />
          <Lockup o={ramp(f, 104, 116)} />
        </>
      )}
    </Studio>
  );
};
export const MLPhoneWrapPre: React.FC = () => <MLPhoneWrap bare />;

// ------------------------------------------------------------------------------------------------ 3 internal scroll + external card
// Phone: the real August 2027 sheet (2880 x 3840) at 2x zoom (no tall app screenshot exists; the sheet is what scrolls).
export const SHEET = { w: 2880, h: 3840 };
export const PH_POSE: WrapPose = { s: FINAL_SCALE, cx: 520, cy: 540 };
export const PHONE_ZOOM = 2;
export const PHONE_OFFX = 343.5; // content px: centres the Sunday-15 cell column
export const CELL15 = { x: 1011, y: 1409, w: 334, h: 284 }; // Sun 15 Aug (Independence Day), sheet px
export const FOOTER = { x: 1150, y: 3500, w: 580, h: 116 }; // "(ADVT SPACE)" slot under the shop-name strip, sheet px (fully inside the zoomed view)
export const PHONE_SCROLL: ScrollKey[] = [
  { frame: 30, offset: 0 }, { frame: 92, offset: CELL15.y * 0.75 - 0.38 * SCREEN.h }, { frame: 150, offset: CELL15.y * 0.75 - 0.38 * SCREEN.h },
  { frame: 212, offset: FOOTER.y * 0.75 - 0.55 * SCREEN.h }, // asks for more than the content allows: clamped to the max
];
export const CARD: CardProps = { x: 1000, y: 270, w: 760, h: 500, enterAt: 112, side: "right", distance: 160 };
export const DIM_ROW = { x: 40, y: 1172, w: 1000, h: 104 }; // "dimensions : ultra" row in 06_pixellab_export_png_ultra_ready (px)
export const CARD_SCROLL: ScrollKey[] = [ // LOCAL frames of the card
  { frame: 0, offset: 300 }, { frame: 40, offset: 300 }, { frame: 96, offset: DIM_ROW.y * (760 / 1080) - 0.42 * 500 },
];
export const MLScroll: React.FC = () => {
  return (
    <Studio>
      <PhoneWrap sw={SCREEN.w} sh={SCREEN.h} pose={PH_POSE} finalScale={FINAL_SCALE} chrome={1}>
        <MaskedViewport src={staticFile("assets/calendars/08_August_2880x3840.jpg")} srcW={SHEET.w} srcH={SHEET.h} w={SCREEN.w} h={SCREEN.h} radius={0}
          zoom={PHONE_ZOOM} offsetX={PHONE_OFFX} scroll={PHONE_SCROLL} shadow={false} k={2.3}
          highlights={[{ src: CELL15, from: 96, to: 150 }, { src: FOOTER, from: 218, to: 400 }]} />
      </PhoneWrap>
      <ExternalCard {...CARD} src={UI("06_pixellab_export_png_ultra_ready.png")} srcW={SCREEN.w} srcH={SCREEN.h} radius={24}
        scroll={CARD_SCROLL} highlights={[{ src: DIM_ROW, from: 100, to: 400 }]} />
      <PixelLabBadge />
      <Lockup />
    </Studio>
  );
};

// ------------------------------------------------------------------------------------------------ 4 paper stack
export const STACK = { sheets: ["12", "11", "10", "09", "08", "07"].map(MONTH), srcW: 960, srcH: 1280, cx: 1250, cy: 540, h: 820, arriveAt: 20, stagger: 5, flight: 26, liftAt: 196 };
export const MLPaperStack: React.FC = () => (
  <Studio>
    <PaperStack {...STACK} />
    <div style={{ position: "absolute", left: 150, top: 380 }}>
      {/* beat 3 (p2-context-hook) excerpt, verbatim */}
      <KineticText mode="solid" lines={[
        { size: 72, words: [{ text: "July", at: 70, face: "bold" }, { text: "nunchi", at: 80 }] },
        { size: 72, words: [{ text: "December", at: 92, face: "bold" }, { text: "varaku", at: 104 }] },
        { size: 72, words: [{ text: "aaru", at: 120, face: "boldItalic" }, { text: "nelalu.", at: 130, face: "boldItalic", underline: 142 }] },
      ]} />
    </div>
    <Lockup />
  </Studio>
);

// ------------------------------------------------------------------------------------------------ 5 grid -> object
export const GRID_OBJ = { x: 735, y: 240, w: 450, h: 600 };
export const GRID_IMPACT = 120;
export const MLGrid: React.FC = () => {
  const f = useCurrentFrame();
  const r = impactReaction(f, GRID_IMPACT);
  const o = ramp(f, 0, 12) * (1 - ramp(f, 216, 228));
  return (
    <Studio>
      <GridObject obj={GRID_OBJ} inAt={0} outAt={216} fade={12} impact={GRID_IMPACT} step={3} hold={8} crossNode={{ c: 12, r: 9 }} />
      <div style={{ position: "absolute", left: GRID_OBJ.x, top: GRID_OBJ.y, opacity: o, transform: `translateY(${r.dy.toFixed(2)}px) scale(${r.scale.toFixed(5)})`, transformOrigin: "50% 100%" }}>
        <ShadowRig w={GRID_OBJ.w} h={GRID_OBJ.h} radius={3} lift={r.lift} background="#FFF">
          <Img src={MONTH("07")} style={{ position: "absolute", inset: 0, width: GRID_OBJ.w, height: GRID_OBJ.h, borderRadius: 3 }} />
        </ShadowRig>
      </div>
      <Lockup />
    </Studio>
  );
};

// ------------------------------------------------------------------------------------------------ 6 camera + light + grounded shadows
export const CAM_KEYS = { a: 24, b: 216 };
export const camAt = (f: number): StageCam => {
  const u = ramp(f, CAM_KEYS.a, CAM_KEYS.b, (x) => x * x * (3 - 2 * x));
  return { tx: lerp(30, -30, u), ty: lerp(0, -10, u), tz: lerp(0, 90, u), rx: lerp(0, 1.2, u), ry: lerp(3, -3, u) };
};
export const CAM_PHONE: WrapPose = { s: 0.38, cx: 1080, cy: 520 };
export const CAM_PHONE_TILT = -3; // deg, UI plane (0-4 deg rule)
export const CAM_SHEET = { x: 1360, y: 540, w: 270, h: 360 }; // foreground +120
export const CAM_CAPTION = { x: 150, y: 400, w: 560, h: 260 };
export const MLCameraShadow: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = camAt(f);
  const phoneLift = 0.15 + 0.1 * Math.sin((f / 60) * 1.1); // a slow breathing float: shadow spreads as it rises
  const sheetLift = 0.35;
  return (
    <Studio>
      <CameraStage cam={cam} W={width} H={height}>
        {/* background z -300: oversized so the far plane still covers the frame */}
        <DepthLayer z={-300}>
          <div style={{ position: "absolute", left: -W * 0.2, top: -H * 0.2, width: W * 1.4, height: H * 1.4,
            background: `radial-gradient(circle 2px at 28px 28px, rgba(17,17,20,0.16) 98%, rgba(17,17,20,0) 100%) 0 0 / 56px 56px, radial-gradient(ellipse 60% 55% at 45% 40%, #FAFAFC 0%, ${C.canvas} 60%, #E9E9EE 100%)` }} />
        </DepthLayer>
        {/* hero z 0: the phone with a real PixelLab screen, 3 deg UI tilt */}
        <DepthLayer z={0} tiltY={CAM_PHONE_TILT} pivot={{ x: CAM_PHONE.cx, y: CAM_PHONE.cy }}>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${(-10 * phoneLift).toFixed(2)}px)` }}>
            <PhoneWrap sw={SCREEN.w} sh={SCREEN.h} pose={CAM_PHONE} finalScale={CAM_PHONE.s} chrome={1} lift={phoneLift}>
              <Img src={UI("06b_pixellab_export_png_ultra_checked.png")} style={{ position: "absolute", inset: 0, width: SCREEN.w, height: SCREEN.h }} />
            </PhoneWrap>
          </div>
        </DepthLayer>
        {/* foreground z +120: the real July sheet, its shadow rendered on its own shell (outside the image) */}
        <DepthLayer z={120}>
          <div style={{ position: "absolute", left: CAM_SHEET.x, top: CAM_SHEET.y, transform: "rotate(4deg)" }}>
            <ShadowRig w={CAM_SHEET.w} h={CAM_SHEET.h} radius={3} lift={sheetLift} background="#FFF">
              <Img src={MONTH("07")} style={{ position: "absolute", inset: 0, width: CAM_SHEET.w, height: CAM_SHEET.h, borderRadius: 3 }} />
            </ShadowRig>
          </div>
        </DepthLayer>
      </CameraStage>
      {/* caption block (2D, outside the stage) */}
      <div style={{ position: "absolute", left: CAM_CAPTION.x, top: CAM_CAPTION.y }}>
        <KineticText mode="solid" lines={[
          { size: 66, words: [{ text: "ee", at: 40 }, { text: "simple", at: 48, face: "bold" }] },
          { size: 66, words: [{ text: "shortcut", at: 58, face: "bold" }, { text: "steps", at: 70 }] },
          { size: 66, words: [{ text: "lo", at: 80 }, { text: "chuddam.", at: 88, face: "italic" }] },
        ]} />
      </div>
      <PixelLabBadge />
      <Lockup />
    </Studio>
  );
};

/** Card / phone bounds for the checks (frame px). */
export const scrollBounds = (f: number) => ({ card: cardRect(CARD, f) });
