"""Turns charts/data into site/map.bin: a grid of bottom and land heights, plus buoys, beacons, lights, rocks and names.

pip install numpy scipy shapely pillow;  python3 charts/build_map.py
Heights are meters above mean lower low water, the zero of the chart. Below the waterline they come from NOAA's soundings,
contours and depth areas. ABOVE it nothing is surveyed yet: beaches, rising ground and woods are invented from the distance
to the shore, so that there is something to look at until the lidar is in. Not for navigation.
"""
import json,csv,os,gzip,struct,collections,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ND
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from scipy.spatial import cKDTree
from shapely.geometry import shape
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'data'); OUT=os.path.join(H,'..','site','map.bin')
CELL=20; SUB=4                       # grid spacing in meters; the shoreline is measured on a mask this many times finer
W_,S_,E_,N_=-72.67,40.87,-72.02,41.18  # same box as extract.py
LON0,LAT0=-72.500,40.935             # the origin of the world: the middle of Great Peconic Bay
KZ=111132.95-559.85*np.cos(2*np.radians(41.02))+1.17*np.cos(4*np.radians(41.02))        # meters per degree at the middle of the map
KX=111412.88*np.cos(np.radians(41.02))-93.5*np.cos(3*np.radians(41.02))+.12*np.cos(5*np.radians(41.02))
MHW=.8                               # high water above the chart's zero, roughly right for the whole area (estimate)
def fc(n): return json.load(open(os.path.join(D,n+'.geojson')))['features']
def xy(lon,lat): return -(np.asarray(lon)-LON0)*KX,(np.asarray(lat)-LAT0)*KZ   # world: x west, z north
nx=int((E_-W_)*KX/CELL); nz=int((N_-S_)*KZ/CELL); X0,Z0=[float(v) for v in xy(W_,N_)]; X0-=CELL/2; Z0-=CELL/2   # centre of the north-west cell
def px(c,s): c=np.asarray(c)[:,:2]; return list(map(tuple,np.c_[(c[:,0]-W_)*KX/CELL*s-.5,(N_-c[:,1])*KZ/CELL*s-.5]))
def polys(g): g=shape(g) if isinstance(g,dict) else g; return [g] if g.geom_type=='Polygon' else [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
def fill(im,g,v):
    d=ImageDraw.Draw(im)
    for p in polys(g):
        if not p.interiors: d.polygon(px(p.exterior.coords,SUB),fill=v); continue
        m=Image.new('1',im.size); e=ImageDraw.Draw(m); e.polygon(px(p.exterior.coords,SUB),fill=1)
        for q in p.interiors: e.polygon(px(q.coords,SUB),fill=0)
        im.paste(v,(0,0),m)
print('grid',nx,nz)
# ---- which depth area, or land, covers each point
A=fc('depth_areas'); L=fc('land'); lab=Image.new('I',(nx*SUB,nz*SUB),0)
A.sort(key=lambda f:f['properties'].get('kind')=='DRGARE')   # dredged channels go on top
lo,hi=[0,0],[0,0]
for f in A:
    a,b=f['properties'].get('DRVAL1'),f['properties'].get('DRVAL2'); a=float(a or 0); lo.append(a); hi.append(float(b) if b is not None else a+.6); fill(lab,f['geometry'],len(lo)-1)
for f in L: fill(lab,f['geometry'],1)
lab=np.asarray(lab).astype(np.int32); ix=ND.distance_transform_edt(lab==0,return_distances=False,return_indices=True); lab=lab[tuple(ix)]; del ix   # seams between charts and the two corners with no chart
land=lab==1; sd=(ND.distance_transform_edt(land)-ND.distance_transform_edt(~land)).astype('f4')*CELL/SUB
c=SUB//2; lab=lab[c::SUB,c::SUB]; sd=sd.reshape(nz,SUB,nx,SUB).mean((1,3)); land=sd>0; lo,hi=np.array(lo)[lab],np.array(hi)[lab]
# ---- the bottom, from every sounding and every contour, kept inside the limits of its depth area
P=[]; V=[]; S=list(csv.DictReader(open(D+'/soundings.csv'))); x,z=xy([float(r['lon']) for r in S],[float(r['lat']) for r in S]); SP=np.c_[x,z]; SV=np.array([float(r['depth_m']) for r in S]); P.append(SP); V.append(SV)
def dens(g,v,st=25):
    g=shape(g); g=g.boundary if g.geom_type.endswith('Polygon') else g
    for l in getattr(g,'geoms',[g]):
        q=np.c_[xy(*np.array(l.coords)[:,:2].T)]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=np.linspace(0,s[-1],max(2,int(s[-1]/st)+1)); P.append(np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]); V.append(np.full(len(t),float(v)))
