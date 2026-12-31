// The lights around Fishers Island: Race Rock on its round granite pier, the gray tower of Little Gull, the brick house on North Dumpling, and New London Ledge off the Thames River. The island's ferry is in craft.js.
// Places: NOAA's list of lights; North Dumpling from the public USGS aerial photograph, 28 m southeast of where the list has it. The look: public photographs of 2022 and before.
// Guesses: sizes read off those pictures; which way Race Rock's tower looks; the walls of New London Ledge, drawn from descriptions; North Dumpling's light is 19.6 m up, as the house says, not the 28.7 m of the list.
// Drawn by lighthouse.js. x right as seen from the front, z toward the one who looks, heights above high water less the foot given in TOWN.
import {craft} from './craft.js';
import {turn,disc,rail,win,lamp,PANE,IRON,TRIM,SLATE,W} from './lighthouse.js';
import {block} from './plum.js';
const PALE=[.58,.57,.54],PIER=[.45,.40,.34],DECKS=[.42,.27,.22],TIN=[.70,.71,.72],BRICK=[.46,.20,.15],GRAY=[.40,.36,.31],WHITE=[.90,.90,.88],SHINGLE=[.30,.31,.34],RUSTY=[.32,.18,.13],CONC=[.60,.58,.54];
export const TOWN=[['Race Rock',-38090.6,34257.5,0,[.85,-.53]],['Little Gull',-33066.9,30136,6.6,[.1,1]],['North Dumpling',-40445,39176.2,7,[-.707,.707]],['Ledge',-35540.4,41186.4,0,[0,-1]]];
export const FAR=TOWN.map(q=>q[0]);
export const GONE=[[-40445,39176,22]];
// stone in the water around them, from the middle of each: x west, z north, width, top
export const ROCKS=[[-38090.6,34257.5,[[-12,5,-12,-7],[-12,-7,-3,-14],[-3,-14,8,-12],[8,-12,13,-3],[13,-3,10,9],[10,9,-2,14],[-2,14,-12,5]],7,2.0],[-38090.6,34257.5,[[-2,14,-5,27],[-5,27,-4,41]],7,1.6],
 [-33066.9,30136,[[64,30,34,44],[34,44,-23,50],[-23,50,-30,17],[-30,17,-17,-27],[-17,-27,30,-54],[30,-54,60,-34],[60,-34,70,0],[70,0,64,30]],5,1.3],[-35540.4,41186.4,[[-3,0,3,0]],19,1.5]];
