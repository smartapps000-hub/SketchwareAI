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

export const APP_PLANES: Plane[] = [
  { id: 'export', label: 'Export', rect: [0, 0, 1, 1], tint: '#E56F6F', note: 'APK · AAB' },
  { id: 'build', label: 'Build Engine', rect: [0, 0, 1, 1], tint: '#5E8BC9', note: 'AAPT2 · ECJ · D8' },
  { id: 'libs', label: 'Library Resolver', rect: [0, 0, 1, 1], tint: BRAND.green, note: 'Maven · Google · JitPack' },
  { id: 'blocks', label: 'Visual Blocks', rect: [0, 0, 1, 1], tint: BRAND.orange, note: 'logic editor' },
];

export type ExplodedProps = {
  frame: number; start: number; end: number; fps: number; x: number; y: number; w: number; h: number;
  kind?: 'plp' | 'app'; page?: string; title?: string; tilt?: number;
};

const PAGE_W = 250, PAGE_H = 334;

export const ExplodedLayers: React.FC<ExplodedProps> = ({ frame, start, end, fps, x, y, w, h, kind = 'plp', page = 'plp-pages/christian_01.jpg', title, tilt = 0 }) => {
  const u = (frame - start) / fps, len = (end - start) / fps;
  if (u < -0.05 || u > len + 0.4) return null;
  const planes = kind === 'plp' ? PLP_PLANES : APP_PLANES;
  const enter = smooth(u / 0.35), leave = 1 - smooth((u - (len - 0.45)) / 0.45);
  // explosion: stacked -> apart (0.4 s .. 1.5 s), holds, folds back over the last 0.5 s
  const e = smooth((u - 0.4) / 1.1) * (1 - smooth((u - (len - 0.55)) / 0.5));
  const spin = -36 + Math.sin(u * 0.9) * 5 + tilt;
  const gap = 78;
  const order = kind === 'plp' ? ['footer', 'grid', 'header', 'church', 'verse'] : ['export', 'build', 'libs', 'blocks'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: '#FFFFFF', border: '1.5px solid rgba(17,17,20,0.09)', boxShadow: '0 24px 48px -16px rgba(17,17,20,0.34), 0 6px 14px rgba(17,17,20,0.12)', overflow: 'hidden', opacity: enter * leave, scale: `${0.88 + 0.12 * enter}`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', left: 26, top: 20, fontFamily: FONT.tech, fontWeight: 700, fontSize: 16, letterSpacing: 3.4, color: BRAND.orange }}>{title ?? (kind === 'plp' ? 'PULL-APART VIEW · THE LAYERS' : 'PULL-APART VIEW · THE APP')}</div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', perspective: 1500, perspectiveOrigin: '50% 38%' }}>
        <div style={{ position: 'absolute', left: w / 2 - PAGE_W / 2 - 96, top: h / 2 - PAGE_H / 2 + 24, width: PAGE_W, height: PAGE_H, transformStyle: 'preserve-3d', transform: `rotateX(${58 - 6 * e}deg) rotateZ(${spin}deg) translateZ(${-gap * 1.5 * e}px)` }}>
          {/* a faint outline of the whole sheet stays on the ground */}
          <div style={{ position: 'absolute', inset: 0, border: '2px dashed rgba(17,17,20,0.18)', borderRadius: 8 }} />
          {order.map((id, k) => {
            const p = planes.find((q) => q.id === id)!;
            const z = k * gap * e;
            const pin = pop(stagger(frame, start + 0.45 * fps, k, 0.12 * fps, 0.5 * fps));
            const [x0, y0, x1, y1] = p.rect;
            const pw = (x1 - x0) * PAGE_W, ph = (y1 - y0) * PAGE_H;
            const tileW = kind === 'plp' ? pw : PAGE_W * 0.86, tileH = kind === 'plp' ? ph : 70;
            const left = kind === 'plp' ? x0 * PAGE_W : PAGE_W * 0.07, top = kind === 'plp' ? y0 * PAGE_H : PAGE_H * (0.12 + 0.2 * k);
            return (
              <div key={id} style={{ position: 'absolute', left, top, width: tileW, height: tileH, transformStyle: 'preserve-3d', transform: `translateZ(${z}px)`, opacity: clamp(0.35 + 0.65 * pin) }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: kind === 'plp' ? 5 : 14, border: `3px solid ${p.tint}`, boxShadow: `0 ${6 + 8 * e}px ${14 + 16 * e}px rgba(17,17,20,${0.1 + 0.16 * e})`, overflow: 'hidden', background: '#FFFFFF' }}>
                  {kind === 'plp' ? (
                    <Img src={staticFile(page)} style={{ position: 'absolute', left: -x0 * PAGE_W, top: -y0 * PAGE_H, width: PAGE_W, height: PAGE_H }} />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${p.tint}22, #FFFFFF)`, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 12 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 9, background: p.tint, flex: 'none' }} />
                      <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 21, color: BRAND.ink, whiteSpace: 'nowrap' }}>{p.label}</div>
                    </div>
                  )}
                </div>
                {/* the billboard label: counter-rotated so it always faces the viewer */}
                <div style={{ position: 'absolute', left: tileW + 14, top: tileH / 2 - 16, transformOrigin: '0% 50%', transform: `rotateZ(${-spin}deg) rotateX(${-(58 - 6 * e)}deg)`, opacity: clamp(pin * 1.4) * e, whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px 6px 10px', borderRadius: 999, background: '#FFFFFF', border: `2px solid ${p.tint}`, boxShadow: '0 6px 14px rgba(17,17,20,0.14)', fontFamily: FONT.ui, fontWeight: 800, fontSize: 17, color: BRAND.ink }}>
                    <span style={{ width: 12, height: 12, borderRadius: 6, background: p.tint }} />{p.label}
                  </div>
                  {p.note ? <div style={{ marginTop: 4, marginLeft: 6, fontFamily: FONT.mono, fontSize: 13, letterSpacing: 1, color: '#5A5A63' }}>{p.note}</div> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
