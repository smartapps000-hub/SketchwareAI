// Engine 2 primitive: one layered 2D puppet from the V9.2 pack's rigs (video/public/v9/rigs/<rig>/, fetched from the private source repo by
// fetch-sources.sh), driven by the MEASURED audio: a mouth-shape letter per frame (analyze.py: loudness + zero-crossing rate, an amplitude
// based mouth, not a phoneme alignment), a deterministic blink, arm poses and head / torso sway.
//
// Honest limits (the pack's own guide says "Not a facial rig"): the characters are photo cut-outs split into head, mouth shapes, eyes-closed,
// body and arms. There is no mesh, no 3D and no phoneme lip-sync. The Editor also has three whole-body expression poses (crying, irritated,
// celebrating) that are single pictures with no mouth layers; they are used for those emotions and animate only by bob and squash.
import React from 'react';
import { Img, staticFile } from 'remotion';
import raw from './rig_pivots.json';

type Layer = { file: string; origin: number[]; size: number[]; pivot: number[]; anchor: number[] };
type Rig = { canvas: number[]; neckAnchor: number[]; feetAnchor: number[]; layers: Record<string, Layer> };
const rigs = raw as unknown as Record<string, Rig & { variants?: Record<string, string> }>;
const asset = (s: string) => staticFile('v9/' + s);

export type RigKey = 'samba' | 'ananya' | 'editor' | 'chitti';
export type ArmPose = 'idle' | 'explain_open' | 'point_screen';
export const MOUTH: Record<string, string> = { r: 'rest', m: 'mbp', a: 'aa', o: 'oo', e: 'ee', f: 'fv' };
export type EditorPose = 'crying' | 'irritated' | 'celebrating';
export const EDITOR_POSE_SIZE: Record<EditorPose, [number, number]> = { crying: [517, 1019], irritated: [856, 1019], celebrating: [703, 1019] };

export type PuppetProps = {
  rig: RigKey; x: number; y: number; height: number;
  mouth?: string;            // r m a o e f
  blink?: boolean;
  arm?: ArmPose; leftArm?: ArmPose;
  shoulder?: number; elbow?: number;   // degrees of the idle (segmented) arm
  headTilt?: number; torso?: number; breath?: number;
  pose?: EditorPose;         // editor only: a whole-body expression picture
  head?: string;             // chitti only: logos/<head>.png (aitechapp, sketchware_ai, pixellab_original, za ...)
  dx?: number; dy?: number; rot?: number; sx?: number; sy?: number;   // antics (applied about the feet)
  opacity?: number; shadow?: boolean; tint?: string;
  tearT?: number;            // editor crying pose only: seconds, animates tears running down the cheeks (the pack's picture shows closed eyes and an open mouth, which reads as laughing at a distance)
};

const piece = (l: Layer, rot = 0, extra: React.CSSProperties = {}) => (
  <Img src={asset(l.file)} style={{ position: 'absolute', left: l.origin[0], top: l.origin[1], width: l.size[0], height: l.size[1], transformOrigin: `${l.pivot[0]}px ${l.pivot[1]}px`, transform: `rotate(${rot}deg)`, ...extra }} />
);

const Chain: React.FC<{ rig: Rig; left?: boolean; shoulder: number; elbow: number }> = ({ rig, left, shoulder, elbow }) => {
  const L = rig.layers, p = left ? 'arm_left_' : 'arm_', u = L[p + 'upper'], v = L[p + 'forearm'];
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: `${u.anchor[0]}px ${u.anchor[1]}px`, transform: `rotate(${shoulder}deg)` }}>
      {piece(u)}{piece(v, elbow)}
    </div>
  );
};

/** A soft three-layer contact shadow under the feet (the character stands on an open floor, no card, no border). */
export const ContactShadow: React.FC<{ x: number; y: number; h: number; opacity?: number }> = ({ x, y, h, opacity = 1 }) => (
  <>
    {[{ w: 0.36, b: 0.026, o: 0.13 }, { w: 0.26, b: 0.013, o: 0.17 }, { w: 0.17, b: 0.004, o: 0.3 }].map((v, i) => (
      <div key={i} style={{ position: 'absolute', left: x - (h * v.w) / 2, top: y - h * 0.011, width: h * v.w, height: h * 0.022, background: '#262934', borderRadius: '50%', opacity: v.o * opacity, filter: `blur(${h * v.b}px)` }} />
    ))}
  </>
);

/** Tears for the whole-body crying picture, drawn over it in the picture's own pixel space (517 x 1019): each eye gets a wet streak and
 *  three drops that run down the cheek in turn. Eye positions measured on editor_crying.png (just below the closed eyes, inside the cheek). */
