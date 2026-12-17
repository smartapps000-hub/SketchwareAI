// InsiderForce-style studio tokens (see .claude/skills/design-skill/typography-patterns.json).
// Owner's decisions, 5 Dec 2026: video accents, glows and highlights use the brand #FF7900 / #FFC247;
// #F4511E (and the app's other ob_* colours) stay only inside the Sketchware AI app icon and app UI.
// Ink and green are M15's #111114 / #16A34A.
export const C = {
  canvas: "#F5F5F7",
  vignette: "#E5E5EA",
  ink: "#111114",
  inkUpcoming: "#D1D1D6",
  warm: "#D96B43", // slot outlines (review only)
  accent: "#FF7900", // video accents, glows, highlights (brand orange)
  accentGold: "#FFC247", // video highlights, accent gradients (brand gold)
  orange: "#F4511E", // app icon and app UI only (ob_orange)
  cta: "#D34115", // app UI only (ob_cta)
  amber: "#FF7A29", // app UI only (ob_amber)
  gold: "#FFC247", // crown / badge metal = brand gold
  goldDeep: "#C98A00",
  green: "#16A34A", // canvas checks and badges (M15)
  appGreen: "#22C55E", // inside the phone's app UI only
  alert: "#E5484D",
  appBg: "#0B0B0D",
  appText: "#F5F5F7",
  appText2: "#A1A1AA",
} as const;

/**
 * Font tokens, all OFL-1.1 (M13, 5 Dec 2026: Blacklist is retired; it never had a licence file).
 * body: Open Sauce One for 85-90 % of all words. display: Anton for condensed hero lines;
 * heroWide: Archivo Black when a hero line has room to be wide. story: Fraunces for storytelling
 * lines and italic accents (action verbs, appeals). ui: Plus Jakarta Sans inside phone UI;
 * uiTech: Space Grotesk for numbers, badges, version strings. mono: JetBrains Mono for code.
 */
export const F = {
  body: "OpenSauceOne",
  display: "HeroDisplay",
  heroWide: "HeroWide",
  story: "StoryFraunces",
  ui: "UiJakarta",
  uiTech: "UiGrotesk",
  mono: "EngineMono",
  te: "NotoTelugu",   // v1.9.0: Noto Sans Telugu (OFL), only for the five Telugu meme labels (owner, 17 Dec 2026)
} as const;

/** Scale contrast: setup words 1.0x Regular, focal keywords 1.35-1.75x Bold. */
export const TYPE = {
  base: 64,
  setup: { scale: 1.0, weight: 400 },
  focal: { scale: 1.55, weight: 800 },
  focalMax: 1.75,
  focalMin: 1.35,
  upcomingOpacity: 0.18,
} as const;
