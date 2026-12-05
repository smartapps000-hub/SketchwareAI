// Single source of truth for the v2.1.8 master teaser: every timestamp (seconds), every on-screen
// word (strict Telugu PHONETIC in English letters, zero Telugu script: `npm run check:text` fails on
// any U+0C00-U+0C7F character), every sound cue, meme trigger and asset slot.
// Change timings or words here, never inside the scenes.

export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const DURATION_S = 35; // 2,100 frames at 60 fps

// ---------------------------------------------------------------------------------------------
// Acts (from the reference archive's 35-second scene map)
// ---------------------------------------------------------------------------------------------
export const ACTS = {
  a1: { from: 0, to: 6, name: "The Problem" },
  a2: { from: 6, to: 15, name: "Vortex Fusion" },
  a3: { from: 15, to: 27, name: "Heroic Reveal" },
  a4: { from: 27, to: 35, name: "Grand Finale" },
} as const;

/** Strategic silences: every music and SFX cue is muted inside these windows (voice/meme stay). */
export const SILENCES: Array<[number, number]> = [
  [5.0, 5.4],
  [27.0, 27.4],
];

// ---------------------------------------------------------------------------------------------
// Kinetic captions. role: setup = 1.0x Regular, focal = 1.35-1.75x Bold, display = Anton hero line (M13).
// at = the spoken syllable (or the beat, for lines without a voice yet): upcoming words sit at 18%
// (#D1D1D6) and snap to 100% (ink #111114, or the brand accent #FF7900) at `at`.
// italic ONLY on action/urgency verbs, direct appeals and momentum bridges.
// Layouts change on every consecutive beat.
// ---------------------------------------------------------------------------------------------
export type Role = "setup" | "focal" | "display";
export type Layout =
  | "topLeft"
  | "bottomLeft"
  | "topRight"
  | "bottomRight"
  | "center"
  | "centerHigh"
  | "centerLow"
  | "leftMid"
  | "rightMid"
  | "lockupA"
  | "lockupB"
  | "lockupC";
export type Word = {
  text: string;
  at: number;
  role?: Role;
  italic?: boolean;
  accent?: boolean; // orange instead of ink when spoken
  bar?: boolean; // dark ink (#111114) reveal wipe bar behind the word
  scale?: number; // overrides the role's scale (focal 1.35-1.75)
};
export type Line = { id: string; in: number; out: number; layout: Layout; size?: number; words: Word[] };

// Voice "Laptop ledu ... PC ledu" (TTS cut teaser_v218_s1.wav): seg A 0.00-1.20 s, seg B 1.30-2.10 s.
// Syllable onsets measured on the file's energy envelope: Laptop +0.00, ledu +0.70; PC +0.06, ledu +0.40.
export const VOICE = {
  file: "audio/voice/laptop_pc_ledu.wav",
  segA: { at: 0.62, from: 0.0, to: 1.2 }, // placed so "Laptop" lands right after the pull-back
  segB: { at: 2.02, from: 1.3, to: 2.1 },
} as const;
const vA = (rel: number) => VOICE.segA.at + rel;
const vB = (rel: number) => VOICE.segB.at + rel;

