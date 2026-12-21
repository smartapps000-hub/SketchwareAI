import { loadFont } from "@remotion/fonts";
import { getInputProps, staticFile } from "remotion";
import TLJ from "./timeline.json";

export const W = 1280, H = 720, FPS = 30;
export type Cap = [number, number, string];
export type Turn = { id: string; spk: "A" | "B" | "H"; voice: string; pan: number; t0: number; dur: number; t1: number; f0: number; f1: number; measured: boolean; vo: string | null; cap: Cap[] };
export const TLN = TLJ as unknown as {
  total: number; total_s: number; teaser: number; turns: Turn[]; groups: { id: string; f0: number; f1: number }[];
  react: { f0: number; f1: number; turn: string; who: string }[]; snaps: { t: number; dur: number; turn: string }[];
  pw: { badge: string; turn: string; f0: number; f1: number; phrase_f0: number }[];
  icard: { f0: number; f1: number; turn_start_mmss: string; phrase_mmss: string };
};
export const TURN = (id: string) => TLN.turns.find((t) => t.id === id)!;
/** [first.f0, last.f1] of a list of turn ids */
export const SPAN = (a: string, b: string = a): [number, number] => [TURN(a).f0, TURN(b).f1];
export const cl = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (x: number) => { const t = cl(x); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const ei = (x: number) => Math.pow(cl(x), 3);
export const eio = (x: number) => { const t = cl(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const spring = (x: number, over = 1.7) => { const t = cl(x) - 1; return 1 + (over + 1) * t * t * t + over * t * t; };
export const UITE = "UiGrotesk, NotoTelugu, sans-serif";
export const INK = "#111114", ESP = "#3A2A1C", GOLD = "#FFC247", ORANGE = "#FF7900", GREEN = "#16A34A", RED = "#E5484D";
export const PROPS = getInputProps() as { zipPassword?: string; draft?: boolean; smoke?: boolean };
export const DRAFT = PROPS.draft !== false;          // the "PENDING VO" badge shows only on a draft with unmeasured turns
export const ZIP_PASSWORD: string | null = typeof PROPS.zipPassword === "string" && PROPS.zipPassword.length > 0 ? PROPS.zipPassword : null;
// Anek Telugu (OFL) for the branding sample
export const fontsPanch = Promise.all([
  loadFont({ family: "AnekTelugu", url: staticFile("fonts/anek-telugu-telugu-800-normal.woff2"), weight: "800" }),
  loadFont({ family: "AnekTelugu", url: staticFile("fonts/anek-telugu-telugu-700-normal.woff2"), weight: "700" }),
]);
export const sheet = (n: number, px = 1536) => staticFile(`calendar/sheets/m${String(n).padStart(2, "0")}_${px}.jpg`);
export const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTHS_TE = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];
