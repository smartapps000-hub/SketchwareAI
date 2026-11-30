# Sketchware AI v2.1.8: Master Teaser (Telugu, 16:9)

Voiceover script, synced visual cue sheet, audio brief and YouTube package for the master teaser that publishes the
download link **https://is.gd/SketchwareAI**. Written on 30 Nov 2026 from `CLAUDE.md`, the in-repo skill
`.claude/skills/sketchware-ai-engine/SKILL.md` and `.claude/skills/design-skill/` (channel style, intro/subscribe,
motion, background, fonts, reach/SEO, watch-hours, Jai Hind ending). Nothing in this file needed an APK build.

| | |
|---|---|
| Length | about **3:58** (voice ≈ 3:50 at the estimated pace + 6 s brand intro + 2 s sting); the timeline is fitted to your real audio |
| Format | 1920 × 1080, 30 fps, H.264 MP4, AAC 192 kbps, −14 LUFS integrated, peaks −1 dBTP |
| Voice | 471 Telugu words, 81 lines, 74 `[pause]` marks (your range: 460–520) |
| Direction | **"Obsidian Cinema"**: the app's own dark glass + orange on a dark studio, with the channel's gold 3D Telugu hero words for the big lines |
| Fonts | Anek Telugu ExtraBold 800 (all Telugu), Montserrat ExtraBold 800 / Black 900 (English, numbers) — two typefaces only |
| Ending | the mandatory **"జై హింద్, జై భారత్"** sting (gold hero, tricolor bands, 24-spoke chakra), hard cut at the end |

---

## 1. What I need from you (please send in this chat)

**Required**

| # | File name | What | Format |
|---|---|---|---|
| A1 | `teaser_v218_s1.wav` … `teaser_v218_s6.wav` | The voiceover, **one file per scene** (S1 to S6, section 3, Block B). One file per scene gives exact sync and lets you redo one scene without redoing all | WAV as Google AI Studio downloads it (24 kHz, 16-bit, mono is fine); MP3 ≥ 192 kbps also works |
| A1′ | `teaser_v218_voice.wav` | Only if one file is easier: all six scenes in order, with a 1-second gap between scenes. I cut it at the gaps | same |
| A2 | `teaser_v218_jaihind.wav` | The sting "జై హింద్! … జై భారత్!" as its own take: forceful, clipped, second phrase higher. Your own voice recorded on the phone is best; the TTS voice is fine | same |
| P1 | `p1_blocks.mp4` | Logic editor: drag 2–3 blocks into an event, then open the block drawer on the **Permission**, **JSON** and **GitHub** categories | 8–12 s |
| P2 | `p2_design.mp4` | Design editor: drop a Button and a TextView on the canvas, change a colour | 6–8 s |
| P3 | `p3_run.mp4` | Tap **Run** → build progress → the built app opens on the phone (long waits can be cut; I speed them up) | 10–20 s |
| P4 | `p4_newproject.mp4` | New Project screen: scroll the templates and the colour presets with the live preview | 6–8 s |
| P5 | `p5_library.mp4` | Library Resolver: search `escpos` (shows the ESC/POS thermal printer library) and one more library | 6–10 s |
| P6 | `p6_java.mp4` | Java editor or the `</>` code sheet: change one line, Apply, the blocks appear | 6–10 s |
| P7 | `p7_export.mp4` | Export screen: the AAB and Android Studio export buttons, one export running | 5–8 s |
| P8 | `p8_doctor.mp4` | A build with an error: the compile log's Auto-fix report / "Where the errors come from" / **Open block** (any small test project with a typo) | 8–12 s |

Screen recordings: portrait, Android's own screen recorder, 1080p, Do Not Disturb on (no notifications), a sample
project only (no private names, numbers or e-mails). "Show taps" in Developer options is a plus.