for f in fc('depth_contours'): dens(f['geometry'],f['properties']['VALDCO'])
for f in L: dens(f['geometry'],-MHW)
P=np.concatenate(P); V=np.concatenate(V); _,i=np.unique(np.round(P/2),axis=0,return_index=True); P=P[i]; V=V[i]; print('points for the bottom',len(P))
gx,gz=np.meshgrid(X0-np.arange(nx)*CELL,Z0-np.arange(nz)*CELL); w=~land
d=LinearNDInterpolator(P,V)(gx[w],gz[w]); b=np.isnan(d); d[b]=NearestNDInterpolator(P,V)(gx[w][b],gz[w][b])
near=np.where((lo[w]<=0)&(hi[w]>0),0.05,lo[w]); d=np.clip(d,np.where(lo[w]<0,-MHW,near),np.maximum(hi[w],near))
Y=np.zeros((nz,nx),'f4'); Y[w]=-d;
# ---- land: made up
def noise(scale,seed):
    r=np.random.default_rng(seed); q=r.random((int(nz*CELL/scale)+4,int(nx*CELL/scale)+4)); jj,ii=np.meshgrid(np.arange(nz)*CELL/scale,np.arange(nx)*CELL/scale,indexing='ij'); return ND.map_coordinates(q,[jj,ii],order=3,mode='nearest').astype('f4')
dd=np.maximum(sd,0); g=MHW+2.4*(1-np.exp(-dd/22))+np.clip((dd-60)/900,0,1)*(3+16*noise(1400,1)**2)
wood=np.clip((.55*noise(420,2)+.45*noise(130,3)-.36)/.10,0,1)*np.clip((dd-28)/25,0,1); canopy=wood*(7+7*noise(60,4))
Y=np.where(land,g+canopy,Y)
# ---- how well does it match? every sounding against the grid
def at(x,z,G=Y): return ND.map_coordinates(G,[(Z0-z)/CELL,(X0-x)/CELL],order=1,mode='nearest')
ok=(np.abs((X0-SP[:,0])/CELL-nx/2)<nx/2-1)&(np.abs((Z0-SP[:,1])/CELL-nz/2)<nz/2-1); e=-at(SP[ok,0],SP[ok,1])-SV[ok]; sh=SV[ok]<6
print('soundings under 6 m: median error %.2f, 90%% within %.2f m; all: 90%% within %.2f'%(np.median(np.abs(e[sh])),np.quantile(np.abs(e[sh]),.9),np.quantile(np.abs(e),.9)))
# ---- things on the chart
r1=lambda v:round(float(v),1); num=lambda v:None if v in(None,'') else float(v)
B=[];BP=[]
for f in fc('buoys_and_beacons'):
    p=f['properties']; x,z=xy(*f['geometry']['coordinates'][:2]); x,z=float(x),float(z)
    if any(abs(x-a)+abs(z-c)<3 for a,c in BP): continue
    BP.append((x,z)); bn=p['kind'].startswith('BCN'); B.append(dict(x=r1(x),z=r1(z),n=p.get('OBJNAM') or '',k=p['kind'][3:],b=int(bn),s=int(float((p.get('BCNSHP') if bn else p.get('BOYSHP')) or 0)),c=[int(q) for q in str(p.get('COLOUR') or '').split(',') if q],p=int(float(p.get('COLPAT') or 0)),l=int(float(p.get('CATLAM') or 0))))
