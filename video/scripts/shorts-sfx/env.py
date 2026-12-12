import sys, subprocess, numpy as np
def load(p, sr=48000):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(sr),"-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
for p in sys.argv[1:]:
    x = load(p); hop=480
    n=len(x)//hop; e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)) for i in range(n)])
    db=20*np.log10(e+1e-9); pk=db.max()
    act=np.where(db>pk-40)[0]
    print(p.split('/')[-1], f"len {len(x)/48000:.2f}s peak {20*np.log10(np.abs(x).max()):.1f}dBFS active {act[0]*0.01:.2f}-{act[-1]*0.01:.2f}s")
    # coarse 50ms profile
    prof=[f"{db[i:i+5].max()-pk:.0f}" for i in range(0,min(n,400),5)]
    print("  ", " ".join(prof))
