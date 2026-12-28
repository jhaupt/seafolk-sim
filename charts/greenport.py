"""Greenport in detail: wharves, floats, slips, boats. Used by build_town.py, like harbor.py for Port Jefferson.

Traced from a public USGS aerial photograph (The National Map). Places and sizes of docks and boats are what it shows, within a meter or two.
Which boats are sailboats or draggers, how they look, dock heights and which docks float are guesses.
"""
import math,os,urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ND
CA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache'); R=6378137; Image.MAX_IMAGE_PIXELS=None
W_,S_,E_,N_=-72.3710,41.0940,-72.3440,41.1080; PX=.6; GP=PX*math.cos(math.radians(41.1))     # Web Mercator, PX units to the pixel; GP: meters on the ground
mx=lambda lo:math.radians(lo)*R; my=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2))*R; W0,N0=mx(W_),my(N_)
lonlat=lambda u,v:(math.degrees((W0+u*PX)/R),math.degrees(2*math.atan(math.exp((N0-v*PX)/R))-math.pi/2))      # a pixel of the photograph
def photo():
    p=CA+'/greenport.png'
    if not os.path.exists(p):
        nx,ny=int((mx(E_)-W0)/PX),int((N0-my(S_))/PX); T=1800; im=Image.new('RGB',(nx,ny))
        for j in range(0,ny,T):
            for i in range(0,nx,T):
                w,h=min(T,nx-i),min(T,ny-j); u=f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox={W0+i*PX},{N0-(j+h)*PX},{W0+(i+w)*PX},{N0-j*PX}&bboxSR=3857&imageSR=3857&size={w},{h}&format=png&f=image'
                open(p+'.part','wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-lookup/1.0'}),timeout=300).read()); im.paste(Image.open(p+'.part').convert('RGB'),(i,j))
        im.save(p)
    return np.asarray(Image.open(p)).astype('f4')
# in pixels of the photograph: from, to, width in meters
FIXED=[(1690,1999,1912,2117,6.5),(1916,2110,1888,2168,7),                                  # the railroad dock
 (1703,1911,1721,1917,5),(1703,1946,1721,1952,6),                                          # ramps of the North Ferry
 (1793,1717,1922,1927,3.6),(1920,1927,2098,1935,4),                                        # Mitchell Park: the walkway around the marina
 (2085,1612,2130,1725,6),(2130,1722,2200,2026,6.6),                                        # the long commercial wharf
 (2176,1655,2222,1846,16),(2275,1585,2310,1826,21),                                        # the two wharves with restaurants
 (2335,1578,2362,1692,4),(2378,1558,2410,1688,3.4),(2455,1497,2550,1668,5.4),(2550,1664,2527,1700,5),   # piers east of them, the shipyard's long pier
 (2594,1198,2594,1252,16),(2687,1196,2687,1250,28),(2742,1222,2742,1262,20),(2765,1248,2765,1332,17),(2600,1360,2645,1372,9),(2652,1388,2726,1386,14),(2632,1117,2684,1124,9),   # the shipyard's quays
 (2572,1000,2655,1024,1.8),(2766,528,2902,540,2.6),(2728,812,2768,835,1.8),(1566,2078,1650,2101,1.8),(1551,2147,1640,2168,1.8),(1546,2275,1625,2275,2.4)]
FLOAT=[(1846,1768,1930,1912,2.6),(1840,1772,1941,1707,2.4),(1883,1836,1991,1766,2.4),(1979,1746,2006,1786,2.4),(1930,1913,2048,1841,2.4),(2033,1816,2069,1878,2.4),(2025,1856,2045,1890,1.6),(2904,488,2899,588,4.4),(1650,2101,1690,2112,3)]
FING=[(x,535+(x-2832)*.09,x,535+(x-2832)*.09+s*20) for x in(2795,2811,2832,2855,2873) for s in(-1,1)]+[(2888,505,2902,505)]
ROCK=[(2712,1090,2750,1104,2.6)]
PILES=[(1735,1904,1790,1907),(1724,1923,1776,1948),(1724,1961,1780,1993)]                   # the ferry's slips
SLIPS=[(1846,1769,1941,1707,11,2),(1890,1832,1991,1766,11,2),(1938,1908,2048,1841,11,2),(2785,531,2895,540,11,2)]
# alongside: from, to, beam in meters, kind: 0 motor yacht, 1 sailboat, 6 dragger, 4 barge. The boat the photograph shows on the north side of the railroad dock is left out: Seafolk lies there
LIE=[(1935,1698,1964,1687,4.6,0),(1996,1756,2012,1786,4.6,0),(2042,1806,2055,1830,4.2,0),(2067,1848,2081,1872,5,0),(2023,1866,2037,1890,4,0),
 (1769.5,2059,1821.5,2087,6.4,6),(1838,2098,1888,2122,5.8,6),(2116,1664,2130,1700,5,0),(2110,1734,2117,1762,5.2,0),(2118,1766,2126,1796,5.2,0),(2152,1762,2161,1800,4.6,0),(2189,1888,2195,1916,4.8,0),(2196,1920,2203,1948,4.8,0),(2161,1934,2172,1978,6.4,6),(2173,1984,2182,2020,5.2,0),
 (2223,1690,2224,1722,4.2,0),(2225,1600,2226,1626,4,0),(2251,1614,2252,1646,4.2,0),(2257,1692,2258,1728,4.4,6),(2262,1730,2266,1762,4.6,0),(2341,1600,2355,1640,3.6,0),
 (2514,1383,2514,1430,9,4),(2527,1702,2582,1668,9,4),(2508,1470,2545,1503,7,4),(2716,1408,2718,1462,8,4),(2624,1226,2624,1246,3.4,0),(2636,1226,2636,1246,3.4,0),(2894,490,2894,530,4.6,0)]
