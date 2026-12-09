# Part 2: paste-ready phonetic Telugu script for Google AI Studio `Charon` (9 Dec 2026)

Replaces the `edge-tts` draft voice (rejected by the owner on 9 Dec 2026; `p2-draft-voice.py` is no longer the voice). **No audio exists yet**: the session has no Gemini / AI Studio API key
(`$GEMINI_API_KEY` is not set), so this file is the exact text to paste into AI Studio. Made mechanically from the Telugu lines of `part2-script-final.md` (third revision): every Latin letter, digit and symbol is
respelled in Telugu script (the map is in `hook-library.md` section 6), the zero-width joiners are removed for the voice, and the outro is left out. **No password is in this file** (Rule B).

## How to use it in AI Studio

1. Open Google AI Studio, "Generate speech" (single speaker), model a Gemini TTS model, voice **Charon**. (Menu names move; if the page has no style box, put the style paragraph below as the first sentence of the text.)
2. Paste the **Style instructions** once; paste **one beat's text at a time** (one beat = one block below). Short chunks keep the pace even and make a bad take a one-beat re-do.
3. Download each result as `<beat-id>.wav` and keep the names. Listen for: "పి ఎల్ పి", "ఫోర్ కే పి ఎన్ జి", "పిక్సెల్ ల్యాబ్", "ఎట్ ది రేట్ ఏఐటెక్ యాప్", "హండ్రెడ్ పర్సెంట్" said clearly and in order; the pace near 110 words a minute.
4. Send the ten-second sample of `p2-hook` back first if you want to approve the voice before the rest is made.

## Style instructions (paste once, English is fine for this box)

> Read this in Telugu as a calm, friendly man in his late thirties explaining a phone tutorial to his viewers: natural spoken Telugu, warm and clear, not an announcer. About 110 words a minute (articulation about 118), with a short breath after each full stop and a slightly longer one after a question mark. Light emphasis only on the key word of each sentence, no theatrical drama, no singing. Say English tool names the way Telugu speakers do: letter by letter for PLP, PNG, ZIP, and the spelled-out words exactly as written. Keep the same voice, volume and speed in every chunk.

## What the voice must NOT say

