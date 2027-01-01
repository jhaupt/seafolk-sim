// The map: heights, buoys, lights, rocks and names, unpacked from map.bin (made by charts/build_map.py). No graphics in here.
// World axes as in sim.js: x west, z north, meters from the middle of Great Peconic Bay. Heights are meters above the chart's zero, mean lower low water.
import{grid,squeezer}from'./tiles.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export async function unpack(blob){return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
export function makeBay(buf){
 const hl=new DataView(buf).getUint32(4,true),b=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))),{nx,nz,cell,x0,z0}=b,n=nx*nz;let at=8+hl;
 const plane=(nx,nz)=>{const n=nx*nz,hi=new Uint8Array(buf,at,n),lo=new Uint8Array(buf,at+n,n),kind=new Uint8Array(buf,at+2*n,n).slice(),y=new Int16Array(n);at+=3*n;for(let j=0,k=0;j<nz;j++){let v=0;for(let i=0;i<nx;i++,k++){v+=(hi[k]<<24>>16)|lo[k];y[k]=v}}return grid(nx,nz,y,kind)},base=plane(nx,nz);
 // finer grids over some whole tiles, for harbors
 b.fine=(b.fine||[]).map(f=>({...f,x0:x0+(cell-f.cell)/2-f.i*cell,z0:z0+(cell-f.cell)/2-f.j*cell,g:plane(f.nx,f.nz)}));buf=null; // the file as it came, over 90 MB, is not needed again: that is why kind is a copy
 b.base=base;
 // once everything that reads the whole map has done so, it is kept compressed, and only the parts near her are open
 b.pack=async(squeeze=squeezer())=>{if(!squeeze)return false;for(const g of[base,...b.fine.map(f=>f.g)])await g.pack(squeeze);return true};
 // kind of ground: 0 water 1 woods (heights are the tree tops) 2 grass 3 crops 4 built up 5 sand 6 marsh 7 scrub 8 scattered trees 9 paved
 // height of the ground, between grid points
 const fine=(f,x,z)=>{const u=(f.x0-x)/f.cell,v=(f.z0-z)/f.cell;if(!(u>=0&&v>=0&&u<f.nx-1&&v<f.nz-1))return null;const i=u|0,j=v|0,p=u-i,q=v-j,y=f.g.y;return((y(i,j)*(1-p)+y(i+1,j)*p)*(1-q)+(y(i,j+1)*(1-p)+y(i+1,j+1)*p)*q)/10};
 // the kind of ground at a place
 b.kindAt=(x,z)=>{for(const f of b.fine){const i=Math.round((f.x0-x)/f.cell),j=Math.round((f.z0-z)/f.cell);if(i>=0&&j>=0&&i<f.nx&&j<f.nz)return f.g.kind(i,j)}return base.kind(cl(Math.round((x0-x)/cell),0,nx-1),cl(Math.round((z0-z)/cell),0,nz-1))};
 b.height=(x,z)=>{for(const f of b.fine){const h=fine(f,x,z);if(h!==null)return h}const u=cl((x0-x)/cell,0,nx-1.001),v=cl((z0-z)/cell,0,nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,y=base.y;return((y(i,j)*(1-f)+y(i+1,j)*f)*(1-g)+(y(i,j+1)*(1-f)+y(i+1,j+1)*f)*g)/10};
 // mean high water above the chart's zero: Long Island Sound north of the line down the North Fork, one value for the Peconics, and the south shore south of the middle of the South Fork
 const along=(L,x)=>{let i=0;if(x>=L[0][0])return L[0][1];while(i<L.length-2&&x<L[i+1][0])i++;const[a,p]=L[i],[c,q]=L[i+1];return x<=c?q:p+(q-p)*(x-a)/(c-a)};
 b.high=(x,z)=>z>along(b.neck,x)?along(b.tide,x):b.spine&&z<along(b.spine,x)?along(b.south,x):b.bay;
 b.inside=(x,z)=>{const u=(x0-x)/cell,v=(z0-z)/cell;return u>0&&v>0&&u<nx-1&&v<nz-1};
 // rocks and wrecks stand on the grid as steep mounds
 const R=new Map(),Q=40,key=(a,c)=>(a+8192)*16384+c+8192;b.rocks.forEach(r=>{const a=Math.floor(r[0]/Q),c=Math.floor(r[1]/Q);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=key(a+i,c+j);R.has(k)?R.get(k).push(r):R.set(k,[r])}});
 b.floor=(x,z)=>{let h=b.height(x,z);const l=R.get(key(Math.floor(x/Q),Math.floor(z/Q)));if(l)for(const r of l){const d=Math.hypot(x-r[0],z-r[1]);if(d<12)h=Math.max(h,r[2]-Math.max(0,d-1)*.9)}const w=W.get(key(Math.floor(x/Q),Math.floor(z/Q)));if(w)for(const s of w){const dx=s[3]-s[1],dz=s[4]-s[2],t=cl(((x-s[1])*dx+(z-s[2])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-s[1]-dx*t,z-s[2]-dz*t)-s[5]/2;if(d<3)h=Math.max(h,s[6]-Math.max(0,d)*1.8)}return h};
 // breakwaters are part of the bottom. Docks, wharves, piles and other boats are things to come alongside: boxes and round piles, looked up by place
 // kinds: 0 fixed dock 1 breakwater 2 wall or wharf 3 bridge 4 floating dock 5 pile 6 boat or barge
 const W=new Map(),U=new Map(),cells=(x,z,X,Z,r,f)=>{const l=Math.hypot(X-x,Z-z),n=Math.ceil(l/10)+1,seen=new Set();for(let i=0;i<=n;i++){const a=x+(X-x)*i/n,c=z+(Z-z)*i/n;for(const p of[-r,r])for(const q of[-r,r])seen.add(key(Math.floor((a+p)/Q),Math.floor((c+q)/Q)))}for(const k of seen)f(k)},into=(M,k,v)=>M.has(k)?M.get(k).push(v):M.set(k,[v]);
 // a pile thicker than .5 m stands for a dolphin, a cluster of piles. Beside those of the ferry dock, every big pier gets one off its deep end: invented
 const free=(L,x,z,me)=>{for(const s of L){if(s===me||s[0]===1)continue;const dx=s[3]-s[1],dz=s[4]-s[2],t=cl(((x-s[1])*dx+(z-s[2])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x-s[1]-dx*t,z-s[2]-dz*t)<s[5]/2+5)return false}return true};
 b.addLines=L=>{// the map has some piers twice, once more as a bridge right beside them
  for(let i=L.length-1;i>=0;i--){const s=L[i];if(s[0]!==3||s[5]>4)continue;const x=(s[1]+s[3])/2,z=(s[2]+s[4])/2,l=Math.hypot(s[3]-s[1],s[4]-s[2])||1;if(L.some(o=>{if(o[0]!==0)return false;const X=o[3]-o[1],Z=o[4]-o[2],m=Math.hypot(X,Z)||1,t=((x-o[1])*X+(z-o[2])*Z)/m/m;return t>0&&t<1&&m>l*.7&&Math.abs((s[3]-s[1])*X+(s[4]-s[2])*Z)/l/m>.99&&Math.hypot(x-o[1]-X*t,z-o[2]-Z*t)<6}))L.splice(i,1)}
  for(const s of L.filter(s=>s[0]===0&&s[5]>=5&&Math.hypot(s[3]-s[1],s[4]-s[2])>=45)){const l=Math.hypot(s[3]-s[1],s[4]-s[2]);for(const g of[-1,1]){const[x,z]=g>0?[s[3],s[4]]:[s[1],s[2]],ux=(s[3]-s[1])/l*g,uz=(s[4]-s[2])/l*g,X=x+ux*2.6,Z=z+uz*2.6;if(b.floor(X,Z)<-2.5&&b.floor(X+ux*15,Z+uz*15)<-2.5&&free(L,X,Z,s))L.push([5,X,Z,X,Z,.6,s[6]+1.5,s[6]+1.5])}}
  b.walls=L.filter(s=>s[0]===1&&s[6]>1);
  for(const s of L){const[k,x,z,X,Z,w,top]=s;if(k===3)continue;if(k===1){cells(x,z,X,Z,6,c=>into(W,c,s));continue}if(k===5){const o={x,z,r:w>.5?.85:w/2,top};cells(x,z,x,z,1,c=>into(U,c,o));continue}
  const l=Math.hypot(X-x,Z-z)||.01,o={x:(x+X)/2,z:(z+Z)/2,ux:(X-x)/l,uz:(Z-z)/l,l:l/2,w:w/2,top,top2:s[7]??top,float:k===4,tie:k!==6,k};cells(x,z,X,Z,w/2+1,c=>into(U,c,o))}};
 // boats and barges, as harbor.py lists them: [x, z, length, beam, direction, kind]; kinds: 0 1 on a mooring, 2 3 in a slip, 4 barge, 5 ferry, 6 dragger, 8 the Coast Guard's cutter, 9 Plum Island's ferry, 12 Fishers Island's. The boats closest to WORK become lobster boats, kind 7: which ones is invented
 b.boats=[];b.addBoats=L=>{for(const[x,z,len,beam,a,k,up,wrap]of L){if(k===5)continue; // the ferry comes and goes, see traffic.js
 const o={x,z,len,beam,k:k===2&&!up&&len>8&&len<18&&(x*3|0)%3===0?3:k,ux:Math.cos(a),uz:Math.sin(a),l:len/2,w:beam/2,top:2,float:!up,tie:false};if(up){o.up=up;o.wrap=wrap;o.top=up+1.2}o.rank=(Math.sin((b.boats.length+1)*12.9898)*43758.5453%1+1)%1;b.boats.push(o);cells(x-len/2,z,x+len/2,z,len/2,c=>into(U,c,o))}
  for(const[x,z]of WORK){let m=null,d=60;for(const o of b.boats){const e=Math.hypot(o.x-x,o.z-z);if((o.k===2||o.k===3)&&!o.up&&o.len>8.5&&e<d){d=e;m=o}}if(m){m.k=7;m.len=Math.min(m.len,11);m.l=m.len/2;m.beam=m.len*.35;m.w=m.beam/2}}b.crowd(b.time||1);return b.boats};
 const WORK=[[-11727,18359],[-11730,18393],[-11808,18424],[-11844,18355],[45462,3120],[45520,3060],[46630,970]];
 // how full the harbors are (Justine, 28 December 2026): full in summer, half in spring and fall, and in winter nothing on a mooring or in a slip but the work boats. n is the season, spring 0 to winter 3.
 // No boat turns up where she lies or right beside her: it stays away until the season changes again
 // Those ashore (up: how high) are there in winter, some of them in spring and fall, few in summer; wrap: under white wrap, drawn by waterside.js, only in winter
 b.crowd=(n,x=1e9,z=0)=>{b.time=n;for(const o of b.boats)o.gone=o.up?o.k<4&&(o.wrap?n!==3:n===1?o.rank>.5:n!==3&&o.rank>.75):o.k<4&&(n===3||o.rank>.82||n===0&&o.rank>.41||n===2&&o.rank<.41||Math.hypot(o.x-x,o.z-z)<o.l+13)};
 // is there stone here: a breakwater, or a charted rock or wreck
 b.stone=(x,z)=>{const k=key(Math.floor(x/Q),Math.floor(z/Q));for(const r of R.get(k)||[])if(Math.hypot(x-r[0],z-r[1])<6)return true;for(const s of W.get(k)||[]){const dx=s[3]-s[1],dz=s[4]-s[2],t=cl(((x-s[1])*dx+(z-s[2])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x-s[1]-dx*t,z-s[2]-dz*t)<s[5]/2+3)return true}return false};
 // how far the wind has blown over open water before it gets here
 // A breakwater stops the sea as land does
 b.walls=[];b.fetch=(x,z,from)=>{const a=from*Math.PI/180,ux=-Math.sin(a),uz=Math.cos(a);let d=60,m=4e4;for(const w of b.walls){const X=w[3]-w[1],Z=w[4]-w[2],p=w[1]-x,q=w[2]-z,c=ux*Z-uz*X;if(!c)continue;const t=(p*Z-q*X)/c,s=(p*uz-q*ux)/c;if(t>0&&t<m&&s>=0&&s<=1)m=t}while(d<m){const X=x+ux*d,Z=z+uz*d;if(!b.inside(X,Z)||b.height(X,Z)>.6)break;d+=d<2000?60:200}return Math.max(400,Math.min(m,d))};
 // ocean swell where she is, crest to trough in meters: how much of the horizon from east to southeast is open, and how far she lies inside Block Island Sound, whose edge is taken as 72.02 W. Land close by takes the swell away; land far off across the sound, like Montauk seen from Gardiners Island, only a part, as it bends around the Point. An estimate, by judgment: Block Island Sound gets it, Gardiners Bay a little, the rest none
 const SX=-(-72.02+72.5)*b.kx;
 b.swell=(x,z,tide=0)=>{let k=0;for(const from of[80,95,110,125,140]){const a=from*Math.PI/180,ux=-Math.sin(a),uz=Math.cos(a);let d=60;while(d<4e4&&b.inside(x+ux*d,z+uz*d)&&b.height(x+ux*d,z+uz*d)<=.6)d+=d<9000?50:150;if(d>=4e4)continue;const w=Math.max(0,Math.min(d,(x-SX)/-ux)),out=b.inside(x+ux*d,z+uz*d)?Math.min(1,(d-w)/8000)*Math.max(0,Math.min(1,(d-w-2800)/1700)):1;k+=out*Math.exp(-w/12000)/5}
  // and straight from the ocean on the south shore: what of the horizon from southeast to southwest is open water for 5 km, or to the edge of the map
  let o=0;if(b.spine&&z<along(b.spine,x))for(const from of[140,160,180,200,220]){const a=from*Math.PI/180,ux=-Math.sin(a),uz=Math.cos(a);let d=60;while(d<5e3&&b.inside(x+ux*d,z+uz*d)&&b.height(x+ux*d,z+uz*d)<=.6)d+=d<1500?30:100;if(d>=5e3||!b.inside(x+ux*d,z+uz*d))o+=.2}k=Math.max(k,o);
  return .6*Math.min(1,k*1.6)*Math.max(0,Math.min(1,(tide-b.floor(x,z)-1)/5))};
 b.solids=(x,z,r)=>{const o=new Set(),a=Math.floor((x-r)/Q),A=Math.floor((x+r)/Q),c=Math.floor((z-r)/Q),C=Math.floor((z+r)/Q);for(let i=a;i<=A;i++)for(let j=c;j<=C;j++)for(const q of U.get(key(i,j))||[])if(!q.gone)o.add(q);return[...o]};
 b.lonlat=(x,z)=>[b.lon0-x/b.kx,b.lat0+z/b.kz];b.xz=(lon,lat)=>[-(lon-b.lon0)*b.kx,(lat-b.lat0)*b.kz];
 b.clear=(x,z,need)=>{if(!b.inside(x,z)||-b.floor(x,z)<need)return false;for(let a=0;a<8;a++)for(const r of[15,35])if(-b.floor(x+r*Math.sin(a*.785),z+r*Math.cos(a*.785))<need)return false;return true};
 // the closest place with room to float
 b.deep=(x,z,need=3.5)=>{if(b.clear(x,z,need))return[x,z];for(let r=30;r<12000;r+=r<600?30:120)for(let a=0;a<32;a++){const p=x+r*Math.sin(a/32*6.2832),q=z+r*Math.cos(a/32*6.2832);if(b.clear(p,q,need))return[p,q]}return[0,0]};
 // meters to the first water shallower than need, looking along a course
 b.ahead=(x,z,vx,vz,far,need)=>{const v=Math.hypot(vx,vz);if(v<.3)return 0;for(let d=15;d<far;d+=10)if(-b.floor(x+vx/v*d,z+vz/v*d)<need)return d;return 0};
 // the first one is where everybody begins: off New Suffolk toward Mattituck, 5.2 m deep, with at least 3 m of water for about 500 m around at charted low water
 // where she can be put (Justine's list, 28 December 2026). The page puts the wharf in Port Jefferson in front. A fourth figure is a heading, and she is tied up there: in Greenport
 // that is the long wharf by the ferry and the railroad. The docks of the Shelter Island Yacht Club and the wharves of Orient and New Suffolk are too shallow for her by the chart, so she lies off them. open is a wide, deep place for tests and in need
 {const at=(n,a,c,d=4)=>[n,...b.deep(...b.xz(a,c),d)];b.open=['New Suffolk',...b.xz(-72.4850,40.9700)];
 // name, x, z, her heading if she lies tied up there, and where somebody in a headset stands ashore to begin with (Justine, 29 December 2026)
 b.starts=[at('Port Jefferson Entrance',-73.0955,40.978),at('Plum Gut',-72.217,41.158),['Mt. Sinai Harbor, at the dock',45440.7,3098.2,270,[45439.6,3129.5]],['Greenport, at the dock',-11687.2,18280.4,117.9],at('Orient Harbor, off the wharf',-72.3080,41.1346),at('Orient Point, off the ferry basin',-72.2370,41.1510),['New Suffolk, off the waterfront',-2834.5,6396.7],['Robins Island, off the cove',-2758.8,5053],['Fishers Island, West Harbor',-41456,36892.2],['Great Gull Island, south side',-32298.1,29151.8],['Plum Island, off the harbor',-24653.3,26069.4],['Gardiners Island, off the windmill',-32256.1,16991.3],['Northwest Harbor, off Cedar Point',-20396.6,10972.2],at('Acabonack Harbor, off Louse Point',-72.1225,41.0220),at('Napeague Harbor, off Goff Point',-72.0680,41.0195),['Three Mile Harbor, at the dock',-26799.2,9417.2,0],['Coecles Harbor, at the dock',-15178.6,15920.7,180],['Mattituck Inlet, at the dock',4058.9,8155.6,341.7],['Cutchogue, at the marina dock',-2452.8,7624.3,95],at('Southold, in the bay',-72.4050,41.0590),at('West Neck Harbor, off the bar',-72.3372,41.0442),at('James Creek, off the inlet',-72.5245,40.9695),at('Sebonac Creek, off the inlet',-72.4589,40.92157),at('Flanders Bay, off the entrance',-72.5605,40.9275),['Smith Cove, Shelter Island',-15980.9,12904.5],at('Noyack Bay, off Mill Creek',-72.3500,41.0090),['Sag Harbor, at the dock',-17214.8,7724.6,1.8],['Montauk, at the yacht club dock',-47874.5,15163.8,318.5],at('North Sea Harbor, off the inlet',-72.4130,40.9575),['Shinnecock Canal, at the bulkhead',144.2,-4776.5,348.1],['Shinnecock Inlet, at the fishing dock',-1599.2,-10223.7,65.6],at('Shinnecock Inlet, on the ocean',-72.4760,40.8290,8),at('Moriches Inlet, inside',-72.7530,40.7668),at('Great Peconic Bay, off Robins Island',-72.4950,40.9470),['Great Peconic Bay Marina, at the dock',6844.5,107.7,181.3],at('Shelter Island Yacht Club',-72.3495,41.0876,3),at('Off Mattituck Inlet',-72.563,41.035)]}
 return b}
