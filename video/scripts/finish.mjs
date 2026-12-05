// Loudness finish for a rendered master: -14 LUFS integrated / -1 dBTP true peak, video stream copied
// untouched (libx264 crf 15 yuv420p from the render), AAC 320 kb/s 48 kHz, +faststart.
// How: the mix is decoded to PCM, gain + a stereo-linked look-ahead true-peak limiter run here in
// Node (peaks between samples found by 4x windowed-sinc interpolation, 5 ms look-ahead, 80 ms
// release), the result is measured with ffmpeg's EBU R128 loudnorm scanner and the gain corrected
// until it lands within 0.3 LU; the true peak of the final file is measured too (ceiling lowered and
// redone while it passes -1 dBTP, e.g. after AAC encoding).
// Uses Remotion's bundled ffmpeg (`npx remotion ffmpeg`), so a PC needs only Node.js.
// Usage: node scripts/finish.mjs <raw .mkv/.mp4/.wav> <final .mp4|.wav>
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const [input, output] = process.argv.slice(2);
if (!input || !output || !existsSync(input)) {
  console.error("usage: node scripts/finish.mjs <raw render> <final.mp4|final.wav>");
  process.exit(2);
}
const TARGET_I = -14;
const TARGET_TP = -1;
const isWin = process.platform === "win32";
const tmp = (s) => `${output}.${s}.wav`;

const run = (tool, args) => {
  const r = spawnSync(isWin ? "npx.cmd" : "npx", ["remotion", tool, ...args], { encoding: "utf8", maxBuffer: 1 << 26, shell: isWin });
  if (r.status !== 0) {
    console.error(r.stderr || r.stdout);
    throw new Error(`${tool} failed (${r.status})`);
  }
  return `${r.stdout}\n${r.stderr}`;
};
const measure = (file) => {
  const out = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af",
    `loudnorm=I=${TARGET_I}:TP=${TARGET_TP}:LRA=20:print_format=json`, "-f", "null", "-"]);
  const j = JSON.parse(out.slice(out.lastIndexOf("{"), out.lastIndexOf("}") + 1));
  return { I: Number(j.input_i), TP: Number(j.input_tp), LRA: Number(j.input_lra) };
};

// --- PCM 16-bit WAV in/out (stereo 48 kHz, as decoded below) ---------------------------------
const readWav = (file) => {
  const b = readFileSync(file);
  let p = 12;
  let fmt = null;
  while (p + 8 <= b.length) {
    const id = b.toString("ascii", p, p + 4);
    let size = b.readUInt32LE(p + 4);
    if (id === "fmt ") fmt = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12) };
    if (id === "data") {
      if (size === 0 || size === 0xffffffff || p + 8 + size > b.length) size = b.length - p - 8; // streamed header
      const n = Math.floor(size / 2 / fmt.ch);
      const chans = Array.from({ length: fmt.ch }, () => new Float32Array(n));
      for (let i = 0; i < n; i++) for (let c = 0; c < fmt.ch; c++) chans[c][i] = b.readInt16LE(p + 8 + (i * fmt.ch + c) * 2) / 32768;
      return { sr: fmt.sr, chans };
    }
    p += 8 + size + (size & 1);
  }
  throw new Error(`no audio data in ${file}`);
};
const writeWav = (file, sr, chans) => {
  const n = chans[0].length;
  const ch = chans.length;
  const b = Buffer.alloc(44 + n * ch * 2);
  b.write("RIFF", 0, "ascii");
  b.writeUInt32LE(36 + n * ch * 2, 4);
  b.write("WAVEfmt ", 8, "ascii");
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(ch, 22);
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * ch * 2, 28);
  b.writeUInt16LE(ch * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36, "ascii");
  b.writeUInt32LE(n * ch * 2, 40);
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++, o += 2) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(chans[c][i] * 32767))), o);
  writeFileSync(file, b);
};

// 4x true-peak estimate: the values at n + 1/4, 2/4, 3/4 from a Hann-windowed sinc over 16 samples.
const TAPS = 8;
const PHASES = [1, 2, 3].map((p) => {
  const c = [];
  for (let k = -TAPS + 1; k <= TAPS; k++) {
    const x = k - p / 4;
    const sinc = Math.sin(Math.PI * x) / (Math.PI * x);
    c.push(sinc * (0.5 + 0.5 * Math.cos((Math.PI * x) / TAPS)));
  }
  const sum = c.reduce((a, b) => a + b, 0);
  return c.map((v) => v / sum);
});
/** Peak magnitude of each channel at and just after every sample (sample value and 3 in-between points). */
const truePeaks = (chans) => {
  const n = chans[0].length;
  const pk = new Float32Array(n);
  for (const ch of chans) {
    for (let i = 0; i < n; i++) {
      let m = Math.abs(ch[i]);
      if (i >= TAPS - 1 && i + TAPS < n) {
        for (const c of PHASES) {
          let v = 0;
          for (let k = 0; k < c.length; k++) v += c[k] * ch[i - TAPS + 1 + k];
          if (Math.abs(v) > m) m = Math.abs(v);
        }
      }
      if (m > pk[i]) pk[i] = m;
    }
  }
  return pk;
};

