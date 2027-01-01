// A grid of heights and kinds of ground that takes little memory: squares of 128 by 128 points, kept compressed, and only those near where somebody looks are open. No graphics in here.
// pack() squeezes the squares with the browser's own compressor, a few at a time, and then lets the big arrays go. Until then, and where there is no such compressor, it reads the arrays.
// Opening has to be done at once, in the middle of a frame, and the browser's own does not do that: so there is a small one here (inflate), about 1 ms for a square on a desktop.
const B=7,N=1<<B,M=N-1,OPEN=320; // squares open at most, 48 KB each
const open=new Map(); // oldest first
export const count=()=>({open:open.size,opened});let opened=0;
export function grid(nx,nz,y,kind){const w=Math.ceil(nx/N),h=Math.ceil(nz/N);let T=null,last=-1,sq=null;
 const g={nx,nz,packed:0};
 const at=k=>{if(k===last)return sq;let t=T[k];if(!t.y){const b=inflate(t.z,N*N*3);opened++;t.y=new Int16Array(b.buffer,0,N*N);t.k=b.subarray(N*N*2);for(let j=0,i=0;j<N;j++){let v=0;for(const e=i+N;i<e;i++)t.y[i]=v+=t.y[i]}}else open.delete(t);open.set(t,1);if(open.size>OPEN)for(const o of open.keys()){if(o===t)break;open.delete(o);o.y=o.k=null;if(open.size<=OPEN)break}last=k;return sq=t};
 // a square that was closed meanwhile is opened again: last only saves the look-up while it is open
 g.y=(i,j)=>{if(!T)return y[j*nx+i];const k=(j>>B)*w+(i>>B),t=k===last&&sq.y?sq:(last=-1,at(k));return t.y[(j&M)<<B|i&M]};
 g.kind=(i,j)=>{if(!T)return kind[j*nx+i];const k=(j>>B)*w+(i>>B),t=k===last&&sq.y?sq:(last=-1,at(k));return t.k[(j&M)<<B|i&M]};
 g.raw=()=>T?null:{y,kind};
 g.pack=async squeeze=>{const L=[];for(let c=0;c<h;c++)for(let a=0;a<w;a++){const Y=new Int16Array(N*N*1.5),K=new Uint8Array(Y.buffer,N*N*2);for(let j=0;j<N;j++){const r=(c<<B)+j;if(r>=nz)break;let v=0;for(let i=0;i<N;i++){const q=(a<<B)+i;if(q>=nx)break;const s=y[r*nx+q];Y[j<<B|i]=s-v;v=s;K[j<<B|i]=kind[r*nx+q]}}L.push({z:await squeeze(new Uint8Array(Y.buffer)),y:null,k:null});g.packed+=L[L.length-1].z.length}T=L;y=kind=null};
 return g}
// as the browser does it. Nothing where it cannot
export const squeezer=()=>{if(typeof CompressionStream==='undefined')return null;try{new CompressionStream('deflate-raw')}catch{return null}return async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())};
// RFC 1951
const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],ORD=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
// every code of up to `max` bits, as it comes from the stream, lowest bit first: symbol * 16 + length
function table(len){let max=1;for(const l of len)if(l>max)max=l;const n=new Uint16Array(17),next=new Uint16Array(17),t=new Uint16Array(1<<max);for(const l of len)n[l]++;n[0]=0;for(let b=1,c=0;b<=max;b++)next[b]=c=(c+n[b-1])<<1;
 for(let s=0;s<len.length;s++){const l=len[s];if(!l)continue;let c=next[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|c&1;c>>=1}for(let i=r;i<t.length;i+=1<<l)t[i]=s<<4|l}return{t,m:(1<<max)-1}}
let FL=null,FD=null;
export function inflate(z,size){const o=new Uint8Array(size);let p=0,q=0,b=0,n=0,end=0;
 const bits=k=>{while(n<k){b|=(z[p++]||0)<<n;n+=8}const v=b&(1<<k)-1;b>>>=k;n-=k;return v},sym=h=>{while(n<15){b|=(z[p++]||0)<<n;n+=8}const e=h.t[b&h.m],l=e&15;b>>>=l;n-=l;return e>>4};
 while(!end){end=bits(1);const kind=bits(2);let L,D;
  if(kind===0){p-=n>>3;b=n=0;const l=z[p]|z[p+1]<<8;p+=4;o.set(z.subarray(p,p+l),q);p+=l;q+=l;continue}
  if(kind===1){if(!FL){const l=new Uint8Array(288).fill(8);l.fill(9,144,256);l.fill(7,256,280);FL=table(l);FD=table(new Uint8Array(30).fill(5))}L=FL;D=FD}
  else if(kind===2){const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,c=new Uint8Array(19);for(let i=0;i<nc;i++)c[ORD[i]]=bits(3);const C=table(c),a=new Uint8Array(nl+nd);for(let i=0;i<nl+nd;){const s=sym(C);if(s<16)a[i++]=s;else{const v=s===16?a[i-1]:0,r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);a.fill(v,i,i+r);i+=r}}L=table(a.subarray(0,nl));D=table(a.subarray(nl))}
  else throw Error('bad square');
  for(;;){const s=sym(L);if(s<256){o[q++]=s;continue}if(s===256)break;const l=LB[s-257]+bits(LX[s-257]),d=sym(D),g=DB[d]+bits(DX[d]);for(let i=0;i<l;i++,q++)o[q]=o[q-g]}}
 if(q!==size)throw Error('a square of the map is broken');return o}