export const LAMPS=[[-40427.2,39198.3,-40445,39176.2,19.6]];      // a light that moves: from, to, height
const Q=(...a)=>a.map(([x,z])=>[x,z]),rect=(a,b,c,d)=>Q([a,c],[b,c],[b,d],[a,d]);
// a roof with steep sides over a rectangle and a low cap on top
const steep=(o,[a,b,c,d],y,h,q,k,cap=k,up=.5)=>{const A=[[a,c],[b,c],[b,d],[a,d]],B=[[a+q,c+q],[b-q,c+q],[b-q,d-q],[a+q,d-q]],m=[(a+b)/2,(c+d)/2];for(let i=0;i<4;i++){const j=(i+1)%4;o.quad([A[j][0],y,A[j][1]],[A[i][0],y,A[i][1]],[B[i][0],y+h,B[i][1]],[B[j][0],y+h,B[j][1]],k);o.tri([B[j][0],y+h,B[j][1]],[B[i][0],y+h,B[i][1]],[m[0],y+h+up,m[1]],cap)}};
// a dormer in front of such a roof
const dormer=(o,x,y,z,nx,nz,w=1.3,h=2)=>{o.box(x-nx*.5,y-h/2,z-nz*.5,nx?1.1:w,h,nx?w:1.1,WHITE,SHINGLE);win(o,x+nx*.07,y,z+nz*.07,nx,nz,w*.55,h*.68,WHITE)};
export const DRAW={
 // granite of 1878: a house with clipped gables, ridge across, and a square tower with cut corners in front of it. Light 20.4 m up
 'Race Rock'(L){const s=craft(1,1,10),o=craft(1,1,10),d=craft(1,1,10),y=8.2,e=13.1,r=17.2,c=14.9,hx=4.6,a=-4.9,b=2.9,m=(a+b)/2;
  turn(d,[[-5,8.9],[y-.9,8.1],[y-.85,8.45],[y,8.5]],PIER,28);L.push([d.done(),1]);disc(o,y,8.5,DECKS,28);rail(o,y,8.25,26,0,0,1.05,RUSTY);
  // walls, the ends cut off under the small slopes
  for(const g of[-1,1]){s.quad([g*hx,y,a],[g*hx,y,b],[g*hx,e,b],[g*hx,e,a],PALE);const w=(b-a)/2*(1-(c-e)/(r-e));s.quad([g*hx,e,a],[g*hx,e,b],[g*hx,c,m+w],[g*hx,c,m-w],PALE)}
  s.quad([-hx,y,b],[hx,y,b],[hx,e,b],[-hx,e,b],PALE).quad([hx,y,a],[-hx,y,a],[-hx,e,a],[hx,e,a],PALE);
  const O=.55,k=(r-e)/((b-a)/2),X=hx+O,wc=(b-a)/2*(1-(c-e)/(r-e)),R=hx-1.9;for(const g of[-1,1]){const z=v=>m+g*v,H=(b-a)/2;o.quad([-X,e-O*k,z(H+O)],[X,e-O*k,z(H+O)],[X,c+.05,z(wc)],[-X,c+.05,z(wc)],TIN).quad([-X,c+.05,z(wc)],[X,c+.05,z(wc)],[R,r+.05,z(0)],[-R,r+.05,z(0)],TIN);o.tri([g*X,c+.05,m-wc],[g*X,c+.05,m+wc],[g*R,r+.05,m],TIN);o.bar([-X,e-O*k,z(H+O)],[X,e-O*k,z(H+O)],.09,PALE,4)}
  for(const g of[-1,1]){for(const z of[m-1.7,m+1.7])for(const h of[y+1.9,y+4.8])win(o,g*hx,h,z,g,0,.85,1.6,WHITE);for(const x of[-2.2,2.2])win(o,x,y+3.5,a,0,-1,.85,1.6,WHITE);win(o,g*3.3,y+1.9,b,0,1,.85,1.6,WHITE);o.box(g*(hx-1.6),r-2.2,m-.9,.9,3.6,.9,BRICK)}
  // the tower, light 1.8 m over the gallery
  const T=[[-1.55,3.95],[-1.1,4.4],[1.1,4.4],[1.55,3.95],[1.55,1.2],[-1.55,1.2]],t=18.1;T.forEach((p,i)=>{const q=T[(i+1)%6];s.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],t,q[1]],[p[0],t,p[1]],PALE)});s.house(y,5.2,[2,2,1.5,4.7],[1.75,1.75,1.5,4.5],PALE,PALE);L.push([s.done(),1]);
  for(const h of[y+2,y+4.9,y+7.9]){win(o,0,h,h<14?4.68:4.4,0,1,.7,1.6,WHITE)}for(const g of[-1,1])win(o,g*1.55,y+7.9,2.9,g,0,.7,1.6,WHITE);
  o.house(t-.4,.6,[1.65,1.65,1.1,4.5],[2.3,2.3,.5,5.1],IRON,RUSTY);for(const[p,q]of[[[-2.2,5],[2.2,5]],[[2.2,5],[2.2,.6]],[[2.2,.6],[-2.2,.6]],[[-2.2,.6],[-2.2,5]]]){for(const h of[.55,1.1])o.bar([p[0],t+.2+h,p[1]],[q[0],t+.2+h,q[1]],.03,WHITE,3);for(let i=0;i<4;i++){const x=p[0]+(q[0]-p[0])*i/4,z=p[1]+(q[1]-p[1])*i/4;o.bar([x,t+.2,z],[x,t+1.3,z],.035,WHITE,3)}}
  turn(o,[[t+.2,1.2],[t+1.35,1.2]],[.62,.50,.30],8,0,2.8);o.bar([1.9,t+.2,2.8],[1.9,t+4.6,2.8],.05,IRON,4).box(1.9,t+4.4,2.8,.25,.6,.25,IRON);
  // two panels for the sun, a horn, stairs down to the rocks
  for(const x of[1.4,3.1])o.quad([x-.7,y+.1,5.9],[x+.7,y+.1,5.9],[x+.7,y+2.6,5.1],[x-.7,y+2.6,5.1],[.13,.15,.24]);o.bar([-5.6,y,3.4],[-5.6,y+2.3,3.4],.32,WHITE,8);for(const q of[-.5,.5])o.bar([-8.4,y,-1+q],[-12.2,2.2,-1+q],.08,IRON,4);for(let i=0;i<13;i++)o.box(-8.6-i*.28,y-.3-i*.44,-1,.3,.05,1,IRON);
  L.push([o.done()]);lamp(L,0,t+1.35,2.8,1.15,1.6,8,WHITE)},
 // gray granite of 1868, rough, on what is left of the round wall. Light 27.7 m up, 21.1 over the wall
 'Little Gull'(L,H){const s=craft(1,1,10),o=craft(1,1,10),g=H-3.4;turn(s,[[-.1,2.75],[g-1.2,1.95]],GRAY,18);turn(s,[[g-1.2,2.0],[g-.9,2.25],[g-.35,2.35],[g-.3,2.7],[g,2.75]],GRAY,18);L.push([s.done(),1]);
  const w=craft(1,1,10);turn(w,[[-5,11.6],[.1,11.1]],[.66,.63,.57],26);L.push([w.done(),1]);disc(o,.1,11.1,[.55,.53,.46],26);
  disc(o,g,2.75,IRON,18);rail(o,g,2.62,16);turn(o,[[g,1.6],[g+2.2,1.55],[g+2.25,1.95],[g+2.35,1.95]],RUSTY,12);disc(o,g+2.35,1.95,IRON,12);rail(o,g+2.35,1.85,12,0,0,.9);
  for(const[y,z]of[[5.5,2.53],[g-3.4,2.10]]){win(o,0,y,z,0,1,.8,1.4,GRAY);win(o,z,y+2.4-(y>9?2.4:0),0,1,0,.8,1.4,GRAY)}o.box(0,.1,2.7,1.4,2.4,.5,GRAY);o.box(0,.1,2.97,.9,2,.06,IRON);
  o.box(-6.2,.1,1,3.2,2.7,2.6,WHITE);for(const x of[-4.2,-2.9])for(const z of[1.6,3])o.bar([x,.1,z],[x,3.2,z],.08,IRON,4);o.box(-3.55,3.2,2.3,1.6,.12,1.7,IRON);for(let i=0;i<9;i++){const a=2.2+i*.5,q=11.8+i%3*1.3;o.box(Math.cos(a)*q,-6.6+i%2*.4,Math.sin(a)*q,1.4+i%3*.5,2.2,1.5,[.70,.67,.60])}
  L.push([o.done()]);lamp(L,0,g+2.35,0,1.5,2.4,12,RUSTY)},
 // the house of 1871: brick below, slate above, the tower in the middle of the front, a long low wing of glass and brick to the northwest
 'North Dumpling'(L){const b=craft(1,1,10),o=craft(1,1,10),s=craft(1,1,10),B=(a,c,p,q)=>b.box((a+c)/2,.9,(p+q)/2,c-a,2.9,q-p,BRICK);
  B(-9,-.0001,-7.2,0);B(0,7.4,-8,-.2);block(s,rect(-9.05,7.45,-8.05,.05),.55,[.62,.60,.56],CONC,-3);const oct=(r,z)=>[...Array(8)].map((_,i)=>{const a=.3927+i*.7854;return[r*Math.cos(a),z+r*Math.sin(a)]});turn(b,[[.9,1.9],[3.8,1.9]],BRICK,8,0,-.1,.3927);turn(s,[[-3,1.96],[.9,1.96]],[.62,.60,.56],8,0,-.1,.3927);
  o.house(3.75,.75,[8.2,8.2,-8.2,.1],[8.7,8.7,-8.6,.5],WHITE,WHITE).shift(-.8);turn(o,[[3.75,2.05],[4.5,2.5],[4.55,2.5]],WHITE,8,0,-.1,.3927);disc(o,4.52,2.5,WHITE,8,0,-.1,.3927);
  steep(o,[-9,-4.2,-7,.1],4.5,2.4,.5,SHINGLE,TIN,.2);steep(o,[-4.4,7.7,-8.2,.1],4.5,2.8,.9,SHINGLE,WHITE,.6);turn(o,[[4.5,2.05],[7.4,1.9],[8.4,1.72],[9.8,1.72]],(j,i)=>i>1?[.11,.12,.14]:SHINGLE,8,0,-.1,.3927);
  // gallery and lantern: white, eight sides, a flat roof like a tent
  turn(o,[[9.7,1.75],[10.2,2.45],[10.35,2.45]],WHITE,8,0,-.1,.3927);disc(o,10.35,2.45,WHITE,8,0,-.1,.3927);rail(o,10.35,2.4,16,0,-.1,.95,WHITE);turn(o,[[10.35,1.68],[11.5,1.68]],WHITE,8,0,-.1,.3927);turn(o,[[13.0,1.68],[13.2,1.95],[13.25,1.95],[14.0,.25]],WHITE,8,0,-.1,.3927);for(let i=0;i<8;i++){const a=.3927+i*.7854;o.bar([1.6*Math.cos(a),11.4,-.1+1.6*Math.sin(a)],[1.6*Math.cos(a),13.1,-.1+1.6*Math.sin(a)],.17,WHITE,4)}o.bar([0,13.9,-.1],[0,14.9,-.1],.17,IRON,6);
  {const g=craft(1,1,10);turn(g,[[11.45,1.5],[13.05,1.5]],[.45,.55,.60],8,0,-.1,.3927);L.push([g.done(),3])}
  win(o,0,2.5,1.66,0,1,.8,1.6,WHITE);win(o,0,9.1,1.5,0,1,.6,1.0,WHITE);dormer(o,0,5.65,1.75,0,1,1.1,1.8);dormer(o,-7.6,5.65,.15,0,1,1.6,1.9);dormer(o,-2.75,5.65,-.05,0,1,1.1,1.8);dormer(o,3.2,5.65,-.05,0,1,1.3,1.9);dormer(o,-8.8,5.65,-3.5,-1,0,1.2,1.8);dormer(o,7.3,5.65,-3,1,0,1.2,1.8);for(const x of[-6,-1.5,3.5])dormer(o,x,5.65,x<-4?-6.8:-7.9,0,-1,1.2,1.8);
  win(o,-7.4,2.6,0,0,1,.75,1.2,WHITE);o.box(-5.5,.9,.05,.95,2.2,.1,WHITE);win(o,-5.5,2.4,.1,0,1,.4,.7,WHITE);win(o,-3.1,2.5,0,0,1,.85,1.6,WHITE);win(o,3.2,2.5,-.2,0,1,.85,1.6,WHITE);for(const x of[-6,-2,3])win(o,x,2.5,x<0?-7.2:-8,0,-1,.85,1.6,WHITE);win(o,-9,2.5,-3.5,-1,0,.85,1.6,WHITE);
  b.box(6.3,4,-1.5,.95,5.4,.95,BRICK);o.box(6.3,9.35,-1.5,1.25,.3,1.25,[.50,.45,.36]);
  // the wing: north along the slope, so at half a right angle to the house
  const P=(...a)=>a.map(([u,v])=>{const X=-(u-485)*.1127,Z=-(v-535)*.1127;return[X*.707+Z*.707,-X*.707+Z*.707]}),w=P([378,335],[470,330],[478,470],[400,500]);block(b,w,3.1,BRICK,TIN);{const c=P([370,328],[478,322],[488,480],[392,512]);let n=c.length;c.forEach((p,i)=>{const q=c[(i+1)%n];for(const[y,h]of[[3.1,.7]])o.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+h,q[1]],[p[0],y+h,p[1]],WHITE)});o.quad(...c.map(p=>[p[0],3.8,p[1]]),TIN);
   for(const[i,m]of[[1,4],[3,4],[0,2]]){const p=w[i],q=w[(i+1)%4],l=Math.hypot(q[0]-p[0],q[1]-p[1]),cx=w.reduce((a,p)=>a+p[0]/4,0),cz=w.reduce((a,p)=>a+p[1]/4,0);let nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;if((p[0]-cx)*nx+(p[1]-cz)*nz<0){nx=-nx;nz=-nz}for(let j=0;j<m;j++){const t=(j+.5)/m;win(o,p[0]+(q[0]-p[0])*t,1.7,p[1]+(q[1]-p[1])*t,nx,nz,2.3,2.0,WHITE)}}}
  // the deck in front of it with its white rail
  o.box(10.6,.3,1.2,6.4,.25,3,[.62,.60,.56]);for(const[p,q]of[[[7.4,2.6],[13.8,2.6]],[[13.8,2.6],[13.8,-.2]]]){for(const h of[.55,1.0])o.bar([p[0],.5+h,p[1]],[q[0],.5+h,q[1]],.06,WHITE,4);for(let i=0;i<=4;i++){const x=p[0]+(q[0]-p[0])*i/4,z=p[1]+(q[1]-p[1])*i/4;o.bar([x,-3,z],[x,1.5,z],.07,WHITE,4)}}
  L.push([b.done(),5],[s.done(),1],[o.done()])},
 // New London Ledge of 1909: a square brick house of three floors with a steep slate roof on a concrete pier in the sound. Light 17.7 m up
 'Ledge'(L,H){const b=craft(1,1,10),o=craft(1,1,10),y=5.2,w=7.3,t=H-1.0;block(o,rect(-12.5,12.5,-12.5,12.5),y-.35,CONC,[.55,.53,.49],-8);b.box(0,y,0,w*2,6.4,w*2,BRICK);o.box(0,y,0,w*2+.25,.9,w*2+.25,PALE);o.box(0,y+6.4,0,w*2+1,.5,w*2+1,WHITE);steep(o,[-w-.2,w+.2,-w-.2,w+.2],y+6.9,2.9,1.0,SHINGLE,SHINGLE,.7);
  for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]]){for(const a of[-5,-1.7,1.7,5]){for(const h of[y+2,y+5])win(o,nx*w-nz*a,h,nz*w+nx*a,nx,nz,1,1.7,WHITE);const q=w-.3;dormer(o,nx*q-nz*a,y+8.1,nz*q+nx*a,nx,nz,1.3,1.9)}for(const g of[-1,1]){const p=[nx*w-nz*g*w,nz*w+nx*g*w];o.bar([p[0],y,p[1]],[p[0],y+6.4,p[1]],.35,PALE,4)}}
  o.box(0,y,w+.1,1.8,2.7,.3,PALE);o.box(0,y,w+.28,1.1,2.2,.06,IRON);turn(o,[[y+9.6,1.75],[t-.1,1.75],[t,2.3]],WHITE,8);disc(o,t,2.3,IRON,8);rail(o,t,2.2,8);for(let i=0;i<4;i++){const p=[[-12.2,-12.2],[12.2,-12.2],[12.2,12.2],[-12.2,12.2]],a=p[i],c=p[(i+1)%4];for(const h of[.55,1.1])o.bar([a[0],y+h,a[1]],[c[0],y+h,c[1]],.035,IRON,3);for(let j=0;j<9;j++){const x=a[0]+(c[0]-a[0])*j/9,z=a[1]+(c[1]-a[1])*j/9;o.bar([x,y,z],[x,y+1.1,z],.035,IRON,3)}}
  o.bar([-12.7,-2,2],[-12.7,y,2],.07,IRON,3).bar([-12.7,-2,2.7],[-12.7,y,2.7],.07,IRON,3);L.push([b.done(),5],[o.done()]);lamp(L,0,t,0,1.3,1.8,10)}};
