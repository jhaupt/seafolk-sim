import numpy as np, cv2
rng=np.random.default_rng(5)
def noise(U,V,fx,fy,seed): # tileable value noise, u and v in 0..1
    r=np.random.default_rng(seed).random((fy,fx)).astype('f4'); x=U*fx;y=V*fy;i=np.floor(x).astype(int);j=np.floor(y).astype(int);f=x-i;g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g)
    a=lambda p,q:r[(j+q)%fy,(i+p)%fx]
    return (a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g
N=1024
v,u=np.mgrid[0:N,0:N].astype('f4'); u=(u+.5)/N; v=(v+.5)/N
def save(n,c,w=None): cv2.imwrite(n,cv2.cvtColor(np.round(np.clip(c,0,1)**.5*255).astype('u1'),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,90])
def boards(W,L,P,G,lo,hi,groove,seed,holly=None):
    n=round(W/P); s=u*W; idx=np.floor(s/P).astype(int)%n; x=np.abs((s+P/2)%P-P/2)
    R=np.random.default_rng(seed).random((n,3)).astype('f4'); r,r2=R[idx,0],R[idx,1]; V=(v+R[idx,2])%1
    w=noise(u,V,round(22*W),max(2,round(1.3*L)),seed+1)*1.6+noise(u,V,round(62*W),round(3*L),seed+2)*.5
    ring=.5+.5*np.sin((s*95+w*4.2)*(1+r2*.7)); fine=noise(u,V,N//3,round(16*L),seed+3); pore=np.clip((noise(u,V,N//2,round(40*L),seed+4)-.74)/.2,0,1)
    c=np.array(lo)*(1-(.22+.6*r))[...,None]+np.array(hi)*(.22+.6*r)[...,None]
    c=c*(1+.28*(ring-.5)+.16*(w/2.1-.5)+.2*(fine-.5)-.22*pore)[...,None]
    px=W/N; g=np.clip((G/2-x)/px+.5,0,1)[...,None]
    if holly is not None:
        b=np.zeros_like(u)
        for k in range(n):
            y0=np.random.default_rng(seed+50+k).random(); d=np.abs((v-y0+.5)%1-.5)*L; b=np.where(idx==k,np.clip((.0013-d)/(L/N)+.5,0,1)*.6,b)
        c=c*(1-b[...,None]); return c*(1-g)+np.array(holly)*(1+.1*(fine-.5))[...,None]*g
    return c*(1-groove*g)
save('sole.jpg',boards(.635,2.4,.0635,.0065,(.235,.105,.036),(.42,.215,.085),0,1,(.68,.53,.32))*1.1)
save('stave.jpg',boards(.512,2.0,.064,.0045,(.255,.088,.026),(.40,.165,.052),.62,20)*1.1)
save('mahogany.jpg',boards(.5,2.0,.5,0,(.235,.080,.026),(.235,.080,.026),0,40))
W=.4;P=.05;s=u*W;x=np.abs((s+P/2)%P-P/2);g=np.clip((.00275-x)/(W/N)+.5,0,1); idx=np.floor(s/P).astype(int)%8; r=np.random.default_rng(9).random(8)[idx]
save('slat.jpg',np.repeat(((.985+.03*(r-.5))*(1-.5*g))[...,None],3,2)[:64])
