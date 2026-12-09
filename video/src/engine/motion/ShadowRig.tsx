// Grounded three-layer shadow (contact / directional / ambient). Light from the upper left, so shadows fall right and down.
// The shadow lives on an UNclipped shell; put any overflow:hidden on a child (MaskedViewport does). lift 0 = resting
// (tight, darker contact), 1 = lifted (spread, lighter). k scales the 1080 px values (object scale / design scale).
import React from "react";
import { shadowCss } from "./math";

export const ShadowRig: React.FC<{
  w: number;
  h: number;
  radius: number;
  lift?: number;
  k?: number;
  strength?: number;
  background?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ w, h, radius, lift = 0, k = 1, strength = 1, background = "transparent", style, children }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: radius, background, boxShadow: shadowCss(lift, k, strength), ...style }}>{children}</div>
);
