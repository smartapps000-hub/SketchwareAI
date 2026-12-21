import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
im=Image.open('/tmp/scratch/png_in/01_January_2027_BW.png').convert('L')
g=np.asarray(im); H,W=g.shape; print(W,H)
core=g<170
lab,n=ndi.label(core,structure=np.ones((3,3),int)); print('components',n)
sl=ndi.find_objects(lab)
area=ndi.sum(core,lab,index=np.arange(1,n+1))
rows=[]
for i,s in enumerate(sl):
    y0,y1=s[0].start,s[0].stop; x0,x1=s[1].start,s[1].stop
    rows.append((i+1,x0,y0,x1,y1,int(area[i])))
rows=np.array(rows)
np.save('/tmp/scratch/v5/cc_rows.npy',rows); np.save('/tmp/scratch/v5/cc_lab.npy',lab.astype(np.int32))
big=rows[(rows[:,3]-rows[:,1]>300)&(rows[:,4]-rows[:,2]>90)]
print('large components (w>300,h>90):',len(big))
for r in big[np.argsort(big[:,2]*10000+big[:,1])]:
    w=r[3]-r[1]; h=r[4]-r[2]; print('id %4d x %4d-%4d y %4d-%4d  %4dx%4d fill %.3f'%(r[0],r[1],r[3],r[2],r[4],w,h,r[5]/(w*h)))
