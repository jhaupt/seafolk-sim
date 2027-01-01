"""Turns charts/data into site/map.bin: a grid of bottom and land heights, plus buoys, beacons, lights, rocks and names.

pip install numpy scipy shapely pillow pyproj;  python3 charts/build_map.py
Heights are meters above mean lower low water, the zero of the chart. Below the waterline they come from NOAA's soundings,
contours and depth areas; above it from USGS, with the tops of woods from Meta's canopy heights. Run fetch_land.py first.
Not for navigation.
"""
import json,csv,os,gzip,struct,collections,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ND
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from scipy.spatial import cKDTree
from shapely.geometry import shape,Polygon
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); D=os.path.join(H,'data'); OUT=os.path.join(H,'..','site','map.bin')
CELL=20; SUB=4                       # grid spacing in meters; the shoreline is measured on a mask this many times finer
W_,S_,E_,N_=-73.17,40.7317,-71.83,41.3067847  # the south edge was 40.87 until the south shore came, 12 whole tiles more. the box of extract.py. The north edge was 41.18 until 31 December 2026 and moved by 11 whole tiles of 64 cells, so that the finer pieces stay as they were
LON0,LAT0=-72.500,40.935             # the origin of the world: the middle of Great Peconic Bay
KZ=111132.95-559.85*np.cos(2*np.radians(41.02))+1.17*np.cos(4*np.radians(41.02))        # meters per degree at the middle of the map
KX=111412.88*np.cos(np.radians(41.02))-93.5*np.cos(3*np.radians(41.02))+.12*np.cos(5*np.radians(41.02))
# high water above the chart's zero, and that zero below NAVD88, the zero of the ground heights. Long Island Sound, north of the
# line NECK, follows NOAA's tide stations at Port Jefferson, Mattituck Inlet and Plum Gut; the Peconics get one value (estimate)
NECK=[(-73.3,40.905),(-72.67,40.935),(-72.60,40.960),(-72.52,41.000),(-72.45,41.030),(-72.40,41.060),(-72.36,41.113),(-72.30,41.145),(-72.235,41.162),(-72.15,41.180),(-71.9,41.200)]
TIDE=[(-73.077,2.08,1.13),(-72.562,1.61,.87),(-72.205,.85,.59)]; BAY=(.85,.5)
# the south shore, south of the line SPINE along the middle of the South Fork: NOAA's stations at Smith Point Bridge, Moriches Inlet, Shinnecock Bay and the two inlets. In between are estimates
SPINE=[(-73.3,40.850),(-72.75,40.865),(-72.60,40.880),(-72.50,40.886),(-72.44,40.888),(-72.35,40.910),(-72.20,40.962),(-72.10,40.986),(-72.05,41.000),(-71.95,41.035),(-71.82,41.060)]
SOUTH=[(-73.05,.38,.3),(-72.868,.40,.3),(-72.755,.70,.45),(-72.68,.60,.4),(-72.562,.75,.47),(-72.500,.89,.53),(-72.40,.98,.55)]
WHARVES=[[(-73.0840,40.9535),(-73.0665,40.9455)],[(-72.3690,41.1075),(-72.3440,41.0940)],[(-73.0410,40.9628),(-73.0230,40.9560)],[(-72.2965,41.0050),(-72.2945,41.0030),15.5],[(-71.9410,41.0752),(-71.9250,41.0668),8.],[(-71.93175,41.06995),(-71.9300,41.0695)],[(-72.3076,41.1371),(-72.3044,41.1360)],[(-72.1088,41.0900),(-72.1064,41.0880),32]]   # north-west and south-east corners: Port Jefferson, Greenport, Mt. Sinai, Sag Harbor's Long Wharf, Lake Montauk (two), Orient's wharf
PORTS=[__import__(n).PORT for n in('greenport','sinai','jamesport','sagharbor','montauk','orient','newsuffolk','smithcove','northwest','gardiners','plum','fishers','robins','greatgull','canal','northsea','acabonack','napeague','threemile','coecles','coeclesyard','mattituck','southold','cutchogue','jamescreek','westneck','flanders','sebonac','stirling','dering','millcreek','budds','orientpoint','noyack','sagcove','halls','richmond','shinnecock','moriches','canalsouth','smithcreek','westhampton','centermoriches','smithpoint','quogue','riverhead','speonk','eastmoriches','eastquogue')]
import inlet      # the inlet of Mt. Sinai Harbor, newer than the chart
def tidal(lon,lat,k): lon=np.asarray(lon); t=np.array(TIDE).T; u=np.array(SOUTH).T; lat=np.asarray(lat); return np.where(lat>np.interp(lon,*zip(*NECK)),np.interp(lon,t[0],t[k]),np.where(lat<np.interp(lon,*zip(*SPINE)),np.interp(lon,u[0],u[k]),BAY[k-1])).astype('f4')
def fc(n): return json.load(open(os.path.join(D,n+'.geojson')))['features']
def xy(lon,lat): return -(np.asarray(lon)-LON0)*KX,(np.asarray(lat)-LAT0)*KZ   # world: x west, z north
nx=int((E_-W_)*KX/CELL); nz=int((N_-S_)*KZ/CELL); X0,Z0=[float(v) for v in xy(W_,N_)]; X0-=CELL/2; Z0-=CELL/2   # centre of the north-west cell

