# -*- coding: utf-8 -*-
"""Source of video/scripts/christian-TTS-{A,B,F,S}.txt and christian-timeline.json (Video #1, v1.5.0 script: the owner's 13-turn opening,
Samba = the AiTechApp Creator = Charon, Madam = Kore, open-floor stage, side chips, five-plus-one fresh meme cards, Navarasa BGM plan).

Cast (v1.5.0, owner's unified master overhaul of 15 Dec 2026):
  A = Editor A, the panicked printing-shop editor (Enceladus when he cries, Fenrir when he is irritated, Puck when he is cheeky)
  B = Friend B, Chitti (Achird, EMPATHY_SUPPORT)
  S = Samba = the AiTechApp Creator = the live-tutorial voice = Charon (REGULAR_ANCHOR, locked): he teaches the PixelLab steps himself
  F = Madam, the strict boss in A's flashback and the committee voice (Kore, FEMALE_INTERFERENCE / STRICT only)
  (H, the old separate anchor, is retired: its demo lines are Samba's now.)
Rules baked in here (checked by episode.py):
  * TTS text is Telugu letters only: no Latin letters, no digits, no currency sign (the rupee amount is "రెండు వేలు", twelve is "పన్నెండు").
    App names are spelled the way they sound ("పిక్సెల్ ల్యాబ్", "జెడ్ ఆర్కైవర్", "పి ఎల్ పి").
  * The opening is the owner's text word for word (C01-01 ... C01-13); no software UI and no tool name before it ends.
  * Every block is: Editor A's doubt, a counter (Samba or Madam), then Samba's live demo in short, crisp Charon sentences.
  * Jokes are about the software and the workflow only. Dialogue is original; no film / TV lines, no voice imitation.

    python3 christian_script.py --out ../../scripts
"""
import argparse
import json
from pathlib import Path

SAD, EMP, RIV, PLAY, ANC, FEM = 'SAD_HEARTBROKEN', 'EMPATHY_SUPPORT', 'CHALLENGING_RIVALRY', 'COMEDIC_PLAYFUL', 'REGULAR_ANCHOR', 'FEMALE_INTERFERENCE'

T = {}   # turn id -> dict(actor, tag, persona, text, pad_ms, style)


def t(i, actor, tag, text, persona=None, pad_ms=None, style=None):
    T[i] = dict(actor=actor, tag=tag, persona=persona, text=text, pad_ms=pad_ms, style=style)


CRISP = 'start speaking on the very first syllable, brisk and natural pace, no sighing, no long pauses'
CALM = 'calm, confident teacher; crisp short sentences of six to nine words; no breathing lag between sentences'

# ------------------------------------------------------------------ the owner's opening (his words; the rupee amount and the number are spelled as words)
t('C01-01', 'A', SAD, 'అరేయ్... నా వల్ల కాదురా! ప్రింటింగ్ షాప్‌లో క్లైంట్ కోసం ఇప్పటికే చాలాసార్లు క్యాలెండర్ డిజైన్ చేశాను, ఏదీ కస్టమర్‌కు నచ్చట్లేదు! '
                         'ఈరోజు లోపు పన్నెండు నెలల క్రిస్టియన్ క్యాలెండర్ కావాలంటుండు... బయట అడిగితే రెండు వేలు అడుగుతాండు!', style=CRISP + '; panicked, close to tears')
# Madam, first time: she INSULTS him (cold, contemptuous, slow; no dates, no calendar details)
t('C01-02', 'F', FEM, 'నువ్వు దేనికీ పనికిరావురా! చెప్పింది వినడానికి కూడా పనికిరావురా నువ్వు! ఇంత చిన్న పని కూడా చేతకాదా నీకు?', 'STRICT',
  style='cold, contemptuous and mocking; each insult drawn out with a sneer; no shouting; start speaking on the very first syllable')
t('C01-03', 'A', SAD, 'ఇప్పటికిప్పుడు నేను ఎక్కడ ఎడిట్ చేసేస్తానురా? నాకు బుర్ర పని చేయట్లేదు... నేను జాబ్ మానేస్తున్నానురా!',
  style=CRISP + '; crying, voice breaking')
t('C01-04', 'B', EMP, 'అరేయ్ ఆగురా, ఎందుకురా అలా ఏడుస్తావు? నాకు ఒకడు తెలుసురా, ఆడు రెండే నిమిషాల్లో నీ మొబైల్‌లోనే సొల్యూషన్ ఇస్తాడు!', style=CRISP)
t('C01-05', 'A', RIV, 'ఎవడైనా ఈరోజు లోపు క్యాలెండర్ చేయలేడురా! నువ్వు ఈ సోల్లు వేయకు, ఇప్పటికే మా మేడం నన్ను తిడుతుంది!', style=CRISP + '; irritated and skeptical')
# Madam, second time: she SNAPS and GROWLS at him (clipped, low growl through the teeth)
t('C01-14', 'F', FEM, 'ఏయ్! చెప్పింది చెయ్యి, లేదా విను! ఎందుకు తలతిక్కగా పని చేస్తావు రా?!', 'STRICT',
  style='snapping and growling through clenched teeth, clipped sharp syllables, a low growl on the first word, then a hard bark on the last')
t('C01-06', 'B', EMP, 'ఒరేయ్ కాదురా, ఒక్కసారి వినరా... అరేయ్ సాంబా, ఇటు రారా!', style=CRISP)
t('C01-07', 'S', ANC, 'ఏంటి, ఏమైంది? ఏంటి సమస్య?', style=CALM)
t('C01-08', 'A', RIV, 'నువ్వు తీసేయ్ వెళ్ళిపో! నీకేం తెలుసు ఎడిటింగ్ గురించి తొక్కు తోలు!', style=CRISP + '; dismissive and sharp')
t('C01-09', 'B', EMP, 'ఏయ్ ఒక్కసారి వినరా! వాడు వచ్చాడు కదా, ఏం సొల్యూషన్ చెప్తాడో విను!', style=CRISP)
t('C01-10', 'A', RIV, 'ఏహే చెప్పలేడు ఆడు!', style=CRISP + '; waving it away')
# Madam, third time: AGGRESSIVE, loud, storming in; she makes him listen
t('C01-15', 'F', FEM, 'ఎవడ్రా అరిచేది?! నా ముందే ఎదురు మాట్లాడతావా?! నోరు మూసుకుని ఆ చెప్పేది విను, లేకపోతే ఇప్పుడే బయటికి... గెంటేస్తా!', 'STRICT',
  style='aggressive and furious, loud, shouting, storming in; the voice rises on every sentence; no pauses between the sentences, except one short beat before the last word; '
        'say the very last word గెంటేస్తా slowly and sharply, with a clearly voiced hard G at its start (gen-tay-s-taa), never dropping the first consonant')
