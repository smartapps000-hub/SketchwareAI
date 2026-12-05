# Sketchware AI v2.1.8 teaser: pin-to-pin blueprint

35 s, 1920 x 1080, 60 fps (2,100 frames). No screen recordings exist or are needed: every piece of the app (icon,
phone, screens, blocks, Java / XML code, build result) is drawn in code from the app's own sources. This page says
what appears where and when, which file holds it, and what is still to build. Numbers come from
`src/data/videoData.ts` (the single source of truth: change a time or a word there, never inside a scene).

## 0. A fresh session

1. Repository `smartapps000-hub/SketchwareAI`, branch `main`; environment "Sketchware Ai" (open network).
2. `add_repo smartapps000-hub/Telugu-voice-apk`, then from the checkout: `bash video/scripts/fetch-sources.sh`
   (clones branch `video-project-sources` next to the checkout, copies the 79 meme MP3s into
   `public/assets/sfx/telugu-memes/` with sha256 checks, links `video/sources-sfx` and `video/references`).
3. `cd video && npm ci && npm run typecheck && npm run check:text`.
4. Read `docs/styleguide.md` (rules M1-M18, decisions of 5 Dec 2026), `.claude/skills/design-skill/SKILL.md`
   and `.claude/skills/character-animator/SKILL.md`. Do not render the full master before the owner says
   "I'm ready" (approval pieces first: 10 s half-res sample + 6-frame storyboard).

## 1. Assets (every file the teaser uses)

| What | Path | Where it lives |
|---|---|---|
| Sketchware AI app icon (the one to show) | coded `AppIcon` in `src/engine/App.tsx`, redrawn from `app/src/main/res/drawable/sw_launcher_bg.xml` + `sw_launcher_fg.xml`; bitmap reference `public/brand/sketchware_ai_icon.png` (192 px, = `mipmap-xxxhdpi/ic_launcher.png`) | public repo |
| Not the icon | `mipmap-xxxhdpi/sketch_app_icon.png` is upstream Sketchware Pro's: never use it | |
| AiTechApp emblem | `public/brand/aitechapp_logo.png` (640 px, round); 2000 px original `assets/channel-brand/images/Youtube_channel_and_website_Aitechapp_logo.png` | public repo |
| Chitti (mascot) | `public/assets/chitti-mascot.png` (1447 x 1087 RGBA, unchanged); the owner's 30 Nov variant (1448 x 1086) in the private repo `sources/references/owner-uploads/design-refs-2026-11-30/06-chitti-original-1448x1086.png` | public / private |
| Fonts (OFL) | `public/fonts/*.woff2` + `OFL-*.txt`, loaded in `src/engine/fonts.ts`; families in `F` (`src/engine/tokens.ts`) | public repo |
| Voice "Laptop ledu ... PC ledu" | `public/audio/voice/laptop_pc_ledu.wav` (TTS stand-in) | public repo |
| Jai Hind sting voice | `public/audio/voice/jaihind_sting.wav` | public repo |
| Music stand-in | `public/audio/bgm/bgm_standin_120bpm.wav` (120 bpm, synthesized) | public repo |
| SFX used by the cues | `public/sfx/*.wav` (20 files: CC0 or synthesized) | public repo |
| Meme clips | `public/assets/sfx/telugu-memes/First shot.mp3`, `Thanks darling.mp3` (+ 77 more; catalog `meme-catalog.json` tracked) | private repo, copied by fetch-sources |
| Master SFX library (foley for the overhaul) | `video/sources-sfx` link (index `master-sfx-library-index.tsv`) | private repo |
| Real app screens (pin-to-pin UI reference) | `video/references/app-ui-renders/` (layoutlib renders of the real layouts, v2.1.0-v2.1.8; `index.md`) | private repo |
| Design references (posters, mockups) | `video/references/owner-uploads/design-refs-2026-11-30/` (`index.md`) | private repo |
| Reference clips (Zomato style, etc.) | `video/references/zomato-editing-style/` | private repo |
| Grain | `public/fx/grain.png` | public repo |
| Corner marks | Sketchware AI tile top right, AiTechApp emblem bottom left (`src/engine/Canvas.tsx`, prop `corners`); never a starburst | public repo |
| Approved review stills | `previews/` (made before the 5 Dec colour decisions: orange there is the old `#F4511E`) | public repo |

There are no v2.1.8 phone screenshots in any repository: the only ones sent (28 Nov, v2.1.5) show an account
e-mail, a one-time code and GitHub's security log and were left out on purpose. The private renders above replace
them and can be made again (`tools/layoutlib-renders/setup_v218.sh` + `V218Test`).

