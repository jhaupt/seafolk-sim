"""Port Jefferson in detail: wharves, floats, piles, boats, the ferry, tanks and stacks. Used by build_town.py.

The chart and OpenStreetMap give docks as outlines here, so the decks are traced again from a public USGS aerial photograph (The National Map).
Boats on moorings and in slips are where that photograph shows something bright on the water. Which are sailboats, their looks, dock
heights and which docks float are guesses. Tank and stack positions: OpenStreetMap; the stacks are 425 ft in it.
"""
import json,math,os,urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ND
CA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache'); R=6378137; Image.MAX_IMAGE_PIXELS=None
W_,S_,E_,N_=-73.102,40.944,-73.063,40.970; PX=.6          # the photograph: Web Mercator, PX units to the pixel (.453 m on the ground)
mx=lambda lo:math.radians(lo)*R; my=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2))*R; W0,N0=mx(W_),my(N_)
def photo():
    p=CA+'/harbor.png'
    if not os.path.exists(p):
        nx,ny=int((mx(E_)-W0)/PX),int((N0-my(S_))/PX); T=1800; im=Image.new('RGB',(nx,ny))
        for j in range(0,ny,T):
            for i in range(0,nx,T):
                w,h=min(T,nx-i),min(T,ny-j); u=f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox={W0+i*PX},{N0-(j+h)*PX},{W0+(i+w)*PX},{N0-j*PX}&bboxSR=3857&imageSR=3857&size={w},{h}&format=png&f=image'
                open(p+'.part','wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-lookup/1.0'}),timeout=300).read()); im.paste(Image.open(p+'.part').convert('RGB'),(i,j))
        im.save(p)
    return np.asarray(Image.open(p)).astype('f4')
# traced on two enlargements of the photograph, 1.7 times: the village waterfront (A) and the power plant (B)
A=(5200,4900); B=(4300,4400)
FIXED=[(A,1199,468,1472,230,7.2),(A,1475,233,1508,281,5),(A,1212,462,1282,592,9),(A,1285,590,1550,893,6),(A,1145,808,1345,1050,21.8),(A,612,959,862,749,7),(A,862,745,1195,1152,3.5),(A,62,735,295,570,4),(A,13,652,100,600,7),
 (B,406,205,575,348,2.5),(B,406,205,323,290,1.5),(B,561,363,793,568,14),(B,808,562,940,675,5),(B,955,687,1035,755,2),(B,633,456,547,553,15),(B,1283,842,1375,930,4),(B,1375,930,1475,1015,8),(B,1304,1136,1455,1040,5),(B,1490,1035,1613,1158,3)]
FLOAT=[(A,1318,645,1603,387,2.5),(A,1565,340,1645,430,2),(A,1615,285,1690,375,2.2),(A,1418,752,1690,520,2.5),(A,1662,488,1690,520,2),(A,1160,245,1300,135,3.6),(A,1230,190,1335,305,2),(A,1427,888,1452,864,2),(A,1452,864,1530,952,2),(A,1524,737,1578,792,2),
 (A,975,893,820,1033,2.4),(A,820,1033,780,988,2),(A,780,988,657,1093,2.4),(A,820,1033,860,1085,2),(A,860,1085,737,1190,2.4),(A,1102,1042,810,1293,2.4),(A,500,1470,543,1612,2),(A,473,1523,473,1688,2),(A,399,1525,399,1692,2),(A,300,1548,408,1462,2),(A,585,1378,600,1465,2),(A,541,1390,585,1378,2),(A,650,1415,660,1447,1.6),(A,780,1377,788,1410,1.6)]
