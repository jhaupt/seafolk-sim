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
static v3 S;
static float dens(float x,float y,float z,int det){float h=(z-B0)/(B1-B0);if(h<0||h>1)return 0;
 float c=fbm(x/2600,y/2600,3.3,3), c2=ns(x/14000+4,y/14000,9); float cov=c*.75f+c2*.33f; float e=cov-.60f-.16f*h*h-.02f; if(e<-.09f)return 0;
 float d=e*3.2f+(fbm(x/520,y/520,z/430,det)-.5f)*(.55f+.35f*h); d*=fminf(1,h*14); return d>0?fminf(d*3,1):0;}
static float *img;
static float hg(float c,float g){float d=1+g*g-2*g*c;return (1-g*g)/(4*M_PI*d*sqrtf(d));}
static void px(int i,int j){float az=(i+.5f)/W*2*M_PI,el=(1-(j+.5f)/HH)*M_PI/2; v3 d={sinf(az)*cosf(el),cosf(az)*cosf(el),sinf(el)};
 float mu=d.x*S.x+d.y*S.y+d.z*S.z; float t=powf(1-d.z,1.f);
 float am=1/(d.z+.10f); float hz=expf(-d.z*7.5f);
 float R=.085f+.42f*hz+.05f*(1-d.z),G=.215f+.42f*hz+.10f*(1-d.z),B=.52f+.27f*hz+.13f*(1-d.z);
 float gl=powf(fmaxf(mu,0),6)*.10f+powf(fmaxf(mu,0),60)*.28f+powf(fmaxf(mu,0),900)*1.2f; R+=gl*1.05f;G+=gl;B+=gl*.9f; if(mu>cosf(.0052f)){R=G=B=30;}
 /* cirrus */
 if(d.z>.03f){float k=8500/d.z,x=d.x*k,y=d.y*k; float a=fbm(x/9000+.3f*y/9000,y/26000,1.7f,5),m=fbm(x/30000+8,y/30000,2,2); float c=fmaxf(0,a-.47f)*fmaxf(0,m-.42f)*9*fminf(1,d.z*5); c=fminf(c,.45f); R=R*(1-c)+.93f*c;G=G*(1-c)+.95f*c;B=B*(1-c)+.98f*c;}
 if(d.z>.012f){ float t0=B0/d.z,t1=fminf(B1/d.z,70000.f); if(t0<62000){ int N=d.z>.12f?56:110; float dt=(t1-t0)/N; float T=1,cr=0,cg=0,cb=0,wd=0,wt=0; float jt=(h3(i,j,7)&1023)/1023.f; 
  float ph=.65f*hg(mu,.55f)+.35f*hg(mu,-.15f); ph=ph*7.5f;
  for(int n=0;n<N&&T>.02f;n++){float s=t0+dt*(n+jt);float x=d.x*s,y=d.y*s,z=d.z*s; float q=dens(x,y,z,s<16000?5:3); if(q<=0)continue;
   float o=0;for(int m=0;m<4;m++){float u=45*(1<<m);o+=dens(x+S.x*u,y+S.y*u,z+S.z*u,2)*u;} 
   float ex=q*.011f; float li=(expf(-o*.0075f)+.38f*expf(-o*.0016f))*(.55f+.45f*(1-expf(-q*5)))*(.62f+.5f*ph); float h=(z-B0)/(B1-B0); float am=.30f+.32f*h;
   float a=1-expf(-ex*dt); cr+=T*a*(1.06f*li*.82f+am*.80f);cg+=T*a*(1.03f*li*.82f+am*.88f);cb+=T*a*(.98f*li*.82f+am*1.0f); wd+=T*a*s;wt+=T*a; T*=1-a;}
  if(wt>0){float s=wd/wt; float hazec=1-expf(-s/42000); float A=1-T; float r=cr/A,g=cg/A,b=cb/A; r=r*(1-hazec)+hazec*.70f;g=g*(1-hazec)+hazec*.78f;b=b*(1-hazec)+hazec*.86f; float fd=fminf(1,(62000-s)/22000+.0f); A*=fmaxf(fd,0); R=R*(1-A)+r*A;G=G*(1-A)+g*A;B=B*(1-A)+b*A;}}}
 float*p=img+3*(j*W+i);p[0]=R;p[1]=G;p[2]=B;}
static int row=0;static pthread_mutex_t mu_=PTHREAD_MUTEX_INITIALIZER;
static void*wk(void*a){for(;;){pthread_mutex_lock(&mu_);int j=row++;pthread_mutex_unlock(&mu_);if(j>=HH)return 0;for(int i=0;i<W;i++)px(i,j);}}
int main(){float a=222*M_PI/180,e=41*M_PI/180;S=(v3){sinf(a)*cosf(e),cosf(a)*cosf(e),sinf(e)};img=malloc(sizeof(float)*3*W*HH);pthread_t t[2];for(int i=0;i<2;i++)pthread_create(t+i,0,wk,0);for(int i=0;i<2;i++)pthread_join(t[i],0);fwrite(img,4,3*W*HH,fopen("sky.f32","wb"));}