T=cKDTree(np.array(BP)); LI=[]
LK=[(p.get('OBJNAM'),*[float(v) for v in xy(*shape(f['geometry']).centroid.coords[0])]) for f in fc('landmarks_and_buildings') for p in [f['properties']] if p.get('OBJNAM')]
def named(x,z): return next((n for n,a,c in LK if abs(a-x)+abs(c-z)<60),'')
for f in fc('lights'):
    p=f['properties']; x,z=xy(*f['geometry']['coordinates'][:2]); q,i=T.query([x,z]); LI.append(dict(x=r1(x),z=r1(z),o=int(i) if q<4 else -1,n=p.get('OBJNAM') or named(float(x),float(z)),c=int(str(p.get('COLOUR') or 1).split(',')[0]),r=int(float(p.get('LITCHR') or 1)),g=p.get('SIGGRP') or '',t=num(p.get('SIGPER')),h=num(p.get('HEIGHT')),v=num(p.get('VALNMR')),a=[num(p.get('SECTR1')),num(p.get('SECTR2'))]))
RK=[]
for f in fc('wrecks_rocks_obstructions'):
    p=f['properties']
    if f['geometry']['type']!='Point' or p['kind']=='OBSTRN': continue
    x,z=[float(v) for v in xy(*f['geometry']['coordinates'][:2])]; v=num(p.get('VALSOU')); wl=int(float(p.get('WATLEV') or 3)); fl=float(at(np.array([x]),np.array([z]))[0])
    if fl>.5: continue                       # on what the grid calls land
    top=-v if v is not None else {4:.4,5:0.,2:1.2}.get(wl,min(-.6,fl+.7))   # no depth on the chart: 4 covers and uncovers, 5 awash, 3 always under. Tops are estimates
    if p['kind']=='WRECKS' and v is None and wl==3: top=min(-1.5,fl+1.5)
    RK.append([r1(x),r1(z),round(max(top,fl),2),int(p['kind']=='WRECKS')])
NM={}
for f in fc('place_names'):
    n=f['properties'].get('OBJNAM')
    if not n: continue
    g=shape(f['geometry']); q=g.representative_point(); a=g.area*KX*KZ/1e6
    if n not in NM or a>NM[n][3]: x,z=xy(q.x,q.y); NM[n]=[n,int(x),int(z),round(a,2),int(f['properties']['kind']=='SEAARE')]
NM=sorted(NM.values(),key=lambda q:-q[3])
# ---- pack: tenths of a meter, each row as differences, high bytes then low bytes
q=np.round(Y*10).astype('i2'); q=np.where(land,2*np.round(Y*5).astype('i2')+(wood>.4),q)   # on land the odd numbers are woods
q=np.diff(q,axis=1,prepend=np.zeros((nz,1),'i2')).astype('<i2').tobytes(); raw=np.frombuffer(q,'u1').reshape(-1,2)
h=json.dumps(dict(nx=nx,nz=nz,cell=CELL,x0=X0,z0=Z0,lon0=LON0,lat0=LAT0,kx=KX,kz=KZ,mhw=MHW,buoys=B,lights=LI,rocks=RK,names=NM),separators=(',',':')).encode(); h+=b' '*(-len(h)%4)
o=gzip.compress(b'SEAM'+struct.pack('<I',len(h))+h+raw[:,1].tobytes()+raw[:,0].tobytes(),9,mtime=0); open(OUT,'wb').write(o)
print(len(B),'buoys and beacons',len(LI),'lights',len(RK),'rocks and wrecks',len(NM),'names;',round(len(o)/1e6,2),'MB, header',len(h))
if '-v' in sys.argv: np.save(os.path.join(H,'.map.npy'),Y)
