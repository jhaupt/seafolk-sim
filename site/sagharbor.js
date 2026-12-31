// What people know Sag Harbor's waterfront by: the windmill at the foot of Long Wharf, the wharf itself with its road and turning circle, the long low building of the theater and the shops, the little white Sag Harbor Yacht Club on its dock, and the brown shingled Breakwater Yacht Club.
// Footprints: OpenStreetMap, the building data and the aerial photograph. Look: public photographs. Confirmed by them are the shapes, the roofs, the colors, the awning and the chimney. Heights, window counts, the backs, which way the yacht clubs' doors look, and all of the theater building's walls are judged by eye or guessed. Cars and lettering are invented.
// Drawn by lighthouse.js like Greenport's. Local meters: z the way the front looks, x to the right as seen from the front, y above the foot.
import {craft} from './craft.js';
import {turn,disc,win,W,TRIM,PANE,IRON,SLATE} from './lighthouse.js';
import {board,pole} from './greenport.js';
import {roof,fence} from './portjeff.js';
import {hash} from './shelter.js';
import {car} from './cars.js';
const GRAYS=[.44,.42,.39],BROWN=[.33,.25,.19],CAPS=[.36,.34,.31],WOOD=[.46,.42,.36],TAR=[.33,.33,.34],LINE=[.80,.79,.74],FLAT=[.40,.41,.42],BOARDS=[.60,.61,.59],BLUE=[.13,.24,.50],BRICK=[.44,.22,.17],GLASS=[.22,.30,.34],LEAD=[.27,.28,.30];
export const TOWN=[['Mill',-17175.4,7508.8,2.4,[.5,-.866]],['Wharf',-17194,7588.8,2.05,[-.032,.9995]],['Theater',-17212.9,7532.3,2.45,[0,1]],['Harborclub',-17494,7474.4,2.05,[-.33,.944]],['Breakwater',-17595.1,7425.2,1.95,[0,1]]];
export const DRAW={
 // eight sides of gray shingles, leaning in; a low shingled cap with a hood where the shaft of the sails comes out
 Mill(L){const s=craft(1,1,10),o=craft(1,1,10),n=8,a0=.3927;turn(s,[[-.6,2.98],[.25,2.92],[5.6,2.12]],GRAYS,n,0,0,a0);s.box(0,5.75,1.35,1.7,1.35,2.5,GRAYS,CAPS);L.push([s.done(),6]);turn(o,[[5.5,2.12],[5.45,2.5],[5.62,2.52],[6.75,1.1],[7.15,.05]],CAPS,n,0,0,a0);roof(o,-.85,.85,.1,2.65,7.1,7.55,GRAYS,CAPS,1,.14);
  // the sails stand still, crossed
  const C=[0,6.45,3.15];o.bar([0,6.45,1.8],C,.14,WOOD,8);o.bar([0,6.45,2.95],[0,6.45,3.3],.24,WOOD,8);for(let i=0;i<4;i++){const a=.62+i*1.5708,c=Math.cos(a),q=Math.sin(a),p=(r,w)=>[C[0]+r*c-w*q,C[1]+r*q+w*c,C[2]+.05];o.bar(p(0,0),p(4.7,0),.085,WOOD,5,.05);for(const w of[.42,.88])o.bar(p(1.05,w),p(4.65,w),.028,WOOD,4);for(let k=0;k<10;k++)o.bar(p(1.05+k*.4,-.05),p(1.05+k*.4,.92),.028,WOOD,4)}
  // doors in front and on the street side, small windows higher up
  const R=y=>(2.92-(y-.25)*.1495)*.9239;for(const[a,y,w,h]of[[0,1.1,.95,2.1],[1.5708,1.1,.95,2.1],[0,3.9,.6,.8],[1.5708,3.7,.6,.8],[3.1416,3.0,.6,.9],[-1.5708,3.0,.6,.9]]){const x=Math.sin(a),z=Math.cos(a);win(o,x*(R(y-h/2)+.02),y,z*(R(y-h/2)+.02),x,z,w,h)}
  o.box(0,-.55,3.5,1.8,.55,1.5,WOOD,WOOD);for(const x of[-3.6,3.6]){o.box(x,.42,3.4,1.7,.07,.45,WOOD);for(const g of[-1,1])o.box(x+g*.65,-.4,3.4,.08,.84,.4,WOOD)}pole(o,-5.2,1.5,9);L.push([o.done()]);board(L,8,0,2.62,R(2.3)+.16,0,1,2.3,.58,[.62,.76,.84])},
 // asphalt with slanted parking on both sides and a round end, between two walks of gray planks: the planks are the dock itself
 Wharf(L){const o=craft(1,1,10),Y=.07,A=9.6,E=139;for(let z=-3;z<E;z+=4.7333)o.quad([-A,Y,z],[A,Y,z],[A,Y,Math.min(E,z+4.7333)],[-A,Y,Math.min(E,z+4.7333)],TAR);for(let i=0;i<20;i++){const a=i*.15708,b=a+.15708;o.tri([0,Y,E],[A*Math.cos(a),Y,E+A*Math.sin(a)],[A*Math.cos(b),Y,E+A*Math.sin(b)],TAR);o.bar([A*Math.cos(a),.12,E+A*Math.sin(a)],[A*Math.cos(b),.12,E+A*Math.sin(b)],.12,WOOD,4)}
  const T=Y+.012,mark=(x,z,X,Z,w=.06)=>{const l=Math.hypot(X-x,Z-z),a=(Z-z)/l*w,b=(X-x)/l*w;o.quad([x-a,T,z+b],[x+a,T,z-b],[X+a,T,Z-b],[X-a,T,Z+b],LINE)};let n=300;
  for(const g of[-1,1]){o.bar([g*A,.12,-3],[g*A,.12,E],.12,WOOD,4);for(let i=0;i<37;i++){const z=6+i*3.3;mark(g*9.4,z+2.4,g*4.9,z);if(i<36&&hash(i*3.1+g)<.46)car(o,g*7.1,Y,z+2.75,g*1.08,++n)}}for(let i=0;i<9;i++)mark(0,8+i*14,0,13+i*14,.05);
  // benches that look at the water, and low rails of heavy timber along the edge
  for(const g of[-1,1])for(let i=0;i<9;i++){const x=g*11,z=12+i*15.5;o.box(x,.42,z,.45,.07,1.7,WOOD);o.box(x-g*.24,.5,z,.06,.42,1.7,WOOD);for(const e of[-.65,.65])o.box(x,0,z+e,.4,.44,.08,IRON)}L.push([o.done()])},
 // long, low and flat, with a darker and higher part at the street
 Theater(L){const o=craft(1,1,10),s=craft(1,1,10);s.box(0,-1.2,7.45,31.7,7.4,48.5,BOARDS,FLAT);s.box(1.15,-1.2,-24,32.1,8.8,14.4,BOARDS,LEAD);s.box(-4.95,-1.2,-38,19.9,8.0,13.6,BOARDS,LEAD);L.push([s.done(),6]);for(const[x,z,w,l,y]of[[0,7.45,31.7,48.5,6.2],[1.15,-24,32.1,14.4,7.6],[-4.95,-38,19.9,13.6,6.8]]){for(const g of[-1,1]){o.box(x+g*w/2,y-.35,z,.3,.75,l+.3,TRIM);o.box(x,y-.35,z+g*l/2,w+.3,.75,.3,TRIM)}}
  for(const[x,z,w,l,h]of[[-6,16,3,4,1.5],[5,2,2.4,2.4,1.2],[-9,-3,2,3,1.3],[4,20,1.6,1.6,1],[2,-24,4,3,1.6]])o.box(x,z<-17?7.6:6.2,z,w,h,l,[.62,.63,.62]);
  // the street side, toward the wharf: shop windows under a plain canopy, the way in to the theater at the south
  for(let i=0;i<9;i++)win(o,15.87,1.65,28-i*4.8,1,0,3.2,2.3);for(let i=0;i<9;i++)if(i%2)win(o,15.87,4.6,28-i*4.8,1,0,1.6,1.1);o.box(16.7,3.15,9,1.7,.18,42,TRIM,LEAD);for(let i=0;i<3;i++)win(o,17.22,1.6,-20-i*3.6,1,0,2.4,2.6,LEAD);o.box(18.2,3.4,-23.6,2.2,.35,10,LEAD);
  // the water side: tall glass and a terrace
  for(let i=0;i<8;i++)win(o,-13.6+i*3.9,1.8,31.72,0,1,3.0,2.7);o.box(0,-1.2,35,31,1.25,6.6,WOOD,WOOD);fence(o,[-15.4,38.1],[15.4,38.1],.05);for(let i=0;i<6;i++){const x=-12.5+i*5,k=i%2?BLUE:W;o.bar([x,0,35],[x,2.5,35],.04,TRIM,5);turn(o,[[2.35,1.5],[2.95,.05]],k,8,x,35);o.box(x,.7,35,1.1,.05,1.1,TRIM)}for(let i=0;i<6;i++)win(o,-15.87,2,-10+i*7,-1,0,1.8,1.8);L.push([o.done()])},
 // a small white house on a platform over the water: steep dark roof with a little cupola, blue awning over the door
 Harborclub(L){const o=craft(1,1,10),a=4.8,b=5.4;o.box(0,-.4,1.2,13.4,.42,15.6,WOOD,WOOD);for(const x of[-6.2,-2,2,6.2])for(const z of[-6,-1,4,8.6])o.bar([x,-5,z],[x,-.3,z],.16,WOOD,6);
  o.box(0,0,0,2*a,3.0,2*b,W,W);const c=(x,z)=>[x*(a+.45),2.9,z*(b+.45)],r=[[0,6.6,-1.1],[0,6.6,1.1]];o.quad(c(-1,-1),c(-1,1),r[1],r[0],SLATE).quad(c(1,1),c(1,-1),r[0],r[1],SLATE).tri(c(-1,1),c(1,1),r[1],SLATE).tri(c(1,-1),c(-1,-1),r[0],SLATE);for(const[p,q]of[[[-1,-1],[-1,1]],[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]]])o.bar(c(...p),c(...q),.12,TRIM,4);
  o.box(0,6.1,0,1.25,1.15,1.25,W,W);turn(o,[[7.2,1.05],[7.95,.04]],SLATE,4,0,0,.7854);for(const[x,z]of[[0,1],[1,0],[0,-1],[-1,0]])win(o,x*.63,6.8,z*.63,x,z,.6,.55);o.bar([0,7.9,0],[0,9.0,0],.03,IRON,4);
  win(o,0,1.15,b,0,1,1.2,2.2);for(const x of[-3,3])win(o,x,1.6,b,0,1,1.5,1.5);for(const g of[-1,1])for(const z of[-3.2,0,3.2])win(o,g*a,1.6,z,g,0,1.4,1.5);for(const x of[-2.4,2.4])win(o,x,1.6,-b,0,-1,1.4,1.5);o.quad([-2.1,2.35,b+2.0],[2.1,2.35,b+2.0],[2.1,2.95,b],[-2.1,2.95,b],BLUE).quad([-2.1,2.05,b+2.0],[2.1,2.05,b+2.0],[2.1,2.35,b+2.0],[-2.1,2.35,b+2.0],BLUE);for(const x of[-2,2])o.bar([x,0,b+1.9],[x,2.35,b+1.9],.04,TRIM,5);
  for(const x of[-6.5,-3.3,3.3,6.5])for(const z of[9.0,x*x>20?1.5:9.0,x*x>20?-6:9.0]){o.bar([x,-4,z],[x,1.05,z],.15,W,8);o.bar([x,1.02,z],[x,1.2,z],.18,BLUE,8,.04)}pole(o,5.3,7.6,9.5);L.push([o.done()]);board(L,9,0,3.35,b+.62,0,1,4.4,.55,[.09,.16,.36])},
 // two stories of brown shingles, the porch toward the water, a brick chimney at the end
 Breakwater(L){const s=craft(1,1,10),k=craft(1,1,10),o=craft(1,1,10),a=9.9,b=4.6;s.box(0,-1,-1.9,2*a,6.9,2*b,BROWN,BROWN);for(const g of[-1,1])s.tri([g*a,5.9,-1.9-b],[g*a,5.9,-1.9+b],[g*a,9.3,-1.9],BROWN);L.push([s.done(),6]);roof(o,-a+.03,a-.03,-1.9-b,-1.9+b,5.9,9.3,BROWN,CAPS,0,.5);k.box(-a-.5,-1,-1.9,1.0,11.4,1.9,BRICK,LEAD);L.push([k.done(),5]);
  const z=b-1.9;o.box(0,-.6,z+2,2*a,.75,4,WOOD,WOOD);o.quad([-a-.3,2.95,z+4.3],[a+.3,2.95,z+4.3],[a+.3,3.75,z],[-a-.3,3.75,z],CAPS);for(let i=0;i<7;i++)o.box(-a+.2+i*3.233,.1,z+3.9,.18,2.9,.18,TRIM);o.bar([-a,2.95,z+3.95],[a,2.95,z+3.95],.12,TRIM,4);fence(o,[-a,z+3.9],[-1.6,z+3.9],.15);fence(o,[1.6,z+3.9],[a,z+3.9],.15);for(let i=0;i<3;i++)o.box(0,-.75,z+4.3+i*.36,3,.75-i*.25,.38,WOOD);
  for(const x of[-7.6,-4.6,4.6,7.6])win(o,x,1.7,z,0,1,1.7,1.8);for(const x of[-.9,.9])win(o,x,1.35,z,0,1,1.4,2.4);for(let i=0;i<6;i++)win(o,-8+i*3.2,4.75,z,0,1,1.1,1.3);for(let i=0;i<5;i++)for(const y of[1.7,4.7])win(o,-7.6+i*3.8,y,-1.9-b,0,-1,1.1,1.4);for(const e of[-3.6,0])for(const y of[1.7,4.7])win(o,a,y,e,1,0,1.1,1.4);win(o,a,7.2,-1.9,1,0,.9,1.0);
  // the round sign on the end and the notice board
  for(let i=0;i<20;i++){const p=i*.314159,q=p+.314159;for(const[r,d,c]of[[.85,.08,W],[.72,.12,BLUE],[.62,.15,W]])o.tri([a+d,3.3,1.5],[a+d,3.3+r*Math.sin(p),1.5+r*Math.cos(p)],[a+d,3.3+r*Math.sin(q),1.5+r*Math.cos(q)],c)}o.tri([a+.18,2.95,1.35],[a+.18,3.75,1.45],[a+.18,2.95,1.9],BLUE);o.box(a+3,.2,3.6,.12,1.4,1.7,BLUE);for(const g of[-1,1])o.box(a+3,-.5,3.6+g*.85,.12,2.3,.12,TRIM);pole(o,a+4,7.5,11);L.push([o.done()])}};
// the lettering, rows 8 and 9
export const words=row=>{const F='Georgia,"Times New Roman",serif';row(8,'#eaf1f4','#23405c',`bold 150px ${F}`,'SAG HARBOR');row(9,'#172a5c','#f0efe8',`bold 76px ${F}`,'SAG HARBOR YACHT CLUB')};
// the plain blocks that stood in these places
export const GONE=[[-17213.5,7524.3,2],[-17494.2,7474.3,3],[-17595.8,7425.2,3]];
