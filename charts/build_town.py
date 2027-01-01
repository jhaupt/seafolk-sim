"""Buildings, single trees, docks, breakwaters and bridges near the water, packed into site/town.bin. Run after build_map.py.

Footprints, docks and bridges: OpenStreetMap contributors (ODbL), and NOAA's charts for docks and breakwaters. Where trees stand and how
tall: Meta and WRI canopy height (CC BY 4.0), averaged over 10 m, so the exact trunk positions are not real.
Port Jefferson also gets boats on its moorings and in its slips, read from a public USGS aerial photograph by harbor.py.
Estimates: wall heights, roof shapes, dock widths and heights, bridge decks without a charted clearance.
"""
import sys
import json,glob,os,gzip,struct,collections,math
import numpy as np
from scipy import ndimage as ND
from shapely.geometry import Polygon,LineString,shape,box
from shapely import affinity
from shapely.strtree import STRtree
from shapely import points
import importlib.util
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); CA=os.path.join(H,'.cache'); D=os.path.join(H,'data')
M=json.loads(gzip.decompress(open(os.path.join(H,'..','site','map.bin'),'rb').read())[8:].split(b'"neck"')[0].rstrip(b',')+b'}')
CELL,X0,Z0,LON0,LAT0,KX,KZ,nx,nz=[M[k] for k in('cell','x0','z0','lon0','lat0','kx','kz','nx','nz')]
g=np.load(CA+'/grids.npz'); ground,land,wood=g['ground'],g['land'],g['wood']
spec=open(H+'/build_map.py').read(); part=lambda a,b:spec[spec.index(a):spec.index(b)]
ns=dict(np=np,ND=ND,os=os,H=H); exec(part('NECK=[','def fc(')+'from pyproj import Transformer\n'+part('import glob\nCA=','def surface('),ns)
def high(x,z): return float(ns['tidal'](LON0-x/KX,LAT0+z/KZ,1))      # mean high water there
def xy(lon,lat): return -(np.asarray(lon)-LON0)*KX,(np.asarray(lat)-LAT0)*KZ
def fine(k): F=np.load(CA+f'/fine{k}.npz'); return dict(F=F,x=float(F['x0']),z=float(F['z0']),c=float(F['cell']),G=np.where(F['land'],F['ground'],3.3).astype('f4'))
FI=[fine(k) for k in range(47)]; FN=FI[0]['F']; FZ=FI[0]['z']     # Port Jefferson, Greenport with Dering Harbor, Mt. Sinai the Great Peconic Bay Marina, Sag Harbor, Lake Montauk, Orient, New Suffolk with Cutchogue, Smith Cove, Northwest Creek, Cedar Point, Gardiners Island's basin, Plum Gut Harbor, the west of Fishers Island, Robins Island's north, Great Gull Island, the Shinnecock Canal's north end, North Sea, Louse Point, Lazy Point, Three Mile Harbor, the west side of Coecles Harbor Mattituck Creek with James Creek, Southold, West Neck Harbor, Meetinghouse Creek, Sebonac Creek and Cold Spring Pond, the marinas at Mill Creek, Orient Point, Noyack, Deep Hole Creek, Richmond and Corey Creeks, finer
def infine(x,z,o=None): return next((f for f in(o or FI) if 0<(f['x']-x)/f['c']<f['G'].shape[1]-1 and 0<(f['z']-z)/f['c']<f['G'].shape[0]-1),None)
def floor_(x,z): f=infine(x,z); return float(ND.map_coordinates(f['G'],[[(f['z']-z)/f['c']],[(f['x']-x)/f['c']]],order=1)[0]) if f else float(samp(gf,[x],[z])[0])
def samp(G,x,z,o=1): return ND.map_coordinates(G,[(Z0-np.asarray(z))/CELL,(X0-np.asarray(x))/CELL],order=o,mode='nearest')
l,n=ND.label(~land); sz=np.bincount(l.ravel()); sea=(l>0)&(sz[l]*CELL*CELL>2.5e5); dsea=ND.distance_transform_edt(~sea).astype('f4')*CELL; dland=ND.distance_transform_edt(~land).astype('f4')*CELL
gf=np.where(land,ground,1.9).astype('f4'); landf=land.astype('f4')
south=lambda x,z:LAT0+z/KZ<float(np.interp(LON0-x/KX,*zip(*ns['SPINE'])))      # the suburbs behind the south shore's bays
SHORE=700; CH=1280                     # meters inland that get buildings; size of the packing squares
# ---- buildings: every footprint becomes one to four rectangles
def ring(e): return [(-(p['lon']-LON0)*KX,(p['lat']-LAT0)*KZ) for p in e]
def rects(p,deep=0):
    m=p.minimum_rotated_rectangle
    if m.geom_type!='Polygon': return []
    c=np.array(m.exterior.coords)[:4]; a,b=c[1]-c[0],c[2]-c[1]; la,lb=np.hypot(*a),np.hypot(*b)
    if min(la,lb)<1.5: return []
    if p.area/m.area<.80 and deep<2 and p.area>45:
        L,W=(a,b) if la>lb else (b,a); o=c.mean(0); best=None
        for f in(-.25,-.12,0,.12,.25):      # cut across the long side where the pieces fit their boxes best
            q=o+L*f; k=Polygon([q-W,q+W,q+W+2*L,q-W+2*L]); A,B=p.intersection(k),p.difference(k); s=sum(x.minimum_rotated_rectangle.area for x in(A,B) if x.area>1)
            if best is None or s<best[0]: best=(s,A,B)
        if best[0]<m.area*.92: return [r for q in best[1:] for t in(getattr(q,'geoms',[q])) if t.geom_type=='Polygon' and t.area>8 for r in rects(t,deep+1)]
    o=c.mean(0); w,d,v=(la,lb,a) if la>=lb else (lb,la,b); k=math.sqrt(max(.6,min(1,p.area/m.area))); return [(o[0],o[1],w*k,d*k,math.atan2(v[1],v[0])%math.pi)]
