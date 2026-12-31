// What people know Plum Island by from the water: the white laboratory above the stony shore of Plum Gut, and Fort Terry's empty brick barracks behind the beach on the other side. The lighthouse is in lighthouse.js, the island's ferry in craft.js.
// Footprints: OpenStreetMap contributors (ODbL) and the public USGS aerial photograph. The look: public photographs of 2022 and before, and a postcard of about 1910 for the barracks.
// Guesses: all heights, read off those pictures; windows, chimneys and vents; that all five large buildings of the fort are brick.
// Drawn by lighthouse.js like Greenport's. The tables below are in pixels of the photograph, .4516 m each, and turned here into meters from the middle of each group.
import {craft} from './craft.js';
import {win,TRIM} from './lighthouse.js';
const WHITE=[.88,.89,.88],TAN=[.71,.67,.60],GRAY=[.42,.42,.43],PALE=[.84,.84,.82],SLATE=[.23,.23,.25],BRICK=[.44,.19,.15],STONE=[.62,.60,.56],BROWN=[.33,.25,.20],DARK=[.12,.12,.13],STEEL=[.62,.63,.63];
export const TOWN=[['Plumlab',-24784.8,27123.7,5.6,[.294,.956]],['Fortterry',-26244.5,27668.8,8.6,[0,-1]]];
export const FAR=['Plumlab','Fortterry'];
const M=.4516,lab=(u,v)=>[(-(u-1980)*.956+(v-2160)*.294)*M,(-(u-1980)*.294-(v-2160)*.956)*M],fort=(u,v)=>[(u-5200)*M,(v-950)*M];
// a block with a flat roof and a low edge around it, over any outline
export const block=(o,P,h,k,top,y0=-2)=>{let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]});if(a>0)P=[...P].reverse();const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);P.forEach((p,i)=>{const q=P[(i+1)%P.length];o.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],h+.35,q[1]],[p[0],h+.35,p[1]],k);o.tri([p[0],h,p[1]],[q[0],h,q[1]],[c[0],h,c[1]],top)})};
// a brick wing two floors high under a gable roof, from the middle of one end to the middle of the other
const wing=(b,o,A,B,w,e,r,foot=0)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[-d[1],d[0]],f=(t,s,y)=>[A[0]+d[0]*t+n[0]*s,y,A[1]+d[1]*t+n[1]*s],h=w/2,k=h+.45,ey=e-.45*(r-e)/h;
 for(const g of[-1,1]){o.quad(f(-.03,g*(h+.03),-3),f(l+.03,g*(h+.03),-3),f(l+.03,g*(h+.03),foot+.7),f(-.03,g*(h+.03),foot+.7),STONE);b.quad(f(0,g*h,foot),f(l,g*h,foot),f(l,g*h,e),f(0,g*h,e),BRICK);o.quad(f(-.4,g*k,ey),f(l+.4,g*k,ey),f(l+.4,0,r),f(-.4,0,r),SLATE);o.bar(f(-.4,g*k,ey),f(l+.4,g*k,ey),.12,TRIM,4);
  const m=Math.max(2,Math.round(l/3.6));for(let i=0;i<m;i++)for(const y of[foot+2.4,foot+5.6]){const p=f(l*(i+.5)/m,g*h,y);win(o,p[0],y,p[2],n[0]*g,n[1]*g,.95,1.7)}}
 for(const[t,g]of[[0,-1],[l,1]]){o.quad(f(t+g*.03,-h,-3),f(t+g*.03,h,-3),f(t+g*.03,h,foot+.7),f(t+g*.03,-h,foot+.7),STONE);b.quad(f(t,-h,foot),f(t,h,foot),f(t,h,e),f(t,-h,e),BRICK).tri(f(t,-h,e),f(t,h,e),f(t,0,r),BRICK);for(const s of[-w/4,w/4])for(const y of[foot+2.4,foot+5.6]){const p=f(t,s,y);win(o,p[0],y,p[2],d[0]*g,d[1]*g,.95,1.7)}for(const s of[-1,1])o.bar(f(t+g*.4,s*k,ey),f(t+g*.4,0,r),.13,TRIM,4)}
 const c=Math.max(1,Math.round(l/17));for(let i=0;i<c;i++){const p=f(l*(i+.5)/c,w*.12,0);b.box(p[0],e+.6,p[2],1.1,r-e+1.1,.8,BRICK)}};
