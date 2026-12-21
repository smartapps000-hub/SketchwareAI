import re, json, xml.etree.ElementTree as ET
ns={'s':'http://www.w3.org/2000/svg','x':'http://www.w3.org/1999/xlink'}
t=ET.parse('adobe/lockup_express.svg'); r=t.getroot()
glyphs={}
for g in r.iter('{http://www.w3.org/2000/svg}g'):
    gid=g.get('id')
    if gid and gid.startswith('glyph-'):
        p=g.find('{http://www.w3.org/2000/svg}path')
        glyphs[gid]=p.get('d') if p is not None else ''
def parse(d):
    toks=re.findall(r'[MLCZ]|-?\d+(?:\.\d+)?',d); i=0; out=[]; cur=None
    while i<len(toks):
        c=toks[i]
        if c=='M':
            cur=[('M',float(toks[i+1]),float(toks[i+2]))]; out.append(cur); i+=3
        elif c=='L':
            cur.append(('L',float(toks[i+1]),float(toks[i+2]))); i+=3
        elif c=='C':
            cur.append(('C',*[float(v) for v in toks[i+1:i+7]])); i+=7
        elif c=='Z': cur.append(('Z',)); i+=1
        else: raise SystemExit('tok '+c)
    return out
uses=[]
for u in r.iter('{http://www.w3.org/2000/svg}use'):
    uses.append((u.get('{http://www.w3.org/1999/xlink}href')[1:],float(u.get('x')),float(u.get('y'))))
data={'year':[],'title':[]}
for gid,x,y in uses:
    k='year' if gid.startswith('glyph-0') else 'title'
    data[k].append({'id':gid,'x':x,'y':y,'contours':parse(glyphs[gid])})
# non-glyph shapes (rules/diamond/bg) for reference
for p in r.iter('{http://www.w3.org/2000/svg}path'):
    pass
json.dump(data,open('lockup_contours.json','w'))
for k in data: print(k,len(data[k]),'glyph instances;',sum(len(g['contours']) for g in data[k]),'contours')
