// the clouds of sky.c, unlit, for site/clouds.jpg and site/cloudlight.jpg: gcc -O3 -march=native -ffast-math clouds.c -o clouds -lm -lpthread; ./clouds; then clouds.py
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <pthread.h>
#define W 8192
#define HH 2048
typedef struct{float x,y,z;}v3;
static unsigned h3(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u*3u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static float r3(int x,int y,int z){return (h3(x,y,z)&0xffffff)/16777215.f;}
static float sm(float t){return t*t*t*(t*(t*6-15)+10);}
static float ns(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float a=sm(x-i),b=sm(y-j),c=sm(z-k);
#define L(p,q,t) ((p)+((q)-(p))*(t))
 return L(L(L(r3(i,j,k),r3(i+1,j,k),a),L(r3(i,j+1,k),r3(i+1,j+1,k),a),b),L(L(r3(i,j,k+1),r3(i+1,j,k+1),a),L(r3(i,j+1,k+1),r3(i+1,j+1,k+1),a),b),c);}
static float fbm(float x,float y,float z,int n){float s=0,a=.5,t=0;for(int i=0;i<n;i++){s+=a*ns(x,y,z);t+=a;a*=.5;x=x*2.03f+17;y=y*2.03f+5;z=z*2.03f+11;}return s/t;}
#define B0 1150.f
#define B1 2100.f
static v3 S[3]; // the sun: as painted before (222, 41 high), low in the west, low in the east
static float dens(float x,float y,float z,int det){float h=(z-B0)/(B1-B0);if(h<0||h>1)return 0;
 float c=fbm(x/2600,y/2600,3.3,3), c2=ns(x/14000+4,y/14000,9); float cov=c*.75f+c2*.33f; float e=cov-.60f-.16f*h*h-.02f; if(e<-.09f)return 0;
 float d=e*3.2f+(fbm(x/520,y/520,z/430,det)-.5f)*(.55f+.35f*h); d*=fminf(1,h*14); return d>0?fminf(d*3,1):0;}
static float *img;
// what the page needs to light the clouds itself: cover, brightness from the sky above, how much air lies in front, and sunlight from three directions
static void px(int i,int j){float az=(i+.5f)/W*2*M_PI,el=(1-(j+.5f)/HH)*M_PI/2; v3 d={sinf(az)*cosf(el),cosf(az)*cosf(el),sinf(el)};
 float ci=0,A=0,am=0,hz=0,L[3]={0,0,0};
 if(d.z>.03f){float k=8500/d.z,x=d.x*k,y=d.y*k; float a=fbm(x/9000+.3f*y/9000,y/26000,1.7f,5),m=fbm(x/30000+8,y/30000,2,2); ci=fminf(fmaxf(0,a-.47f)*fmaxf(0,m-.42f)*9*fminf(1,d.z*5),.45f);}
 if(d.z>.012f){ float t0=B0/d.z,t1=fminf(B1/d.z,70000.f); if(t0<62000){ int N=d.z>.12f?56:110; float dt=(t1-t0)/N; float T=1,wd=0,wt=0; float jt=(h3(i,j,7)&1023)/1023.f;
  for(int n=0;n<N&&T>.02f;n++){float s=t0+dt*(n+jt);float x=d.x*s,y=d.y*s,z=d.z*s; float q=dens(x,y,z,s<16000?5:3); if(q<=0)continue;
   float ex=q*.011f,a=1-expf(-ex*dt),h=(z-B0)/(B1-B0);
   for(int k=0;k<3;k++){float o=0;for(int m=0;m<4;m++){float u=45*(1<<m);o+=dens(x+S[k].x*u,y+S[k].y*u,z+S[k].z*u,2)*u;} L[k]+=T*a*(expf(-o*.0075f)+.38f*expf(-o*.0016f))*(.55f+.45f*(1-expf(-q*5)));}
   am+=T*a*(.30f+.32f*h); wd+=T*a*s;wt+=T*a; T*=1-a;}
  if(wt>0){float s=wd/wt; A=1-T; am/=A;for(int k=0;k<3;k++)L[k]/=A; hz=1-expf(-s/42000); A*=fmaxf(fminf(1,(62000-s)/22000),0);}}}
 float c2=ci*(1-A),a=A+c2; float*p=img+6*(j*W+i); p[0]=a; if(a>0){p[1]=(am*A+.62f*c2)/a;p[2]=hz*A/a;for(int k=0;k<3;k++)p[3+k]=(L[k]*A+1.0f*c2)/a;}}
static int row=0;static pthread_mutex_t mu_=PTHREAD_MUTEX_INITIALIZER;
static void*wk(void*a){for(;;){pthread_mutex_lock(&mu_);int j=row++;pthread_mutex_unlock(&mu_);if(j>=HH)return 0;for(int i=0;i<W;i++)px(i,j);}}
int main(){float D[3][2]={{222,41},{270,7},{90,7}};for(int k=0;k<3;k++){float a=D[k][0]*M_PI/180,e=D[k][1]*M_PI/180;S[k]=(v3){sinf(a)*cosf(e),cosf(a)*cosf(e),sinf(e)};}img=calloc(sizeof(float)*6,W*HH);pthread_t t[8];for(int i=0;i<8;i++)pthread_create(t+i,0,wk,0);for(int i=0;i<8;i++)pthread_join(t[i],0);fwrite(img,4,6*W*HH,fopen("clouds.f32","wb"));}