from greenport import greenport,red
# heights and roofs measured in the laser survey: charts/laser/heights.py
LZ=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'laser/heights.json'))); LT=STRtree(points([q[0] for q in LZ],[q[1] for q in LZ]))
def laser(x,z,k): i=LT.nearest(points(x,z)); q=LZ[i]; return (q[2],q[3]) if k in(0,1,2) and math.hypot(q[0]-x,q[1]-z)<.05 else None
E_={}
for p in sorted(glob.glob(CA+'/osm/b*.json')):
    for e in json.load(open(p))['elements']: E_[(e['type'],e['id'])]=e
BL=[];FP=[]
KN=dict(garage=1,garages=1,shed=1,service=1,cabin=0,static_caravan=1,greenhouse=3,barn=4,farm_auxiliary=4,commercial=2,industrial=2,retail=2,warehouse=2,school=2,hotel=2,public=2,civic=2,hangar=2,church=5,roof=1)
for e in E_.values():
    t=e['tags']; b=t['building']
    if b in('silo','storage_tank','construction') or t.get('attraction')=='carousel' or t.get('man_made') in('water_tower','lighthouse','windmill','tower'): continue
    R=[e['geometry']] if 'geometry' in e else [m['geometry'] for m in e.get('members',[]) if m.get('role')=='outer' and 'geometry' in m]
    for r in R:
        r=[q for q in r if q]
        if len(r)<4: continue
        p=Polygon(ring(r)).buffer(0); c=p.centroid
        if p.is_empty or p.area<9: continue
        ds=float(samp(dsea,[c.x],[c.y])[0])
        if ds>(1500 if infine(c.x,c.y,FI[:1]) and c.y<FZ-1500 else 400 if south(c.x,c.y) else SHORE) or (ds==0 and float(samp(dland,[c.x],[c.y])[0])>120): continue
        k=KN.get(b,0)
        if b in('yes','house','residential') and p.area<38: k=1
        if k==0 and p.area>650: k=2
        if p.area>150 and infine(c.x,c.y,FI[1:2]) and red(p,lambda x,z:(LON0-x/KX,LAT0+z/KZ)): k=6
        if k==2 and p.area<1400 and b=='commercial' and infine(c.x,c.y,FI[5:6]): k=0      # Montauk's docks: gray houses with gables in the pictures, not flat blocks
        try: h=float(t.get('height',0))-1.5
        except ValueError: h=0
        lv=t.get('building:levels'); h=h if h>2 else float(lv)*2.8 if lv and lv.replace('.','').isdigit() else 0
        rr=rects(p) if p.geom_type=='Polygon' else [q for u in p.geoms for q in rects(u)]
        big=max((w*d for _,_,w,d,_ in rr),default=0); two=(e['id']*2654435761>>7)%100<55
        for x,z,w,d,a in rr:
            ms=laser(x,z,k)
            if ms:      # wall height and roof measured
                wh,t=ms; y=floor_(x,z); BL.append((x,z,*((w,d,a) if t!=1 else (d,w,(a+math.pi/2)%math.pi)),max(y,1.9),wh,2 if t==2 and k==0 else 0 if t<2 and k==2 else k)); continue
            wh=h or {0:(5.4 if two and big>70 else 3.1) if w*d>.5*big else 3.0,1:2.4,2:4.5 if p.area<900 else 6.5,3:2.6,4:4.2,5:6.,6:7.5 if p.area>900 else 5.}[k]
            y=floor_(x,z); BL.append((x,z,w,d,a,max(y,1.9),wh,k))
        FP.append(p.buffer(2.0))
