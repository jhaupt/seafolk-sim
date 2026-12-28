// A light copy of her for casting shadows, made while the page starts. Runs in a worker.
// The model has some 650,000 triangles, far too many to draw a second time for every frame. Here each corner moves to the nearest
// point of a 5 cm grid, and whatever collapses is left out. Thin parts get a finer grid so that they stay whole. Fittings under 10 cm
// and wires under 12 mm are left out: the sun is half a degree wide, so their shadows would be too faint to see.
const T={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,u4:Uint32Array,f4:Float32Array},GRID=[.05,.016,.006];
export function thin(meshes,buf,s,lo){
 const arr=([o,n,t])=>new T[t](buf,o,n),P=[],I=[];let from=0;
 for(const m of meshes){if(m.t===5)continue;const p=arr(m.p),ix=arr(m.i),n=p.length/4,k=s/1000,map=new Map(),id=new Int32Array(n),up=[];
  // corners in the same place are one corner
  for(let i=0;i<n;i++){const h=p[i*4]+65536*(p[i*4+1]+65536*p[i*4+2]);let j=map.get(h);if(j===undefined){j=up.length;up.push(j);map.set(h,j)}id[i]=j}
  const find=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a};
  for(let i=0;i<ix.length;i+=3){const a=find(id[ix[i]]),b=find(id[ix[i+1]]),c=find(id[ix[i+2]]);up[b]=a;up[find(c)]=a}
  const X=(i,e)=>p[i*4+e]*k+lo[e]/1000,parts=new Map();
  for(let i=0;i<ix.length;i+=3){const r=find(id[ix[i]]);let q=parts.get(r);if(!q)parts.set(r,q={t:[],b:[9e9,9e9,9e9,-9e9,-9e9,-9e9]});q.t.push(i);for(let j=0;j<3;j++)for(let e=0;e<3;e++){const x=X(ix[i+j],e);if(x<q.b[e])q.b[e]=x;if(x>q.b[e+3])q.b[e+3]=x}}
  const A=[0,0,0],B=[0,0,0],C=[0,0,0],area=()=>{const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],u=C[0]-A[0],v=C[1]-A[1],w=C[2]-A[2];return Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2};
  for(const q of parts.values()){const d=Math.hypot(q.b[3]-q.b[0],q.b[4]-q.b[1],q.b[5]-q.b[2]);if(d<.1)continue;let a0=0;for(const i of q.t){for(let e=0;e<3;e++){A[e]=X(ix[i],e);B[e]=X(ix[i+1],e);C[e]=X(ix[i+2],e)}a0+=area()}
   if(a0/d/Math.PI<.012)continue;
   for(let g=0;g<GRID.length;g++){const G=GRID[g],at=new Map(),V=[],F=[],seen=new Set();let a1=0;
    for(const i of q.t){const v=[0,0,0];for(let j=0;j<3;j++){const a=Math.round(X(ix[i+j],0)/G),b=Math.round(X(ix[i+j],1)/G),c=Math.round(X(ix[i+j],2)/G),h=(a+20000)+40000*((b+20000)+40000*(c+20000));let t=at.get(h);if(t===undefined){t=V.length/3;at.set(h,t);V.push(a*G,b*G,c*G)}v[j]=t}
     if(v[0]===v[1]||v[1]===v[2]||v[0]===v[2])continue;const o=[...v].sort((a,b)=>a-b),key=o[0]+1e5*(o[1]+1e5*o[2]);if(seen.has(key))continue;seen.add(key);for(let e=0;e<3;e++){A[e]=V[v[0]*3+e];B[e]=V[v[1]*3+e];C[e]=V[v[2]*3+e]}a1+=area();F.push(...v)}
    if(a1<a0*.7&&g<GRID.length-1)continue;for(const v of V)P.push(v);for(const f of F)I.push(f+from);from+=V.length/3;break}}}
 return{p:new Float32Array(P),i:new Uint32Array(I)}}
if(typeof self!=='undefined'&&typeof window==='undefined')self.onmessage=e=>{const{sets,buf,s,lo}=e.data,out={};for(const k in sets)out[k]=thin(sets[k],buf,s,lo);self.postMessage(out,Object.values(out).flatMap(q=>[q.p.buffer,q.i.buffer]))};
