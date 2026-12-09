# Part 2 (July-December 2027): final Telugu voiceover script, third revision 9 Dec 2026 (owner's hook upgrade)

Replaces the second revision of 8 Dec 2026 (his eight decisions stay in). **No password is in this file** (Rule B): the voice never says a character,
a length or a character class; the halves come from `pw-tool.py gen` and render-time props. Nothing is rendered or uploaded. `O4ixLYN2Bsk` and `main` are untouched.

What changed in the third revision (owner's 9 Dec 2026 directive "rebuild hooks using top Indian calendar video benchmarks"; research and templates in `hook-library.md`):
* **`p2-hook` is replaced.** The old pain hook ("don't know how to print without redesigning?") is gone. The new one is his two lines: **A** "మీ పేరు మీద, మీ బ్రాండింగ్ లోగోతో 2027 కస్టమ్ క్యాలెండర్ క్రియేట్ చేసుకోవాలనుకుంటున్నారా? అయితే ఈ వీడియో మీకోసమే!" and **B** the "do you know how" question about editing a premium PLP file in PixelLab and printing it. Two truthful edits to B, for him to accept or reverse: **"100% ఫ్రీ" now sits on the file** (his wording "100% ఉచితంగా ప్రింట్" would promise free printing, which costs paper and ink), and it says **PLP only** (the Part 2 ZIP holds 6 PLP + 6 4K PNG, no PSD). The first sound is the finished December sheet on screen, and the shop-name strip swaps to a sample name inside the first 8 s.
* **Three short retention hooks** in the beats where the voice is most likely to dip: `p2-time` (M1), `p2-layers` (M2), `p2-fourk` (M3); each is paid inside the same beat (`hook-library.md` section 3).
* **`p2-welcome` plays his real face clip** (`assets/brand/face-intro-welcome.mp4`, 3.48 s, his own voice and picture) at 0:16; the synthetic "welcome back to AiTechApp" sentence is dropped, the other two lines stay.
* **On-screen pulse rings** (dual-ring, spec in `hook-library.md` section 5, not built) on three callouts: `100% FREE FILES`, `మొబైల్‌లోనే ఎడిట్ & ప్రింట్`, `మీ బ్రాండింగ్ లోగోతో`. The first says "files" because the free part is the files.
* The closing (`p2-more`, `p2-cta`, `p2-outro`), the credit wording, the passwords' cards and every date line are unchanged.
* The paste-ready phonetic script for Google AI Studio `Charon` is `part2-tts-charon.md`; it is made from this file's Telugu lines.

What changed in the second revision of 8 Dec 2026 (his points A-G):
* **Sheets**: August now shows Krishnashtami as three rows, **24 (AP) · 25 · 26 (TS)**, in date order with no overlap; December adds **26 Dec (TS)**; optional
  holidays are not added (`plp-part2-festivals.py`, rendered and checked at 100 %). **Only these three corrected rows carry an English tag** ("(AP)" / "(TS)", a separate bold-Latin layer after the name: the Telugu font has no Latin letters); no other row was given a tag by this work, and the owner's own row marks are untouched. The ZIP is built with these sheets.
* **p2-time, p2-layers, p2-commercial** say the sheets are "100 % print-ready" and carry the bonus: every layer can be changed for shops and businesses, **temples (దేవాలయాలు)** and
  **Christian congregations (క్రైస్తవ సిద్ధాంతం ప్రకారం: feast days, Bible verse, logo)**. A coded three-strip callout (shop / temple / church) is planned in `p2-time` and repeated short in `p2-commercial`.
* **p2-app**: the ZArchiver line and the "Only open / Open and add" line are gone (the first line sends viewers to the Part 1 card); the logo step now says what to tap.
* **No viewer-facing "check before you print" nudge is left** (p2-time's was removed; so was "zoom and look once" in p2-app). What stays is plain fact: the times are Visakhapatnam local time.
* `p2-download` has the exact size of the built ZIP: **63,734,972 bytes = 63.7 MB (60.8 MiB)**; no `[FILL]` is left.
* `p2-fonts` is one line now: the first line ("the fonts are inside the file") was an unverified claim and is dropped; `p2-fest` lost its filler intro line.
* Kept as he asked: the welcome line at 0:16 after the shop-name proof, all three closing asks, `p2-slots`, `p2-more`, the credit wording in `p2-commercial` (and `--credit-file`),
  the brand "ఏఐటెక్ యాప్ / AiTechApp" everywhere.

**What this script does NOT claim** (so no line says it): that any date was checked against Gantala, Pidaparthi, Mulugu or TTD (the Plavanga-year editions are not published yet; TTD's current one ends 6 Apr 2027),
that the festival rows are the official AP / Telangana list, or that the sheets contain Christian feasts (they are Telugu panchangam sheets; a church adds its own in the editable festival list). Details: `part2-festival-dates-check.md`.

Register: his own (`.claude/youtube/voice.md`): colloquial Telugu, English tool words as he says them, -ది endings, one action per sentence, point at the screen before explaining.
On-screen text = the phonetic line under each Telugu line (design-skill 0b). **The Telugu is my draft for him to read aloud and correct; no Telugu reader has checked it.**

**No verify-first mark is left in any line**: the owner asked for both to be removed on 8 Dec 2026 (the logo-layer tap steps in PixelLab, and the direct-download wording). What the session itself did and did not test: the commit-pinned raw link was measured (HTTP 302 to 200, `application/zip`, exact size and sha256, `direct-link-check.sh`); the PixelLab tap steps cannot be run from a session (phone only); the Release links do not exist yet. Before recording, run `direct-link-check.sh` on the final Release URL and tap through the logo steps once on the phone; if either behaves differently, the line is changed, not recorded.
Windows are a plan; the runtime comes from the measured voice track (Rule H).

### p2-hook (0:00-0:16): the owner's two hook lines (hook-library O6 + O1 + O2)
[ON SCREEN: the finished December sheet fills the frame from the first frame (no title card, no sound before the voice, the sheet is the proof). 0:02 the shop-name strip text swaps from "YOUR COMPANY / SHOP NAME HERE" to a marked sample name and the logo layer turns on with a sample logo. Callouts, each with the dual-ring pulse on its stressed word: `మీ బ్రాండింగ్ లోగోతో` on "బ్రాండింగ్" (about 0:04), `మొబైల్‌లోనే ఎడిట్ & ప్రింట్` on "మొబైల్‌లోనే" (about 0:09), `100% FREE FILES` on "100%" (about 0:10). Times are the plan: the measured voice track decides]
- తె: మీ పేరు మీద, మీ బ్రాండింగ్ లోగోతో 2027 కస్టమ్ క్యాలెండర్ క్రియేట్ చేసుకోవాలనుకుంటున్నారా? అయితే ఈ వీడియో మీకోసమే!
  `Mee peru meeda, mee branding logotho 2027 custom calendar create chesukovalanukuntunnara? Ayithe ee video meekosame!`
- తె: మొబైల్‌లోనే 100% ఫ్రీ ప్రీమియం PLP ఫైల్ ని పిక్సెల్ ల్యాబ్ లో ఎడిట్ చేసి ప్రింట్ తీసుకోవడం ఎలాగో తెలుసా?
  `Mobilelone 100% free premium PLP file ni pixel lab lo edit chesi print teesukovadam elago telusa?`

### p2-welcome (0:16-0:38)
[FACE CLIP first: `assets/brand/face-intro-welcome.mp4` (3.48 s, 0:16.0-0:19.5), his own picture and voice, "Hi everyone, welcome back to the AiTechApp", no synthetic voice and no cut inside it, the soft vignette only; the voice below starts at 0:19.5. ON SCREEN after it: six sheets fly into a 3 x 2 grid, badge "Part 2 · Jul-Dec"; a card to Part 1 appears at about 0:30 (YouTube card, set in Studio)]
- తె: ఇది 2027 తెలుగు క్యాలెండర్ రెండో భాగం, జులై నుంచి డిసెంబర్ వరకు ఆరు నెలలు.
  `Idi 2027 Telugu calendar rendo bhagam, July nunchi December varaku aaru nelalu.`
- తె: జనవరి నుంచి జూన్ వరకు మొదటి భాగంలో చూపించాం, ఆ వీడియో ఇక్కడ కార్డ్ లో ఉంటది.
  `January nunchi June varaku modati bhagamlo chupincham, aa video ikkada card lo untadi.`
- తె: డౌన్లోడ్ లింక్ ఈ వీడియో డిస్క్రిప్షన్ లో ఉంటది. దానికి లైక్స్ తో సంబంధం లేదు, ఇప్పుడే డౌన్లోడ్ చేసుకోవచ్చు.
  `Download link ee video description lo untadi. Daaniki likes tho sambandham ledu, ippude download chesukovachu.`

### p2-fest (0:38-1:16 (plan))
[ON SCREEN: per month the banner art, then a zoom on that month's festival panel; a cursor tick on each named row. In August the three Krishnashtami rows (AP · common · TS) are ticked one after the other. The voice names festivals only, never a date: the dates are the sheets' own text]
- తె: జులైలో తొలి ఏకాదశి, గురు పౌర్ణమి. ఆగస్టులో బోనాలు, వరలక్ష్మీ వ్రతం, రాఖీ పౌర్ణమి, శ్రీకృష్ణాష్టమి.
  `July lo tholi ekadashi, guru pournami. August lo bonalu, varalakshmi vratam, rakhi pournami, srikrishnashtami.`
- తె: సెప్టెంబర్ లో వినాయక చవితి. అక్టోబర్ లో బతుకమ్మ, దసరా, దీపావళి. నవంబర్ లో కార్తీక పౌర్ణమి, తులసి వివాహం. డిసెంబర్ లో దత్త జయంతి, క్రిస్మస్.
  `September lo vinayaka chavithi. October lo bathukamma, dasara, deepavali. November lo karthika pournami, tulasi vivaham. December lo datta jayanthi, christmas.`
- తె: కృష్ణాష్టమికి AP, TS రోజులు రెండూ చూపించాం.
  `Krishnashtamiki AP, TS rojulu rendu chupincham.`

### p2-time (1:16-1:36 (plan))
[ON SCREEN: one sheet fills the frame and a coded "100% PRINT READY" badge lands on it (ink #111114 on #FFC247). The footer legend "విశాఖపట్నం • స్థానిక సమయం" zooms for 2 s. Then the BONUS CALLOUT: three example strips replace the shop strip of the same sheet, one after the other, each with a coded icon and an invented name (no real shop, temple or church): 1 SHOP "శ్రీ లక్ష్మి జనరల్ స్టోర్ · ఫోన్ నంబర్" + shop-bag icon; 2 TEMPLE "శ్రీ వేంకటేశ్వర స్వామి ఆలయం · పూజా సమయాలు" + gopuram icon; 3 CHURCH "మీ సంఘం పేరు · యోహాను 3:16" + plain cross, dove outline and open-book outline (all drawn in code; the Bible line is a reference label, no Telugu verse text is quoted, no copied logo). Caption: "Layer by layer: shops · temples · churches". The retention hook M1 (first line) is paid by these three strips inside the same beat]
- తె: ఈ ఒక్క షీట్ షాప్ కి, గుడికి, చర్చికి ముగ్గురికీ ఎలా సరిపోతుందో చూడండి.
  `Ee okka sheet shop ki, gudiki, churchki mugguriki ela saripotundo chudandi.`
- తె: ఈ షీట్లు 100% ప్రింట్ కి రెడీ. తిథి, నక్షత్రం సమయాలు విశాఖపట్నం లోకల్ టైమ్ ప్రకారం ఇచ్చాం.
  `Ee sheetlu 100% print ki ready. Tithi, nakshatram samayalu Visakhapatnam local time prakaram ichcham.`
- తె: ఇంకో బోనస్ ఏంటంటే, ప్రతి లేయర్ మీరే మార్చుకోవచ్చు, షాపులు, బిజినెస్‌లు, దేవాలయాలు, క్రైస్తవ సంఘాలు ఎవరైనా వాడుకోవచ్చు.
  `Inko bonus entante, prati layer meere marchukovachu, shapulu, businesslu, devalayalu, kraisthava sanghalu evaraina vadukovachu.`

### p2-pw2a (1:36-1:51 (plan))
[ON SCREEN: Card 2A (PwP2, half from the render-time props), held at least 8 s, large glyphs, nothing else moving; no sound effect starts under the voice; the card shows the file name 2027-Telugu-Calendar-Part2-Jul-Dec.zip]
- తె: ఇప్పుడు స్క్రీన్ మీద కనిపిస్తున్నది ఈ ZIP ఫైల్ మొదటి పాస్‌వర్డ్ భాగం. పాజ్ చేసి నోట్ చేసుకోండి, స్క్రీన్ మీద ఎలా ఉందో అలాగే రాసుకోండి.
  `Ippudu screen meeda kanipistunnadi ee ZIP file modati password bhagam. Pause chesi note chesukondi, screen meeda ela undo alage rasukondi.`

### p2-layers (1:51-2:11 (plan): the 10-20 second layer guide)
[ON SCREEN: July sheet; PixelLab's layer list scrolls fast with a counter "about 300 layers"; four chips light up on the shop strip and footer: 1 shop name · 2 phone number · 3 footer line · 4 logo layer (hidden, "turn on"). The three callout strips from p2-time flash back with their own words: TEMPLE = name + puja timings, CHURCH = Bible verse + your feast days in the festival list. The gold frames and the grid frames show a small lock icon; the grid's date texts get a "don't touch" tag. The retention hook M2 (first line) is paid by the next line]
- తె: లేయర్స్ చూసి భయపడకండి!
  `Layers chusi bhayapadakandi!`
- తె: ఒక్కో షీట్ లో దాదాపు 300 లేయర్స్, కానీ నాలుగే కావాలి: పేరు, ఫోన్ నంబర్, ఫుటర్ లైన్, లోగో.
  `Okko sheet lo dadapu 300 layers, kani naalge kavali: peru, phone number, footer line, logo.`
- తె: గుడి అయితే ఆలయం పేరు, పూజా సమయాలు. చర్చి అయితే బైబిల్ వచనం, మీ పండుగ రోజులు.
  `Gudi ayite alayam peru, puja samayalu. Church ayite bible vachanam, mee pandugu rojulu.`
- తె: ఫ్రేమ్స్ లాక్ ఉన్నాయి, గ్రిడ్ లో తేదీల టెక్స్ట్ ముట్టుకోకండి.
  `Frames lock unnayi, grid lo tedheela text muttukokandi.`

### p2-fonts (2:11-2:19 (plan))
[ON SCREEN: one text layer with its font name]
- తె: మీకు నచ్చిన ఫాంట్ వేయాలంటే ఫాంట్స్ ఇన్స్టాల్ వీడియోలు వేరే ఉన్నాయి, డిస్క్రిప్షన్ లో లింక్స్ ఉంటాయి.
  `Meeku nachchina font veyalante fonts install videos vere unnayi, description lo links untayi.`

### p2-fourk (2:19-2:37 (plan))
[ON SCREEN: a PLP and its 4K PNG side by side, the line "2880 x 3840". The retention hook M3 (first line) is paid by the next line; the callout `మొబైల్‌లోనే ఎడిట్ & ప్రింట్` returns once with the dual-ring pulse]
- తె: ఎడిట్ చేసే టైమ్ కూడా లేదా? అయితే ఇది చూడండి.
  `Edit chese time kooda leda? Ayithe idi chudandi.`
- తె: ZIP లో ప్రతి నెలకు PLP ఫైల్ తో పాటు ప్రింట్ కి రెడీగా ఉన్న 4K PNG కూడా ఉంటది. ఎడిట్ చేయకుండానే నేరుగా ప్రింట్ తీసుకోవచ్చు.
  `ZIP lo prati nelaku PLP file tho patu print ki ready ga unna 4K PNG kooda untadi. Edit cheyakundane neruga print teesukovachu.`

### p2-pw2b (2:37-2:52 (plan))
[ON SCREEN: Card 2B, the first half stays grey on the card, held at least 8 s]
- తె: ఇప్పుడు కనిపిస్తున్నది రెండో పాస్‌వర్డ్ భాగం. దీన్ని కూడా నోట్ చేసుకోండి.
  `Ippudu kanipistunnadi rendo password bhagam. Deenni kooda note chesukondi.`

### p2-slots (2:52-3:10 (plan))
[ON SCREEN: the ZIP with 12 files: 6 .plp + 6 _4K.png; "2A + 2B"; then two ZIP icons "Jan-Jun" and "Jul-Dec" with two separate keys]
- తె: రెండు భాగాలనీ మధ్యలో ఖాళీ లేకుండా ఒకదాని తర్వాత ఒకటి కలిపి టైప్ చేస్తే ఈ ZIP తెరుచుకుంటది.
  `Rendu bhagalani madhyalo khali lekunda okadani tarvata okati kalipi type cheste ee ZIP teruchukuntadi.`
- తె: జనవరి నుంచి జూన్ ZIP వేరు, జులై నుంచి డిసెంబర్ ZIP వేరు, వాటి పాస్‌వర్డ్స్ కూడా వేరు వేరు.
  `January nunchi June ZIP veru, July nunchi December ZIP veru, vaati passwords kooda veru veru.`

### p2-download (3:10-3:31 (plan))
[ON SCREEN: the description link (the GitHub Release or branded link only: never tinyurl.com, never is.gd, no aitechapp.in line); the line "2027-Telugu-Calendar-Part2-Jul-Dec.zip · 63,734,972 bytes · 63.7 MB (60.8 MiB)"]
- తె: ZIP డౌన్లోడ్ లింక్ వీడియో డిస్క్రిప్షన్ లో ఉంటది. ఆ లింక్ నొక్కితే ZIP నేరుగా డౌన్లోడ్ అవుతుంది.
  `ZIP download link video description lo untadi. Aa link nokkite ZIP neruga download avutundi.`
- తె: ZIP సైజ్ 63.7 MB, కొన్ని ఫోన్స్ లో 60.8 MB అని చూపిస్తాయి. అంతకంటే తక్కువ ఉంటే మళ్ళీ డౌన్లోడ్ చేయండి.
  `ZIP size 63.7 MB, konni phones lo 60.8 MB ani chupistayi. Antakante takkuva unte malli download cheyandi.`

### p2-app (3:31-4:16 (plan))
[ON SCREEN: a card to Part 1 at 4:10 (ZIP opening, ZArchiver, the password, Open in PixelLab all live there); then Part 1's coded scenes h5-h6c with the Part 2 file names: Layers list, the shop-name layer, the phone-number line; the logo layer's thumbnail in the Layers list is circled, tapped, shown, its image replaced by a coded sample logo, resized; last, Save image, quality PNG, Ultra]
- తె: ZIP ఓపెన్ చేసే స్టెప్స్, ZArchiver, పాస్‌వర్డ్, PixelLab లో PLP ఓపెన్ అన్నీ మొదటి భాగంలో చూపించాం, ఇదిగో ఆ వీడియో కార్డ్.
  `ZIP open chese steps, ZArchiver, password, PixelLab lo PLP open anni modati bhagamlo chupincham, idigo aa video card.`
- తె: ఓపెన్ చేశాక లేయర్స్ లిస్ట్ లో యువర్ కంపెనీ షాప్ నేమ్ లేయర్ సెలెక్ట్ చేసి, మీ పేరు టైప్ చేయండి, ఫోన్ నంబర్ కింద లైన్ లో.
  `Open chesaka layers list lo Your Company Shop Name layer select chesi, mee peru type cheyandi, phone number kinda line lo.`
- తె: లేయర్స్ లిస్ట్ లో లోగో లేయర్ థంబ్‌నెయిల్ మీద ట్యాప్ చేసి అన్‌హైడ్ చేయండి, ఇమేజ్ మార్చి మీ షాప్, గుడి లేదా చర్చి లోగో వేసి, సైజ్ సరిచేసుకోండి.
  `Layers list lo logo layer thumbnail meeda tap chesi unhide cheyandi, image marchi mee shop, gudi leda church logo vesi, size sarichesukondi.`
- తె: సేవ్ ఇమేజ్ క్వాలిటీలో PNG, ఆల్ట్రా పెట్టి సేవ్ చేసుకోండి. అంతే, ప్రింట్ కి రెడీ.
  `Save image quality lo PNG, ultra petti save chesukondi. Anthe, print ki ready.`

### p2-commercial (4:16-5:04 (plan))
[ON SCREEN: a printed sheet on a shop wall (coded, no stock photo); the three callout strips from p2-time return for 4 s (shop, temple, church); the footer line with the @aitechapp credit; last, a "creators: credit @aitechapp + link the video" card and a "no re-upload / no reselling the files" card]
- తె: ఈ షీట్లు 100% ప్రింట్ కి రెడీ కాబట్టి, లోకల్ షాపులు, బిజినెస్‌లు, దేవాలయాలు, చర్చిలు, వ్యక్తులు ఎవరైనా మీ పేరు, లోగోతో ప్రింట్ చేసి, పబ్లిష్ చేసి, అమ్ముకోవచ్చు.
  `Ee sheetlu 100% print ki ready kabatti, local shapulu, businesslu, devalayalu, churchlu, vyaktulu evaraina mee peru, logo tho print chesi, publish chesi, ammukovachu.`
- తె: బోనస్: పూజా సమయాలు, క్రైస్తవ సిద్ధాంతం ప్రకారం పండుగ రోజులు, బైబిల్ వచనం, లోగో, ఏ లేయర్ అయినా మీరే మార్చుకోవచ్చు.
  `Bonus: puja samayalu, kraisthava siddhantam prakaram pandugu rojulu, bible vachanam, logo, e layer ayina meere marchukovachu.`
- తె: ఫుటర్ లో ఉన్న @aitechapp క్రెడిట్ ని అలాగే ఉంచితే మాకు చాలా సంతోషం.
  `Footer lo unna @aitechapp credit ni alage unchite maaku chala santosham.`
- తె: క్రియేటర్స్, యూట్యూబర్స్ ఈ ఫైల్స్ ని చూపిస్తే, @aitechapp ఏఐటెక్ యాప్ కి క్రెడిట్ ఇచ్చి, మా వీడియో లింక్ కూడా ఇవ్వండి.
  `Creators, YouTubers ee files ni chupisthe, @aitechapp AiTechApp ki credit ichchi, maa video link kooda ivvandi.`
- తె: అప్పుడే చూసేవాళ్ళు నేరుగా మా వీడియో డిస్క్రిప్షన్ నుంచి డౌన్లోడ్ చేసుకుంటారు.
  `Appude chusevallu neruga maa video description nunchi download chesukuntaru.`
- తె: కానీ ఈ ZIP, PLP, PNG ఫైల్స్ ని అలాగే రీ-అప్లోడ్ చేయడం, అమ్మడం మాత్రం చేయకండి.
  `Kani ee ZIP, PLP, PNG files ni alage re-upload cheyadam, ammadam matram cheyakandi.`

### p2-more (5:04-5:16 (plan))
[ON SCREEN: a plain card "Next video: A4 calendar at home"; no segment of that tutorial is in this video]
- తె: మొదటి భాగంలో చెప్పినట్టు, ఇంట్లో A4 ప్రింటర్ తో క్యాలెండర్ ఎలా చేసుకోవాలో నెక్స్ట్ వీడియోలో చెప్తా.
  `Modati bhagamlo cheppinattu, intlo A4 printer tho calendar ela chesukovalo next videolo chepta.`

### p2-cta (5:16-5:30 (plan))
- తె: ఈ వీడియోకి ఇంతే ఫ్రెండ్స్. లైక్ షేర్ సబ్స్క్రైబ్ అసలు మర్చిపోవద్దు.
  `Ee videoki inthe friends. Like share subscribe asalu marchipovaddu.`

### p2-outro (5:30-5:38 (plan))
His own recording, as in Part 1, then the sting as the last beat (design-skill rule 00).
- తె: మీ అందరి ప్రేమాభిమానాలతో మీ ఏఐటెక్ యాప్, జై హింద్, జై భారత్.
  `Mee andari premabhimanalatho mee AiTechApp, Jai Hind, Jai Bharat.`

## Runtime check (9 Dec 2026, computed by counting, not rendered)

Spoken Telugu words per beat (whitespace tokens of the Telugu lines; bracket tags removed): p2-hook 31, p2-welcome 40, p2-fest 38, p2-time 39, p2-pw2a 20, p2-layers 39, p2-fonts 13, p2-fourk 29, p2-pw2b 9, p2-slots 29, p2-download 31, p2-app 73, p2-commercial 88, p2-more 13, p2-cta 9, p2-outro 10.
**Core total 511 words** (second revision of 8 Dec: 500; +11 = the two hook lines instead of the old four-line hook (-5), the dropped synthetic welcome sentence (-6), and the three retention hooks (+22)).
His own measured pace (YouTube's approximate captions of three non-Part-1 videos, whole video incl. pauses and music): `ahw40OWwAUY` 112 wpm, `66st2ex0R9k` 109 wpm, `bJINWrq5MU0` 79 wpm (a screen demo with long live pauses); his articulation-only pace 118 wpm.

| Pace | voice alone (511 words, outro included) |
|---|---|
| 118 wpm (articulation only) | 4:20 |
| 112 wpm | 4:34 |
| 109 wpm | 4:41 |

**The hook window.** `p2-hook` is 31 words: about 15.8 s at 118 wpm and 16.6 s at 112 wpm, so it ends at or a little after the 0:16 mark where the face clip starts. If the measured voice runs over, the first cut
is the last four words of line one ("అయితే ఈ వీడియో మీకోసమే!"): line two already says what the video is, which leaves 27 words (about 13.7 s at 118 wpm). That is his line, so the cut is his call.
The face clip replaces the synthetic "welcome back" sentence (6 words, about 3 s) with 3.48 s of his own voice: net effect on the timeline about +0.5 s.

**Honest runtime.** At his normal pace the voice alone is 4:34-4:41 (the outro is his own recording). The two password cards (held at least 8 s, silence before them), the hook push-in, the sheet grid, the layer lift,
the callout strips, the pulse rings, the card to Part 1 and the 2 s Jai Hind sting add roughly 45-60 s of picture time (an estimate), so the cut is about **5:19-5:41**, not 5:00. The real length is the measured voice track (Rule H).
Beat windows above add up to **5:38** (plan).

If he wants it nearer 5:00, these are the next cuts, in this order (none is made; his call), with what each saves at 112 wpm: the two `p2-fest` month lines (32 words), `p2-fourk` line two (about 21,
`p2-time` already says print-ready), the second `p2-welcome` line (13, once the card to Part 1 is on screen) and `p2-slots` line 2 (15, if the on-screen card says the ZIPs are separate). Together 81 words = about 43 s.
