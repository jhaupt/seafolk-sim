# points of the 2014 laser survey in a box, from the public copy on Amazon's storage. python ept.py x0 x1 z0 z1 out.npy, in world meters
import json,os,sys,urllib.request,subprocess,struct,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; S=HERE+'cache/'; os.makedirs(S,exist_ok=True); U='https://s3-us-west-2.amazonaws.com/usgs-lidar-public/USGS_LPC_NY_LongIsland_Z18_2014_LAS_2015/'
if not os.path.exists(S+'laz2'): subprocess.check_call(['cc','-O2','-o',S+'laz2',HERE+'laz2.c','-lm'])
def get(n):
    p=S+n.replace('/','_')
    if not os.path.exists(p): open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(U+n,headers={'User-Agent':'map-lookup/1.0'}),timeout=120).read())
    return p
def points(x0,y0,x1,y1):
    E=json.load(open(get('ept.json'))); B=E['bounds']; H={}
    out=[]
    def load(k): H.update(json.load(open(get(f'ept-hierarchy/{k}.json'))))
    load('0-0-0-0')
    def go(d,x,y,z):
        k=f'{d}-{x}-{y}-{z}'
        if k not in H: return
        s=(B[3]-B[0])/2**d; a,b=B[0]+x*s,B[1]+y*s
        if a>x1 or b>y1 or a+s<x0 or b+s<y0: return
        if H[k]==-1: load(k)
        p=get(f'ept-data/{k}.laz'); q=p[:-4]+'.xyz'
        if not os.path.exists(q): subprocess.check_call([S+'laz2',p,q],stdout=subprocess.DEVNULL)
        h=open(p,'rb').read(227); sc=struct.unpack('<6d',h[131:179]); r=np.fromfile(q,np.dtype([('p','<i4',3),('c','u1'),('r','u1'),('n','u1'),('_','u1')])); P=r['p']*sc[:3]+sc[3:]; bb=struct.unpack('<6d',h[179:227])
        if len(P): assert abs(P[:,0].max()-bb[0])<.1 and abs(P[:,2].min()-bb[5])<.1,(k,P.max(0),P.min(0),bb)
        m=(P[:,0]>x0)&(P[:,0]<x1)&(P[:,1]>y0)&(P[:,1]<y1); out.append(np.c_[P[m],r['c'][m],r['r'][m],r['n'][m]])
        for i in range(8): go(d+1,2*x+(i&1),2*y+(i>>1&1),2*z+(i>>2))
    go(0,0,0,0); return np.concatenate(out)
if __name__=='__main__':
    sys.path[:0]=[HERE+'..']; import harbor as H
    X=lambda x:H.mx(-72.5-x/84109.7455); Y=lambda z:H.my(40.935+z/111054.2959)
    x0,x1,z0,z1=map(float,sys.argv[1:5]); P=points(X(x1),Y(z0),X(x0),Y(z1)); np.save(sys.argv[5],P); print(len(P),P.min(0),P.max(0))
