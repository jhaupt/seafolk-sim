# roof heights in a building's own axes: x to the right seen from the front, z the way the front looks. python roof.py points.npy x z nx nz x0 x1 z0 z1 out.png [cell]
import sys,math,numpy as np; from PIL import Image,ImageDraw
R=6378137; P=np.load(sys.argv.pop(1))
lon=np.degrees(P[:,0]/R); lat=np.degrees(2*np.arctan(np.exp(P[:,1]/R))-math.pi/2); wx=-(lon+72.5)*84109.7455; wz=(lat-40.935)*111054.2959; y=P[:,2]+1.11  # NAVD88 to chart level, as in sinai_shore.py
def local(cx,cz,nx,nz):
    l=math.hypot(nx,nz); nx/=l; nz/=l; a,b=wx-cx,wz-cz; return a*nz-b*nx, a*nx+b*nz    # x right, z front
def grid(u,v,h,u0,u1,v0,v1,q):
    W,H=int((u1-u0)/q),int((v1-v0)/q); i=((u-u0)/q).astype(int); j=((v1-v)/q).astype(int); k=(i>=0)&(i<W)&(j>=0)&(j<H); g=np.full((H,W),np.nan); o=np.argsort(h[k]); g[j[k][o],i[k][o]]=h[k][o]; return g
if __name__=='__main__':
    cx,cz,nx,nz,u0,u1,v0,v1=map(float,sys.argv[1:9]); q=float(sys.argv[10]) if len(sys.argv)>10 else .5; u,v=local(cx,cz,nx,nz); k=P[:,3]!=7; g=grid(u[k],v[k],y[k],u0,u1,v0,v1,q)
    from scipy import ndimage as ND
    f=g[tuple(ND.distance_transform_edt(np.isnan(g),return_distances=False,return_indices=True))]; z=int(max(1,1400/max(f.shape))); lo,hi=np.nanpercentile(f,[2,99.5]); c=np.clip((f-lo)/(hi-lo),0,1); gy,gx=np.gradient(ND.gaussian_filter(f,.6)); sh=np.clip(.75-.35*gx-.2*gy,.3,1)
    im=np.stack([np.interp(c,(0,.25,.5,.75,1),a) for a in((40,40,90,240,255),(60,160,220,200,60),(160,200,90,60,50))],-1)*sh[...,None]; I=Image.fromarray(im.astype('u1')).resize((f.shape[1]*z,f.shape[0]*z),0); d=ImageDraw.Draw(I)
    st=5; 
    for a in range(int(math.ceil(u0/st)*st),int(u1)+1,st): X=(a-u0)/q*z; d.line((X,0,X,I.height),fill=(0,0,0) if a==0 else (90,90,90)); d.text((X+2,2),str(a),fill=(255,255,255))
    for b in range(int(math.ceil(v0/st)*st),int(v1)+1,st): Y=(v1-b)/q*z; d.line((0,Y,I.width,Y),fill=(0,0,0) if b==0 else (90,90,90)); d.text((2,Y+1),str(b),fill=(255,255,255))
    n=max(1,int(round(1.25/q)))
    for a in range(0,f.shape[0]-n+1,n):
        for b in range(0,f.shape[1]-n+1,n):
            t=np.nanmedian(g[a:a+n,b:b+n]) if np.isfinite(g[a:a+n,b:b+n]).any() else None
            if t is not None: d.text((b*z+1,a*z+n*z//2-5),f'{t:.1f}',fill=(0,0,0))
    I.save(sys.argv[9]); print(I.size)
