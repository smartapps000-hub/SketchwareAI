// p2-ending (beat 10, 29.5 s voice), timed to the owner's Tanglish words (props/p2-captions-master.json, master - 250.886 s):
//   1  0.0-11.6  "Starting lo cheppina important vishayam ide: intlone sadharana A4 printer tho ... next video chesta. 50 likes ..."
//                -> the guess answer: home A4 printer -> a BIG 4K calendar (real Aug sheet), NEXT VIDEO, 50 likes = release;
//                   the SECOND (last) kumkum IMPORTANT badge of the video on "important"
//   2 12.0-21.3  "Next video lo mee peruto credits ... top 3 comments pick chesi credits istu announce chesta" -> credits card
//   3 21.5-25.3  "100 likes datite without password link kuda update avutundi" -> lock opens at 100
//   4 25.5-end   "Ventane Calendar leda Print ani comment chesi like, share, subscribe kotteyandi" -> comment chips + three buttons
// Cards stay in the right column; short product headlines on the left, above the global caption plate (bottom-left).
import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import "../../engine/fonts";
import { F } from "../../engine/tokens";
import { Crown } from "../../engine/Badges";
import { clamp01, easeInOutCubic, easeOutExpo, lerp } from "../../engine/motion";
import type { Segment } from "./clock";
import { Bubble, Card, Headline, INK, ImportantBadge, InkPill, LikeCounter, Padlock, Sheet, TURMERIC, TurmericPill, fade, pop, win } from "./EndKit";

const T = {
  important: 1.0, printer: 2.3, a4: 3.8, k4: 4.9, big: 5.4, pedda: 6.1, next: 8.0, likes50: 9.2, release: 10.9, p1Out: 11.6,
  credits: 12.0, answer: 15.3, top3: 18.0, p2Out: 21.3,
  likes100: 21.6, likesDone: 23.4, update: 24.5, p3Out: 25.3,
  cta: 25.5, calendar: 26.0, print: 26.9, like: 28.0, share: 28.4, subscribe: 28.7,
};

/** a plain home inkjet printer, drawn in code (no brand) */
const Printer: React.FC<{ w: number; t: number; printing: number }> = ({ w, t, printing }) => {
  const k = w / 300;
  const led = printing > 0 && printing < 1 ? (Math.floor(t * 6) % 2 ? "#16A34A" : "#9BE3B0") : "#16A34A";
  return (
    <svg width={w} height={w * 0.72} viewBox="0 0 300 216" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="prBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#D9DDE2" /></linearGradient>
      </defs>
      <path d="M70 60 L80 6 H220 L230 60 Z" fill="#F1F2F4" stroke={INK} strokeWidth={5 / k > 5 ? 5 : 5} strokeLinejoin="round" />
      <rect x={14} y={56} width={272} height={118} rx={22} fill="url(#prBody)" stroke={INK} strokeWidth={5} />
      <rect x={58} y={150} width={184} height={14} rx={7} fill={INK} />
      <rect x={34} y={80} width={70} height={10} rx={5} fill="#C9CED4" />
      <circle cx={250} cy={86} r={8} fill={led} stroke={INK} strokeWidth={3} />
      <rect x={30} y={174} width={240} height={14} rx={6} fill="#C9CED4" stroke={INK} strokeWidth={4} />
    </svg>
  );
};

