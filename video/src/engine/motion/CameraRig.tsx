// Small 2.5D camera stage: perspective(1200px) on the stage, one "camera" group (translate3d + rotateX + rotateY about the
// frame centre) holding depth layers (background z -300, hero 0, foreground +120). Every ancestor of a 3D layer is
// preserve-3d with NO overflow:hidden and NO filter (both flatten the 3D context); clipping happens on the screen child
// inside a layer. `projectStage` reproduces the same maths for overlap checks after projection.
import React from "react";
import { AbsoluteFill } from "remotion";
import { project, rotX, rotY, type V3 } from "./math";

export type StageCam = { tx: number; ty: number; tz: number; rx: number; ry: number };
export const STAGE_PERSPECTIVE = 1200;

export const CameraStage: React.FC<{ cam: StageCam; W: number; H: number; children: React.ReactNode }> = ({ cam, W, H, children }) => (
  <AbsoluteFill style={{ perspective: STAGE_PERSPECTIVE, perspectiveOrigin: `${W / 2}px ${H / 2}px` }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformStyle: "preserve-3d", transformOrigin: `${W / 2}px ${H / 2}px 0px`,
      transform: `translate3d(${cam.tx.toFixed(3)}px, ${cam.ty.toFixed(3)}px, ${cam.tz.toFixed(3)}px) rotateX(${cam.rx.toFixed(4)}deg) rotateY(${cam.ry.toFixed(4)}deg)` }}>
      {children}
    </div>
  </AbsoluteFill>
);

/** A depth plane: everything inside sits at z; an optional own tilt (rotateY / rotateX about the given pivot). */
export const DepthLayer: React.FC<{ z: number; tiltY?: number; tiltX?: number; pivot?: { x: number; y: number }; children: React.ReactNode }> = ({ z, tiltY = 0, tiltX = 0, pivot, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", transformStyle: "preserve-3d",
    transformOrigin: pivot ? `${pivot.x}px ${pivot.y}px 0px` : "50% 50% 0px",
    transform: `translateZ(${z}px) rotateY(${tiltY.toFixed(4)}deg) rotateX(${tiltX.toFixed(4)}deg)` }}>
    {children}
  </div>
);

/** Frame position of a point (x, y) drawn in a DepthLayer, through the layer tilt, the camera and the perspective. */
export const projectStage = (pt: { x: number; y: number }, layer: { z: number; tiltY?: number; tiltX?: number; pivot?: { x: number; y: number } }, cam: StageCam, W: number, H: number) => {
  const pv = layer.pivot ?? { x: W / 2, y: H / 2 };
  // layer: translateZ(z) rotateY rotateX about the pivot -> applied right to left: rotateX, rotateY, translateZ
  let p: V3 = { x: pt.x, y: pt.y, z: 0 };
  p = rotX(p, layer.tiltX ?? 0, pv.y);
  p = rotY(p, layer.tiltY ?? 0, pv.x);
  p = { ...p, z: p.z + layer.z };
  // camera: translate3d rotateX rotateY about the frame centre -> rotateY, rotateX, translate
  p = rotY(p, cam.ry, W / 2);
  p = rotX(p, cam.rx, H / 2);
  p = { x: p.x + cam.tx, y: p.y + cam.ty, z: p.z + cam.tz };
  return project(p, STAGE_PERSPECTIVE, W / 2, H / 2);
};