BARE=[[(1300,2075),(1500,2005),(1500,1905),(1600,1855),(1682,1855),(1700,1905),(1706,2000),(1580,2035),(1420,2080),(1300,2110)],   # the railroad yard and the ferry's waiting lanes
 [(1612,1545),(1690,1530),(1722,1650),(1655,1670)],[(1900,1500),(1945,1500),(1960,1595),(1915,1605),(1850,1605),(1812,1650),(1795,1712),(1775,1700),(1795,1630),(1860,1585),(1895,1570)],      # parking and paths in Mitchell Park
 [(2090,1600),(2060,1500),(2110,1440),(2250,1440),(2330,1500),(2370,1570),(2310,1600),(2300,1640),(2240,1650),(2150,1660),(2125,1550)],      # behind the wharves
 [(2370,1195),(2500,1170),(2560,1235),(2790,1230),(2790,1330),(2735,1400),(2500,1330),(2500,1440),(2480,1500),(2380,1480),(2350,1350)],      # the shipyard
 [(2420,1110),(2540,1035),(2700,1070),(2690,1130),(2540,1105),(2470,1170)]]
AWAY=[(2824,2119),(2133,2091)]                                                           # under way when the photograph was taken
BERTH=(1800,1880)                                                                          # where on the railroad dock she lies: between these, on its north side
BOX=(1480,440,2950,2300)
def red(p,where,seen={}):      # does the photograph show a red roof there? The shipyard's sheds have them
    if 'im' not in seen: seen['im']=photo()
    c=p.representative_point(); lo,la=where(c.x,c.y); u,v=(mx(lo)-W0)/PX,(N0-my(la))/PX; im=seen['im']
    if not(12<u<im.shape[1]-12 and 12<v<im.shape[0]-12): return False
    q=np.median(im[int(v)-8:int(v)+9,int(u)-8:int(u)+9].reshape(-1,3),0); return q[0]-q[1]>24 and q[0]-q[2]>18
