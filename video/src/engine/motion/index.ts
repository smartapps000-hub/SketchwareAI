// Motion Lab modules (9 Dec 2026, aitechapp-motion-master tests). Deterministic, frame-driven; see docs/motion-lab-checkpoint.md.
export * from "./math";
export { ShadowRig } from "./ShadowRig";
export { MaskedViewport, viewportState, type Highlight } from "./MaskedViewport";
export { ExternalCard, cardRect, type CardProps } from "./ExternalCard";
export { PhoneWrap } from "./PhoneWrap";
export { KineticText, type KLine, type KWord, type Face } from "./KineticText";
export { PaperStack, sheetPose, type PaperStackProps } from "./PaperStack";
export { GridObject, gridPaths, impactReaction, GRID_PITCH, DOT_R } from "./GridObject";
export { CameraStage, DepthLayer, projectStage, STAGE_PERSPECTIVE, type StageCam } from "./CameraRig";
