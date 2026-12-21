"""Exact layer partition of the real Jan V10 PNG (4500 x 6000, pure grey) for the Shot 4 assembly.
Every ink pixel (255 - grey) belongs to exactly ONE piece; each piece belongs to one atlas (layer); atlases are written as white-with-alpha sprites at the
display size (468 x 624) by area averaging (BOX), so the sum of all atlas alphas == the area-averaged original ink. The video adds them with
mix-blend-mode: plus-lighter on black and inverts the group: the finished sheet is the real PNG, not a redrawing."""
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as ndi
SP='/tmp/scratch/'
OUT=SP+'wt_noether/video/public/calendar/asm/'
g=np.asarray(Image.open(SP+'png_in/01_January_2027_BW.png').convert('L')); H,W=g.shape
ink=(255-g).astype(np.uint8)
lab=np.load(SP+'v5/cc_lab.npy'); rows=np.load(SP+'v5/cc_rows.npy')
n=len(rows); core=lab>0
print('nearest-label field ...',flush=True)
idx=ndi.distance_transform_edt(~core,return_distances=False,return_indices=True)
near=lab[idx[0],idx[1]]; del idx
dist=np.load(SP+'v5/dist.npy')
inkm=g<255
pl=np.where(core,lab,np.where(inkm&(dist<=5.0),near,0)).astype(np.int32)   # pixel label; 0 + ink = flat fill far from any stroke
del near
# ---------------------------------------------------------------- geometry of the sheet (full-res px)
ROWS=[(1500,2051),(2051,2601),(2601,3151),(3151,3701),(3701,4251),(4251,4801),(4801,5350)]
COLS=[(179,875),(875,1555),(1555,2244),(2244,2934),(2934,3624),(3624,4318)]
GX0,GX1,GY0,GY1=179,4318,1500,5350
def cell_of(x,y):
    c=next((k for k,(a,b) in enumerate(COLS) if a<=x<b),-1); r=next((k for k,(a,b) in enumerate(ROWS) if a<=y<b),-1); return r,c
BORDER=(100,390,4400,5890)
LOGO=(240,500,520,780)
def hdr_block(cx,cy):
    if LOGO[0]<=cx<LOGO[2] and LOGO[1]<=cy<LOGO[3]: return 'logo'
    if cy<900: return 'official' if cx>=3380 else 'title'
    if cy<1030: return 'strip'
    if cx<1170: return 'hbox_l'
    if cx>=3315: return 'hbox_r'
    return 'year' if cx<2200 else 'month'
# ---------------------------------------------------------------- pieces
pieces={}      # key -> dict(atlas, step, meta)
def P(key,atlas,step,**m):
    if key not in pieces: pieces[key]=dict(key=key,atlas=atlas,step=step,**m)
    return key
def key_for_cell(r,c,kind):
    # kind: 'frame' (outline + flat fill), 'text', 'icon'
    if c==0:
        return P('wd_%d'%r,'L2',2,row=r,col=0,kind='weekday_box') if kind=='frame' else P('wt_%d'%r,'L5',5,row=r,col=0,kind='weekday_text')
    if 1<=r<=4 and c==1:
        return P('fest','L2',2,row=1,col=1,kind='festival_box') if kind=='frame' else P('ft','L5',5,row=1,col=1,kind='festival_text')
    if kind=='frame': return P('d_%d_%d'%(r,c),'L3',3,row=r,col=c,kind='date_cell')
    if kind=='icon': return P('ic_%d_%d'%(r,c),'L4',4,row=r,col=c,kind='icon')
    return P('dt_%d_%d'%(r,c),'L5',5,row=r,col=c,kind='date_text')