def polys(g): g=shape(g) if isinstance(g,dict) else g; return [g] if g.geom_type=='Polygon' else [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
A=fc('depth_areas'); L=fc('land'); A.sort(key=lambda f:f['properties'].get('kind')=='DRGARE')   # dredged channels go on top
lo,hi=[0,0],[0,0]
for f in A: a,b=f['properties'].get('DRVAL1'),f['properties'].get('DRVAL2'); a=float(a or 0); lo.append(a); hi.append(float(b) if b is not None else a+.6)
DIG=[(p.ring(g),d) for p in PORTS for g,d in p.DIG]      # water that a port says is there and the chart does not show
for _,d in DIG: lo.append(d); hi.append(d+.3)
lo.append(0.); hi.append(6.)      # Mt. Sinai's inlet, see cover
LO,HI=np.array(lo),np.array(hi)
def cover(x0,z0,nx,nz,cell,sub):
    """which depth area, or land, covers each point of a grid, and the distance to the shoreline, + on land"""
    k=sub/cell; w,h=nx*sub,nz*sub; lab=Image.new('I',(w,h),0)
    def px(c): x,z=xy(*np.asarray(c)[:,:2].T); return list(map(tuple,np.c_[(x0+cell/2-x)*k-.5,(z0+cell/2-z)*k-.5]))
    def fill(g,v):
        d=ImageDraw.Draw(lab)
        for p in polys(g):
            if p.is_empty: continue
            q=np.array(px(p.exterior.coords)); a=np.floor(q.min(0)).astype(int)-1; b=np.ceil(q.max(0)).astype(int)+2; a=np.maximum(a,0); b=np.minimum(b,[w,h])
            if (b<=a).any(): continue
            if not p.interiors: d.polygon(list(map(tuple,q)),fill=v); continue
            m=Image.new('1',tuple(int(e) for e in b-a)); e=ImageDraw.Draw(m); e.polygon(list(map(tuple,q-a)),fill=1)
            for t in p.interiors: e.polygon(list(map(tuple,np.array(px(t.coords))-a)),fill=0)
            lab.paste(v,(int(a[0]),int(a[1])),m)
    for n,f in enumerate(A): fill(f['geometry'],n+2)
    for f in L: fill(f['geometry'],1)
    for n,g in enumerate(DIG): fill(Polygon(g[0]),len(A)+2+n)
    lab=np.asarray(lab).astype(np.int32); ix=ND.distance_transform_edt(lab==0,return_distances=False,return_indices=True); lab=lab[tuple(ix)]   # seams between charts, and where there is no chart
    # the chart draws wharves as land. Around the harbors where harbor.py builds them, land narrower than 25 m becomes water again
    px_=cell/sub
    for box in WHARVES:
      c=[px([q])[0] for q in box[:2]]; hw=box[2] if len(box)>2 else 12.5; (i0,j0),(i1,j1)=[(int(np.clip(a,0,lab.shape[1])),int(np.clip(b,0,lab.shape[0]))) for a,b in c]
      if i1-i0>9 and j1-j0>9:
        q=lab[j0:j1,i0:i1].copy(); l=q==1; core=ND.distance_transform_edt(l)>hw/px_; thin=l&(ND.distance_transform_edt(~core)>hw/px_); ix=ND.distance_transform_edt(q<=1,return_distances=False,return_indices=True); q[thin]=q[tuple(ix)][thin]; lab=lab.copy(); lab[j0:j1,i0:i1]=q
    # Mt. Sinai's inlet from the photograph of 2023: a last kind of area, 0 to 6 m deep, where the chart has land and there is water now
    px2,pz2=x0+cell/2-(np.arange(lab.shape[1])+.5)/k,z0+cell/2-(np.arange(lab.shape[0])+.5)/k; i=np.nonzero((px2>inlet.BOX[0])&(px2<inlet.BOX[2]))[0]; j=np.nonzero((pz2>inlet.BOX[1])&(pz2<inlet.BOX[3]))[0]
    if len(i) and len(j): s_=np.s_[j[0]:j[-1]+1,i[0]:i[-1]+1]; l_=inlet.look(*np.meshgrid(px2[i],pz2[j]))[0]; lab=lab.copy(); q=lab[s_]; q[(q==1)&~l_]=len(A)+2+len(DIG); q[l_]=1
    land=lab==1; sd=(ND.distance_transform_edt(land).astype('f4')-ND.distance_transform_edt(~land).astype('f4'))*cell/sub
    c=sub//2; lab=lab[c::sub,c::sub]; sd=sd.reshape(nz,sub,nx,sub).mean((1,3)); return sd>0,sd,LO[lab],HI[lab]
print('grid',nx,nz)
# ---- the bottom, from every sounding and every contour, kept inside the limits of its depth area
P=[]; V=[]; S=list(csv.DictReader(open(D+'/soundings.csv'))); x,z=xy([float(r['lon']) for r in S],[float(r['lat']) for r in S]); SP=np.c_[x,z]; SV=np.array([float(r['depth_m']) for r in S]); P.append(SP); V.append(SV)
def dens(g,v,st=25):
    g=shape(g); g=g.boundary if g.geom_type.endswith('Polygon') else g
    for l in getattr(g,'geoms',[g]):
        q=np.c_[xy(*np.array(l.coords)[:,:2].T)]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; t=np.linspace(0,s[-1],max(2,int(s[-1]/st)+1)); P.append(np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]); V.append(np.full(len(t),float(v)))
