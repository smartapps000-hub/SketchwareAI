import sys, glob
from PIL import Image, ImageChops, ImageStat
import numpy as np
d=sys.argv[1]
fs=sorted(glob.glob(d+'/element-*.png'))
A=[np.asarray(Image.open(f).convert('L').resize((320,180)),dtype=np.float32) for f in fs]
bad=[]
for i in range(1,len(A)-1):
    if 47<=i<=61: continue   # the orange door wipe moves fast by design
    nb=(A[i-1]+A[i+1])/2
    dn=np.abs(A[i]-nb).mean(); dnb=np.abs(A[i-1]-A[i+1]).mean()
    if dn>6 and dn>2.5*dnb: bad.append((i,round(float(dn),1),round(float(dnb),1)))
print(len(bad),'bad frames:',[b[0] for b in bad])
