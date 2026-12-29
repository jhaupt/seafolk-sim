// the clouds, unlit, for site/clouds*.jpg and site/cloudlight*.jpg: gcc -O3 -march=native -ffast-math clouds.c -o clouds -lm -lpthread; ./clouds [kind]; then clouds.py
// kind: 0 summer, puffy cumulus (the clouds of sky.c). 1 spring, small cumulus under thin high cloud. 2 fall, mares' tails and ripples, high up. 3 winter, a thin veil of ice with long streaks.
// 4 summer overcast, a storm. 5 spring and fall overcast, rolls of gray. 6 winter overcast, a flat snow sky. All invented, judged by eye
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <pthread.h>
static int KIND=0;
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
static float B1=2100.f;
static v3 S[3]; // the sun: as painted before (222, 41 high), low in the west, low in the east
static float dens(float x,float y,float z,int det){float h=(z-B0)/(B1-B0);if(h<0||h>1)return 0;
 float c=fbm(x/2600,y/2600,3.3,3), c2=ns(x/14000+4,y/14000,9); float cov=c*.75f+c2*.33f; float e=cov-(KIND==1?.655f:.62f)-.16f*h*h; if(e<-.09f)return 0;
 float d=e*3.2f+(fbm(x/520,y/520,z/430,det)-.5f)*(.55f+.35f*h); d*=fminf(1,h*14); return d>0?fminf(d*3,1):0;}
static float *img;
static float sst(float a,float b,float x){x=fminf(1,fmaxf(0,(x-a)/(b-a)));return x*x*(3-2*x);}
// ice clouds, 9 km up: hair combed by the wind. how: 0 hooked tails in bunches, 1 a veil with long straight streaks. x east, y north
static float ice(float x,float y,int how){float wx=fbm(x/21000+3,y/21000,5.1f,3)-.5f,wy=fbm(x/21000,y/21000+9,2.2f,3)-.5f;float c=.80f,s=.60f,b=how?.35f:.62f;x+=wx*17000*b;y+=wy*17000*b;float u=x*c+y*s,v=y*c-x*s;
 if(how){float t=fbm(u/52000,v/3600,1.3f,6),h=fbm(u/30000+3,v/900,6.3f,4),q=fbm(u/34000+7,v/30000,8.1f,3);return fminf(1,.16f*sst(.30f,.62f,q)+1.0f*sst(.46f,.80f,t)*(.45f+.9f*h)*sst(.33f,.60f,q));}
 float q=fbm(u/26000+2,v/17000,4.4f,3),t=fbm(u/15000,v/1500,1.9f,6),h=fbm(u/9000,v/420,7.7f,4);float w=fbm(u/2600,v/1100,3.1f,5);return fminf(1,1.75f*sst(.40f,.70f,q)*sst(.36f,.78f,t)*(.25f+1.1f*h)*(.35f+1.2f*w));}
// ripples of small clouds, 5 km up, in a few patches
static float rip(float x,float y){float q=fbm(x/19000+5,y/16000,3.7f,3),p=sst(.50f,.66f,q);if(p<=0)return 0;float wx=fbm(x/4200,y/4200,1.1f,3)*2600,wy=fbm(x/4200+8,y/4200,1.6f,3)*2600;float u=(x+wx)*.5f+(y+wy)*.87f,v=(y+wy)*.5f-(x+wx)*.87f;
 float w=.5f+.5f*sinf(u/140),n=fbm(x/420,y/420,2.9f,4),g=fbm(v/900,u/900,4.2f,3);return p*sst(.42f,.95f,w*.42f+n*.55f+g*.35f);}
// a closed deck seen from below: how thick it is overhead, 0 to 1
static float deck(float x,float y){
 if(KIND==4){float wx=fbm(x/2600,y/2600,1.f,4)-.5f,wy=fbm(x/2600+5,y/2600,7.f,4)-.5f;x+=wx*1500;y+=wy*1500;float t=0,a=.5f,n=0,q=1700;for(int i=0;i<5;i++){float v=fabsf(2*ns(x/q+i*7.3f,y/q,2.f+i)-1);t+=a*fminf(1,1.5f*v);n+=a;a*=.52f;q*=.47f;}return .62f*t/n+.38f*fbm(x/6500,y/6500,2.f,4);}
 if(KIND==5){float wx=fbm(x/3500,y/3500,1.f,3)-.5f;x+=wx*2600;y+=(fbm(x/3500,y/3500,9.f,3)-.5f)*2600;float u=x*.42f+y*.9f,v=y*.42f-x*.9f;float w=.5f+.5f*sinf(u/330+3*fbm(x/5200,y/5200,3.f,2));return .30f*w+.50f*fbm(u/900,v/2300,4.f,5)+.30f*fbm(x/6500,y/6500,6.f,3);}
 return .5f*fbm(x/9000,y/9000,2.f,4)+.5f*fbm(x/1900,y/2600,5.f,4);}