t('C01-11', 'S', ANC, 'ఏంటి అన్నా, నీకేంటి ప్రాబ్లం చెప్పు, నేను రెండే నిమిషాల్లో తేల్చేస్తా!', style=CALM)
t('C01-12', 'A', RIV, 'సరే సరే... బిల్డప్ ఇవ్వద్దు కానీ, నాకు ఈరోజు లోపే పన్నెండు నెలల క్యాలెండర్ టెంప్లేట్స్ కావాలి!', style=CRISP + '; cranky but scared')
t('C01-13', 'S', ANC, 'ఆ... ఇంతేనా?! ఇది ఎలాగో ఈజీగా మనం మొబైల్ లోనే చేయొచ్చు, అది కూడా ప్రింటింగ్ హై క్వాలిటీలోనే! లైవ్‌లో చూడు!', style=CALM)

# ------------------------------------------------------------------ block 2: ZIP -> six PLP files (meme #4 Wrong audition entry)
t('C02-01', 'A', RIV, 'అరేయ్ జిప్ నొక్కాను, ఏమీ రాలేదు! చూశావా, ఫోన్‌లో అవ్వదని చెప్పానా!', style=CRISP)
t('C02-02', 'S', ANC, 'ఆగు ఆగు! జిప్ అంటే తాళం వేసిన పెట్టె. తాళం ఎలా తీయాలో చూపిస్తా!', style=CALM)
t('C02-03', 'S', ANC, 'జెడ్ ఆర్కైవర్ తెరిచి, జిప్ ఫైల్ నొక్కండి. ఎక్స్‌ట్రాక్ట్ నొక్కితే చాలు. ఆరు పి ఎల్ పి ఫైల్స్ వచ్చేస్తాయి.', style=CALM)
# ------------------------------------------------------------------ block 3: open the .plp inside the app (meme #9 Confused applause)
t('C03-01', 'A', RIV, 'ఆరు ఫైల్స్ వచ్చేశాయ్! ఇక ఒకటి నొక్కితే క్యాలెండర్ రెడీ కదా?', style=CRISP)
t('C03-02', 'S', ANC, 'ఫైల్ నొక్కితే కాదు, యాప్ లోపల ఓపెన్ చేయాలి. ఒక్కసారి చూడు!', style=CALM)
t('C03-03', 'S', ANC, 'పిక్సెల్ ల్యాబ్ తెరవండి. ప్రాజెక్ట్ ఓపెన్ నొక్కండి. జనవరి ఫిబ్రవరి ఫైల్ ఎంచుకోండి. ఇదే మొదటి పరీక్ష: ప్రాజెక్ట్ ఓపెన్ అయిందా చూడండి.', style=CALM)
# ------------------------------------------------------------------ block 4: layers panel (Madam interrupts)
t('C04-01', 'A', RIV, 'ఓపెన్ అయింది! తేదీల మీదే నొక్కి, అక్కడే చర్చి పేరు టైప్ చేసేస్తా!', style=CRISP)
t('C04-02', 'B', EMP, 'ఆగరా! కాన్వాస్ మీద తేదీలను నొక్కితే అవి కదిలిపోతాయి! ముందు లేయర్స్ ప్యానెల్ తెరువు!', style=CRISP)
t('C04-03', 'S', ANC, 'లేయర్స్ ప్యానెల్ తెరవండి. ప్రతి లేయర్ పక్కన లాక్ గుర్తు ఉంటుంది. ఆర్ట్‌వర్క్ లేయర్ లాక్ చేయండి. మార్చాల్సిన లేయర్ ప్యానెల్‌లోనే ఎంచుకోండి.', style=CALM)
# ------------------------------------------------------------------ block 5: names and contact; the dates stay; the signature catchphrase (#17), first time
t('C05-01', 'A', RIV, 'లాక్ చేసేశా! తేదీలు కదిలితే టీ, సమోసా నా ఖాతాలో — ఓయ్ సాంబా... ఆ... రాసుకోరా!', style='loud, cocky and playful, calling out to a friend to note the bet down')
t('C05-02', 'S', ANC, 'రాసుకున్నా! కానీ ప్రతి పేరు ఒక్కో లేయర్ రా. విడివిడిగా ఎంచుకో!', style=CALM)
t('C05-03', 'S', ANC, 'చర్చి పేరు లేయర్ ఎంచుకుని టైప్ చేయండి. మధ్యలో ఒకటి, ఫుటర్‌లో ఒకటి. పాస్టర్ పేరు, చిరునామా, ఫోన్ నంబర్ విడివిడిగా. ఇవి నమూనా వివరాలే. రెండో పరీక్ష: తేదీలు కదలలేదు కదా?', style=CALM)
# ------------------------------------------------------------------ block 6: Telugu font, size, readability (meme #94 Invisible ink), reading-reference disclosure
t('C06-01', 'A', PLAY, 'అక్షరాలు బాక్స్‌లో పట్టలేదు! పసుపు మీద తెలుపు రాస్తే స్టైల్‌గా ఉంటుంది కదా?', style=CRISP)
t('C06-02', 'S', ANC, 'అది స్టైల్ కాదు, ఇన్విజిబుల్ ఇంక్! ఎవడికీ కనిపించదు. చూడు!', style=CALM)
t('C06-03', 'S', ANC, 'ఇప్పుడు తెలుగు ఫాంట్‌ను ఎంచుకోండి. సైజు, రంగు మార్చండి. అక్షరాలు బాక్స్‌లో స్పష్టంగా కనిపించాలి. బైబిల్ రీడింగ్స్ కేథలిక్ గ్యాలరీ పట్టిక నుంచి తీసుకున్నవి. '
                         'మూలం షీట్ కింద ఉంది. మీ చర్చి పద్ధతి వేరైతే ప్రింట్ ముందు సరిచూసుకోండి.', style=CALM)
