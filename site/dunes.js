// What stands on the barrier beach of the south shore: the hotel beside Westhampton Beach's yacht basin, the pavilion at Smith Point with its tower, and the park service's small visitor center near the bridge.
// Footprints: OpenStreetMap contributors (ODbL). Look of the hotel's court (two floors, white, a gallery with white rails, gray roofs, the little tower with a vane) and of the pavilion's side toward the ocean (long low wings, a gable in the middle, a dark tower beside it): public photographs, only looked at.
// Guesses: all heights, the hotel's side toward the road and its east wing, the pavilion's colors and its landward side, the whole visitor center apart from its eight sides.
// Drawn by lighthouse.js. All face the ocean: x right as seen from the beach (east), z toward the ocean, heights above the ground there.
import {craft} from './craft.js';
import {turn,disc,win,TRIM,PANE} from './lighthouse.js';
import {roof as gable,fence} from './portjeff.js';
const WHITE=[.88,.90,.90],ROOF=[.56,.57,.57],DECK=[.80,.80,.78],TEAL=[.62,.72,.74],POOL=[.25,.62,.72],SHAKE=[.47,.43,.38],DARK=[.13,.13,.14],SAND=[.62,.60,.55],GRAY=[.34,.35,.37];
export const TOWN=[['Bathtennis',12063.9,-15555.1,6.5,[-.327,-.945]],['Beachhut',30402,-22325.6,6.05,[-.364,-.931]],['Dunevisitors',30865.7,-22496.6,4.9,[-.364,-.931]]];
// walls with a gable roof on them
const roof=(o,x0,x1,z0,z1,e,r,wall,k,way)=>{o.box((x0+x1)/2,0,(z0+z1)/2,x1-x0,e,z1-z0,wall,wall);gable(o,x0,x1,z0,z1,e,r,wall,k,way)};
// a row of rooms on two floors along a wall: a door and a window to each; (nx,nz) is out of the wall
const rooms=(o,a,b,nx,nz,step=4.6)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step));for(let i=0;i<n;i++){const f=(i+.5)/n,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;for(const y of[1.45,4.3]){win(o,x-nz*.9,y+.15,z+nx*.9,nx,nz,1.7,1.5);win(o,x+nz*1.1,y-.1,z-nx*1.1,nx,nz,.9,2.05)}}};
// a gallery on the upper floor: from a to b along the wall, 1.7 m out
const gallery=(o,a,b,nx,nz)=>{const w=1.7,c=[(a[0]+b[0])/2+nx*w/2,(a[1]+b[1])/2+nz*w/2],A=[a[0]+nx*w,a[1]+nz*w],B=[b[0]+nx*w,b[1]+nz*w],l=Math.hypot(b[0]-a[0],b[1]-a[1]);o.box(c[0],2.75,c[1],nx?w:l,.2,nx?l:w,WHITE,DECK);fence(o,A,B,2.95,WHITE);const n=Math.round(l/4.6);for(let i=0;i<=n;i++){const f=i/n;o.box(A[0]+(B[0]-A[0])*f,0,A[1]+(B[1]-A[1])*f,.16,5.7,.16,WHITE)}};
export const DRAW={
 Bathtennis(L){const o=craft(1,1,10),s=craft(1,1,10),E=5.7,R=7.7;
  const W=[[-69.5,35,-30.2,-19,0],[-69.5,-61.8,-19,17.3,1],[-69.5,-28.2,17.3,27.6,0],[38,63.2,-28.3,35.2,1],[28,69,-10,10,0]];
  for(const[x0,x1,z0,z1]of W)o.box((x0+x1)/2,-2.5,(z0+z1)/2,x1-x0,2.6,z1-z0,SAND,SAND);
  W.forEach(([x0,x1,z0,z1,a],i)=>roof(o,x0,x1,z0,z1,E-(i===4?.15:0),i===3?8.6:i===4?8.1:R,WHITE,ROOF,a));
  rooms(o,[35,-30.2],[-69.5,-30.2],0,-1);rooms(o,[-61,-19],[27.5,-19],0,1);rooms(o,[-61.8,-18],[-61.8,16],1,0);rooms(o,[-60,17.3],[-29,17.3],0,-1);rooms(o,[-69,27.6],[-29,27.6],0,1);rooms(o,[-69.5,26],[-69.5,-29],-1,0);rooms(o,[39,35.2],[62.5,35.2],0,1);rooms(o,[63.2,34],[63.2,11],1,0);rooms(o,[63.2,-11],[63.2,-27],1,0);rooms(o,[38,-18],[38,-11],-1,0);rooms(o,[38,11],[38,34],-1,0);rooms(o,[69,9],[69,-9],1,0);rooms(o,[62,-28.3],[39,-28.3],0,-1);
  gallery(o,[-60.1,-19],[28,-19],0,1);gallery(o,[-61.8,-17.3],[-61.8,15.6],1,0);gallery(o,[-60.1,17.3],[-28.4,17.3],0,-1);gallery(o,[39.5,35.2],[62,35.2],0,1);gallery(o,[-68,27.6],[-29,27.6],0,1);
  // the little tower with its vane, over the long wing
  o.box(-12,7.2,-24.6,1.7,1.6,1.7,WHITE,WHITE);for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])win(o,-12+x*.85,8.1,-24.6+z*.85,x,z,.7,.9);turn(o,[[8.8,1.25],[10.3,.5],[12.2,.06]],DARK,8,-12,-24.6);o.bar([-12,12.1,-24.6],[-12,13.3,-24.6],.03,DARK,4);o.bar([-12.6,13,-24.6],[-11.4,13,-24.6],.04,DARK,4);
  // the court: paving, pool, chairs, umbrellas; open toward the ocean with a rail
  o.box(-17,-1.5,1,88,1.56,36,DECK,DECK);o.box(6,-1.4,4,17.4,1.52,9.4,WHITE,WHITE);o.box(6,-1.4,4,16,1.55,8,POOL,POOL);fence(o,[-27,18.8],[26.8,18.8],.06,WHITE);
  for(let i=0;i<16;i++){const x=-22+i*2.9,z=i%2?12.5:-4.5;o.box(x,.3,z,.62,.08,1.3,WHITE);o.quad([x-.31,.38,z-.6],[x+.31,.38,z-.6],[x+.31,.95,z-1.05],[x-.31,.95,z-1.05],WHITE).quad([x+.31,.38,z-.62],[x-.31,.38,z-.62],[x-.31,.95,z-1.07],[x+.31,.95,z-1.07],WHITE);for(const g of[-.24,.24])for(const q of[-.5,.5])o.bar([x+g,.05,z+q],[x+g,.32,z+q],.025,WHITE,3)}
  for(const[x,z]of[[-20,10],[-14,-7],[-7,10],[1,-7],[9,13.5],[17,-5],[22,9]]){o.bar([x,.05,z],[x,2.55,z],.03,WHITE,5);turn(o,[[2.05,1.5],[2.6,.05]],[.06,.16,.55],8,x,z);}
  L.push([o.done()],[s.done()])},
 Beachhut(L){const o=craft(1,1,10),E=3.6;
  o.box(0,-3,-4.5,111.4,3.1,15.9,SAND,SAND);o.box(0,-3,0,18.2,3.1,45,SAND,SAND);
  for(const g of[-1,1]){const a=g<0?-55.7:9,b=g<0?-9:55.7;roof(o,a,b,-12.5,3.4,E,6.3,SHAKE,GRAY,0);
   for(let i=0;i<9;i++){const x=g*(12.5+i*4.9);win(o,x,2.1,3.4,0,1,2.6,1.3);if(i%3===1)o.box(x,0,-12.55,1.6,2.3,.1,DARK);else win(o,x,2.5,-12.5,0,-1,1.6,.8)}for(const z of[-9,-4.5,0])win(o,g*55.7,2.1,z,g,0,1.6,1.2);
   // a roof over the walk along the front
   o.quad([a,2.75,6.2],[b,2.75,6.2],[b,3.45,3.3],[a,3.45,3.3],GRAY);o.quad([b,2.7,6.2],[a,2.7,6.2],[a,3.4,3.3],[b,3.4,3.3],TRIM);for(let i=0;i<=10;i++)o.box(a+(b-a)*i/10,0,6.05,.16,2.75,.16,TRIM)}
  roof(o,-9.1,9.1,-22.5,22.5,4.6,9.4,SHAKE,GRAY,1);
  for(const[z,g]of[[22.5,1],[-22.5,-1]]){for(const x of[-6.2,-2.1,2.1,6.2])win(o,x,2,z,0,g,3.2,2.6);for(const x of[-3.3,-1.1,1.1,3.3])win(o,x,5.6,z,0,g,1.7,1.3)}for(const g of[-1,1])for(const z of[9,13,17,20.5])win(o,g*9.1,2,z,g,0,2.4,2.2);
  // the tower, with a walk around its head
  turn(o,[[0,2],[10.6,1.6]],DARK,12,14,-6);turn(o,[[10.6,2.3],[10.9,2.3],[10.9,1.2],[13.2,1.2],[13.25,1.6],[14.5,.1]],DARK,12,14,-6);disc(o,10.9,2.3,GRAY,12,14,-6);for(let i=0;i<8;i++){const a=i/8*6.283;win(o,14+1.16*Math.cos(a),12,-6+1.16*Math.sin(a),Math.cos(a),Math.sin(a),.55,1.3,DARK)}
  // the terrace toward the beach, with a rail and two stairs
  o.box(0,-3,16,112,3.05,20,DECK,DECK);for(const[a,b]of[[-56,-30],[-26,26],[30,56]])fence(o,[a,26],[b,26],.05,TRIM);L.push([o.done()])},
 Dunevisitors(L){const o=craft(1,1,10),R=6.5,a=Math.PI/8,p=(i,r)=>[r*Math.cos(a+i*Math.PI/4),r*Math.sin(a+i*Math.PI/4)];
  turn(o,[[-2,.3],[1.2,.3]],SHAKE,8);o.box(0,1.0,0,12.5,.25,12.5,DECK,DECK);for(const x of[-5.5,0,5.5])for(const z of[-5.5,0,5.5])o.box(x,-2.5,z,.3,3.5,.3,SHAKE);turn(o,[[1.2,R-.9],[4.4,R-.9]],SHAKE,8,0,0,a);turn(o,[[4.3,R],[7.2,.3]],GRAY,8,0,0,a);
  for(let i=0;i<8;i++){const c=(i+1)*Math.PI/4,q=(R-.9)*Math.cos(a);win(o,q*Math.cos(c),2.9,q*Math.sin(c),Math.cos(c),Math.sin(c),2.4,1.5)}for(const[A,B]of[[[-6.2,6.2],[6.2,6.2]],[[6.2,6.2],[6.2,-6.2]],[[6.2,-6.2],[-6.2,-6.2]],[[-6.2,-6.2],[-6.2,6.2]]])fence(o,A,B,1.25,TRIM);L.push([o.done()])}};
export const FAR=['Bathtennis','Beachhut','Dunevisitors'];
// the plain blocks that stood in these places
const along=(n,L)=>{const[,x,z,,f]=TOWN.find(q=>q[0]===n);return L.map(([a,c,r])=>[x+a*f[1]+c*f[0],z-a*f[0]+c*f[1],r])};
export const GONE=[...along('Bathtennis',[[-62,-20,14],[-62,0,14],[-45,0,17],[-45,-12,14],[-45,12,14],[-62,20,14],[-42,-24,14],[-42,22,14],[-20,-24,14],[0,-24,14],[20,-24,14],[0,0,16],[36,-24,14],[36,0,14],[50,-18,16],[50,0,16],[50,20,16],[64,0,12]]),...along('Beachhut',[[-48,-5,12],[-30,-5,14],[-12,-5,14],[0,-14,12],[0,0,14],[0,14,12],[12,-5,14],[30,-5,14],[48,-5,12]]),[30865.7,-22496.6,8]];
