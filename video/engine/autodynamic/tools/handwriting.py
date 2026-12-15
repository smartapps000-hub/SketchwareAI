"""Original ordered pen trajectories, not font outlines. Coordinates use a 10-unit cap height.
Custom glyph bank can override individual graphemes. Unsupported scripts explicitly remain unreviewed.
"""
import json, math, random, hashlib
from pathlib import Path
# Every | is an intentional pen lift. Lowercase baseline y=10, x-height y=4.
RAW={
'A':'0,10 3,0 6,10|1.3,6 4.7,6','B':'0,10 0,0 3.8,0 5.7,1.4 5.7,3.4 4.2,4.8 0,4.8|4.2,4.8 6,6.1 6,8.5 4.1,10 0,10','C':'6,1.2 4.7,0 2.5,0 0.7,1.7 0,4 0,6.6 1.3,9 3.2,10 5,9.7 6.2,8.3','D':'0,10 0,0 2.6,0 5.2,1.4 6.2,4 6.2,6.4 4.8,9 2.5,10 0,10','E':'6,0 0,0 0,10 6,10|0,4.8 4.8,4.8','F':'6,0 0,0 0,10|0,4.5 4.8,4.5','G':'6,1 4,0 2,0.3 0.5,2.5 0,5.5 1,8.5 3,10 6,9 6,5.6 3.8,5.6','H':'0,0 0,10|6,0 6,10|0,5 6,5','I':'0,0 5,0|2.5,0 2.5,10|0,10 5,10','J':'1,0 6,0 6,7.5 5,9.5 3,10 1,9 0,7.5','K':'0,0 0,10|6,0 0,5.7 6.3,10','L':'0,0 0,10 6,10','M':'0,10 0,0 3.5,6 7,0 7,10','N':'0,10 0,0 6.5,10 6.5,0','O':'3,0 1,0.8 0,3.2 0,6.6 1.3,9.2 3.2,10 5.3,9 6.4,6.5 6.4,3.2 5.2,0.8 3,0','P':'0,10 0,0 4,0 6,1.5 6,3.9 4,5.2 0,5.2','Q':'3,0 1,0.8 0,3.2 0,6.6 1.3,9.2 3.2,10 5.3,9 6.4,6.5 6.4,3.2 5.2,0.8 3,0|4,7.3 7,11','R':'0,10 0,0 4,0 6,1.5 6,3.9 4,5.2 0,5.2|3.3,5.2 6.4,10','S':'6,1.1 4.5,0 2.1,0 0.4,1.7 0.7,3.5 2.3,4.7 4.8,5.6 6,7.2 5.6,9 3.8,10 1.8,9.8 0,8.5','T':'0,0 7,0|3.5,0 3.5,10','U':'0,0 0,7 1.2,9.4 3.2,10 5.2,9.3 6.3,7 6.3,0','V':'0,0 3.3,10 6.6,0','W':'0,0 2,10 5,3.8 8,10 10,0','X':'0,0 6,10|6,0 0,10','Y':'0,0 3.3,5.5 6.6,0|3.3,5.5 3.3,10','Z':'0,0 6,0 0,10 6,10',
'a':'5,5 4,4 2,4 0.4,5.5 0,7.8 1.3,9.7 3.3,10 5,8.5 5,4|5,4 5,10 6,10','b':'0,0 0,10|0,6 1.6,4 3.5,4 5,5.4 5.4,7.5 4.3,9.4 2.1,10 0,9','c':'5,5 3.8,4 2,4 0.5,5.5 0,7.4 1,9.4 3,10 5,9','d':'5,5 3.5,4 1.4,4.5 0,6.3 0.3,8.5 2,10 4,9.5 5,8|5,0 5,10','e':'0,7 5,7 4.8,5.2 3.4,4 1.5,4.4 0,6.5 0.5,8.8 2.4,10 4.7,9.2','f':'5,0.5 3,0 1.8,1.6 1.8,10|0,4 4.6,4','g':'5,5 3.6,4 1.6,4.5 0.2,6.4 0.5,8.7 2.4,10 4.2,9.3 5,7.8|5,4 5,11.4 4,13 2,13.5 0.5,12.6','h':'0,0 0,10|0,6 1.8,4 3.8,4 5,5.6 5,10','i':'1,4 1,10|1,1 1.1,1.15','j':'3,4 3,11.5 2,13 0.4,12.7|3,1 3.1,1.1','k':'0,0 0,10|5,4 0,7 5,10','l':'1,0 1,8.8 2,10 3,10','m':'0,4 0,10|0,6 1.5,4 3,4 4,5.5 4,10|4,6 5.5,4 7,4 8,5.5 8,10','n':'0,4 0,10|0,6 1.8,4 3.7,4 5,5.5 5,10','o':'2.6,4 1,4.5 0,6.3 0.2,8.4 1.6,9.9 3.5,10 5,8.5 5.4,6.4 4.2,4.5 2.6,4','p':'0,4 0,13.4|0,6 1.7,4 3.6,4 5,5.5 5.3,7.5 4,9.5 2,10 0,9','q':'5,5 3.5,4 1.4,4.5 0,6.4 0.5,8.6 2,10 4,9.5 5,8|5,4 5,13.5','r':'0,4 0,10|0,6.2 1.7,4.1 3.3,4 4.4,4.6','s':'4.8,4.8 3.5,4 1.5,4.2 0.5,5.4 1.4,6.7 3.6,7.2 4.7,8.3 3.9,9.6 2,10 0.3,9.3','t':'2,1 2,8.7 3,10 4.8,9.6|0,4 5,4','u':'0,4 0,8.3 1.2,10 3.3,10 5,8.3|5,4 5,10','v':'0,4 2.7,10 5.5,4','w':'0,4 1.8,10 4,5.5 6,10 8,4','x':'0,4 5,10|5,4 0,10','y':'0,4 2.8,9.8|5.5,4 2.6,11.4 1,13.5','z':'0,4 5,4 0,10 5,10',
'0':'3,0 1,1 0,4 0,7 1,9.3 3,10 5,9 6,6 6,3 5,1 3,0','1':'0,2 3,0 3,10|0.5,10 5.5,10','2':'0,2 1.5,0.3 4,0 6,1.7 5.8,3.5 4.2,5.4 0,10 6.3,10','3':'0,0.8 2,0 4.4,0.3 5.6,2 4.9,3.8 2.4,4.8 4.7,5.4 6,7.2 5.2,9.2 3,10 0,9','4':'4.8,0 0,6.6 6.5,6.6|4.8,0 4.8,10','5':'6,0 0.8,0 0,4.8 2.3,4 4.7,4.7 6,6.5 5.4,8.8 3.6,10 1.4,9.7 0,8.6','6':'5.8,0.7 3.6,0 1.5,1.6 0.3,4.7 0,7 1.2,9.2 3.4,10 5.5,8.8 6,6.5 4.5,4.9 2.4,4.9 0.3,6','7':'0,0 6.4,0 1.8,10','8':'3,4.9 0.6,3.5 0.6,1.6 2,0 4.2,0 5.5,1.6 5.2,3.6 3,4.9 0.5,6.5 0.2,8.5 2,10 4.2,10 6,8.4 5.4,6.3 3,4.9','9':'5.8,4 4.4,5.4 2.2,5.2 0.5,3.8 0.5,1.8 2,0.2 4.3,0 5.8,1.6 6.1,4.5 5.1,7.8 3.4,9.5 1,10',
'+':'0,5 6,5|3,2 3,8','-':'0,5 5,5','=':'0,4 6,4|0,7 6,7','/':'0,10 5,0','(':'3,0 1,3 0.5,5 1,8 3,10',')':'0,0 2,3 2.5,5 2,8 0,10','.':'1,9.8 1.15,10',',':'1,9 0.6,11.5',':':'1,4 1.15,4.1|1,9 1.15,9.1','!':'1,0 1,7|1,9.8 1.15,10','?':'0,2 1,0.5 3,0 5,1 5.4,2.8 4.2,4.1 2.7,5.6 2.7,7|2.7,9.8 2.85,10','→':'0,5 8,5|5,2 8,5 5,8','%':'0,10 7,0|1,0 0,1.5 1,3 2,1.5 1,0|6,7 5,8.5 6,10 7,8.5 6,7','_':'0,11 6,11',"'":'1,0 0.7,2.2','&':'6,10 1,4 0.5,2 2,0 4,0.5 4.5,2.2 3,4 0.8,6 0,8 1.5,10 4,9.6 6,6', '₹':'0,0 6,0|0,2.5 6,2.5|1,0 4,1.5 4,3.6 2,5 0,5 6,10'}