const TEAR_EYES: [number, number][] = [[185, 100], [239, 99]];
const Tears: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TEAR_EYES.map(([ex, ey], e) => {
      const side = e === 0 ? -1 : 1;
      return (
        <React.Fragment key={e}>
          <div style={{ position: 'absolute', left: ex - 2, top: ey, width: 4, height: 42, borderRadius: 3, background: 'linear-gradient(rgba(170,214,242,0.55), rgba(170,214,242,0))' }} />
          {[0, 0.34, 0.67].map((ph, i) => {
            const u = (t * 0.85 + ph + e * 0.21) % 1, env = Math.sin(Math.PI * Math.min(1, u * 1.15));
            return (
              <div key={i} style={{ position: 'absolute', left: ex - 5.5 + side * u * 1.5, top: ey + 3 + u * 62, width: 11, height: 17, opacity: Math.max(0, env) * 0.95,
                borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%', background: 'linear-gradient(160deg, #F4FBFF 0%, #A9D6F2 55%, #6FB1DC 100%)', border: '1px solid rgba(70,140,195,0.75)',
                boxShadow: '0 1px 2px rgba(40,90,140,0.35)' }} />
            );
          })}
        </React.Fragment>
      );
    })}
  </>
);

export const RigPuppet: React.FC<PuppetProps> = ({
  rig, x, y, height, mouth = 'r', blink = false, arm = 'idle', leftArm = 'idle', shoulder = 0, elbow = 0, headTilt = 0, torso = 0, breath = 0,
  pose, head = 'aitechapp', dx = 0, dy = 0, rot = 0, sx = 1, sy = 1, opacity = 1, shadow = true, tint, tearT,
}) => {
  const filter = tint ? tint : undefined;
  // the antic transform is applied about the feet: translate, rotate, squash
  const wrap: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sx}, ${sy})`, opacity, filter };
  if (rig === 'editor' && pose) {
    const [pw, ph] = EDITOR_POSE_SIZE[pose];
    const s = height / ph;
    return (
      <div style={wrap}>
        {shadow ? <ContactShadow x={x + dx} y={y} h={height} opacity={opacity} /> : null}
        <div style={{ position: 'absolute', left: x - (pw * s) / 2, top: y - height, width: pw * s, height, transformOrigin: '50% 100%', transform: `rotate(${torso}deg)` }}>
          <Img src={asset(`rigs/editor/editor_${pose}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          {pose === 'crying' && tearT !== undefined ? (
            <div style={{ position: 'absolute', left: 0, top: 0, width: pw, height: ph, transformOrigin: '0 0', transform: `scale(${s})` }}><Tears t={tearT} /></div>
          ) : null}
        </div>
      </div>
    );
  }
  if (rig === 'chitti') {
    const r = raw.chitti, [cw, ch] = r.canvas, s = height / ch;
    return (
      <div style={wrap}>
        {shadow ? <ContactShadow x={x + dx} y={y} h={height} opacity={opacity} /> : null}
        <div style={{ position: 'absolute', left: x - 305 * s, top: y - (ch - 3) * s, width: cw, height: ch, transform: `scale(${s})`, transformOrigin: '0 0' }}>
          <Img src={asset('rigs/chitti/body_base.png')} style={{ position: 'absolute', inset: 0, width: cw, height: ch, transformOrigin: '305px 205px', transform: `rotate(${torso}deg)` }} />
          <div style={{ position: 'absolute', left: 202.5, top: 10, width: 205, height: 195, transformOrigin: '50% 100%', transform: `rotate(${headTilt + torso * 0.5}deg)` }}>
            <Img src={asset(`logos/${head}.png`)} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }} />
          </div>
        </div>
      </div>
    );
  }
  const r = rigs[rig] as Rig, s = height / r.canvas[1], L = r.layers;
  return (
    <div style={wrap}>
      {shadow ? <ContactShadow x={x + dx} y={y} h={height} opacity={opacity} /> : null}
      <div style={{ position: 'absolute', left: x - r.feetAnchor[0] * s, top: y - r.feetAnchor[1] * s, width: r.canvas[0], height: r.canvas[1], transformOrigin: '0 0', transform: `scale(${s})` }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${r.feetAnchor[0]}px ${r.feetAnchor[1]}px`, transform: `rotate(${torso}deg)` }}>
          {leftArm === 'idle' ? <Chain rig={r} left shoulder={-shoulder * 0.4} elbow={-elbow * 0.4} /> : piece(L['arm_left_' + leftArm], -shoulder * 0.4)}
          {piece(L.body_base, 0, { transform: `translateY(${breath * 0.3}px)` })}
          {arm === 'idle' ? <Chain rig={r} shoulder={shoulder} elbow={elbow} /> : piece(L['arm_' + arm], shoulder)}
          <div style={{ position: 'absolute', inset: 0, transformOrigin: `${r.neckAnchor[0]}px ${r.neckAnchor[1]}px`, transform: `rotate(${headTilt}deg)` }}>
            {piece(L.head_base)}
            {piece(L['mouth_' + (MOUTH[mouth] ?? 'rest')])}
            {blink ? piece(L.eyes_closed) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Deterministic blink (a few frames about every 3.2 s, a different rhythm per actor). */
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
export const blinkAt = (f: number, fps: number, id: string): boolean => {
  const period = Math.round(fps * 3.2);
  const off = hash(id) % period;
  const n = Math.floor((f + off) / period);
  const jitter = hash(`${id}:${n}`) % Math.max(1, Math.round(0.5 * fps));
  const k = (f + off) % period;
  return k >= jitter && k < jitter + Math.max(2, Math.round(0.1 * fps));
};