export const LINES: Line[] = [
  // ACT 01 ------------------------------------------------------------------------------
  {
    id: "laptopLedu",
    in: 0.34,
    out: 1.86,
    layout: "topLeft",
    words: [
      { text: "Laptop", at: vA(0.0), role: "setup" },
      { text: "ledu", at: vA(0.7), role: "focal", accent: true, scale: 1.6 },
    ],
  },
  {
    id: "pcLedu",
    in: 1.92,
    out: 3.36,
    layout: "bottomRight",
    words: [
      { text: "PC", at: vB(0.06), role: "setup" },
      { text: "ledu", at: vB(0.4), role: "focal", bar: true, scale: 1.6 },
    ],
  },
  {
    id: "mariEla",
    in: 3.78,
    out: 5.46,
    layout: "center",
    size: 1.0,
    words: [
      { text: "Mari", at: 3.92, role: "display", scale: 2.3 },
      { text: "ela?", at: 4.22, role: "display", accent: true, scale: 2.3 },
    ],
  },
  // ACT 02 ------------------------------------------------------------------------------
  {
    id: "javaKotlin",
    in: 6.6,
    out: 8.5,
    layout: "topLeft",
    words: [
      { text: "Java/Kotlin", at: 6.9, role: "focal", scale: 1.4 },
      { text: "...", at: 7.5, role: "setup" },
    ],
  },
  {
    id: "androidStudio",
    in: 8.6,
    out: 10.9,
    layout: "bottomRight",
    words: [
      { text: "Android", at: 8.9, role: "setup" },
      { text: "Studio", at: 9.25, role: "focal", accent: true, scale: 1.5 },
    ],
  },
  {
    id: "okeMobileLo",
    in: 11.2,
    out: 12.95,
    layout: "topRight",
    words: [
      { text: "Oke", at: 11.45, role: "setup" },
      { text: "mobile", at: 11.8, role: "focal", bar: true, scale: 1.55 },
      { text: "lo", at: 12.15, role: "setup" },
    ],
  },
  {
    id: "zoomAni",
    in: 13.0,
    out: 14.4,
    layout: "leftMid", // the phone stands up right of centre
    words: [{ text: "Zoom ani!", at: 13.2, role: "display", italic: true, accent: true, scale: 2.2 }],
  },
  // ACT 03 ------------------------------------------------------------------------------
  {
    id: "firstShot",
    in: 15.3,
    out: 16.9,
    layout: "topRight",
    words: [{ text: "First shot!", at: 15.5, role: "display", italic: true, scale: 1.9 }],
  },
  {
    id: "brand", // v2.1.8 rolls in as the odometer under the icon
    in: 16.95,
    out: 18.1, // gone before the phone drops in at x 820
    layout: "bottomLeft",
    words: [
      { text: "Sketchware", at: 17.1, role: "focal", scale: 1.4 },
      { text: "AI", at: 17.4, role: "focal", accent: true, scale: 1.4 },
    ],
  },
  {
    id: "kothaDesign",
    in: 19.6,
    out: 22.4,
    layout: "topLeft",
    words: [
      { text: "Kotha", at: 19.85, role: "setup" },
      { text: "design", at: 20.2, role: "focal", accent: true, scale: 1.6 },
    ],
  },
  {
    id: "ready",
    in: 24.2,
    out: 26.55, // fully gone before the 27.0 s freeze (Act 04 opens on the same picture)
    layout: "rightMid",
    words: [{ text: "Ready!", at: 24.4, role: "display", accent: true, scale: 2.4 }],
  },
  // ACT 04 ------------------------------------------------------------------------------
  {
    id: "thanksDarling",
    in: 27.5,
    out: 30.6,
    layout: "topLeft",
    words: [
      { text: "Thanks", at: 27.7, role: "setup" },
      { text: "darling!", at: 28.05, role: "focal", accent: true, scale: 1.65 },
    ],
  },
  // end lockup (stays to the last frame): "Make sure you" setup, *Subscribe* italic appeal, bold AiTechApp
  {
    id: "lockMake",
    in: 31.05,
    out: 99,
    layout: "lockupA",
    words: [
      { text: "Make", at: 31.3, role: "setup" },
      { text: "sure", at: 31.45, role: "setup" },
      { text: "you", at: 31.6, role: "setup" },
    ],
  },
  {
    id: "lockSubscribe",
    in: 31.5,
    out: 99,
    layout: "lockupB",
    words: [{ text: "Subscribe", at: 32.2, role: "focal", italic: true, accent: true, scale: 1.75 }],
  },
  {
    id: "lockBrand",
    in: 32.4,
    out: 99,
    layout: "lockupC",
    words: [{ text: "AiTechApp", at: 32.6, role: "focal", scale: 1.5 }],
  },
];