FING=[(1380,588,1345,552),(1418,554,1384,518),(1456,520,1421,485),(1492,487,1458,450),(1528,455,1495,418),(1567,421,1532,384),(1400,575,1424,602),(1432,548,1455,576),(1460,520,1484,550),(1488,492,1513,524),(1517,468,1541,494),(1577,415,1600,443)]
WALL=[(A,157,847,458,1310),(A,458,1310,238,1472),(A,67,742,157,847),(B,980,915,1190,1050),(B,1190,1050,1296,1130),(B,1310,1142,1268,1188)]
PILES=[(880,798,640,993),(935,867,795,990),(1000,947,865,1063),(760,957,640,1060),(795,1030,692,1117),(828,1067,718,1165),(888,1108,768,1210),(1066,1027,787,1263),(1120,1082,834,1321),(1167,1138,882,1347)]   # charted rows, at the open ends of the slips
SLIPS=[(975,893,820,1033,12,2),(780,988,657,1093,11,2),(860,1085,737,1190,10,2),(1102,1042,810,1293,11.5,2),(1466,253,1238,452,10,-1),(1418,752,1690,520,10,1),(882,770,625,980,11,-1),(1167,1138,882,1347,-6,1)]
GAPS=[(1318,645,1603,387,11)]
BARGE=[(B,1165,800,1400,1020,14,0),(A,298,955,378,1112,11,1),(A,385,1118,478,1262,11,1)]; FERRY=(A,1370,985,1194,699,16)
SILOS=[(40.9492983,-73.0815284),(40.949191,-73.0808084),(40.9488381,-73.0811124)]
def harbor(SEG,xy,M,FN,high):
    im=photo(); br=im.min(2); H=high(*[float(v) for v in xy(-73.07,40.949)])
    def ll(u,v): return math.degrees((W0+u*PX)/R),math.degrees(2*math.atan(math.exp((N0-v*PX)/R))-math.pi/2)
    def w(o,u,v): return tuple(float(q) for q in xy(*ll(o[0]+u/1.7,o[1]+v/1.7)))
    lon=lambda x:M['lon0']-x/M['kx']; lat=lambda z:M['lat0']+z/M['kz']
    def bright(x,z):
        u,v=(mx(lon(x))-W0)/PX,(N0-my(lat(z)))/PX; return br[int(np.clip(v,0,br.shape[0]-1)),int(np.clip(u,0,br.shape[1]-1))]
    def inbox(s):
        u,v=(mx(lon((s[1]+s[3])/2))-W0)/PX,(N0-my(lat((s[2]+s[4])/2)))/PX; a,b=(u-A[0])*1.7,(v-A[1])*1.7; c,d=(u-B[0])*1.7,(v-B[1])*1.7
        return -10<a<1730 and 120<b<1785 or 300<c<1700 and 180<d<1510
    SEG[:]=[s for s in SEG if not(s[0] in(0,3) and inbox(s))]
    r1=lambda v:round(float(v),1)
    def seg(k,o,a,b,c,d,wd,top): p,q=w(o,a,b),w(o,c,d); SEG.append([k,*map(r1,(*p,*q)),wd,r1(top),r1(top)]+([r1(H+1.7)] if k==4 else []))
    for o,a,b,c,d,wd in FIXED: seg(0,o,a,b,c,d,wd,H+1.2)
    for o,a,b,c,d,wd in FLOAT: seg(4,o,a,b,c,d,wd,.5)
    for q in FING: seg(4,A,*q,1.2,.5)
    for o,*q in WALL: seg(2,o,*q,.6,H+.9)
    pile=lambda x,z,d=.35:SEG.append([5,r1(x),r1(z),r1(x),r1(z),d,r1(H+1.7),r1(H+1.7)]); BO=[]
    for q in PILES:
        a,b=np.array(w(A,*q[:2])),np.array(w(A,*q[2:])); n=int(np.hypot(*(b-a))/4.6)
        for i in range(n+1): pile(*(a+(b-a)*i/n))
    for q in FING: pile(*w(A,*q[2:]))
    for o,a,b,c,d in[(A,1355,800,1395,846),(A,1150,790,1108,836),(A,1172,776,1180,770)]: pile(*w(o,a,b),.6); pile(*w(o,c,d),.6)      # dolphins at the ferry dock, estimate
    def slot(p,e,D,off):      # p on the dock, e pointing away from it
        t=np.arange(1.5,abs(D),.5); on=np.array([max(bright(*(p+e*(off+v)+np.array([-e[1],e[0]])*g)) for g in(-.5,.5))>118 for v in t])
        if on.mean()<.42: return
        L=float(np.clip(t[on].max()+.5,6,abs(D))); c=p+e*(off+.5+L/2); BO.append([c[0],c[1],L,min(3.9,L*.33),math.atan2(-e[1],-e[0]),2])
    for a,b,c,d,D,side in SLIPS:
        p,q=np.array(w(A,a,b)),np.array(w(A,c,d)); L=np.hypot(*(q-p)); u=(q-p)/L; n=int(L/4.6)
        for s in((-1,1) if side==2 else(side,)):
            e=np.array([-u[1],u[0]])*s
            for i in range(n): slot(p+u*(i+.5)*L/n,e,D,1.6)
    for a,b,c,d,D in GAPS:
        p,q=np.array(w(A,a,b)),np.array(w(A,c,d)); u=(q-p)/np.hypot(*(q-p)); e=np.array([-u[1],u[0]]); f=[(np.array(w(A,*k[:2])),np.array(w(A,*k[2:]))) for k in FING]
        for s in(-1,1):
            g=sorted(float((k-p)@u) for k,t in f if ((t-k)@e)*s>0)
            for x,y in zip(g,g[1:]):
                if y-x<20:
                    for h in(-1,1): slot(p+u*((x+y)/2+h*min(2.5,(y-x)/2-3)),e*s,D,1.6)
    # boats on moorings: bright spots of the right size, on dark water, away from the docks
    ny,nx=br.shape; X=np.array([-(ll(i,0)[0]-M['lon0'])*M['kx'] for i in range(nx)]); Z=np.array([(ll(0,j)[1]-M['lat0'])*M['kz'] for j in range(ny)]); land=ND.binary_dilation(FN['land'],iterations=5)
    i=np.clip(((float(FN['x0'])-X)/5).round().astype(int),0,land.shape[1]-1); j=np.clip(((float(FN['z0'])-Z)/5).round().astype(int),0,land.shape[0]-1); La=land[j][:,i]
    bg=np.kron(ND.median_filter(br[::6,::6],15),np.ones((6,6)))[:ny,:nx]; bg=np.pad(bg,((0,ny-bg.shape[0]),(0,nx-bg.shape[1])),mode='edge')
    lab,_=ND.label(ND.binary_closing((br-bg>45)&~La)); nm=0; D=np.array([s[1:5] for s in SEG if s[0]!=5 and inbox(s) or s[0]==0]+[[*w(q[0],*q[1:3]),*w(q[0],*q[3:5])] for q in BARGE+[FERRY]])
    for k,s in enumerate(ND.find_objects(lab),1):
        q=np.argwhere(lab[s]==k); ar=len(q)*.453**2
        if not 4<=ar<=90: continue
        c=q.mean(0)+[s[0].start,s[1].start]; v=np.linalg.svd(q-q.mean(0),full_matrices=False)[2]; ln=(np.ptp((q-q.mean(0))@v[0])+1)*.453; x,z=X[int(c[1])],Z[int(c[0])]
        if not 5<=ln<=19 or lon(x)<-73.0915 or lat(z)>40.9655: continue             # chop on the shallows looks like boats, and so do houses
        a,b=D[:,:2],D[:,2:]; t=np.clip(((np.array([x,z])-a)*(b-a)).sum(1)/np.maximum(1e-6,((b-a)**2).sum(1)),0,1); 
        if np.hypot(*(a+(b-a)*t[:,None]-[x,z]).T).min()<22: continue
        BO.append([x,z,min(ln,15),min(4.2,max(2.3,ln*.31)),0,1 if (int(x*7)+int(z*13))%10<6 and ln>7 else 0]); nm+=1
    for o,a,b,c,d,wd,k in BARGE: p,q=w(o,a,b),w(o,c,d); BO.append([(p[0]+q[0])/2,(p[1]+q[1])/2,math.dist(p,q),wd,math.atan2(q[1]-p[1],q[0]-p[0]),4])
    o,a,b,c,d,wd=FERRY; p,q=w(o,a,b),w(o,c,d); BO.append([(p[0]+q[0])/2,(p[1]+q[1])/2,91,wd,math.atan2(q[1]-p[1],q[0]-p[0]),5])
    # the free part of the outer wharf at the foot of the village: she lies on the water side, bow to the south-west, port side to
    p,q=np.array(w(A,1190,458)),np.array(w(A,1463,220)); u=(p-q)/np.hypot(*(p-q)); n=np.array([-u[1],u[0]]); mid=np.array(w(A,1300,250)); n=n if (mid-p)@n>0 else -n; c=np.array(w(A,1254,402))+n*3.05
    TK=[]
    def tank(la,lo,r,h,c): x,z=[float(v) for v in xy(lo,la)]; g=ND.map_coordinates(FN['ground'],[[(float(FN['z0'])-z)/5],[(float(FN['x0'])-x)/5]],order=1)[0]; TK.append([r1(x),r1(z),r1(g),r,h,c])
    for e in json.load(open(CA+'/osm/port.json'))['elements']:
        g=e.get('geometry'); k=e['tags'].get('man_made')
        if k in('silo','chimney') and g:
            la,lo=np.mean([v['lat'] for v in g]),np.mean([v['lon'] for v in g]); r=np.ptp([v['lat'] for v in g])*M['kz']/2; tank(la,lo,r1(r),13 if r>10 else 12,0)
    for la,lo in((40.9502603,-73.0787834),(40.9499857,-73.0791039)): tank(la,lo,4.3,129.5,1)
    print('Port Jefferson: moored',nm,'in slips',sum(b[5]==2 for b in BO),'piles',sum(s[0]==5 for s in SEG),'tanks and stacks',len(TK))
    return dict(boats=[[r1(b[0]),r1(b[1]),r1(b[2]),r1(b[3]),round(b[4],2),b[5]] for b in BO],tanks=TK,start=[r1(c[0]),r1(c[1]),round(math.degrees(math.atan2(-u[0],u[1]))%360,1)])
