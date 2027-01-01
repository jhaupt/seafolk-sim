"""What a harbor traced from an aerial photograph has in common: Greenport, Mt. Sinai and the Great Peconic Bay Marina. Used by build_map.py and build_town.py.

The photographs are the public USGS ones of The National Map. A harbor is a module with a Port and tables in pixels of its photograph.
Which boats are sailboats or draggers, how they look, dock heights and which docks float are guesses.
"""
import math,os,urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ND
CA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache'); R=6378137; PX=.6; Image.MAX_IMAGE_PIXELS=None     # Web Mercator, PX units to the pixel
mx=lambda lo:math.radians(lo)*R; my=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2))*R
class Port:
    """name of the photograph, its box; FIXED docks, FLOAT and FING floats (from, to, width in meters), ROCK, PILES, SLIPS (a row: from, to, length of the slips in meters, side 1, -1 or 2 for both),
    LIE boats alongside (from, to, beam, kind: 0 motor yacht, 1 sailboat, 10 and 11 the same on a mooring, 6 dragger, 4 barge), WALL bulkheads (CLEAR: they replace the chart's in BOX), BARE paved ground, AWAY boats under way, BOX what was traced (one box or a list), DIG water the chart does not have (polygon, depth),
    MOOR where to look for boats on moorings (everywhere if not given),
    OVER: how much brighter than the water around it a boat on a mooring is, where the water is bright too (112 out of 255 if not given),
    NARROW keeps boats in slips clear of narrow fixed docks too,
    DRY: no boat in a slip whose middle the map has as land,
    FLAT ground under a building that the elevation data has as a hump (polygon, height), only in the finer pieces, FILL the same where the chart has water and the photograph shows paved ground,
    BANK the same, but ground that is higher already stays: the strip behind a bulkhead (see bank),
    HIGH how far the stones of ROCK stand over high water (.6 m if not given),
    BERTH where Seafolk lies: a dock (from, to, width), how far along it, and from which side"""
    def __init__(s,name,box,**t):
        s.name,s.box=name,box; s.W0,s.N0=mx(box[0]),my(box[3]); s.GP=PX*math.cos(math.radians((box[1]+box[3])/2)); s.im=None
        for k in 'FIXED FLOAT FING ROCK PILES SLIPS LIE WALL BARE AWAY DIG FLAT FILL BANK'.split(): setattr(s,k,t.pop(k,[]))
        s.BOX,s.BERTH,s.MOOR,s.NARROW=t.pop('BOX'),t.pop('BERTH'),t.pop('MOOR',None),t.pop('NARROW',False); s.DRY=t.pop('DRY',False); s.OVER=t.pop("OVER",None); s.HIGH=t.pop("HIGH",.6); s.CLEAR=t.pop('CLEAR',False); s.BOX=[s.BOX] if s.BOX and not isinstance(s.BOX,list) else s.BOX; assert not t,t
    def lonlat(s,u,v): return math.degrees((s.W0+u*PX)/R),math.degrees(2*math.atan(math.exp((s.N0-v*PX)/R))-math.pi/2)      # a pixel of the photograph
    def uv(s,lon,lat): return (mx(lon)-s.W0)/PX,(s.N0-my(lat))/PX
    def ring(s,g): return [s.lonlat(*q) for q in g]
    def photo(s):
        if s.im is not None: return s.im
        p=CA+f'/{s.name}.png'; W0,N0,(_,S_,E_,_)=s.W0,s.N0,s.box
        if not os.path.exists(p):
            nx,ny=int((mx(E_)-W0)/PX),int((N0-my(S_))/PX); T=1800; im=Image.new('RGB',(nx,ny))
            for j in range(0,ny,T):
                for i in range(0,nx,T):
                    w,h=min(T,nx-i),min(T,ny-j); u=f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox={W0+i*PX},{N0-(j+h)*PX},{W0+(i+w)*PX},{N0-j*PX}&bboxSR=3857&imageSR=3857&size={w},{h}&format=png&f=image'
                    open(p+'.part','wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-lookup/1.0'}),timeout=300).read()); im.paste(Image.open(p+'.part').convert('RGB'),(i,j))
            im.save(p)
        s.im=np.asarray(Image.open(p)).astype('f4'); return s.im
    def trace(T,SEG,xy,M,FN,high):
        im=T.photo(); br=im.min(2); H=high(*[float(v) for v in xy(*T.lonlat((T.BOX[0][0]+T.BOX[0][2])/2,(T.BOX[0][1]+T.BOX[0][3])/2))]); r1=lambda v:round(float(v),1); GP,BOX=T.GP,T.BOX
        w=lambda u,v:tuple(float(q) for q in xy(*T.lonlat(u,v)))
        uv=lambda x,z:T.uv(M['lon0']-x/M['kx'],M['lat0']+z/M['kz'])
        def inbox(s): u,v=uv((s[1]+s[3])/2,(s[2]+s[4])/2); return any(b[0]<u<b[2] and b[1]<v<b[3] for b in BOX)
        n0=len(SEG); SEG[:]=[s for s in SEG if not(s[0] in((0,1,2,3,4) if T.CLEAR else (0,1,3,4)) and inbox(s))]; gone=n0-len(SEG); n0=len(SEG)
        def seg(k,a,b,c,d,wd,top): p,q=w(a,b),w(c,d); SEG.append([k,*map(r1,(*p,*q)),wd,r1(top),r1(top)]+([r1(H+1.7)] if k==4 else []))
        for q in T.FIXED: seg(0,*q,H+1.2)
        for q in T.FLOAT: seg(4,*q,.5)
        for q in T.FING: seg(4,*q,1.1,.5)
        for q in T.ROCK: seg(1,*q,H+T.HIGH)
        for q in T.WALL: seg(2,*q,.5,H+.7)
        pile=lambda x,z,d=.35:SEG.append([5,r1(x),r1(z),r1(x),r1(z),d,r1(H+1.9),r1(H+1.9)])
        for a,b,c,d in T.PILES:
            p,q=np.array(w(a,b)),np.array(w(c,d)); n=int(np.hypot(*(q-p))/2.4)
            for i in range(n+1): pile(*(p+(q-p)*i/n))
            pile(*q,.8)
        fl=np.array([[*w(*q[:2]),*w(*q[2:4]),q[4]/2] for q in T.FLOAT+[f+(1.1,) for f in T.FING]+[f for f in T.FIXED if T.NARROW and f[4]<8]]+[[*w(*q[:2]),*w(*q[2:4]),q[4]/2] for q in T.LIE])
        def off_(A,x,z): a,b=A[:,:2],A[:,2:4]; t=np.clip(((np.array([x,z])-a)*(b-a)).sum(1)/np.maximum(1e-6,((b-a)**2).sum(1)),0,1); return np.hypot(*(a+(b-a)*t[:,None]-[x,z]).T)
        clear=lambda x,z:float((off_(fl,x,z)-fl[:,4]).min())
        BO=[]
        def slot(p,e,D,off):
            t=np.arange(1.,D,.4); on=np.array([max(br[int(v),int(u)] for g in(-.6,.6) for u,v in[uv(*(p+e*(off+q)+np.array([-e[1],e[0]])*g))])>135 for q in t])
            if on.mean()<.42: return
            L=float(np.clip(t[on].max()+.5,6,D)); c=p+e*(off+.4+L/2)
            if T.DRY and FN['land'][int(round((float(FN['z0'])-c[1])/5)),int(round((float(FN['x0'])-c[0])/5))]: return
            if any(clear(*(p+e*(off+.4+f*L)))<r for f,r in((.15,1.),(.5,2.2),(.95,2.2))) or any(math.dist(c,o[:2])<3.6 for o in BO): return
            BO.append([c[0],c[1],L,min(3.9,L*.33),math.atan2(-e[1],-e[0]),2])
        for a,b,c,d,D,side in T.SLIPS:
            p,q=np.array(w(a,b)),np.array(w(c,d)); L=np.hypot(*(q-p)); u=(q-p)/L; n=max(1,int(L/4.7))
            for s in((-1,1) if side==2 else(side,)):
                e=np.array([-u[1],u[0]])*s
                for i in range(n): slot(p+u*(i+.5)*L/n,e,D,1.4)
        ns=len(BO)
        for a,b,c,d,wd,k in T.LIE: p,q=w(a,b),w(c,d); BO.append([(p[0]+q[0])/2,(p[1]+q[1])/2,math.dist(p,q),wd,math.atan2(q[1]-p[1],q[0]-p[0]),{0:2,1:3,10:0,11:1}.get(k,k)])
        # boats on moorings: small bright spots on dark water, away from docks and land. Wakes are longer than boats and drop out
        ny,nx=br.shape; X=np.array([w(i,0)[0] for i in range(nx)]); Z=np.array([w(0,j)[1] for j in range(ny)]); land=ND.binary_dilation(FN['land'],iterations=4)
        fi=((float(FN['x0'])-X)/5).round().astype(int); fj=((float(FN['z0'])-Z)/5).round().astype(int); La=land[np.clip(fj,0,land.shape[0]-1)][:,np.clip(fi,0,land.shape[1]-1)]; La[(fj<0)|(fj>=land.shape[0])]=1; La[:,(fi<0)|(fi>=land.shape[1])]=1
        up=br>112
        if T.OVER: bg=np.kron(ND.median_filter(br[::6,::6],15),np.ones((6,6)))[:ny,:nx]; up=br-np.pad(bg,((0,ny-bg.shape[0]),(0,nx-bg.shape[1])),mode='edge')>T.OVER
        lab,_=ND.label(ND.binary_closing(up&~La)); A=np.array([s[1:5] for s in SEG if s[0] in(0,1,3,4)]); nm=0
        for k,s in enumerate(ND.find_objects(lab),1):
            q=np.argwhere(lab[s]==k); ar=len(q)*GP**2
            if not 5<=ar<=90: continue
            c=q.mean(0)+[s[0].start,s[1].start]; v=np.linalg.svd(q-q.mean(0),full_matrices=False)[2]; ln=(np.ptp((q-q.mean(0))@v[0])+1)*GP; wd=(np.ptp((q-q.mean(0))@v[1])+1)*GP; x,z=X[int(c[1])],Z[int(c[0])]
            if not 4<=ln<=17 or ln>wd*5.5: continue
            if T.MOOR and not(T.MOOR[0]<c[1]<T.MOOR[2] and T.MOOR[1]<c[0]<T.MOOR[3]): continue      # sun glints on open water look like boats
            if off_(A,x,z).min()<24 or any(math.dist((c[1],c[0]),q)<25 for q in T.AWAY): continue
            BO.append([x,z,max(6,min(ln,14)),min(4.2,max(2.2,ln*.32)),0,1 if (int(x*7)+int(z*13))%10<5 and ln>7 else 0]); nm+=1
        a,b,c,d,wd,f,side,turn=T.BERTH; p,q=np.array(w(a,b)),np.array(w(c,d)); u=(q-p)/np.hypot(*(q-p)); n=np.array([-u[1],u[0]])*side; c=p+(q-p)*f+n*(wd/2+3.05); u=u*turn
        print(T.name+': lines taken away',gone,'put in',len(SEG)-n0,'in slips',ns,'alongside',len(T.LIE),'moored',nm,'| berth',[r1(v) for v in c],'heading along the dock',r1(math.degrees(math.atan2(-u[0],u[1]))%360))
        return [[r1(b[0]),r1(b[1]),r1(b[2]),r1(b[3]),round(b[4],2),b[5]] for b in BO]
