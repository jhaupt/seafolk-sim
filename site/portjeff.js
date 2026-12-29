// What people know Port Jefferson's waterfront by: the red 1917 Shipyard Building that is now the Village Center, the brick Chandlery beside it, the wooden boat on the playground, Danfords and its marina house out on the pier.
// Footprints and which way each front looks: OpenStreetMap, the building data and the aerial photograph. Look: public photographs, some of them old. Heights, the backs, and Danfords' rear wings are judged by eye.
// Drawn by lighthouse.js like Greenport's. Local meters: z the way the front looks, x to the right as seen from the front, y above the foot.
import {craft} from './craft.js';
import {disc,win,W,TRIM,PANE,IRON,SLATE} from './lighthouse.js';
import {board,pole} from './greenport.js';
const RED=[.36,.065,.065],TIN=[.66,.68,.69],NAVY=[.07,.10,.20],BRICK=[.44,.22,.17],GLASS=[.30,.40,.44],STEEL=[.13,.17,.17],OAK=[.55,.36,.16],WOOD=[.45,.41,.35],SHUT=[.08,.10,.15],CEDAR=[.46,.36,.27],GOLD=[.82,.66,.26],GRAY=[.40,.41,.43];
// a gabled roof over a box from x0 to x1 and z0 to z1. The ridge runs along x, or along z with way 1
export const roof=(o,x0,x1,z0,z1,e,r,wall,k,way=0,ov=.35)=>{const p=way?(a,y,b)=>[b,y,a]:(a,y,b)=>[a,y,b],[a0,a1,b0,b1]=way?[z0,z1,x0,x1]:[x0,x1,z0,z1],m=(b0+b1)/2,d=(r-e)/((b1-b0)/2)*ov;
 for(const a of[a0,a1])o.tri(p(a,e,b0),p(a,e,b1),p(a,r,m),wall);for(const[b,g]of[[b0,-1],[b1,1]])for(const[t,c]of[[.10,k],[0,TRIM]])o.quad(p(a0-ov,e-d+t,b+g*ov),p(a1+ov,e-d+t,b+g*ov),p(a1+ov,r+t,m),p(a0-ov,r+t,m),c);
 for(const a of[a0-ov,a1+ov])for(const[b,g]of[[b0,-1],[b1,1]])o.bar(p(a,e-d,b+g*ov),p(a,r,m),.10,TRIM,4);return o};
const shut=(o,x,y,z,nx,nz,w,h)=>{win(o,x,y,z,nx,nz,w,h);for(const g of[-1,1]){const a=g*(w/2+.36);o.box(x-nz*a+nx*.05,y-h/2-.05,z+nx*a+nz*.05,nx?.08:.42,h+.1,nz?.08:.42,SHUT)}return o};
// a big window of many panes in a dark steel frame
const steel=(o,x,y,z,nx,nz,w,h,n,m)=>{const at=(a,b,d)=>[x-nz*a+nx*d,y+b,z+nx*a+nz*d],q=(a,A,b,B,d,c)=>o.quad(at(a,b,d),at(A,b,d),at(A,B,d),at(a,B,d),c);q(-w/2-.1,w/2+.1,-h/2-.1,h/2+.1,.05,STEEL);q(-w/2,w/2,-h/2,h/2,.11,GLASS);for(let i=1;i<n;i++){const a=-w/2+w*i/n;q(a-.03,a+.03,-h/2,h/2,.16,STEEL)}for(let i=1;i<m;i++){const b=-h/2+h*i/m;q(-w/2,w/2,b-.03,b+.03,.16,STEEL)}return o};
export const fence=(o,a,b,y,k=TRIM,h=1.0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.9)),p=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];for(let i=0;i<=n;i++){const q=p(i/n);o.box(q[0],y,q[1],.12,h,.12,k)}for(const f of[.12,1])o.bar([a[0],y+h*f,a[1]],[b[0],y+h*f,b[1]],.05,k,4);const m=Math.round(l/.34);for(let i=1;i<m;i++){const q=p(i/m);o.bar([q[0],y+.12,q[1]],[q[0],y+h,q[1]],.022,k,3)}return o};
export const TOWN=[
 ['Yard',47706.5,1503.8,5.5,[.952,-.307]],['Chandlery',47737.2,1485.1,5.3,[-.574,-.819]],['Danfords',47839.2,1421.5,3.0,[.753,-.657]],['House',47930.8,1510.6,3.3,[.73,-.683]],['Playboat',47753,1518,5.0,[.8,.6]]];
