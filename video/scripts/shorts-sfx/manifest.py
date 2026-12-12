import sys, os, json, hashlib, numpy as np, soundfile as sf
B=sys.argv[1]; F=B+"/final/"; D="2026-12-12"
PXL={"name":"Pixabay Content License","url":"https://pixabay.com/service/license-summary/","full":"https://pixabay.com/service/terms/"}
CC0={"name":"Creative Commons 0 (CC0 1.0 Universal, public domain dedication)","url":"https://creativecommons.org/publicdomain/zero/1.0/"}
OWN={"name":"Own work (synthesized in numpy by this pipeline; no third-party audio)","url":None}
def px(title,user,url,local): return {"title":title,"author":user,"page":url,"licence":PXL,"local_source":"smartapps000-hub/Telugu-voice-apk@53ff695:sources/sfx/master-sfx-library/"+local}
src={
 "paper":px("Paper slide - Short","OxidVideos (pixabay.com/users/oxidvideos-37598254)","https://pixabay.com/sound-effects/film-special-effects-paper-slide-short-478835/","Foley & Mechanical/oxidvideos-paper-slide-short-478835.mp3"),
 "menu":px("UI Menu Slide Out","SoundShelfStudio","https://pixabay.com/sound-effects/film-special-effects-ui-menu-slide-out-516941/","UI Sounds/soundshelfstudio-ui-menu-slide-out-516941.mp3"),
 "pop":px("Minimal Pop Click UI 3","floraphonic","https://pixabay.com/sound-effects/film-special-effects-minimal-pop-click-ui-3-198303/","Pops & Bubbles/floraphonic-minimal-pop-click-ui-3-198303.mp3"),
 "shine":px("Shine 9","BenKirb","https://pixabay.com/sound-effects/film-special-effects-shine-9-268911/","UI Sounds/benkirb-shine-9-268911.mp3"),
 "swing":px("Swing Whoosh In Room 2","floraphonic","https://pixabay.com/sound-effects/film-special-effects-swing-whoosh-in-room-2-234253/","Whooshes & Swishes/floraphonic-swing-whoosh-in-room-2-234253.mp3"),
 "sw7":px("Swoosh 07","Universfield","https://pixabay.com/sound-effects/film-special-effects-swoosh-07-351043/","Whooshes & Swishes/universfield-swoosh-07-351043.mp3"),
 "flip":px("Page flip 1","OxidVideos","https://pixabay.com/sound-effects/film-special-effects-page-flip-1-178322/","Foley & Mechanical/oxidvideos-page-flip-1-178322.mp3"),
 "thud":{"title":"soft impact.wav","author":"lipalearning (freesound.org/people/lipalearning)","page":"https://freesound.org/people/lipalearning/sounds/427973/","licence":CC0,"local_source":"HQ preview https://cdn.freesound.org/previews/427/427973_4687265-hq.mp3 (segment 0.78-1.30 s, 40 Hz high-pass)"},
}
rows=[
 ("card_entrance_paper_slide.wav","card entrance (soft paper slide)",1,["paper"],""),
 ("card_entrance_glass_slide_alt.wav","card entrance, alternative (glassy UI slide)",1,["menu"],""),
 ("word_pop_tick.wav","kinetic word pop (short pop/tick)",1,["pop"],"69 ms; use at -24..-28 dB under voice, not on every word (<=3 SFX / 10 s rule)"),
 ("sparkle_bullet_ting.wav","sparkle-bullet reveal (tiny chime)",1,["shine"],"head 0.85 s of an 8.1 s sparkle, tail faded"),
 ("whoosh_short_025.wav","scene zoom/push transition, short (~0.25 s)",1,["swing"],"lead ~0.08 s before the cut"),
 ("whoosh_long_050.wav","scene zoom/push transition, long (~0.5 s)",1,["sw7"],"peak at ~0.23 s: place peak on the cut"),
 ("calendar_flip_thud.wav","printed-calendar flip + soft thud (2 s opening hook)",1,["flip","thud"],"composite: page flip 1.05-1.75 s of the source + thud at 0.62 s, -5 dB"),
 ("calendar_flip_only.wav","printed-calendar flip without thud",1,["flip"],""),
 ("cta_drop_thud_bright.wav","CTA drop (small impact + bright tail)",1,["thud","shine"],"composite: thud + Shine 9 head 40 ms later at -10 dB"),
 ("glint_sine_ping_synth.wav","rim-light glint sweep (very quiet sine ping)",0,[],"2637/3951/5274 Hz partials + 6 kHz air; mix at -30 dB or lower"),
 ("bed_synth_106bpm_36s_loop.wav","quiet bed / BGM",0,[],"106.67 BPM, 16 bars = 36.000 s exactly, seamless loop (circular filtering, seam step 0.0025), stereo, file at -20 LUFS / -8.3 dBFS peak; mix target ~-26 LUFS under voice"),
]
import pyloudnorm as pn
out=[]
for fn,trig,tier,keys,notes in rows:
  p=F+fn; x,sr=sf.read(p); info=sf.info(p)
  pk=20*np.log10(np.abs(x).max())
  e={"file":fn,"path":os.path.abspath(p),"trigger":trig,"tier":tier if tier else "own synthesis (copyright-safe by construction)",
     "sources":[src[k] for k in keys] if keys else [{"title":"synthesized","author":"AiTechApp pipeline (tools/build.py / tools/bed.py)","page":None,"licence":OWN}],
     "retrieved":D,"verified":True,"duration_s":round(info.duration,3),"sample_rate":info.samplerate,"channels":info.channels,"subtype":info.subtype,
     "peak_dbfs":round(pk,2),"notes":notes,"sha256":hashlib.sha256(open(p,'rb').read()).hexdigest()}
  out.append(e)
json.dump({"generated":D,"pack":"AiTechApp Shorts SFX (Rule Q rebuild)","licence_check_wording":{
  "pixabay":"Pixabay page footer: 'Free for use under the Pixabay Content License'; summary: use for free, no attribution, may modify; prohibited: standalone resale/redistribution, trademarks in commercial goods, misleading/illegal use (read 2026-12-12 via firecrawl; pixabay.com returns 403 to curl from the session).",
  "freesound":"Freesound sound page shows 'Creative Commons 0' with link creativecommons.org/publicdomain/zero/1.0/ (read 2026-12-12 by curl)."},
  "files":out},open(B+"/SFX-LICENCE-MANIFEST.json","w"),indent=1,ensure_ascii=False)
for e in out: print(e["file"],e["duration_s"],e["peak_dbfs"],e["channels"],e["subtype"],e["sha256"][:12])