for f in fc('depth_contours'): dens(f['geometry'],f['properties']['VALDCO'])
# the natural shoreline is high water; at a bulkhead or wharf the water stays deep up to the wall
hard=[shape(f['geometry']) for f in fc('shoreline') if f['properties']['kind']=='SLCONS' and str(f['properties'].get('CATSLC') or '0').split('.')[0] in('4','5','6','10','15','16')]
from shapely import STRtree,points as pts_
n0=len(P)
for f in L: dens(f['geometry'],0)
q=np.concatenate(P[n0:]); del P[n0:],V[n0:]; lon,lat=LON0-q[:,0]/KX,LAT0+q[:,1]/KZ; i,_=STRtree([g.buffer(5e-5) for g in hard]).query(pts_(lon,lat),predicate='within'); k=np.ones(len(q),bool); k[i]=0; P.append(q[k]); V.append(-tidal(lon,lat,1)[k])
P=np.concatenate(P); V=np.concatenate(V); _,i=np.unique(np.round(P/2),axis=0,return_index=True); P=P[i]; V=V[i]; print('points for the bottom',len(P))
LIN,NEAR=LinearNDInterpolator(P,V),NearestNDInterpolator(P,V)
# ---- land: ground from USGS 3DEP, trees from Meta's canopy heights, cover from ESA WorldCover (all from fetch_land.py)
from pyproj import Transformer
import glob
CA=os.path.join(H,'.cache')
def grid(name,lon,lat,order=1,blur=0):
    z=np.load(os.path.join(CA,name)); a=z['a'].astype('f4'); l,b,r,t=z['b']; a=np.where(a<-100,0,a); a=ND.uniform_filter(a,blur) if blur else a
    x,y=(lon,lat) if '3857' not in str(z['crs']) else Transformer.from_crs(4326,3857,always_xy=True).transform(lon,lat)
    return ND.map_coordinates(a,[(t-y)/(t-b)*a.shape[0]-.5,(x-l)/(r-l)*a.shape[1]-.5],order=order,mode='constant',cval=np.nan)
