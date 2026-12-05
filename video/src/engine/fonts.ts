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

/** Loaded once at module load; Remotion waits for loadFont() before rendering any frame. */
export const fontsReady = Promise.all([
  ...OSO.map(([file, weight, style]) =>
    loadFont({ family: F.body, url: staticFile(`fonts/${file}`), weight, style }),
  ),
  loadFont({ family: F.mono, url: staticFile("fonts/jetbrains-mono-latin-400-normal.woff2"), weight: "400" }),
  loadFont({ family: F.mono, url: staticFile("fonts/jetbrains-mono-latin-700-normal.woff2"), weight: "700" }),
  // Blacklist slot: drop the licensed file at public/fonts/blacklist.woff2 and change this url.
  loadFont({ family: F.display, url: staticFile("fonts/anton-latin-400-normal.woff2"), weight: "400" }),
]);