print('buildings near the shore',len(FP),'boxes',len(BL),collections.Counter(b[7] for b in BL))
# ---- docks, breakwaters and walls from the chart, then what OpenStreetMap adds
def lines(gm):
    gm=shape(gm)
    if gm.geom_type=='Polygon' or(gm.geom_type=='LineString' and gm.is_ring):
        c=np.array(Polygon(gm.exterior.coords if gm.geom_type=='Polygon' else gm.coords).buffer(0).minimum_rotated_rectangle.exterior.coords)[:4]; a,b=c[1]-c[0],c[2]-c[1]
        return [(LineString([(c[0]+c[3])/2,(c[1]+c[2])/2]),np.hypot(*b))] if np.hypot(*a)>np.hypot(*b) else [(LineString([(c[0]+c[1])/2,(c[2]+c[3])/2]),np.hypot(*a))]
    return [(gm,0)] if gm.geom_type=='LineString' else []
def tr(gm): s=shape(gm); return affinity.affine_transform(s,[-KX,0,0,KZ,LON0*KX,-LAT0*KZ])
SEG=[]   # kind: 0 dock 1 breakwater 2 wall 3 bridge; ends, width, top
def far_(x,z): lo,la=LON0-x/KX,LAT0+z/KZ; return la>np.interp(lo,(-72.3,-72.25),(41.1,41.296)) and not(-73.3<lo<-73.05 and la<41.18)      # Connecticut's shore has no houses, so its docks and walls are left out as well, all but Bridgeport's
def add(k,ln,w,top,top2=None):
    if k in(0,2) and far_(*ln.centroid.coords[0]): return
    c=np.array(ln.simplify(.6).coords); L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; 
    for i in range(len(c)-1):
        if L[i+1]-L[i]<.8: continue
        f=lambda v:top if top2 is None else top+(top2-top)*v/L[-1]
        SEG.append([k,*[round(float(v),1) for v in(*c[i],*c[i+1])],round(float(w),1),round(float(f(L[i])),1),round(float(f(L[i+1])),1)])
NO={'4':0,'5':0,'6':0,'1':1,'2':1,'3':1,'7':1,'8':1,'10':2,'':2}; NOAA=[]
for f in json.load(open(D+'/shoreline.geojson'))['features']:
    p=f['properties']
    if p['kind']!='SLCONS' or f['geometry']['type']=='Point': continue
    v=p.get('CATSLC'); k=NO.get('' if v in(None,'') else str(int(float(v))))
    if k is None: continue
    for ln,w in lines(tr(f['geometry'])):
        if ln.length>3: MHW=high(*ln.centroid.coords[0]); add(k,ln,w or{0:2.0,1:4.,2:.5}[k],{0:MHW+1.2,1:MHW+1.1,2:MHW+.7}[k]); NOAA.append(ln)
