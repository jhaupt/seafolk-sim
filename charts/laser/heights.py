# the plain houses' heights and roofs from the laser survey. python heights.py boxes.json out.json points.npy ...
# boxes.json: [x, z, width, depth, height, kind, angle in degrees, foot] of every house, as town.bin has them. out.json: [x, z, wall height, roof: 0 ridge along the width, 1 ridge along the depth, 2 flat] for build_town.py
import sys,json,math,os,numpy as np
from scipy.spatial import cKDTree
R=6378137; B=json.load(open(sys.argv[1])); O=[]; seen=set()
for f in sys.argv[3:]:
    P=np.load(f); P=P[(P[:,4]==P[:,5])&(P[:,3]!=7)]; lon=np.degrees(P[:,0]/R); lat=np.degrees(2*np.arctan(np.exp(P[:,1]/R))-math.pi/2); x=-(lon+72.5)*84109.7455; z=(lat-40.935)*111054.2959; y=P[:,2]+1.11; T=cKDTree(np.c_[x,z])
    for bx,bz,w,d,h,k,a,foot in B:
        if (bx,bz) in seen or not(x.min()+20<bx<x.max()-20 and z.min()+20<bz<z.max()-20): continue
        i=np.array(T.query_ball_point((bx,bz),math.hypot(w,d)/2+3)); 
        if len(i)<30: continue
        c,s=math.cos(math.radians(a)),math.sin(math.radians(a)); X,Z=x[i]-bx,z[i]-bz; u,v=(X*c+Z*s)/(w/2),(-X*s+Z*c)/(d/2); H=y[i]; out=(abs(u)>1)|(abs(v)>1); g=np.percentile(H[out],10) if out.sum()>5 else foot   # the ground around it
        q=(abs(u)<.92)&(abs(v)<.92)&(H>g+1.8); n=int(((abs(u)<.92)&(abs(v)<.92)).sum())
        if q.sum()<12 or q.sum()<.55*n: continue      # gone, or never there, or mostly under trees
        u,v,H=abs(u[q]),abs(v[q]),H[q]-g; m=lambda k:np.median(H[k]) if k.sum()>3 else np.nan
        sv=(m((v<.25)&(u<.75))-m((v>.6)&(u<.75)))/(.65*d/2); su=(m((u<.25)&(v<.75))-m((u>.6)&(v<.75)))/(.65*w/2); top=np.percentile(H,90)
        if top>16: continue                            # a tree
        flat=np.subtract(*np.percentile(H,[88,15]))<1.1; t=(2 if flat else 0) if not max(np.nan_to_num(sv),np.nan_to_num(su))>.12 else 0 if np.nan_to_num(sv)>=np.nan_to_num(su) else 1
        D=d if t==0 else w; wall=np.median(H) if t==2 else top-min(D*.36,4.5)*.92; seen.add((bx,bz)); O.append([bx,bz,round(float(max(2.2,wall)),1),t])
json.dump(O,open(sys.argv[2],'w'),separators=(',',':')); print(len(B),'houses,',len(O),'measured; roofs',np.bincount([o[3] for o in O]),'walls',np.percentile([o[2] for o in O],[5,50,95]))
