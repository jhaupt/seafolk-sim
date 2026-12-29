# packs what clouds.c wrote: python3 clouds.py clouds.f32 ../../site [name, such as -fall]
# clouds.jpg: cover, light from the sky above, air in front. cloudlight.jpg: sunlight with the sun at 222/41, low in the west, low in the east
import sys;name=sys.argv[3] if len(sys.argv)>3 else ''
import numpy as np
from PIL import Image
a=np.fromfile(sys.argv[1],'f4').reshape(2048,8192,6)
# where there is no cloud, carry the values of the nearest cloud on, so that edges do not get a halo
w=a[...,:1].clip(0,1)**.5+1e-6; v=a[...,1:]*w; L=[(v,w)]
while L[-1][1].shape[0]>8:
    v,w=L[-1]; L.append(tuple((q[::2,::2]+q[1::2,::2]+q[::2,1::2]+q[1::2,1::2])/4 for q in(v,w)))
f=L[-1][0]/L[-1][1]
for v,w in L[-2::-1]:
    k=(w*4).clip(0,1); f=v/w*k+f.repeat(2,0).repeat(2,1)*(1-k)
sq=lambda x:(np.sqrt(x.clip(0,1))*255+.5).astype('u1')
half=lambda x:(x[::2,::2]+x[1::2,::2]+x[::2,1::2]+x[1::2,1::2])/4
Image.fromarray(np.dstack([sq(a[...,0]),sq(f[...,0]),sq(f[...,1])])).save(sys.argv[2]+'/clouds'+name+'.jpg',quality=86,subsampling=0)
Image.fromarray(sq(half(f[...,2:])/1.4)).save(sys.argv[2]+'/cloudlight'+name+'.jpg',quality=86,subsampling=0)
