# -*- coding: utf-8 -*-
"""Source of video/scripts/christian-TTS-{A,B,H,F,S}.txt and christian-timeline.json (Video #1, v1.4.0 script: spoken Telugu, catchphrase, nine capture clips).

Cast: A = the creator, B = Chitti (the mascot), S = Samba (rivalry friend), F = the female voice, H = the anchor (Charon, locked).
Rules baked in here (checked by episode.py):
  * TTS text is Telugu letters only: no Latin letters, no digits, no currency sign. App names are spelled the way they sound
    ("పిక్సెల్ ల్యాబ్", "జెడ్ ఆర్కైవర్", "పి ఎల్ పి"); numbers are words. This also removes the English-sentence artifact of the first animatic.
  * Hook = three beats and no software UI / tool name before Charon opens the first UI scene (1A creator, 1B Chitti, 1C Samba + counter).
  * Every 25-30 s block is: a short skeptic line, Samba's / a female voice's counter-punch, a comeback, then the live demo (Charon).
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

# ------------------------------------------------------------------ opening hook (no software UI, no tool name)
t('C01-01', 'A', SAD, 'అరేయ్... నేను ఈ డిజైనింగ్ వదిలేస్తున్నా రా... ఇక నా వల్ల కాదు! ప్రింటింగ్ షాప్‌లో పని చేస్తూ, కస్టమర్ అడిగిన రెండు వేల ఇరవై ఏడు క్రిస్టియన్ క్యాలెండర్ కోసం '
                         'బయట అడిగితే, ఒక్క డిజైన్‌కే రెండు వేల రూపాయలు అడుగుతున్నాడురా! నా దగ్గర ల్యాప్‌టాప్ లేదు, అంత డబ్బు ఎక్కడి నుంచి తేవాలి? '
                         'ఇన్ని డబ్బులు బయట వాళ్లకు ఇస్తే నాకేం మిగులుతుందిరా బాబూ!', style=CRISP + '; heartbroken but quick')
t('C01-02', 'B', EMP, 'అరేయ్ ఆగురా! ఎందుకురా అలా కంగారుపడి ఏడుస్తున్నావు? రెండు వేల రూపాయలు బయట ఇవ్వాల్సిన అవసరమే లేదు — మన దగ్గర ఒకడున్నాడు, వాడు చిటికెలో చేస్తాడు! '
                         'అరే సాంబా... రారా ఇటు!', style=CRISP)
t('C01-03', 'S', RIV, 'ఆ... ఏంట్రా అంటున్నావు? క్యాలెండర్ డిజైనింగ్ ఏదో ఇష్యూ ఉందట, రెండు వేల రూపాయలు అడుగుతున్నారట కదా? ఒరేయ్ బాబూ, నేను చెప్తాను చూడు — చూసిన తర్వాత అప్పుడు మాట్లాడు! '
                         'ఎందుకు అలా కంగారు పడిపోతావు?', style=CRISP + '; burst in confidently')
t('C01-04', 'A', PLAY, 'నువ్వా? ఫోన్‌లో క్యాలెండర్ డిజైనా? ఇది పనికిరాదురా, ఫోన్‌లో అసలు అవ్వదు!', style=CRISP)
t('C01-05', 'S', RIV, 'ఒరేయ్ నీతో వాదించడం ఎందుకురా — నేనే లైవ్‌లో ఇక్కడే చేసి చూపిస్తా చూడు!', style=CRISP)
t('C01-06', 'H', ANC, 'చూడండి, ఈ ఫోన్‌లోనే పిక్సెల్ ల్యాబ్‌తో ఈ క్యాలెండర్ ఎడిట్ చేసి చూపిస్తా. మూడు పరీక్షలు, ప్రతిదీ లైవ్‌లో కనిపిస్తేనే పాస్!')

# ------------------------------------------------------------------ block 2: ZIP -> six PLP files
t('C02-01', 'A', PLAY, 'ఏంట్రా బాబూ ఇది? జిప్ నొక్కాను, క్యాలెండర్ రాలేదు! చెప్పానా, ఇది ఫోన్‌లో అవ్వదని!')
t('C02-02', 'S', RIV, 'ఆగు ఆగు ఆగు! జిప్ అంటే తాళం వేసిన పెట్టెరా. పెట్టె మూత మీద కూర్చుని ఊపితే లోపలి క్యాలెండర్ ఎలా వస్తుంది?')
t('C02-03', 'B', EMP, 'కంగారు వద్దు రా. తాళం ఎలా తీయాలో చూద్దాం, నేనున్నాగా!')
t('C02-04', 'H', ANC, 'జెడ్ ఆర్కైవర్ తెరిచి, జిప్ ఫైల్ మీద నొక్కండి. ఎక్స్‌ట్రాక్ట్ నొక్కితే చాలు, ఆరు పి ఎల్ పి ఫైల్స్ వచ్చేస్తాయి. బటన్ పేరు కొంచెం వేరుగా ఉన్నా, అదే నొక్కండి.')
# ------------------------------------------------------------------ block 3: open the .plp inside the app
t('C03-01', 'A', PLAY, 'ఆరు ఫైల్స్ వచ్చేశాయ్ రా! ఇక ఒక్కటి నొక్కితే చాలు, పని అయిపోతుంది కదా?')
t('C03-02', 'S', RIV, 'నొక్కితే అవ్వదురా తింగరోడా! ఫైల్ మీద కాదు, యాప్ లోపలికి వెళ్లి ఓపెన్ చేయాలి. ఒక్క నిమిషం వినురా!')
t('C03-03', 'A', PLAY, 'ఓహో! తాళం చెవి యాప్ దగ్గరే ఉందన్నమాట! ఇంత సులువా!')
t('C03-04', 'H', ANC, 'పిక్సెల్ ల్యాబ్ తెరిచి, ప్రాజెక్ట్ ఓపెన్ నొక్కి, జనవరి ఫిబ్రవరి ఫైల్ ఎంచుకోండి. లోడ్ అవ్వనివ్వండి. ఇదే మొదటి పరీక్ష: ప్రాజెక్ట్ ఓపెన్ అయిందా చూడండి.')
# ------------------------------------------------------------------ block 4: layers panel (female strict interference)
t('C04-01', 'A', PLAY, 'నాకు తెలుసురా! తేదీల మీదే నొక్కి, అక్కడే మా చర్చి పేరు టైప్ చేసేస్తా!')
t('C04-02', 'F', FEM, 'ఆగండి ఆగండి! కాన్వాస్ మీద తేదీలను నొక్కితే అవి కదిలిపోతాయి, నెలంతా గందరగోళం! ముందు లేయర్స్ ప్యానెల్ తెరవండి!', 'STRICT')
t('C04-03', 'S', RIV, 'అదే కదా మేడమ్ నేను చెప్పేది! కాన్వాస్ మీద కాదురా, ప్యానెల్‌లో ఎంచుకో!')
t('C04-04', 'H', ANC, 'లేయర్స్ ప్యానెల్ తెరవండి. ప్రతి లేయర్ పక్కన లాక్ గుర్తు ఉంటుంది. లేయర్లు రెండు వందలకు పైగా ఉన్నా, మార్చాల్సినవి కొన్నే. పైన ఉన్న ఆర్ట్‌వర్క్ లాంటివి లాక్ చేసి, మార్చాల్సిన లేయర్‌ను ప్యానెల్‌లోనే ఎంచుకోండి.')
# ------------------------------------------------------------------ block 5: names and contact; the dates stay; the signature catchphrase (#17)
t('C05-01', 'A', PLAY, 'లాక్ చేసేశా! ఇక పేర్లు, నంబర్ మార్చేస్తా. తేదీలు కదిలితే నీదే బాధ్యత, సరేనా?')
t('C05-02', 'S', RIV, 'కదిలితే టీ కొనిపెడతా, పో! కానీ ప్రతి పేరు ఒక్కో లేయర్ రా బాబూ, విడివిడిగా ఎంచుకుని టైప్ చెయ్యి!')
t('C05-03', 'A', RIV, 'పందెం! ఓయ్ సాంబా... ఆ... రాసుకోరా! తేదీలు కదిలితే టీ, సమోసా కూడా నీ ఖాతాలో!', style='loud, cocky and playful, calling out to a friend to note the bet down')
t('C05-04', 'H', ANC, 'లేయర్స్ ప్యానెల్‌లో చర్చి పేరు లేయర్ ఎంచుకుని టైప్ చేయండి; మధ్య బాక్స్‌లో ఒకటి, ఫుటర్‌లో ఒకటి, రెండూ మార్చండి. పాస్టర్ పేరు, చిరునామా, ఫోన్ నంబర్ కూడా విడివిడిగా. ఇవి నమూనా వివరాలే. రెండో పరీక్ష: తేదీలు కదలలేదు కదా? కదిలితే అన్‌డూ నొక్కండి.')
# ------------------------------------------------------------------ block 6: Telugu font, size, readability, reading-reference disclosure
t('C06-01', 'A', PLAY, 'ఫాంట్ మారిస్తే ఏమవుతుందిరా? అక్షరాలు బాక్స్‌లో పట్టకపోతే ఏం చేయాలి?')
t('C06-02', 'S', RIV, 'పట్టకపోతే సైజు కొంచెం తగ్గించు! రంగు కూడా చూడు, పసుపు మీద తెలుపు రాస్తే ఎవడికి కనిపిస్తుందిరా?')
t('C06-03', 'B', EMP, 'ప్రింట్ చేశాక దూరం నుంచి కూడా చదవగలగాలి, అదే ముఖ్యం.')
t('C06-04', 'H', ANC, 'తెలుగు ఫాంట్ ఎంచుకుని, సైజు, రంగు మార్చండి; అక్షరాలు బాక్స్‌లో స్పష్టంగా కనిపించాలి. బైబిల్ రీడింగ్స్ వివరాలు కేథలిక్ గ్యాలరీ పట్టిక నుంచి తీసుకున్నవి, మూలం షీట్ కింద ఉంది; మీ చర్చి పద్ధతి వేరైతే ప్రింట్ ముందు సరిచూసుకోండి.')
# ------------------------------------------------------------------ block 7: approved church photo (female witty)
t('C07-01', 'A', PLAY, 'చర్చి పేరు మార్చేశా. ఇప్పుడు ఫొటో పెడితే తేదీలన్నీ కదిలిపోతాయేమో రా!')
t('C07-02', 'F', FEM, 'ఫొటో తేదీల మీద కూర్చుంటే లెక్కలే తప్పుతాయి సార్! మధ్య బాక్స్‌లో కూర్చోబెట్టండి, క్యాలెండర్ నవ్వుతుంది!', 'WITTY')
t('C07-03', 'S', RIV, 'ఇది పనికిరాదురా అన్నావు కదా? ఇప్పుడు చూడు, ఫొటో సరైన చోటే ఎలా కూర్చుందో!')
t('C07-04', 'H', ANC, 'గ్యాలరీ నుంచి మీ చర్చి ఫొటో ఎంచుకోండి; అది మీ సొంతదైనా కావాలి, వాడే హక్కు మీకు ఉండాలి. ఫొటోని మధ్య బాక్స్‌లో మాత్రమే పెట్టి, క్రాప్, రీసైజ్‌తో సరిగ్గా కూర్చోబెట్టండి. తేదీలు కనిపించేలా చూడండి.')
# ------------------------------------------------------------------ block 8: duplicate the project, swap the header artwork
t('C08-01', 'A', PLAY, 'పైన ఆర్ట్‌వర్క్ బాగుంది, కానీ ఇంకో బొమ్మ కావాలంటే మళ్లీ మొత్తం చేయాలా? అయ్యయ్యో!')
t('C08-02', 'S', RIV, 'మళ్లీ చేయడమా! ఆర్ట్‌వర్క్ ఒక్క లేయర్ రా బాబూ! ముందు కాపీ తీసుకో, కాపీలో మార్చు, అసలు ఫైల్ సేఫ్!')
t('C08-03', 'A', PLAY, 'అబ్బా! నేను మొదటి నుంచి చేసేద్దామనుకున్నానురా!')
t('C08-04', 'H', ANC, 'ప్రాజెక్ట్‌ను కొత్త పేరుతో సేవ్ చేసి కాపీ తీసుకోండి. హెడర్ ఆర్ట్‌వర్క్ లేయర్ లాక్ తీసి, రెండుకు ఒకటి నిష్పత్తి ఉన్న బొమ్మతో మార్చండి. టైటిల్, సంవత్సరం ఆ బొమ్మలోనే ఉంటాయి, కాబట్టి సరైన సంవత్సరం చూసుకోండి.')
# ------------------------------------------------------------------ block 9: save as project, close, reopen
t('C09-01', 'A', PLAY, 'అయిపోయింది రా! ఇక ఈ యాప్ మూసేస్తున్నా!')
t('C09-02', 'S', RIV, 'అరేయ్ అరేయ్ ఆగరా! సేవ్ యాస్ ప్రాజెక్ట్ చేశావా? మూసేసి, మళ్లీ తెరిచి చూస్తేనే అసలు పరీక్ష!')
t('C09-03', 'A', PLAY, 'చేశానురా... అనుకుంటున్నా! చూద్దాం ఏమవుతుందో!')
t('C09-04', 'H', ANC, 'సేవ్ గుర్తు నొక్కి, సేవ్ యాస్ ప్రాజెక్ట్ ఎంచుకోండి. యాప్ మూసేసి, మళ్లీ తెరిచి, మై ప్రాజెక్ట్స్ నుంచి ఓపెన్ చేయండి. పేరు, ఫొటో, తేదీలు అలాగే ఉన్నాయా? ఇదే మూడో పరీక్ష.')
# ------------------------------------------------------------------ block 10: PNG export, real pixel size (female strict)
t('C10-01', 'A', PLAY, 'నాలుగు రెట్లు జూమ్ చేస్తే చిన్న ఇమేజ్ కూడా ఫోర్ కె అవుతుంది కదరా?')
t('C10-02', 'F', FEM, 'జూమ్ చేసిన ఫొటోని ప్రింట్ షాపులో వెనక్కి పంపేస్తారు! అసలు కొలతలు ఫైల్ ఇన్ఫోలో చూడండి!', 'STRICT')
t('C10-03', 'S', RIV, 'చూశావా? నేను చెప్పడం కాదు రా, కొలతలు లైవ్‌లోనే చూద్దాం!')
t('C10-04', 'H', ANC, 'సేవ్ యాస్ ఇమేజ్ నొక్కి, ఫార్మాట్ పి ఎన్ జి ఎంచుకోండి. ఈ షీట్ నాలుగు వేల ఐదు వందల బై ఆరు వేల పిక్సెల్స్, మూడు వందల డి పి ఐ వద్ద పదిహేను బై ఇరవై అంగుళాల ప్రింట్. యాప్ చూపే కొలతలు వేరైతే, ఫైల్ ఇన్ఫోలో అసలు కొలతలు చూడండి.')
# ------------------------------------------------------------------ block 11: six designs on one phone (female shop owner)
t('C11-01', 'F', FEM, 'ఆరు డిజైన్లూ ఫోన్‌లోనే చూసేశానండి! మా చర్చి కమిటీకి ఇవి చూపించొచ్చా?', 'SHOP')
t('C11-02', 'A', PLAY, 'ఇప్పుడు ఆరు డిజైన్లూ నా ఫోన్‌లోనే ఉన్నాయి! ఇంకా ఇది పనికిరాదంటావా రా?')
t('C11-03', 'S', RIV, 'ఇప్పుడెవరన్నారు పనికిరాదని? పద, ఆరు షీట్లూ ఒక్కొక్కటి చూద్దాం!')
t('C11-04', 'H', ANC, 'ఆరు షీట్లు: జనవరి ఫిబ్రవరిలో యేసు బాప్తిస్మం, మార్చి ఏప్రిల్‌లో ఖాళీ సమాధి, మే జూన్‌లో పెంతెకొస్తు, జులై ఆగస్టులో మంచి కాపరి, సెప్టెంబర్ అక్టోబర్‌లో ప్రార్థన, నవంబర్ డిసెంబర్‌లో క్రిస్మస్. అన్నిటిలో చర్చి పేరు, చిరునామా మీరే పెట్టుకోవచ్చు.')
# ------------------------------------------------------------------ outro (the bet is settled, the catchphrase comes back)
t('C12-01', 'B', EMP, 'చూశావా? ల్యాప్‌టాప్ లేకుండానే, రెండు వేల రూపాయలు ఇవ్వకుండానే నీ సమస్య తీరిపోయింది!')
t('C12-02', 'A', RIV, 'సరే సరే! ఓయ్ సాంబా... ఆ... రాసుకోరా! టీ, సమోసా నా ఖాతాలో! నేను డిజైనింగ్ వదలట్లేదు, ఆరు షీట్లూ నా ఫోన్‌లోనే ఉన్నాయి!', style='loud, cheerful and proud, calling out to a friend, laughing at himself')
t('C12-03', 'S', RIV, 'అదీ లెక్క! ఇంకెప్పుడైనా ఇది పనికిరాదంటే ఈ వీడియో చూపించు!')
t('C12-04', 'H', ANC, 'ఈ క్యాలెండర్ ఉపయోగపడితే, డిస్క్రిప్షన్‌లోని లింక్ నుంచి ప్రాజెక్ట్ తీసుకోండి. ఏ స్టెప్ బాగా పనిచేసిందో, ఎక్కడ ఇబ్బంది వచ్చిందో కామెంట్‌లో చెప్పండి, నచ్చిన షీట్ నంబర్ కూడా రాయండి. వచ్చే వీడియోలో సంప్రదాయ తెలుగు బ్లాక్ అండ్ వైట్ క్యాలెండర్. అందరికీ క్రిస్మస్, నూతన సంవత్సర శుభాకాంక్షలు!')
t('C12-05', 'H', ANC, 'మీ ఏ ఐ టెక్ యాప్. జై హింద్, జై భారత్!', pad_ms=600)   # 600 ms of silence after the last word

HEAD = {
    'A': '# christian-TTS-A: actor A = USER_CREATOR. SAD_HEARTBROKEN (Enceladus) in the hook, COMEDIC_PLAYFUL (Puck) as the skeptic in the blocks. Telugu letters only.',
    'B': '# christian-TTS-B: actor B = CHITTI. EMPATHY_SUPPORT (Achird) in the hook, the calming lines and the payoff. Telugu letters only.',
    'S': '# christian-TTS-S: actor S = SAMBA, the only CHALLENGING_RIVALRY speaker (Fenrir): the counter-punch in every block. Telugu letters only.',
    'H': '# christian-TTS-H: actor H = anchor, REGULAR_ANCHOR = Charon (locked). Live walkthrough voice-over; UI steps hedge to the version on screen. Telugu letters only.',
    'F': '# christian-TTS-F: actor F = FEMALE_SUPERIOR_OR_COMEDIAN. FEMALE_INTERFERENCE personas: STRICT = Kore, WITTY = Aoede, SHOP = Leda (set per turn in the timeline).',
}

# On-screen helpers per scene (Latin letters only): feature pills and, in demo scenes, which real layers of the .plp the callouts point at.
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


def build():
    scenes = [
        S('S01A', '1A', 'hook', 16, '', ['C01-01'], stage={'pills': ['Rs. 2,000 per design', 'No laptop']}, note='the creator tells the pain at once; no software UI, no tool logo'),
        S('S01B', '1B', 'hook', 10, '', ['C01-02'], stage={'pills': ['Chitti']}, note='Chitti stops him and calls Samba; still no software UI'),
        S('S01C', '1C', 'hook', 18, '', ['C01-03', 'C01-04', 'C01-05'], stage={'pills': ['Samba', 'Live on a phone']}, note='Samba enters; the skeptic line and Samba\'s counter-punch'),
        S('S01D', '1D', 'hook', 9, '3 tests', ['C01-06'], ui=True, stage={'pills': ['3 live tests'], 'highlight': ['page'], 'head': 'pixellab_original'}, note='Charon opens the first live phone scene: first UI frame of the episode'),
    ]
    seq = [
        ('02', ['C02-01', 'C02-02', 'C02-03'], 'C02-04', ['Zip file', 'ZArchiver', '6 PLP files'], ['page'], [('page', 'The zip holds 6 sheets: Jan-Feb ... Nov-Dec')]),
        ('03', ['C03-01', 'C03-02', 'C03-03'], 'C03-04', ['Open inside the app', 'Test 1: it opens'], ['page'], [('page', 'Open the .plp from inside the app')]),
        ('04', ['C04-01', 'C04-02', 'C04-03'], 'C04-04', ['Layers panel', 'Lock what stays'], ['dates', 'header_art'],
         [('dates', '200+ date layers: do not tap them on the canvas'), ('header_art', 'Header art: lock it if you will not change it')]),
        ('05', ['C05-01', 'C05-02', 'C05-03'], 'C05-04', ['Church name', 'Pastor name', 'Address', 'Phone number'],
         ['church_name', 'footer_name', 'pastor_name', 'church_address', 'contact_number', 'footer_strip', 'dates'],
         [('church_name', 'Church name: the middle box'), ('pastor_name', 'Pastor, address, phone: one layer each'), ('footer_name', 'Church name again in the footer'), ('dates', 'Test 2: dates stay put')]),
        ('06', ['C06-01', 'C06-02', 'C06-03'], 'C06-04', ['Telugu font', 'Size', 'Colour contrast'], ['church_name', 'reading_note', 'source_line'],
         [('church_name', 'Font, size, colour: stay inside the box'), ('source_line', 'Reading references come from Catholic Gallery')]),
        ('07', ['C07-01', 'C07-02', 'C07-03'], 'C07-04', ['Church photo', 'Middle box only'], ['photo'], [('photo', 'Photo goes in the middle box only')]),
        ('08', ['C08-01', 'C08-02', 'C08-03'], 'C08-04', ['Save a copy first', 'Header art swap'], ['header_art'], [('header_art', 'One layer, 2:1 picture. Title and year are inside it')]),
        ('09', ['C09-01', 'C09-02', 'C09-03'], 'C09-04', ['Save as project', 'Test 3: reopen'], ['page'], [('page', 'Close the app, reopen, check name, photo and dates')]),
        ('10', ['C10-01', 'C10-02', 'C10-03'], 'C10-04', ['PNG', '4500 x 6000 px', '300 DPI = 15 x 20 in'], ['page'], [('page', 'The real size is in the file info, not in the zoom')]),
        ('11', ['C11-01', 'C11-02', 'C11-03'], 'C11-04', ['6 designs', 'One phone'], ['page'], [('page', 'Six sheets: Jan-Feb ... Nov-Dec')]),
    ]
    caps = {'02': 'CAP-01', '03': 'CAP-02', '04': 'CAP-03', '05': 'CAP-04', '06': 'CAP-05', '07': 'CAP-06', '08': 'CAP-07', '09': 'CAP-08', '10': 'CAP-09', '11': None}
    # the mascot's head shows the tool a block talks about: ZArchiver in block 2, PixelLab in 3-10, otherwise our own mark
    heads = {'02': 'za', **{'%02d' % n: 'pixellab_original' for n in range(3, 11)}}
    titles = {'02': 'Zip to 6 files', '03': 'Test 1', '04': 'Layers', '05': 'Test 2', '06': 'Font and contrast', '07': 'Photo', '08': 'Header art', '09': 'Test 3', '10': 'PNG size', '11': 'Six sheets'}
    for n, sit, demo, pills, highlight, callouts in seq:
        scenes.append(S('S%sS' % n, 'seq' + n, 'situation', 12, titles[n], sit, stage={'pills': pills[:1], **({'head': heads[n]} if n in heads else {})}, note='Situation: skeptic, counter-punch, comeback'))
        scenes.append(S('S%sD' % n, 'seq' + n, 'demo', 16, titles[n], [demo], ui=True,
                        stage={'pills': pills, 'highlight': highlight, 'callouts': [{'target': a, 'text': b} for a, b in callouts], **({'cycle_sheets': True} if n == '11' else {}), **({'head': heads[n]} if n in heads else {})}, cap=caps[n],
                        note='Option demo: Charon over the phone (the real clip once recorded, until then the layout map drawn from the .plp file)'))
    scenes.append(S('S12A', 'payoff', 'payoff', 12, '', ['C12-01', 'C12-02', 'C12-03'], stage={'pills': ['No laptop', 'No Rs. 2,000'], 'action': 'success'}, note='payoff: the creator who quit is back'))
    scenes.append(S('S12B', 'outro', 'outro', 24, 'Next: B&W Panchangam 2027', ['C12-04', 'C12-05'], stage={'pills': ['Comment your sheet number', 'Next: B&W Panchangam 2027']}, note='CTA over the end card (no fake UI)'))
    return {
        'title': 'Telugu Christian Calendar 2027 | Mobile Editing Challenge | 6 Editable PLP Designs',
        'episode': 'christian-2027-standalone', 'language': 'te', 'fps': 60, 'script_version': '1.4.0',
        'cast': {
            # Character Pack V4 (video/docs/character-pack-v4/README.md): the files are looked up under public/characters/v4
            # (assemble.py --characters; fetch-sources.sh makes them from the owner's private pack). A missing file leaves a
            # labelled art slot and is listed in the report: nothing is drawn or invented.
            'A': {'rig': 'USER_CREATOR', 'role': 'AiTechApp Creator (V4 developer: maroon knit sweater), shown as a D03 bust that fits the line',
                  'art_states': {'default': 'v4/developer/actions/explain.png', 'SAD_HEARTBROKEN': 'v4/developer/actions/problem.png',
                                 'COMEDIC_PLAYFUL': 'v4/developer/actions/compare.png', 'CHALLENGING_RIVALRY': 'v4/developer/actions/show_point.png',
                                 'EMPATHY_SUPPORT': 'v4/developer/actions/welcome.png',
                                 **{k: 'v4/developer/actions/%s.png' % k for k in ('welcome', 'show_point', 'success', 'solution', 'step_by_step', 'click_tap', 'call_to_action')}}},
            'B': {'rig': 'CHITTI', 'role': 'Chitti in the story; drawn as the V4 mascot (navy suit): the head shows the tool a block talks about',
                  'head_files': {h: 'v4/mascot/%s_front.png' % h for h in ('sketchware_ai', 'pixellab_original', 'za', 'aitechapp', 'green_pixel_app')},
                  'head_default': 'sketchware_ai'},
            'S': {'rig': 'SAMBA', 'role': 'Samba, the rivalry friend who answers every doubt with a live demo'},
            'F': {'rig': 'FEMALE_SUPERIOR_OR_COMEDIAN', 'role': 'church-committee / print-shop voice and witty comedian'},
            'H': {'rig': None, 'role': 'anchor voice-over (Charon, locked); shown through the phone'},
        },
        'captures': CAP,
        'rules': ['no software UI or tool logo before the end of beat 1C (scene S01D is the first UI frame)',
                  'jokes only about the software and the workflow, never about worship, people or beliefs',
                  'no ripped film / TV audio; no voice imitation; the #17 catchphrase "ఓయ్ సాంబా... ఆ... రాసుకోరా!" is voiced by our own TTS, twice (the bet in block 5, the settled bet in the payoff)',
                  'spoken Telugu, not textbook Telugu: short punchy lines, interjections, callbacks (the tea bet, "ఇది పనికిరాదురా"); only the software and the workflow are the joke',
                  'TTS text is Telugu letters only; app names spelled as they sound; numbers as words',
                  'results are shown only if they happen on the capture; until a clip is recorded the phone shows the layout map drawn from the .plp file, labelled as such'],
        'scenes': scenes,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=str(Path(__file__).resolve().parents[2] / 'scripts'))
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    for actor in 'ABHFS':
        body = '\n\n'.join('%s\n%s' % (i, v['text']) for i, v in T.items() if v['actor'] == actor)
        (out / ('christian-TTS-%s.txt' % actor)).write_text(HEAD[actor] + '\n\n' + body + '\n', encoding='utf-8')
    (out / 'christian-timeline.json').write_text(json.dumps(build(), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('wrote %d turns, %d scenes -> %s' % (len(T), len(build()['scenes']), out))


if __name__ == '__main__':
    main()
