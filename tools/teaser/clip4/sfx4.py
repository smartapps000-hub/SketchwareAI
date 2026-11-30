import sys, json, subprocess, numpy as np
from lib import *                                   # Example slices + synth helpers (clip2)
EL=sys.argv[4]; B=json.load(open("beats.json")); N=int(10.5*SR)
def mp3(f): return load(EL+"/"+f).astype(float)
def fit(x,d): x=x[:int(d*SR)].copy(); k=min(len(x)//4,int(.03*SR)); x[-k:]*=np.linspace(1,0,k); return x
v=load(sys.argv[2])[:N].astype(float); m=load(sys.argv[3])[:N].astype(float); m[int(10.1*SR):]*=np.linspace(1,0,N-int(10.1*SR))
hop=480; n=N//hop; env=lambda x:np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-12); ve=env(v); speech=20*np.log10(ve)>-38
vpk=np.abs(v).max(); db=lambda x:20*np.log10(max(x,1e-9))
def rms(x,a,b): s=x[int(a*SR):int(b*SR)]; return np.sqrt((s**2).mean()+1e-12)
fx=np.zeros(N); cues=[]
def cue(name,x,at,mode,val):
    x=x/max(1e-9,np.abs(x).max()); i=int(max(0,at)*SR); j=min(N,i+len(x)); seg=x[:j-i]
    if mode=="peak": g=vpk*10**(val/20)                      # peak relative to the voice's peak
    else:                                                   # window RMS relative to the voice in the same window
        vw=rms(v,at,at+len(seg)/SR); vw=vw if vw>1e-4 else np.sqrt((v[np.repeat(speech,hop)[:N]]**2).mean())
        g=vw*10**(val/20)/max(1e-9,np.sqrt((seg**2).mean()))
    fx[i:j]+=g*seg; cues.append((name,at,len(seg)/SR))
tick=lambda:(lambda s:np.sin(2*np.pi*(1800-900*s/0.05)*s)*np.exp(-s*90))(t(0.05))
def flutter(d=1.2): s=t(d); nz=rng.standard_normal(len(s)); return (lp(nz,6)-lp(nz,30))*(0.5+0.5*np.sign(np.sin(2*np.pi*11*s)))*np.sin(np.pi*s/d)
slam,wh1,wh2=mp3("slam1.mp3"),mp3("whoosh1.mp3"),mp3("whoosh2.mp3")
cue("slam  Laptop",slam,B["laptop"]+.02,"peak",-2); cue("marker strike 1",fit(mp3("marker3.mp3"),.36),B["ledu1"]-.02,"rms",-4)
cue("slam  PC",slam,B["pc"],"peak",-5); cue("marker strike 2",fit(mp3("marker2.mp3"),.32),B["ledu2"]-.02,"rms",-4)
cue("whoosh out A",wh1,B["outA"]-.12,"peak",-6); cue("shimmer Chethilo",shimmer(),B["chethilo"]+.12,"peak",-12)
cue("flutter birds",flutter(),2.4,"peak",-16); cue("tick unnadi",tick(),B["unnadi"]-.06,"peak",-14)
cue("tick okka",tick(),B["okka"]-.06,"peak",-14); cue("whoosh phone rise",wh2,B["phone"]-.7,"peak",-8)
x,on=slices["land"]; cue("land (Example 1)",x,B["phone"]-on,"peak",-5); cue("slam  phone",slam,B["phone"]-.06,"peak",-3)
cue("tick mathrame",tick(),B["mathrame"]-.08,"peak",-14); cue("whoosh out C",wh2,B["outC"]-.12,"peak",-6)
cue("shimmer Kani",shimmer(),B["kani"]+.12,"peak",-12); cue("slam  gurthu",slam,B["gurthu"]-.06,"peak",-8)
cue("whoosh out D",wh1,B["outD"]-.12,"peak",-6); cue("slam  kala",slam,B["kala"]+.08,"peak",-3); cue("swell shadow",braam(1.6),B["kala"]+.3,"peak",-7)
cue("tick pedda",tick(),B["pedda"]-.06,"peak",-14); cue("whoosh out E",wh2,B["outE"]-.12,"peak",-6)
cue("tick aayudham",tick(),B["ayudham"]+.1,"peak",-14); cue("tick chinna",tick(),B["chinna"]-.06,"peak",-14)
cue("slam  chaalu!",slam,B["chaalu"]-.06,"peak",-1); cue("braam chaalu!",braam(1.5),B["chaalu"]-.06,"peak",-6); cue("cymbal chaalu!",cym(),B["chaalu"]-.06,"peak",-10)
g=np.repeat(np.where(speech,10**(-6/20),1.0),hop); g=np.convolve(g,np.ones(2400)/2400,"same"); m[:len(g)]*=g     # duck only the music
mix=v+m+fx; pk=np.abs(mix).max(); mix/=max(1,pk)
print(f"{'cue':22s} {'time':>5s} {'cue rms':>8s} {'voice rms':>9s} {'diff':>6s}")
for name,at,d in cues:
    w=min(d,.4); c=rms(fx,at,at+w); vv=rms(v,at,at+w); print(f"{name:22s} {at:5.2f} {db(c):8.1f} {db(vv):9.1f} {db(c)-db(vv):6.1f}")
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-14:TP=-1:LRA=11","-ar","48000","-ac","2","clip_audio.wav"],input=mix.astype(np.float32).tobytes(),check=True)