def decode(s):return [[[float(v) for v in xy.split(',')] for xy in path.split()] for path in s.split('|')]
BANK={k:decode(v) for k,v in RAW.items()}
def layout(text,style='natural',custom=None):
    bank={**BANK,**(custom or {})}; x=0; result=[]
    index=0
    while index<len(text):
        c=next((k for k in sorted(bank,key=len,reverse=True) if text.startswith(k,index)),text[index]); index+=len(c)
        if c.isspace():x+=4;continue
        if c not in bank:raise KeyError(c)
        g=bank[c]; w=max(q[0] for p in g for q in p); rng=random.Random(int(hashlib.sha256(f'{text}:{index}:{style}'.encode()).hexdigest()[:12],16)); slant={'natural':.10,'upright':0,'italic':.23}.get(style,.1); dy=0 if style=='upright' else rng.uniform(-.23,.23); sx=1 if style=='upright' else rng.uniform(.96,1.04)
        for i,p in enumerate(g):result.append((c,i,[[x+a*sx+slant*(10-b),b+dy] for a,b in p]))
        x+=w*sx+1.75
    return result,x

def math_layout(text,style,custom=None):
    text=text.strip('$').replace('²','^2').replace('³','^3')
    # parse balanced simple fractions recursively; superscripts are smaller raised glyphs.
    if text.startswith('\\frac{'):
        def group(t,i):
            if t[i]!='{':raise KeyError('fraction group')
            j=i+1;depth=1
            while j<len(t) and depth:
                depth+=(t[j]=='{')-(t[j]=='}');j+=1
            if depth:raise KeyError('unbalanced group')
            return t[i+1:j-1],j
        a,i=group(text,5);b,j=group(text,i)
        if j!=len(text):raise KeyError('fraction tail')
        top,tw=math_layout(a,style,custom);bot,bw=math_layout(b,style,custom);w=max(tw,bw)+4
        shift=lambda paths,dx,dy:[(c,k,[[x+dx,y+dy] for x,y in p]) for c,k,p in paths]
        return shift(top,(w-tw)/2,0)+[('fraction-bar',0,[[0,14],[w,14]])]+shift(bot,(w-bw)/2,17),w
    result=[];x=0;i=0
    while i<len(text):
        c=text[i];i+=1
        if c=='^':
            if i>=len(text):raise KeyError('missing exponent')
            if text[i]=='{':j=text.index('}',i);token=text[i+1:j];i=j+1
            else:token=text[i];i+=1
            paths,w=layout(token,style,custom);result.extend((c,k,[[x+a*.6,b*.6-3] for a,b in p]) for c,k,p in paths);x+=w*.6
        else:
            paths,w=layout(c,style,custom);result.extend((c,k,[[x+a,b] for a,b in p]) for c,k,p in paths);x+=w
    return result,x