T=STRtree(NOAA); near=lambda ln,r:sum(ln.interpolate(q,True).distance(NOAA[T.nearest(ln.interpolate(q,True))])<r for q in np.linspace(.1,.9,7))>3
S=json.load(open(CA+'/osm/structures.json'))['elements']+json.load(open(CA+'/osm/structures_e.json'))['elements']+json.load(open(CA+'/osm/structures_n.json'))['elements']+json.load(open(CA+'/osm/structures_s.json'))['elements']; add_=collections.Counter()
for e in S:
    t=e['tags']; k={'pier':0,'breakwater':1,'groyne':1}.get(t.get('man_made'))
    if k is None or 'geometry' not in e: continue
    r=ring([q for q in e['geometry'] if q])
    for ln,w in lines(LineString(r).__geo_interface__):
        if ln.length<3 or near(ln,9): continue
        c=ln.centroid
        if float(samp(dsea,[c.x],[c.y])[0])>150: continue
        MHW=high(c.x,c.y); add(k,ln,min(w,12) or{0:1.8,1:4.}[k],{0:MHW+1.2,1:MHW+1.1}[k]); add_[k]+=1
PQ=[]; PQ_=[(-8,4.8),(90,8.6),(190,12.4),(290,16.2),(340,18.1),(390,19.5),(440,20.0),(490,19.6),(540,18.2),(590,16.3),(690,12.6),(790,8.8),(888,4.9)]
# bridges that cross water. A charted clearance is above high water
CL=[(tr(f['geometry']).centroid,float(f['properties']['VERCLR'])) for f in json.load(open(D+'/bridges.geojson'))['features'] if f['properties'].get('VERCLR')]
CB=[tr(f['geometry']) for f in json.load(open(D+'/bridges.geojson'))['features']]; nb=0
for e in S:
    t=e['tags']
    if 'bridge' not in t or 'geometry' not in e: continue
    ln=LineString(ring([q for q in e['geometry'] if q])); q=[ln.interpolate(v,True) for v in np.linspace(0,1,9)]
    if min(c.distance(ln) for c in CB)>25 and not any(samp(landf,[p.x],[p.y])[0]<.5 for p in q): continue
    c=ln.centroid; MHW=high(c.x,c.y); v=[b for a,b in CL if a.distance(c)<60]; ends=samp(gf,[q[0].x,q[-1].x],[q[0].y,q[-1].y]); hi=(v[0]+MHW+1.2) if v else max(3.0,ends.max()+.4)
    if math.hypot(c.x-79,c.y+10110)<60:      # the Ponquogue Bridge, once (the map has it twice), rising to its middle: heights of the roadway from the laser survey of 2014
        if PQ: continue
        g=lambda d:(272-.4363*d,-9713-.8998*d)
        for(u,v),(m,n) in zip(PQ_,PQ_[1:]): add(3,LineString([g(u),g(m)]),11.6,v,n)
        PQ.append(1); nb+=1; continue
    lanes=t.get('lanes','2'); add(3,ln,3.4*(int(lanes) if lanes.isdigit() else 2)+2.4 if 'highway' in t and t['highway'] not in('footway','path','cycleway') else 3.4,hi); nb+=1