export const DRAW={
 // red boards and a pale metal roof. The gable with the balcony looks at the harbor, the long side with the glass entrance at the park
 Yard(L){const o=craft(1,1,10),a=22.45,b=6.65,e=8.6,r=11.4;o.box(0,-1.5,.15,2*a,e+1.5,2*b,RED,RED);roof(o,-a,a,.15-b,.15+b,e,r,RED,TIN);o.box(.6,-1,-8.1,7,e-1.6,3.6,RED,TIN);o.box(19.9,-1,-10.8,3.2,e-2.5,8.6,RED,TIN);
  for(const x of[-11.5,9.5]){o.box(x,r-.5,.15,5.6,1.35,2.6,RED);roof(o,x-2.8,x+2.8,-1.15,1.45,r+.85,r+1.5,RED,TIN,0,.25);for(const g of[-1,1])steel(o,x,r+.42,.15+g*1.3,0,g,4.6,.5,6,1)}
  const z=.15+b;for(const[x,w]of[[-19.2,4.6],[-13.2,4.6],[-7.9,1.7],[7.5,1.7],[12.4,4.4],[18.4,4.4]])steel(o,x,6.7,z,0,1,w,1.9,w>3?6:2,3);for(const[x,w,h]of[[-19.2,4.6,3.6],[-13.2,4.4,1.7],[-8.2,2.6,1.7],[7.2,2.4,1.7]])steel(o,x,h>3?2.0:1.25,z,0,1,w,h,w>3?6:3,h>3?5:2);steel(o,12.4,2.2,z,0,1,4.2,1.7,6,2);for(const x of[-18,-11,11,18])steel(o,x,6.7,.15-b,0,-1,4.2,1.8,6,3);
  // the entrance: a leaning screen of glass that is wider at the foot and stands above the eave
  const F=[[-3.4,-.2,z+3.0],[3.0,-.2,z+3.0],[2.3,9.6,z+.6],[-2.3,9.6,z+.6]],mix=(u,v)=>[0,1,2].map(i=>(F[0][i]*(1-u)+F[1][i]*u)*(1-v)+(F[3][i]*(1-u)+F[2][i]*u)*v);o.quad(...F,GLASS);o.quad([-3.4,-.2,z],[-3.4,-.2,z+3],[-2.3,9.6,z+.6],[-2.3,9.6,z-1.4],GLASS).quad([3,-.2,z],[3,-.2,z+3],[2.3,9.6,z+.6],[2.3,9.6,z-1.4],GLASS).quad([-2.3,9.6,z+.6],[2.3,9.6,z+.6],[2.3,9.6,z-2],[-2.3,9.6,z-2],TIN);
  for(let i=0;i<=4;i++)o.bar(mix(i/4,0),mix(i/4,1),.07,TIN,4);for(let i=0;i<=8;i++)o.bar(mix(0,i/8),mix(1,i/8),.05,TIN,4);{const p=(u,v)=>{const m=mix(u,v);m[2]+=.08;return m};o.quad(p(.28,.01),p(.72,.01),p(.72,.25),p(.28,.25),STEEL)}
  // the harbor end
  const x=-a;for(const[d,w]of[[-4.2,3.4],[0,3.0],[4.2,3.0]]){steel(o,x,2.5,.15+d,-1,0,w,4.4,4,6);steel(o,x,6.75,.15+d,-1,0,w,2.1,4,3)}o.box(x-.85,5.35,.15,1.7,.22,12.6,STEEL,WOOD);for(let i=0;i<5;i++)o.bar([x,4.5,-5.4+i*2.8],[x-1.6,5.35,-5.4+i*2.8],.09,STEEL,4);for(const[p,q]of[[[x-1.65,-6.1],[x-1.65,6.4]],[[x,-6.1],[x-1.65,-6.1]],[[x,6.4],[x-1.65,6.4]]]){for(const h of[.35,.7,1.05])o.bar([p[0],5.57+h,p[1]],[q[0],5.57+h,q[1]],.028,STEEL,3);for(let i=0;i<=5;i++)o.bar([p[0]+(q[0]-p[0])*i/5,5.57,p[1]+(q[1]-p[1])*i/5],[p[0]+(q[0]-p[0])*i/5,6.62,p[1]+(q[1]-p[1])*i/5],.035,STEEL,3)}
  L.push([o.done()]);board(L,5,-9.2,4.35,z+.02,0,1,11.4,1.25,RED);board(L,6,10.6,4.35,z+.02,0,1,11.4,1.25,RED);board(L,4,x,9.15,.15,-1,0,6.4,1.6,RED)},
 // two stories of old brick with a red front and a little wooden porch on East Broadway
 Chandlery(L){const s=craft(1,1,10),o=craft(1,1,10),a=4.02,b=9.25;s.box(0,-.8,0,2*a,8.0,2*b,BRICK,GRAY);L.push([s.done(),5]);o.box(0,-.8,b-.1,2*a+.06,7.9,.35,[.42,.15,.11]);for(const[y,d]of[[7.0,.16],[7.3,.34],[7.55,.5]])o.box(0,y,.05,2*a+d,.27,2*b+d+.2,[.40,.12,.09],GRAY);
  for(const x of[-2.5,0,2.5])win(o,x,5.0,b+.16,0,1,.95,1.9,OAK);for(const x of[-2.5,2.5])win(o,x,1.7,b+.16,0,1,1.3,2.2,OAK);win(o,0,1.35,b+.16,0,1,1.7,2.5,OAK);for(const g of[-1,1])for(const[z,y,w]of[[5.6,4.9,1.6],[-.4,4.9,1.3],[4.4,1.6,1.9],[-4.6,1.6,1.0]])win(o,g*a,y,z,g,0,w,1.7,OAK);
  o.box(0,-.5,b+1.4,6.6,.6,2.6,WOOD);for(const x of[-2.9,2.9])o.bar([x,.1,b+2.4],[x,2.95,b+2.4],.12,OAK,8);o.box(0,2.9,b+1.4,6.9,.28,2.9,[.16,.28,.20],TIN);o.quad([-3.5,3.2,b+2.9],[3.5,3.2,b+2.9],[3.3,3.9,b+.2],[-3.3,3.9,b+.2],TIN);L.push([o.done()])},
 // white clapboard, dark shutters, dormers and balconies. The long front looks at the ferry, the gable at the right at East Broadway
 Danfords(L){const o=craft(1,1,10);o.box(-.8,-.6,6.6,41.2,7.4,11.2,W,GRAY);roof(o,-21.4,19.8,1,12.2,6.8,11.0,W,SLATE);o.box(19.5,-.6,5.4,4,6.8,9,W,WOOD);
  // the wings behind and at the water end
  o.box(5,-.6,-7.4,25.6,6.6,18.4,W,GRAY);roof(o,-7.8,17.8,-16.6,1.8,6.0,9.6,W,SLATE,1);o.box(-17.4,-.6,-.6,19.6,6.2,9.6,W,GRAY);roof(o,-27.2,-7.6,-5.4,4.2,5.6,8.8,W,SLATE);
  // the balcony along the second floor, on posts, and the porch under it
  o.box(-.8,2.95,13.1,41,.25,2.4,TRIM,WOOD);fence(o,[-21.2,14.2],[-9.6,14.2],3.2);fence(o,[1.6,14.2],[19.6,14.2],3.2);for(let i=0;i<12;i++){const x=-20.8+i*3.66;if(Math.abs(x+4)>5.4)o.box(x,-.6,14.1,.22,3.6,.22,TRIM)}o.box(-.8,-.6,13.2,41,.75,2.4,WOOD,WOOD);
  for(let i=0;i<13;i++){const x=-20+i*3.2;if(Math.abs(x+4)<5.4)continue;shut(o,x,1.7,12.2,0,1,1.05,1.7);if(i%4===2){for(let j=0;j<3;j++)win(o,x-1+j,4.7,12.2,0,1,.9,2.3)}else shut(o,x,4.75,12.2,0,1,1.0,1.7)}
  for(let i=0;i<8;i++){const x=-18.8+i*5.2;if(Math.abs(x+4)<5.6)continue;o.box(x,7.0,10.2,2.1,2.0,2.6,W);roof(o,x-1.05,x+1.05,7.6,11.5,9.0,10.1,W,SLATE,1,.25);win(o,x,8.05,11.5,0,1,.85,1.4)}
  // the middle, with the way in, a row of tall windows, a gable with a fan light, and the round sign
  o.box(-4,3.0,12.9,10.6,4.4,4.6,W,GRAY);roof(o,-9.3,1.3,6,15.2,7.4,10.9,W,SLATE,1,.5);for(const x of[-9,-6.7,-1.3,1])o.box(x,-.6,15,.5,3.7,.5,TRIM);for(let i=0;i<4;i++)win(o,-6.55+i*1.7,5.75,15.2,0,1,1.45,2.2);for(const x of[-8.7,.7])shut(o,x,5.6,15.2,0,1,.7,1.7);
  for(let i=0;i<10;i++){const a=i/10*Math.PI,A=(i+1)/10*Math.PI,p=(t,q)=>[-4+q*Math.cos(t),8.0+q*Math.sin(t),15.32];o.tri([-4,8,15.32],p(a,1.5),p(A,1.5),i%2?PANE:[.14,.18,.22]);o.bar(p(a,.2),p(a,1.5),.03,TRIM,3);o.bar(p(a,1.5),p(A,1.5),.06,TRIM,4)}
  const S=(R,d,k)=>{for(let i=0;i<20;i++){const a=i*.314159,b=a+.314159;o.tri([-4,3.75,15.2+d],[-4+R*Math.cos(a),3.75+R*Math.sin(a),15.2+d],[-4+R*Math.cos(b),3.75+R*Math.sin(b),15.2+d],k)}};S(1.05,.10,W);S(.98,.14,NAVY);S(.62,.18,[.75,.78,.80]);for(let i=0;i<8;i++){const a=i*.785398,l=i%2?.36:.56;o.tri([-4+.1*Math.cos(a+1.57),3.75+.1*Math.sin(a+1.57),15.42],[-4+.1*Math.cos(a-1.57),3.75+.1*Math.sin(a-1.57),15.42],[-4+l*Math.cos(a),3.75+l*Math.sin(a),15.42],GOLD)}
  for(const x of[-5.4,-2.6])win(o,x,1.3,12.25,0,1,1.7,2.4,NAVY);for(let i=0;i<5;i++)o.box(-4,-.65,15.6+i*.36,4.6,.78-i*.15,.38,WOOD,WOOD);
  // the end on East Broadway
  const g=21.5;o.box(20.6,2.9+3.3,5.4,1.9,.2,9.2,TRIM);fence(o,[g,1],[g,9.8],6.4);shut(o,g,2.0,5.4,1,0,1.2,1.9);for(const z of[3.2,5.4,7.6])shut(o,19.8,7.75,z,1,0,1.0,1.7);win(o,19.8,9.9,6.6,1,0,.9,1.0);for(const z of[-14,-9.5,-5]){shut(o,17.8,4.6,z,1,0,1.0,1.6);shut(o,17.8,1.7,z,1,0,1.0,1.6)}
  // the end on the water, where the terrace is
  for(const z of[-3.6,-1,1.6]){shut(o,-27.2,1.7,z,-1,0,1.1,1.7);shut(o,-27.2,4.4,z,-1,0,1.1,1.6)}for(const x of[-24,-20,-16,-12]){shut(o,x,1.7,-5.4,0,-1,1.1,1.7);shut(o,x,4.4,-5.4,0,-1,1.1,1.6)}for(const x of[-4,1,6,11,15])for(const y of[1.7,4.6])shut(o,x,y,-16.6,0,-1,1.0,1.6);pole(o,-29.5,7,12);L.push([o.done()])},
 // a white house with a gambrel roof on the pier, a deck all around its upper floor
 House(L){const o=craft(1,1,10);o.box(.6,0,-.3,9.2,3.0,8.6,W,GRAY);o.box(0,2.85,.1,13.4,.3,10.6,TRIM,WOOD);
  const G=[[-3.9,3.1],[-3.75,5.0],[-2.6,6.9],[0,8.0],[2.6,6.9],[3.75,5.0],[3.9,3.1]].map(([a,b])=>[a+1,b]);for(const z of[-4.4,3.6])for(let i=1;i<6;i++)o.tri([G[0][0],G[0][1],z],[G[i][0],G[i][1],z],[G[i+1][0],G[i+1][1],z],W);for(let i=0;i<6;i++){const[a,b]=G[i],[c,d]=G[i+1];o.quad([a,b,-4.7],[c,d,-4.7],[c,d,3.95],[a,b,3.95],CEDAR);o.bar([a,b,3.95],[c,d,3.95],.10,TRIM,4)}
  for(let i=0;i<3;i++)win(o,-.1+i*1.1,4.75,3.6,0,1,1.0,1.7);for(const x of[-1.9,3.9])win(o,x,4.75,3.6,0,1,.9,1.7);for(let i=0;i<3;i++)win(o,1-1.1+i*1.1,4.75,-4.4,0,-1,1.0,1.6);win(o,1,7.0,3.6,0,1,.5,.6);win(o,3.2,1.6,4,0,1,2.6,1.7);win(o,-1.2,1.35,4,0,1,1.0,2.2);for(const g of[-1,1])for(const z of[-2.6,0,2.4])win(o,.6+g*4.6,1.65,z,g,0,1.1,1.4);
  for(const x of[-6.5,-2.2,2.2,6.5])for(const z of[-5,5.2])o.box(x,0,z,.16,2.9,.16,TRIM);fence(o,[-6.6,5.3],[6.6,5.3],3.15);fence(o,[-6.6,-5.1],[6.6,-5.1],3.15);for(const g of[-1,1])fence(o,[g*6.6,-5.1],[g*6.6,5.3],3.15);for(const x of[-1.5,2.6]){o.bar([x,7.4,-1],[x,12.4,-1],.04,IRON,4);for(const g of[-1,1])o.bar([x+g*.5,7.2,-1],[x,9,-1],.03,IRON,3)}pole(o,7.6,4.6,9.5);L.push([o.done()]);board(L,7,-3.9,3.95,5.4,0,1,5.2,1.3,NAVY)},
 // a wooden sloop, half sunk in the gravel, that children climb on
 Playboat(L){const o=craft(1,1,10),H=[[-4.2,.15,.75],[-3,.95,.62],[-1,1.35,.55],[1.2,1.3,.58],[3,.8,.72],[4.4,.05,.95]];disc(o,.03,8.5,[.48,.42,.35],20);for(const g of[-1,1]){for(let i=0;i<5;i++){const[a,w,h]=H[i],[b,v,k]=H[i+1];o.quad([g*w*.8,-.4,a],[g*v*.8,-.4,b],[g*v,k,b],[g*w,h,a],OAK).quad([g*w,h,a],[g*v,k,b],[0,k-.02,b],[0,h-.02,a],WOOD);o.bar([g*w,h,a],[g*v,k,b],.05,OAK,4)}}o.bar([0,.3,1.1],[0,9.4,1.1],.13,OAK,8,.08).bar([0,1.5,1.0],[0,1.4,-3.8],.07,OAK,6);o.box(0,.4,-1.8,1.7,.3,2.6,GRAY);L.push([o.done()])}};
// the lettering, rows 4 to 7
export const words=row=>{const F='Georgia,"Times New Roman",serif',R='#5c1111';row(4,R,'#efe9dc',`bold 104px ${F}`,'SHIPYARD BUILDING',0,40);row(-4,'','#efe9dc',`bold 112px ${F}`,'· 1917 ·',0,-66);row(5,R,'#efe9dc',`bold 150px ${F}`,'PORT JEFFERSON');row(6,R,'#efe9dc',`bold 150px ${F}`,'VILLAGE CENTER');row(7,'#121a33','#eef0ec',`bold 150px ${F}`,'MARINA',0,-30);row(-7,'','#eef0ec',`bold 52px ${F}`,'DANFORDS',0,82)};
// the plain blocks that stood in these places
export const GONE=[[47699.9,1488.3,2],[47706.7,1509.7,2],[47737.2,1485.1,2],[47833.5,1418.3,3],[47930.8,1510.6,3],[47957.9,1548.4,2]];