/**
 * Optional design-skill sting after the lockup (prop jaiHindSting): phonetic text, owner's own recording.
 * Times are seconds into the sting and follow the recording (measured: word 1 starts 0.30 s, word 2 starts
 * 1.05 s, the voice ends 1.50 s): two slam strikes, a hold, a hard cut to black (references/jai-hind-ending.md).
 */
export const STING = {
  at: DURATION_S,
  seconds: 1.8,
  audio: "audio/voice/jaihind_sting.wav",
  words: ["Jai Hind", "Jai Bharat"],
  strike1: 0.3,
  strike2: 1.05,
  cut: 1.55,
} as const;

/** Sting sound design (sfx stem, never gated): whoosh before strike 1, a thud on each strike, the "tak" click on the cut. */
export const STING_CUES: Cue[] = [
  { id: "sting.whoosh", src: "sfx/whoosh_short.wav", at: STING.at + 0.08, db: -9, stem: "sfx" },
  // every tail stops on the cut frame (`to` = seconds of file left until STING.cut), 80 ms fade so it does not click
  { id: "sting.hit1", src: "sfx/bass_hit.wav", at: STING.at + STING.strike1, db: -4, stem: "sfx", to: STING.cut - STING.strike1, fadeOut: 0.08 },
  { id: "sting.hit2", src: "sfx/sub_impact.wav", at: STING.at + STING.strike2, db: -3, stem: "sfx", to: STING.cut - STING.strike2, fadeOut: 0.08 },
  { id: "sting.shimmer", src: "sfx/sparkle.wav", at: STING.at + STING.strike2, db: -13, stem: "sfx", to: STING.cut - STING.strike2, fadeOut: 0.08 },
  { id: "sting.tak", src: "sfx/tick.wav", at: STING.at + STING.cut, db: -6, stem: "sfx" },
];

// ---------------------------------------------------------------------------------------------
// Sound. dB = level of the file as generated (peaks at -3 dBFS); the master is normalised to
// -14 LUFS / -1 dBTP afterwards (scripts/finish.sh). stem decides which export it lands in.
// ---------------------------------------------------------------------------------------------
export type Stem = "voice" | "sfx" | "music" | "meme";
export type Cue = {
  id: string;
  src: string;
  at: number;
  db: number;
  stem: Stem;
  from?: number; // seconds into the file
  to?: number;
  fadeOut?: number;
};

export const MUSIC: Cue = { id: "bgm", src: "audio/bgm/bgm_standin_120bpm.wav", at: 0, db: -20, stem: "music" };

