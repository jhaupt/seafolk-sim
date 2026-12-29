"""The shore of Mt. Sinai Harbor around Ralph's Fishing Station, from public data: site/sinai.bin (ground and trees) and site/sinai.png (what covers the ground).
Ground, trees and roof heights: USGS lidar NY_LongIsland_A24, flown in 2024. Roads, lots and beach: read by eye from the State of New York's aerial photograph (orthos.its.ny.gov), as polygons below, and painted here.
Local meters: e east, n north of ANCHOR. Heights: above the chart's zero, 1.11 m below NAVD88 here. site/ralphs.js puts the buildings on it."""
import gzip,json,math,os,struct,subprocess,urllib.request
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from rasterio.warp import transform
from scipy import ndimage as ND
HERE=os.path.dirname(os.path.abspath(__file__)); CA=HERE+'/.cache'; OUT=HERE+'/../site'
TILE='USGS_LPC_NY_LongIsland_A24_u_6645053600.laz'; URL='https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/NY_LongIsland_A24/NY_LongIsland_1_A24/LAZ/'+TILE
CX,CZ=45457.112,3159.495; DATUM=1.11
CORE=(-48,76,-12,64,1); WIDE=(-252,440,-60,208,4)          # west, east, south, north, cell
def points():
    p=CA+'/a24.xyz'
    if not os.path.exists(p):
        l=CA+'/a24.laz'
        if not os.path.exists(l): open(l,'wb').write(urllib.request.urlopen(urllib.request.Request(URL,headers={'User-Agent':'map-lookup/1.0'}),timeout=900).read())
        subprocess.check_call(['cc','-O2','-w','-o',CA+'/laz',HERE+'/laz.c']); subprocess.check_call([CA+'/laz',l,p])
    a=np.fromfile(p,np.dtype([('p','<i4',3),('c','u1'),('r','u1'),('n','u1'),('_','u1')])); q=a['p']*.01
    raw=open(OUT+'/map.bin','rb').read(); raw=gzip.decompress(raw) if raw[0]==31 else raw; M=json.loads(raw[8:8+struct.unpack('<I',raw[4:8])[0]])
    lo,la=transform('EPSG:26918','EPSG:4326',list(q[:,0]),list(q[:,1])); return CX+(np.array(lo)-M['lon0'])*M['kx'],(np.array(la)-M['lat0'])*M['kz']-CZ,q[:,2]+DATUM,a['c'],a['n']