// buildings, trees, docks and bridges, unpacked from town.bin (made by charts/build_town.py)
export function makeTown(buf){const hl=new DataView(buf).getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl)));let o=8+hl;const col=(n,w)=>{const a=new Uint8Array(buf,o,n);o+=n;if(w<2)return a;const b=new Uint8Array(buf,o,n),r=new Uint16Array(n);o+=n;for(let i=0;i<n;i++)r[i]=a[i]|b[i]<<8;return r};
 const B={x:col(h.nb,2),z:col(h.nb,2),w:col(h.nb,2),d:col(h.nb,2),a:col(h.nb,1),y:col(h.nb,2),h:col(h.nb,1),k:col(h.nb,1)},t={x:col(h.nt,2),z:col(h.nt,2),y:col(h.nt,2),h:col(h.nt,1)};
 return{size:h.size,houses:B,trees:t,houseSquares:h.b,treeSquares:h.t,lines:h.lines,harbor:h.harbor}}
// is a light showing at time t? codes as on NOAA's electronic charts
export function lit(l,t){const T=l.t||(l.r===4?1:4);t=(t+(l.x*.37+l.z*.61)%60+120)%T;switch(l.r){case 1:return true;case 4:return t%1<.35;case 7:return t<T/2;case 8:return t>T*.25;case 12:return t<.4||(t>.9&&t<2.1);default:{const f=Math.min(.5,T*.3);if(l.g==='(2+1)')return t<.3||(t>.8&&t<1.1)||(t>2&&t<2.3);const m=/\((\d+)\)/.exec(l.g),n=m?+m[1]:1;for(let i=0;i<n;i++)if(t>=i*1.4&&t<i*1.4+f)return true;return false}}}
