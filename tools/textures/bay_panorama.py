# no longer used by the page: see clouds.c
# paints site/bay.jpg: run after the sky program (gcc -O3 -march=native -ffast-math sky.c -o sky -lm -lpthread; ./sky)
# the shore here is a rough stand-in and should give way to real terrain
import numpy as np,cv2
rng=np.random.default_rng(4)
a=np.fromfile('sky.f32','f4').reshape(2048,8192,3)
b=a*1.12; b=(b*(2.51*b+.03))/(b*(2.43*b+.59)+.14)*1.02
im=cv2.resize(np.clip(b,0,1)**(1/2.2),(8192,2048),interpolation=cv2.INTER_CUBIC)
W,H=8192,2048; ppd=H/90
# approximate Great Peconic Bay from its middle: bearing deg, distance km, ground m (bluffs and hills behind the beach)
T=np.array([(0,4.6,9),(20,4.8,8),(40,5.2,6),(55,5.6,5),(63,6.2,6),(66,5.2,12),(80,4.6,17),(92,5.0,10),(96,9.5,8),(108,8.5,10),(118,6.4,16),(135,5.2,22),(155,4.4,30),(175,4.2,42),(195,4.4,48),(212,4.9,38),(228,5.6,18),(240,6.6,10),(255,8.6,6),(268,11.5,6),(280,9.0,8),(295,6.6,10),(315,5.2,14),(335,4.7,12),(360,4.6,9)],float)
az=(np.arange(W)+.5)/W*360; km=np.interp(az,T[:,0],T[:,1]); gr=np.interp(az,T[:,0],T[:,2])
def n1(f,s):
    n=max(4,int(W/f)); r=np.random.default_rng(s).random(n); x=np.arange(W)/W*n; i=x.astype(int); t=x-i; t=t*t*(3-2*t); return r[i%n]*(1-t)+r[(i+1)%n]*t
hill=gr*(.55+.75*n1(260,1)*.7+.4*n1(90,2)*.5); tree=9+7*n1(22,3)+4*n1(7,4)+2.2*n1(3,5); gap=(n1(150,6)>.86); tree=np.where(gap,3,tree)
top=hill+tree; drop=(km-5.)**2*.0785*(km>5)  # eye 2 to 3 m up
deg=lambda m:np.degrees(m/(km*1000))*ppd
yT=deg(np.maximum(top-drop,.8)); yB=deg(np.maximum(3.5+hill*.35*(n1(60,7)>.45)-drop,.4)); yS=deg(np.maximum(1.8-drop,.15))
Y=(H-np.arange(H-60,H)-.5)[:,None]  # px above horizon
cov=lambda y:np.clip(y[None]-Y+.5,0,1)[...,None]
hz=(1-np.exp(-km/15))[:,None]; far=np.array([.66,.75,.83])
tx=(.72+.55*n1(4,8)*.8+.25*n1(2.2,9))[:,None]
green=np.array([.20,.27,.15])*tx; bluff=np.array([.66,.58,.44])*(.85+.25*n1(9,10)[:,None]); sand=np.array([.83,.78,.66])
house=(n1(11,11)>.90)&~gap
S=im[H-60:]; mix=lambda c:c*(1-hz)+far*hz
S[:]=S*(1-cov(yT))+mix(green)*cov(yT); m=(hill>9)[:,None]*(n1(60,7)>.45)[:,None]; S[:]=S*(1-cov(yB)*m)+mix(bluff)*cov(yB)*m
S[:]=S*(1-cov(yS))+mix(np.tile(sand,(W,1)))*cov(yS)
yh=deg(hill*.5+9); band=(cov(yh)-cov(yh-deg(6*np.ones(W))))*house[:,None]*.75; S[:]=S*(1-band)+mix(np.tile([.86,.86,.84],(W,1)))*band
im+=rng.normal(0,.0035,im.shape[:2])[...,None]
cv2.imwrite('bay.jpg',(np.clip(im,0,1)*255)[:,:,::-1].astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,88])
cv2.imwrite('s1.png',cv2.resize(im[:,:,::-1]*255,(2048,512),interpolation=cv2.INTER_AREA)); cv2.imwrite('s2.png',(im[-500:,3200:4800,::-1]*255))