e,n,y,c,rn=points()
def ground(w,e_,s,t,cell):
    """the median of the ground points around every corner of the grid; holes take the nearest one"""
    I,J=int((e_-w)/cell)+1,int((t-s)/cell)+1; i=np.rint((e-w)/cell).astype(int); j=np.rint((n-s)/cell).astype(int); k=((c==2)|(c==9))&(i>=0)&(j>=0)&(i<I)&(j<J)
    o=np.lexsort((y[k],j[k]*I+i[k])); key=(j[k]*I+i[k])[o]; v=y[k][o]; u,a,m=np.unique(key,return_index=True,return_counts=True); g=np.full(I*J,np.nan); g[u]=v[a+m//2]; g=g.reshape(J,I)
    return g[tuple(ND.distance_transform_edt(np.isnan(g),return_distances=False,return_indices=True))]
G=[ground(*CORE),ground(*WIDE)]
def gy(a,b): w,_,s,_,q=WIDE; r=ND.map_coordinates(G[1],[np.atleast_1d((np.asarray(b)-s)/q),np.atleast_1d((np.asarray(a)-w)/q)],order=1,mode='nearest'); return r if np.ndim(a) else r[0]
# over water the laser saw little or nothing: there the ground falls away from the shoreline in the photograph. How steeply is a guess; the page takes the chart's bottom where that is deeper
P=lambda L:[(x/2.8-260,210-y/2.8) for x,y in L]             # from an enlargement of the photograph, 2.8 pixels to the meter
SHORE=P([(220,345),(265,372),(300,500),(320,565),(370,570),(410,545),(480,533),(560,556),(612,590),(780,594),(790,590),(950,590),(1040,594),(1060,612),(1190,612),(1200,600),(1390,585),(1400,572),(1620,570),(1720,565),(1960,574),(1960,60),(1400,95),(800,82),(400,62),(225,30)])
def shore_():
    w,e_,s,t=WIDE[:4]; m=Image.new('L',(int(e_-w)+1,int(t-s)+1)); ImageDraw.Draw(m).polygon([(a-w,t-b) for a,b in SHORE],fill=1); return np.flipud(ND.distance_transform_edt(np.asarray(m)==0))
OFF=shore_()
for g,(w,e_,s,t,q) in zip(G,(CORE,WIDE)):
    b,a=np.mgrid[0:g.shape[0],0:g.shape[1]]*q; d=OFF[(b+s-WIDE[2]).astype(int),(a+w-WIDE[0]).astype(int)]; g[:]=np.where(d>0,np.minimum(g,np.maximum(-1.6,.95-d*np.where(b+s<60,.24,.06))),g)
# the fine piece meets the coarse one without a gap: near its edge it follows it
a_,b_=np.meshgrid(np.arange(CORE[0],CORE[1]+1.),np.arange(CORE[2],CORE[3]+1.)); q_=np.clip(np.minimum.reduce([a_-CORE[0],CORE[1]-a_,b_-CORE[2],CORE[3]-b_])/3,0,1); G[0]=G[0]*q_+gy(a_.ravel(),b_.ravel()).reshape(a_.shape)*(1-q_)
# ---- trees: where the laser went through leaves and twigs. Not in the boat yards, where masts and stands look the same
YARDS=[P(q) for q in[[(620,520),(655,440),(700,425),(890,430),(970,405),(985,440),(960,560),(790,570),(790,600),(620,600)],[(968,430),(1010,408),(1100,405),(1215,470),(1200,490),(1110,520),(1060,535),(1055,560),(968,535)],[(1062,535),(1165,535),(1165,610),(1062,610)],[(1185,525),(1290,480),(1480,440),(1610,425),(1625,560),(1400,570),(1185,572)],[(1640,425),(1920,425),(1920,525),(1640,525)]]]
w,e_,s,t=WIDE[:4]; W,H=int(e_-w)*2,int(t-s)*2
def mask(L):
    m=Image.new('L',(W,H)); d=ImageDraw.Draw(m)
    for g in L: d.polygon([((a-w)*2,(t-b)*2) for a,b in g],fill=255)
    return np.asarray(m)>0
yard=mask(YARDS)|~mask([SHORE]); k=(e>w)&(e<e_-1)&(n>s+1)&(n<t); E_,N_,Y,R=e[k],n[k],y[k],rn[k]; j=((t-N_)*2).astype(int).clip(0,H-1); i=((E_-w)*2).astype(int).clip(0,W-1)
top=np.zeros((H,W)); hag=Y-gy(E_,N_); np.maximum.at(top,(j,i),np.where(hag<16,hag,0)); mu=np.zeros((H,W)); al=np.zeros((H,W)); np.add.at(mu,(j,i),(R>1)*1.); np.add.at(al,(j,i),1.); fr=ND.uniform_filter(mu,7)/np.maximum(ND.uniform_filter(al,7),1e-3)
veg=np.where((fr>.22)&~yard,top,0); sm=ND.gaussian_filter(ND.maximum_filter(veg,3),1.6); used=np.zeros((H,W),bool); T=[]
for q in np.argsort(-sm,axis=None):
    b,a=divmod(int(q),W); h=float(veg[max(0,b-3):b+4,max(0,a-3):a+4].max())
    if sm[b,a]<.9: break
    if used[b,a] or h<1.3: continue
    r=max(3,int(h*.8)); used[max(0,b-r):b+r+1,max(0,a-r):a+r+1]=1; X,Z=w+a/2,t-b/2; T.append((X,Z,float(gy(X,Z)),min(h,12)))
print('trees',len(T),'tallest',max(q[3] for q in T))
# ---- the picture of the ground: color, and in the fourth channel how green it is, for the seasons
ROAD=P([(2000,440),(1800,415),(1600,392),(1500,405),(1400,435),(1290,455),(1230,430),(1150,380),(1060,369),(980,387),(900,407),(800,403),(720,400),(665,425),(610,475),(560,503),(500,512),(430,505),(380,470),(330,400),(300,330),(292,268)])
LOT=P([(497,350),(520,300),(560,262),(600,245),(690,232),(722,262),(730,320),(700,372),(640,400),(590,418),(555,405)]); X=2; big=lambda q:((q[0]-w)*2*X,(t-q[1])*2*X); im=Image.new('RGBA',(W*X,H*X),(208,194,162,0)); d=ImageDraw.Draw(im)
def smooth(L,m=8):
    L=[np.array(q) for q in L]; L=[L[0]]+L+[L[-1]]; o=[]
    for a in range(1,len(L)-2):
        for u in np.arange(m)/m: p0,p1,p2,p3=L[a-1:a+3]; o.append(.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
    return o+[L[-1]]
rng=np.random.default_rng(4); green=ND.gaussian_filter((sm>.35).astype('f4'),5)
im=np.zeros((H,W,4),'f4')+(208,194,162,0); no=sum(ND.gaussian_filter(rng.normal(size=(H,W)),q)*q*a for q,a in((1,.6),(3,.9),(9,1.)))
gw=np.clip((green+.07*no)*2.2-.25,0,1)*mask([SHORE]); ii,jj=np.meshgrid(np.arange(W)/2+w,t-np.arange(H)/2); dune=np.clip((gy(ii,jj)-3.2)*1.2,0,1)*np.clip((jj+.0)/8,0,1)*np.clip((150-jj)/14,0,1)*np.clip((ii+190)/30,0,1); grass=np.clip(dune*(.45+.35*no),0,.8)*(1-gw)
for q in range(3): im[...,q]=im[...,q]*(1-grass)+(170,164,112)[q]*grass; im[...,q]=im[...,q]*(1-gw)+(92,98,58)[q]*gw
im[...,3]=255*np.clip(grass*.7+gw,0,1)*mask([SHORE]); im[...,:3]*=(1+.05*no)[...,None]; im=im.clip(0,255).astype('u1'); each=lambda im,f: Image.merge('RGBA',[f(q) for q in im.split()])        # one channel at a time: otherwise a resize takes the color out of what is clear
im=each(Image.fromarray(im,'RGBA'),lambda q:q.resize((W*X,H*X),1)); d=ImageDraw.Draw(im)
DIRT,GRAVEL,ASPH=(176,162,138,0),(158,156,152,0),(112,111,110,0)
for g in YARDS[:2]+YARDS[3:]: d.polygon([big(q) for q in g],fill=DIRT)
d.polygon([big(q) for q in[(8,30),(13,24),(13,8.5),(24,8.5),(34,16),(36,34),(20,38)]],fill=GRAVEL); d.polygon([big(q) for q in[(-34,30),(-30,40),(-14,38),(-14,17),(-9,13),(-9,8),(-20,8),(-28,16)]],fill=GRAVEL)
d.polygon([big(q) for q in YARDS[2]],fill=(126,140,92,120)); d.polygon([big(q) for q in[(-11,-3.4),(14,-3),(15,2),(13,5),(-10,5.4)]],fill=(140,146,98,130)); d.polygon([big(q) for q in[(117,-13),(152,-13),(152,-1),(117,-1)]],fill=(120,142,84,150)); d.polygon([big(q) for q in LOT],fill=(146,144,140,0)); C=[big(q) for q in smooth(ROAD)]
d.line(C,fill=(128,124,118,0),width=int(9.6*2*X),joint='curve'); d.line(C,fill=ASPH,width=int(8*2*X),joint='curve'); d.line(C,fill=(196,168,72,0),width=1,joint='curve')
d.polygon([big(q) for q in[(-44,34),(-30,42),(-22,30),(-22,-8),(-27.5,-8),(-27.5,24)]],fill=(186,180,168,0))          # the boat ramp
for a in range(9):                                             # parking lines in the beach's lot
    for b in range(2): u=np.array(LOT[1])+(8+a*6,-6-b*22+a*1.4); d.line([big(u),big(u+(3,5))],fill=(205,204,198,0),width=1)
im=np.asarray(each(im,lambda q:q.filter(ImageFilter.GaussianBlur(.6)).resize((W,H),1))).copy(); im[...,3]=128+im[...,3]//2          # never clear, since browsers may drop the color of a clear pixel
Image.fromarray(im).save(OUT+'/sinai.png',optimize=True)
# ---- pack: a header, the two grids in centimeters, then the trees: e, n in quarter meters, ground in cm, height in tenths
h=json.dumps(dict(cx=CX,cz=CZ,core=CORE,wide=WIDE,trees=len(T)),separators=(',',':')).encode(); h+=b' '*(-len(h)%4)
b=b'SNAI'+struct.pack('<I',len(h))+h+b''.join(np.rint(g*100).astype('<i2').tobytes() for g in G)+np.array([[round(a*4),round(b_*4),round(g*100),round(h_*10)] for a,b_,g,h_ in T],'<i2').tobytes()
open(OUT+'/sinai.bin','wb').write(gzip.compress(b,9)); print([g.shape for g in G],[os.path.getsize(OUT+'/sinai.'+q) for q in('bin','png')])
