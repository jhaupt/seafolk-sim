// Robins Island, private and almost all woods. From the cove on its north side one sees the big house on its lawn, the farmhouse and the barn.
// Footprints and total heights: OpenStreetMap contributors (ODbL) and the public USGS aerial photograph. There was no picture of the walls: everything else, shingles, windows, porch and chimneys, is a guess after old houses of the North Fork.
// Drawn by lighthouse.js. x right as seen from the front, z toward the one who looks, heights above the foot given in TOWN.
import {craft} from './craft.js';
import {win,TRIM} from './lighthouse.js';
const SHINGLE=[.50,.46,.40],ROOF=[.50,.50,.51],BRICK=[.44,.22,.17],STONE=[.55,.53,.49],DOOR=[.16,.22,.20],BARN=[.42,.38,.33];
export const TOWN=[['Robinshouse',-2962.1,4374.1,10.1,[.169,.986]],['Robinsfarm',-3053.5,4403,9.6,[0,-1]]];
export const FAR=['Robinshouse','Robinsfarm'];
const M=.453;
// a shingled wing under a gable roof, from the middle of one end to the middle of the other: width, foot, eave, ridge
const wing=(s,o,A,B,w,y,e,r,{k=SHINGLE,n=0,two=e-y>5,dorm=0,ends=[1,1]}={})=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],q=[-d[1],d[0]],h=w/2,f=(t,c,Y)=>[A[0]+d[0]*t+q[0]*c,Y,A[1]+d[1]*t+q[1]*c],m=n||Math.max(2,Math.round(l/3.4)),R=[y+1.65,...(two?[e-1.2]:[])],ov=.4*(r-e)/h;
 for(const g of[-1,1]){o.quad(f(-.03,g*(h+.03),y-2),f(l+.03,g*(h+.03),y-2),f(l+.03,g*(h+.03),y+.4),f(-.03,g*(h+.03),y+.4),STONE);s.quad(f(0,g*h,y),f(l,g*h,y),f(l,g*h,e),f(0,g*h,e),k);o.quad(f(-.35,g*(h+.4),e-ov),f(l+.35,g*(h+.4),e-ov),f(l+.35,0,r+.05),f(-.35,0,r+.05),ROOF);o.bar(f(-.35,g*(h+.4),e-ov-.06),f(l+.35,g*(h+.4),e-ov-.06),.12,TRIM,4);
  for(const Y of R)for(let i=0;i<m;i++){const p=f(l*(i+.5)/m,g*h,Y);win(o,p[0],p[1],p[2],q[0]*g,q[1]*g,.95,1.6)}
  for(let i=0;i<dorm;i++){const t=l*(i+.5)/dorm,Y=e+(r-e)*.42,c=h*.58;for(const u of[-.75,.75]){o.tri(f(t+u,g*(c+.25),Y-.65),f(t+u,g*(c+.25),Y+.75),f(t+u,g*(c-1.6),Y+.75),TRIM)}o.quad(f(t-.75,g*(c+.25),Y-.65),f(t+.75,g*(c+.25),Y-.65),f(t+.75,g*(c+.25),Y+.75),f(t-.75,g*(c+.25),Y+.75),TRIM);for(const u of[-1,1])o.quad(f(t+u*.95,g*(c+.4),Y+.65),f(t,g*(c+.4),Y+1.4),f(t,g*(c-2.4),Y+1.4),f(t+u*.95,g*(c-1.9),Y+.65),ROOF);o.tri(f(t-.8,g*(c+.26),Y+.72),f(t+.8,g*(c+.26),Y+.72),f(t,g*(c+.26),Y+1.35),TRIM);const p=f(t,g*(c+.25),Y+.05);win(o,p[0],p[1],p[2],q[0]*g,q[1]*g,.75,1.05)}}
 for(const[t,g,on]of[[0,-1,ends[0]],[l,1,ends[1]]]){if(!on)continue;o.quad(f(t+g*.03,-h,y-2),f(t+g*.03,h,y-2),f(t+g*.03,h,y+.4),f(t+g*.03,-h,y+.4),STONE);s.quad(f(t,-h,y),f(t,h,y),f(t,h,e),f(t,-h,e),k).tri(f(t,-h,e),f(t,h,e),f(t,0,r),k);for(const c of[-1,1])o.bar(f(t+g*.36,c*(h+.4),e-ov-.05),f(t+g*.36,0,r),.12,TRIM,4);for(const Y of R)for(const c of w>5?[-w/4,w/4]:[0]){const p=f(t,c,Y);win(o,p[0],p[1],p[2],d[0]*g,d[1]*g,.95,1.6)}if(r-e>2.6){const p=f(t,0,e+.9);win(o,p[0],p[1],p[2],d[0]*g,d[1]*g,.8,1.2)}}};
export const DRAW={
 Robinshouse(L){const s=craft(1,1,10),o=craft(1,1,10),b=craft(1,1,10);
  wing(s,o,[-10.5,.4],[10.5,.4],11.2,0,6.6,11.6,{n:7,dorm:5});for(const g of[-1,1])wing(s,o,[g*10.5,.2],[g*17.3,.2],8.4,0,5.4,9.0,{n:2,ends:[0,1]});for(const x of[-7.4,9.8])wing(s,o,[x,-5],[x,-9.8],5.4,0,3.4,5.6,{n:1,ends:[0,1]});
  for(const x of[-6.8,6.8]){b.box(x,6,.4,1.5,8.2,1.0,BRICK);o.box(x,14.2,.4,1.7,.25,1.2,STONE)}
  // a porch along the front, toward the water
  o.box(0,-1,7.4,19,1.35,3,STONE,[.62,.58,.50]);for(let i=0;i<8;i++){const x=-9.2+i*18.4/7;o.bar([x,.3,8.6],[x,3.1,8.6],.13,TRIM,6)}o.box(0,3.05,7.3,19.2,.22,3.2,TRIM);o.quad([-9.7,3.25,9],[9.7,3.25,9],[9.7,4.1,5.9],[-9.7,4.1,5.9],ROOF);o.box(0,.3,6.05,1.3,2.3,.1,DOOR);
  L.push([s.done(),6]);L.push([b.done(),5]);L.push([o.done()])},
 Robinsfarm(L){const s=craft(1,1,10),o=craft(1,1,10),b=craft(1,1,10),P=(u,v)=>[(u-3025)*M,(v-2790)*M];
  wing(s,o,P(3043,2757.5),P(3002,2785),6.6,0,5.3,8.6);wing(s,o,P(2995,2758),P(3009,2780),5.6,0,3.6,6.6);wing(s,o,P(3022,2772),P(3059,2827),7.2,0,3.4,6.6,{ends:[0,1]});{const p=P(3024,2770);b.box(p[0],5,p[1],.9,4.9,.9,BRICK)}{const p=P(3040,2800);b.box(p[0],4,p[1],.8,3.6,.8,BRICK)}
  // the barn stands lower, to the east
  wing(s,o,P(3148.5,2797),P(3162,2814),7,-2.6,1.0,3.6,{k:BARN,n:1,two:false});
  L.push([s.done(),6]);L.push([b.done(),5]);L.push([o.done()])}};
// the plain blocks that stood in these places
export const GONE=[[-2962,4374,24],[-3053,4400,27],[-3113,4395,13]];
