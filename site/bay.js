// The map: heights, buoys, lights, rocks and names, unpacked from map.bin (made by charts/build_map.py). No graphics in here.
// World axes as in sim.js: x west, z north, meters from the middle of Great Peconic Bay. Heights are meters above the chart's zero, mean lower low water.
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export async function unpack(blob){return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
export function makeBay(buf){
 const hl=new DataView(buf).getUint32(4,true),b=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))),{nx,nz,cell,x0,z0}=b,n=nx*nz,hi=new Uint8Array(buf,8+hl,n),lo=new Uint8Array(buf,8+hl+n,n),kind=new Uint8Array(buf,8+hl+2*n,n),y=new Int16Array(n);
 for(let j=0,k=0;j<nz;j++){let v=0;for(let i=0;i<nx;i++,k++){v+=(hi[k]<<24>>16)|lo[k];y[k]=v}}
 b.y=y;b.kind=kind; // kind of ground: 0 water 1 woods (heights are the tree tops) 2 grass 3 crops 4 built up 5 sand 6 marsh 7 scrub 8 scattered trees
 // height of the ground, between grid points
 b.height=(x,z)=>{const u=cl((x0-x)/cell,0,nx-1.001),v=cl((z0-z)/cell,0,nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*nx+i;return((y[k]*(1-f)+y[k+1]*f)*(1-g)+(y[k+nx]*(1-f)+y[k+nx+1]*f)*g)/10};
 b.inside=(x,z)=>{const u=(x0-x)/cell,v=(z0-z)/cell;return u>0&&v>0&&u<nx-1&&v<nz-1};
 // rocks and wrecks stand on the grid as steep mounds
 const R=new Map(),Q=40,key=(a,c)=>a*4096+c;b.rocks.forEach(r=>{const a=Math.floor(r[0]/Q),c=Math.floor(r[1]/Q);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=key(a+i,c+j);R.has(k)?R.get(k).push(r):R.set(k,[r])}});
 b.floor=(x,z)=>{let h=b.height(x,z);const l=R.get(key(Math.floor(x/Q),Math.floor(z/Q)));if(l)for(const r of l){const d=Math.hypot(x-r[0],z-r[1]);if(d<12)h=Math.max(h,r[2]-Math.max(0,d-1)*.9)}const w=W.get(key(Math.floor(x/Q),Math.floor(z/Q)));if(w)for(const s of w){const dx=s[3]-s[1],dz=s[4]-s[2],t=cl(((x-s[1])*dx+(z-s[2])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-s[1]-dx*t,z-s[2]-dz*t)-s[5]/2;if(d<3)h=Math.max(h,s[6]-Math.max(0,d)*1.8)}return h};
 // docks and breakwaters stand in the way too
 const W=new Map();b.addLines=L=>{for(const s of L){if(s[0]===3)continue;const l=Math.hypot(s[3]-s[1],s[4]-s[2]),n=Math.ceil(l/10)+1,seen=new Set();for(let i=0;i<=n;i++){const x=s[1]+(s[3]-s[1])*i/n,z=s[2]+(s[4]-s[2])*i/n;for(const a of[-6,6])for(const c of[-6,6])seen.add(key(Math.floor((x+a)/Q),Math.floor((z+c)/Q)))}for(const k of seen)W.has(k)?W.get(k).push(s):W.set(k,[s])}};
 b.lonlat=(x,z)=>[b.lon0-x/b.kx,b.lat0+z/b.kz];b.xz=(lon,lat)=>[-(lon-b.lon0)*b.kx,(lat-b.lat0)*b.kz];
 b.clear=(x,z,need)=>{if(!b.inside(x,z)||-b.floor(x,z)<need)return false;for(let a=0;a<8;a++)for(const r of[15,35])if(-b.floor(x+r*Math.sin(a*.785),z+r*Math.cos(a*.785))<need)return false;return true};
 // the closest place with room to float
 b.deep=(x,z,need=3.5)=>{if(b.clear(x,z,need))return[x,z];for(let r=30;r<12000;r+=r<600?30:120)for(let a=0;a<32;a++){const p=x+r*Math.sin(a/32*6.2832),q=z+r*Math.cos(a/32*6.2832);if(b.clear(p,q,need))return[p,q]}return[0,0]};
 // meters to the first water shallower than need, looking along a course
 b.ahead=(x,z,vx,vz,far,need)=>{const v=Math.hypot(vx,vz);if(v<.3)return 0;for(let d=15;d<far;d+=10)if(-b.floor(x+vx/v*d,z+vz/v*d)<need)return d;return 0};
 // the first one is where everybody begins: the nearest water to the slips by Legends in New Suffolk that keeps .3 m under the keel for 18 m around, at charted low water
 b.starts=[['New Suffolk',...b.xz(-72.46911,40.99129)],...[['Great Peconic Bay',-72.5,40.935],['Flanders Bay entrance',-72.55,40.926],['Off Robins Island',-72.4475,40.955],['Little Peconic Bay',-72.405,40.985],['Noyack Bay',-72.335,41.018],['Sag Harbor',-72.297,41.014],['Greenport',-72.352,41.098],['Orient Harbor',-72.31,41.125],['Gardiners Bay',-72.19,41.09],['Plum Gut',-72.217,41.158]].map(([n,a,c])=>[n,...b.deep(...b.xz(a,c),4)])];
 return b}
// buildings, trees, docks and bridges, unpacked from town.bin (made by charts/build_town.py)
export function makeTown(buf){const hl=new DataView(buf).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl)));let o=8+hl;const col=(n,w)=>{const a=new Uint8Array(buf,o,n);o+=n;if(w<2)return a;const b=new Uint8Array(buf,o,n),r=new Uint16Array(n);o+=n;for(let i=0;i<n;i++)r[i]=a[i]|b[i]<<8;return r};
 const B={x:col(h.nb,2),z:col(h.nb,2),w:col(h.nb,2),d:col(h.nb,2),a:col(h.nb,1),y:col(h.nb,2),h:col(h.nb,1),k:col(h.nb,1)},t={x:col(h.nt,2),z:col(h.nt,2),y:col(h.nt,2),h:col(h.nt,1)};
 return{size:h.size,houses:B,trees:t,houseSquares:h.b,treeSquares:h.t,lines:h.lines}}
// is a light showing at time t? codes as on NOAA's electronic charts
export function lit(l,t){const T=l.t||(l.r===4?1:4);t=(t+(l.x*.37+l.z*.61)%60+120)%T;switch(l.r){case 1:return true;case 4:return t%1<.35;case 7:return t<T/2;case 8:return t>T*.25;case 12:return t<.4||(t>.9&&t<2.1);default:{const f=Math.min(.5,T*.3);if(l.g==='(2+1)')return t<.3||(t>.8&&t<1.1)||(t>2&&t<2.3);const m=/\((\d+)\)/.exec(l.g),n=m?+m[1]:1;for(let i=0;i<n;i++)if(t>=i*1.4&&t<i*1.4+f)return true;return false}}}
