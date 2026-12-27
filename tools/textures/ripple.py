import numpy as np,cv2
# tileable ripple slopes (red, green) and foam noise (blue)
N=512; k=np.fft.fftfreq(N)*N; kx,ky=np.meshgrid(k,k); K=np.hypot(kx,ky); K[0,0]=1
def field(p,lo,hi,s): return np.exp(2j*np.pi*np.random.default_rng(s).random((N,N)))*K**-p*np.exp(-(K/hi)**2)*(K>=lo)*(1+.8*np.cos(np.arctan2(ky,kx))**2)
h=field(1.9,3,60,1); gx=np.fft.ifft2(1j*kx*h).real; gy=np.fft.ifft2(1j*ky*h).real; s=np.sqrt((gx**2+gy**2).mean())
f=np.fft.ifft2(field(1.3,4,90,9)).real; r=np.argsort(np.argsort(f.ravel())).reshape(N,N)/N/N
cv2.imwrite('ripple.png',(np.stack([np.clip(gx/s*.2+.5,0,1),np.clip(gy/s*.2+.5,0,1),r],2)[:,:,::-1]*255).astype('u1'))