# ------------------------------------------------------------------ block 7: approved church photo (Madam)
t('C07-01', 'A', PLAY, 'చర్చి పేరు మార్చేశా! ఫొటో పెడితే తేదీలన్నీ కదిలిపోతాయేమో!', style=CRISP)
t('C07-02', 'B', EMP, 'ఆగరా! ఫొటో తేదీల మీద కూర్చుంటే తేదీలు కనిపించవు! మధ్య బాక్స్‌లో మాత్రమే పెట్టు!', style=CRISP)
t('C07-03', 'S', ANC, 'గ్యాలరీ నుంచి మీ చర్చి ఫొటో ఎంచుకోండి. వాడే హక్కు మీకు ఉండాలి. మధ్య బాక్స్‌లో మాత్రమే పెట్టండి. క్రాప్, రీసైజ్‌తో సరిగ్గా కూర్చోబెట్టండి.', style=CALM)
# ------------------------------------------------------------------ block 8: duplicate the project, swap the header artwork
t('C08-01', 'A', PLAY, 'పైన ఆర్ట్‌వర్క్ బాగుంది, కానీ ఇంకో బొమ్మ కావాలంటే మళ్లీ మొత్తం చేయాలా? అయ్యయ్యో!', style=CRISP)
t('C08-02', 'S', ANC, 'ఆర్ట్‌వర్క్ ఒక్క లేయర్ రా! ముందు కాపీ తీసుకో, అసలు ఫైల్ సేఫ్!', style=CALM)
t('C08-03', 'S', ANC, 'ప్రాజెక్ట్‌ను వేరే పేరుతో సేవ్ చేయండి. హెడర్ ఆర్ట్‌వర్క్ లేయర్ లాక్ తీయండి. రెండుకు ఒకటి నిష్పత్తి ఉన్న బొమ్మతో మార్చండి. టైటిల్, సంవత్సరం ఆ బొమ్మలోనే ఉంటాయి, సరైన సంవత్సరం చూసుకోండి.', style=CALM)
# ------------------------------------------------------------------ block 9: save as project, close, reopen
t('C09-01', 'A', PLAY, 'అయిపోయింది రా! ఇక ఈ యాప్ మూసేస్తున్నా!', style=CRISP)
t('C09-02', 'S', ANC, 'ఆగాగు! సేవ్ యాస్ ప్రాజెక్ట్ చేశావా? మూసేసి, తెరిచి చూస్తేనే అసలు పరీక్ష!', style=CALM)
t('C09-03', 'S', ANC, 'సేవ్ గుర్తు నొక్కండి. సేవ్ యాస్ ప్రాజెక్ట్ ఎంచుకోండి. యాప్ మూసేసి, మళ్లీ తెరిచి, మై ప్రాజెక్ట్స్ నుంచి ఓపెన్ చేయండి. పేరు, ఫొటో, తేదీలు అలాగే ఉన్నాయా? ఇదే మూడో పరీక్ష.', style=CALM)
# ------------------------------------------------------------------ block 10: PNG export, real pixel size (Madam; meme #96 Zoom equals font)
t('C10-01', 'A', PLAY, 'నాలుగు రెట్లు జూమ్ చేస్తే చిన్న ఇమేజ్ కూడా ఫోర్ కె అయిపోతుంది కదరా?', style=CRISP)
t('C10-02', 'B', EMP, 'జూమ్ చేసిన ఫొటోని ప్రింట్ షాపులో వెనక్కి పంపేస్తారురా! అసలు కొలతలు చూడు!', style=CRISP)
t('C10-03', 'S', ANC, 'సేవ్ యాస్ ఇమేజ్ నొక్కండి. ఫార్మాట్ పి ఎన్ జి ఎంచుకోండి. ఈ షీట్ నాలుగు వేల ఐదు వందల బై ఆరు వేల పిక్సెల్స్. మూడు వందల డి పి ఐ వద్ద, పదిహేను బై ఇరవై అంగుళాల ప్రింట్. కొలతలు ఫైల్ ఇన్ఫోలో చూడండి.', style=CALM)
# ------------------------------------------------------------------ block 11: six designs on one phone (Madam approves)
t('C11-01', 'B', EMP, 'ఆరు డిజైన్లూ చూసేశానురా! ఇవి మన చర్చి కమిటీకి చూపించొచ్చు!', style=CRISP)
t('C11-02', 'A', PLAY, 'ఇప్పుడు ఆరు డిజైన్లూ నా ఫోన్‌లోనే ఉన్నాయి! ఉద్యోగం భద్రం!', style=CRISP + '; relieved and delighted')
t('C11-03', 'S', ANC, 'ఆరు షీట్లు. జనవరి ఫిబ్రవరిలో యేసు బాప్తిస్మం. మార్చి ఏప్రిల్‌లో ఖాళీ సమాధి. మే జూన్‌లో పెంతెకొస్తు. జులై ఆగస్టులో మంచి కాపరి. '
                         'సెప్టెంబర్ అక్టోబర్‌లో ప్రార్థన. నవంబర్ డిసెంబర్‌లో క్రిస్మస్. అన్నిటిలో చర్చి పేరు, చిరునామా మీరే పెట్టుకోవచ్చు.', style=CALM)
# ------------------------------------------------------------------ outro (the bet is settled, the catchphrase comes back, second time)
t('C12-01', 'B', EMP, 'చూశావా? ల్యాప్‌టాప్ లేకుండానే, రెండు వేలు ఇవ్వకుండానే నీ సమస్య తీరిపోయింది!', style=CRISP)
t('C12-02', 'A', RIV, 'సరే సరే! ఓయ్ సాంబా... ఆ... రాసుకోరా! టీ, సమోసా నా ఖాతాలో! నేను జాబ్ వదలట్లేదు, ఆరు షీట్లూ నా ఫోన్‌లోనే ఉన్నాయి!',
  style='loud, cheerful and proud, calling out to a friend, laughing at himself')
