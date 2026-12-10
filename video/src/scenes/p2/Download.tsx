// p2-download-mid (beat 9, 27.6 s voice). Three phases timed to the owner's Tanglish words (props/p2-captions-master.json):
//   A 0.0-6.9   "Part 2 mariyu Part 1 direct download links description lo unnai. 100 likes datite without password zip link ..."
//               -> LINKS IN THE DESCRIPTION card with the two ZIP names (never a URL, never a password), like counter to 100
//   B 7.0-11.9  "Starting lo cheppina important vishayam ... guess chesi comment cheyandi" -> guess reminder + the FIRST kumkum
//               IMPORTANT badge (one of the two in the whole video) on the word "important"
//   C 12.2-end  "Oka chinna rule: ..." -> the rule card; every rule sentence is the owner's exact wording (docs/part2-credit-note.txt)
// The right column holds the cards; the left keeps short product headlines above the global caption plate (bottom-left).
import React from "react";
import { useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { clamp01, easeInOutCubic, lerp } from "../../engine/motion";
import type { Segment } from "./clock";
import { Bubble, Card, Headline, INK, ImportantBadge, LikeCounter, Padlock, TurmericPill, ZipIcon, fade, pop, win } from "./EndKit";

// segment seconds (master word time - 216.68)
const T = {
  zip2: 0.25, zip1: 0.9, desc: 2.2, likes: 3.3, likesDone: 5.6, nopw: 4.5, aOut: 6.9,
  bIn: 7.0, important: 8.0, guess: 9.3, comment: 11.2, bOut: 11.9,
  rule: 12.2, sell: 14.2, noResale: 17.5, credit: 22.1, creators: 24.6,
};

const ZIPS = ["2027-Telugu-Calendar-Part2-Jul-Dec.zip", "2027-Telugu-Calendar-Part1-Jan-Jun.zip"];

// the owner's exact wording (docs/part2-credit-note.txt); the bold headers are our short labels
const RULES: Array<{ at: number; mark: "ok" | "no" | "heart" | "play"; head: string; text: string }> = [
  { at: T.sell, mark: "ok", head: "PRINT · PUBLISH · SELL", text: "Local shops, businesses and individuals may print, publish and sell calendars made from these files under their own shop name and logo." },
  { at: T.noResale, mark: "no", head: "NO RE-UPLOAD · NO RESALE OF THE FILES", text: "Re-uploading or reselling the raw ZIP, PLP or PNG files is not allowed." },
  { at: T.credit, mark: "heart", head: "KEEP THE CREDIT ON THE PRINT", text: "Keeping the @aitechapp footer credit is appreciated." },
  { at: T.creators, mark: "play", head: "CREATORS: LINK OUR VIDEO", text: "Creators and YouTubers who share or feature these files must credit @aitechapp (AiTechApp) and link to the AiTechApp video, so viewers download from its description." },
];

const Mark: React.FC<{ kind: "ok" | "no" | "heart" | "play"; d: number }> = ({ kind, d }) => {
  const sw = 10;
  const len = 120;
  const dash = { strokeDasharray: len, strokeDashoffset: len * (1 - clamp01(d)) };
  return (
    <svg width={58} height={58} viewBox="0 0 64 64" style={{ flex: "none" }}>
      <circle cx={32} cy={32} r={29} fill={kind === "ok" ? "#16A34A" : "#FFFFFF"} stroke={INK} strokeWidth={4} />
      {kind === "ok" ? <path d="M18 33 L28 43 L47 22" fill="none" stroke="#FFFFFF" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={dash} /> : null}
      {kind === "no" ? <path d="M21 21 L43 43 M43 21 L21 43" fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" style={dash} /> : null}
      {kind === "heart" ? <path d="M32 47 C19 38 15 31 15 25 C15 19 20 16 24 16 C28 16 31 18 32 22 C33 18 36 16 40 16 C44 16 49 19 49 25 C49 31 45 38 32 47 Z" fill="#E5A500" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={clamp01(d * 2)} /> : null}
      {kind === "play" ? <path d="M26 20 L46 32 L26 44 Z" fill={INK} opacity={clamp01(d * 2)} /> : null}
    </svg>
  );
};

export const Download: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  void seg;

  // ---------------- phase A: links in the description
  const aOp = win(t, 0, T.aOut, 0.2, 0.25);
  const aCard = pop(t, 0, 1.6, 0.6);

  // ---------------- phase B: the guess reminder
  const bOp = win(t, T.bIn, T.bOut, 0.25, 0.25);

  // ---------------- phase C: the rule
  const cOp = fade(t, T.rule, 0.3);
  const cIn = pop(t, T.rule, 1.4, 0.62);

  // the one IMPORTANT badge: on the guess card, then it travels to the rule card's header
  const mv = easeInOutCubic(clamp01((t - 11.7) / 0.7));
  const bx = lerp(1210, 1615, mv);
  const by = lerp(262, 176, mv);
  const bs = lerp(1, 0.72, mv);

  return (
    <>
      {/* ================= A ================= */}
      {aOp > 0 ? (
        <div style={{ opacity: aOp }}>
          <Headline t={t} at={0.0} x={112} y={150} size={150}>DOWNLOAD</Headline>
          <div style={{ position: "absolute", left: 112, top: 322, opacity: fade(t, T.desc, 0.3), transform: `scale(${0.6 + 0.4 * pop(t, T.desc)})`, transformOrigin: "0 50%" }}>
            <TurmericPill size={58}>LINKS IN THE DESCRIPTION</TurmericPill>
          </div>
          <div style={{ position: "absolute", left: 116, top: 430, fontFamily: F.body, fontWeight: 700, fontSize: 34, color: INK, opacity: fade(t, T.desc + 0.4) * 0.85 }}>
            Part 2 + Part 1 · direct ZIP downloads
          </div>

          <Card x={990} y={182} w={830} style={{ padding: "26px 30px 30px", transform: `translateY(${(1 - aCard) * 60}px) scale(${0.94 + 0.06 * aCard})`, opacity: clamp01(aCard * 2) }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: INK }}>DESCRIPTION</div>
              <svg width={40} height={40} viewBox="0 0 40 40" style={{ transform: `translateY(${Math.sin(t * 5) * 3}px)` }}>
                <path d="M8 14 L20 27 L32 14" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ height: 2, background: "rgba(17,17,20,0.1)", marginBottom: 16 }} />
            {ZIPS.map((z, i) => {
              const at = i === 0 ? T.zip2 : T.zip1;
              const p = pop(t, at, 2.4, 0.5);
              const tap = t > at + 0.9 && t < at + 1.25;
              return (
                <div key={z} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 16px", marginBottom: 12, borderRadius: 18, background: i === 0 ? "rgba(229,165,0,0.10)" : "#F4F4F6",
                  boxShadow: "0 0 0 1.5px rgba(17,17,20,0.08)", opacity: clamp01(p * 2), transform: `translateX(${(1 - p) * 80}px)` }}>
                  <ZipIcon size={50} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 25, color: INK, whiteSpace: "nowrap" }}>{z}</div>
                    <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: "#3A3A42", marginTop: 4 }}>{i === 0 ? "PART 2 · JUL-DEC 2027" : "PART 1 · JAN-JUN 2027"}</div>
                  </div>
                  <div style={{ width: 56, height: 56, borderRadius: "50%", background: INK, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tap ? 0.88 : 1})`, flex: "none" }}>
                    <svg width={30} height={30} viewBox="0 0 30 30"><path d="M15 4 V20 M7 13 L15 21 L23 13 M6 26 H24" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                </div>
              );
            })}
            {/* the promise: a password-free link once the video reaches 100 likes */}
            <div style={{ marginTop: 10, padding: "16px 18px", borderRadius: 18, border: "3px dashed rgba(17,17,20,0.35)", display: "flex", alignItems: "center", gap: 18, opacity: fade(t, T.likes - 0.1) }}>
              <div style={{ flex: "none", transform: "translateY(-4px)" }}><Padlock size={46} open={clamp01((t - T.likesDone) / 0.35)} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 25, color: INK }}>Without-password ZIP link</div>
                <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 21, color: "#3A3A42", marginTop: 3 }}>added here too, after 100 likes</div>
              </div>
              <div style={{ transform: "scale(0.62)", transformOrigin: "100% 50%" }}>
                <LikeCounter t={t} a={T.likes} b={T.likesDone} to={100} size={64} />
              </div>
            </div>
          </Card>
          <div style={{ position: "absolute", left: 112, top: 520, opacity: fade(t, T.nopw), transform: `scale(${0.7 + 0.3 * pop(t, T.nopw)})`, transformOrigin: "0 50%" }}>
            <div style={{ fontFamily: F.display, fontSize: 64, color: INK, lineHeight: 1 }}>100 LIKES =</div>
            <div style={{ fontFamily: F.display, fontSize: 64, color: INK, lineHeight: 1.05 }}>NO-PASSWORD ZIP LINK</div>
          </div>
        </div>
      ) : null}

      {/* ================= B ================= */}
      {bOp > 0 ? (
        <div style={{ opacity: bOp }}>
          <Headline t={t} at={T.bIn} x={112} y={150} size={170}>YOUR GUESS?</Headline>
          <div style={{ position: "absolute", left: 116, top: 345, fontFamily: F.body, fontWeight: 700, fontSize: 40, color: INK, opacity: fade(t, T.bIn + 0.4) }}>
            The question from the start of the video
          </div>
          <Card x={1010} y={300} w={800} style={{ padding: "60px 40px 40px", opacity: fade(t, T.bIn + 0.1), transform: `translateY(${(1 - pop(t, T.bIn, 1.6, 0.6)) * 50}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#E9ECF0", boxShadow: `0 0 0 3px ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontSize: 44, color: INK }}>?</div>
              <div style={{ fontFamily: F.display, fontSize: 56, color: INK, lineHeight: 1 }}>GUESS IT · COMMENT IT</div>
            </div>
            <div style={{ marginTop: 34, opacity: fade(t, T.guess), transform: `translateY(${(1 - pop(t, T.guess)) * 30}px)` }}>
              <Bubble w={700}>
                <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 32, color: INK, whiteSpace: "nowrap" }}>
                  {"My guess: ".slice(0, Math.max(0, Math.floor((t - T.guess) * 18)))}
                  <span style={{ display: "inline-block", width: 3, height: 34, background: INK, verticalAlign: "middle", opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }} />
                </div>
              </Bubble>
            </div>
            <div style={{ marginTop: 46, display: "flex", justifyContent: "flex-end", opacity: fade(t, T.comment) }}>
              <TurmericPill size={40} style={{ transform: `scale(${0.6 + 0.4 * pop(t, T.comment)})` }}>COMMENT NOW</TurmericPill>
            </div>
          </Card>
        </div>
      ) : null}

      {/* ================= C ================= */}
      {cOp > 0 ? (
        <div style={{ opacity: cOp }}>
          <Headline t={t} at={T.rule} x={112} y={150} size={150} out={T.sell - 0.15}>ONE SMALL</Headline>
          <Headline t={t} at={T.rule + 0.25} x={112} y={300} size={150} out={T.sell - 0.15}>RULE</Headline>
          <Headline t={t} at={T.sell} x={112} y={150} size={128} out={T.noResale - 0.15}>PRINT IT.</Headline>
          <Headline t={t} at={T.sell + 0.5} x={112} y={290} size={128} out={T.noResale - 0.15}>SELL IT.</Headline>
          <Headline t={t} at={T.noResale} x={112} y={150} size={118} out={T.credit - 0.15}>DON'T RESELL</Headline>
          <Headline t={t} at={T.noResale + 0.3} x={112} y={280} size={118} out={T.credit - 0.15}>THE FILES</Headline>
          <Headline t={t} at={T.credit} x={112} y={150} size={128} out={T.creators - 0.15}>KEEP THE</Headline>
          <Headline t={t} at={T.credit + 0.3} x={112} y={290} size={128} out={T.creators - 0.15}>CREDIT</Headline>
          <Headline t={t} at={T.creators} x={112} y={150} size={118}>CREATORS:</Headline>
          <Headline t={t} at={T.creators + 0.3} x={112} y={280} size={118}>LINK OUR VIDEO</Headline>

          <Card x={940} y={150} w={890} style={{ padding: "30px 34px 22px", transform: `translateY(${(1 - cIn) * 60}px)` }}>
            <div style={{ fontFamily: F.display, fontSize: 50, color: INK, lineHeight: 1, marginBottom: 20 }}>ONE SMALL RULE</div>
            {RULES.map((r) => {
              const p = pop(t, r.at, 2.2, 0.55);
              const on = t >= r.at;
              const active = on && t < r.at + 2.6;
              return (
                <div key={r.head} style={{ display: "flex", gap: 18, alignItems: "flex-start", padding: "14px 16px", marginBottom: 10, borderRadius: 18,
                  background: active ? "rgba(229,165,0,0.13)" : on ? "#F6F6F8" : "rgba(244,244,246,0.5)", boxShadow: active ? `0 0 0 2px ${INK}` : "0 0 0 1.5px rgba(17,17,20,0.07)",
                  opacity: on ? 0.35 + 0.65 * clamp01(p * 2) : 0.3, transform: `translateX(${on ? (1 - p) * 40 : 0}px)` }}>
                  <Mark kind={r.mark} d={on ? clamp01((t - r.at) / 0.35) : 0} />
                  <div style={{ flex: 1, minHeight: 58 }}>
                    <div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 27, letterSpacing: 0.5, color: INK }}>{r.head}</div>
                    {on ? <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 20, lineHeight: 1.3, color: "#2A2A30", marginTop: 4 }}>{r.text}</div> : null}
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      ) : null}

      <ImportantBadge t={t} at={T.important} x={bx} y={by} scale={bs} />
    </>
  );
};
