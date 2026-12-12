import sys, numpy as np, soundfile as sf, scipy.signal as ss, pyloudnorm as pn
SR=48000; BPM=320/3; BEAT=60/BPM; L=64*BEAT  # 36.000 s, 16 bars
N=int(round(L*SR)); TAIL=int(3*SR); t=np.arange(N+TAIL)/SR
rng=np.random.default_rng(2026)
def midi(m): return 440*2**((m-69)/12)
chords=[[45,57,60,64,71],[41,53,57,60,64],[36,48,55,60,64],[43,55,59,62,67]]  # Am(add9) Fmaj7 C G
padL=np.zeros(N+TAIL); padR=np.zeros(N+TAIL); bar=4*BEAT; seglen=4*bar
for k in range(4):
  for rep in range(1):
    s0=k*seglen; i0=int(s0*SR); n=int((seglen+2.5)*SR); tt=np.arange(n)/SR
    env=np.minimum(1,tt/1.8)*np.where(tt<seglen,1,np.exp(-(tt-seglen)/0.8))
    for m in chords[k]:
      f=midi(m); g=0.5 if m<50 else 0.22
      for det,pan in ((-0.07,0.2),(0.07,0.8)):
        ph=rng.uniform(0,2*np.pi); fr=f*2**(det/12)
        w=np.sin(2*np.pi*fr*tt+ph)+0.30*np.sin(2*np.pi*2*fr*tt+ph)+0.12*np.sin(2*np.pi*3*fr*tt)
        w*=env*g*(1+0.08*np.sin(2*np.pi*0.23*tt+ph))
        j=min(len(padL),i0+n); padL[i0:j]+=w[:j-i0]*(1-pan); padR[i0:j]+=w[:j-i0]*pan
b,a=ss.butter(2,1400/(SR/2)); padL=ss.lfilter(b,a,padL); padR=ss.lfilter(b,a,padR)
# soft pulse: sub thump on beats (no click), quiet filtered pluck on eighths (chord root +12/+19)
pulse=np.zeros(N+TAIL)
for i in range(128):
  st=i*BEAT/2; i0=int(st*SR); k=int(st//seglen)%4; n=int(0.45*SR); tt=np.arange(n)/SR
  root=chords[k][0]
  if i%2==0:
    th=np.sin(2*np.pi*(55*np.exp(-tt/0.08)+midi(root+12)*0)*tt)*0  # placeholder
    f0=midi(root); th=np.sin(2*np.pi*f0*tt)*(1-np.exp(-tt/0.008))*np.exp(-tt/0.18)*0.55
    pulse[i0:i0+n]+=th
  m=chords[k][0]+(24 if (i//2)%2==0 else 31)
  pl=np.sin(2*np.pi*midi(m)*tt)*(1-np.exp(-tt/0.004))*np.exp(-tt/0.12)*0.12
  pulse[i0:i0+n]+=pl
b,a=ss.butter(2,2500/(SR/2)); pulse=ss.lfilter(b,a,pulse)
L_=padL*0.5+pulse; R_=padR*0.5+pulse
# wrap the tail into the start => seamless loop
for ch in (L_,R_): ch[:TAIL]+=ch[N:N+TAIL]
st=np.stack([L_[:N],R_[:N]],1)
F=np.fft.rfft(st,axis=0); fq=np.fft.rfftfreq(N,1/SR); F*=(1/np.sqrt(1+(35/np.maximum(fq,1e-3))**4))[:,None]; st=np.fft.irfft(F,n=N,axis=0)
m=pn.Meter(SR); st*=10**((-20-m.integrated_loudness(st))/20)
pk=20*np.log10(np.abs(st).max()); print("len",N/SR,"LUFS",round(m.integrated_loudness(st),2),"peak dBFS",round(pk,2))
d=np.abs(np.diff(st,axis=0)).max(); jump=np.abs(st[0]-st[-1]).max(); print("loop seam step",round(jump,5),"max in-file step",round(d,5))
sf.write(sys.argv[1],st,SR,subtype="PCM_24")
