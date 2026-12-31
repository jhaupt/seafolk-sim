// What people know New Suffolk by: the shipyard on Schoolhouse Creek, with the red-roofed barn on its piles, the white shed and the blue boat lift, and the old Galley Ho on the village waterfront.
// Footprints, heights and roof lines, and where the lift stood that day: measured in the USGS laser survey of 2024. Look of the yard: public photographs from the air and from the creek. The Galley Ho's bay side: a public photograph; its other sides,
// the two buildings north of it, the cars, the boats ashore and every window that is not on the creek or the bay are guesses.
// Drawn by lighthouse.js like Greenport's. Local meters: z the way the front looks, x to the right as seen from the front, y above the foot.
import {craft} from './craft.js';
import {car} from './cars.js';
import {win,W,TRIM} from './lighthouse.js';
import {roof} from './portjeff.js';
const RUST=[.40,.15,.12],CLAP=[.68,.70,.72],GRAY=[.25,.26,.27],TIN=[.80,.80,.77],SIDING=[.54,.58,.62],WOOD=[.42,.38,.33],DOOR=[.60,.62,.64],BROWN=[.24,.20,.17],BLUE=[.13,.28,.42],TIRE=[.06,.06,.06],SHINGLE=[.62,.63,.62],HULL=[.84,.84,.82],BOTTOM=[.14,.17,.27],COVER=[[.80,.82,.84],[.17,.28,.50],[.80,.82,.84]];
export const TOWN=[['Newsuffolkyard',-2089.7,6628.6,2.0,[-.08,-.997]],['Galleyho',-2433,6339.4,2.5,[-.999,.04]],['Newsuffolkshed',-2446.4,6370.6,1.7,[-.999,.04]],['Newsuffolklong',-2391.5,6383.7,1.75,[-.08,-.997]]];
// a boat ashore on stands: length l, its bow toward the heading a
const ashore=(o,x,z,a,l,k)=>{const s=Math.sin(a),c=Math.cos(a),P=(t,w,y)=>[x+s*t*l+c*w*l,y,z+c*t*l-s*w*l],R=[[-.5,.15,1.75],[-.2,.17,1.75],[.15,.15,1.85],[.38,.07,1.98],[.5,.005,2.08]];
 for(let i=1;i<R.length;i++){const[t,w,h]=R[i-1],[T,V,H]=R[i];for(const g of[-1,1]){o.quad(P(t,g*w,h),P(T,g*V,H),P(T,g*V*.8,1.15),P(t,g*w*.86,1.05),HULL).quad(P(t,g*w*.86,1.05),P(T,g*V*.8,1.15),P(T,0,.62),P(t,0,.5),BOTTOM).quad(P(t,g*w,h),P(T,g*V,H),P(T,0,H+.62*(1-i*.2)),P(t,0,h+.62*(1.2-i*.2)),k)}}
 o.quad(P(-.5,-.15,1.75),P(-.5,.15,1.75),P(-.5,.129,1.05),P(-.5,-.129,1.05),HULL).tri(P(-.5,-.129,1.05),P(-.5,.129,1.05),P(-.5,0,.5),BOTTOM).tri(P(-.5,-.15,1.75),P(-.5,.15,1.75),P(-.5,0,2.37),k);
 for(const t of[-.3,.2]){o.box(P(t,0,0)[0],0,P(t,0,0)[2],.4,.55,.4,WOOD);for(const g of[-1,1])o.bar(P(t,g*.24,0),P(t,g*.14,1.1),.04,BLUE,4)}};