## 2. Look

- Canvas `#F5F5F7` with vignette `#E5E5EA`, grain, spotlight; ink `#111114`; upcoming caption words `#D1D1D6`.
- Video accents, glows, highlights: `#FF7900` -> `#FFC247` (`C.accent`, `C.accentGold`).
- Inside the app icon and the app UI only: `#F4511E` (ob_orange), CTA `#D34115` -> `#C64F14`, amber `#FF7A29`,
  app green `#22C55E`, app background `#0B0B0D`, text `#F5F5F7` / `#A1A1AA`.
- Canvas checks and badges green `#16A34A` (3.0:1 on `#F5F5F7`: shapes and large type only; small green text
  would need `#15803D`, 4.6:1).
- Captions: Telugu phonetic in English letters only (`npm run check:text` refuses Telugu script); setup words 1.0x
  regular, focal 1.35-1.75x bold, display = Anton; italic only on action verbs and direct appeals.

## 3. The phone (coded in `src/engine/App.tsx`)

Borderless, notch-free: `PHONE = { w: 400, h: 840, r: 62, bezel: 11 }`, sheen sweep, soft shadow.

**Home screen (`HomeScreen`)**, background `#0B0B0D` with an orange glow from the bottom left:
- status bar; header: `AppIcon` 46 px, "Sketchware AI" (24 px, 800), "Build Android apps on your phone" (12 px,
  `#A1A1AA`), pill "v2.1.8".
- tool chips (teaser device, not in the real app): Java / Kotlin, XML / Compose, Gradle, Android SDK, Android
  Studio. Grey until the tool is sucked in, then orange `rgba(244,81,30,0.9)` with "✓" and a glow that fades in 0.8 s.
- four project cards (radius 22, glass): GJ "GitHub + JSON Live Demo" `com.demo.githubjson` Public; PS "Parking
  Slots" `com.my.parking` Private; TF "Telugu Fonts" `com.anu.fonts` Public; WB "Web Browser Pro" `com.my.browser`
  Private. Monogram tiles 50 px, hue `#F4511E`, `#7C5CFF`, `#12A594`, `#E5484D` -> `#1A1A1F`.
- Honey-Drop bar: 70 px pill, `rgba(28,28,32,0.92)`, six glyphs `⌂ ⟲ + ▶ ☰ ⚙`, the first a honey bubble
  `#FFD166 -> #FFB347 -> #FF6D24` with a breathing glow.

**Real v2.1.8 Home, for the overhaul to match** (`references/app-ui-renders/v217_home_cards.png`,
`app/src/main/res/layout/main.xml`, `ui/HoneyDropBar.java`): header "Sketchware AI" / "Android 17 ready" + search;
cards = monogram, one-line name, orange `#id`, package, Public / Private pill + Share; bar labels
Home · Create · GitHub · Play Store · Community · Settings, the selected tab lifted on a clear-glass drop. The
coded Home above is a simplified stand-in.

**Splash (Act 02 end)**: cream disc grows from the screen centre (`30 + 900 * easeOutExpo`), `AppIcon` 120 px.

**Blocks card (`BlocksCard`)**, white dotted grid: `onCreate` (hat, `#E8833A`) > `button1 setText [Build APK]`
(`#4C97FF`) > `when button1 clicked` (`#40BF4A`) > `textview1 setText [Built on my phone!]` (`#9966FF`) >
`Toast [Done]` (`#E8833A`).

**Java card (`JavaCard`, title "MainActivity.java")**, types itself in from its drop time (`JAVA_SAMPLE`):

```java
public class MainActivity extends AppCompatActivity {
  private MaterialButton button1;
  private TextView textview1;

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.main);
    button1 = findViewById(R.id.button1);
    textview1 = findViewById(R.id.textview1);
    button1.setOnClickListener(v ->
        textview1.setText("Built on my phone!"));
  }
}
```

**XML card (`XmlCard`)** (`XML_SAMPLE`): `<com.google.android.material.button.MaterialButton android:id="@+id/button1"
android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="Build APK" />`.

**Build card (`BuildCard`)**, dark: "Run build", "aapt2 · ECJ · D8 · signed v1 + v2 + v3", bar `#D34115 -> #FF7A29`
filling in 1.0 s after the tap, percent, then "✓ app-release.apk ready" in app green; pill "Build APK"
`#D34115 -> #C64F14` squishes on the tap. `Touch` = white translucent finger dot + ripple at (430, 152) of the card.

