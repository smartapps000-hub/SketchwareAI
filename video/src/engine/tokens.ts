// InsiderForce-style studio tokens (see .claude/skills/design-skill/typography-patterns.json).
export const C = {
  canvas: "#F5F5F7",
  vignette: "#E5E5EA",
  ink: "#1D1D1F",
  inkUpcoming: "#D1D1D6",
  warm: "#D96B43", // slot outlines (review only)
  orange: "#F4511E",
  cta: "#D34115",
  amber: "#FF7A29",
  gold: "#F5B301",
  goldDeep: "#C98A00",
  green: "#22C55E",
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