export const DRAW={
 // the front is the creek side, to the south
 Newsuffolkyard(L){const o=craft(1,1,10);
  {// the barn: a bent roof of rusty tin, pale boards, a beam for a hoist over the door in the gable
   const x0=10.2,b0=7.9,b1=23.7,R=[[5.75,3.65],[4.4,5.05],[2.95,6.5],[0,7.85]];o.box(x0,-.9,(b0+b1)/2,11,4.8,b1-b0,CLAP,CLAP);
   for(const g of[-1,1]){for(let i=1;i<R.length;i++){const[a,y]=R[i-1],[A,Y]=R[i];o.quad([x0+g*a,y+.08,b0-.35],[x0+g*a,y+.08,b1+.35],[x0+g*A,Y+.08,b1+.35],[x0+g*A,Y+.08,b0-.35],RUST);for(const z of[b0,b1])o.quad([x0+g*Math.min(a,5.5),Math.max(y,3.8),z],[x0,Math.max(y,3.8),z],[x0,Y,z],[x0+g*A,Y,z],CLAP);for(const z of[b0-.35,b1+.35])o.bar([x0+g*a,y,z],[x0+g*A,Y,z],.09,TRIM,4)}}
   o.box(x0,.05,b1+.04,3.4,3.2,.08,DOOR);for(const x of[-1.7,0,1.7])o.box(x0+x,.05,b1+.09,.1,3.2,.05,CLAP);win(o,x0,5.3,b1,0,1,.8,1.3);o.box(x0,7.45,b1+.7,.18,.22,1.5,WOOD);for(let i=0;i<4;i++)win(o,x0+5.5,1.9,b0+2.4+i*3.6,1,0,1.5,1.3);o.box(x0-2.2,6.9,b0+3,.6,1.5,.6,[.36,.17,.13]);
   o.box(3.8,-.4,13.2,1.8,2.9,9,CLAP,GRAY)}
  // the low part beside it, over the water
  o.box(-.4,-.3,19.9,10.1,3.35,6.6,CLAP,CLAP);roof(o,-5.5,4.65,16.6,23.2,3.05,4.25,CLAP,GRAY,0,.25);win(o,-3.2,1.75,23.2,0,1,1.9,1.2);win(o,.6,1.9,23.2,0,1,.7,.6);win(o,2.9,1.8,23.2,0,1,.8,.8);win(o,-5.5,1.7,19.9,-1,0,.9,1.2);
  // the walk along the water on its piles
  o.box(3.5,-.16,24.6,27,.16,2.1,WOOD);for(let i=0;i<10;i++){const x=-9.6+i*2.9;o.bar([x,-2.6,25.5],[x,i%3?.05:1.1,25.5],.15,WOOD,6);o.bar([x,-2.6,23.4],[x,-.1,23.4],.15,WOOD,6)}
  // the big shed, of ribbed steel, with its lean-to
  {const x=1.1,z=-14.1,a=13.85,b=7.15;o.box(x,-.6,z,2*a,9.65,2*b,SIDING,SIDING);roof(o,x-a,x+a,z-b,z+b,9.05,10.75,SIDING,TIN,0,.25);for(const g of[-1,1])for(let i=0;i<=18;i++)o.box(x-a+2*a*i/18,0,z+g*(b+.02),.07,9,.05,CLAP);for(let i=0;i<4;i++)win(o,x-9.5+i*6.2,1.8,z+b,0,1,1.3,.6);
   o.box(x+a+.04,0,z,.08,7.2,7,TIN);for(let i=1;i<6;i++)o.box(x+a+.09,i*1.2,z,.04,.06,7,DOOR);o.box(-6.2,-.5,-24.4,10.9,5.6,6.3,SIDING,TIN)}
  // the workshop with its row of doors, and the smaller piece at the road
  o.box(-27.7,-.6,5.5,18.8,5.1,10.2,[.50,.50,.49],GRAY);for(let i=0;i<4;i++){const x=-33.6+i*4.5;o.box(x,0,10.64,3.7,3.3,.08,TRIM);for(let r=0;r<3;r++)for(let c=0;c<4;c++)o.box(x-1.35+c*.9,.4+r*1.0,10.7,.74,.7,.05,r<1?TRIM:[.14,.18,.21])}
  o.box(-41.1,-.6,8.1,6.6,3.6,9,[.50,.50,.49]);roof(o,-44.4,-37.8,3.6,12.6,3,3.8,[.50,.50,.49],GRAY,1,.25);win(o,-41.1,1.5,12.6,0,1,1.2,1.1);
  // the house in the yard
  o.box(-38.1,-.6,-12.1,10.5,5.2,8.2,BROWN);roof(o,-43.35,-32.85,-16.2,-8,4.6,7,BROWN,GRAY,0,.45);o.box(-34.4,4.4,-10.5,3,1.9,4.4,BROWN,GRAY);o.box(-40.4,-.6,-6.4,5.4,3.7,3.2,BROWN,GRAY);for(const x of[-41,-38,-35.4])win(o,x,3.4,-8,0,1,.9,1.3);win(o,-32.85,1.6,-12,1,0,1,1.4);win(o,-40.4,1.5,-4.8,0,1,1.6,1.2);
  // the boat lift: two frames on wheels, open toward the water so that a mast can pass
  {const x=20.2,z=9.6,w=3.2,l=3.7,h=5.9;for(const g of[-1,1]){for(const e of[-1,1]){o.box(x+g*w,.75,z+e*l,.36,h-.75,.36,BLUE);o.bar([x+g*w-.2,.62,z+e*l],[x+g*w+.2,.62,z+e*l],.62,TIRE,12);o.bar([x+g*w,1.0,z+e*l],[x+g*w,1.9,z+e*(l-.9)],.09,BLUE,5)}o.box(x+g*w,1.0,z,.3,.4,2*l,BLUE).box(x+g*w,h-.25,z,.34,.5,2*l+.5,BLUE);for(const e of[-.55,.55]){o.bar([x+g*w*.86,h,z+e*l],[x+g*w*.72,1.1,z+e*l],.025,TIRE,3)}}
   o.box(x,h+.2,z-l,2*w+.4,.5,.45,BLUE);o.box(x+w+.05,1.4,z+.3,.7,1.1,1.8,BLUE);for(const e of[-.55,.55])for(let i=0;i<6;i++){const q=t=>[x+w*.72*Math.cos(Math.PI*(1+t/6)),1.1+.75*Math.sin(Math.PI*(1+t/6)),z+e*l];o.bar(q(i),q(i+1),.05,COVER[0],4)}}
  [[-10,-1.4,1.62,9.5,0],[-1.8,5.6,1.6,6.5,2],[30,14,.12,8.5,1],[26,-24,1.35,10.5,0],[-24,-24,1.5,7,2],[31,-10,1.4,9,1]].forEach(([x,z,a,l,k])=>ashore(o,x,z,a,l,COVER[k]));let n=1500;for(const[x,z,a]of[[-29.4,-14,1.6],[-29.4,-10.6,1.6],[-29.4,-7.2,-1.55],[-12,3.6,.3],[36,1,1.5],[36,5.4,1.5]])car(o,x,0,z,a,++n);L.push([o.done()])},
 // the front is the bay side: a row of big windows under a long roof, a porch, the grass before it
 Galleyho(L){const o=craft(1,1,10),F=.95;o.box(0,-.6,0,16.4,4.5,8.6,SHINGLE);roof(o,-8.2,8.2,-4.3,4.3,3.8,7.4,SHINGLE,GRAY,0,.4);
  o.box(10.9,-.6,-1.8,5.4,5.4,6.8,SHINGLE,GRAY).box(15.2,-.6,-2,3.2,3.6,6,SHINGLE,GRAY);o.box(-11.6,-.6,.15,6.8,4.4,8.3,SHINGLE);roof(o,-15,-8.2,-4,4.3,3.6,5.2,SHINGLE,GRAY,0,.35);
  o.box(-2.9,F-.16,6.75,21.2,.16,4.9,WOOD);for(let i=0;i<8;i++)for(const z of[5,9])o.box(-13+i*2.9,-.6,z,.16,F+.4,.16,WOOD);
  for(let i=0;i<=8;i++){const x=-13.5+i*2.65;if(i!==4&&i!==5)o.box(x,F,9.1,.1,1,.1,WOOD)}for(const[a,b]of[[-13.5,-5.55],[2.4,7.7]])for(const y of[.35,.68,1])o.bar([a,F+y,9.1],[b,F+y,9.1],.03,WOOD,4);for(const x of[-13.5,7.7])for(const y of[.35,.68,1])o.bar([x,F+y,4.5],[x,F+y,9.1],.03,WOOD,4);for(let i=0;i<4;i++)o.box(-1.6,-.4,9.4+i*.32,3.6,F+.2-i*.24,.32,WOOD);
  for(const x of[-6.9,-4.5,-2.1,3.4,5.8]){win(o,x,2.45,4.3,0,1,2.0,1.35);win(o,x,3.4,4.3,0,1,2.0,.35)}win(o,.7,1.95,4.3,0,1,1.6,2);for(const x of[-13,-10.4])win(o,x,2.3,4.3,0,1,1.3,1.3);for(const x of[-12,-6,-2,2,6])win(o,x,2.2,x<-9?-4:-4.3,0,-1,1,1.3);win(o,-15,2.2,0,-1,0,1.4,1.3);win(o,11,2.3,1.6,0,1,1.4,1.3);for(const x of[10,12])o.box(x,4.8,-2,1.1,.9,1.2,TIN);L.push([o.done()])},
 Newsuffolkshed(L){const q=craft(1,1,10);q.box(0,-.6,0,17.2,3.6,10.7,W);for(const g of[-1,1]){q.quad([g*8.9,2.95,-5.65],[g*8.9,2.95,5.65],[0,4.55,5.65],[0,4.55,-5.65],[.56,.60,.62]);q.tri([-8.6,3,g*5.35],[8.6,3,g*5.35],[0,4.45,g*5.35],W);q.bar([g*8.9,2.88,g*5.65],[0,4.48,g*5.65],.08,TRIM,4);q.bar([-g*8.9,2.88,g*5.65],[0,4.48,g*5.65],.08,TRIM,4)}
  for(const x of[-5,5])win(q,x,1.6,5.35,0,1,1.4,1.1);q.box(0,0,5.39,3,2.5,.08,DOOR);L.push([q.done()])},
 Newsuffolklong(L){const o=craft(1,1,10);o.box(0,-.6,0,31.2,3.7,6.5,SHINGLE);roof(o,-15.6,15.6,-3.25,3.25,3.05,4.4,SHINGLE,GRAY,0,.3);for(let i=0;i<8;i++)i===3?o.box(-13+i*3.7,0,3.29,2.6,2.4,.08,DOOR):win(o,-13+i*3.7,1.6,3.25,0,1,1.1,1.1);for(let i=0;i<6;i++)win(o,-12+i*4.8,1.6,-3.25,0,-1,1,1);L.push([o.done()])}};
// the plain blocks that stood in these places
export const GONE=[[-2097.2,6613.7,2],[-2096.6,6643.8,2],[-2087.2,6609,2],[-2082.6,6645.7,2],[-2063.9,6622.2,2],[-2054,6624.5,2],[-2051.1,6636.9,2],[-2051.1,6618.2,2],[-2446.6,6371.3,2],[-2433.1,6337.7,2]];