/** Gain, then stereo-linked look-ahead limiter on the true peaks: sliding minimum of the needed gain over
 *  the look-ahead, instant attack / exponential release, then a trailing box filter of the look-ahead
 *  length (the gain is already down by the time a peak arrives, and there are no steps). */
const limit = (chans, peaks, sr, gainDb, ceilDb) => {
  const n = chans[0].length;
  const G = Math.pow(10, gainDb / 20);
  const C = Math.pow(10, ceilDb / 20);
  const L = Math.max(1, Math.round(0.005 * sr));
  const req = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // the 16-tap interpolation reaches 8 samples either side: hold the need over that span too
    let pk = 0;
    for (let j = Math.max(0, i - TAPS); j <= Math.min(n - 1, i + TAPS); j++) if (peaks[j] > pk) pk = peaks[j];
    pk *= G;
    req[i] = pk > C ? C / pk : 1;
  }
  // forward-looking sliding min over [i, i+L] (monotonic deque)
  const m = new Float32Array(n);
  const dq = new Int32Array(n + L + 1);
  let h = 0;
  let tl = 0;
  for (let j = 0; j < n + L; j++) {
    if (j < n) {
      while (tl > h && req[dq[tl - 1]] >= req[j]) tl--;
      dq[tl++] = j;
    }
    const i = j - L;
    if (i >= 0) {
      while (dq[h] < i) h++;
      m[i] = req[dq[h]];
    }
  }
  const rel = 1 - Math.exp(-1 / (0.08 * sr));
  let r = m[0]; // start already at the gain the opening samples need (a hit at t = 0)
  const ring = new Float32Array(L).fill(r);
  let acc = L * r;
  const out = chans.map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) {
    r = Math.min(m[i], r + (1 - r) * rel);
    acc += r - ring[i % L];
    ring[i % L] = r;
    const g = acc / L; // trailing mean of the released gain
    for (let c = 0; c < chans.length; c++) out[c][i] = chans[c][i] * G * g;
  }
  return out;
};

const outIsWav = output.toLowerCase().endsWith(".wav");
const pcm = tmp("pcm");
run("ffmpeg", ["-hide_banner", "-nostats", "-y", "-i", input, "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", pcm]);
const before = measure(pcm);
console.log(`input   : ${before.I} LUFS integrated, ${before.TP} dBTP true peak, LRA ${before.LRA}`);
const { sr, chans } = readWav(pcm);
const peaks = truePeaks(chans);

let ceil = -1.5;
let gainDb = TARGET_I - before.I;
let final = null;
for (let pass = 1; pass <= 12 && !final; pass++) {
  const limited = tmp("lim");
  writeWav(limited, sr, limit(chans, peaks, sr, gainDb, ceil));
  const got = measure(limited);
  if (Math.abs(got.I - TARGET_I) > 0.3) {
    console.log(`pass ${pass}  : gain ${gainDb.toFixed(2)} dB, ceiling ${ceil} dBTP -> ${got.I} LUFS (adjusting gain)`);
    gainDb += TARGET_I - got.I;
    continue;
  }
  if (outIsWav) {
    run("ffmpeg", ["-hide_banner", "-nostats", "-y", "-i", limited, "-c:a", "pcm_s16le", output]);
  } else {
    run("ffmpeg", ["-hide_banner", "-nostats", "-y", "-i", input, "-i", limited, "-map", "0:v:0", "-map", "1:a:0",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", output]);
  }
  const f = measure(output);
  console.log(`pass ${pass}  : gain ${gainDb.toFixed(2)} dB, ceiling ${ceil} dBTP -> ${f.I} LUFS, ${f.TP} dBTP`);
  if (f.TP > TARGET_TP || Math.abs(f.I - TARGET_I) > 0.3) {
    if (f.TP > TARGET_TP) ceil -= Math.max(0.2, f.TP - TARGET_TP + 0.1);
    else gainDb += TARGET_I - f.I;
    continue;
  }
  final = f;
}
for (const s of ["pcm", "lim"]) rmSync(tmp(s), { force: true });
if (!final) {
  console.error("loudness: could not reach -14 LUFS / -1 dBTP in 12 passes");
  process.exit(1);
}
const probe = run("ffprobe", ["-v", "error", "-show_entries",
  "stream=codec_name,width,height,pix_fmt,r_frame_rate,sample_rate:format=duration,size", "-of", "default=nw=1", output]);
console.log(probe.trim());
console.log(`loudness OK: ${final.I} LUFS integrated, ${final.TP} dBTP true peak`);