export const CUES: Cue[] = [
  // ACT 01: deep bass hit, warning alerts, knife slices, jump cuts, strategic silence
  { id: "bass.open", src: "sfx/bass_hit.wav", at: 0.0, db: -4, stem: "sfx" },
  { id: "whoosh.pull", src: "sfx/soft_whoosh.wav", at: 0.02, db: -10, stem: "sfx" },
  { id: "voice.A", src: VOICE.file, at: VOICE.segA.at, from: VOICE.segA.from, to: VOICE.segA.to, db: 0, stem: "voice" },
  { id: "alert.laptop", src: "sfx/warning_alert.wav", at: 0.98, db: -15, stem: "sfx" },
  { id: "knife.laptop", src: "sfx/knife_slice.wav", at: vA(0.7) - 0.075, db: -5, stem: "sfx" },
  { id: "whip.cut1", src: "sfx/whip.wav", at: 1.86, db: -9, stem: "sfx" },
  { id: "voice.B", src: VOICE.file, at: VOICE.segB.at, from: VOICE.segB.from, to: VOICE.segB.to, db: 0, stem: "voice" },
  { id: "alert.pc", src: "sfx/warning_alert.wav", at: 2.2, db: -15, stem: "sfx" },
  { id: "knife.pc", src: "sfx/knife_slice.wav", at: vB(0.4) - 0.075, db: -5, stem: "sfx" },
  { id: "tick.jump1", src: "sfx/tick.wav", at: 3.2, db: -8, stem: "sfx" },
  { id: "tick.jump2", src: "sfx/tick.wav", at: 3.4, db: -8, stem: "sfx" },
  { id: "tick.jump3", src: "sfx/tick.wav", at: 3.6, db: -8, stem: "sfx" },
  { id: "bass.mari", src: "sfx/bass_hit.wav", at: 3.9, db: -9, stem: "sfx" },
  { id: "whoosh.mari", src: "sfx/soft_whoosh.wav", at: 3.78, db: -12, stem: "sfx" },
  { id: "suction.dot", src: "sfx/suction.wav", at: 5.45, db: -8, stem: "sfx" },
  // ACT 02: mechanical ticks, turbine vortex riser, suction whooshes, sub-bass impact + lock-in clicks
  { id: "riser.vortex", src: "sfx/turbine_riser.wav", at: 5.8, db: -14, stem: "sfx" },
  { id: "tick.java", src: "sfx/tick.wav", at: 6.6, db: -10, stem: "sfx" },
  { id: "tick.xml", src: "sfx/tick.wav", at: 7.2, db: -10, stem: "sfx" },
  { id: "tick.gradle", src: "sfx/tick.wav", at: 7.8, db: -10, stem: "sfx" },
  { id: "tick.sdk", src: "sfx/tick.wav", at: 8.4, db: -10, stem: "sfx" },
  { id: "tick.studio", src: "sfx/tick.wav", at: 9.0, db: -10, stem: "sfx" },
  ...[9.4, 9.9, 10.4, 10.9, 11.4].flatMap((t, i) => [
    { id: `suck.${i}`, src: "sfx/suction.wav", at: t - 0.55, db: -11, stem: "sfx" as Stem },
    { id: `lock.${i}`, src: "sfx/lock_click.wav", at: t, db: -9, stem: "sfx" as Stem },
  ]),
  { id: "impact.zoom", src: "sfx/sub_impact.wav", at: 13.2, db: -3, stem: "sfx" },
  { id: "whoosh.push", src: "sfx/soft_whoosh.wav", at: 14.55, db: -9, stem: "sfx" },
  // ACT 03: waveform surge, waterfall glass clicks, completion chime
  { id: "bass.surge", src: "sfx/bass_hit.wav", at: 16.4, db: -8, stem: "sfx" },
  ...[18.2, 18.55, 18.9, 19.25, 19.6, 19.95].map((t, i) => ({
    id: `glass.${i}`,
    src: "sfx/glass_click.wav",
    at: t,
    db: -12,
    stem: "sfx" as Stem,
  })),
  { id: "tap.build", src: "sfx/lock_click.wav", at: 22.3, db: -10, stem: "sfx" },
  { id: "pop.crown", src: "sfx/pop.wav", at: 23.5, db: -8, stem: "sfx" },
  { id: "chime.done", src: "sfx/chime.wav", at: 24.2, db: -9, stem: "sfx" },
  // ACT 04: heart sparkle pop, lockup
  { id: "heart.kiss", src: "sfx/heart_pop.wav", at: 28.1, db: -10, stem: "sfx" },
  { id: "whoosh.lockup", src: "sfx/soft_whoosh.wav", at: 30.85, db: -11, stem: "sfx" },
  { id: "pop.subscribe", src: "sfx/pop.wav", at: 32.2, db: -9, stem: "sfx" },
];

// ---------------------------------------------------------------------------------------------
// Meme triggers. Each plays the UNALTERED clip from "Telugu memes audio.zip" (owner's upload, all 79
// in public/assets/sfx/telugu-memes/, catalogued with frames, envelope and syllable peaks in
// meme-catalog.json), voiced through Chitti with a syllable-envelope head-screen sync. The MP3s are
// third-party film audio: git-ignored here, kept in the owner's private sources backup. A clip that
// is not on disk (a fresh clone) is skipped with a log line; the caption still shows.
// ---------------------------------------------------------------------------------------------
export type Meme = {
  id: string;
  at: number;
  file: string | null; // path under public/, e.g. "assets/sfx/telugu-memes/First shot.mp3"
  db: number;
  archetype: "Venu Madhav" | "Rajinikanth" | "Brahmanandam" | "Prabhas";
  action: string;
};