def soften(points):
    # Small corner rounding on shallow bends only; preserve deliberate angular vertices.
    if len(points)<3:return points
    out=[points[0]]
    for a,b,c in zip(points,points[1:],points[2:]):
        u=(b[0]-a[0],b[1]-a[1]);v=(c[0]-b[0],c[1]-b[1]);lu=math.hypot(*u);lv=math.hypot(*v)
        if not lu or not lv or (u[0]*v[0]+u[1]*v[1])/(lu*lv)<.20:out.append(b);continue
        q=[b[i]-.22*u[i] for i in (0,1)];r=[b[i]+.22*v[i] for i in (0,1)]
        for j in range(5):
            t=j/4;out.append([(1-t)**2*q[i]+2*t*(1-t)*b[i]+t*t*r[i] for i in (0,1)])
    return out+[points[-1]]

def ordered_paths(text,script,rect,style='natural',custom=None):
    items,_=math_layout(text,style,custom) if script=='math' or text.startswith('$') else layout(text,style,custom)
    if not items:raise ValueError('Empty handwriting')
    xs=[x for _,_,p in items for x,y in p];ys=[y for _,_,p in items for x,y in p];x,y,w,h=rect;s=min(w/max(1,max(xs)-min(xs)),h/max(1,max(ys)-min(ys)));return [(c,k,[[round(x+(a-min(xs))*s,3),round(y+(b-min(ys))*s,3)] for a,b in soften(p)]) for c,k,p in items]