// a white porch of two floors along a wall: ends, how deep, which side
const porch=(o,A,B,q,y0,e)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[-d[1],d[0]],f=(t,s,y)=>[A[0]+d[0]*t+n[0]*s,y,A[1]+d[1]*t+n[1]*s];for(const[y,k]of[[y0+.9,STEEL],[y0+4.1,STEEL]])o.quad(f(0,0,y),f(l,0,y),f(l,q,y),f(0,q,y),k).bar(f(0,q,y),f(l,q,y),.14,PALE,4);o.quad(f(0,0,e),f(l,0,e),f(l,q*1.1,e-.8),f(0,q*1.1,e-.8),SLATE);const m=Math.round(l/3.4);for(let i=0;i<=m;i++)o.bar(f(l*i/m,q,y0-2),f(l*i/m,q,e-.7),.12,PALE,5);for(const y of[y0+1.8,y0+5])o.bar(f(0,q,y),f(l,q,y),.05,PALE,4)};
export const DRAW={
 Plumlab(L){const o=craft(1,1,10),P=(...a)=>a.map(([u,v])=>lab(u,v)),row=(a,b,n,y,w,h,k=0)=>{const A=lab(...a),B=lab(...b),l=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/l,nz=(B[0]-A[0])/l;for(let i=0;i<n;i++){const t=(i+.5)/n;win(o,A[0]+(B[0]-A[0])*t,y,A[1]+(B[1]-A[1])*t,nx,nz,w,h,k||WHITE)}};
  // the long laboratory and what is built on to it
  block(o,P([1812,2118],[2060,2043],[2090,2163],[1872,2226]),7,WHITE,GRAY);block(o,P([1800,2090],[1922,2050],[1930,2078],[1808,2116]),4.6,WHITE,GRAY);block(o,P([1950,2042],[2052,2010],[2062,2042],[1960,2074]),7.8,WHITE,GRAY);block(o,P([2060,2152],[2126,2134],[2133,2160],[2080,2178]),6,WHITE,GRAY);block(o,P([1770,2252],[1868,2225],[1950,2212],[1935,2250],[1842,2264],[1785,2285]),5.5,WHITE,GRAY);
  // the tall wing at the east end, tan, with machines on its roof and stairs on the outside
  block(o,P([2068,2014],[2102,2004],[2136,2132],[2106,2142]),10,TAN,PALE);block(o,P([2076,2030],[2096,2024],[2102,2050],[2082,2056]),12,STEEL,STEEL,9.8);for(let i=0;i<6;i++){const p=lab(2080+i*3.4,2036+i*2);o.bar([p[0],11.8,p[1]],[p[0],14.2,p[1]],.35,DARK,7)}
  {const p=lab(2098,2000);for(const x of[-1.6,1.6])for(const z of[0,2.4])o.bar([p[0]+x,-1,p[1]+z],[p[0]+x,10.6,p[1]+z],.1,STEEL,4);for(let i=0;i<4;i++){const y=i*2.6,g=i%2?1:-1;o.bar([p[0]-1.6*g,y,p[1]+1.2],[p[0]+1.6*g,y+2.6,p[1]+1.2],.35,STEEL,4)}}
  block(o,P([1743,2172],[1762,2166],[1783,2230],[1764,2236]),3.8,WHITE,PALE);block(o,P([1722,2182],[1742,2174],[1754,2212],[1735,2220]),2.8,STEEL,STEEL);
  // offices of 1995: a wall in a curve toward the island's side
  {const R=[[1868,2265],[2063,2204],[2076,2246],[2062,2276],[2036,2297],[2004,2310],[1965,2317],[1892,2316]];block(o,P(...R),7.6,PALE,WHITE);for(let i=2;i<7;i++)for(const y of[2.2,5.4])row(R[i+1],R[i],i===6?8:3,y,1.7,1.1);row(R[0],R[7],5,2.2,1.6,1.1)}
  // small windows high in the long wall toward the water, doors, pipes
  row([2040,2020],[1960,2044],6,5.4,1.3,.7);row([1945,2076],[1820,2114],11,5.9,1.3,.6);row([1925,2049],[1802,2088],8,2.6,1.2,.8);{const p=lab(2085,2008),q=lab(1870,2064);o.box(p[0],0,p[1]+.1,3.2,3,.3,PALE);o.box(q[0],0,q[1]+.1,2.4,2.6,.4,GRAY)}
  let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<52;i++){const u=1835+rnd()*225,v=2125-(u-1835)*.30+8+rnd()*78,p=lab(u,v),h=1.1+rnd()*2.6;o.bar([p[0],6.9,p[1]],[p[0],7+h,p[1]],.10+rnd()*.12,i%4?STEEL:BROWN,5)}
  for(const[u,v]of[[2042,2002],[2028,2006]]){const p=lab(u,v);o.bar([p[0],-1,p[1]],[p[0],12.6,p[1]],.55,BROWN,9,.5)}
  // the hall with the round roof
  {const A=lab(1723,2356),B=lab(1678.5,2252.5),l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[-d[1],d[0]],w=12.3,f=(t,a)=>{const s=-Math.cos(a)*w,y=a<=0||a>=Math.PI?-1:1.5+Math.sin(a)*7.4;return[A[0]+d[0]*t+n[0]*s,y,A[1]+d[1]*t+n[1]*s]},N=12;for(let i=0;i<N;i++){const a=i/N*Math.PI,b=(i+1)/N*Math.PI;o.quad(f(0,a),f(0,b),f(l,b),f(l,a),i>1&&i<10?WHITE:PALE);for(const t of[0,l])o.quad([...f(t,a).slice(0,1),-1,f(t,a)[2]],[f(t,b)[0],-1,f(t,b)[2]],f(t,b),f(t,a),PALE)}const c=f(l,0),e=f(l,Math.PI);win(o,(c[0]*.62+e[0]*.38),2.2,(c[2]*.62+e[2]*.38),d[0],d[1],5,3.2);const p=f(l*.8,1.57);o.bar([p[0],8.6,p[2]],[p[0],10.6,p[2]],1.0,WHITE,10)}
  // the boiler house with its short stack, the flat building between, the row of small ones
  block(o,P([1529,2154],[1622,2122],[1641,2176],[1615,2185],[1609,2167],[1542,2191]),7.2,WHITE,PALE);block(o,P([1508,2168],[1529,2160],[1538,2186],[1517,2193]),3.6,WHITE,PALE);{const p=lab(1600,2150);o.bar([p[0],7,p[1]],[p[0],10.2,p[1]],.8,[.45,.22,.17],8);const q=lab(1570,2139);o.box(q[0],0,q[1]+.2,1.2,2.3,.4,GRAY)}
  block(o,P([1683,2055],[1709,2132],[1664,2147],[1638,2071]),6.4,WHITE,GRAY);{const R=[[1640,2070],[1682,2056],[1690,2080],[1648,2094]].map(q=>lab(...q));for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4];for(const y of[7.4,8.1])o.bar([a[0],y,a[1]],[b[0],y,b[1]],.05,STEEL,4);o.bar([a[0],6.4,a[1]],[a[0],8.1,a[1]],.06,STEEL,4)}}
  L.push([o.done()])},
 Fortterry(L){const b=craft(1,1,10),o=craft(1,1,10),W=(a,c,w,e=8.2,r=11.6,f=0)=>wing(b,o,fort(...a),fort(...c),w,e,r,f);
  // the long barracks at the beach, with porches in its court
  W([5211.5,986],[5230.5,1063.5],11.8);W([5313,955.5],[5333,1038.5],13.8);W([5239,1044],[5318,1025],13,8.2,11.4);porch(o,fort(5307,1012.5),fort(5238,1029.5),2.8,0,7.6);
  // the pair behind it, joined
  W([5090,991.5],[5071,1046],9.4);W([5155,1011.5],[5136,1066.5],10.8);W([5078,1036],[5142,1056],11,8.0,11);porch(o,fort(5134,1040),fort(5088,1025),2.6,0,7.4);
  // up the slope: the houses with their backs to the woods
  W([4757,809],[4816,850],14,11.6,15.2,3.6);W([4836,813],[4800,862],10.6,11.6,15,3.6);W([4980,816],[4931,877],14.5,10.4,14,2.4);W([5020,825],[4982,872],12.6,10.4,14,2.4);W([4950,852],[4992,858],9,9.8,13,2.4);
  W([5315,860],[5396,842],13.2,9.8,13,1.4);W([5346,860],[5352,891],19,9.8,12.6,1.4);
  L.push([b.done(),5]);L.push([o.done()])}};
// the plain blocks that stood in these places
export const GONE=[[-24784.8,27123.7,95],[-24656.9,27057.9,14],[-24606.6,27124.6,26],[-24645.6,27150.3,14],[-24687.6,27103.4,14],[-26204.7,27630.5,32],[-26060,27722.8,32],[-26143,27714.7,32],[-26314.4,27709.3,30],[-26250,27640,12],[-26279.5,27637.7,34]];
