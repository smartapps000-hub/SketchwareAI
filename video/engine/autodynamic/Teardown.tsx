// "Teardown" / "Anatomy" pattern (ORIGINAL implementation): a CSS-3D exploded, pull-apart view. The layers of a page (or the modules of an app)
// start stacked flat, float apart along the depth axis one after another, hold, and fold back. Each plane carries a billboard label that always
// faces the viewer. Used for the .plp calendar layers (Header Artwork, Date Grid, Church Name, Bible Verse, Footer: crops of the owner's own page
// picture, shown only on the local render) and for Sketchware AI app modules (tiles drawn in code).
import React from 'react';
import { Img, staticFile } from 'remotion';
import { clamp, pop, smooth, stagger } from './Anima';
import { BRAND, FONT } from './look';

export type Plane = { id: string; label: string; rect: [number, number, number, number]; tint: string; note?: string };

/** Fractions of the page picture (x0, y0, x1, y1). Measured on the Jan-Feb sheet; every month's sheet shares the layout. */
export const PLP_PLANES: Plane[] = [
  { id: 'footer', label: 'Footer', rect: [0.03, 0.86, 0.97, 0.975], tint: '#E56F6F', note: 'name · address · tag' },
  { id: 'grid', label: 'Date Grid', rect: [0.03, 0.44, 0.97, 0.855], tint: '#5E8BC9', note: '200+ date layers' },
  { id: 'header', label: 'Header Artwork', rect: [0.03, 0.065, 0.97, 0.43], tint: BRAND.orange, note: '2:1 picture' },
  { id: 'church', label: 'Church Name', rect: [0.4, 0.46, 0.6, 0.57], tint: BRAND.green, note: 'type here' },
  { id: 'verse', label: 'Bible Verse', rect: [0.3, 0.225, 0.74, 0.275], tint: '#8E6BC9', note: 'reading line' },
];

export type ExplodedProps = {
  frame: number; start: number; end: number; fps: number; x: number; y: number; w: number; h: number;
  kind?: 'plp'; page?: string; title?: string; tilt?: number;
};

const PAGE_W = 250, PAGE_H = 334;
const LEGEND = ['header', 'verse', 'church', 'grid', 'footer'];   // top to bottom, the order the layers read on the page

/** v1.9.0 (owner's hard rule): the pulled-apart state is held about 3.0 s so Header Artwork, Bible Verse, Church Name, Date Grid and Footer can be read. */
export const TEARDOWN_APART_AT_S = 0.4 + 1.1;   // the planes are fully apart this long after the card starts
export const TEARDOWN_FOLD_S = 0.55;            // and fold back over the last 0.55 s
export const teardownHoldS = (lenS: number): number => lenS - TEARDOWN_FOLD_S - TEARDOWN_APART_AT_S;

