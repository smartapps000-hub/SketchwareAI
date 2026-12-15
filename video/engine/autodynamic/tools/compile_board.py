#!/usr/bin/env python3
"""Offline deterministic centerline compiler. Font skeletons are approximate, never native handwriting order."""
import argparse, io, json, math, os, subprocess, sys
from pathlib import Path
from collections import defaultdict
import numpy as np
from PIL import Image, ImageDraw, ImageFont, features
from skimage.morphology import skeletonize
from fontTools.ttLib import TTFont
import regex
from handwriting import ordered_paths
PENS={'chalk','marker','stylus','pen','highlighter'}

def font_for(lang):
    override=os.getenv('AITECH_FONT_'+lang.upper())
    family={'english':'DejaVu Sans','telugu':'Noto Sans Telugu','hindi':'Noto Sans Devanagari'}[lang]
    p=override or subprocess.check_output(['fc-match','-f','%{file}',family],text=True).strip()
    if not p or not Path(p).is_file(): raise ValueError('Missing font '+family)
    return p

def lang_of(s):
    if any('\u0c00'<=c<='\u0c7f' for c in s):return 'telugu'
    if any('\u0900'<=c<='\u097f' for c in s):return 'hindi'
    return 'english'

def text_mask(text,script):
    if not text.strip():raise ValueError('Empty handwriting text')
    if script=='math' or text.startswith('$'):
        from matplotlib.mathtext import math_to_image
        b=io.BytesIO(); formula=text if text.startswith('$') and text.endswith('$') else '$'+text+'$'
        math_to_image(formula,b,dpi=130,format='png',color='black');b.seek(0)
        im=Image.open(b).convert('RGBA'); white=Image.new('RGBA',im.size,'white');white.alpha_composite(im);return np.asarray(white.convert('L'))<150
    if not features.check('raqm'):raise ValueError('Pillow RAQM required for complex scripts')
    # Group by script rather than break Indic clusters; punctuation inherits nearby script.
    runs=[]
    for g in regex.findall(r'\X',text):
        lang=lang_of(g) if script=='auto' else script
        if g.isspace() and runs:lang=runs[-1][0]
        if runs and runs[-1][0]==lang:runs[-1]=(lang,runs[-1][1]+g)
        else:runs.append((lang,g))
    info=[]
    for lang,run in runs:
        p=font_for(lang); cmap=TTFont(p).getBestCmap();missing=[c for c in run if not c.isspace() and ord(c) not in cmap and c not in '\u200c\u200d']
        if missing:raise ValueError(f'Font lacks {missing!r}; supply a suitable font or reviewed paths')
        f=ImageFont.truetype(p,96,layout_engine=ImageFont.Layout.RAQM);info.append((run,f,float(f.getlength(run))))
    w=math.ceil(sum(q[2] for q in info))+16;im=Image.new('L',(w,200),0);d=ImageDraw.Draw(im);x=8
    for run,f,advance in info:d.text((x,145),run,font=f,fill=255,anchor='ls');x+=advance
    bbox=im.getbbox()
    if not bbox:raise ValueError('No visible ink')
    return np.asarray(im.crop(bbox))>100

def trace(mask):
    # Pixel graph: ignore diagonal shortcuts across orthogonal bridges.
    yy,xx=np.where(skeletonize(np.pad(mask,1)));nodes={(int(x-1),int(y-1)) for x,y in zip(xx,yy)}
    adj={p:set() for p in nodes}
    for x,y in nodes:
        for dx,dy in [(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)]:
            q=x+dx,y+dy
            if q in nodes and not(dx and dy and ((x+dx,y) in nodes or (x,y+dy) in nodes)):adj[(x,y)].add(q)
    edges={tuple(sorted((p,q))) for p,ns in adj.items() for q in ns};paths=[]
    # Consume every graph edge exactly once; preserve every connected dot as tiny stroke.
    while edges:
        degrees=defaultdict(int)
        for a,b in edges:degrees[a]+=1;degrees[b]+=1
        choices=[p for p,d in degrees.items() if d==1] or list(degrees)
        p=min(choices,key=lambda q:(q[0],q[1]));path=[p];prev=None
        while True:
            nxt=[q for q in adj[p] if tuple(sorted((p,q))) in edges]
            if not nxt:break
            if prev is None:q=min(nxt,key=lambda k:(k[0],k[1]))
            else:q=max(nxt,key=lambda k:(p[0]-prev[0])*(k[0]-p[0])+(p[1]-prev[1])*(k[1]-p[1]))
            edges.remove(tuple(sorted((p,q))));path.append(q);prev,p=p,q
        paths.append(path)
    for p in sorted(nodes):
        if not adj[p]:paths.append([p,(p[0]+.5,p[1]+.5)])
    # approximate left-to-right ordering only (NOT linguistic stroke order)
    return sorted(paths,key=lambda p:(min(q[0] for q in p),min(q[1] for q in p)))

def text_paths(text,script,rect):
    try: return [p for _,_,p in ordered_paths(text,script,rect)]
    except (KeyError,ValueError): pass
    mask=text_mask(text,script); paths=trace(mask);h,w=mask.shape;x,y,rw,rh=rect;scale=min(rw/max(1,w),rh/max(1,h));
    return [[[round(x+a*scale,3),round(y+b*scale,3)] for a,b in p] for p in paths]

