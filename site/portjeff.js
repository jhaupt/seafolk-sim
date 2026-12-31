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
export const TOWN=[['Light',47903,1403,0,[.65,.76]],['Shops',47780,1463,3.3,[.74,-.67]],['Row',47752,1481,4.2,[.70,-.71]],['Terminal',47926,1371,3.1,[.60,-.80]],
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
 // white clapboard by the ferry dock: a long front with a gabled middle, glass galleries on the second floor either side of it, porches below, dormers above, a roof terrace at the water end.
 // Plan, eaves, ridges, dormers and the tower are measured in the laser survey of 2014 (heights to about .2 m), the look is from public photographs. x to the right along the front, z toward the ferry
 Danfords(L){const o=craft(1,1,10),RF=[.33,.34,.345],F2=3.6,DECK=.75;
  const body=(x0,x1,z0,z1,h,k=W,t=RF,y=-1.6)=>o.box((x0+x1)/2,y,(z0+z1)/2,x1-x0,h-y,z1-z0,k,t),rail=(a,b,y)=>fence(o,a,b,y,TRIM,1.0);
  // the front building, open below: the ground floor's wall stands back behind the porch
  body(-17.2,19.2,2.4,10.6,7.5);roof(o,-17.2,19.2,2.4,10.6,7.5,10.2,W,RF);body(-17.2,16,-.2,2.6,7.4,W,GRAY);
  // the water end: two floors with a terrace on the roof
  body(-29.2,-17,-2.7,11.2,7.55,W,[.62,.60,.56]);for(const[a,b]of[[[-29,-2.5],[-29,11]],[[-29,11],[-23,11]],[[-23,11],[-23,14.4]],[[-23,14.4],[-17.4,14.4]],[[-29,-2.5],[-17.2,-2.5]]])rail(a,b,7.55);
  o.box(-20.2,F2-.25,12.7,5.8,7.55-F2+.25,3.7,W,[.62,.60,.56]);for(let i=0;i<3;i++)win(o,-22+i*1.8,5.7,14.55,0,1,1.55,2.1);win(o,-23.1,5.7,12.9,-1,0,1.9,2.1);
  for(let i=0;i<3;i++)win(o,-28+i*1.8,5.7,11.2,0,1,1.5,2.0);o.box(-26.1,F2-.25,12,6.2,.25,1.7,TRIM,WOOD);rail([-29.1,12.8],[-23.1,12.8],F2);rail([-29.1,11.2],[-29.1,12.8],F2);
  for(const x of[-29,-26.1,-23,-20.2,-17.4]){const z=x<-23.5?12.7:14.4;o.box(x,-1.2,z,.26,F2+1,.26,TRIM)}for(let i=0;i<6;i++)win(o,-28+i*1.95,1.75,11.2,0,1,1.5,2.0);for(const z of[-1,1.6,4.2,6.8,9.4]){win(o,-29.2,5.7,z,-1,0,1.7,2.0);win(o,-29.2,1.75,z,-1,0,1.4,1.8)}
  // the long porch, the floor above it, posts and rails
  o.box(1,-1.5,12,36.4,DECK+1.5,2.9,W,WOOD);o.box(1,F2-.3,11.95,36.4,.3,2.8,TRIM,WOOD);for(let i=0;i<14;i++){const x=-16.8+i*2.75;if(x>-6.6&&x<3.2)continue;o.box(x,DECK,13.2,.24,F2-DECK-.2,.24,TRIM);o.box(x,F2-.65,13.2,.7,.1,.16,TRIM)}
  for(const[a,b]of[[-17,-6.4],[3,19]]){rail([a,13.25],[b,13.25],DECK);for(let x=a+1.3;x<b-1;x+=2.65){win(o,x,2.1,10.6,0,1,1.15,1.7);const q=x+1.35;o.bar([q,3.2,13],[q,2.75,13],.012,IRON,3);for(let i=0;i<5;i++)o.box(q+.2*Math.cos(i*1.26),2.5+.05*(i%2),13+.2*Math.sin(i*1.26),.26,.26,.26,i%2?[.62,.13,.26]:[.16,.30,.10])}}
  // the glass galleries: a low wall, panes, and a roof of bent glass
  for(const[a,b,r]of[[-17.2,-6.2,1],[2.8,11.2,0]]){const n=Math.round((b-a)/1.12),P=[[13.05,4.45],[13.05,6.15],[12.75,6.75],[12.1,7.2],[11,7.5]],at=(i,j)=>[a+(b-a)*i/n,P[j][1],P[j][0]];o.box((a+b)/2,F2,12.95,b-a,.85,.2,W);
   for(let j=0;j<4;j++)o.quad(at(0,j),at(n,j),at(n,j+1),at(0,j+1),j?[.42,.55,.62]:[.24,.31,.35]);for(let i=0;i<=n;i++)for(let j=0;j<4;j++)o.bar(at(i,j),at(i,j+1),.04,TRIM,4);for(const j of[0,1,4])o.bar(at(0,j),at(n,j),.055,TRIM,4);for(const[x,g]of[[a,-1],[b,1]])for(let j=0;j<4;j++)o.quad([x,P[j][1],P[j][0]],[x,P[j+1][1],P[j+1][0]],[x,P[j+1][1],10.6],[x,P[j][1],10.6],[.30,.38,.42]);
   if(r)rail([a,13.35],[b,13.35],F2)}
  // past the glass, the open gallery, with a stair down to the porch
  rail([11.2,13.25],[19.1,13.25],F2);rail([19.1,10.7],[19.1,13.25],F2);for(const x of[11.4,15.2,19])o.box(x,F2,12.05,.22,7.3-F2,.22,TRIM);o.box(15.2,7.2,11.3,8.2,.22,1.8,TRIM,WOOD);for(const x of[12.8,17.4])shut(o,x,5.4,10.6,0,1,1.0,1.7);win(o,15.1,5.0,10.6,0,1,1.0,2.3,NAVY);
  for(let i=0;i<14;i++)o.box(10.2+i*.36,DECK+i*.2,11.4,.4,.08,1.0,TRIM);for(const z of[10.95,11.9]){o.bar([10,DECK+.9,z],[15.1,F2+.9,z],.04,TRIM,4);o.bar([10,DECK,z],[15.1,F2-.05,z],.09,TRIM,4)}
  // a walk on the roof before the dormers
  rail([2.9,12],[19.1,12],7.45);rail([-17,12],[-6.4,12],7.45);
  // dormers to both sides
  const dorm=(x,g,z,e,t,back,w=1.35)=>{const f=[z,back].sort((a,b)=>a-b);body(x-w,x+w,...f,e,W,W,7);roof(o,x-w,x+w,...f,e,t,W,RF,1,.22);win(o,x,(e+7.75)/2,z,0,g,1.25,e-8.0)};
  for(const x of[-13.3,-8.6,6.9,11.9,16.9])dorm(x,1,10.75,9.1,10.1,7);for(const x of[-14,-8.8])dorm(x,-1,2.3,8.9,9.9,6);
  // the middle: a gable with a fan light, four tall windows in a row, narrow ones with shutters beside them, the sign over the steps
  body(-6.2,2.8,6,13.35,8.0,W,W,F2-.3);roof(o,-6.2,2.8,6.6,13.35,8.0,10.35,W,RF,1,.4);for(const x of[-6,-3.9,.5,2.6])o.box(x,-1.2,13.15,.42,F2+1,.42,TRIM);for(const x of[-6.05,-4.05,.65,2.65])o.box(x,F2-.3,13.42,.32,4.6,.12,TRIM);o.box(-1.7,7.55,13.42,9.2,.3,.16,TRIM);
  for(let i=0;i<4;i++)win(o,-3.38+i*1.12,6.2,13.35,0,1,1.0,1.75);for(const x of[-5.05,1.65])shut(o,x,6.1,13.35,0,1,.62,1.7);
  for(let i=0;i<10;i++){const a=i/10*Math.PI,A=(i+1)/10*Math.PI,p=(t,q)=>[-1.7+q*Math.cos(t),8.35+.85*q*Math.sin(t),13.47];o.tri([-1.7,8.35,13.47],p(a,1.3),p(A,1.3),i%2?PANE:[.14,.18,.22]);o.bar(p(a,.2),p(a,1.3),.028,TRIM,3);o.bar(p(a,1.3),p(A,1.3),.055,TRIM,4)}
  o.box(-1.7,10.2,8.6,5.4,.2,3.4,W,WOOD);for(const[a,b]of[[[-4.4,6.9],[-4.4,10.3]],[[-4.4,10.3],[1,10.3]],[[1,10.3],[1,6.9]],[[1,6.9],[-4.4,6.9]]])rail(a,b,10.4);
  for(const x of[-3,-.4])win(o,x,DECK+1.25,10.68,0,1,1.7,2.4,[.10,.30,.42]);for(let i=0;i<5;i++)o.box(-1.7,-.6,13.6+i*.36,5.6,1.2-i*.17,.4,[.55,.53,.49],WOOD);for(const x of[-4.4,-1.7,1]){o.bar([x,1.6,13.5],[x,.95,15.3],.035,TRIM,4);o.bar([x,.0,15.3],[x,.95,15.3],.035,TRIM,4)}
  // red, white and blue bunting under the sign
  for(let k=0;k<3;k++)for(const[r,c]of[[.72,[.60,.07,.09]],[.5,[.86,.86,.84]],[.28,[.07,.12,.34]]])for(let i=0;i<6;i++){const a=Math.PI+i*Math.PI/6,b=a+Math.PI/6,X=-3.5+k*1.8;o.tri([X,3.35,13.5+.03*(1-r)],[X+r*Math.cos(a),3.35+r*Math.sin(a),13.5+.03*(1-r)],[X+r*Math.cos(b),3.35+r*Math.sin(b),13.5+.03*(1-r)],c)}
  // the building behind, a story higher, a long shed dormer toward the front and gables toward the town
  body(-6.3,16,-13,0,7.4);roof(o,-6.3,16,-13,0,7.4,10.9,W,RF);{const z=[-6.3,1.2],q=(x,i)=>[x,i?9.4:10.85,z[i]];o.box(3.1,7,-1.2,18.8,2.3,4.8,W,RF);o.quad(q(-6.35,0),q(12.6,0),q(12.6,1),q(-6.35,1),RF);for(const x of[-6.3,12.5]){o.tri(q(x,0),q(x,1),[x,7.2,1.2],W);o.tri(q(x,0),[x,7.2,1.2],[x,7.2,-6.3],W)}for(let i=0;i<7;i++)win(o,-4.6+i*2.6,8.5,1.2,0,1,1.1,.9)}
  body(-2.8,16,-15.4,-13,7.3,W,GRAY);rail([-2.8,-15.3],[15.9,-15.3],7.3);for(const x of[1,5.8,10.4])dorm(x,-1,-12.6,9.6,10.9,-7,1.7);for(let i=0;i<7;i++)for(const y of[1.75,5.4])shut(o,-1.4+i*2.65,y,-15.4,0,-1,1.0,1.6);
  for(const z of[-12,-8.7,-4.4,-1.2])for(const y of[1.75,5.4])shut(o,16,y,z,1,0,1.0,1.6);shut(o,16,8.7,-6.5,1,0,1.0,1.5);
  // the tower with its pointed roof, and what stands up beside it
  {const c=[-4.8,-10.9],E=(r,y,i)=>[c[0]+r*Math.cos((i+.5)*Math.PI/4),y,c[1]+r*Math.sin((i+.5)*Math.PI/4)];for(let i=0;i<8;i++){o.quad(E(2.3,-1.5,i),E(2.3,-1.5,i+1),E(2.3,9.7,i+1),E(2.3,9.7,i),W);o.quad(E(2.65,9.6,i),E(2.65,9.6,i+1),E(.9,11.2,i+1),E(.9,11.2,i),RF);o.quad(E(.7,11,i),E(.7,11,i+1),E(.7,11.7,i+1),E(.7,11.7,i),W);o.tri(E(.95,11.7,i),E(.95,11.7,i+1),[c[0],12.7,c[1]],[.30,.52,.44]);o.bar(E(2.65,9.6,i),E(2.65,9.6,i+1),.09,TRIM,4);const a=(i+1)*Math.PI/4,n=[Math.cos(a),Math.sin(a)];for(const y of[1.75,5.2,8.5])win(o,c[0]+n[0]*2.13,y,c[1]+n[1]*2.13,n[0],n[1],.95,1.6)}}
  body(-6.5,-5.2,-7.6,-6.3,11.9);
  // low parts on the parking side
  body(-9,-6.3,-14,-2.7,4.2,W,GRAY);body(-28.4,-8.8,-4.9,-2.7,4.3,W,GRAY);{const a=-28.4,b=-8.8;o.quad([a,4.35,-2.7],[b,4.35,-2.7],[b,2.3,-6.4],[a,2.3,-6.4],RF);for(let i=0;i<=8;i++)o.box(a+.1+i*(b-a-.2)/8,-1,-6.3,.18,3.25,.18,TRIM)}for(const x of[-27,-23.5,-20,-16.5])win(o,x,6.1,-2.7,0,-1,1.3,1.6);
  // the end on East Broadway: a balcony under the gable
  o.box(20,F2+3.4,6.5,1.7,.2,8.2,TRIM);rail([20.8,2.5],[20.8,10.5],F2+3.6);for(const z of[2.5,10.5])rail([19.2,z],[20.8,z],F2+3.6);for(const z of[3.2,6.5,9.8]){shut(o,19.2,1.95,z,1,0,1.1,1.7);shut(o,19.2,5.3,z,1,0,1.0,1.7)}win(o,19.2,8.5,6.5,1,0,1.1,1.7);
  // the mast on the lawn, with a yard for signal flags
  pole(o,6.5,24.5,13);o.bar([4.4,8.2,24.5],[8.6,8.2,24.5],.05,TRIM,4);for(const[g,F]of[[-1,[[.80,.62,.08],[.70,.08,.08],[.08,.14,.42]]],[1,[[.85,.85,.83],[.08,.14,.42],[.80,.62,.08]]]])F.forEach((c,i)=>o.box(6.5+g*(1.75-i*.45),7.1-i*1.15,24.5,.75,.62,.02,c));
  o.box(-1.7,3.72,13.5,4.55,1.26,.1,NAVY);L.push([o.done()]);board(L,10,-1.7,4.35,13.57,0,1,4.35,1.08,[.86,.86,.84])},
 // the marina's house on the pier: white below, a deck of weathered wood all around its upper floor, and a gambrel roof of cedar along the pier with three white dormers to each side. Place and size: aerial photograph. Heights: by eye, the laser survey is from before it was built
 House(L){const o=craft(1,1,10),C1=[.40,.25,.15],D=[.36,.30,.24],a=5.3;o.box(0,-.2,0,10.2,3.1,6.6,W,GRAY);o.box(0,2.85,0,13.6,.28,9.6,D,WOOD);
  const G=[[-3.5,3.1],[-3.4,4.2],[-2.35,6.3],[0,7.7],[2.35,6.3],[3.4,4.2],[3.5,3.1]];for(const x of[-a+.25,a-.25])for(let i=1;i<6;i++)o.tri([x,G[0][1],G[0][0]],[x,G[i][1],G[i][0]],[x,G[i+1][1],G[i+1][0]],W);
  for(let i=0;i<6;i++){const[b,c]=G[i],[d,e]=G[i+1],k=i===0||i===5?W:C1;o.quad([-a,c,b],[a,c,b],[a,e,d],[-a,e,d],k);if(k===C1)for(const x of[-a,a])o.bar([x,c,b],[x,e,d],.10,TRIM,4)}
  for(const g of[-1,1])for(const x of[-3.4,0,3.4]){const f=[g*3.45,g*1.2].sort((p,q)=>p-q);o.box(x,3.1,(f[0]+f[1])/2,1.7,2.95,f[1]-f[0],W);roof(o,x-.85,x+.85,...f,6.05,6.95,W,C1,1,.2);win(o,x,5.0,g*3.45,0,g,1.15,1.6)}
  for(const g of[-1,1]){for(const z of[-1.1,1.1])win(o,g*(a-.25),4.7,z,g,0,1.1,1.8);win(o,g*(a-.25),6.6,0,g,0,.8,.8);for(const z of[-2,.2])win(o,g*5.1,1.55,z,g,0,1.1,1.4)}for(const g of[-1,1])for(const x of[-3.8,-1.3,1.3,3.8])win(o,x,1.55,g*3.3,0,g,1.1,1.4);
  for(const x of[-6.6,-2.2,2.2,6.6])for(const z of[-4.6,4.6])o.box(x,-.1,z,.2,3,.2,D);for(const[p,q]of[[[-6.7,4.7],[6.7,4.7]],[[-6.7,-4.7],[6.7,-4.7]],[[-6.7,-4.7],[-6.7,4.7]],[[6.7,-2.6],[6.7,4.7]]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/1.7);for(let i=0;i<=n;i++)o.box(p[0]+(q[0]-p[0])*i/n,3.1,p[1]+(q[1]-p[1])*i/n,.12,1.1,.12,D);for(const h of[.3,.6,.9,1.12])o.bar([p[0],3.12+h,p[1]],[q[0],3.12+h,q[1]],h>1?.06:.035,D,4)}
  for(let i=0;i<14;i++)o.box(7.1+i*.27,2.65-i*.2,-3.7,.32,.07,1.3,D);for(const z of[-4.35,-3.05])o.bar([6.8,3.9,z],[10.7,1.1,z],.05,D,4).bar([6.8,2.8,z],[10.7,0,z],.1,D,4);pole(o,-8.2,2.5,10);L.push([o.done()]);board(L,11,0,2.1,4.78,0,1,3.4,.8,W)},
 // the shops between Danfords and East Broadway: roofs and heights measured in the state's laser survey of 2014, colors from aerial photographs. Doors and windows are guessed
 Shops(L){const o=craft(1,1,10),C=[.80,.79,.75],G=[.44,.45,.45],N=[.24,.25,.27];
  // three floors of stores with a steep gray roof to the street and five dormers in it
  o.box(1.8,-.8,37,13.6,7.9,17.4,W);o.quad([-5.1,7.1,45.8],[-5.1,7.1,28.3],[-5.1,9.6,28.3],[-5.1,9.6,45.8],W);for(const[z,g]of[[28.3,-1],[45.8,1]])for(const t of[[[-5.1,7.1],[8.7,7.1],[2.4,10.7]],[[-5.1,7.1],[2.4,10.7],[-5.1,9.6]]])o.tri([t[0][0],t[0][1],z],[t[1][0],t[1][1],z],[t[2][0],t[2][1],z],W);
  o.quad([8.95,6.9,46.1],[8.95,6.9,28],[2.4,10.8,28],[2.4,10.8,46.1],N).quad([-5.3,9.7,28],[-5.3,9.7,46.1],[2.4,10.8,46.1],[2.4,10.8,28],N);
  for(const z of[30.1,33.8,37.3,40.5,44.3]){o.box(6.3,7,z,4.4,1.9,1.9,W);roof(o,4.1,8.6,z-.95,z+.95,8.9,9.75,W,N,0,.18);win(o,8.5,8.05,z,1,0,1.05,1.3)}
  for(const z of[30.1,33.6,37.1,40.6,44.1]){for(const y of[2.0,5.1])win(o,8.6,y,z,1,0,y<3?2.6:1.3,y<3?2.1:1.6);for(const y of[1.7,4.7,7.8])win(o,-5.0,y,z,-1,0,1.3,1.6)}for(const x of[-3,.6,4.2])for(const y of[1.8,4.9])for(const g of[-1,1])win(o,x,y,37+g*8.7,0,g,1.2,1.6);
  o.quad([10.1,3.1,45.6],[10.1,3.1,28.5],[8.6,3.75,28.5],[8.6,3.75,45.6],[.20,.30,.42]);
  // the big flat roofed one in the middle, white, its upper floor set back on the harbor's side
  o.box(3,-.8,13.5,12,11.2,19.4,C,[.86,.86,.84]);o.box(-4.7,-.8,11.6,3.6,8.2,15.4,C,[.80,.80,.78]);o.box(10.4,-.8,13.5,3,7.9,19,C);o.quad([12.1,7,23.2],[12.1,7,3.8],[8.95,10,3.8],[8.95,10,23.2],G);for(const z of[3.8,23.2])o.tri([9,7,z],[11.9,7,z],[9,9.9,z],C);
  o.box(3,10.4,23.1,12,.5,.25,TRIM).box(3,10.4,3.9,12,.5,.25,TRIM).box(-2.9,10.4,13.5,.25,.5,19.4,TRIM);for(const[x,z]of[[1,9],[5,16],[2,19]])o.box(x,10.4,z,1.6,1.1,1.6,G);
  for(let i=0;i<5;i++){const z=5.9+i*3.8;win(o,11.9,1.9,z,1,0,2.8,2.2);win(o,11.9,5.2,z,1,0,1.5,1.6);if(i<4){win(o,-6.5,1.7,z,-1,0,1.5,1.9);win(o,-6.5,5,z,-1,0,1.4,1.6)}win(o,-3,8.9,z,-1,0,1.4,1.2)}for(const x of[-1,2.6,6.2])for(const y of[1.8,5,8.4])for(const[z,g]of[[3.8,-1],[23.2,1]])win(o,x,y,z,0,g,1.2,1.6);
  // the one with four dormers to each side, its gable to the street
  o.box(3.4,-.8,-7.8,19,8.2,13,W);roof(o,-6,12.9,-14.3,-1.3,7.4,11.5,W,G,0,.35);o.box(-7.5,-.8,-7.8,3,8.2,13,W,G);for(const x of[-2.9,1.2,5.6,9.9])for(const g of[-1,1]){const z=-7.8+g*4.2,q=[-7.8+g*1.6,-7.8+g*5.6].sort((a,b)=>a-b);o.box(x,7.6,(q[0]+q[1])/2,2,1.9,4,W);roof(o,x-1,x+1,...q,9.5,10.5,W,G,1,.2);win(o,x,8.7,-7.8+g*5.6,0,g,1.1,1.3)}
  o.box(3,7,-14,1.1,5.1,.9,[.48,.24,.18]);for(const x of[-4.6,-1.6,1.4,4.4,7.4,10.6])for(const y of[1.8,5])for(const[z,g]of[[-1.3,1],[-14.3,-1]])win(o,x,y,z,0,g,1.2,1.7);for(const z of[-12,-9.2,-6.4,-3.6]){win(o,12.9,1.9,z,1,0,2.1,2.2);win(o,12.9,5.2,z,1,0,1.2,1.6);win(o,-9,1.8,z,-1,0,1.4,1.8);win(o,-9,5,z,-1,0,1.2,1.6)}win(o,12.9,8.7,-7.8,1,0,1.3,1.5);
  // the low stores along the parking lot
  for(const[x,z,w,d,h,c]of[[-13.9,13.7,5.6,17.4,4.7,[.70,.70,.67]],[-14.3,-6.2,6.2,14.4,4.8,[.74,.71,.63]],[-12.1,38,5.6,18,4.4,[.66,.70,.72]]]){o.box(x,-.8,z,w,h+.8,d,c,G);o.box(x,h,z,w+.3,.32,d+.3,TRIM);const n=Math.round(d/3.4);for(let i=0;i<n;i++)for(const g of[-1,1])win(o,x+g*w/2,1.65,z-d/2+d*(i+.5)/n,g,0,2.1,1.9);for(const g of[-1,1]){win(o,x,1.65,z+g*d/2,0,g,2,1.8);o.quad(...(g>0?[[1,1],[1,-1],[0,-1],[0,1]]:[[1,-1],[1,1],[0,1],[0,-1]]).map(([a,b])=>[x+g*(w/2+a*1.1),3.35-a*.55,z+b*d/2]),[.36,.13,.13])}}
  L.push([o.done()])},
 // the long row up the street, gray roof, three cross gables. Measured the same way
 Row(L){const o=craft(1,1,10),G=[.44,.45,.45],C=[.82,.80,.74];o.box(-2.2,-1.2,.7,38.6,10.1,9,C);roof(o,-21.5,17.1,-3.6,5.2,8.9,11.0,C,G,0,.3);o.box(-13.4,-1.2,6.2,20.8,8.6,2.4,C,G);o.box(8.6,-1.2,6,9.4,8.6,2,C,G);for(const x of[-15,-1.4,11]){roof(o,x-2,x+2,.8,5.6,9.0,10.9,C,G,1,.25);o.box(x,8,4.2,4,1.05,2.8,C);win(o,x,9.5,5.6,0,1,1.1,1)}
  for(let i=0;i<11;i++){const x=-20+i*3.55,z=x<-3?7.4:x>4&&x<13.2?7:5.2;win(o,x,1.7,z,0,1,2.3,2);win(o,x,5.2,z,0,1,1.3,1.6);for(const y of[2,5.2])win(o,x,y,-3.8,0,-1,1.2,1.6)}for(const g of[-1,1])for(const z of[-1.5,2.5])for(const y of[2,5.2])win(o,-2.2+g*19.3,y,z,g,0,1.2,1.6);L.push([o.done()])},
 // the ferry's terminal: half a pyramid of brown roof with its high wall to the pier, a lower wing under one slope, a green roof on posts along the front. Roof: laser survey and aerial photograph. Walls: guessed, no picture of them was found
 Terminal(L){const o=craft(1,1,10),B=[.33,.26,.21],C=[.80,.77,.68],A=[.16,.40,.37],t0=[1,10.1,0],t1=[1,10.1,5.4],l0=[-12.9,6.1,-9.1],l1=[-12.9,6.1,5.4],r=[2,5.7,-9.1];o.box(-5.4,-.6,-1.8,14.4,6.8,14,C);o.quad(l0,l1,t1,t0,B).tri(r,l0,t0,B);o.tri([-12.6,6.1,5.2],[1,6.1,5.2],[1,10,5.2],C).quad([1.05,5,5.2],[1.05,5,-8.6],[1.05,10,0],[1.05,10,5.2],C).tri([1.05,5,-8.6],[1.9,5.6,-8.8],[1.05,10,0],C);
  o.box(0,-.6,7,3.8,8,3.8,C);roof(o,-1.9,1.9,5,8.9,7.4,8.9,C,B,1,.3);o.box(7.9,-.6,2.2,12.8,3.9,13.4,C);for(const z of[-4.4,8.8])o.tri([1.4,3.2,z],[14.3,3.2,z],[1.4,7.3,z],C);o.quad([14.7,3.15,9.2],[14.7,3.15,-4.8],[1.1,7.45,-4.8],[1.1,7.45,9.2],B);
  o.quad([-16.6,3.0,8.8],[9,3.0,13.8],[7,3.75,9],[-12.7,3.75,5.2],A).quad([-16.6,3,-1],[-16.6,3,8.8],[-12.7,3.75,5.2],[-12.7,3.75,-1],A);for(let i=0;i<=6;i++){const x=-16.3+25*i/6;o.box(x,-.4,8.5+4.9*i/6,.22,3.4,.22,TRIM)}for(const z of[-.8,4])o.box(-16.4,-.4,z,.22,3.4,.22,TRIM);
  for(const x of[-10.5,-7.3,-4.1]){win(o,x,1.55,5.2,0,1,2,2.1);win(o,x,5,5.2,0,1,1.5,1.3)}for(const x of[-11,-7.6,-4.2,-.8])for(const y of[1.6,4.5])win(o,x,y,-8.8,0,-1,1.5,1.5);for(const z of[-6.6,-3.2,.2,3.6])for(const y of[1.6,4.9])win(o,-12.6,y,z,-1,0,1.6,1.5);win(o,0,1.4,8.9,0,1,1.8,2.4);win(o,0,5.2,8.9,0,1,1.6,1.6);for(const x of[4,7.4,10.8])for(const[z,g]of[[8.9,1],[-4.5,-1]])win(o,x,1.5,z,0,g,1.9,1.7);for(const z of[-2.4,.7,3.8,6.9])win(o,14.3,1.4,z,1,0,1.7,1.5);L.push([o.done()])},
 // at the head of the ferry's eastern ramp: a booth and the little red and white lighthouse. Places: aerial photograph and laser survey; the lighthouse's height is by eye
 Light(L){const o=craft(1,1,10),R=[.62,.10,.09];
  o.box(5.9,2.6,-12,4.2,3.0,3.8,W);o.box(5.9,5.6,-12,4.8,.35,4.4,[.35,.36,.38]);win(o,5.9,4.3,-10.1,0,1,2.6,1.2);win(o,8,4.3,-12,1,0,2.2,1.2);win(o,3.8,4.3,-12,-1,0,2.2,1.2);
  const x=6.6,z=-19;for(const[a,b,p,q,k]of[[2.5,4.3,1.15,1.0,W],[4.3,5.7,1.0,.88,R],[5.7,7.1,.88,.76,W],[7.1,7.25,1.15,1.15,R],[7.25,8.3,.55,.55,PANE],[8.3,9.1,.8,.05,R]])o.bar([x,a,z],[x,b,z],p,k,12,q);for(let i=0;i<8;i++){const a=i*.7854;o.bar([x+1.08*Math.cos(a),7.25,z+1.08*Math.sin(a)],[x+1.08*Math.cos(a),7.95,z+1.08*Math.sin(a)],.025,IRON,4)}L.push([o.done()])},
 // a wooden sloop, half sunk in the gravel, that children climb on
 Playboat(L){const o=craft(1,1,10),H=[[-4.2,.15,.75],[-3,.95,.62],[-1,1.35,.55],[1.2,1.3,.58],[3,.8,.72],[4.4,.05,.95]];disc(o,.03,8.5,[.48,.42,.35],20);for(const g of[-1,1]){for(let i=0;i<5;i++){const[a,w,h]=H[i],[b,v,k]=H[i+1];o.quad([g*w*.8,-.4,a],[g*v*.8,-.4,b],[g*v,k,b],[g*w,h,a],OAK).quad([g*w,h,a],[g*v,k,b],[0,k-.02,b],[0,h-.02,a],WOOD);o.bar([g*w,h,a],[g*v,k,b],.05,OAK,4)}}o.bar([0,.3,1.1],[0,9.4,1.1],.13,OAK,8,.08).bar([0,1.5,1.0],[0,1.4,-3.8],.07,OAK,6);o.box(0,.4,-1.8,1.7,.3,2.6,GRAY);L.push([o.done()])}};