export const Ending: React.FC<{ seg: Segment }> = ({ seg }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  void seg;

  // ---------- phase 1
  const p1 = win(t, 0, T.p1Out, 0.2, 0.3);
  const prIn = pop(t, T.printer, 1.6, 0.6);
  const paper = easeInOutCubic(clamp01((t - T.a4) / 0.9)); // the A4 page leaves the printer
  const bigP = pop(t, T.big, 1.5, 0.6);
  const arrow = easeOutExpo(clamp01((t - T.k4) / 0.5));

  // ---------- phase 2
  const p2 = win(t, T.credits, T.p2Out, 0.3, 0.3);
  const crIn = pop(t, T.credits, 1.5, 0.6);

  // ---------- phase 3
  const p3 = win(t, T.likes100 - 0.1, T.p3Out, 0.3, 0.25);

  // ---------- phase 4
  const p4 = fade(t, T.cta, 0.3);

  return (
    <>
      {/* ========== 1: the answer ========== */}
      {p1 > 0 ? (
        <div style={{ opacity: p1 }}>
          <Headline t={t} at={0.05} x={112} y={150} size={150} out={T.a4 - 0.15}>THE ANSWER</Headline>
          <Headline t={t} at={T.a4} x={112} y={150} size={124} out={T.likes50 - 0.15}>HOME A4 PRINTER</Headline>
          <Headline t={t} at={T.pedda} x={112} y={285} size={124} out={T.likes50 - 0.15}>= BIG 4K PRINT</Headline>
          <div style={{ position: "absolute", left: 112, top: 440, opacity: win(t, T.next, T.likes50 - 0.15), transform: `scale(${0.6 + 0.4 * pop(t, T.next, 2.6, 0.45)}) rotate(-3deg)`, transformOrigin: "0 50%" }}>
            <InkPill size={46}>NEXT VIDEO</InkPill>
          </div>
          <Headline t={t} at={T.likes50} x={112} y={150} size={150}>50 LIKES</Headline>
          <Headline t={t} at={T.likes50 + 0.25} x={112} y={300} size={150}>= NEXT VIDEO</Headline>
          {t >= T.likes50 ? (
            <div style={{ position: "absolute", left: 112, top: 480, display: "flex", alignItems: "center", gap: 26, opacity: fade(t, T.likes50) }}>
              <LikeCounter t={t} a={T.likes50} b={T.release - 0.2} to={50} size={62} />
              {t >= T.release ? <TurmericPill size={50} style={{ transform: `scale(${0.5 + 0.5 * pop(t, T.release, 2.6, 0.45)})` }}>RELEASE</TurmericPill> : null}
            </div>
          ) : null}

          {/* printer + the A4 page + the big sheet */}
          <div style={{ position: "absolute", left: 1000, top: 560, opacity: clamp01(prIn * 2), transform: `translateY(${(1 - prIn) * 60}px)` }}>
            {/* the A4 page rides out of the front slot and lifts toward the big sheet */}
            {t >= T.a4 ? (
              <div style={{ position: "absolute", left: 85 + lerp(0, 40, paper), top: lerp(130, -170, paper), width: 130, height: 184, background: "#FFFFFF", borderRadius: 3,
                boxShadow: `0 0 0 3px ${INK}, 0 14px 22px rgba(17,17,20,0.2)`, transform: `rotate(${lerp(0, -6, paper)}deg)`, zIndex: paper < 0.35 ? 0 : 2 }}>
                <div style={{ position: "absolute", inset: 10, backgroundImage: `url(${staticFile("assets/calendars/08_August_2880x3840.jpg")})`, backgroundSize: "cover", opacity: 0.9 }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: -40, textAlign: "center", fontFamily: F.uiTech, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: INK }}>A4</div>
              </div>
            ) : null}
            <div style={{ position: "relative", zIndex: 1 }}><Printer w={300} t={t} printing={paper} /></div>
          </div>
          {/* arrow A4 -> big */}
          <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            <path d="M1210 440 C1260 380 1300 380 1350 400" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - arrow)} />
            {arrow > 0.95 ? <path d="M1330 382 L1356 402 L1328 418" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
          </svg>
          {t >= T.big ? (
            <div style={{ position: "absolute", left: 1385, top: 170, transform: `scale(${0.3 + 0.7 * bigP})`, transformOrigin: "0% 60%", opacity: clamp01(bigP * 2) }}>
              <Sheet src={staticFile("assets/calendars/08_August_2880x3840.jpg")} w={420} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 580, textAlign: "center", opacity: fade(t, T.pedda) }}>
                <TurmericPill size={40}>4K · BIG SIZE</TurmericPill>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ========== 2: credits ========== */}
      {p2 > 0 ? (
        <div style={{ opacity: p2 }}>
          <Headline t={t} at={T.credits} x={112} y={150} size={130} out={T.top3 - 0.15}>YOUR NAME IN</Headline>
          <Headline t={t} at={T.credits + 0.25} x={112} y={285} size={130} out={T.top3 - 0.15}>THE CREDITS</Headline>
          <Headline t={t} at={T.top3} x={112} y={150} size={140}>TOP 3 COMMENTS</Headline>
          <Headline t={t} at={T.top3 + 0.25} x={112} y={295} size={140}>= CREDITS</Headline>
          <Card x={1010} y={170} w={810} style={{ padding: "28px 32px 30px", opacity: clamp01(crIn * 2), transform: `translateY(${(1 - crIn) * 60}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontFamily: F.display, fontSize: 48, color: INK, lineHeight: 1 }}>CREDITS · NEXT VIDEO</div>
              <InkPill size={20}>CORRECT GUESSES</InkPill>
            </div>
            <div style={{ marginTop: 28, opacity: fade(t, T.answer), transform: `translateY(${(1 - pop(t, T.answer)) * 24}px)` }}>
              <Bubble w={720}>
                <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>
                  {"My answer: ".slice(0, Math.max(0, Math.floor((t - T.answer) * 18)))}
                  <span style={{ display: "inline-block", width: 3, height: 32, background: INK, verticalAlign: "middle", opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }} />
                </div>
              </Bubble>
            </div>
            <div style={{ marginTop: 44 }}>
              {[0, 1, 2].map((i) => {
                const at = T.top3 + 0.35 * i;
                const p = pop(t, at, 2.2, 0.55);
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 18px", marginBottom: 12, borderRadius: 18,
                    background: i === 0 ? "rgba(229,165,0,0.14)" : "#F4F4F6", boxShadow: "0 0 0 1.5px rgba(17,17,20,0.08)", opacity: t >= at ? clamp01(p * 2) : 0.25,
                    transform: `translateX(${t >= at ? (1 - p) * 60 : 0}px)` }}>
                    <Crown size={70} label={`#${i + 1}`} />
                    <div style={{ flex: 1, height: 22, borderRadius: 11, background: "repeating-linear-gradient(90deg, rgba(17,17,20,0.16) 0 26px, rgba(17,17,20,0) 26px 36px)" }} />
                    <div style={{ fontFamily: F.uiTech, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: INK }}>YOUR NAME</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      ) : null}

      {/* ========== 3: 100 likes -> link update ========== */}
      {p3 > 0 ? (
        <div style={{ opacity: p3 }}>
          <Headline t={t} at={T.likes100} x={112} y={150} size={150}>100 LIKES</Headline>
          <Headline t={t} at={T.likes100 + 0.25} x={112} y={300} size={110}>= NO-PASSWORD LINK</Headline>
          <div style={{ position: "absolute", left: 1150, top: 200, transform: `scale(${0.7 + 0.3 * pop(t, T.likes100, 1.6, 0.6)})` }}>
            <Padlock size={250} open={easeOutExpo(clamp01((t - T.likesDone) / 0.35))} body={t >= T.likesDone ? TURMERIC : undefined} />
          </div>
          <div style={{ position: "absolute", left: 1040, top: 560 }}>
            <LikeCounter t={t} a={T.likes100} b={T.likesDone} to={100} size={66} />
          </div>
          {t >= T.update ? (
            <div style={{ position: "absolute", left: 1060, top: 690, transform: `scale(${0.5 + 0.5 * pop(t, T.update, 2.6, 0.45)})`, transformOrigin: "0 50%" }}>
              <TurmericPill size={46}>LINK UPDATED IN DESCRIPTION</TurmericPill>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ========== 4: comment, like, share, subscribe ========== */}
      {p4 > 0 ? (
        <div style={{ opacity: p4 }}>
          <Headline t={t} at={T.cta} x={112} y={150} size={150}>COMMENT</Headline>
          <div style={{ position: "absolute", left: 112, top: 330, display: "flex", gap: 26, alignItems: "flex-start" }}>
            {[{ w: "Calendar", at: T.calendar }, { w: "Print", at: T.print }].map(({ w, at }, i) => (
              <div key={w} style={{ display: "flex", alignItems: "center", gap: 26, opacity: fade(t, at), transform: `translateY(${(1 - pop(t, at)) * 30}px)` }}>
                {i === 1 ? <div style={{ fontFamily: F.display, fontSize: 44, color: INK }}>OR</div> : null}
                <Bubble><div style={{ fontFamily: F.ui, fontWeight: 800, fontSize: 48, color: INK, whiteSpace: "nowrap" }}>"{w}"</div></Bubble>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 1080, top: 220, display: "flex", flexDirection: "column", gap: 34 }}>
            {[{ k: "LIKE", at: T.like }, { k: "SHARE", at: T.share }, { k: "SUBSCRIBE", at: T.subscribe }].map(({ k, at }) => {
              const shown = pop(t, at - 0.35, 2.0, 0.55);
              const pressed = t >= at && t < at + 0.14;
              const done = t >= at;
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 40px 16px 22px", width: 560, borderRadius: 999, boxSizing: "border-box",
                  background: done ? (k === "SUBSCRIBE" ? INK : `linear-gradient(170deg, #EDB21C 0%, ${TURMERIC} 60%, #D99B00 100%)`) : "#FFFFFF",
                  boxShadow: `0 0 0 3px ${INK}, 0 ${pressed ? 1 : 6}px 0 ${INK}, 0 18px 28px rgba(17,17,20,.18)`, opacity: clamp01(shown * 2),
                  transform: `translate(${(1 - shown) * 120}px, ${pressed ? 5 : 0}px) scale(${done ? 1 + 0.06 * Math.exp(-(t - at) * 7) : 1})` }}>
                  <div style={{ width: 66, height: 66, borderRadius: "50%", background: "#FFFFFF", boxShadow: `0 0 0 3px ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width={40} height={40} viewBox="0 0 100 100" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
                      {k === "LIKE" ? <path d="M12 46 H26 V88 H12 Z M26 50 L44 16 C50 10 60 14 58 24 L54 42 H82 C90 42 93 48 91 55 L84 82 C82 87 78 88 74 88 H26" /> : null}
                      {k === "SHARE" ? <path d="M56 18 L88 46 L56 74 V58 C34 58 20 66 10 84 C12 56 28 38 56 34 Z" /> : null}
                      {k === "SUBSCRIBE" ? <path d="M50 14 C34 14 26 26 26 40 V60 L16 74 H84 L74 60 V40 C74 26 66 14 50 14 Z M42 84 C44 90 56 90 58 84" /> : null}
                    </svg>
                  </div>
                  <div style={{ fontFamily: F.display, fontSize: 64, letterSpacing: 2, lineHeight: 1, color: done && k === "SUBSCRIBE" ? "#FFFFFF" : INK }}>{k}</div>
                  {done ? <div style={{ marginLeft: "auto", fontFamily: F.display, fontSize: 52, color: k === "SUBSCRIBE" ? "#FFFFFF" : INK }}>✓</div> : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* the second and last IMPORTANT badge of the video, on "important" (gone when the answer is shown) */}
      {t < T.a4 + 0.4 ? (
        <div style={{ opacity: 1 - clamp01((t - T.a4) / 0.4) }}>
          <ImportantBadge t={t} at={T.important} x={1380} y={330} scale={1.25} />
        </div>
      ) : null}
    </>
  );
};