def most(names,lon,lat,blur):
    o=np.full(np.shape(lon),np.nan,'f4')
    for f in sorted(glob.glob(os.path.join(CA,names))): o=np.fmax(o,grid(os.path.basename(f),lon,lat,1,blur))
    return np.nan_to_num(o)
def dem(lon,lat,blur=0): return most('dem4*.npz',lon,lat,blur)
def trees(lon,lat,blur=0): return most('chm_0*.npz',lon,lat,blur)
def surface(x0,z0,nx,nz,cell,sub,blur=2):
    """heights and kinds of ground on one grid"""
    land,sd,lo,hi=cover(x0,z0,nx,nz,cell,sub); gx,gz=np.meshgrid(x0-np.arange(nx)*cell,z0-np.arange(nz)*cell); w=~land; lon,lat=LON0-gx/KX,LAT0+gz/KZ; mh=tidal(lon,lat,1)
    d=LIN(gx[w],gz[w]); b=np.isnan(d); d[b]=NEAR(gx[w][b],gz[w][b])
    near=np.where((lo[w]<=0)&(hi[w]>0),0.05,lo[w]); d=np.clip(d,np.where(lo[w]<0,-mh[w],near),np.maximum(hi[w],near))
    Y=np.zeros((nz,nx),'f4'); Y[w]=-d
    m=inlet.inbox(gx,gz); g0=np.zeros(gx.shape)
    if m.any(): a=gx[m],gz[m]; l,up,deep,on=inlet.look(*a); f=inlet.fade(*a); y=Y[m]; g0[m]=np.where(l,np.minimum(up,mh[m]+1),0); Y[m]=np.where(land[m],y,y*(1-f)+f*np.where(on,np.minimum(up,mh[m]),np.clip(y,np.minimum(deep,up),up)))
    ground=np.maximum(np.maximum(dem(lon,lat,blur)+tidal(lon,lat,2),mh+.1),g0); chm=trees(lon,lat,blur); wc=np.nan_to_num(np.fmax.reduce([grid(f'cover{n}.npz',lon,lat,order=0) for n in('','_e','_n','_en','_s','_es')])).astype(int)
    wood=land&(chm>=5.5)&(ND.minimum_filter(chm,footprint=ND.generate_binary_structure(2,1))>=3)
    K=np.select([~land,wood,land&(chm>=3),wc==40,wc==50,wc==60,(wc==90)|(wc==95),wc==20,(sd<30)&(ground<mh+1.8)&(wc!=30)&(wc!=10)],[0,1,8,3,4,5,6,7,5],2).astype('u1')   # 1 woods 2 grass 3 crops 4 built up 5 sand 6 marsh 7 scrub 8 scattered trees 9 paved
    return Y,K,ground,land,wood,sd,chm