def piers(L,w=1.5,f=2.2,t=14):
    """private docks: a narrow pier from the shore (first point) to its end, and across the end a float t pixels long: (FIXED, FLOAT)"""
    A,B=[],[]
    for a,b,c,d in L: n=math.hypot(c-a,d-b); u,v=(c-a)/n,(d-b)/n; A.append((a,b,c,d,w)); B.append((c+u*3-v*t/2,d+v*3+u*t/2,c+u*3+v*t/2,d+v*3-u*t/2,f))
    return A,B
def wide(P,w):
    """a dredged channel: the strip w pixels wide along the line P"""
    from shapely.geometry import LineString
    return [tuple(q) for q in LineString(P).buffer(w/2,join_style=1).simplify(1.5).exterior.coords][:-1]
def bank(WALL,DIG,w=26,h=2.1,o=6.5):
    """the ground right behind the bulkheads: a strip from o to w pixels behind them (nearer, the 5 m grid would bury the wall), without what is dug: (polygon, height)"""
    from shapely.geometry import LineString,Polygon
    from shapely.ops import unary_union
    L=[LineString([q[:2],q[2:4]]) for q in WALL]; g=unary_union([l.buffer(w,cap_style=2) for l in L]).difference(unary_union([l.buffer(o) for l in L]+[Polygon(d).buffer(o) for d,_ in DIG])); return [([tuple(q) for q in p.simplify(.8).exterior.coords][:-1],h) for p in getattr(g,'geoms',[g]) if p.area>60]
near=lambda a,b,L=6.5:(a-L/.9,b-4,a+L/.9,b+4)      # a boat on a mooring that was found by eye, L meters long
