import sys, json, subprocess, numpy as np
from lib import *            # Example slices + synth helpers (clip2/sfx.py)
B=json.load(open("beats.json")); N=int(10.5*SR)
tracks={k:np.zeros(N) for k in ("tick","hit","stay","out","fx")}
def put(k,x,at,g=1.0):
    i=int(max(0,at)*SR); j=min(N,i+len(x)); tracks[k][i:j]+=g*x[:j-i]
def ps(k,name,at,g=1.0): x,on=slices[name]; put(k,x,at-on,g)
def click(): x=rng.standard_normal(int(0.012*SR))*.6; return x-lp(x,4)
def tick():
    s=t(0.05); x=np.sin(2*np.pi*(1800-900*s/0.05)*s)*np.exp(-s*90)*.5; c=click(); x[:len(c)]+=c*.4; return x
def pad(d):
    s=t(d); env=np.minimum(1,s/0.4)*np.minimum(1,(d-s)/0.35); nz=rng.standard_normal(len(s)); air=(lp(nz,40)-lp(nz,160))*1.5
    return (air+sum(np.sin(2*np.pi*f*s)*.18 for f in (220,277.2,329.6)))*env
words=["laptop","ledu1","pc","ledu2","chethilo","unnadi","okka","phone","mathrame","kani","gurthu","kala","pedda","ayudham","chinna","chaalu"]
for w in words: put("tick",tick(),B[w])
cards=[("laptop","outA"),("chethilo","outC"),("kani","outD"),("kala","outE"),("ayudham","end")]
for a,o in cards:
    put("stay",pad(B[o]-B[a]),B[a])                      # quiet bed while the card is on screen
    if o!="end": put("out",rswell(.35),B[o]-.35,.7); put("out",whoosh(.55),B[o]-.1,1.0)   # OUT swish + transition whoosh (light leak)
put("hit",hit(),B["laptop"],.8); ps("fx","pop",B["laptop"]+.02,.5); ps("fx","pop2",B["pc"]+.02,.5); put("hit",hit(),B["pc"],.5)
put("fx",marker(.30),B["ledu1"]-.02,1.0); put("fx",marker(.26),B["ledu2"]-.02,1.0)          # tip touches = stroke start
put("hit",shimmer(),B["chethilo"]-.05,.9); ps("hit","reveal",B["chethilo"],.6)
put("fx",whoosh(.9),B["phone"]-.95,.7); ps("fx","land",B["phone"],1.0); put("hit",hit(),B["phone"],.45)
put("hit",rswell(.8),B["kani"]-.8,.5); put("hit",shimmer(),B["kani"],.7)
put("hit",hit(),B["kala"],.7); put("hit",braam(1.6),B["pedda"],.45)
ps("fx","flip",B["ayudham"]+.05,.9); put("hit",shimmer(),B["chinna"],.5)
put("hit",hit(),B["chaalu"],1.0); put("hit",braam(1.5),B["chaalu"],.6); put("fx",cym(),B["chaalu"],.55)
lv={"tick":-18,"stay":-26,"out":-8,"hit":-4,"fx":-6}           # peak dBFS per layer before ducking
fx=sum(tracks[k]/max(1e-9,np.abs(tracks[k]).max())*10**(lv[k]/20) for k in tracks)
v=load(sys.argv[2])[:N].astype(float); m=load(sys.argv[3])[:N].astype(float); m[int(10.1*SR):]*=np.linspace(1,0,N-int(10.1*SR))
hop=480; n=N//hop; env=lambda x:np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-12)
ve=env(v); speech=20*np.log10(ve)>-38
g=np.repeat(np.where(speech,10**(-6/20),1.0),hop); g=np.convolve(g,np.ones(2400)/2400,"same"); fx[:len(g)]*=g      # duck 6 dB under speech
def ratio(): fe=env(fx); return 20*np.log10(np.sqrt((fe[speech]**2).mean())/np.sqrt((ve[speech]**2).mean()))
r=ratio()
if r>-12: fx*=10**((-12-r)/20)
print("SFX vs voice in speech: %.1f dB (target <= -12)" % ratio())
mix=v+m+fx; mix/=max(1,np.abs(mix).max())
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-14:TP=-1:LRA=11","-ar","48000","-ac","2","clip_audio.wav"],input=mix.astype(np.float32).tobytes(),check=True)