t('C12-03', 'S', ANC, 'అదీ లెక్క! ఇంకెప్పుడైనా ఇది పనికిరాదంటే ఈ వీడియో చూపించు!', style=CALM)
t('C12-04', 'S', ANC, 'ఈ క్యాలెండర్ ఉపయోగపడితే, డిస్క్రిప్షన్‌లోని లింక్ నుంచి ప్రాజెక్ట్ తీసుకోండి. ఏ స్టెప్ బాగా పనిచేసిందో కామెంట్‌లో చెప్పండి, నచ్చిన షీట్ నంబర్ కూడా రాయండి. '
                       'వచ్చే వీడియోలో సంప్రదాయ తెలుగు బ్లాక్ అండ్ వైట్ క్యాలెండర్. అందరికీ క్రిస్మస్, నూతన సంవత్సర శుభాకాంక్షలు!', style=CALM)
t('C12-05', 'S', ANC, 'మీ ఏ ఐ టెక్ యాప్. జై హింద్, జై భారత్!', pad_ms=600, style=CALM)   # 600 ms of silence after the last word

HEAD = {
    'A': '# christian-TTS-A: actor A = Editor A, the printing-shop editor. SAD_HEARTBROKEN (Enceladus) when he cries, CHALLENGING_RIVALRY (Fenrir) when irritated, COMEDIC_PLAYFUL (Puck) when cheeky. Telugu letters only.',
    'B': '# christian-TTS-B: actor B = Friend B (Chitti). EMPATHY_SUPPORT (Achird): comforts, calls Samba, closes the payoff. Telugu letters only.',
    'S': '# christian-TTS-S: actor S = Samba = the AiTechApp Creator = REGULAR_ANCHOR = Charon (locked). Every line, counters and live PixelLab steps; crisp, six to nine words a sentence. Telugu letters only.',
    'F': '# christian-TTS-F: actor F = Madam. FEMALE_INTERFERENCE, persona STRICT = Kore, for every line (the flashback and the committee voice). Telugu letters only.',
}

# On-screen helpers per scene (Latin letters only): which real layers of the .plp the callouts point at.
# Slot ids are the roles written by plp_layers.py; "page" regions are the header art, the date grid and the centre box.
CAP = {
    'CAP-01': 'ZArchiver on the phone: tap the downloaded ZIP, tap Extract, wait for the folder: the six PLP files are listed. Start on the file list so the ZIP is visible, end on the six files.',
    'CAP-02': 'Open the app, tap Open project, pick the January-February PLP from the folder, wait until the sheet is on screen. End on the opened sheet (this is Test 1).',
    'CAP-03': 'Open the Layers panel. Show the lock icon beside a layer, lock the header artwork, then select ONE layer from the panel (not by tapping the canvas). The date layers are never tapped on the canvas.',
    'CAP-04': 'In the Layers panel select the church-name layer and type the sample name (once in the middle box, once in the footer); then pastor name, address, phone number, each on its own layer. End with the dates still where they were (Test 2). Use sample details only.',
    'CAP-05': 'Select the church-name layer, change to a Telugu font, then size, then colour; the text stays inside its box and reads clearly. Show the source line at the bottom of the sheet.',
    'CAP-06': 'Add the church photo from the gallery (your own photo or one you have the right to use), place it in the middle photo box only, crop and resize; the dates stay uncovered.',
    'CAP-07': 'Save as project under a new name (the copy), unlock the header artwork layer, replace it with a 2:1 picture. The title and year are inside the picture; end with the new header in place.',
    'CAP-08': 'Tap Save, Save as project, close the app completely, reopen it, open the project from My projects: name, photo and dates are as you left them (Test 3).',
    'CAP-09': 'Save as image, format PNG, then open the exported file\'s own info screen in the gallery or file manager so the real pixel size (4500 x 6000) is readable on screen.',
}


def turn(i):
    v = T[i]
    d = {'id': i, 'actor': v['actor'], 'emotion_tag': v['tag']}
    if v['persona']: d['persona'] = v['persona']
    if v['pad_ms'] is not None: d['pad_ms'] = v['pad_ms']
    if v['style']: d['style_instructions'] = v['style']
    return d


def S(id_, beat, kind, dur, editorial, turns, ui=False, stage=None, cap=None, note=None):
    s = {'id': id_, 'beat': beat, 'kind': kind, 'duration_sec': dur, 'editorial_text': editorial, 'ui_on_screen': ui, 'turns': [turn(i) for i in turns]}
    if stage: s['stage'] = stage
    if cap: s['capture'] = cap
    if note: s['note'] = note
    return s


# Silent result holds (seconds). After the voice finishes a phone step the viewer needs a moment to READ the result on the phone; after the last
# line the end card stays up. These are picture-only holds under the music bed: the measured voice itself is 5:46, the holds bring the cut to
# about 6:30 (the owner's 6:30-7:00 window); a real phone recording replaces the drawn phone and may change them.
DEMO_HOLD_S = 0.0    # v1.6.0: no silent holds after a spoken line (owner, 16 Dec 2026: no gaps, no gap cuts, no fast cuts)
END_HOLD_S = 1.6     # the closing card stays after the last word


def ch(text, turn_id, word):
    """A white side feature chip: it pops up on the first word of the turn that contains `word` (Telugu letters), 4 frames early."""
    return {'text': text, 'turn': turn_id, 'word': word}


def tap(turn_id, word, target):
    """A fingertip tap on the phone: the click and the ripple land 200 ms after the voice says `word`."""
    return {'turn': turn_id, 'word': word, 'target': target}


def hint(turn_id, word, target, kind='ring', secs=2.2):
    """v2.0.0 (owner, 18 Dec 2026, "no empty dot-grid"): a visual-only hint on the phone, no popup: `ring` = a pulsing ring on a control (PixelPhone HOT target), `warn` / `ok` / `info` =
    a red wobbling / green / orange box on a region of the page (PixelPhone REGION target). It starts on the spoken `word` and stays `secs` seconds."""
    return {'turn': turn_id, 'word': word, 'target': target, 'kind': kind, 'secs': secs}