Y,KIND,ground,land,wood,sd,chm=surface(X0,Z0,nx,nz,CELL,SUB)
Y=np.where(land,ground+np.where(wood,chm*.95,0),Y); far=land&(sd>1500); gz=(LAT0+(Z0-np.arange(nz)*CELL)/KZ)[:,None]; gx=(LON0-(X0-np.arange(nx)*CELL)/KX)[None]; far|=land&(sd>250)&(gz>np.interp(gx,(-72.3,-72.25),(41.1,41.296))); Y=np.where(far,np.round(ND.uniform_filter(Y,3)),Y)   # inland, whole meters are enough; in Connecticut a little sooner
# ---- finer pieces, whole tiles of 64 cells so that the page can swap them in: Port Jefferson, Greenport, Mt. Sinai, Great Peconic Bay Marina, Sag Harbor, Lake Montauk, Orient, New Suffolk with Cutchogue's creeks, Smith Cove, Northwest Creek and Cedar Point, Gardiners Island's basin, Plum Gut Harbor, the west of Fishers Island, Robins Island's north, Great Gull Island, the Shinnecock Canal's north end, North Sea, Louse Point, Lazy Point, 5 m
FINE=[]
def paved(x0,z0,nx,nz,cell):
    im=Image.new('1',(nx,nz)); d=ImageDraw.Draw(im); px=lambda g:[tuple(float(v) for v in((x0-x)/cell,(z0-z)/cell)) for e in g if e for x,z in[xy(e['lon'],e['lat'])]]
    W=dict(motorway=14,trunk=14,primary=12,secondary=11,tertiary=9,residential=7,unclassified=7,service=5)
    for e in json.load(open(CA+'/osm/port.json'))['elements']+json.load(open(CA+'/osm/roads.json'))['elements']+json.load(open(CA+'/osm/roads_e.json'))['elements']+json.load(open(CA+'/osm/roads_n.json'))['elements']+json.load(open(CA+'/osm/roads_s.json'))['elements']+json.load(open(CA+'/osm/sag.json'))['elements']+json.load(open(CA+'/osm/montauk.json'))['elements']+json.load(open(CA+'/osm/orient.json'))['elements']+json.load(open(CA+'/osm/newsuffolk.json'))['elements']:
        t=e['tags']
        if 'geometry' not in e or t.get('parking')=='underground': continue
        q=px(e['geometry'])
        if t.get('amenity')=='parking' and len(q)>3: d.polygon(q,fill=1)
        elif t.get('highway') in W: d.line(q,fill=1,width=max(1,round(W[t['highway']]/cell)))
    for p in PORTS:
        for g in p.BARE: d.polygon(px([dict(zip(('lon','lat'),v)) for v in p.ring(g)]),fill=1)      # yards and parking around the harbors, traced from the photographs
    return np.asarray(im)
