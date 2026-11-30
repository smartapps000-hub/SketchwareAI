import sys, glob, json, subprocess, numpy as np
SR=48000; E=sys.argv[1]
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
def cut(a,s,e):
    x=a[int(s*SR):int(e*SR)].astype(float).copy(); k=240; x[:k]*=np.linspace(0,1,k); x[-k:]*=np.linspace(1,0,k); return x
ex=sorted(glob.glob(E+"/*.mp4")); a1,a2,a3=load(ex[0]),load(ex[1]),load(ex[2])
slices={"land":(cut(a1,0.80,1.70),0.29),"reveal":(cut(a1,1.95,2.70),0.17),"flip":(cut(a3,0.95,1.90),0.47),"pop":(cut(a2,1.12,1.42),0.06),"pop2":(cut(a2,2.20,2.50),0.08)}
rng=np.random.default_rng(3); t=lambda s:np.arange(int(round(s*SR)))/SR
def lp(x,k): return np.convolve(x,np.ones(k)/k,"same")
def verb(x,dur=1.4,mix=.35):
    ir=rng.standard_normal(int(dur*SR))*np.exp(-t(dur)*4.5); L=len(x)+len(ir)
    y=np.fft.irfft(np.fft.rfft(x,L)*np.fft.rfft(ir,L),L); y=y/(np.abs(y).max()+1e-9)*np.abs(x).max()
    out=np.zeros(L); out[:len(x)]+=x*(1-mix); return out+y*mix
def boom(d=1.6,f0=70,f1=32): s=t(d); return np.sin(2*np.pi*(f0+(f1-f0)*s/d)*s)*np.exp(-s*3)
def hit(): x=boom(); n=lp(rng.standard_normal(len(x)),30)*np.exp(-np.arange(len(x))/SR*9)*.7; return verb(x+n,1.8,.45)
def marker(d=0.30):
    s=t(d); nz=rng.standard_normal(len(s)); bp=lp(nz,3)-lp(nz,14); am=0.6+0.4*np.sin(2*np.pi*31*s+np.sin(2*np.pi*7*s))
    return bp*am*np.minimum(1,s/0.03)*np.minimum(1,(d-s)/0.06)*2.2
def braam(d=2.2):
    s=t(d); x=sum(np.sign(np.sin(2*np.pi*f*s))*0.25 for f in (55,82.4,110,164.8)); x=lp(x,60)*np.minimum(1,s/0.08)*np.exp(-s*1.1); return verb(x+boom(d,60,35)*.8,2.0,.4)
def whoosh(d=0.5): s=t(d); return lp(rng.standard_normal(len(s)),20)*np.sin(np.pi*s/d)**2*1.6
def rswell(d=1.0): x=rng.standard_normal(len(t(d))); x=(x-lp(x,3))*np.exp(-t(d)*4)*.6; return x[::-1]
def cym(): x=rng.standard_normal(len(t(1.4))); return (x-lp(x,3))*np.exp(-t(1.4)*3)*.5
def shimmer(d=0.9): s=t(d); return sum(np.sin(2*np.pi*f*s) for f in (2093,2637,3136))*np.exp(-s*3.5)*np.minimum(1,s/0.05)*.15
