import subprocess, numpy as np, json, sys
W, H = 640, 360
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-nostdin', '-i', 'video_only.mp4', '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, bufsize=W * H * 8)
prev = None; mean = []; mx = []
n = 0
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    f = np.frombuffer(b, dtype=np.uint8).astype(np.int16)
    if prev is not None:
        d = np.abs(f - prev); mean.append(float(d.mean())); mx.append(int(d.max()))
    else: mean.append(9.0); mx.append(255)
    prev = f; n += 1
mean = np.array(mean); mx = np.array(mx)
np.save('diff_mean.npy', mean); np.save('diff_max.npy', mx)
print('frames', n)
# "frozen" = nothing changes anywhere noticeable: mean diff < 0.02 (of 255) AND at most 6 grey levels anywhere
thr = (mean < 0.02) & (mx <= 6)
runs = []; i = 0
while i < n:
    if thr[i]:
        j = i
        while j < n and thr[j]: j += 1
        runs.append((i, j - 1, round((j - i) / 30, 2))); i = j
    else: i += 1
print('runs of frames with no visible change:', [r for r in runs if r[2] >= 0.3])
print('longest', max(runs, key=lambda r: r[2]) if runs else None)
# softer: mean diff < 0.08
thr2 = mean < 0.08; r2 = []; i = 0
while i < n:
    if thr2[i]:
        j = i
        while j < n and thr2[j]: j += 1
        r2.append((i, j - 1, round((j - i) / 30, 2))); i = j
    else: i += 1
print('soft (<0.08) runs >= 0.8 s:', [r for r in r2 if r[2] >= 0.8])
