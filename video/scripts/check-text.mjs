// Fails when any source or data file holds Telugu script (U+0C00-U+0C7F): every on-screen word must
// be phonetic Telugu in English letters (owner's rule).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["src"];
// Owner's instruction of 11 Dec 2026: the Part 2 hook's "free" slam is written in bold Telugu script. That one word lives in
// exactly one file; nothing else in src/ may hold Telugu script.
const TELUGU_ALLOW = new Set([join("src", "scenes", "p2", "teluguMeme.ts")]);
const bad = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|json|mjs)$/.test(name)) {
      readFileSync(p, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/[ఀ-౿]/.test(line) && !TELUGU_ALLOW.has(p)) bad.push(`${p}:${i + 1}: ${line.trim()}`);
          // owner, 10 Dec 2026: the outro caption once read "AI Tech Eap": that misspelling must never reach a frame
          if (/AI Tech E[ae]p/i.test(line)) bad.push(`${p}:${i + 1}: brand misspelling: ${line.trim()}`);
        });
    }
  }
};
roots.forEach(walk);
if (bad.length) {
  console.error(`Telugu script found (use phonetic English letters):\n${bad.join("\n")}`);
  process.exit(1);
}
console.log("check:text OK - no Telugu script in src/");
