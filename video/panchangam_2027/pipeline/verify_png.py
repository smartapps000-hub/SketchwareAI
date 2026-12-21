import sys, os, glob, json
from PIL import Image, ImageChops, ImageStat
sp = '/tmp/scratch'
rows = []
for f in sorted(glob.glob(sp + '/png_in/*.png')):
    im = Image.open(f); im.load()
    nm = os.path.basename(f)
    mon = nm[:2]
    w, h = im.size
    # thumb compare
    th = [p for p in glob.glob(sp + '/thumbs/' + mon + '_*.jpg')]
    t = Image.open(th[0]).convert('L') if th else None
    g = im.convert('L')
    # resize PNG to thumb size (LANCZOS) and compare mean abs diff, also vs all other months to prove month match
    res = {}
    if t:
        gs = g.resize(t.size, Image.LANCZOS)
        for other in sorted(glob.glob(sp + '/thumbs/*.jpg')):
            o = Image.open(other).convert('L')
            d = ImageStat.Stat(ImageChops.difference(gs, o)).mean[0]
            res[os.path.basename(other)[:2]] = round(d, 2)
    best = min(res, key=res.get) if res else None
    # colour check
    rgb = im.convert('RGB'); st = ImageStat.Stat(rgb)
    chroma = max(abs(st.mean[0]-st.mean[1]), abs(st.mean[1]-st.mean[2]))
    alpha = None
    if im.mode in ('RGBA', 'LA'):
        a = im.getchannel('A'); alpha = a.getextrema()
    rows.append(dict(file=nm, size=(w, h), mode=im.mode, aspect=round(w/h, 4), alpha=alpha, chroma=round(chroma, 3), dpi=im.info.get('dpi'), best_thumb=best, diff_own=res.get(mon), diff_best_other=min([v for k, v in res.items() if k != mon], default=None)))
for r in rows: print(r)
