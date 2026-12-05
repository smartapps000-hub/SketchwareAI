// Scoped look at one beat of the teaser: turns a named MARKER (M16), an act name or plain seconds into frame
// numbers and renders only those stills. Nothing else is read, built or rendered: this is the "touch only the
// segment you are changing" step of docs/lean-workflow.md.
//
//   node scripts/marker.mjs list                        names, seconds, frames of every marker, act and sting beat (no browser)
//   node scripts/marker.mjs MARKER_VORTEX_PEAK          one still on the beat (quarter size) -> out/marker/
//   node scripts/marker.mjs MARKER_LOCKUP 29.5 a3       several at once; a3 = act 3's first, middle and last frame
//   node scripts/marker.mjs MARKER_FIRST_SHOT --around 0.3   beat -0.3 s, beat, beat +0.3 s (before / on / after)
//   options: --scale 0.5 (default 0.25)   --out out/marker   --props '{"jaiHindSting":true}'   --comp Teaser
//
// Needs REMOTION_BROWSER=<chrome> in a cloud session (see README). `list` works anywhere, even without node_modules
// browser. Reads src/data/videoData.ts through esbuild, so the numbers are always the file's, never a copy.
import { buildSync } from "esbuild";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = argv[i + 1];
  argv.splice(i, 2);
  return v;
};
const scale = opt("scale", "0.25");
const outDir = opt("out", "out/marker");
const around = Number(opt("around", "0"));
const props = opt("props", "");
const comp = opt("comp", "Teaser");
const targets = argv;

// videoData.ts has no imports, so one esbuild pass gives a plain module we can import.
const built = buildSync({
  entryPoints: [resolve("src/data/videoData.ts")],
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  logLevel: "silent",
});
const data = await import("data:text/javascript;base64," + Buffer.from(built.outputFiles[0].text).toString("base64"));
const { FPS, DURATION_S, MARKERS, ACTS, STING } = data;
const frame = (s) => Math.max(0, Math.round(s * FPS));

const rows = [
  ...Object.entries(MARKERS).map(([name, s]) => [name, s]),
  ...Object.entries(ACTS).map(([k, a]) => [`${k} ${a.name}`, a.from]),
  ["STING strike 1", DURATION_S + STING.strike1],
  ["STING strike 2", DURATION_S + STING.strike2],
  ["STING cut", DURATION_S + STING.cut],
];

if (!targets.length || targets[0] === "list") {
  console.log(`fps ${FPS}, teaser ${DURATION_S} s = ${DURATION_S * FPS} frames (sting adds ${STING.seconds} s, needs --props with jaiHindSting)`);
  for (const [name, s] of rows) console.log(`${name.padEnd(28)} ${s.toFixed(3).padStart(7)} s  frame ${String(frame(s)).padStart(4)}`);
  process.exit(0);
}

const seconds = [];
for (const t of targets) {
  if (t in MARKERS) seconds.push(MARKERS[t]);
  else if (/^a[1-4]$/.test(t)) {
    const a = ACTS[t];
    seconds.push(a.from, (a.from + a.to) / 2, a.to - 1 / FPS);
  } else if (!Number.isNaN(Number(t))) seconds.push(Number(t));
  else {
    console.error(`unknown target "${t}". Run: node scripts/marker.mjs list`);
    process.exit(2);
  }
}
const frames = [];
for (const s of seconds) for (const d of around ? [-around, 0, around] : [0]) frames.push(frame(s + d));
const unique = [...new Set(frames)].sort((a, b) => a - b);
console.log(`frames ${unique.join(", ")} at scale ${scale} -> ${outDir}`);

const env = { ...process.env, COMP: comp };
if (props) env.PROPS = props;
const run = spawnSync("node", ["scripts/stills.mjs", outDir, scale, ...unique.map(String)], { stdio: "inherit", env });
process.exit(run.status ?? 1);