def markup(e):
    x,y,w,h=e['rect']; k=e['kind']; variant=e.get('variant','single')
    if k=='circle':return [[[x+w/2+w/2*math.cos(2*math.pi*i/80),y+h/2+h/2*math.sin(2*math.pi*i/80)] for i in range(81)]]
    if k=='underline':
        if variant=='wavy':return [[[x+w*i/60,y+h+4*math.sin(i/60*8*math.pi)] for i in range(61)]]
        return [[[x,y+h],[x+w,y+h]]]+([[[x,y+h+9],[x+w,y+h+9]]] if variant=='double' else [])
    if k=='strikethrough':return [[[x,y+h/2],[x+w,y+h/2]]]+(text_paths(e['correction'],e.get('script','auto'),[x,max(0,y-h*.75-5),w,h*.7]) if e.get('correction') else [])
    if k=='bracket':return [[[x+15,y],[x,y],[x,y+h],[x+15,y+h]],[[x+w-15,y],[x+w,y],[x+w,y+h],[x+w-15,y+h]]]
    if k=='arrow':
        a=[x,y];b=[x+w,y+h];ang=math.atan2(h,w);return [[a,b],[[b[0]-23*math.cos(ang-.45),b[1]-23*math.sin(ang-.45)],b,[b[0]-23*math.cos(ang+.45),b[1]-23*math.sin(ang+.45)]]]
    if k=='highlight':return [[[x,y+h/2],[x+w,y+h/2]]]
    raise ValueError('Unknown markup '+k)

def length(p):return sum(math.dist(a,b) for a,b in zip(p,p[1:]))
def compile_project(p):
    strokes=[];erasures=[];warnings=[]
    for shot in p['shots']:
        for e in shot.get('events',[]):
            s=e['start'];end=e['end'];surface=e['surface'];kind=e['kind'];pen=e.get('pen','highlighter' if kind=='highlight' else 'marker')
            if pen not in PENS or not shot['start']<=s<end<=shot['end']:raise ValueError('Bad board event '+e['id'])
            if surface=='phone' or surface.startswith('phone:'):
                if not shot.get('phone'):raise ValueError('Phone annotation without phone')
                if s<max(shot['phone']['scrollSettledFrame'],e.get('settledFrame',0)):raise ValueError('Annotation before scroll settles: '+e['id'])
                bounds=shot['phone']['rect'][2:]
            else:
                if shot.get('board',{}).get('surface')!=surface:raise ValueError('Missing board surface '+surface)
                bounds=shot['board']['rect'][2:]
            if kind=='erase':erasures.append({'surface':surface,'frame':s});continue
            labels=[]; ordered=False
            if e.get('points'):paths=e['points']
            elif kind=='write':
                try:
                    items=ordered_paths(e['text'],e.get('script','auto'),e['rect'],e.get('handwritingStyle','natural'),e.get('glyphBank')); paths=[q for _,_,q in items];labels=[(c,i) for c,i,_ in items];ordered=True
                except (KeyError,ValueError):
                    if not e.get('allowApproximateSkeleton',False):raise ValueError('No ordered glyph data for '+e['id']+'; supply custom glyphBank or reviewed paths. Font reveal prohibited.')
                    paths=text_paths(e['text'],e.get('script','auto'),e['rect']);warnings.append(e['id']+': explicit demo skeleton approximation; native stroke order unverified')
            else:
                if e.get('correction'):
                    x,y,w,h=e['rect']; corr=[x,max(0,y-h*.75-5),w,h*.7]
                    try:
                        cp=ordered_paths(e['correction'],e.get('script','auto'),corr,e.get('handwritingStyle','natural'),e.get('glyphBank')); paths=[[[x,y+h/2],[x+w,y+h/2]]]+[q for _,_,q in cp];ordered=True
                    except (KeyError,ValueError):
                        if not e.get('allowApproximateSkeleton',False):raise ValueError('Missing correction handwriting glyphs '+e['id'])
                        paths=markup(e);warnings.append(e['id']+': correction skeleton approximation')
                else:paths=markup(e)
            if p.get('mode')=='release' and (kind=='write' or e.get('correction')) and not((e.get('points') or ordered) and e.get('reviewed')):raise ValueError('Release requires reviewed handwriting paths: '+e['id'])
            if not paths or any(len(q)<2 or length(q)<=0 for q in paths):raise ValueError('Empty stroke '+e['id'])
            if any(not(0<=x<=bounds[0] and 0<=y<=bounds[1]) for path in paths for x,y in path):raise ValueError('Ink outside surface: '+e['id'])
            # 2 frames minimum contact, one silent pen lift between paths. Allocate remaining frames proportional to length.
            lift=max(1,round(p['fps']*.065));n=len(paths);avail=end-s-lift*(n-1);minframes=2*n
            if avail<minframes:raise ValueError(f'{e["id"]} requires at least {minframes+lift*(n-1)} frames for {n} strokes; extend scene or supply optimized paths')
            lengths=[length(q) for q in paths];remain=avail-minframes;alloc=[2+int(remain*l/sum(lengths)) for l in lengths];alloc[-1]+=avail-sum(alloc);at=s
            for i,(q,d) in enumerate(zip(paths,alloc)):
                strokes.append({'id':e['id']+':'+str(i),'surface':surface,'points':q,'start':at,'end':at+d,'pen':pen,**({'glyph':labels[i][0],'glyphStroke':labels[i][1],'ordered':True} if labels else {}),**({'color':e['color']} if 'color' in e else {})});at+=d+lift
    strokes.sort(key=lambda x:x['start']);
    for a,b in zip(strokes,strokes[1:]):
        if b['start']<a['end']:raise ValueError('Overlapping pen ownership '+a['id']+' '+b['id'])
    p['compiledBoard']={'strokes':strokes,'erasures':erasures,'warnings':warnings};return p
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('input');ap.add_argument('output');a=ap.parse_args();p=json.loads(Path(a.input).read_text());Path(a.output).write_text(json.dumps(compile_project(p),ensure_ascii=False,indent=2));print('Compiled',len(p['compiledBoard']['strokes']),'strokes;',len(p['compiledBoard']['warnings']),'approximation notices')