for w,s_,e,n,cell in[(-73.102,40.945,-73.063,40.975,5),(-72.3710,41.0800,-72.3420,41.1180,5),(-73.046,40.9575,-73.0225,40.9668,5),(-72.5875,40.931,-72.580,40.9375,5),(-72.3015,40.9995,-72.2880,41.0095,5),(-71.9455,41.0655,-71.9240,41.0800,5),(-72.3090,41.1330,-72.2990,41.1425,5),(-72.4800,40.9880,-72.4540,41.0180,5),(-72.3200,41.0385,-72.3085,41.0545,5),(-72.2560,41.0070,-72.2425,41.0140,5),(-72.2650,41.0385,-72.2540,41.0435,5),(-72.1140,41.0870,-72.1020,41.0935,5),(-72.2125,41.1680,-72.2005,41.1755,5),(-72.0345,41.2535,-72.0035,41.2690,5),(-72.4735,40.9690,-72.4590,40.9790,5),(-72.1240,41.1995,-72.1145,41.2045,5),(-72.5050,40.8895,-72.4985,40.8990,5),(-72.4190,40.9349,-72.3950,40.9580,5),(-72.1395,41.0188,-72.1320,41.0248,5),(-72.0635,41.0025,-72.0557,41.0144,5),(-72.1900,40.9985,-72.1770,41.0375,5),(-72.3235,41.0660,-72.3130,41.0810,5),(-72.5625,40.9795,-72.5270,41.0185,5),(-72.4320,41.0440,-72.4080,41.0620,5),(-72.3560,41.0440,-72.3370,41.0640,5),(-72.6245,40.9285,-72.6080,40.9385,5),(-72.4480,40.9110,-72.4370,40.9200,5),(-72.4760,40.8955,-72.4660,40.9020,5),(-72.4115,41.0660,-72.3830,41.0830,5),(-72.2453,41.1500,-72.2400,41.1555,5),(-72.3620,40.9900,-72.3400,41.0050,5),(-72.5150,40.9860,-72.5030,40.9940,5),(-72.4540,41.0200,-72.4100,41.0410,5),(-72.5050,40.8385,-72.4700,40.8510,5),(-72.7625,40.7800,-72.7455,40.7940,5),(-72.7600,40.7600,-72.7490,40.7690,5),(-72.5045,40.8805,-72.4970,40.8862,5),(-72.5285,40.8555,-72.5225,40.8630,5),(-72.6456,40.7937,-72.6362,40.8095,5),(-72.8052,40.7837,-72.7850,40.7984,5),(-72.8750,40.7396,-72.8660,40.7483,5),(-72.5905,40.8175,-72.5850,40.8202,5),(-72.8685,40.7330,-72.8575,40.7378,5),(-72.6632,40.9150,-72.6440,40.9192,5),(-72.7275,40.8135,-72.7188,40.8222,5),(-72.7565,40.8007,-72.7522,40.8046,5),(-72.5778,40.8396,-72.5702,40.8477,5)]:
    (xa,za),(xb,zb)=xy(w,n),xy(e,s_); f=CELL//cell; i0,j0=[int(max(0,v)//64)*64 for v in((X0-xa)/CELL,(Z0-za)/CELL)]; ni,nj=[int(-(-(v-o)//64))*64 for v,o in(((X0-xb)/CELL,i0),((Z0-zb)/CELL,j0))]
    fx,fz=X0+(CELL-cell)/2-i0*CELL,Z0+(CELL-cell)/2-j0*CELL; a=ni*f,nj*f
    y,k,g_,l_,wd,sd_,c_=surface(fx,fz,*a,cell,2,0); k=np.where((k==5)&(sd_>12)&(len(FINE)==1),2,k)      # Greenport's beaches are narrow
    g_=ND.gaussian_filter(g_,1.)
    for p in PORTS:
        for g,h_,fill in[(*q,0) for q in p.FLAT]+[(*q,1) for q in p.FILL]+[(*q,2) for q in p.BANK]: m=Image.new('1',a); ImageDraw.Draw(m).polygon([(float((fx-x)/cell),float((fz-z)/cell)) for x,z in(xy(*q) for q in p.ring(g))],fill=1); m=np.asarray(m); g_=np.where(m,np.maximum(h_,g_) if fill==2 else h_,g_); wd=wd&~m; l_=l_|m if fill else l_
    k=np.where(l_&~wd&paved(fx,fz,*a,cell),9,k).astype('u1'); y=np.where(l_,g_+np.where(wd,c_*.95,0),y)
    FINE.append((dict(i=i0,j=j0,nx=a[0],nz=a[1],cell=cell),y,k)); np.savez_compressed(CA+'/fine%d.npz'%(len(FINE)-1),ground=g_.astype('f4'),land=l_,wood=wd,x0=fx,z0=fz,cell=cell); print('finer piece',a,'cells of',cell,'m')
