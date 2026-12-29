// reads x y z class return of a LAZ 1.4 file, point format 6 to 8, layered compression. Writes int32 x,y,z + u8 class,r,n,0
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef uint32_t u;typedef int32_t I;typedef uint8_t B;
typedef struct{const B*p;u v,l;}D;typedef struct{u n,tot,cyc,left;u*c,*d;}M;typedef struct{u c0,n,p,cyc,left;}T;
static void dinit(D*d,const B*p){d->p=p+4;d->v=p[0]<<24|p[1]<<16|p[2]<<8|p[3];d->l=~0u;}
static void ren(D*d){while(d->l<0x01000000u){d->v=d->v<<8|*d->p++;d->l<<=8;}}
static void upd(M*m){if((m->tot+=m->cyc)>32768){m->tot=0;for(u i=0;i<m->n;i++)m->tot+=(m->c[i]=(m->c[i]+1)>>1);}u s=0,sc=0x80000000u/m->tot;for(u i=0;i<m->n;i++){m->d[i]=(sc*s)>>16;s+=m->c[i];}m->cyc=(5*m->cyc)>>2;u x=(m->n+6)<<3;if(m->cyc>x)m->cyc=x;m->left=m->cyc;}
static M*mk(u n){M*m=calloc(1,sizeof(M));m->n=n;m->c=malloc(4*n);m->d=malloc(4*n);for(u i=0;i<n;i++)m->c[i]=1;m->cyc=n;upd(m);m->left=m->cyc=(n+6)>>1;return m;}
static u sym(D*d,M*m){u y=d->l,x=0,s=0,n=m->n,k=n>>1;d->l>>=15;do{u z=d->l*m->d[k];if(z>d->v){n=k;y=z;}else{s=k;x=z;}}while((k=(s+n)>>1)!=s);d->v-=x;d->l=y-x;ren(d);m->c[s]++;if(!--m->left)upd(m);return s;}
static u bit(D*d,T*m){u x=m->p*(d->l>>13),s=d->v>=x;if(!s){d->l=x;m->c0++;}else{d->v-=x;d->l-=x;}ren(d);if(!--m->left){if((m->n+=m->cyc)>8192){m->n=(m->n+1)>>1;m->c0=(m->c0+1)>>1;if(m->c0==m->n)m->n++;}m->p=(m->c0*(0x80000000u/m->n))>>18;m->cyc=(5*m->cyc)>>2;if(m->cyc>64)m->cyc=64;m->left=m->cyc;}return s;}
static u bits(D*d,u b){if(b>19){u t=d->v/(d->l>>=16);d->v-=d->l*t;ren(d);return bits(d,b-16)<<16|t;}u s=d->v/(d->l>>=b);d->v-=d->l*s;ren(d);return s;}
typedef struct{int nc;M*b[24];M*c[33];T t;u k;}IC;
static void ici(IC*q,int nc){q->nc=nc;for(int i=0;i<nc;i++)q->b[i]=mk(33);for(int i=1;i<33;i++)q->c[i]=mk(i<=8?1u<<i:256);q->t=(T){1,2,4096,4,4};q->k=0;}
static I icd(IC*q,D*d,I pred,u ctx){u k=q->k=sym(d,q->b[ctx]);I c;if(!k)c=bit(d,&q->t);else if(k<32){u x=sym(d,q->c[k]);if(k>8){u y=bits(d,k-8);x=x<<(k-8)|y;}c=x>=(1u<<(k-1))?(I)(x+1):(I)(x-((1u<<k)-1));}else c=0x80000000;return (I)((u)pred+(u)c);}
typedef struct{I v[5];int h;}Md;
static void add(Md*m,I v){I*a=m->v;if(m->h){if(v<a[2]){a[4]=a[3];a[3]=a[2];if(v<a[0]){a[2]=a[1];a[1]=a[0];a[0]=v;}else if(v<a[1]){a[2]=a[1];a[1]=v;}else a[2]=v;}else{if(v<a[3]){a[4]=a[3];a[3]=v;}else a[4]=v;m->h=0;}}else{if(a[2]<v){a[0]=a[1];a[1]=a[2];if(a[4]<v){a[2]=a[3];a[3]=a[4];a[4]=v;}else if(a[3]<v){a[2]=a[3];a[3]=v;}else a[2]=v;}else{if(a[1]<v){a[0]=a[1];a[1]=v;}else a[0]=v;m->h=1;}}}
typedef struct{int used;I x,y,z;u r,n,cl,gps;M*ch[8],*sc,*nr[16],*rn[16],*rs,*cm[64];IC X,Y,Z;Md mx[12],my[12];I lz[8];}C;
static void cin(C*c,const C*o){I x=o->x,y=o->y,z=o->z;u r=o->r,n=o->n,cl=o->cl;memset(c,0,sizeof*c);c->used=1;c->x=x;c->y=y;c->z=z;c->r=r;c->n=n;c->cl=cl;for(int i=0;i<8;i++){c->ch[i]=mk(128);c->lz[i]=z;}c->sc=mk(3);c->rs=mk(13);ici(&c->X,2);ici(&c->Y,22);ici(&c->Z,20);for(int i=0;i<12;i++)c->mx[i].h=c->my[i].h=1;}
static int mp(u n,u r){static const B a[3][16]={{0,1,2,3,4,5,3,4,4,5,5,5,5,5,5,5},{1,0,1,3,3,3,3,3,3,3,3,3,3,3,3,3},{2,1,2,4,3,3,3,3,3,3,3,3,3,3,3,3}};if(n<3)return a[n][r];if(r==n)return 5;if(r==0)return 3;return r==1?3:4;}
int main(int c_,char**v){FILE*f=fopen(v[1],"rb");fseek(f,0,2);long L=ftell(f);rewind(f);B*b=malloc(L+64);fread(b,1,L,f);u off=*(u*)(b+96);uint64_t N=*(uint64_t*)(b+247),done=0;int len=*(uint16_t*)(b+105);const B*p=b+off+8;FILE*o=fopen(v[2],"wb");C*cx=calloc(4,sizeof(C));
 while(done<N){C s={0};s.x=*(I*)p;s.y=*(I*)(p+4);s.z=*(I*)(p+8);s.r=p[14]&15;s.n=p[14]>>4;s.cl=p[16];u cur=p[15]>>4&3;p+=len;u cnt=*(u*)p;p+=4;u z[9];memcpy(z,p,36);p+=36;const B*q=p;D xy,dz,dc;dinit(&xy,q);if(z[1])dinit(&dz,q+z[0]);if(z[2])dinit(&dc,q+z[0]+z[1]);for(int i=0;i<9;i++)p+=z[i];
  for(int i=0;i<4;i++)cx[i].used=0;cin(&cx[cur],&s);
  for(u i=0;i<cnt;i++){C*c=&cx[cur];if(i){int lpr=(c->r==1)+(c->r>=c->n?2:0)+(c->gps?4:0);u ch=sym(&xy,c->ch[lpr]);if(ch&64){u d=sym(&xy,c->sc);u k=(cur+d+1)%4;if(!cx[k].used)cin(&cx[k],c);cur=k;c=&cx[k];}
    u g=ch>>4&1,ln=c->n,lr=c->r;if(ch&4){if(!c->nr[ln])c->nr[ln]=mk(16);c->n=sym(&xy,c->nr[ln]);}u w=ch&3;if(w==1)c->r=(lr+1)%16;else if(w==2)c->r=(lr+15)%16;else if(w==3){if(g){if(!c->rn[lr])c->rn[lr]=mk(16);c->r=sym(&xy,c->rn[lr]);}else c->r=(lr+sym(&xy,c->rs)+2)%16;}
    u n=c->n,r=c->r;int m=mp(n,r)<<1|g,l=abs((int)n-(int)r);if(l>7)l=7;int one=n==1;I d=icd(&c->X,&xy,c->mx[m].v[2],one);c->x+=d;add(&c->mx[m],d);u k=c->X.k;d=icd(&c->Y,&xy,c->my[m].v[2],one+(k<20?k&~1u:20));c->y+=d;add(&c->my[m],d);
    if(z[1]){k=(c->X.k+c->Y.k)/2;c->z=icd(&c->Z,&dz,c->lz[l],one+(k<18?k&~1u:18));c->lz[l]=c->z;}
    if(z[2]){int cc=(c->cl&31)<<1|(r==1&&r>=n);if(!c->cm[cc])c->cm[cc]=mk(256);c->cl=sym(&dc,c->cm[cc]);}c->gps=g;}
   I a[3]={c->x,c->y,c->z};fwrite(a,4,3,o);B e[4]={c->cl,c->r,c->n,0};fwrite(e,1,4,o);}
  done+=cnt;}
 printf("%lu points, %ld of %ld bytes\n",(unsigned long)done,(long)(p-b),L);return 0;}