- No clock time and no date (the sheets carry them; the festival lines name festivals only).
- No character, length or hint of the ZIP password (the two password cards say only that a part is on screen).
- Nothing from `p2-outro`: "మీ అందరి ప్రేమాభిమానాలతో మీ ఏఐటెక్ యాప్, జై హింద్, జై భారత్" stays his **own recording** (design-skill rule 00); the synthetic voice never reads it. (The owner's "05:00 outro glitch" was not found in any spoken line of the draft; the outro splice is the likely place, so the voice now leaves the outro alone. Not confirmed without hearing the draft.)
- The welcome sentence "welcome back to the AiTechApp" is **his face clip** (`assets/brand/face-intro-welcome.mp4`); the `p2-welcome` text below starts after it.

## The text, beat by beat (544 words)

### p2-hook (0:00-0:16)
```text
మీ పేరు మీద, మీ బ్రాండింగ్ లోగోతో రెండు వేల ఇరవై ఏడు కస్టమ్ క్యాలెండర్ క్రియేట్ చేసుకోవాలనుకుంటున్నారా? అయితే ఈ వీడియో మీకోసమే!
మొబైల్లోనే హండ్రెడ్ పర్సెంట్ ఫ్రీ ప్రీమియం పి ఎల్ పి ఫైల్ ని పిక్సెల్ ల్యాబ్ లో ఎడిట్ చేసి ప్రింట్ తీసుకోవడం ఎలాగో తెలుసా?
```

### p2-welcome (0:16-0:38)
```text
ఇది రెండు వేల ఇరవై ఏడు తెలుగు క్యాలెండర్ రెండో భాగం, జులై నుంచి డిసెంబర్ వరకు ఆరు నెలలు.
జనవరి నుంచి జూన్ వరకు మొదటి భాగంలో చూపించాం, ఆ వీడియో ఇక్కడ కార్డ్ లో ఉంటది.
డౌన్లోడ్ లింక్ ఈ వీడియో డిస్క్రిప్షన్ లో ఉంటది. దానికి లైక్స్ తో సంబంధం లేదు, ఇప్పుడే డౌన్లోడ్ చేసుకోవచ్చు.
```

### p2-fest (0:38-1:16 (plan))
```text
జులైలో తొలి ఏకాదశి, గురు పౌర్ణమి. ఆగస్టులో బోనాలు, వరలక్ష్మీ వ్రతం, రాఖీ పౌర్ణమి, శ్రీకృష్ణాష్టమి.
సెప్టెంబర్ లో వినాయక చవితి. అక్టోబర్ లో బతుకమ్మ, దసరా, దీపావళి. నవంబర్ లో కార్తీక పౌర్ణమి, తులసి వివాహం. డిసెంబర్ లో దత్త జయంతి, క్రిస్మస్.
కృష్ణాష్టమికి ఏ పి, టి ఎస్ రోజులు రెండూ చూపించాం.
```

### p2-time (1:16-1:36 (plan))
```text
ఈ ఒక్క షీట్ షాప్ కి, గుడికి, చర్చికి ముగ్గురికీ ఎలా సరిపోతుందో చూడండి.
ఈ షీట్లు హండ్రెడ్ పర్సెంట్ ప్రింట్ కి రెడీ. తిథి, నక్షత్రం సమయాలు విశాఖపట్నం లోకల్ టైమ్ ప్రకారం ఇచ్చాం.
ఇంకో బోనస్ ఏంటంటే, ప్రతి లేయర్ మీరే మార్చుకోవచ్చు, షాపులు, బిజినెస్లు, దేవాలయాలు, క్రైస్తవ సంఘాలు ఎవరైనా వాడుకోవచ్చు.
```

### p2-pw2a (1:36-1:51 (plan))
```text
ఇప్పుడు స్క్రీన్ మీద కనిపిస్తున్నది ఈ జిప్ ఫైల్ మొదటి పాస్వర్డ్ భాగం. పాజ్ చేసి నోట్ చేసుకోండి, స్క్రీన్ మీద ఎలా ఉందో అలాగే రాసుకోండి.
```

### p2-layers (1:51-2:11 (plan))
```text
లేయర్స్ చూసి భయపడకండి!
ఒక్కో షీట్ లో దాదాపు మూడు వందల లేయర్స్, కానీ నాలుగే కావాలి: పేరు, ఫోన్ నంబర్, ఫుటర్ లైన్, లోగో.
గుడి అయితే ఆలయం పేరు, పూజా సమయాలు. చర్చి అయితే బైబిల్ వచనం, మీ పండుగ రోజులు.
ఫ్రేమ్స్ లాక్ ఉన్నాయి, గ్రిడ్ లో తేదీల టెక్స్ట్ ముట్టుకోకండి.
```

### p2-fonts (2:11-2:19 (plan))
```text
మీకు నచ్చిన ఫాంట్ వేయాలంటే ఫాంట్స్ ఇన్స్టాల్ వీడియోలు వేరే ఉన్నాయి, డిస్క్రిప్షన్ లో లింక్స్ ఉంటాయి.
```

### p2-fourk (2:19-2:37 (plan))
```text
ఎడిట్ చేసే టైమ్ కూడా లేదా? అయితే ఇది చూడండి.
జిప్ లో ప్రతి నెలకు పి ఎల్ పి ఫైల్ తో పాటు ప్రింట్ కి రెడీగా ఉన్న ఫోర్ కే పి ఎన్ జి కూడా ఉంటది. ఎడిట్ చేయకుండానే నేరుగా ప్రింట్ తీసుకోవచ్చు.
```

### p2-pw2b (2:37-2:52 (plan))
```text
ఇప్పుడు కనిపిస్తున్నది రెండో పాస్వర్డ్ భాగం. దీన్ని కూడా నోట్ చేసుకోండి.
```

### p2-slots (2:52-3:10 (plan))
```text
రెండు భాగాలనీ మధ్యలో ఖాళీ లేకుండా ఒకదాని తర్వాత ఒకటి కలిపి టైప్ చేస్తే ఈ జిప్ తెరుచుకుంటది.
జనవరి నుంచి జూన్ జిప్ వేరు, జులై నుంచి డిసెంబర్ జిప్ వేరు, వాటి పాస్వర్డ్స్ కూడా వేరు వేరు.
```

### p2-download (3:10-3:31 (plan))
```text
జిప్ డౌన్లోడ్ లింక్ వీడియో డిస్క్రిప్షన్ లో ఉంటది. ఆ లింక్ నొక్కితే జిప్ నేరుగా డౌన్లోడ్ అవుతుంది.
జిప్ సైజ్ అరవై మూడు పాయింట్ ఏడు ఎమ్ బి, కొన్ని ఫోన్స్ లో అరవై పాయింట్ ఎనిమిది ఎమ్ బి అని చూపిస్తాయి. అంతకంటే తక్కువ ఉంటే మళ్ళీ డౌన్లోడ్ చేయండి.
```

### p2-app (3:31-4:16 (plan))
```text
జిప్ ఓపెన్ చేసే స్టెప్స్, జెడ్ ఆర్కైవర్, పాస్వర్డ్, పిక్సెల్ ల్యాబ్ లో పి ఎల్ పి ఓపెన్ అన్నీ మొదటి భాగంలో చూపించాం, ఇదిగో ఆ వీడియో కార్డ్.
ఓపెన్ చేశాక లేయర్స్ లిస్ట్ లో యువర్ కంపెనీ షాప్ నేమ్ లేయర్ సెలెక్ట్ చేసి, మీ పేరు టైప్ చేయండి, ఫోన్ నంబర్ కింద లైన్ లో.
లేయర్స్ లిస్ట్ లో లోగో లేయర్ థంబ్నెయిల్ మీద ట్యాప్ చేసి అన్హైడ్ చేయండి, ఇమేజ్ మార్చి మీ షాప్, గుడి లేదా చర్చి లోగో వేసి, సైజ్ సరిచేసుకోండి.
సేవ్ ఇమేజ్ క్వాలిటీలో పి ఎన్ జి, ఆల్ట్రా పెట్టి సేవ్ చేసుకోండి. అంతే, ప్రింట్ కి రెడీ.
```

### p2-commercial (4:16-5:04 (plan))
```text
ఈ షీట్లు హండ్రెడ్ పర్సెంట్ ప్రింట్ కి రెడీ కాబట్టి, లోకల్ షాపులు, బిజినెస్లు, దేవాలయాలు, చర్చిలు, వ్యక్తులు ఎవరైనా మీ పేరు, లోగోతో ప్రింట్ చేసి, పబ్లిష్ చేసి, అమ్ముకోవచ్చు.
బోనస్: పూజా సమయాలు, క్రైస్తవ సిద్ధాంతం ప్రకారం పండుగ రోజులు, బైబిల్ వచనం, లోగో, ఏ లేయర్ అయినా మీరే మార్చుకోవచ్చు.
ఫుటర్ లో ఉన్న ఎట్ ది రేట్ ఏఐటెక్ యాప్ క్రెడిట్ ని అలాగే ఉంచితే మాకు చాలా సంతోషం.
క్రియేటర్స్, యూట్యూబర్స్ ఈ ఫైల్స్ ని చూపిస్తే, ఎట్ ది రేట్ ఏఐటెక్ యాప్ కి క్రెడిట్ ఇచ్చి, మా వీడియో లింక్ కూడా ఇవ్వండి.
అప్పుడే చూసేవాళ్ళు నేరుగా మా వీడియో డిస్క్రిప్షన్ నుంచి డౌన్లోడ్ చేసుకుంటారు.
కానీ ఈ జిప్, పి ఎల్ పి, పి ఎన్ జి ఫైల్స్ ని అలాగే రీ-అప్లోడ్ చేయడం, అమ్మడం మాత్రం చేయకండి.
```

### p2-more (5:04-5:16 (plan))
```text
మొదటి భాగంలో చెప్పినట్టు, ఇంట్లో ఏ ఫోర్ ప్రింటర్ తో క్యాలెండర్ ఎలా చేసుకోవాలో నెక్స్ట్ వీడియోలో చెప్తా.
```

### p2-cta (5:16-5:30 (plan))
```text
ఈ వీడియోకి ఇంతే ఫ్రెండ్స్. లైక్ షేర్ సబ్స్క్రైబ్ అసలు మర్చిపోవద్దు.
```

## Gaps and holds (for the mixer; the planner `plp-audio.py --plan` and the gate `plp-audio-gate.py` take them)

- Trim each chunk's leading and trailing silence to 0.15 s, then place the chunks at the beat starts of `part2-script-final.md`; the measured voice track decides the real windows (Rule H).
- `p2-pw2a` and `p2-pw2b`: silence 0.4 s before, the card held at least 8 s after the line (marked as `rests` in the plan, exempt from the PAUSE rule); no sound effect under the voice (`--sfx-cap`).
- `p2-welcome` starts after the 3.48 s face clip; his clip is never processed (no pitch, EQ or denoise).
- A new adapter from per-beat wavs to the planner's single `gen` track is **not written yet** (it was written for the edge-tts file); a full render waits for the owner's approval.

## If you want me to make the audio myself

Say so and send an AI Studio API key through the secure credential form (host `generativelanguage.googleapis.com`; never in the chat). Whether this session's network allows that host is not yet tested.
Each beat is one short request, so the whole track is about fifteen requests.