**Why I ask for P1–P8:** the block editor, design editor, Run, New Project, Library Resolver, Java editor, Export and
compile log are screens this cloud machine cannot open (no Android device or emulator here; those editors are
upstream's precompiled classes). The design skill's rule is *real screens only inside a phone mock-up, never invented
UI*, so without a clip that shot becomes a motion-graphic illustration (block shapes, icons, typography), not a fake
screen. The other screens (Home, Honey-Drop bar, Play Store, Publish, Follow, sign-in window, welcome sheet, Settings,
Restore, backup notifications, repository viewer, update card, JSON guide) come from the real-screen renders already
made for v2.1.0–v2.1.8 (layoutlib, the app's own layouts and code).

**Optional**

| # | File name | What |
|---|---|---|
| O1 | `channel_logo.png` | The circular "Aj AI TECH APPS" logo, transparent PNG, ≥ 1000 px. Without it the intro and end card use the app icon and the text "AI TECH APPS" |
| O2 | `intro_long_7s.mp4` | Your existing 7-second branded intro, if you want it after the hook instead of the 6-second teaser-intro I make |
| O3 | `p9_jsondemo.mp4` | The "GitHub + JSON Live Demo" app running (6 s) |
| O4 | `music.mp3` + the track's name | A YouTube Audio Library track, if you prefer it. **Default: an original score made here** (pulse bed, risers, impacts), so there is no copyright claim |
| O5 | `me.png` | A photo of you for a presenter thumbnail variant; otherwise the thumbnails use the phone only |

## 2. Audio brief (Google AI Studio → Generate speech)

1. Model: the newest TTS model AI Studio lists (Gemini TTS); one speaker.
2. Voice: a deep, confident male voice. Try **Charon** (deep) and **Fenrir** (energetic) if your list has them; pick one
   and keep it for every scene and the sting.
3. Style instructions (paste into the style / system box):
   `Read in Telugu like an energetic cinematic movie-trailer narrator: deep, warm, confident. Short dramatic pause at
   every "…" and at every new line. Rise in energy on lines ending with "!". Pronounce English tech words clearly as
   written in Telugu letters. Do not read any symbols aloud.`
4. Text: paste **Block B** (section 3) one scene at a time, without its `--- S1 ---` header line; S7 (the sting) goes into `teaser_v218_jaihind.wav`. Block B has no `[pause]` tags (some TTS tools read tags
   aloud); its line breaks and "…" are the pauses. Block A, with the `[pause]` marks, is the timing master I edit to.
5. Speed: normal (1.0). If one scene is clearly slow, regenerate it at 1.05–1.1 rather than speeding up the whole file.
6. Listen for: "స్కెచ్‌వేర్ ఏ ఐ", "ఐ ఎస్ డాట్ జీ డీ", "ఏ ఏ బీ", "జిట్‌ప్యాక్", "ఈ ఎస్ సీ పోస్". If one sounds wrong,
   regenerate only that scene.
7. Download each scene as WAV and attach them here with the names in section 1.

## 3. Voiceover script

### Block A: timing master (with `[pause]` marks and line numbers used by the cue sheet)

```
S1 HOOK
L01  ల్యాప్‌టాప్ లేదు.  [pause]
L02  పీసీ లేదు.  [pause]
L03  చేతిలో ఉన్నది... ఒక్క ఫోన్ మాత్రమే.  [pause]
L04  కానీ గుర్తుపెట్టుకో... కల పెద్దదైతే, ఆయుధం చిన్నదైనా చాలు!  [long pause]

S2 PROMISE
L05  అదే ఫోన్ తో... నిజమైన ఆండ్రాయిడ్ యాప్ తయారైతే?  [pause]
L06  మోడర్న్ యాప్.  [pause]
L07  ఫాస్ట్ యాప్.  [pause]
L08  మీ పేరు మీద ఉండే యాప్.  [pause]
L09  ఇది కల కాదు.  [pause]
L10  ఇది నిజం.  [pause]
L11  ఇది... స్కెచ్‌వేర్ ఏ ఐ!  [long pause]

S3 EVOLUTION
L12  ఒకప్పుడు ఫోన్ లో యాప్ చేయడం అంటే,  [pause]
L13  పాత డిజైన్స్, పాత టూల్స్,  [pause]
L14  అర్థం కాని ఎర్రర్స్.  [pause]
L15  ఒక్క ఎర్రర్ వస్తే, ఆ రాత్రంతా నిద్ర ఉండదు.  [pause]
L16  పీసీ లేదని ఆగిపోయిన కలలు, ఎన్నో.  [pause]
L17  ఆ బాధ మాకు తెలుసు.  [pause]
L18  అందుకే మొదలుపెట్టాం.  [pause]
L19  స్కెచ్‌వేర్ ప్రో సిక్స్ పాయింట్ ఫోర్ ని పునాదిగా తీసుకుని,  [pause]
L20  ఒక్కో వెర్షన్ లో, ఒక్కో కొత్త శక్తి.  [pause]
L21  మొదటి వెర్షన్స్ లో... నల్లని అబ్సిడియన్ గ్లాస్ లుక్, కొత్త గుర్తింపు.  [pause]
L22  వన్ పాయింట్ సెవెన్ లో... ఎర్రర్స్ ని తనంతట తానే సరిచేసే ఆటో ఫిక్స్.  [pause]
L23  వన్ పాయింట్ ఎయిట్ లో... తప్పు ఏ బ్లాక్ లో ఉందో చూపించే బిల్డ్ డాక్టర్.  [pause]
L24  జావా కోడ్ రాస్తే, అది మళ్లీ బ్లాక్స్ గా మారిపోయే జావా ఎడిటర్.  [pause]
L25  వన్ పాయింట్ నైన్ లో... ఆండ్రాయిడ్ పదిహేడు, పర్మిషన్ బ్లాక్స్, వెబ్ బ్లాక్స్.  [pause]
L26  టూ పాయింట్ జీరో లో... గిట్‌హబ్ క్లౌడ్ బ్యాకప్.  [pause]
L27  టూ పాయింట్ వన్ లో... కొత్త హోమ్ స్క్రీన్, ప్లే స్టోర్ ట్యాబ్, జేసన్ పవర్ ప్యాక్.  [pause]
L28  ఇది మామూలు అప్‌డేట్ కాదు.  [pause]
L29  ఇది ఒక విప్లవం!  [pause]
L30  ఈ ప్రయాణం మీకు నచ్చితే,  [pause]
L31  ఇప్పుడే సబ్‌స్క్రైబ్ చేసి, బెల్ ఐకాన్ నొక్కండి.  [long pause]

S4 POWER
L32  ఇప్పుడు... అసలు పవర్ చూడండి.  [pause]
L33  కొత్త ప్రాజెక్ట్ అంటే నేరుగా, ఆండ్రాయిడ్ పదిహేడు, ఏపీఐ ముప్పై ఏడు.  [pause]
L34  మెటీరియల్ త్రీ డిజైన్, డార్క్ మోడ్,  [pause]
L35  మీరు ఎంచుకున్న ఒక్క రంగు నుంచే, పూర్తి థీమ్.  [pause]
L36  లేటెస్ట్ డీ ఎయిట్, లేటెస్ట్ ఏ ఏ పీ టీ టూ,  [pause]
L37  అన్నీ మీ ఫోన్ లోనే.  [pause]
L38  పదహారు కేబీ పేజ్ సైజ్ తో వచ్చే కొత్త ఫోన్స్ కి కూడా, రెడీ.  [pause]
L39  పీసీ లో పని చేయాలా?  [pause]
L40  ఒక్క ట్యాప్ తో, ఆండ్రాయిడ్ స్టూడియో ప్రాజెక్ట్ గా ఎక్స్‌పోర్ట్.  [pause]
L41  గ్రేడిల్ తొమ్మిది పాయింట్ ఎనిమిది, ఏ జీ పీ తొమ్మిది పాయింట్ ఐదు తో.  [pause]
L42  ప్లే స్టోర్ కి పంపే, సైన్ చేసిన ఏ ఏ బీ ఫైల్ కూడా, ఇక్కడే.  [pause]
L43  జేసన్ పవర్ ప్యాక్.  [pause]
L44  పంతొమ్మిది బ్లాక్స్ తో, ఏ ఏపీఐ డేటా అయినా, ఈజీగా చదవండి.  [pause]
L45  గిట్‌హబ్ బ్లాక్స్.  [pause]
L46  మీ యాప్, నేరుగా గిట్‌హబ్ తో మాట్లాడుతుంది.  [pause]
L47  లైబ్రరీ కావాలా?  [pause]
L48  మేవెన్, గూగుల్, జిట్‌ప్యాక్ నుంచి, ఒక్క సెర్చ్ తో.  [pause]
L49  షాప్ కి బిల్లింగ్ యాప్ కావాలా?  [pause]
L50  ఈ ఎస్ సీ పోస్ థర్మల్ ప్రింటర్ లైబ్రరీ యాడ్ చేసి, ప్రింటింగ్ యాప్స్ కూడా చేయొచ్చు.  [pause]
L51  కస్టమ్ కాంపోనెంట్స్,  [pause]
L52  పర్మిషన్ బ్లాక్స్,  [pause]
L53  యాడ్ బ్లాకర్ ఉన్న వెబ్ బ్లాక్స్.  [pause]
L54  ఎర్రర్ వచ్చిందా?  [pause]
L55  భయపడకండి.  [pause]
L56  బిల్డ్ డాక్టర్ ఉన్నాడు.  [pause]
L57  తప్పు ఎక్కడుందో చూపిస్తాడు.  [pause]
L58  చాలా ఎర్రర్స్ ని, తనే సరిచేస్తాడు.  [long pause]

S5 FREE
L59  ఇంత పవర్ కి, ఎంత కట్టాలి?  [pause]
L60  ఒక్క రూపాయి కూడా కాదు.  [pause]
L61  హండ్రెడ్ పర్సెంట్ ఫ్రీ!  [pause]
L62  ఖర్చు సున్నా... కసి మాత్రం వంద శాతం!  [pause]
L63  మొదటి ప్రాజెక్ట్ కి, అకౌంట్ కూడా అక్కర్లేదు.  [pause]
L64  మీ గిట్‌హబ్ అకౌంట్ తో ఫ్రీగా సైన్ ఇన్ చేయండి.  [pause]
L65  ఒక్కసారి చాలు, యాప్ దాన్ని తనే రెన్యూ చేసుకుంటుంది.  [pause]
L66  సేవ్ చేసిన ప్రతి ప్రాజెక్ట్, మీ సొంత ప్రైవేట్ రిపాజిటరీ లోకి, ఆటోమేటిక్ గా బ్యాకప్.  [pause]
L67  ఫోన్ పోయినా, పాడైనా... మీ కష్టం మాత్రం సేఫ్.  [pause]
L68  కొత్త ఫోన్ లో సైన్ ఇన్, రీస్టోర్,  [pause]
L69  పని మళ్లీ మొదలు.  [pause]
L70  డాట్ ఎస్ డబ్ల్యూ బీ ఫైల్ తో, ఇంపోర్ట్, ఎక్స్‌పోర్ట్.  [pause]
L71  మీ యాప్ ని ఒక్క ట్యాప్ తో షేర్ చేయండి.  [pause]
L72  యాప్ లోని ప్లే స్టోర్ ట్యాబ్ లో పబ్లిష్ చేయండి.  [pause]
L73  మిగతా క్రియేటర్స్ ని, ఫాలో అవ్వండి.  [long pause]

S6 CTA
L74  ఇక ఆలస్యం ఎందుకు?  [pause]
L75  మీ మొదటి యాప్, ఈ రోజే మొదలవ్వాలి.  [pause]
L76  డిస్క్రిప్షన్ లో ఉన్న లింక్ నొక్కండి.  [pause]
L77  ఐ ఎస్ డాట్ జీ డీ, స్లాష్, స్కెచ్‌వేర్ ఏ ఐ.  [pause]
L78  ప్రతి ఫీచర్ కి, స్టెప్ బై స్టెప్ వీడియోలు, మన ఏ ఐ టెక్ యాప్స్ ఛానల్ లో.  [pause]
L79  మీ ఫోనే... మీ సాఫ్ట్‌వేర్ ఫ్యాక్టరీ!  [long pause]

S7 STING
L80  జై హింద్!  [pause]
L81  జై భారత్!  [long pause]
```

### Block B: clean text for Google AI Studio (paste scene by scene, without the `--- S1 ---` header lines)

```
--- S1 ---
ల్యాప్‌టాప్ లేదు.
పీసీ లేదు.
చేతిలో ఉన్నది... ఒక్క ఫోన్ మాత్రమే.
కానీ గుర్తుపెట్టుకో... కల పెద్దదైతే, ఆయుధం చిన్నదైనా చాలు!

--- S2 ---
అదే ఫోన్ తో... నిజమైన ఆండ్రాయిడ్ యాప్ తయారైతే?
మోడర్న్ యాప్.
ఫాస్ట్ యాప్.
మీ పేరు మీద ఉండే యాప్.
ఇది కల కాదు.
ఇది నిజం.
ఇది... స్కెచ్‌వేర్ ఏ ఐ!

--- S3 ---
ఒకప్పుడు ఫోన్ లో యాప్ చేయడం అంటే,
పాత డిజైన్స్, పాత టూల్స్,
అర్థం కాని ఎర్రర్స్.
ఒక్క ఎర్రర్ వస్తే, ఆ రాత్రంతా నిద్ర ఉండదు.
పీసీ లేదని ఆగిపోయిన కలలు, ఎన్నో.
ఆ బాధ మాకు తెలుసు.
అందుకే మొదలుపెట్టాం.
స్కెచ్‌వేర్ ప్రో సిక్స్ పాయింట్ ఫోర్ ని పునాదిగా తీసుకుని,
ఒక్కో వెర్షన్ లో, ఒక్కో కొత్త శక్తి.
మొదటి వెర్షన్స్ లో... నల్లని అబ్సిడియన్ గ్లాస్ లుక్, కొత్త గుర్తింపు.
వన్ పాయింట్ సెవెన్ లో... ఎర్రర్స్ ని తనంతట తానే సరిచేసే ఆటో ఫిక్స్.
వన్ పాయింట్ ఎయిట్ లో... తప్పు ఏ బ్లాక్ లో ఉందో చూపించే బిల్డ్ డాక్టర్.
జావా కోడ్ రాస్తే, అది మళ్లీ బ్లాక్స్ గా మారిపోయే జావా ఎడిటర్.
వన్ పాయింట్ నైన్ లో... ఆండ్రాయిడ్ పదిహేడు, పర్మిషన్ బ్లాక్స్, వెబ్ బ్లాక్స్.
టూ పాయింట్ జీరో లో... గిట్‌హబ్ క్లౌడ్ బ్యాకప్.
టూ పాయింట్ వన్ లో... కొత్త హోమ్ స్క్రీన్, ప్లే స్టోర్ ట్యాబ్, జేసన్ పవర్ ప్యాక్.
ఇది మామూలు అప్‌డేట్ కాదు.
ఇది ఒక విప్లవం!
ఈ ప్రయాణం మీకు నచ్చితే,
ఇప్పుడే సబ్‌స్క్రైబ్ చేసి, బెల్ ఐకాన్ నొక్కండి.

--- S4 ---
ఇప్పుడు... అసలు పవర్ చూడండి.
కొత్త ప్రాజెక్ట్ అంటే నేరుగా, ఆండ్రాయిడ్ పదిహేడు, ఏపీఐ ముప్పై ఏడు.
మెటీరియల్ త్రీ డిజైన్, డార్క్ మోడ్,
మీరు ఎంచుకున్న ఒక్క రంగు నుంచే, పూర్తి థీమ్.
లేటెస్ట్ డీ ఎయిట్, లేటెస్ట్ ఏ ఏ పీ టీ టూ,
అన్నీ మీ ఫోన్ లోనే.
పదహారు కేబీ పేజ్ సైజ్ తో వచ్చే కొత్త ఫోన్స్ కి కూడా, రెడీ.
పీసీ లో పని చేయాలా?
ఒక్క ట్యాప్ తో, ఆండ్రాయిడ్ స్టూడియో ప్రాజెక్ట్ గా ఎక్స్‌పోర్ట్.
గ్రేడిల్ తొమ్మిది పాయింట్ ఎనిమిది, ఏ జీ పీ తొమ్మిది పాయింట్ ఐదు తో.
ప్లే స్టోర్ కి పంపే, సైన్ చేసిన ఏ ఏ బీ ఫైల్ కూడా, ఇక్కడే.
జేసన్ పవర్ ప్యాక్.
పంతొమ్మిది బ్లాక్స్ తో, ఏ ఏపీఐ డేటా అయినా, ఈజీగా చదవండి.
గిట్‌హబ్ బ్లాక్స్.
మీ యాప్, నేరుగా గిట్‌హబ్ తో మాట్లాడుతుంది.
లైబ్రరీ కావాలా?
మేవెన్, గూగుల్, జిట్‌ప్యాక్ నుంచి, ఒక్క సెర్చ్ తో.
షాప్ కి బిల్లింగ్ యాప్ కావాలా?
ఈ ఎస్ సీ పోస్ థర్మల్ ప్రింటర్ లైబ్రరీ యాడ్ చేసి, ప్రింటింగ్ యాప్స్ కూడా చేయొచ్చు.
కస్టమ్ కాంపోనెంట్స్,
పర్మిషన్ బ్లాక్స్,
యాడ్ బ్లాకర్ ఉన్న వెబ్ బ్లాక్స్.
ఎర్రర్ వచ్చిందా?
భయపడకండి.
బిల్డ్ డాక్టర్ ఉన్నాడు.
తప్పు ఎక్కడుందో చూపిస్తాడు.
చాలా ఎర్రర్స్ ని, తనే సరిచేస్తాడు.

--- S5 ---
ఇంత పవర్ కి, ఎంత కట్టాలి?
ఒక్క రూపాయి కూడా కాదు.
హండ్రెడ్ పర్సెంట్ ఫ్రీ!
ఖర్చు సున్నా... కసి మాత్రం వంద శాతం!
మొదటి ప్రాజెక్ట్ కి, అకౌంట్ కూడా అక్కర్లేదు.
మీ గిట్‌హబ్ అకౌంట్ తో ఫ్రీగా సైన్ ఇన్ చేయండి.
ఒక్కసారి చాలు, యాప్ దాన్ని తనే రెన్యూ చేసుకుంటుంది.
సేవ్ చేసిన ప్రతి ప్రాజెక్ట్, మీ సొంత ప్రైవేట్ రిపాజిటరీ లోకి, ఆటోమేటిక్ గా బ్యాకప్.
ఫోన్ పోయినా, పాడైనా... మీ కష్టం మాత్రం సేఫ్.
కొత్త ఫోన్ లో సైన్ ఇన్, రీస్టోర్,
పని మళ్లీ మొదలు.
డాట్ ఎస్ డబ్ల్యూ బీ ఫైల్ తో, ఇంపోర్ట్, ఎక్స్‌పోర్ట్.
మీ యాప్ ని ఒక్క ట్యాప్ తో షేర్ చేయండి.
యాప్ లోని ప్లే స్టోర్ ట్యాబ్ లో పబ్లిష్ చేయండి.
మిగతా క్రియేటర్స్ ని, ఫాలో అవ్వండి.

--- S6 ---
ఇక ఆలస్యం ఎందుకు?
మీ మొదటి యాప్, ఈ రోజే మొదలవ్వాలి.
డిస్క్రిప్షన్ లో ఉన్న లింక్ నొక్కండి.
ఐ ఎస్ డాట్ జీ డీ, స్లాష్, స్కెచ్‌వేర్ ఏ ఐ.
ప్రతి ఫీచర్ కి, స్టెప్ బై స్టెప్ వీడియోలు, మన ఏ ఐ టెక్ యాప్స్ ఛానల్ లో.
మీ ఫోనే... మీ సాఫ్ట్‌వేర్ ఫ్యాక్టరీ!

--- S7 ---
జై హింద్!
జై భారత్!
```

Pronunciation map used above: Sketchware AI = స్కెచ్‌వేర్ ఏ ఐ · Android 17 = ఆండ్రాయిడ్ పదిహేడు · API 37 = ఏపీఐ
ముప్పై ఏడు · Material 3 = మెటీరియల్ త్రీ · D8 = డీ ఎయిట్ · aapt2 = ఏ ఏ పీ టీ టూ · 16 KB = పదహారు కేబీ · Gradle 9.8
= గ్రేడిల్ తొమ్మిది పాయింట్ ఎనిమిది · AGP 9.5 = ఏ జీ పీ తొమ్మిది పాయింట్ ఐదు · AAB = ఏ ఏ బీ · JSON = జేసన్ · ESC/POS
= ఈ ఎస్ సీ పోస్ · .swb = డాట్ ఎస్ డబ్ల్యూ బీ · is.gd/SketchwareAI = ఐ ఎస్ డాట్ జీ డీ, స్లాష్, స్కెచ్‌వేర్ ఏ ఐ.

## 4. Visual cue sheet (synced to Block A)

Sources: **[R]** a real-screen render of the app (file in the session's render folder, named below) · **[P]** your phone
recording (section 1) · **[MG]** motion graphic made here (shapes, icons, typography; never an invented app screen).
"Phone" = the app screen inside a phone mock-up: 9:19.5 body, 48 px corners, thin `#2A2A30` bezel, orange rim light,
20 % floor reflection, 8–12° tilt, 4–6 px float. Times are targets from the estimated pace; the final cut follows your
audio.

### S1 Hook (0:00–0:08) — dark studio, no logo

| Shot | Time | Lines | Visual | Motion and text | Sound |
|---|---|---|---|---|---|
| V01 | 0:00–0:02 | L01 | [MG] glass laptop line icon on the dark studio (`#0B0F1A` → `#1B1F2A`, orange glow `#F4511E` at 25 %) | red X draws on in 0.2 s; text "Laptop ledu" word by word; the marker hand strikes the laptop icon + word on "ledu" | low thud on the X |
| V02 | 0:02–0:03.5 | L02 | [MG] desktop-PC line icon | same X, 0.1 s faster | thud |
| V03 | 0:03.5–0:05.5 | L03 | Phone rises from below with [R] `v217_home_cards` glowing | ease-out 0.45 s, slow push-in 100 → 108 % | soft riser |
| V04 | 0:05.5–0:08 | L04 | "Kani gurthupettuko..." → "kala peddadhaithe," → "aayudham chinnadhaina chaalu!" (word by word) over the phone silhouette | hero scales 85 → 100 % with 3 % overshoot; one gold light sweep; hard cut on "చాలు" | thud + riser cut |

### Teaser-intro (0:08–0:14, music only, no voice)

| Shot | Time | Visual | Motion | Sound |
|---|---|---|---|---|
| V05 | 0:08–0:09.2 | 3 flash cuts, 0.4 s each, in rounded frames: [P] P1 block drag · [R] `v215_store` · [R] `v213_update` | hard cuts, 2-frame white flash | 3 ticks + riser |
| V06 | 0:09.2–0:11.5 | The app icon (the APK's own `ic_launcher`) tumbles through orange particles; orange burst | camera push-through, motion blur | whoosh → thud |
| V07 | 0:11.5–0:14 | Wordmark **SKETCHWARE AI** (Montserrat Black, tracking +8 %), chip `v2.1.8`, tagline "Mee phone-e... mee factory!"; channel logo O1 small above it (if sent) | 0.35 s ease-out, stagger 0.1 s; settle 3 % | swish, tail |

### S2 Promise (0:14–0:28)

| Shot | Time | Lines | Visual | Motion and text | Sound |
|---|---|---|---|---|---|
| V08 | 0:14–0:18 | L05 | Phone with [P] P3 (Run → the built app opens) | slow orbit 10°; caption chip "Real Android app" | — |
| V09 | 0:18–0:23 | L06–L08 | Phone switches to [P] P2 design editor; three glass chips pop in beside it: **MODERN** · **FAST** · **YOUR NAME** | chips scale from 90 %, stagger 0.1 s, a leader line draws to the phone | click per chip |
| V10 | 0:23–0:25.5 | L09–L10 | Black frame: "Idhi kala kaadhu." (ivory) → "Idhi nijam." (amber wipe) | 0.25 s wipe | thud on "nijam" |
| V11 | 0:25.5–0:28 | L11 | Logo hit: SKETCHWARE AI wordmark + orange glow, `v2.1.8` chip | scale 80 → 100 %, overshoot 3 %, hard cut | impact |

### S3 Evolution (0:28–1:33) — a glowing orange timeline track runs left to right; the camera slides along it

| Shot | Time | Lines | Visual | Motion and text | Sound |
|---|---|---|---|---|---|
| V12 | 0:28–0:33 | L12–L14 | "Old days" plate: desaturated grey, film grain; [MG] stacked red error bars labelled ERROR (no fake code) | slight 3 px shake, slow zoom | low drone |
| V13 | 0:33–0:37 | L15 | [MG] dark room, a clock at 2:00 AM ticking, one phone glow | second hand ticks on the beat | clock ticks |
| V14 | 0:37–0:40 | L16 | [MG] paper planes (dreams) drift up and fade out | slow drift, fade | soft wind |
| V15 | 0:40–0:44 | L17–L18 | Colour returns (grey → warm); the orange timeline line draws on from left | line draw 0.7 s ease-in-out | riser |
| V16 | 0:44–0:50 | L19–L20 | Timeline node **6.4.0-rc05 base** as a foundation block; micro text: "Independent fork of Sketchware Pro 6.4.0-rc05 · not affiliated with Sketchware or the Sketchware Pro team" | block drops with one small bounce | thud |
| V17 | 0:50–0:55 | L21 | Node **v1.x Obsidian Glass**; phone [R] `v212_bar` / `v217_home_cards` with a glass shimmer sweep | push 0.4 s | glass shimmer |
| V18 | 0:55–1:00 | L22 | Node **v1.7 Auto-fix**; phone [P] P8 (Auto-fix report); fallback [MG] red card → green ✓ card | swipe 0.8 s each card | click |
| V19 | 1:00–1:05 | L23 | Node **v1.8 Build Doctor**; phone [P] P8 "Where the errors come from" → **Open block** | 120 % zoom on the line | tick |
| V20 | 1:05–1:10 | L24 | Node **v1.8.8 Java → Blocks**; [P] P6 split screen: code on the left morphs into blocks on the right | match cut code → blocks | whoosh |
| V21 | 1:10–1:15 | L25 | Node **v1.9 Android 17**; chips "API 37" · "Permission blocks" · "Web blocks"; phone [P] P1 drawer on the Permission category | chips stagger 0.1 s | clicks |
| V22 | 1:15–1:18 | L26 | Node **v2.0 GitHub Cloud**; phone [R] `v216_signin`, then [R] `v213_notifications` (backup progress) | slide 0.4 s | soft chime |
| V23 | 1:18–1:24 | L27 | Node **v2.1 Home · Play Store · JSON**; [R] `v211_bar_zoom` (Honey-Drop bar), [R] `v217_store`, [R] `v215_json_guide` in three quick phones | 3 cuts, 2 s each | drop sound on the bar |
| V24 | 1:24–1:28 | L28–L29 | All nodes collapse into display "viplavam!" with script "Idhi oka" above it | zoom-through transition into the hero | big impact |
| V25 | 1:28–1:33 | L30–L31 | Subscribe bar lower-right (Like · Subscribe · Bell, 45–55 % width), cursor clicks | pop 0.25 s, squash 4 %, bell rings 3 swings, collapse 0.3 s | click, chime (−6 dB) |

### S4 Power (1:33–2:49) — "power grid": one phone card + one spec chip per feature, a change every 3–5 s

| Shot | Time | Lines | Visual | Motion and text | Sound |
|---|---|---|---|---|---|
| V26 | 1:33–1:36 | L32 | Title card: script "Ippudu..." + display "asalu power" + script "chudandi." | hero scale-in, sweep | whoosh + thud |
| V27 | 1:36–1:41 | L33 | Huge orange numerals **API 37** + chip "Android 17 · new projects"; phone [P] P4 New Project | numerals rise 24 px | thud |
| V28 | 1:41–1:47 | L34–L35 | [P] P4 colour presets + live preview; [MG] one colour swatch fans out into a Material 3 tonal palette | fan 0.6 s, stagger | swish |
| V29 | 1:47–1:52 | L36–L37 | Spec chips **D8 8.13** · **aapt2 2.20** · "on your phone" around the phone | chips pop, leader lines | clicks |
| V30 | 1:52–1:56 | L38 | [MG] memory-page grid: small 4 KB tiles snap into 16 KB tiles; chip "16 KB page size ready" | snap on the beat | 4 ticks |
| V31 | 1:56–2:05 | L39–L41 | [P] P7 export; [MG] phone → laptop line art with an orange arc; chip "Android Studio · Gradle 9.8 · AGP 9.5" | arc draw 0.7 s | whoosh |
| V32 | 2:05–2:09 | L42 | [P] P7 the AAB button; chip "Signed .aab" with a check | check draws on | click |
| V33 | 2:09–2:16 | L43–L44 | [R] `v215_json_guide` (JSON block shapes) + [P] O3 JSON demo if sent; chip "19 blocks" | push-in on the blocks | — |
| V34 | 2:16–2:21 | L45–L46 | [P] P1 drawer on the GitHub category (GitHub-blue `#1F6FEB` blocks); chip "GitHub blocks" | slide 0.4 s | — |
| V35 | 2:21–2:26 | L47–L48 | [P] P5 Library Resolver search; chips "Maven Central · Google Maven · JitPack" | type-on of the search word | keyboard ticks |
| V36 | 2:26–2:33 | L49–L50 | [P] P5 the ESC/POS library card + [MG] a thermal receipt rolling out of a small printer with "Sketchware AI ✓" lines; chip "ESC/POS library" | paper scroll 1.2 s | printer buzz |
| V37 | 2:33–2:38 | L51–L53 | Three quick glass cards: Custom components · Permission blocks · Web blocks + ad blocker | stagger 0.1 s | clicks |
| V38 | 2:38–2:49 | L54–L58 | Red "Error" card with X → green "Fixed" card with check (channel problem/solution cards); phone [P] P8; display "Build Doctor" + script "unnadu." | swipe 0.8 s each, hero scale-in | X buzz → ding, thud |

### S5 Free and creator workflow (2:49–3:36)

| Shot | Time | Lines | Visual | Motion and text | Sound |
|---|---|---|---|---|---|
| V39 | 2:49–2:52 | L59 | [MG] a price tag "₹ ???" swinging | pendulum ease-in-out | creak |
| V40 | 2:52–2:56 | L60–L61 | The tag flips into the channel's **100% FREE** torn-coupon sticker | stamp, 2-frame flash | stamp thud |
| V41 | 2:56–2:59 | L62 | "Kharchu sunnaa..." (ivory) vs "kasi mathram vandha shaatham!" (amber) | two-tone wipe | thud |
| V42 | 2:59–3:02 | L63 | Phone [R] `v217_home_cards`; chip "1st project: no account" | push | — |
| V43 | 3:02–3:09 | L64–L65 | Phone [R] `v218_sheets` (the "100% Free GitHub Sign-In" welcome sheet) → [R] `v216_signin`; chip "stays signed in" | slide 0.4 s | soft chime |
| V44 | 3:09–3:15 | L66 | [R] `v213_notifications` (glass backup progress) + [R] `v204_cards` (project cards with the Private pill) | cards stagger | upload whoosh |
| V45 | 3:15–3:19 | L67 | [MG] a phone cracks (breaking-screen reveal) while a glass shield with a lock keeps the project card safe | crack lines 0.2 s, shards | glass crack |
| V46 | 3:19–3:23 | L68–L69 | [R] `v213_restore` / `v216_demo` (Restore projects) + [R] `v205_viewer` (versions) | slide | click |
| V47 | 3:23–3:26 | L70 | [MG] a `.swb` file chip flies between two phones | arc 0.6 s | whoosh |
| V48 | 3:26–3:36 | L71–L73 | [R] `v215_publish` → [R] `v215_store` → [R] `v215_follow` (Follow pill bounce); chip "in-app Play Store tab (GitHub)" | 3 cuts | pop on Follow |

### S6 Call to action + end screen (3:36–3:56)

| Shot | Time | Lines | Visual | Motion and text | Sound |
|---|---|---|---|---|---|
| V49 | 3:36–3:40 | L74–L75 | Phone pulls back to a front view; feature chips orbit it | slow orbit | riser |
| V50 | 3:40–3:47 | L76–L77 | Link card: **is.gd/SketchwareAI** in white on the orange pill (`#D34115` → `#C64F14`), "Link in description ↓", a QR code of the link on the right | pill scales in, the link types on syllable by syllable | click |
| V51 | 3:47–3:53 | L78 | End-screen layout: left and right slots kept free for YouTube's video card and subscribe element; centre: channel logo + "@aitechapp" | footer strip slides up 0.4 s | chime |
| V52 | 3:53–3:56 | L79 | "Mee phone-e..." / "mee software factory!" | slow 3 % scale | impact, music ducks 8 dB at 3:55.8 |

### S7 Mandatory sting (3:56–3:58)

Exactly as `jai-hind-ending.md`, variant E (English text, Telugu voice): at 0.00 s "JAI HIND" slams from 130 % to 100 % in 4 frames
with a 2-frame flash and a 6 px shake (low thud); at 0.45 s "JAI BHARAT" slams from 150 % to 100 % (15 % larger),
tricolor bands (`#FF9933`, `#FFFFFF`, `#138808`) wipe in 6 frames, the 24-spoke navy (`#000080`) chakra spins in
behind at 30 % opacity, 10 px shake, cymbal; hold with light rays to 1.5 s; **hard cut to black** with a tiny "tak".
End-screen elements stay at the sides and bottom so the centre text is clear. Voice = `teaser_v218_jaihind.wav`.

## 5. Motion and style guide

```
Brand: Sketchware AI (channel: AI Tech Apps, @aitechapp)
Palette: app obsidian #0B0B0D, studio #0B0F1A→#1B1F2A, orange #F4511E, CTA #D34115→#C64F14, amber #FF7A29,
         accent #FFB877, text #F5F5F7, muted #A1A1AA; channel gold #FFE27A→#C58A00 (extrusion #5A2A00);
         YouTube red #E00000 only on the subscribe element; tricolor only in the sting
Fonts: Anek Telugu ExtraBold 800 (Telugu) + Montserrat ExtraBold 800 / Black 900 (English, numbers)
Base duration 0.3 s · stagger 0.1 s · easing in cubic-bezier(0.16,1,0.3,1) · out (0.4,0,1,1)
Entrances: rise + fade | scale-in (85→100 %, 3 % overshoot on hero words) · Exits: fade | push
Transitions (3 only): hard cut · slide/push · zoom-through a hero word
Telugu text: never rotated or wobbled; size ≥ 56 px for key words; hold +25 % longer than English
Captions: no full burned-in sentence captions (they would stay on screen in an auto-dubbed English track);
          key words only as kinetic text, plus a Telugu .srt uploaded separately
Pacing: a visual change every 2–4 s; safe area inner 90 %; bottom-right 140×60 px kept clear
Music: original score (pulse bed, risers, impacts) at −20 LUFS under the voice, ducked 8 dB; hard stop at the end
```

Phone screens show the renders' sample projects (Notes Pro, Vehicle Parking, Timer …); creator handles in them are
blurred in the edit.

## 6. YouTube package (from `youtube-reach-seo.md` and `watch-hours-roadmap.md`)

**Titles (pick one, keep the keyword first)**
1. `PC లేకుండా ఫోన్‌లోనే Android Apps! Sketchware AI v2.1.8 | 100% Free`
2. `Sketchware AI: ఫోన్‌తోనే నిజమైన Android యాప్స్ (API 37, Material 3, GitHub Backup)`
3. `Mobile లో App తయారు చేయండి | Sketchware AI Full Features Teaser | Telugu`

**Description (first lines)**
```
ఫోన్‌తోనే నిజమైన Android యాప్స్ తయారు చేయండి. Sketchware AI v2.1.8, 100% free.
⬇ Download: https://is.gd/SketchwareAI
(Direct GitHub link: https://github.com/smartapps000-hub/SketchwareAI/releases/latest)

Android 17 (API 37) projects, Material 3, Export to Android Studio (Gradle 9.8 / AGP 9.5), signed AAB, JSON Power Pack,
GitHub blocks, free GitHub cloud backup, Library Resolver (Maven Central, Google Maven, JitPack), Build Doctor.
Step-by-step videos for every feature: subscribe to @aitechapp
WhatsApp channel: https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E

Sketchware AI is an independent fork of Sketchware Pro 6.4.0-rc05 and is not affiliated with Sketchware or the
Sketchware Pro team.
#SketchwareAI #AndroidAppDevelopment #Telugu
```

**Chapters** (adjusted to the final cut): 0:00 PC లేకుండా యాప్? · 0:14 Sketchware AI · 0:28 v1 → v2.1.8 ప్రయాణం ·
1:33 Power features · 2:49 100% Free + GitHub backup · 3:36 Download

**Tags:** sketchware ai, sketchware ai download, sketchware pro telugu, mobile lo app ela cheyali, android app
development telugu, block coding app, స్కెచ్‌వేర్ ఏ ఐ

**Thumbnails (Channel Impact v2, 1280 × 720, max 6 elements)**
- A. Display "Phone thone app!" left 55 %, tilted phone with the block editor (a still from P1) right, "100% FREE"
  coupon, "API 37" badge, dark obsidian with an orange glow.
- B. Before/after: left a laptop with a marker strike "PC ledu", right a glowing phone with a built app; hero
  "PC ledu? Parledu!"
- C. Version rocket: "v1 → v2.1.8" path with three feature chips; hero "Update kaadhu, viplavam!"

**First 8 seconds:** S1 (L01–L04): the keyword "ఫోన్" in the voice and on screen within 5 s.

**Shorts (funnel to this video, each ends with the 1.2 s sting):** (1) "PC లేదా? ఫోన్ చాలు" 20 s from S1–S2 +
the link card; (2) "Build Doctor: error → fixed" 15 s from V38; (3) "100% Free + GitHub backup" 20 s from S5.

**Pinned comment:** the download link + "మీ మొదటి యాప్ ఏంటి? కామెంట్‌లో చెప్పండి 👇".

**Risk note:** every claim above is in the shipped app (section 7). The Google Play line says a *signed AAB for the
Play Store* (publishing still needs a Play developer account and Google's policies); the "Play Store tab" is the app's
own GitHub-powered store and is labelled "in-app" on screen. Keep the full GitHub link next to the short link (some
viewers and filters distrust short links). The music is original; screens are the app's own. No views are promised:
packaging, the first 30 seconds and returning viewers are what we control.

## 7. Fact check: every spoken claim and where it ships

| Line | Claim | Shipped in |
|---|---|---|
| L19 | Based on Sketchware Pro 6.4.0-rc05 | fork base (CLAUDE.md, README: not affiliated) |
| L21 | Obsidian glass look | v1.0–v1.6 |
| L22 | Auto-fix of errors | v1.7.0–v1.7.2 (build auto-fix), v1.8.1 write-back |
| L23 | Build Doctor, error shown at its block | v1.8.0 (source map, Open block), v1.8.2 (Build Doctor) |
| L24 | Java code back to blocks | v1.8.8 (Java editor), v1.8.9 (statements → blocks), v1.9.0 (variables) |
| L25 | Android 17, permission blocks, web blocks | v1.9.0 (android-37 jar, target 37), v1.9.4–v1.9.7 |
| L26 | GitHub cloud backup | v1.9.8, v2.0.0–v2.0.5 (one private repository per project) |
| L27 | New Home, Play Store tab, JSON Power Pack | v2.1.0 (Honey-Drop Home, Play Store), v2.1.5 (19 JSON blocks) |
| L33 | New projects target API 37 | `ModernProjectDefaults` (target 37, min 21) |
| L34–L35 | Material 3, dark mode, theme from one colour | v1.8.4–v1.8.6 (`M3Palette`, DayNight) |
| L36 | Latest D8 and aapt2 on the phone | D8 8.13.25 (v1.9.0), aapt2 2.20 (v1.8.5) |
| L38 | 16 KB page size ready | aapt2 16 KB-aligned (v1.8.4), bundletool 16 KB (v1.8.5), 16 KB `.so` warning |
| L40–L41 | Export to Android Studio, Gradle 9.8 / AGP 9.5 | v1.8.5, stack raised in v1.9.0 |
| L42 | Signed AAB | v1.8.5 `BundleSigner` |
| L44 | JSON Power Pack, 19 blocks | v2.1.5 |
| L46 | GitHub blocks | v2.0.2 (GitHub component, type 2026) |
| L48 | Libraries from Maven Central, Google Maven, JitPack | v1.8.8–v1.8.13 Library Resolver |
| L50 | ESC/POS thermal printer library can be added | v1.8.9 record: DantSu ESCPOS-ThermalPrinter-Android 3.4.0 from JitPack, fixture 922 builds with it (the library is added; it is not a built-in block) |
| L51–L53 | Custom components, permission blocks, web blocks with ad blocker | upstream components, v1.9.4–v1.9.7 |
| L57–L58 | Shows where the error is, fixes many | v1.7–v1.8.2 (auto-fix rules: unreachable code, imports, libraries, PNGs, images) |
| L60–L61 | 100 % free | no payment anywhere in the app |
| L63 | First project without an account | v2.1.7 sign-in gates (one own project free) |
| L64–L65 | Free GitHub sign-in, renewed by the app | v2.0.0, v2.1.8 `TokenRefresher` |
| L66 | Every saved project backed up to a private repository | v2.0.3 backup after save (switch on by default), v2.0.4 private repository per project |
| L68 | Restore on a new phone | v2.0.4 Restore projects (GitHub tab) |
| L70 | .swb import / export | upstream + v2.0.x restore |
| L71–L73 | Share, publish in the in-app Play Store tab, follow creators | v2.0.3 share, v2.1.0–v2.1.5 Play Store tab, Follow |
| L77 | is.gd/SketchwareAI | 30 Nov short link → GitHub `releases/latest/download/Sketchware_AI_latest.apk` |

## 8. Evolution map (also the list for your per-feature videos)

| Era | What it added | Feature video idea |
|---|---|---|
| v1.0–v1.6 | 64-bit aapt2, rebrand, project defaults, Obsidian glass UI, library downloader | Tour of the app |
| v1.7 | Build auto-fix, missing-library resolver | Errors fixed by themselves |
| v1.8.0–v1.8.2 | Source map, Open block from an error, Build map, Build Doctor, PNG repair, signed export | Build Doctor |
| v1.8.4–v1.8.6 | Material 3, M3 widgets, colours from one colour, DayNight, 16 KB-aligned aapt2, desugaring, AAB signing, Export to Android Studio | Material 3 apps |
| v1.8.7 | New Project screen with templates and colour presets | Templates |
| v1.8.8–v1.8.13 | Java editor → blocks, Library Resolver (Maven Central, Google Maven, JitPack), Code tab, automatic imports | Java to blocks; Library Resolver (ESC/POS printer) |
| v1.9.0 | Android 17 (API 37), variables from Java, `</>` code sheet, build cache, Wear OS / TV targets, Material Symbols, Gradle 9.8 / AGP 9.5 export | Wear OS and TV apps |
| v1.9.4–v1.9.7 | Permission blocks, web blocks (downloads, ad and pop-up blocker), block guide | Browser app with ad blocker |
| v1.9.8–v2.0.5 | GitHub sign-in in the app, one private repository per project, versions, restore, share links, GitHub component | GitHub backup and restore |
| v2.1.0–v2.1.4 | Honey-Drop Home, Settings, in-app Play Store tab, Community, update card, follow creators | Publish your app |
| v2.1.5–v2.1.6 | JSON Power Pack (19 blocks), GitHub + JSON Live Demo, follow notifications | JSON API app |
| v2.1.7–v2.1.8 | Private release key, sign-in gates, tutorials, stays signed in, App Users counter, short link | Free sign-in and backups |

## 9. How the video is assembled (after your files arrive)

1. Scene files → loudness-matched voice track (−16 LUFS voice, peaks −1 dBTP); scene boundaries from the files
   (or from the 1-second gaps); each shot's start is moved to the first syllable of its line.
2. Scenes are built as HTML/CSS (Anek Telugu and Montserrat bundled, no web fonts at render time) and rendered frame by
   frame in Chromium at 1920 × 1080, 30 fps; your recordings are trimmed, speed-ramped where they wait, and placed in
   the phone mock-up; the renders are cropped to the phone.
3. Original score and sound effects are synthesized here, ducked under the voice; ffmpeg encodes the MP4.
4. Before the full render you get **4 still frames** (hook, evolution node, power grid, link card) to approve the look;
   then the full MP4, the thumbnail concepts as PNG, and the Telugu `.srt`.

## 10. Checkpoint 1 Dec 2026: assets saved, audio cut, preview frames (no MP4 yet)

Everything the owner sent is in `assets/channel-brand/` (manifest: its `README.md`). The test mix is
`assets/channel-brand/audio/test-mix/teaser_v218_test_mix.mp3`; the build is `tools/teaser/build_audio.py`
(`python3 tools/teaser/build_audio.py assets/channel-brand <out>`); the frame sources are in `tools/teaser/frames/`.

**Audio cuts (checked by Whisper small word times, not only by pauses)**

| Cut | Source | Times (s) |
|---|---|---|
| Hook A "ఈ యాప్ గురించి ఎంతమందికి తెలుసో కింద కామెంట్ చేయండి" | own_voice_hooks.wav | 0.40 – ≈3.0 (energy minimum) |
| Hook B "ఈ యాప్ యూస్ ఫుల్లో కాదో కూడా కామెంట్ చేయండి" | own_voice_hooks.wav | ≈3.0 – 5.78 |
| Hook C "…కామెంట్ లో లింక్ అని టైప్ చేయండి, డైరెక్ట్ నేనే డీఎం చేస్తా" | own_voice_hooks.wav | 6.02 – 12.95 |
| Hook D "అలాగే లైక్ అండ్ షేర్ సబ్స్క్రైబ్ అస్సలు మర్చిపోవద్దు" | own_voice_hooks.wav | 13.05 – 16.00 |
| S6: L76 "డిస్క్రిప్షన్ లో ఉన్న లింక్ నొక్కండి" removed, Hook C in its place before "ఐ ఎస్ డాట్ జీ డీ…" | teaser_v218_s6.wav | 5.30 – 7.52 removed (L76 = 5.02 – 7.36) |
| Outro "మీ ఆదర ప్రేమాభిమానాలతో… ఏ ఐ టెక్ యాప్స్" | teaser_v218_jaihind.wav | 0 – 3.20 |
| Sting "జై హింద్! జై భారత్!" | teaser_v218_jaihind.wav | 3.18 – 4.95 (1.77 s; strike 2 at +0.82 s) |

Own-voice hooks get high-pass 80 Hz, light noise reduction and 3:1 compression so they sit with the TTS voice.

**Test-mix timeline (4:26.9; the cue sheet times of section 4 shift by these starts)**

| Part | Start – end | Visual plan |
|---|---|---|
| S1 hook | 0:00.0 – 0:10.2 | frame 1 look (laptop / PC ✕, gold hero, phone) |
| `intro_video.mp4` (its own audio) | 0:10.7 – 0:17.9 | the owner's 7 s intro, unchanged |
| Hook C (early retention) | 0:17.9 – 0:24.8 | comment card "LINK" → DM bubble, examples-style pop-ins |
| S2 promise | 0:25.4 – 0:39.4 | V08–V11 |
| Hook A | 0:39.9 – 0:42.5 | comment bubble card (frame 2 card) |
| S3 evolution | 0:43.2 – 1:49.1 | timeline nodes; "విప్లవం!" impact at its word time |
| Hook D + `like_and_comment_subscribe_video2.mp4` | 1:49.5 – 1:52.3 (clip from 1:48.3) | keyed subscribe overlay + Telugu like/share card (frame 2) |
| S4 power | 1:53.1 – 3:04.8 | mascot card (frame 3), spec chips, ESC/POS printer, Build Doctor |
| Hook B | 3:05.3 – 3:08.0 | comment bubble "useful?" |
| S5 free | 3:08.7 – 3:55.1 | 100% FREE stamp, sign-in, backups, restore, Play Store tab |
| S6 CTA (with Hook C inside) | 3:55.7 – 4:20.8 | frame 4 (comment LINK → DM, is.gd/SketchwareAI, QR) |
| Outro line | 4:21.2 – 4:24.4 | end screen: logo, @aitechapp, YouTube end-screen slots |
| Sting | 4:24.7 – 4:26.5 | gold జై హింద్ / జై భారత్, tricolor, chakra, hard cut |

`like_and_comment_subscribe_video1.mp4` (key `#00FE00`) is used once, small, at the end screen.

**Levels:** voice −16 LUFS, brand clips −20, original score −24 LUFS (the owner's "very low"), SFX peaks −4 dBFS; test
mix measured −15.2 LUFS integrated, peaks −4.1 dBFS (the final render uses two-pass loudnorm to −14 / −1 dBTP).

**Score and SFX (all synthesized here, no samples, no copyright):** S1–S2 A-minor drone + sub thuds, riser into the
intro, impact on "స్కెచ్‌వేర్ ఏ ఐ!"; S3 D-minor "old days" pad, then Am–F–C–G at 92 bpm with a soft pulse, riser at
the colour return, impact on "విప్లవం!"; S4 same progression with kick + hats, chip clicks, printer buzz on ESC/POS,
"fixed" ding; S5 C–G–Am–F with bright plucks, stamp on "హండ్రెడ్ పర్సెంట్ ఫ్రీ", pops; S6 riser + click on the
link card; music stops 0.25 s before the sting; sting: whoosh, two impacts, cymbal, "tak" on the cut. Every cue time is
in `timeline.json`.

**Examples adapted:** the four reference clips (vertical, 8 s) build a scene by popping objects in one by one around a
central phone or subject (stagger ≈ 0.15 s, slight overshoot), with a bold caption on top, comment bubbles and a curved
arrow at the end. The teaser uses the same staged build in 16:9 with our tokens: central phone with a real render,
glass chips / comment bubbles popping in with 0.1 s stagger and 3 % overshoot, dashed orange arrows, gold Telugu hero.

**Preview frames** (`assets/channel-brand/preview/`, 1920×1080): `frame1_hook.png`, `frame2_evolution_subscribe.png`,
`frame3_power_mascot.png`, `frame4_comment_link_cta.png`. The account name and e-mail in the Settings render are
blurred.

**Open points for the owner**
1. Length is **4:27**, not 3:50: the four own-voice hooks (+15 s) and the 7 s intro were added. To get under 4:00,
   drop Hook A or B, or speed the TTS scenes up by 5–8 % (no pitch change).
2. **YouTube has no direct messages** (removed in 2019), so "డైరెక్ట్ నేనే డీఎం చేస్తా" can only be kept by replying to
   each "LINK" comment (YouTube may hold link replies for review) or by sending people to the WhatsApp channel. The
   card says what the voice says; keep it or re-record the line (for example "కామెంట్‌కి రిప్లైలో లింక్ ఇస్తా").
3. Comment-for-link prompts are fine as a call to action; the link is also in the description and on screen, so
   nobody has to comment to get it.

## 11. On-screen text rule (owner, 1-2 Dec 2026): exact Telugu phonetics in English letters

The 1 Dec "English meaning" rule is replaced. Every spoken line appears on screen as its exact Telugu phonetic
transliteration in English letters, word by word on the voice's word times (`assets/channel-brand/audio/cuts/
word_times_source.json`); never Telugu script, never an English translation. Product labels stay (API 37, D8 8.13,
is.gd/SketchwareAI). Style, backdrop, B-roll and SFX rules: `design-skill/references/editorial-type-texture.md` §1 and §7.

| Part | On-screen (exact) |
|---|---|
| S1 L01–L04 | `Laptop ledu` · `PC ledu` · `Chethilo unnadi... okka phone mathrame` · `Kani gurthupettuko...` · `kala peddadhaithe,` · `aayudham chinnadhaina chaalu!` |
| Hook A | `Ee app gurinchi enthamandhiki theluso kinda comment cheyandi.` |
| Hook B | `Ee app useful-o kaadho kooda comment cheyandi.` |
| Hook C | `Ee app ni direct ga download chesukovadaniki,` · `comment lo LINK ani type cheyandi,` · `direct nene DM chestha.` |
| Hook D | `Alaage like and share, subscribe assalu marchipovaddhu.` |
| Outro | `Mee aadhara premaabhimaanaalatho... AI Tech Apps` |
| Sting | `Jai Hind! · Jai Bharat!` |
| S2–S6 | phonetic, to be written from Block A line by line before the full render (no English translation cards) |

**Hook sample v4** (`assets/channel-brand/preview/sample_hook_10s.mp4`, replaces v1-v3; 10.5 s, 1920×1080, 30 fps,
−14.6 LUFS): signature style per the owner's references (cream backdrop, light beam, peach rings, grid, origami flock
with an orange leader, VISIBILITY-style phone shadow that becomes a rocket); the six S1 strings exactly, letters sliding
out of masks / script wiping in on their spoken words; a photoreal hand (generated) drawing rough red marker strikes
across a white 3D laptop and desktop PC on each "ledu"; real ElevenLabs sound effects (marker, whooshes, title slam)
+ Example 1 landing; only the music ducked. Rules: `design-skill/references/editorial-type-texture.md` §7; sources:
`tools/teaser/clip4/`. ElevenLabs spend for this sample: 794 credits (free plan: the origami bird images and six more
sound effects were refused by the plan's daily / per-minute limits; the flock is vector instead).