static void lid(int i,int j,v3 d){float*p=img+6*(j*W+i);float z=fmaxf(d.z,.010f),B=KIND==4?750:KIND==5?1150:900,k=B/z,x=d.x*k,y=d.y*k;float t=deck(x,y);if(KIND==4)for(int n=0;n<5;n++){k=(B-420*(t-.4f))/z;x=d.x*k;y=d.y*k;t=.5f*t+.5f*deck(x,y);}float s=k,e=(KIND==4?28:60)+k*.012f;
 float gx=(deck(x+e,y)-t)/e,gy=(deck(x,y+e)-t)/e,f=expf(-s/(KIND==4?16000:12000));
 // lit from the open horizon, away from the thick of it: bellies show their sides
 float side=(gx*d.x+gy*d.y)*(KIND==4?520:-420);side=fmaxf(-1,fminf(1,side)),t=.5f+(t-.5f)*(.35f+.65f*f);float g;
 if(KIND==4){float big=fbm(d.x*1.3f+4,d.y*1.3f,1.2f,3),low=fbm(x/900+30,y/900,11.f,5);g=.50f-1.0f*(big-.5f)+(.95f*(t-.44f)+.42f*side)*(.25f+.75f*f);float scud=sst(.54f,.70f,low)*sst(.02f,.10f,d.z)*sst(.75f,.30f,d.z);g=g*(1-.45f*scud);g=fmaxf(.10f,g)*(.82f+.55f*expf(-d.z*11));}
 else if(KIND==5)g=fmaxf(.25f,.72f-.95f*(t-.52f)+.10f*side*f);else g=.78f-.75f*(t-.5f)+.06f*side*f;
 p[0]=1;p[1]=fmaxf(.06f,fminf(1,g));p[2]=(1-f)*(KIND==4?.42f:.75f);for(int q=0;q<3;q++)p[3+q]=.25f*g;}
// what the page needs to light the clouds itself: cover, brightness from the sky above, how much air lies in front, and sunlight from three directions
static void px(int i,int j){float az=(i+.5f)/W*2*M_PI,el=(1-(j+.5f)/HH)*M_PI/2; v3 d={sinf(az)*cosf(el),cosf(az)*cosf(el),sinf(el)};
 if(KIND>3){lid(i,j,d);return;}
 float ci=0,A=0,am=0,hz=0,L[3]={0,0,0},al=0,alit[3]={1,1,1};
 if(KIND&&d.z>.015f){float k=9000/d.z,f=sst(.015f,.10f,d.z);ci=ice(d.x*k,d.y*k,KIND==3)*f*(KIND==1?.42f:KIND==2?.80f:.62f);
  if(KIND==2){k=5000/d.z;float x=d.x*k,y=d.y*k;al=rip(x,y)*f*.80f;if(al>0)for(int q=0;q<3;q++)alit[q]=fmaxf(.45f,fminf(1.25f,1+1.5f*(rip(x,y)-rip(x+S[q].x*110,y+S[q].y*110))-.25f*rip(x,y)));}}
 if(!KIND&&d.z>.03f){float k=8500/d.z,x=d.x*k,y=d.y*k; float a=fbm(x/9000+.3f*y/9000,y/26000,1.7f,5),m=fbm(x/30000+8,y/30000,2,2); ci=fminf(fmaxf(0,a-.47f)*fmaxf(0,m-.42f)*9*fminf(1,d.z*5),.45f);}
 if(KIND<2&&d.z>.012f){ float t0=B0/d.z,t1=fminf(B1/d.z,70000.f); if(t0<62000){ int N=d.z>.12f?56:110; float dt=(t1-t0)/N; float T=1,wd=0,wt=0; float jt=(h3(i,j,7)&1023)/1023.f;
  for(int n=0;n<N&&T>.02f;n++){float s=t0+dt*(n+jt);float x=d.x*s,y=d.y*s,z=d.z*s; float q=dens(x,y,z,s<16000?5:3); if(q<=0)continue;
   float ex=q*.011f,a=1-expf(-ex*dt),h=(z-B0)/(B1-B0);
   for(int k=0;k<3;k++){float o=0;for(int m=0;m<4;m++){float u=45*(1<<m);o+=dens(x+S[k].x*u,y+S[k].y*u,z+S[k].z*u,2)*u;} L[k]+=T*a*(expf(-o*.0075f)+.38f*expf(-o*.0016f))*(.55f+.45f*(1-expf(-q*5)));}
   am+=T*a*(.30f+.32f*h); wd+=T*a*s;wt+=T*a; T*=1-a;}
  if(wt>0){float s=wd/wt; A=1-T; am/=A;for(int k=0;k<3;k++)L[k]/=A; hz=1-expf(-s/42000); A*=fmaxf(fminf(1,(62000-s)/22000),0);}}}
 if(al>0){float t=al+ci*(1-al);for(int k=0;k<3;k++)alit[k]=(alit[k]*al+ci*(1-al))/t;ci=t;}
 float c2=ci*(1-A),a=A+c2; float*p=img+6*(j*W+i); p[0]=a; if(a>0){p[1]=(am*A+.62f*c2)/a;p[2]=hz*A/a;for(int k=0;k<3;k++)p[3+k]=(L[k]*A+alit[k]*c2)/a;}}
static int row=0;static pthread_mutex_t mu_=PTHREAD_MUTEX_INITIALIZER;
static void*wk(void*a){for(;;){pthread_mutex_lock(&mu_);int j=row++;pthread_mutex_unlock(&mu_);if(j>=HH)return 0;for(int i=0;i<W;i++)px(i,j);}}
int main(int n_,char**v_){if(n_>1)KIND=atoi(v_[1]);if(KIND==1)B1=1750;float D[3][2]={{222,41},{270,7},{90,7}};for(int k=0;k<3;k++){float a=D[k][0]*M_PI/180,e=D[k][1]*M_PI/180;S[k]=(v3){sinf(a)*cosf(e),cosf(a)*cosf(e),sinf(e)};}img=calloc(sizeof(float)*6,W*HH);pthread_t t[16];for(int i=0;i<16;i++)pthread_create(t+i,0,wk,0);for(int i=0;i<16;i++)pthread_join(t[i],0);fwrite(img,4,6*W*HH,fopen("clouds.f32","wb"));}