print('lines',collections.Counter(s[0] for s in SEG),'from OpenStreetMap',dict(add_),'bridges',nb)
# ---- single trees: along the edge of the woods, and wherever trees stand apart
ST=10; m,n=nz*2,nx*2; gx,gz=np.meshgrid(X0+CELL/4-np.arange(n)*ST,Z0+CELL/4-np.arange(m)*ST); chm=ns['trees'](LON0-gx/KX,LAT0+gz/KZ)
up=lambda G:np.repeat(np.repeat(G,2,0),2,1); inner=ND.binary_erosion(wood,iterations=1); ds=up(dsea)
C=(chm>=2.6)&up(land)&~up(inner)&(ds<450)&(ds>8); r=np.random.default_rng(7); C&=r.random(C.shape)<np.clip(1.25-ds/600,.35,1)
jj,ii=np.nonzero(C); tx=gx[jj,ii]+r.uniform(-4.5,4.5,len(jj)); tz=gz[jj,ii]+r.uniform(-4.5,4.5,len(jj)); h=np.clip(chm[jj,ii]*1.2+1.5+r.normal(0,1,len(jj)),3,24)
from shapely import points
hit=np.unique(STRtree(FP).query(points(tx,tz),predicate='within')[0]); k=np.ones(len(tx),bool); k[hit]=0; tx,tz,h=tx[k],tz[k],h[k]; ty=np.array([floor_(a,b) for a,b in zip(tx,tz)]); print('trees',len(tx))
# ---- Port Jefferson: which docks float, piles, boats, the ferry, tanks and stacks
from harbor import harbor
HB=harbor(SEG,xy,M,FN,high)
# ---- Greenport: wharves, floats and boats
for k,v in zip(('boats','tanks'),greenport(SEG,xy,M,FI[1]['F'],high)): HB[k]+=v
# ---- Mt. Sinai Harbor and the Great Peconic Bay Marina, Sag Harbor
import sinai,jamesport,sagharbor,montauk,orient,newsuffolk,smithcove,northwest,gardiners,plum,fishers,robins,greatgull,canal,northsea,acabonack,napeague,threemile,coecles,coeclesyard,mattituck,southold,cutchogue,jamescreek,westneck,flanders,sebonac,stirling,dering,millcreek,budds,orientpoint,noyack,sagcove,halls,richmond,shinnecock,moriches,canalsouth,smithcreek,westhampton,centermoriches,smithpoint,quogue,riverhead,speonk,eastmoriches,eastquogue,inlet
for k,p in((2,sinai),(3,jamesport),(4,sagharbor),(5,montauk),(6,orient),(7,newsuffolk),(8,smithcove),(9,northwest),(11,gardiners),(12,plum),(13,fishers),(14,robins),(15,greatgull),(16,canal),(17,northsea),(18,acabonack),(19,napeague),(20,threemile),(21,coecles),(21,coeclesyard),(22,mattituck),(22,jamescreek),(23,southold),(7,cutchogue),(24,westneck),(25,flanders),(26,sebonac),(1,stirling),(1,dering),(28,millcreek),(28,budds),(29,orientpoint),(30,noyack),(4,sagcove),(22,halls),(32,richmond),(33,shinnecock),(34,moriches),(36,canalsouth),(37,smithcreek),(38,westhampton),(39,centermoriches),(40,smithpoint),(41,quogue),(43,riverhead),(44,speonk),(45,eastmoriches),(46,eastquogue)): HB['boats']+=p.PORT.trace(SEG,xy,M,FI[k]['F'],high)
inlet.lines(SEG,high)
if '-v' in sys.argv: import pickle; pickle.dump((SEG,M,HB),open(CA+'/seg.pkl','wb'))
# ---- pack in squares: sizes in the header, then columns, each split into bytes
def pack(x,z,cols):
    cx,cz=np.floor(x/CH).astype(int),np.floor(z/CH).astype(int); o=np.lexsort((x,cz,cx)); cx,cz=cx[o],cz[o]; key=(cx+500)*1000+cz+500; u,s,c=np.unique(key,return_index=True,return_counts=True)
    ch=[[int(cx[a]),int(cz[a]),int(a),int(b)] for a,b in zip(s,c)]; cols=[((x[o]-cx*CH)*50).round().astype('<u2'),((z[o]-cz*CH)*50).round().astype('<u2')]+[v[o] for v in cols]
    b=b''
    for v in cols: q=np.frombuffer(v.tobytes(),'u1').reshape(len(v),-1); b+=b''.join(q[:,i].tobytes() for i in range(q.shape[1]))
    return ch,b
B=np.array(BL); bc,bb=pack(B[:,0],B[:,1],[(np.clip(B[:,2],0,600)*20).astype('<u2'),(np.clip(B[:,3],0,600)*20).astype('<u2'),(B[:,4]/math.pi*255).round().astype('u1'),(B[:,5]*20).round().astype('<u2'),(B[:,6]*10).round().astype('u1'),B[:,7].astype('u1')])
tc,tb=pack(tx,tz,[(ty*20).round().astype('<u2'),(h*8).round().astype('u1')])
hd=json.dumps(dict(size=CH,nb=len(B),nt=len(tx),b=bc,t=tc,lines=SEG,harbor=HB),separators=(',',':')).encode(); hd+=b' '*(-len(hd)%4); o=gzip.compress(b'SEAT'+struct.pack('<I',len(hd))+hd+bb+tb,9,mtime=0); open(os.path.join(H,'..','site','town.bin'),'wb').write(o); print(round(len(o)/1e6,2),'MB, header',len(hd))
