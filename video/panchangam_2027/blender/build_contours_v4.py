"""Glyph outlines for the v4 lockup, taken ONLY from the SIL-OFL font files (Playfair Display Black, Cinzel Bold), placed by HarfBuzz
(kerning + the font's own lining-figure alternates) and the tracking / proportions checked against the Adobe Express guide export.
y-down 'pt' = font units of the 1000-unit numeral em."""
import json, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
F='/tmp/scratch/v4/fonts/'
class Rec(BasePen):
    def __init__(s,gs,k,dy=0): super().__init__(gs); s.k=k; s.c=[]; s.cur=None; s.cp=None
    def _moveTo(s,p): s.c.append([('M',p[0]*s.k,-p[1]*s.k)]); s.cp=p
    def _lineTo(s,p): s.c[-1].append(('L',p[0]*s.k,-p[1]*s.k)); s.cp=p
    def _curveToOne(s,a,b,p): s.c[-1].append(('C',a[0]*s.k,-a[1]*s.k,b[0]*s.k,-b[1]*s.k,p[0]*s.k,-p[1]*s.k)); s.cp=p
    def _qCurveToOne(s,q,p):
        p0=s.cp; a=(p0[0]+2/3*(q[0]-p0[0]),p0[1]+2/3*(q[1]-p0[1])); b=(p[0]+2/3*(q[0]-p[0]),p[1]+2/3*(q[1]-p[1])); s._curveToOne(a,b,p)
    def _closePath(s): s.c[-1].append(('Z',))
    def _endPath(s): pass
def shape(path,text,feats):
    face=hb.Face(hb.Blob.from_file_path(path)); font=hb.Font(face); buf=hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font,buf,feats)
    return [(font.glyph_to_string(i.codepoint),p.x_advance,p.x_offset,p.y_offset) for i,p in zip(buf.glyph_infos,buf.glyph_positions)]
def glyphs(path,text,feats,k,tracking_units=0.0):
    tt=TTFont(path); gs=tt.getGlyphSet(); out=[]; x=0.0
    for name,adv,xo,yo in shape(path,text,feats):
        pen=Rec(gs,k); gs[name].draw(pen); out.append(dict(name=name,x=x+xo*k,y=0.0,contours=pen.c,adv=adv*k)); x+=adv*k+tracking_units
    return out,x-tracking_units
# numerals: Playfair Display Black, LINING figures (the font's two.lf / zero.lf / seven.lf), em = 1000 units
yr,yw=glyphs(F+'PlayfairDisplay-Black.ttf','2027',{'lnum':True,'kern':True},1.0)
# title: Cinzel Bold at 0.170 of the numeral em, tracking 0.15 em of its own size (= the Express guide's value)
TS=0.170; TR=0.15*1000*TS
ti,tw=glyphs(F+'Cinzel_700Bold.ttf','TRADITIONAL CALENDAR',{'kern':True},TS,TR)
for g in yr: g['x']-=yw/2
for g in ti: g['x']-=tw/2
D=dict(year=yr,title=ti,year_w=yw,title_w=tw,names_year=[g['name'] for g in yr],cap_title=0.700*1000*TS,num_h=708)
# numeral extents from the real outlines
ys=[v for g in yr for c in g['contours'] for s in c for v in s[2::2]]
print('year names',D['names_year'],'width',yw,'title width',round(tw,1),'title cap',D['cap_title'],'numeral y-range (down)',round(min(ys)),round(max(ys)))
json.dump(D,open('/tmp/scratch/v4/lockup_v4_contours.json','w'))
