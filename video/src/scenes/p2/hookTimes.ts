// p2-hook timing for the full master (pure data, no React). Base: P2Preview30's hook30Master() (every time from the owner's
// approved voice words; beat 1 master time = preview time, the hook segment starts at master frame 0). Changes for the master:
// - the phone (new 3D chassis) enters ON "mee mobile lone": it starts on "mee" and lands on the end of "lone";
// - no 360 / 90-degree flip at "ela create ...": a gentle tilt swing inside +-18 deg, the screen cross-fades to the save menu;
// - the "100% free" black pill is the global caption's turmeric highlight pill (Captions.tsx HIGHLIGHT[1]).
import { HOOK_W, hook30Master, preview30Cues } from "../../data/p2Preview30Times";
import { chassisShineFrames } from "../../engine/PhoneChassis";

const fr = (s: number) => Math.round(s * 60);

export const hookTimesP2 = () => {
  const M = hook30Master();
  const s = (i: number) => HOOK_W[i].ms;
  const e = (i: number) => HOOK_W[i].me;
  const phoneIn = s(24); // "mee"
  const phoneLand = e(26); // end of "lone"
  const swingAt = M.T.flipF; // "ela": where the preview flipped the phone
  const swingDur = 0.65;
  const swapF = fr(swingAt + 0.28); // screen cross-fade (8 f) to the real save menu (with the Part 2 August sheet)
  return {
    M,
    phoneIn,
    phoneLand,
    entryF: fr(phoneIn),
    entryDur: Math.max(24, fr(phoneLand) - fr(phoneIn)),
    swingAt,
    swingDur,
    swapF,
    gridImpact: fr(phoneLand),
    rec1: { ...M.V.rec1, at: fr(phoneIn) },
    rec2: M.V.rec2,
    // v3: the first diagonal metal shine starts on the landing (end of "lone"), then every CHASSIS.SWEEP_EVERY (4 s)
    sweepPhase: fr(phoneIn) + Math.max(24, fr(phoneLand) - fr(phoneIn)),
  };
};
export type HookP2 = ReturnType<typeof hookTimesP2>;

export type CueP2 = { t: number; sfx: string; gain_db: number; note: string };

/** src/data/p2cues/p2-hook.json: the preview's hook cues re-timed for the master (seconds from the segment start = master s) */
export const hookCuesP2 = (segSeconds: number): CueP2[] => {
  const H = hookTimesP2();
  const f2s = (f: number) => Math.round((f / 60) * 1000) / 1000;
  const old = preview30Cues().filter((c) => c.t < segSeconds);
  const drop = (w: string) =>
    /edge-spin|deep whoosh under the spin|recording A05|phone settles|grid heads|black pill|360 flip|screen swaps|specular edge shine/.test(w);
  const cues: CueP2[] = old.filter((c) => !drop(c.what)).map((c) => ({ t: c.t, sfx: c.file, gain_db: -c.gain_db_under_voice, note: c.what }));
  cues.push(
    { t: f2s(H.entryF), sfx: "whoosh_deep_5.wav", gain_db: -12, note: "E: 3D chassis rises in on 'mee mobile lone' (tilt settles, no flip)" },
    { t: f2s(H.rec1.at), sfx: "swipe_1.wav", gain_db: -20, note: "E: real PixelLab recording A05 (221241 0:42.3, 4x) on the phone screen" },
    { t: f2s(H.entryF + H.entryDur), sfx: "click_mouse_3.wav", gain_db: -15, note: "E: phone lands on the end of 'lone' (2-frame hit-stop)" },
    { t: f2s(H.gridImpact), sfx: "whoosh_deep_5.wav", gain_db: -16, note: "E: grid heads reach the phone border on its landing" },
    { t: f2s(fr(HOOK_W[27].ms)), sfx: "ding", gain_db: -18, note: "F: turmeric highlight pill opens behind the caption '100% free'" },
    { t: f2s(fr(H.swingAt)), sfx: "swipe_1.wav", gain_db: -14, note: "G: phone tilt swing (+-14 deg, no flip)" },
    { t: f2s(H.swapF), sfx: "click_mouse_3.wav", gain_db: -18, note: "G: screen cross-fades to PixelLab's real save menu (Part 2 August sheet)" },
  );
  for (const f of chassisShineFrames(H.sweepPhase, H.entryF, Math.round(segSeconds * 60) - 30)) {
    cues.push({ t: f2s(f), sfx: "metal_shimmer", gain_db: -3, note: "v3: diagonal brushed-metal shine sweep over the chassis ring, bezel and rails" });
  }
  return cues.sort((a, b) => a.t - b.t);
};
