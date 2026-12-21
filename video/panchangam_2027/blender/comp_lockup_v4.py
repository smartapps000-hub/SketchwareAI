import numpy as np, glob, os
from PIL import Image, ImageFilter
SRC='/tmp/scratch/v4/lock_seq/'
DST='/tmp/scratch/wt_noether/video/public/assets/lockup/'
os.makedirs(DST,exist_ok=True)
for fr in range(281,300):
    t=Image.open(f'{SRC}s_text_{fr}.png').convert('RGBA'); s=Image.open(f'{SRC}s_shadow_{fr}.png').convert('RGBA')
    sa=np.asarray(s)[...,3].astype(np.float32)/255.0
    # keep only a real cast shadow: kill the faint ambient floor, soften, scale to a gentle warm-brown veil
    sa=np.clip((sa-0.06)/0.94,0,1)**1.15*0.27
    # feather the border so the shadow never meets the image edge as a hard line
    h_, w_ = sa.shape; yy, xx = np.mgrid[0:h_, 0:w_]; edge = np.minimum.reduce([xx, w_-1-xx, yy, h_-1-yy]).astype(np.float32)
    sa = sa*np.clip(edge/60.0, 0, 1)**1.5
    sh=Image.fromarray((sa*255).astype('uint8'),'L').filter(ImageFilter.GaussianBlur(9))
    arr=np.zeros((t.size[1],t.size[0],4),np.uint8); arr[...,0]=58; arr[...,1]=34; arr[...,2]=16; arr[...,3]=np.asarray(sh)
    base=Image.fromarray(arr,'RGBA'); base.alpha_composite(t)
    base.save(f'{DST}lockup_{fr}.png',optimize=True)
last=Image.open(f'{DST}lockup_299.png'); last.save('/tmp/scratch/wt_noether/video/public/assets/hero_title_lockup.png')
print('composited',len(glob.glob(DST+'lockup_*.png')))
for fr in (281,290,299):
    im=Image.open(f'{DST}lockup_{fr}.png'); bg=Image.new('RGBA',im.size,(245,240,232,255)); bg.alpha_composite(im); bg.convert('RGB').save(f'/tmp/scratch/v4/lock_test/final_{fr}.png')
