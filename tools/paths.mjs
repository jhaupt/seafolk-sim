// Finds the paths between the ports for site/course.js: node tools/paths.mjs
// It looks for the way with the most room in the map, 2.8 m deep or more at low water and better 3.5, sets gates along it, and prints the tables. V says where it has to go. The short ways into the harbors in course.js were set by hand.
import fs from'fs';import zlib from'zlib';import{makeBay,makeTown}from'../site/bay.js';
const S=new URL('../site/',import.meta.url),rd=f=>{const b=zlib.gunzipSync(fs.readFileSync(new URL(f,S)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const bay=makeBay(rd('map.bin')),t=makeTown(rd('town.bin'));bay.addLines(t.lines);bay.addBoats(t.harbor.boats);
const C=20,DEEP=3.5,PASS=2.8,ll=(x,z)=>[+(bay.lon0-x/bay.kx).toFixed(5),+(bay.lat0+z/bay.kz).toFixed(5)];
const [x1,z0]=bay.xz(-73.115,40.915),[x0,z1]=bay.xz(-71.90,41.295),nx=Math.ceil((x1-x0)/C),nz=Math.ceil((z1-z0)/C),X=i=>x0+(i+.5)*C,Z=j=>z0+(j+.5)*C;
// how far it is from every place to the nearest shoal, dock, mark or boat, by a chamfer sweep
const far=new Float32Array(nx*nz).fill(1e6);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const d=-bay.floor(X(i),Z(j));if(d<DEEP)far[j*nx+i]=d<PASS?0:C}
const put=(x,z)=>{const i=Math.floor((x-x0)/C),j=Math.floor((z-z0)/C);if(i>=0&&j>=0&&i<nx&&j<nz)far[j*nx+i]=0};
for(const b of[...bay.boats,...bay.buoys,...bay.lights,...(bay.rocks||[]).map(r=>({x:r[0]??r.x,z:r[1]??r.z}))])put(b.x,b.z);
for(const l of t.lines){const n=Math.max(1,Math.ceil(Math.hypot(l[3]-l[1],l[4]-l[2])/10));for(let k=0;k<=n;k++)put(l[1]+(l[3]-l[1])*k/n,l[2]+(l[4]-l[2])*k/n)}
{const a=C,b=C*1.414,f=far;for(let j=1;j<nz;j++)for(let i=1;i<nx-1;i++){const k=j*nx+i;f[k]=Math.min(f[k],f[k-1]+a,f[k-nx]+a,f[k-nx-1]+b,f[k-nx+1]+b)}for(let j=nz-2;j>=0;j--)for(let i=nx-2;i>0;i--){const k=j*nx+i;f[k]=Math.min(f[k],f[k+1]+a,f[k+nx]+a,f[k+nx+1]+b,f[k+nx-1]+b)}}
const room=(x,z)=>{const i=Math.floor((x-x0)/C),j=Math.floor((z-z0)/C);return i<0||j<0||i>=nx||j>=nz?0:far[j*nx+i]};
function way(p,q){ // Dijkstra with a heap; a meter costs more the closer the shoal
 const at=([x,z])=>{let b=null,d=1e9;const I=Math.floor((x-x0)/C),J=Math.floor((z-z0)/C);for(let j=J-12;j<=J+12;j++)for(let i=Math.max(0,I-12);i<=I+12;i++){const e=Math.hypot(i-I,j-J);if(far[j*nx+i]>=C&&e<d){d=e;b=j*nx+i}}return b},a=at(p),z=at(q),D=new Float64Array(nx*nz).fill(1e9),F=new Int32Array(nx*nz).fill(-1),H=[[0,a]];D[a]=0;
 const up=v=>{let i=H.push(v)-1;while(i){const u=(i-1)>>1;if(H[u][0]<=v[0])break;H[i]=H[u];i=u}H[i]=v},down=()=>{const o=H[0],v=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=v[0])break;H[i]=H[c];i=c}H[i]=v}return o};
 while(H.length){const[d,k]=down();if(k===z)break;if(d>D[k])continue;for(const[m,l]of[[1,C],[-1,C],[nx,C],[-nx,C],[nx+1,28.3],[nx-1,28.3],[1-nx,28.3],[-nx-1,28.3]]){const n=k+m,r=far[n];if(!(r>=C))continue;const e=d+l*(1+8*Math.max(0,1-r/450)**2);if(e<D[n]){D[n]=e;F[n]=k;up([e,n])}}}
 if(F[z]<0)throw'no way from '+ll(...p)+' to '+ll(...q);const o=[];for(let k=z;k>=0;k=F[k])o.push([X(k%nx),Z(Math.floor(k/nx))]);return o.reverse()}
const least=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/10);let m=1e9;for(let k=0;k<=n;k++)m=Math.min(m,room(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n));return m};
// gates as far apart as the water allows, 250 to 1900 m, and as wide, 40 to 120 m
function gates(L,first=true){const s=[0];for(let i=1;i<L.length;i++)s.push(s[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const o=first?[L[0]]:[];let i=0,p=L[0];
 while(i<L.length-1){const want=Math.min(1900,Math.max(250,room(...p)*2.2));let j=i+1;for(let k=i+1;k<L.length&&s[k]-s[i]<=want;k++)if(least(p,L[k])>=Math.min(60,.5*Math.min(room(...p),room(...L[k])))) j=k;if(s[L.length-1]-s[j]<want*.4&&least(p,L[L.length-1])>25)j=L.length-1;i=j;p=L[i];o.push(p)}
 return o.map(p=>[...ll(...p),Math.round(Math.min(120,Math.max(40,room(...p)*.7))/5)*5])}
const P=(a,b)=>bay.xz(a,b);export{bay,way,gates,room,least,ll,P};
console.error('map ready',nx,nz);
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop())){
 // the way along the Sound, around through Plum Gut, past Greenport and up the bays, from the last gate of Port Jefferson to the deep part of the bay off South Jamesport
 const START=n=>{const q=bay.starts.find(q=>q[0].startsWith(n));return[q[1],q[2]]},V=[P(-73.0915,40.9815),P(-73.045,40.995),START('Off Mattituck'),START('Plum Gut'),P(-72.3515,41.0965),[5400,-900]],o=[];
 for(let i=1;i<V.length;i++)o.push(...gates(way(V[i-1],V[i]),false));// no gate right where she can be put down, and none that is not needed for a clear straight leg under 2 km
 const put_=[V[2],V[3]];for(let i=o.length-2;i>0;i--){const[a,b,c]=[i-1,i,i+1].map(k=>P(o[k][0],o[k][1])),l=Math.hypot(a[0]-c[0],a[1]-c[1]),m=least(a,c);if((l<2000&&m>140)||(put_.some(p=>Math.hypot(p[0]-b[0],p[1]-b[1])<600)&&m>140))o.splice(i,1)}
 console.log(o.length+' gates');console.log(o.map(q=>'['+q+']').join(','))}
