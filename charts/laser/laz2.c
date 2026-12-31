// reads x y z class return of a LAZ file with point format 1 and pointwise compression (version 2), with gps time and extra bytes. Writes int32 x,y,z + u8 class,r,n,0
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

static I ic16(IC*q,D*d,I pred,u ctx){I c;u k=q->k=sym(d,q->b[ctx]);if(!k)c=bit(d,&q->t);else if(k<16){u x=sym(d,q->c[k]);if(k>8){u y=bits(d,k-8);x=x<<(k-8)|y;}c=x>=(1u<<(k-1))?(I)(x+1):(I)(x-((1u<<k)-1));}else c=-32768;return(pred+c)&65535;}
static const B MAP[8][8]={{15,14,13,12,11,10,9,8},{14,0,1,3,6,10,10,9},{13,1,2,4,7,11,11,10},{12,3,4,5,8,12,12,11},{11,6,7,8,9,13,13,12},{10,10,11,12,13,14,14,13},{9,10,11,12,13,14,15,14},{8,9,10,11,12,13,14,15}};
typedef struct{M*cv,*bb[256],*cl[256],*ud[256],*sa[2];IC in,ps,X,Y,Z;Md mx[16],my[16];I li[16],lz[8];M*g0,*gm;IC G;int last,next;int64_t t[4];I df[4],ex[4];M*bu,*by[32];}S;
static M*lazy(M**m,u n){if(!*m)*m=mk(n);return*m;}
static void gps(S*s,D*d){if(!s->df[s->last]){u m=sym(d,s->g0);if(m==1){s->df[s->last]=icd(&s->G,d,0,0);s->t[s->last]+=s->df[s->last];s->ex[s->last]=0;}else if(m==2){goto full;}else if(m>2){s->last=(s->last+m-2)&3;gps(s,d);}return;}
 {int m=sym(d,s->gm);I*df=&s->df[s->last],*ex=&s->ex[s->last],g;if(m==1){s->t[s->last]+=icd(&s->G,d,*df,1);*ex=0;}else if(m<511){if(m==0){g=icd(&s->G,d,0,7);if(++*ex>3){*df=g;*ex=0;}}else if(m<500)g=icd(&s->G,d,m**df,m<10?2:3);else if(m==500){g=icd(&s->G,d,500**df,4);if(++*ex>3){*df=g;*ex=0;}}else{m=500-m;if(m>-10)g=icd(&s->G,d,m**df,5);else{g=icd(&s->G,d,-10**df,6);if(++*ex>3){*df=g;*ex=0;}}}s->t[s->last]+=g;}else if(m==512)goto full;else if(m>512){s->last=(s->last+m-512)&3;gps(s,d);}return;}
 full:{I hi=icd(&s->G,d,(I)(s->t[s->last]>>32),8);s->next=(s->next+1)&3;s->t[s->next]=((int64_t)hi<<32)|bits(d,32);s->last=s->next;s->df[s->last]=0;s->ex[s->last]=0;}}
int main(int c_,char**v){FILE*f=fopen(v[1],"rb");fseek(f,0,2);long L=ftell(f);rewind(f);B*b=malloc(L+64);fread(b,1,L,f);u off=*(u*)(b+96),nv=*(u*)(b+100);u N=*(u*)(b+107),done=0;int len=*(uint16_t*)(b+105),xb=len-28,hs=*(uint16_t*)(b+94);u cs=0;const B*p=b+hs;
 for(u i=0;i<nv;i++){u id=*(uint16_t*)(p+18),l=*(uint16_t*)(p+20);if(id==22204)cs=*(u*)(p+54+12);p+=54+l;}
 int64_t ct=*(int64_t*)(b+off);const B*q=b+ct;u nc=*(u*)(q+4);u*sz=calloc(nc+1,4);{D d;dinit(&d,q+8);IC ic;ici(&ic,2);I pr=0;for(u i=0;i<nc;i++)sz[i]=pr=icd(&ic,&d,pr,1);}
 p=b+off+8;FILE*o=fopen(v[2],"wb");
 for(u k=0;k<nc&&done<N;k++){S*s=calloc(1,sizeof*s);s->cv=mk(64);s->sa[0]=mk(256);s->sa[1]=mk(256);ici(&s->in,4);ici(&s->ps,1);ici(&s->X,2);ici(&s->Y,22);ici(&s->Z,20);for(int i=0;i<16;i++)s->mx[i].h=s->my[i].h=1;for(int i=0;i<4;i++)for(int j=1;j<17;j++){}
  s->g0=mk(6);s->gm=mk(516);ici(&s->G,9);if(xb>0)s->bu=mk(1u<<xb);
  /* the 16 bit ones have 17 classes */ for(int i=0;i<4;i++)s->in.b[i]=mk(17);s->ps.b[0]=mk(17);
  I x=*(I*)p,y=*(I*)(p+4),z=*(I*)(p+8),ps=*(uint16_t*)(p+18);B b14=p[14],cl=p[15],ud=p[17];s->t[0]=*(int64_t*)(p+20);D d;dinit(&d,p+len);
  for(u i=0;done<N&&i<cs;i++,done++){if(i){u c=sym(&d,s->cv);if(c&32)b14=sym(&d,lazy(&s->bb[b14],256));int r=b14&7,n=b14>>3&7,m=MAP[n][r],l=abs(n-r),one=n==1;
    if(c&16)s->li[m]=ic16(&s->in,&d,s->li[m],m<3?m:3);if(c&8)cl=sym(&d,lazy(&s->cl[cl],256));if(c&4)sym(&d,s->sa[b14>>6&1]);if(c&2)ud=sym(&d,lazy(&s->ud[ud],256));if(c&1)ps=ic16(&s->ps,&d,ps,0);
    I e=icd(&s->X,&d,s->mx[m].v[2],one);x+=e;add(&s->mx[m],e);u k=s->X.k;e=icd(&s->Y,&d,s->my[m].v[2],one+(k<20?k&~1u:20));y+=e;add(&s->my[m],e);k=(s->X.k+s->Y.k)/2;z=icd(&s->Z,&d,s->lz[l],one+(k<18?k&~1u:18));s->lz[l]=z;gps(s,&d);
    if(xb>0){for(int j=0;j<xb;j++)sym(&d,lazy(&s->by[j],256));}}
   I a[3]={x,y,z};fwrite(a,4,3,o);B e[4]={cl,b14&7,b14>>3&7,0};fwrite(e,1,4,o);}
  p+=sz[k];}
 printf("%u points in %u chunks of %u, %d bytes each\n",done,nc,cs,len);return 0;}