/**
 * Owner's decision, 5 Dec 2026: the 35 s v2.1.8 teaser uses exactly these two clips, locked.
 * Rajinikanth, Brahmanandam and rivalry_banter are TBD: picked from meme-catalog.json in a later
 * session for the daily tutorials, never added to this teaser.
 */
export const ARCHETYPE_CLIPS = {
  "Venu Madhav": "First shot.mp3",
  Prabhas: "Thanks darling.mp3",
  Rajinikanth: "TBD",
  Brahmanandam: "TBD",
  rivalry_banter: "TBD",
} as const;

export const MEMES: Meme[] = [
  {
    id: "firstShot",
    at: 15.2,
    file: null, // OFF (owner, 5 Dec 2026: no third-party film clips). Was "assets/sfx/telugu-memes/First shot.mp3", 4.02 s = 242 frames; the ring falls back to MUSIC
    db: -9, // clip is -7.1 LUFS / +0.8 dBTP: -9 dB puts it at the -16 LUFS voice level (M17)
    archetype: "Venu Madhav",
    action: "low-angle heroic elevation, 1.6x -> 1.0x zoom-back, chest out",
  },
  {
    id: "thanksDarling",
    at: 27.5,
    file: null, // OFF (owner, 5 Dec 2026). Was "assets/sfx/telugu-memes/Thanks darling.mp3", 1.20 s = 73 frames; the line comes from the owner's own voice or a Chitti gag
    db: -8, // clip is -8.1 LUFS: -8 dB = -16 LUFS voice level (M17)
    archetype: "Prabhas", // M5 (5 Dec): Thanks darling = Prabhas; Brahmanandam = the double-take
    action: "medium close-up, flying kiss with heart sparkles, then welcoming hug",
  },
];

// ---------------------------------------------------------------------------------------------
// MARKERS (M16): the story beats every layer syncs to, in seconds. Picture, captions, SFX and the
// meme clips are placed against these names; the 0-5 s hook gets its own SFX pass. The act scenes
// still hold the same numbers as local constants (Act01-04.tsx); the cinematic overhaul (next
// session) reads them from here instead. Change a beat here, never inside a scene.
// ---------------------------------------------------------------------------------------------
const cue = (id: string) => CUES.find((c) => c.id === id)!.at;
export const MARKERS = {
  MARKER_LAPTOP_SLICE: cue("knife.laptop") + 0.075, // blade contact = the "tak" on "ledu"
  MARKER_PC_SLICE: cue("knife.pc") + 0.075,
  MARKER_VORTEX_PEAK: 13.2, // Act02 IMPACT: the five tools fuse into the notch-free phone ("zoom ani")
  MARKER_FIRST_SHOT: 15.2, // "First shot" meme starts (Venu Madhav, 1.6x -> 1.0x)
  MARKER_LOGO_SURGE: 16.4, // <PixelReveal/> logo surge + bass
  MARKER_THANKS_DARLING: 27.5, // "Thanks darling" meme (Prabhas: flying kiss, then hug)
  MARKER_LOCKUP: 30.85, // end-frame lockup flip (caption "lockMake" lands at 31.05)
} as const;
export type MarkerName = keyof typeof MARKERS;

// ---------------------------------------------------------------------------------------------
// Asset slots. A slot left null renders without that layer (never a fake stand-in in its place).
// ---------------------------------------------------------------------------------------------
/**
 * Chitti: the Sketchware AI / AiTechApp mascot (owner's artwork "1004491038.png", named Chitti on
 * 5 Dec 2026). A man in a navy suit whose head is the Sketchware app icon (orange glow, two
 * antennas), seated in a red chair with the AiTechApp emblem and "2026 - 2027", raising a crowned
 * app icon in his right hand. The teaser animates him as a rig cut from this one image (body + chair,
 * head screen with a syllable waveform and expressions, spring antennas, raised forearm pivoting at
 * the elbow). Acting rules and the four Tollywood archetypes: .claude/skills/character-animator/.
 */