export const ExplodedLayers: React.FC<ExplodedProps> = ({ frame, start, end, fps, x, y, w, h, kind = 'plp', page = 'plp-pages/christian_01.jpg', title, tilt = 0 }) => {
  const u = (frame - start) / fps, len = (end - start) / fps;
  if (u < -0.05 || u > len + 0.4) return null;
  const planes = PLP_PLANES;   // v1.9.0: the app-module variant (Build Engine / Visual Blocks tiles) is gone: this episode shows only the calendar's own layers
  const enter = smooth(u / 0.35), leave = 1 - smooth((u - (len - 0.45)) / 0.45);
  // explosion: stacked -> apart (0.4 s .. 1.5 s), holds, folds back over the last 0.5 s
  const e = smooth((u - 0.4) / 1.1) * (1 - smooth((u - (len - TEARDOWN_FOLD_S)) / 0.5));
  const spin = -36 + Math.sin(u * 0.9) * 5 + tilt;
  const gap = 78;
  const order = ['footer', 'grid', 'header', 'church', 'verse'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: '0 24px 48px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.12)', overflow: 'hidden', opacity: enter * leave, scale: `${0.88 + 0.12 * enter}`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', left: 26, top: 20, fontFamily: FONT.tech, fontWeight: 700, fontSize: 16, letterSpacing: 3.4, color: BRAND.orange }}>{title ?? 'PULL-APART VIEW · THE LAYERS'}</div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', perspective: 1500, perspectiveOrigin: '50% 38%' }}>
        <div style={{ position: 'absolute', left: w * 0.25 - PAGE_W / 2, top: h / 2 - PAGE_H / 2 + 24, width: PAGE_W, height: PAGE_H, scale: '0.72', transformStyle: 'preserve-3d', transform: `rotateX(${58 - 6 * e}deg) rotateZ(${spin}deg) translateZ(${-gap * 1.5 * e}px)` }}>
          {/* a faint outline of the whole sheet stays on the ground */}
          <div style={{ position: 'absolute', inset: 0, border: '2px dashed rgba(17,17,20,0.18)', borderRadius: 8 }} />
          {order.map((id, k) => {
            const p = planes.find((q) => q.id === id)!;
            const z = k * gap * e;
            const pin = pop(stagger(frame, start + 0.45 * fps, k, 0.12 * fps, 0.5 * fps));
            const [x0, y0, x1, y1] = p.rect;
            const pw = (x1 - x0) * PAGE_W, ph = (y1 - y0) * PAGE_H;
            const tileW = pw, tileH = ph;
            const left = x0 * PAGE_W, top = y0 * PAGE_H;
            return (
              <div key={id} style={{ position: 'absolute', left, top, width: tileW, height: tileH, transformStyle: 'preserve-3d', transform: `translateZ(${z}px)`, opacity: clamp(0.35 + 0.65 * pin) }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 5, border: `3px solid ${p.tint}`, boxShadow: `0 ${6 + 8 * e}px ${14 + 16 * e}px rgba(17,17,20,${0.1 + 0.16 * e})`, overflow: 'hidden', background: '#FFFFFF' }}>
                  <Img src={staticFile(page)} style={{ position: 'absolute', left: -x0 * PAGE_W, top: -y0 * PAGE_H, width: PAGE_W, height: PAGE_H }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* v1.9.0: the flat legend. Each layer's name sits in its own row of a column on the right, top to bottom in reading order, so no label can ever cover another (the
          billboard labels of v1.8.0 did: "Church Name" hid "Header Artwork"). A row appears with its plane and stays through the whole hold. */}
      {(
        <div style={{ position: 'absolute', right: 16, top: 74, bottom: 40, width: Math.min(250, w * 0.56), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {LEGEND.map((id, row) => {
            const p = planes.find((q) => q.id === id)!;
            const k = order.indexOf(id);
            const pin = pop(stagger(frame, start + 0.45 * fps, k, 0.12 * fps, 0.5 * fps));
            return (
              <div key={id} style={{ opacity: clamp(pin * 1.4) * clamp(e * 2.2), translate: `${(1 - clamp(pin)) * 26}px 0px` }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '6px 16px 6px 11px', borderRadius: 999, background: '#FFFFFF', border: `2.5px solid ${p.tint}`, boxShadow: '0 6px 14px rgba(17,17,20,0.14)', fontFamily: FONT.ui, fontWeight: 800, fontSize: 24, color: BRAND.ink, whiteSpace: 'nowrap' }}>
                  <span style={{ width: 13, height: 13, borderRadius: 7, background: p.tint }} />{p.label}
                </div>
                {p.note ? <div style={{ display: 'inline-block', marginTop: 5, marginLeft: 6, padding: '1px 8px', borderRadius: 7, background: 'rgba(255,255,255,0.9)', fontFamily: FONT.mono, fontSize: 16, letterSpacing: 0.8, color: '#4A4A53', whiteSpace: 'nowrap' }}>{p.note}</div> : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