# ---- how well does it match? every sounding against the grid
def at(x,z,G=Y): return ND.map_coordinates(G,[(Z0-z)/CELL,(X0-x)/CELL],order=1,mode='nearest')
ok=(np.abs((X0-SP[:,0])/CELL-nx/2)<nx/2-1)&(np.abs((Z0-SP[:,1])/CELL-nz/2)<nz/2-1); e=-at(SP[ok,0],SP[ok,1])-SV[ok]; sh=SV[ok]<6
print('soundings under 6 m: median error %.2f, 90%% within %.2f m; all: 90%% within %.2f'%(np.median(np.abs(e[sh])),np.quantile(np.abs(e[sh]),.9),np.quantile(np.abs(e),.9)))
# ---- things on the chart
r1=lambda v:round(float(v),1); num=lambda v:None if v in(None,'') else float(v)
B=[];BP=[]
for f in fc('buoys_and_beacons'):
    p=f['properties']; x,z=xy(*f['geometry']['coordinates'][:2]); x,z=inlet.light(float(x),float(z))
    if any(abs(x-a)+abs(z-c)<3 for a,c in BP): continue
    BP.append((x,z)); bn=p['kind'].startswith('BCN'); B.append(dict(x=r1(x),z=r1(z),n=p.get('OBJNAM') or '',k=p['kind'][3:],b=int(bn),s=int(float((p.get('BCNSHP') if bn else p.get('BOYSHP')) or 0)),c=[int(q) for q in str(p.get('COLOUR') or '').split(',') if q],p=int(float(p.get('COLPAT') or 0)),l=int(float(p.get('CATLAM') or 0))))
T=cKDTree(np.array(BP)); LI=[]
LK=[(p.get('OBJNAM'),*[float(v) for v in xy(*shape(f['geometry']).centroid.coords[0])]) for f in fc('landmarks_and_buildings') for p in [f['properties']] if p.get('OBJNAM')]
def named(x,z): return next((n for n,a,c in LK if abs(a-x)+abs(c-z)<60),'')
for f in fc('lights'):
    p=f['properties']; x,z=inlet.light(*[float(v) for v in xy(*f['geometry']['coordinates'][:2])]); q,i=T.query([x,z]); LI.append(dict(x=r1(x),z=r1(z),o=int(i) if q<4 else -1,n=p.get('OBJNAM') or named(float(x),float(z)),c=int(str(p.get('COLOUR') or 1).split(',')[0]),r=int(float(p.get('LITCHR') or 1)),g=p.get('SIGGRP') or '',t=num(p.get('SIGPER')),h=num(p.get('HEIGHT')),v=num(p.get('VALNMR')),a=[num(p.get('SECTR1')),num(p.get('SECTR2'))]))
RK=[]
for f in fc('wrecks_rocks_obstructions'):
    p=f['properties']
    if f['geometry']['type']!='Point' or p['kind']=='OBSTRN': continue
    x,z=[float(v) for v in xy(*f['geometry']['coordinates'][:2])]; v=num(p.get('VALSOU')); wl=int(float(p.get('WATLEV') or 3)); fl=float(at(np.array([x]),np.array([z]))[0])
    if fl>.5: continue                       # on what the grid calls land
    top=-v if v is not None else {4:.4,5:0.,2:1.2}.get(wl,min(-.6,fl+.7))   # no depth on the chart: 4 covers and uncovers, 5 awash, 3 always under. Tops are estimates
    if p['kind']=='WRECKS' and v is None and wl==3: top=min(-1.5,fl+1.5)
    RK.append([r1(x),r1(z),round(max(top,fl),2),int(p['kind']=='WRECKS')])