export const CHITTI = {
  name: "Chitti",
  image: "assets/chitti-mascot.png", // 1447 x 1087 RGBA, the owner's artwork unchanged
  width: 1447,
  height: 1087,
  archetypes: ["Venu Madhav", "Rajinikanth", "Brahmanandam", "Prabhas"] as const,
  idleBreathS: 2.5,
} as const;

export const SLOTS = {
  mascot: null as string | null, // set to CHITTI.image once the Chitti rig draws him (flat image never pasted)
  motionRef: null as string | null, // "slots/1004494529.mp4" (reference only, never rendered)
};

/** Owner's channel logo (AI Tech Apps, already round), resized from assets/channel-brand/images. */
export const BRAND = { logo: "brand/aitechapp_logo.png", handle: "AiTechApp", site: "aitechapp.in" } as const;

// ---------------------------------------------------------------------------------------------
// App content shown inside the phone (Sketchware AI v2.1.8 UI and sample code).
// ---------------------------------------------------------------------------------------------
export const TOOLS = [
  { id: "java", label: "Java / Kotlin", glyph: "{ }", enter: 6.6, inject: 9.4 },
  { id: "xml", label: "XML / Compose", glyph: "</>", enter: 7.2, inject: 9.9 },
  { id: "gradle", label: "Gradle", glyph: "G", enter: 7.8, inject: 10.4 },
  { id: "sdk", label: "Android SDK", glyph: "SDK", enter: 8.4, inject: 10.9 },
  { id: "studio", label: "Android Studio", glyph: "AS", enter: 9.0, inject: 11.4 },
] as const;

export const PROJECTS = [
  { mono: "GJ", name: "GitHub + JSON Live Demo", pkg: "com.demo.githubjson", tag: "Public", hue: "#F4511E" },
  { mono: "PS", name: "Parking Slots", pkg: "com.my.parking", tag: "Private", hue: "#7C5CFF" },
  { mono: "TF", name: "Telugu Fonts", pkg: "com.anu.fonts", tag: "Public", hue: "#12A594" },
  { mono: "WB", name: "Web Browser Pro", pkg: "com.my.browser", tag: "Private", hue: "#E5484D" },
];

export const JAVA_SAMPLE = [
  "public class MainActivity extends AppCompatActivity {",
  "  private MaterialButton button1;",
  "  private TextView textview1;",
  "",
  "  @Override",
  "  protected void onCreate(Bundle savedInstanceState) {",
  "    super.onCreate(savedInstanceState);",
  "    setContentView(R.layout.main);",
  "    button1 = findViewById(R.id.button1);",
  "    textview1 = findViewById(R.id.textview1);",
  "    button1.setOnClickListener(v ->",
  '        textview1.setText("Built on my phone!"));',
  "  }",
  "}",
];

export const XML_SAMPLE = [
  "<com.google.android.material.button.MaterialButton",
  '    android:id="@+id/button1"',
  '    android:layout_width="wrap_content"',
  '    android:layout_height="wrap_content"',
  '    android:text="Build APK" />',
];

// ---------------------------------------------------------------------------------------------
// Render-time toggles (Remotion defaultProps; override with --props).
// ---------------------------------------------------------------------------------------------
export type TeaserProps = {
  stem: "full" | "sfx" | "voice" | "music" | "none";
  showMascotSlotOutline: boolean; // draws a dashed box where the mascot will stand (review only)
  jaiHindSting: boolean; // design-skill sting after the lockup (off for the 35 s map)
  grain: boolean;
  safeArea: boolean;
  corners: "logos" | "mono"; // corner brand marks: real logos, or both in the theme's orange
};

export const DEFAULT_PROPS: TeaserProps = {
  stem: "full",
  showMascotSlotOutline: false,
  jaiHindSting: false,
  grain: true,
  safeArea: false,
  corners: "logos",
};
