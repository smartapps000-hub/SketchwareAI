import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { F } from "./tokens";

const OSO: Array<[string, string, "normal" | "italic"]> = [
  ["open-sauce-one-latin-400-normal.woff2", "400", "normal"],
  ["open-sauce-one-latin-500-normal.woff2", "500", "normal"],
  ["open-sauce-one-latin-700-normal.woff2", "700", "normal"],
  ["open-sauce-one-latin-800-normal.woff2", "800", "normal"],
  ["open-sauce-one-latin-400-italic.woff2", "400", "italic"],
  ["open-sauce-one-latin-700-italic.woff2", "700", "italic"],
  ["open-sauce-one-latin-800-italic.woff2", "800", "italic"],
];

const FRAUNCES: Array<[string, "normal" | "italic"]> = [
  ["400", "normal"], ["400", "italic"], ["600", "normal"], ["600", "italic"],
  ["700", "normal"], ["700", "italic"], ["900", "normal"], ["900", "italic"],
];

/** Loaded once at module load; Remotion waits for loadFont() before rendering any frame. */
export const fontsReady = Promise.all([
  ...OSO.map(([file, weight, style]) =>
    loadFont({ family: F.body, url: staticFile(`fonts/${file}`), weight, style }),
  ),
  loadFont({ family: F.mono, url: staticFile("fonts/jetbrains-mono-latin-400-normal.woff2"), weight: "400" }),
  loadFont({ family: F.mono, url: staticFile("fonts/jetbrains-mono-latin-700-normal.woff2"), weight: "700" }),
  // Hero lines (M13): Anton condensed, Archivo Black wide. Blacklist is retired (no licence file).
  loadFont({ family: F.display, url: staticFile("fonts/anton-latin-400-normal.woff2"), weight: "400" }),
  loadFont({ family: F.heroWide, url: staticFile("fonts/archivo-black-latin-400-normal.woff2"), weight: "400" }),
  ...FRAUNCES.map(([weight, style]) =>
    loadFont({ family: F.story, url: staticFile(`fonts/fraunces-latin-${weight}-${style}.woff2`), weight, style }),
  ),
  ...(["500", "700", "800"] as const).map((weight) =>
    loadFont({ family: F.ui, url: staticFile(`fonts/plus-jakarta-sans-latin-${weight}-normal.woff2`), weight }),
  ),
  // Part 2 hook "free" slam only (owner, 11 Dec 2026): Noto Sans Telugu Black, SIL OFL (public/fonts/OFL-NotoSansTelugu.txt)
  loadFont({ family: "NotoSansTeluguMeme", url: staticFile("fonts/noto-sans-telugu-telugu-900-normal.woff2"), weight: "900" }),
  ...(["500", "700"] as const).map((weight) =>
    loadFont({ family: F.uiTech, url: staticFile(`fonts/space-grotesk-latin-${weight}-normal.woff2`), weight }),
  ),
]);
