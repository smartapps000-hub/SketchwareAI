import numpy as np, json, os, sys
from PIL import Image
SP='/tmp/scratch/'
OUT=SP+'wt_noether/video/public/calendar/asm/'
os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT): os.remove(OUT+f)
S=0.112; DW,DH=504,672
g=np.asarray(Image.open(SP+'png_in/01_January_2027_BW.png').convert('L')); H,W=g.shape
ink=(255-g).astype(np.float32)
pid=np.load(SP+'v5/pid.npy'); keys=json.load(open(SP+'v5/pid_keys.json'))
def wmat(n_out,n_in,s):
    M=np.zeros((n_out,n_in),np.float32)
    for i in range(n_out):
        a=i/s; b=(i+1)/s
        x0=int(np.floor(a)); x1=min(n_in,int(np.ceil(b)))
        for x in range(x0,x1):
            M[i,x]=(min(b,x+1)-max(a,x))*s
    return M
# --- flat tints under text: weekday boxes (ink 7) and the SUN-row date cells (ink 9) belong to their box piece, so a box that has arrived shows its tint
#     with NO text-shaped hole in it; the text piece carries only what is darker than the tint (additive: tint + glyph = the real pixel)
ROWS=[(1500,2051),(2051,2601),(2601,3151),(3151,3701),(3701,4251),(4251,4801),(4801,5350)]
COLS=[(179,875),(875,1555),(1555,2244),(2244,2934),(2934,3624),(3624,4318)]
fillK=np.full((H,W),-1,np.int16); fillF=np.zeros((H,W),np.float32)
for r,(ya,yb) in enumerate(ROWS):
    xa,xb=COLS[0]; fillK[ya:yb,xa:xb]=keys.index('wd_%d'%r); fillF[ya:yb,xa:xb]=7
for c in range(1,6):
    ya,yb=ROWS[0]; xa,xb=COLS[c]; fillK[ya:yb,xa:xb]=keys.index('d_0_%d'%c); fillF[ya:yb,xa:xb]=9
own=(pid>=0)
tm=own&(fillK>=0)&(pid!=fillK)
fp=np.where(tm,np.minimum(ink,fillF),0).astype(np.float32)
adj=(ink-fp).astype(np.float32)
print('tint split px',int(tm.sum()),'tint ink moved',float(fp.sum()))
Wx=wmat(DW,W,S); Wy=wmat(DH,H,S)
print('row sums',Wx.sum(1).min(),Wx.sum(1).max(),Wy.sum(1).min(),Wy.sum(1).max())
ref=(Wy@ink@Wx.T)/255.0          # float coverage 0..1, DH x DW
np.save(SP+'v5/ref_cov.npy',ref)
# PIL BOX sanity
pil=np.asarray(Image.fromarray(g).resize((DW,DH),Image.BOX)).astype(np.float32)
print('ref vs PIL BOX (grey levels): max',np.abs((255-ref*255)-pil).max(),'mean',np.abs((255-ref*255)-pil).mean())
# piece meta
STEP={'border':1,'header_frame':2,'weekday_box':2,'festival_box':2,'date_cell':3,'icon':4,'date_text':5,'weekday_text':5,'festival_text':5,'footer':6,'header':7}
def meta(k):
    if k.startswith('b_'): return 'border'
    if k in('strip_box','hbox_l_frame','hbox_c_frame','hbox_r_frame'): return 'header_frame'
    if k.startswith('wd_'): return 'weekday_box'
    if k=='fest': return 'festival_box'
    if k.startswith('d_'): return 'date_cell'
    if k.startswith('ic_'): return 'icon'
    if k.startswith('dt_'): return 'date_text'
    if k.startswith('wt_'): return 'weekday_text'
    if k=='ft': return 'festival_text'
    if k.startswith('f_'): return 'footer'
    if k.startswith('h_'): return 'header'
    raise Exception(k)
Sf=np.zeros((DH,DW),np.float64); Sr=np.zeros((DH,DW),np.int32)
pieces=[]; tot_px=0
for ki,k in enumerate(keys):
    msk_all=(pid==ki)|((fillK==ki)&tm)
    ys,xs=np.nonzero(msk_all)
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    cx0=int(np.floor(x0*S)); cx1=min(DW,int(np.ceil(x1*S))+1); cy0=int(np.floor(y0*S)); cy1=min(DH,int(np.ceil(y1*S))+1)
    m=(pid[y0:y1,x0:x1]==ki)
    im=adj[y0:y1,x0:x1]*m+fp[y0:y1,x0:x1]*(((fillK[y0:y1,x0:x1]==ki)&tm[y0:y1,x0:x1]))
    a=(Wy[cy0:cy1,y0:y1]@im@Wx[cx0:cx1,x0:x1].T)/255.0
    Sf_w=Sf[cy0:cy1,cx0:cx1]; new=Sf_w+a
    rnew=np.rint(new*255).astype(np.int32); sp=rnew-Sr[cy0:cy1,cx0:cx1]
    assert sp.min()>=0 and sp.max()<=255,(k,sp.min(),sp.max())
    Sf[cy0:cy1,cx0:cx1]=new; Sr[cy0:cy1,cx0:cx1]=rnew
    # trim sprite to non-zero
    nz=np.argwhere(sp>0)
    if len(nz)==0: print('EMPTY',k); continue
    ty0,tx0=nz.min(0); ty1,tx1=nz.max(0)+1
    sp=sp[ty0:ty1,tx0:tx1]; L=cx0+tx0; T=cy0+ty0
    rgba=np.zeros(sp.shape+(4,),np.uint8); rgba[...,:3]=255; rgba[...,3]=sp.astype(np.uint8)
    Image.fromarray(rgba,'RGBA').save(OUT+k+'.png',optimize=True)
    kind=meta(k)
    pieces.append(dict(key=k,kind=kind,step=STEP[kind],rect=[int(L),int(T),int(sp.shape[1]),int(sp.shape[0])],
        full=[int(x0),int(y0),int(x1),int(y1)],ink=int(len(ys))))
    tot_px+=len(ys)
json.dump(dict(scale=S,w=DW,h=DH,pieces=pieces),open(OUT+'pieces.json','w'),indent=0)
# verification: sum of all sprites vs ref
tot=np.zeros((DH,DW),np.int32)
for p in pieces:
    im=np.asarray(Image.open(OUT+p['key']+'.png'))[...,3].astype(np.int32)
    L,T,w,h=p['rect']; tot[T:T+h,L:L+w]+=im
refr=np.rint(ref*255).astype(np.int32)
print('sum sprites vs round(ref*255): max abs',np.abs(tot-refr).max(),'nonzero',int((tot!=refr).sum()))
rec=np.clip(255-tot,0,255).astype(np.uint8)
print('recomposed (white paper, black ink) vs PIL BOX original grey: max',np.abs(rec.astype(int)-pil.astype(int)).max(),'mean',np.abs(rec.astype(int)-pil.astype(int)).mean(),'px>1',int((np.abs(rec.astype(int)-pil.astype(int))>1).sum()))
Image.fromarray(rec).save(SP+'v5/sheet_ref_recomposed.png'); Image.fromarray(pil.astype(np.uint8)).save(SP+'v5/sheet_ref_pil.png')
print('pieces',len(pieces),'ink px',tot_px,'files bytes',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT)))