## 4. Scene by scene

Times in seconds. Captions: `LINES` (layout name in brackets). Sounds: `CUES` (file, dB). Silences 5.0-5.4 and
27.0-27.4 mute music and SFX (voice and memes keep playing).

### Act 01, The Problem (0-6, `scenes/Act01.tsx`)

| t | Picture | Caption | Sound |
|---|---|---|---|
| 0.00 | snap pull-back 1.9x -> 1.0x onto a laptop (stage x 1250), motion blur clears in 0.3 s | | bass_hit -4, soft_whoosh -10 |
| 0.34 | | "Laptop" / "ledu" (topLeft; "ledu" accent, 1.6x) | voice seg A at 0.62 |
| 0.98 | warning badge on the laptop | | warning_alert -15 |
| 1.32 | knife pass on "ledu": laptop cut along -28 deg, halves drop with a heavy spring bounce (`MARKER_LAPTOP_SLICE`) | | knife_slice -5 (0.075 s before contact) |
| 1.86 | hard jump cut; laptop halves gone | | whip -9 |
| 1.92 | desktop PC (stage x 640) | "PC" / "ledu" (bottomRight; dark ink bar behind "ledu") | voice seg B at 2.02, warning_alert 2.2 |
| 2.42 | knife on "ledu" (`MARKER_PC_SLICE`) | | knife_slice -5 |
| 3.2 / 3.4 / 3.6 | three fast jump cuts over the debris; all pieces gone before the next line | | tick -8 x3 |
| 3.78 | | "Mari" / "ela?" (center, Anton display 2.3x, "ela?" accent) | soft_whoosh 3.78, bass_hit 3.9 |
| 5.0-5.4 | picture holds its breath (grain keeps moving) | | strategic silence |
| 5.40 | zoom-through into an orange core (becomes Act 02's vortex) | | suction 5.45 |

### Act 02, Vortex Fusion (6-15, `scenes/Act02.tsx`), top-down studio floor

| t | Picture | Caption | Sound |
|---|---|---|---|
| 5.8 | vortex starts winding (gold-orange spirals, particles; power grows to the last lock-in) | | turbine_riser -14 |
| 6.6 / 7.2 / 7.8 / 8.4 / 9.0 | the five tools fly in on wide orbits: Java / Kotlin `{ }`, XML / Compose `</>`, Gradle `G`, Android SDK `SDK`, Android Studio `AS` | "Java/Kotlin ..." (topLeft, 6.6), "Android" / "Studio" (bottomRight, 8.6) | tick -10 each |
| 9.4 / 9.9 / 10.4 / 10.9 / 11.4 | each tool is sucked into the phone; its Home chip lights with "✓"; haptic wiggle | "Oke" / "mobile" / "lo" (topRight, 11.2; ink bar on "mobile") | suction 0.55 s before, lock_click -9 on each |
| 13.2 | `MARKER_VORTEX_PEAK`: impact, vortex blows out, shake 0.4 s, phone stands up and moves right | "Zoom ani!" (leftMid, Anton 2.2x, italic, accent) | sub_impact -3 |
| 14.15 | splash opens inside the phone (cream + icon) | | |
| 14.45-15.0 | camera pushes into the splash; frame ends on the cream canvas = Act 03's first frame | | soft_whoosh 14.55 |

### Act 03, Heroic Reveal (15-27.4, `scenes/Act03.tsx`)

| t | Picture | Caption | Sound / meme |
|---|---|---|---|
| 15.2 | `MARKER_FIRST_SHOT`: low-angle hero shot of the app icon (300 px), 1.6x -> 1.0x zoom-back with a heavy spring, tilt 22 deg settles; Chitti, Venu Madhav archetype, chest out | "First shot!" (topRight, 15.3, Anton italic) | **First shot.mp3** (-9 dB, 4.02 s) |
| 16.4 | `MARKER_LOGO_SURGE`: white flash, 120-bar waveform ring around the icon driven by the real audio | | bass_hit -8 |
| 16.7 | "v" + odometer "2.1.8" rolls under the icon | "Sketchware" / "AI" (bottomLeft, 16.95-18.1, "AI" accent) | |
| 18.0 | icon slides to the top left corner (-560, -140), shrinks 45 % | | |
| 18.2 ... 19.95 | waterfall of glass cards drops in (spring, tilt, drift): 18.2 phone with Home (all chips lit) at x 820; 18.55 Blocks; 18.9 Java (types in); 19.25 XML (types in); 19.6 Build card | "Kotha" / "design" (topLeft, 19.6, "design" accent) | glass_click -12 x6 |
| 22.3 | finger tap on "Build APK", bar fills | | lock_click -10 |
| 23.15 | cards fall away, icon returns to the centre | | |
| 23.5 | gold #1 crown drops onto the icon | | pop -8 |
| 24.2 | green check draws on the icon | "Ready!" (rightMid, 24.2-26.55, Anton 2.4x accent) | chime -9 |
| 27.0-27.4 | freeze (strategic silence); ring and version already gone | | |

### Act 04, Grand Finale (27.4-35, `scenes/Act04.tsx`)

| t | Picture | Caption | Sound / meme |
|---|---|---|---|
| 27.5 | `MARKER_THANKS_DARLING`: Chitti (stage 1560, 600), Prabhas archetype, medium close-up | "Thanks" / "darling!" (topLeft, 27.5) | **Thanks darling.mp3** (-8 dB, 1.20 s) |
| 28.1 | flying kiss: hearts arc from Chitti's mouth to the crowned icon and pop into gold sparkles | | heart_pop -10 |
| 29.45 | hug: a heart outline draws round the icon and squeezes it | | |
| 30.85 | `MARKER_LOCKUP`: the icon coin-flips (0.55 s) into the AiTechApp emblem at (600, 540), 4 x 4 hairline grid enters in a diagonal wave, 35 deg cast shadow at 18 %, crown drops back on | | soft_whoosh 30.85 |
| 31.05-35 | end lockup to the last frame | "Make sure you" (lockupA, 31.3), *"Subscribe"* (lockupB, 32.2, italic accent 1.75x), "AiTechApp" (lockupC, 32.6, bold) | pop 32.2 |

### Sting (optional, prop `jaiHindSting`, 35-36.8; always on for the advert)

Locked to the owner's recording `jaihind_sting.wav` (word 1 starts 0.30 s, word 2 starts 1.05 s, voice ends 1.50 s).
`scenes/Sting.tsx`, times from `STING`, sounds from `STING_CUES`:

| u (s into the sting) | Picture | Sound |
|---|---|---|
| 0.00-0.30 | last lockup frame holds, push-in 100 -> 104 % | whoosh 0.08 |
| 0.30 | strike 1 "JAI HIND": slam from 130 % in 4 frames (30 fps counting), gold flash 2 frames, 6 px shake, saffron burst | bass_hit |
| 1.05 | strike 2 "JAI BHARAT" (230 px vs 200 px): from 150 %, tricolour bands wipe 6 frames, 24-spoke navy chakra turns in 8 frames, 10 px shake, particles | sub_impact + sparkle |
| 1.05-1.55 | hold, slow 3 % scale-up | tails fade out at the cut |
| 1.55-1.80 | hard cut to black | tick (the "tak"), then silence |

Flag colours are graphic elements only (no flag image, no national emblem).

## 5. Memes and archetypes (locked 5 Dec 2026)

`ARCHETYPE_CLIPS` in `videoData.ts`: Venu Madhav = `First shot.mp3`, Prabhas = `Thanks darling.mp3` (this teaser,
locked). Rajinikanth, Brahmanandam, rivalry_banter = TBD, chosen from `meme-catalog.json` later for daily
tutorials, never added to this teaser. Clips play unaltered at the -16 LUFS voice level.

## 6. Built today vs still to build (task "cinematic overhaul")

Built and type-checked: every act above, captions, cues, markers, phone UI, corner marks, the 5 Dec colours.
Rendered review pieces in `previews/` predate the colour change.

Still to build, in this order, each shown to the owner before the full master:
1. Chitti rig cut from `chitti-mascot.png` (body + chair, head screen with syllable waveform and expressions,
   spring antennas, raised forearm), acting per `.claude/skills/character-animator/`; `SLOTS.mascot` stays
   `null` until the rig draws him (the flat picture is never pasted).
2. Act 02 opening: the phone fades up at 6.05 s today; M5 wants the tools first and the phone only after them.
3. `<PixelReveal/>` logo surge at 16.4 and the hero objects on `src/three/Stage3D.tsx` (depth, M6).
4. Scenes read `MARKERS` instead of their local constants.
5. Foley from `sources-sfx` in place of the synthesized stand-ins; the real voice in place of the TTS stand-in.
6. Home screen inside the phone matched to the real v2.1.8 Home (section 3).