# per-CC default piece (small CCs by their centre)
SPECIAL_FRAME={98:'strip_box',137:'hbox_l_frame',138:'hbox_c_frame',139:'hbox_r_frame'}
cc_piece={}
for (i,x0,y0,x1,y1,a) in rows:
    i=int(i); w=x1-x0; h=y1-y0; cx=(x0+x1)/2; cy=(y0+y1)/2
    if i in (1,2): continue   # border: by pixel
    if i in SPECIAL_FRAME: cc_piece[i]=P(SPECIAL_FRAME[i],'L2',2,kind='header_frame'); continue
    if i in (252,491,1399,1652): continue   # merged grid frames: by pixel
    if i==1901: cc_piece[i]=P('f_band','L6',6,kind='footer'); continue
    if cy>=5350:
        cc_piece[i]=P('f_band','L6',6,kind='footer') if cy<5550 else (P('f_legend','L6',6,kind='footer') if cy<5665 else P('f_source','L6',6,kind='footer')); continue
    if cy<GY0:
        cc_piece[i]=P('h_'+hdr_block(cx,cy),'L7',7,kind='header'); continue
    r,c=cell_of(cx,cy)
    if r<0 or c<0: cc_piece[i]=P('h_stray','L7',7,kind='header'); continue
    # date-cell outlines are the big CCs (w 682 x h 543)
    if w>=600 and h>=500: cc_piece[i]=key_for_cell(r,c,'frame'); continue
    ox=x0-COLS[c][0]; oy=y0-ROWS[r][0]
    if c>=2 or (c==1 and not(1<=r<=4)):
        if 45<=w<=65 and 45<=h<=65 and ox<80 and oy<90 and c>=1: cc_piece[i]=key_for_cell(r,c,'icon'); continue
    cc_piece[i]=key_for_cell(r,c,'text')
# ---------------------------------------------------------------- per-pixel piece index
keys=sorted(pieces.keys())
# pixel resolution: start with label lookups, then override the special ones
ys,xs=np.nonzero(inkm)
labs=pl[ys,xs]
piece_of=np.empty(len(ys),dtype=object)
cache={}
def piece_special(l,x,y):
    if l in (1,2):
        dl,dr,dt,db=x-BORDER[0],BORDER[2]-x,y-BORDER[1],BORDER[3]-y; m=min(dl,dr,dt,db)
        s='T' if m==dt else 'B' if m==db else 'L' if m==dl else 'R'
        return P('b_'+s,'L1'+s,1,kind='border')
    if l in (252,491,1399,1652):
        r,c=cell_of(x,y)
        if r<0 or c<0: return P('h_stray','L7',7,kind='header')
        return key_for_cell(r,c,'frame')
    if l==0:   # flat fills + faint logo: by position
        if y<GY0:
            for k,(bx0,by0,bx1,by1) in {'strip_box':(179,904,4322,1022),'hbox_l_frame':(179,1042,1159,1480),'hbox_c_frame':(1179,1042,3305,1480),'hbox_r_frame':(3325,1042,4322,1480)}.items():
                if bx0<=x<bx1 and by0<=y<by1:
                    return P(k,'L2',2,kind='header_frame')
            return P('h_'+hdr_block(x,y),'L7',7,kind='header')
        if y>=5350: return P('f_band','L6',6,kind='footer') if y<5550 else (P('f_legend','L6',6,kind='footer') if y<5665 else P('f_source','L6',6,kind='footer'))
        r,c=cell_of(x,y)
        if r<0 or c<0: return P('b_L','L1L',1,kind='border')
        return key_for_cell(r,c,'frame')
    return None
for j in range(len(ys)):
    l=int(labs[j])
    if l in (0,1,2,252,491,1399,1652): piece_of[j]=piece_special(l,int(xs[j]),int(ys[j]))
    else: piece_of[j]=cc_piece[l]
from collections import Counter
cnt=Counter(piece_of.tolist()); print('pieces',len(cnt))
keys=sorted(cnt.keys()); kid={k:i for i,k in enumerate(keys)}
pid=np.full((H,W),-1,np.int16); pid[ys,xs]=np.array([kid[k] for k in piece_of],dtype=np.int16)
np.save(SP+'v5/pid.npy',pid); json.dump(keys,open(SP+'v5/pid_keys.json','w'))
print('ink px',len(ys),'assigned',int((pid>=0).sum()))