// the lettering, rows 4 to 7, 10 and 11
export const words=row=>{const F='Georgia,"Times New Roman",serif',R='#5c1111';row(4,R,'#efe9dc',`bold 104px ${F}`,'SHIPYARD BUILDING',0,40);row(-4,'','#efe9dc',`bold 112px ${F}`,'· 1917 ·',0,-66);row(5,R,'#efe9dc',`bold 150px ${F}`,'PORT JEFFERSON');row(6,R,'#efe9dc',`bold 150px ${F}`,'VILLAGE CENTER');row(7,'#121a33','#eef0ec',`bold 150px ${F}`,'MARINA',0,-30);row(-7,'','#eef0ec',`bold 52px ${F}`,'DANFORDS',0,82);row(10,'#f3f2ec','#17305f',`bold 158px ${F}`,'DANFORDS',0,-14);row(-10,'','#17305f',`bold 50px ${F}`,'HOTEL & MARINA',0,88);row(11,'#efeee8','#1b2a4a',`bold 170px ${F}`,'DANFORDS')};
// the plain blocks that stood in these places
export const GONE=[[47804.8,1436.4,2],[47814.7,1446.8,2],[47797.9,1463.1,2],[47787,1451.8,2],[47772.5,1466.1,2],[47784.1,1477.7,2],[47761.2,1486.5,2],[47746.4,1473.9,2],[47926.4,1370.9,2],[47699.9,1488.3,2],[47706.7,1509.7,2],[47737.2,1485.1,2],[47833.5,1418.3,3],[47930.8,1510.6,3],[47957.9,1548.4,2]];
