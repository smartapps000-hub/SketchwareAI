import sys, os, subprocess, json, hashlib, numpy as np, soundfile as sf
SR=48000; B=sys.argv[1]; T1=B+"/tier1/"; T4=B+"/tier4/"; OUT=B+"/final/"; os.makedirs(OUT,exist_ok=True)
def load(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).astype(np.float64)
def seg(x,a,b): return x[int(a*SR):int(b*SR)].copy()
def trim(x,thr=-50):
    pk=np.abs(x).max(); idx=np.where(np.abs(x)>pk*10**(thr/20))[0]
    return x[max(0,idx[0]-int(0.002*SR)):idx[-1]+1]
def fades(x,a=0.004,b=0.005):
    x=x.copy(); na,nb=int(a*SR),int(b*SR); x[:na]*=np.linspace(0,1,na); x[-nb:]*=np.linspace(1,0,nb); return x
def tailfade(x,sec):
    n=min(len(x),int(sec*SR)); x=x.copy(); x[-n:]*=np.linspace(1,0,n)**2; return x
def norm(x,db=-3.0): return x*10**(db/20)/np.abs(x).max()
def hp(x,fc):
    import scipy.signal as ss; b,a=ss.butter(2,fc/(SR/2),'high'); return ss.lfilter(b,a,x)
def write(name,x,maxlen=1.5):
    x=trim(x); x=x[:int(maxlen*SR)]; x=fades(x); x=norm(x)
    p=OUT+name; sf.write(p,x,SR,subtype="PCM_24")
    print(f"{name}: {len(x)/SR:.3f}s"); return p
paper=load(T1+"oxidvideos-paper-slide-short-478835.mp3")
write("card_entrance_paper_slide.wav", tailfade(seg(paper,0.0,0.62),0.12))
menu=load(T1+"soundshelfstudio-ui-menu-slide-out-516941.mp3")
write("card_entrance_glass_slide_alt.wav", tailfade(seg(menu,0.0,0.75),0.2))
pop=load(T1+"floraphonic-minimal-pop-click-ui-3-198303.mp3")
write("word_pop_tick.wav", seg(pop,0.0,0.12))
shine=load(T1+"benkirb-shine-9-268911.mp3")
write("sparkle_bullet_ting.wav", tailfade(seg(shine,0.0,0.85),0.45))
sw=load(T1+"floraphonic-swing-whoosh-in-room-2-234253.mp3")
write("whoosh_short_025.wav", tailfade(seg(sw,0.03,0.32),0.08))
sw7=load(T1+"universfield-swoosh-07-351043.mp3")
write("whoosh_long_050.wav", tailfade(seg(sw7,0.22,0.78),0.18))
flip=load(T1+"oxidvideos-page-flip-1-178322.mp3")
imp=load(T4+"freesound-427973-soft-impact-hq.mp3")
thud=tailfade(hp(seg(imp,0.78,1.30),40),0.25)
f=seg(flip,1.05,1.75); f=f/np.abs(f).max(); th=thud/np.abs(thud).max()*0.55
n=int(0.62*SR); comp=np.zeros(n+len(th)); comp[:len(f)]+=f; comp[n:n+len(th)]+=th
write("calendar_flip_thud.wav", tailfade(comp,0.15))
write("calendar_flip_only.wav", tailfade(f,0.12))
# CTA drop: thud + bright tail (shine) starting 40 ms later at -10 dB
t2=thud/np.abs(thud).max(); sh=tailfade(seg(shine,0.05,0.9),0.5); sh=sh/np.abs(sh).max()*10**(-10/20)
c=np.zeros(int(0.04*SR)+len(sh)+len(t2)); c[:len(t2)]+=t2; o=int(0.04*SR); c[o:o+len(sh)]+=sh
write("cta_drop_thud_bright.wav", tailfade(c[:int(1.0*SR)],0.3))
# glint: synthesized (own) sine ping + soft inharmonic shimmer, 0.6 s
t=np.arange(int(0.6*SR))/SR
env=(1-np.exp(-t/0.006))*np.exp(-t/0.16)
g=np.sin(2*np.pi*2637*t)*env+0.35*np.sin(2*np.pi*3951*t)*np.exp(-t/0.09)*(1-np.exp(-t/0.004))+0.18*np.sin(2*np.pi*5274*t+0.3)*np.exp(-t/0.06)
rng=np.random.default_rng(7); air=hp(rng.standard_normal(len(t)),6000)*np.exp(-t/0.05)*0.02
write("glint_sine_ping_synth.wav", g+air)