# ---- tall things that a sailor would notice. Heights are typical ones unless the map gives one
MK=[];SEEN=[]
def mark(kind,lon,lat,h,name=''):
    x,z=[float(v) for v in xy(lon,lat)]
    if any(k==kind and abs(x-a)+abs(z-c)<80 for k,a,c in SEEN) or not(abs((X0-x)/CELL-nx/2)<nx/2-2 and abs((Z0-z)/CELL-nz/2)<nz/2-2): return
    SEEN.append((kind,x,z)); MK.append([kind,r1(x),r1(z),r1(at(np.array([x]),np.array([z]),ground.astype('f4'))[0]),h,name])
for e in json.load(open(CA+'/osm/structures.json'))['elements']+json.load(open(CA+'/osm/structures_e.json'))['elements']+json.load(open(CA+'/osm/structures_n.json'))['elements']+json.load(open(CA+'/osm/structures_s.json'))['elements']:
    t=e['tags']; k=t.get('man_made'); b=e.get('bounds'); lon,lat=(e['lon'],e['lat']) if 'lon' in e else ((b['minlon']+b['maxlon'])/2,(b['minlat']+b['maxlat'])/2)
    try: hh=float(t.get('height',0))
    except ValueError: hh=0
    if k=='water_tower': mark('wtower',lon,lat,hh or 38,'Water tower')
    elif k=='windmill': mark('mill',lon,lat,hh or 13,t.get('name','Windmill'))
    elif k in('mast','tower') and t.get('tower:type')=='communication': mark('mast',lon,lat,hh or 45,'Radio mast')
for f in fc('landmarks_and_buildings'):
    p=f['properties']; k=str(p.get('CATLMK') or ''); c=shape(f['geometry']).centroid
    if k=='20': mark('spire',c.x,c.y,22,'Church spire')
    if k=='18': mark('mill',c.x,c.y,13,p.get('OBJNAM') or 'Windmill')
print(collections.Counter(m[0] for m in MK))
NM={}
for f in fc('place_names'):
    n=f['properties'].get('OBJNAM')
    if not n: continue
    g=shape(f['geometry']); q=g.representative_point(); a=g.area*KX*KZ/1e6
    if n not in NM or a>NM[n][3]: x,z=xy(q.x,q.y); NM[n]=[n,int(x),int(z),round(a,2),int(f['properties']['kind']=='SEAARE')]
NM=sorted(NM.values(),key=lambda q:-q[3])
# ---- pack: tenths of a meter, each row as differences, high bytes then low bytes
def planes(Y,K): q=np.round(Y*10).astype('i2'); q=np.diff(q,axis=1,prepend=np.zeros((len(q),1),'i2')).astype('<i2').tobytes(); raw=np.frombuffer(q,'u1').reshape(-1,2); return raw[:,1].tobytes()+raw[:,0].tobytes()+K.tobytes()
h=json.dumps(dict(nx=nx,nz=nz,cell=CELL,x0=X0,z0=Z0,lon0=LON0,lat0=LAT0,kx=KX,kz=KZ,neck=[[int(v) for v in xy(*q)] for q in NECK],tide=[[int(xy(q[0],41)[0]),q[1]] for q in TIDE],bay=BAY[0],spine=[[int(v) for v in xy(*q)] for q in SPINE],south=[[int(xy(q[0],41)[0]),q[1]] for q in SOUTH],fine=[f[0] for f in FINE],buoys=B,lights=LI,rocks=RK,names=NM,marks=MK),separators=(',',':')).encode(); h+=b' '*(-len(h)%4)
o=gzip.compress(b'SEAM'+struct.pack('<I',len(h))+h+planes(Y,KIND)+b''.join(planes(y,k) for _,y,k in FINE),9,mtime=0); open(OUT,'wb').write(o)
print(len(B),'buoys and beacons',len(LI),'lights',len(RK),'rocks and wrecks',len(NM),'names;',round(len(o)/1e6,2),'MB, header',len(h))
np.savez_compressed(CA+'/grids.npz',ground=ground.astype('f4'),land=land,wood=wood,Y=Y.astype('f4'))   # for build_town.py
if '-v' in sys.argv: np.save(os.path.join(H,'.map.npy'),Y)