CAROUSEL=(1826,1561)
def greenport(SEG,xy,M,FN,high):
    im=photo(); br=im.min(2); H=high(*[float(v) for v in xy(-72.357,41.099)]); r1=lambda v:round(float(v),1)
    w=lambda u,v:tuple(float(q) for q in xy(*lonlat(u,v)))
    lon=lambda x:M['lon0']-x/M['kx']; lat=lambda z:M['lat0']+z/M['kz']; uv=lambda x,z:((mx(lon(x))-W0)/PX,(N0-my(lat(z)))/PX)
    def inbox(s): u,v=uv((s[1]+s[3])/2,(s[2]+s[4])/2); return BOX[0]<u<BOX[2] and BOX[1]<v<BOX[3]
    n0=len(SEG); SEG[:]=[s for s in SEG if not(s[0] in(0,1,3,4) and inbox(s))]; gone=n0-len(SEG); n0=len(SEG)
    def seg(k,a,b,c,d,wd,top): p,q=w(a,b),w(c,d); SEG.append([k,*map(r1,(*p,*q)),wd,r1(top),r1(top)]+([r1(H+1.7)] if k==4 else []))
    for q in FIXED: seg(0,*q,H+1.2)
    for q in FLOAT: seg(4,*q,.5)
    for q in FING: seg(4,*q,1.1,.5)
    for q in ROCK: seg(1,*q,H+.6)
    pile=lambda x,z,d=.35:SEG.append([5,r1(x),r1(z),r1(x),r1(z),d,r1(H+1.9),r1(H+1.9)])
    for a,b,c,d in PILES:
        p,q=np.array(w(a,b)),np.array(w(c,d)); n=int(np.hypot(*(q-p))/2.4)
        for i in range(n+1): pile(*(p+(q-p)*i/n))
        pile(*q,.8)
    fl=np.array([[*w(*q[:2]),*w(*q[2:4]),q[4]/2] for q in FLOAT+[f+(1.1,) for f in FING]]+[[*w(*q[:2]),*w(*q[2:4]),q[4]/2] for q in LIE])
    def off_(A,x,z): a,b=A[:,:2],A[:,2:4]; t=np.clip(((np.array([x,z])-a)*(b-a)).sum(1)/np.maximum(1e-6,((b-a)**2).sum(1)),0,1); return np.hypot(*(a+(b-a)*t[:,None]-[x,z]).T)
    clear=lambda x,z:float((off_(fl,x,z)-fl[:,4]).min())
    BO=[]
    def slot(p,e,D,off):
        t=np.arange(1.,D,.4); on=np.array([max(br[int(v),int(u)] for g in(-.6,.6) for u,v in[uv(*(p+e*(off+q)+np.array([-e[1],e[0]])*g))])>135 for q in t])
        if on.mean()<.42: return
        L=float(np.clip(t[on].max()+.5,6,D)); c=p+e*(off+.4+L/2)
        if any(clear(*(p+e*(off+.4+f*L)))<r for f,r in((.15,1.),(.5,2.2),(.95,2.2))) or any(math.dist(c,o[:2])<3.6 for o in BO): return
        BO.append([c[0],c[1],L,min(3.9,L*.33),math.atan2(-e[1],-e[0]),2])
    for a,b,c,d,D,side in SLIPS:
        p,q=np.array(w(a,b)),np.array(w(c,d)); L=np.hypot(*(q-p)); u=(q-p)/L; n=max(1,int(L/4.7))
        for s in((-1,1) if side==2 else(side,)):
            e=np.array([-u[1],u[0]])*s
            for i in range(n): slot(p+u*(i+.5)*L/n,e,D,1.4)
    ns=len(BO)
    for a,b,c,d,wd,k in LIE: p,q=w(a,b),w(c,d); BO.append([(p[0]+q[0])/2,(p[1]+q[1])/2,math.dist(p,q),wd,math.atan2(q[1]-p[1],q[0]-p[0]),{0:2,1:3}.get(k,k)])
    # boats on moorings: small bright spots on dark water, away from docks and land. Wakes are longer than boats and drop out
    ny,nx=br.shape; X=np.array([w(i,0)[0] for i in range(nx)]); Z=np.array([w(0,j)[1] for j in range(ny)]); land=ND.binary_dilation(FN['land'],iterations=4)
    fi=((float(FN['x0'])-X)/5).round().astype(int); fj=((float(FN['z0'])-Z)/5).round().astype(int); La=land[np.clip(fj,0,land.shape[0]-1)][:,np.clip(fi,0,land.shape[1]-1)]; La[(fj<0)|(fj>=land.shape[0])]=1; La[:,(fi<0)|(fi>=land.shape[1])]=1
    lab,_=ND.label(ND.binary_closing((br>112)&~La)); A=np.array([s[1:5] for s in SEG if s[0] in(0,1,3,4)]); nm=0
    for k,s in enumerate(ND.find_objects(lab),1):
        q=np.argwhere(lab[s]==k); ar=len(q)*GP**2
        if not 5<=ar<=90: continue
        c=q.mean(0)+[s[0].start,s[1].start]; v=np.linalg.svd(q-q.mean(0),full_matrices=False)[2]; ln=(np.ptp((q-q.mean(0))@v[0])+1)*GP; wd=(np.ptp((q-q.mean(0))@v[1])+1)*GP; x,z=X[int(c[1])],Z[int(c[0])]
        if not 4<=ln<=17 or ln>wd*5.5: continue
        if off_(A,x,z).min()<24 or any(math.dist((c[1],c[0]),q)<25 for q in AWAY): continue
        BO.append([x,z,max(6,min(ln,14)),min(4.2,max(2.2,ln*.32)),0,1 if (int(x*7)+int(z*13))%10<5 and ln>7 else 0]); nm+=1
    p,q=np.array(w(1690,1999)),np.array(w(1912,2117)); u=(q-p)/np.hypot(*(q-p)); n=np.array([-u[1],u[0]]); n=n if n[1]>0 else -n; c=p+u*((sum(BERTH)/2-1690)/222*np.hypot(*(q-p)))+n*(3.25+3.05)
    print('Greenport: lines taken away',gone,'put in',len(SEG)-n0,'in slips',ns,'alongside',len(LIE),'moored',nm,'| berth',[r1(v) for v in c],'heading along the dock',r1(math.degrees(math.atan2(-u[0],u[1]))%360))
    x,z=w(*CAROUSEL); g=float(ND.map_coordinates(FN['ground'],[[(float(FN['z0'])-z)/5],[(float(FN['x0'])-x)/5]],order=1)[0])      # round, glass all around, a gray cone on top; 17 m across is from the photograph, the heights are guesses
    return [[r1(b[0]),r1(b[1]),r1(b[2]),r1(b[3]),round(b[4],2),b[5]] for b in BO],[[r1(x),r1(z),r1(g),8.6,4.2,2],[r1(x),r1(z),r1(g+5.5),9.6,1.6,3]]