def build():
    # ------------- hook: the owner's 13 turns, split by rasa so the BGM and the stage can change with the emotion (no UI, no tool name)
    # Madam (F) is in the opening only and comes three times, three different ways: 1 insults him, 2 snaps and growls, 3 storms in aggressively.
    # Each visit is its own scene so she walks in from the shop door, scolds and walks out; she never says a date or a calendar detail.
    scenes = [
        S('S01A', '1A', 'hook', 16, '', ['C01-01'], stage={'rasa': 'karuna', 'meme': {'pattern': 13, 'turn': 'C01-01', 'label_te': '₹2,000 అంట... బ్రెయిన్ హ్యాంగ్!'}, 'floor': 'shop', 'walk': 'A', 'sheets': 'hero', 'broll': [{'kind': 'order_chat', 'turn': 'C01-01', 'word': 'ఈరోజు', 'lead_s': 0.55}, {'kind': 'receipt', 'turn': 'C01-01', 'word': 'రెండు'}]},
          note='Editor A tells the pain in the print shop: client chat bubbles, the 2,000-rupee thermal receipt'),
        S('S01B', '1B', 'hook', 5, '', ['C01-02'], stage={'rasa': 'raudra', 'breath': True, 'floor': 'shop', 'scold': 'insult', 'shake': True, 'cue': 'error_tick', 'sheets': 'strip'},
          note='Madam walks in and INSULTS him (scolding 1 of 3): spotlight on her, the camera pushes in on Editor A'),
        S('S01C', '1C', 'hook', 10, '', ['C01-03'], stage={'rasa': 'bhayanaka', 'floor': 'shop', 'sheets': 'strip'}, note='Editor A cries and says he will quit'),
        S('S01D', '1D', 'hook', 8, '', ['C01-04'], stage={'rasa': 'shringara', 'floor': 'shop', 'enter': 'B', 'comfort': 'B', 'sheets': 'strip'}, note='Friend B (Chitti) comforts him and promises a solution on the mobile'),
        S('S01E', '1E', 'hook', 6, '', ['C01-05'], stage={'rasa': 'raudra', 'floor': 'shop', 'sheets': 'strip'}, note='Editor A snaps back'),
        S('S01E2', '1E2', 'hook', 5, '', ['C01-14'], stage={'rasa': 'raudra', 'floor': 'shop', 'scold': 'growl', 'cue': 'error_tick', 'sheets': 'strip'},
          note='Madam SNAPS and GROWLS at him (scolding 2 of 3)'),
        S('S01E3', '1E3', 'hook', 4, '', ['C01-06'], stage={'rasa': 'shringara', 'floor': 'shop', 'sheets': 'strip'}, note='B calls Samba'),
        S('S01F', '1F', 'hook', 3, '', ['C01-07'], stage={'rasa': 'vira', 'breath': True, 'enter': 'S', 'floor': 'shop', 'sheets': 'fan'}, note='Samba (the Creator) walks in from the right and asks what is wrong'),
        S('S01G', '1G', 'hook', 12, '', ['C01-08', 'C01-09', 'C01-10'], stage={'rasa': 'bibhatsa', 'no_sting': True, 'floor': 'shop', 'meme': {'pattern': 18, 'turn': 'C01-08', 'label_te': 'ముందు ఒక్క లేయర్ సెలెక్ట్ చెయ్ మాస్టారూ!'}, 'sheets': 'fan'},
          note='Editor A dismisses Samba ("fake expert", meme card #18); B pleads; A waves it away'),
        S('S01G2', '1G2', 'hook', 7, '', ['C01-15'], stage={'rasa': 'raudra', 'floor': 'shop', 'scold': 'aggressive', 'shake': True, 'cue': 'error_tick', 'sheets': 'fan'},
          note='Madam storms in AGGRESSIVELY and makes him listen (scolding 3 of 3)'),
        S('S01H', '1H', 'hook', 18, '', ['C01-11', 'C01-12', 'C01-13'], stage={'rasa': 'vira', 'floor': 'shop', 'sheets': 'fan'}, note='Samba takes the challenge: twelve months of templates in one day, live on a phone'),
    ]
    # ------------- blocks 2-11: A's doubt + the counter (situation), then Samba's live steps (demo)
    seq = [
        # id, situation turns, demo turn, title, memes, chips, taps, phone, layer focus, callouts
        ('02', ['C02-01', 'C02-02'], 'C02-03', 'Zip to 6 files', {'pattern': 4, 'turn': 'C02-01', 'label_te': 'ముందు ZArchiver లో Extract చెయ్!'},
         [ch('+ Zip File', 'C02-03', 'జిప్'), ch('+ ZArchiver', 'C02-03', 'జెడ్'), ch('+ 6 PLP Files', 'C02-03', 'ఆరు')],
         [tap('C02-03', 'తెరిచి', 'app'), tap('C02-03', 'నొక్కండి', 'zip'), tap('C02-03', 'ఎక్స్‌ట్రాక్ట్', 'extract')],
         {'view': 'files', 'zoom': 1.0}, ['page'], [('page', 'The zip holds 6 sheets: Jan-Feb ... Nov-Dec')]),
        ('03', ['C03-01', 'C03-02'], 'C03-03', 'Test 1', {'pattern': 9, 'turn': 'C03-01', 'label_te': 'అరె... ఇది నిజమేనా?!'},
         [ch('+ Open .plp File', 'C03-03', 'ప్రాజెక్ట్'), ch('+ Jan-Feb Sheet', 'C03-03', 'జనవరి'), ch('+ Test 1: It Opens', 'C03-03', 'మొదటి')],
         [tap('C03-03', 'తెరవండి', 'app'), tap('C03-03', 'ఓపెన్', 'open'), tap('C03-03', 'ఎంచుకోండి', 'file')],
         {'view': 'editor', 'zoom': 1.0}, ['page'], [('page', 'Open the .plp from inside the app')]),
        ('04', ['C04-01', 'C04-02'], 'C04-03', 'Layers', None,
         [ch('+ Layers Panel', 'C04-03', 'లేయర్స్'), ch('+ Lock Layers', 'C04-03', 'లాక్'), ch('+ Select In The Panel', 'C04-03', 'ఎంచుకోండి')],
         [tap('C04-03', 'తెరవండి', 'layers'), tap('C04-03', 'లాక్', 'lock'), tap('C04-03', 'ఎంచుకోండి', 'row')],
         {'view': 'editor', 'zoom': 1.0, 'panel': 'layers'}, ['dates', 'header_art'],
         [('dates', '200+ date layers: do not tap them on the canvas'), ('header_art', 'Header art: lock it if you will not change it')]),
        ('05', ['C05-01', 'C05-02'], 'C05-03', 'Test 2', None,
         [ch('+ Church Name', 'C05-03', 'చర్చి'), ch('+ Pastor, Address, Phone', 'C05-03', 'పాస్టర్'), ch('+ Test 2: Dates Stay', 'C05-03', 'రెండో')],
         [tap('C05-03', 'ఎంచుకుని', 'row'), tap('C05-03', 'టైప్', 'keyboard')],
         {'view': 'editor', 'zoom': 1.9, 'focus': 'center', 'panel': 'layers'},
         ['church_name', 'footer_name', 'pastor_name', 'church_address', 'contact_number', 'footer_strip', 'dates'],
         [('church_name', 'Church name: the middle box'), ('pastor_name', 'Pastor, address, phone: one layer each'), ('footer_name', 'Church name again in the footer'), ('dates', 'Test 2: dates stay put')]),
        ('06', ['C06-01', 'C06-02'], 'C06-03', 'Font and contrast', {'pattern': 94, 'turn': 'C06-01', 'label_te': 'పసుపు మీద తెలుపు... ఎవరికీ కనిపించదు!'},
         [ch('+ Telugu Font', 'C06-03', 'ఫాంట్'), ch('+ Size + Colour', 'C06-03', 'సైజు'), ch('+ Reading Source', 'C06-03', 'బైబిల్')],
         [tap('C06-03', 'ఎంచుకోండి', 'font'), tap('C06-03', 'మార్చండి', 'color')],
         {'view': 'editor', 'zoom': 1.9, 'focus': 'center'}, ['church_name', 'reading_note', 'source_line'],
         [('church_name', 'Font, size, colour: stay inside the box'), ('source_line', 'Reading references come from Catholic Gallery')]),
        ('07', ['C07-01', 'C07-02'], 'C07-03', 'Photo', None,
         [ch('+ Church Photo', 'C07-03', 'ఫొటో'), ch('+ Middle Box Only', 'C07-03', 'మధ్య'), ch('+ Crop + Resize', 'C07-03', 'క్రాప్')],
         [tap('C07-03', 'గ్యాలరీ', 'gallery'), tap('C07-03', 'క్రాప్', 'crop')],
         {'view': 'editor', 'zoom': 1.6, 'focus': 'photo'}, ['photo'], [('photo', 'Photo goes in the middle box only')]),
        ('08', ['C08-01', 'C08-02'], 'C08-03', 'Header art', None,
         [ch('+ Save A Copy', 'C08-03', 'వేరే'), ch('+ Header Art Layer', 'C08-03', 'హెడర్'), ch('+ 2:1 Picture', 'C08-03', 'రెండుకు')],
         [tap('C08-03', 'లాక్', 'lock2')],
         {'view': 'editor', 'zoom': 1.5, 'focus': 'header', 'panel': 'layers'}, ['header_art'], [('header_art', 'One layer, 2:1 picture. Title and year are inside it')]),
        ('09', ['C09-01', 'C09-02'], 'C09-03', 'Test 3', None,
         [ch('+ Save As Project', 'C09-03', 'సేవ్'), ch('+ Close + Reopen', 'C09-03', 'మూసేసి'), ch('+ Test 3: Same As Before', 'C09-03', 'మూడో')],
         [tap('C09-03', 'గుర్తు', 'save'), tap('C09-03', 'ఎంచుకోండి', 'saveas'), tap('C09-03', 'ఓపెన్', 'open')],
         {'view': 'editor', 'zoom': 1.0}, ['page'], [('page', 'Close the app, reopen, check name, photo and dates')]),
        ('10', ['C10-01', 'C10-02'], 'C10-03', 'PNG size', {'pattern': 96, 'turn': 'C10-01', 'label_te': 'జూమ్ చేస్తే 4K రాదు! Ultra PNG సేవ్ చెయ్!'},
         [ch('+ Save As Image', 'C10-03', 'ఇమేజ్'), ch('+ PNG Format', 'C10-03', 'పి'), ch('+ 4K Ultra PNG', 'C10-03', 'నాలుగు'), ch('+ 300 DPI', 'C10-03', 'మూడు')],
         [tap('C10-03', 'నొక్కండి', 'saveas'), tap('C10-03', 'ఎంచుకోండి', 'png')],
         {'view': 'editor', 'zoom': 1.0, 'info': True}, ['page'], [('page', 'The real size is in the file info, not in the zoom')]),
        ('11', ['C11-01', 'C11-02'], 'C11-03', 'Six sheets', None,
         [ch('+ 6 Designs', 'C11-03', 'ఆరు'), ch('+ Church Name Yours', 'C11-03', 'చర్చి'), ch('+ Christmas Sheet', 'C11-03', 'క్రిస్మస్')],
         [], {'view': 'sheets', 'zoom': 1.0}, ['page'], [('page', 'Six sheets: Jan-Feb ... Nov-Dec')]),
    ]
    caps = {'02': 'CAP-01', '03': 'CAP-02', '04': 'CAP-03', '05': 'CAP-04', '06': 'CAP-05', '07': 'CAP-06', '08': 'CAP-07', '09': 'CAP-08', '10': 'CAP-09', '11': None}
    # the demo rasa follows the block: calm tutorial bed, wonder at the reveals (4K PNG, six sheets)
    demo_rasa = {'10': 'adbhuta', '11': 'adbhuta'}
    situ_rasa = {'02': 'hasya', '03': 'hasya', '04': 'raudra', '05': 'hasya', '06': 'hasya', '07': 'raudra', '08': 'hasya', '09': 'bhayanaka', '10': 'raudra', '11': 'shringara'}
    # per-block extras: effect overlays and b-roll (all original implementations of the named patterns, engine/autodynamic/EffectOverlays.tsx)
    demo_extra = {
        '04': {'effects': ['todo', 'toggles'], 'toggles': [{'label': 'Lock date layers', 'turn': 'C04-03', 'word': 'లాక్'}],
               'broll': [{'kind': 'exploded_layers', 'turn': 'C04-03', 'word': 'లేయర్స్'}]},
        '02': {'match_cut': {'turn': 'C02-03', 'word': 'జిప్', 'text': 'ZIP'}},
        '05': {'effects': ['todo']},
        '08': {'effects': ['todo'], 'hints': [hint('C08-03', 'సేవ్', 'save', 'ring', 1.6), hint('C08-03', 'హెడర్', 'row2', 'info', 3.4)]},
        '09': {'effects': ['todo']},
        '10': {'breath': True, 'effects': ['toggles'], 'toggles': [{'label': '4K Ultra PNG', 'turn': 'C10-03', 'word': 'నాలుగు'}, {'label': '300 DPI', 'turn': 'C10-03', 'word': 'మూడు'}]},
        '11': {'effects': ['glass_widgets'], 'broll': [{'kind': 'workflow', 'turn': 'C11-03', 'word': 'ఆరు'}]},
    }
    # v2.0.0 (owner, 18 Dec 2026, "never leave the foreground empty for more than 2-3 seconds"): every situation scene keeps the NEXT demo's phone on the screen (`preroll`: the phone
    # slides in at the scene's start and the demo continues on it), with white chips and phone hints locked to the spoken words (each is a CC0 UI sound), and, in blocks 2 and 4, the two
    # micro-graphics the owner asked for (a locked ZIP box that bursts into six .plp cards; a red wobbling date box that snaps to a green lock).
    situ_extra = {
        '02': {'chips': [ch('+ Tap ZIP = Nothing?', 'C02-01', 'జిప్'), ch('+ ZIP = Locked Box', 'C02-02', 'జిప్'), ch('+ Extract = The Key', 'C02-02', 'ఎలా')],
               'hints': [hint('C02-01', 'జిప్', 'app', 'ring', 2.4)],
               'zip_burst': {'turn': 'C02-02', 'word': 'జిప్', 'lock_word': 'తాళం', 'open_word': 'తీయాలో'}},
        '03': {'chips': [ch('+ 6 PLP Files Ready', 'C03-01', 'ఆరు'), ch('+ Tap File = Not Enough', 'C03-02', 'ఫైల్'), ch('+ Open Inside The App', 'C03-02', 'యాప్')],
               'hints': [hint('C03-02', 'యాప్', 'app', 'ring', 3.0)]},
        '04': {'date_warn': {'turn': 'C04-01', 'word': 'తేదీల', 'ok_turn': 'C04-02', 'ok_word': 'ముందు'},
               'hints': [hint('C04-01', 'తేదీల', 'dates', 'warn', 3.2), hint('C04-02', 'ముందు', 'dates', 'ok', 3.0), hint('C04-02', 'లేయర్స్', 'layers', 'ring', 2.4)]},
        '05': {'chips': [ch('+ Header Art Locked', 'C05-01', 'లాక్'), ch('+ The Bet: Dates Stay', 'C05-01', 'టీ'), ch('+ One Name = One Layer', 'C05-02', 'ఒక్కో')],
               'hints': [hint('C05-01', 'లాక్', 'header', 'ok', 2.6), hint('C05-01', 'తేదీలు', 'dates', 'info', 3.0), hint('C05-02', 'ఒక్కో', 'center', 'info', 2.8)]},
        '06': {'chips': [ch('+ Text Too Long For The Box', 'C06-01', 'అక్షరాలు'), ch('+ White On Yellow', 'C06-01', 'పసుపు'), ch('+ Invisible Ink!', 'C06-02', 'ఇన్విజిబుల్')],
               'hints': [hint('C06-01', 'అక్షరాలు', 'center', 'warn', 3.0), hint('C06-02', 'ఇన్విజిబుల్', 'center', 'warn', 2.6)]},
        '07': {'chips': [ch('+ Church Name Changed', 'C07-01', 'చర్చి'), ch('+ Photo Over Dates = Hidden', 'C07-02', 'ఫొటో'), ch('+ Middle Box Only', 'C07-02', 'మధ్య')],
               'hints': [hint('C07-01', 'తేదీలన్నీ', 'dates', 'warn', 3.0), hint('C07-02', 'మధ్య', 'center', 'ok', 3.0)]},
        '08': {'chips': [ch('+ New Picture = Redo Everything?', 'C08-01', 'ఇంకో'), ch('+ Art = One Layer', 'C08-02', 'ఒక్క'), ch('+ Copy First, Original Safe', 'C08-02', 'కాపీ')],
               'hints': [hint('C08-01', 'ఆర్ట్', 'header', 'info', 3.0), hint('C08-02', 'ఒక్క', 'header', 'ok', 3.0)]},
        '09': {'chips': [ch('+ Done! Close The App?', 'C09-01', 'యాప్'), ch('+ Save As Project First', 'C09-02', 'సేవ్'), ch('+ Close, Reopen = The Test', 'C09-02', 'మూసేసి')],
               'hints': [hint('C09-02', 'సేవ్', 'save', 'ring', 3.0)]},
        '10': {'broll': [{'kind': 'zoom_split', 'turn': 'C10-01', 'word': 'నాలుగు'}],
               'chips': [ch('+ Zoom Is Not Real Pixels', 'C10-02', 'జూమ్'), ch('+ Print Shop Sends It Back', 'C10-02', 'వెనక్కి'), ch('+ Check The Real Size', 'C10-02', 'కొలతలు')],
               'hints': [hint('C10-02', 'కొలతలు', 'save', 'ring', 2.6)]},
        '11': {'chips': [ch('+ All 6 Designs Done', 'C11-01', 'ఆరు'), ch('+ Show The Church Committee', 'C11-01', 'కమిటీ'), ch('+ Job Safe!', 'C11-02', 'ఉద్యోగం')]},
    }
    for n, sit, demo, title, meme, chips, taps_, phone, highlight, callouts in seq:
        sstage = {'rasa': situ_rasa[n], 'preroll': True, **situ_extra.get(n, {})}
        if meme: sstage['meme'] = meme
        scenes.append(S('S%sS' % n, 'seq' + n, 'situation', 10, title, sit, stage=sstage, note='Situation: the doubt and the counter (Chitti or Samba; Madam is only in the opening)'))
        scenes.append(S('S%sD' % n, 'seq' + n, 'demo', 14, title, [demo], ui=True,
                        stage={'rasa': demo_rasa.get(n, 'shanta'), 'highlight': highlight, 'chips': chips, 'taps': taps_, 'phone': phone,
                               'callouts': [{'target': a, 'text': b} for a, b in callouts], 'hold_s': DEMO_HOLD_S, **({'cycle_sheets': True} if n == '11' else {}),
                               **demo_extra.get(n, {})},
                        cap=caps[n], note='Option demo: Samba over the phone (the real clip once recorded, until then the full calendar page drawn from the supplied files)'))
    scenes.append(S('S12A', 'payoff', 'payoff', 12, '', ['C12-01', 'C12-02', 'C12-03'], stage={'rasa': 'hasya', 'breath': True, 'floor': 'shop', 'action': 'success', 'celebrate': True, 'cue': 'rimshot', 'effects': ['glass_widgets'], 'broll': [{'kind': 'chart_compare', 'turn': 'C12-01', 'word': 'రెండు'}]}, note='payoff: the editor who wanted to quit is back (catchphrase, second time)'))
    scenes.append(S('S12B', 'outro', 'outro', 24, 'Next: B&W Panchangam 2027', ['C12-04', 'C12-05'], stage={'rasa': 'shanta', 'floor': 'shop', 'hold_s': END_HOLD_S}, note='CTA over the end card (no fake UI): the finished six-sheet grid and the three Telugu badges are the top-level `finale`'))
    return {
        'title': 'Telugu Christian Calendar 2027 | Mobile Editing Challenge | 6 Editable PLP Designs',
        'episode': 'christian-2027-standalone', 'language': 'te', 'fps': 60, 'script_version': '2.0.0',
        'cast': {
            # v1.5.0 cast (owner, 15 Dec 2026). Rigs come from the V9.2 pack's layered 2D puppets (video/public/v9, fetched from the private repo):
            # S = samba (owner's photo puppet), F = ananya, A = editor (expression poses), B = chitti (own AiTechApp head). A missing file leaves a
            # labelled art slot and is listed in the report: nothing is drawn or invented.
            'A': {'rig': 'editor', 'role': 'Editor A, the panicked printing-shop editor (V9 editor poses: crying / irritated / celebrating)'},
            'B': {'rig': 'chitti', 'role': 'Friend B = Chitti, navy suit, crisp unaltered AiTechApp head logo; comforts A, also the side counter in the tutorial'},
            'S': {'rig': 'samba', 'role': 'Samba = AiTechApp Creator = Charon; the live PixelLab teacher (owner photo puppet; only because the owner asked for it in this video)'},
            'F': {'rig': 'ananya', 'role': 'Madam: the strict boss (Kore); in the opening print-shop scenes only, three scoldings (insult / snap-and-growl / aggressive), never a date'},
        },
        'captures': CAP,
        # v2.0.0 (owner, 18 Dec 2026): the 33-second end screen. The six finished sheets in a 3 x 2 grid pop in right after the price / time chart, and the three Telugu call-to-action badges
        # (these strings are script data, an exception to "Roman letters only" like the Telugu meme labels; src/ holds none of them) pop on the words that name them in C12-04.
        'finale': {
            'after_broll': 'chart_compare', 'min_turn': 'C12-02', 'heading': '6 EDITABLE SHEETS · 12 MONTHS · 2027',
            'badges': [
                {'kind': 'link', 'turn': 'C12-04', 'word': 'డిస్క్రిప్షన్', 'text': 'డిస్క్రిప్షన్‌లో ఉచిత లింక్'},
                {'kind': 'comment', 'turn': 'C12-04', 'word': 'నచ్చిన', 'text': 'నచ్చిన షీట్ నంబర్ కామెంట్ చేయండి (1–6)'},
                {'kind': 'next', 'turn': 'C12-04', 'word': 'వచ్చే', 'text': 'Next: సంప్రదాయ B&W పంచాంగం 2027'},
            ],
        },
        'rules': ['no software UI or tool logo before the end of the hook (scene S02D is the first UI frame)',
                  'jokes only about the software and the workflow, never about worship, people or beliefs',
                  'no ripped film / TV audio; no voice imitation; the #17 catchphrase "ఓయ్ సాంబా... ఆ... రాసుకోరా!" is voiced by our own TTS, twice (the bet in block 5, the settled bet in the payoff)',
                  'spoken Telugu, not textbook Telugu: short punchy lines, interjections, callbacks (the tea bet); only the software and the workflow are the joke',
                  'TTS text is Telugu letters only; app names spelled as they sound; numbers as words',
                  'BGM is never generated or synthesised: only cleared tracks from sfx-manifest.json (_bgm), one rasa per scene, 1.0 s pre-rise, speech ducking 2-3 %',
                  'results are shown only if they happen on the capture; until a clip is recorded the phone shows the full page drawn from the supplied files, labelled as such'],
        'scenes': scenes,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=str(Path(__file__).resolve().parents[2] / 'scripts'))
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    for actor in 'ABFS':
        body = '\n\n'.join('%s\n%s' % (i, v['text']) for i, v in T.items() if v['actor'] == actor)
        (out / ('christian-TTS-%s.txt' % actor)).write_text(HEAD[actor] + '\n\n' + body + '\n', encoding='utf-8')
    h = out / 'christian-TTS-H.txt'
    if h.exists():
        h.unlink()   # the separate anchor is retired in v1.5.0 (Samba speaks as REGULAR_ANCHOR)
    (out / 'christian-timeline.json').write_text(json.dumps(build(), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('wrote %d turns, %d scenes -> %s' % (len(T), len(build()['scenes']), out))


if __name__ == '__main__':
    main()
