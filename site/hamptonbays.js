// What stands along the south end of the Shinnecock Canal and at Smith Creek in Hampton Bays: the boathouses and the inn of Canoe Place, Cowfish with its bar under a slanting roof, and the sheds of the marinas.
// Footprints: OpenStreetMap contributors (ODbL); which way the sheds' roofs run and their colors: the public USGS aerial photograph. Look of the boathouses, of Cowfish's bar and of the inn's entrance: public photographs, only looked at.
// Guesses: all heights (the boathouses are newer than the laser survey), the inn apart from its entrance, Cowfish's house apart from its color and its upper deck, doors and windows of the sheds. The boathouses are bent in plan; here they are straight.
// Drawn by lighthouse.js. x right as seen from the front, z toward the one who looks, heights above the ground there; the sheds have x east and z south of their place.
import {craft} from './craft.js';
import {turn,disc,win,W,TRIM,PANE} from './lighthouse.js';
import {roof,fence} from './portjeff.js';
import {sheds} from './canal.js';
const SLATE=[.40,.41,.43],BLUE=[.55,.63,.70],BRICK=[.55,.34,.27],STONE=[.45,.38,.32],DARK=[.10,.12,.14],FOAM=[.50,.64,.58],WOOD=[.55,.38,.22],NAVY=[.07,.13,.36],GRN=[.05,.27,.16],PALE=[.84,.85,.84],LIGHT=[.86,.87,.87],GRAY=[.74,.76,.77],DECK=[.52,.48,.42];
const white=[.90,.91,.90];
// a row of houses under one gambrel roof: width, depth, color, which ends have the bay of windows, how many houses
function boathouse(L,{w,d,k=white,ends='',n=3}){const o=craft(1,1,10),E=6.3,K=8.6,R=12.2,h=w/2,f=d/2,b=-d/2+1.2,F=f-2.2;
 o.box(0,-3,0,w,3.3,d-1,STONE,DECK);o.box(0,0,(F+b)/2,w,E,F-b,k,k);
 // the long roof, with its lower, steeper part
 for(const[z,g]of[[F,1],[b,-1]]){const m=(F+b)/2,q=m+(z-m)*.66;o.quad([-h-.3,E-.1,z+g*.3],[h+.3,E-.1,z+g*.3],[h+.3,K+.7,q],[-h-.3,K+.7,q],SLATE).quad([-h-.3,K+.7,q],[h+.3,K+.7,q],[h+.3,R,m],[-h-.3,R,m],SLATE)}
 for(const g of[-1,1]){const x=g*h,m=(F+b)/2,p=.66*(F-b)/2,T=(a,c,e)=>o.tri([x,...a],[x,...c],[x,...e],k);o.quad([x,E,b],[x,E,F],[x,K+.7,m+p],[x,K+.7,m-p],k);T([K+.7,m-p],[K+.7,m+p],[R,m]);
  const X=x+g*.12;o.bar([X,E-.1,F+.3],[X,K+.7,m+p],.17,TRIM,4);o.bar([X,K+.7,m+p],[X,R+.05,m],.17,TRIM,4);o.bar([X,E-.1,b-.3],[X,K+.7,m-p],.17,TRIM,4);o.bar([X,K+.7,m-p],[X,R+.05,m],.17,TRIM,4);
  // the end toward the water has a bay of windows over two floors
  if(ends.includes(g<0?'l':'r')){o.box(x+g*.4,2.9,m,.8,5.4,4.6,k,SLATE);for(const y of[4.3,7.2])for(const z of[-1.3,0,1.3])win(o,x+g*.8,y,m+z,g,0,1.1,1.5);for(const z of[-1.5,1.5])win(o,x,10,m+z,g,0,.8,1.3);o.box(x+g*.05,0,m,.12,2.0,F-b+.1,STONE,STONE)}
  for(const z of[b+2,F-1.6]){win(o,x,4.5,z,g,0,1,1.5);win(o,x,1.7,z,g,0,1,1.5)}}
 // the front: a cross gable for every house, windows in threes, loggias under the gables, a porch along the foot with dark glass behind it
 for(let i=0;i<n;i++){const u=w/n,x=-h+u*(i+.5),a=u*.40,G=f-1.5,m=(F+b)/2;o.box(x,2.9,(F+G)/2,2*a,K-2.9,G-F,k,k);o.tri([x-a,K,G],[x+a,K,G],[x,K+3,G],k);for(const g of[-1,1]){o.quad([x+g*(a+.35),K-.25,G+.35],[x,K+3.1,G+.35],[x,K+3.1,m],[x+g*(a+.35),K-.25,m+2.4],SLATE);o.bar([x+g*(a+.35),K-.3,G+.37],[x,K+3.1,G+.37],.15,TRIM,4)}
  for(const g of[-1,1]){const y=K-.1,X=x+g*a*.42,q=a*.34;o.quad([X-q,y-1.1,G+.05],[X+q,y-1.1,G+.05],[X+q,y+.75,G+.05],[X-q,y+.75,G+.05],i%2?DARK:PANE);o.bar([X-q,y-.2,G+.1],[X+q,y-.2,G+.1],.045,TRIM,3);o.bar([X-q,y-1.1,G+.1],[X+q,y-1.1,G+.1],.06,TRIM,3);for(const c of[-1,0,1])win(o,x+g*a*.46+c*.95,5.1,G,0,1,.8,1.4)}
  o.box(x-u/2+.9,R-2.2,m+.6,1.1,3.6,.9,BRICK,BRICK);for(const g of[-.25,.25])o.bar([x-u/2+.9+g,R+1.4,m+.6],[x-u/2+.9+g,R+2,m+.6],.13,DARK,6)}
 o.quad([-h,2.7,f],[h,2.7,f],[h,3.4,f-1.6],[-h,3.4,f-1.6],SLATE);o.quad([-h,2.45,f],[h,2.45,f],[h,2.7,f],[-h,2.7,f],TRIM);o.quad([-h,2.45,F],[h,2.45,F],[h,2.45,f],[-h,2.45,f],TRIM);
 const c=Math.round(w/3.4);for(let i=0;i<=c;i++)o.box(-h+.2+(w-.4)*i/c,.2,f-.25,.26,2.3,.26,TRIM);for(let i=0;i<c;i++){const x=-h+w*(i+.5)/c;o.quad([x-1.35,.35,F+.04],[x+1.35,.35,F+.04],[x+1.35,2.3,F+.04],[x-1.35,2.3,F+.04],PANE);for(const q of[-1.35,-.45,.45,1.35])o.bar([x+q,.35,F+.07],[x+q,2.3,F+.07],.05,TRIM,3);o.bar([x-1.35,1.75,F+.07],[x+1.35,1.75,F+.07],.04,TRIM,3)}
 // the back: plain, with a door to every house
 for(let i=0;i<n*3;i++){const x=-h+w*(i+.5)/(n*3);win(o,x,4.7,b,0,-1,1,1.5);if(i%3!==1)win(o,x,1.7,b,0,-1,1,1.5);else o.box(x,.3,b-.05,1.1,2.2,.1,NAVY)}
 L.push([o.done()])}
// sheds: the middle of one end and of the other, width, eave, ridge, doors to an end, walls, roof
const STEEL=[.66,.70,.72],SLATY=[.58,.63,.67],S={Indianyard:[[[13.0,26.8],[-10.9,-13.9],19,7.5,9.6,2,PALE,GRAY],[[-3.6,36.6],[-27.5,-4.1],19,7.5,9.6,2,PALE,GRAY],[[17.8,2.7],[4.5,-20.0],14,5.5,7.2,1,PALE,GRAY],[[20.6,-16.3],[7.4,-38.8],10.5,4.6,6.2,1,PALE,GRAY]],
 Jacksonyard:[[[-15.9,2.5],[7.2,13.7],17.8,7.5,9.6,2,STEEL,SLATY],[[-8.1,-13.9],[11.1,-4.6],18,7.5,9.6,2,STEEL,SLATY],[[-36.4,23.3],[-18.4,32.1],11.3,5,6.6,1,PALE,LIGHT],[[-31.3,12.1],[-13.0,21.0],10.2,5,6.6,1,PALE,LIGHT],[[-23.9,-26.6],[-18.5,-39.4],11.5,4.6,6.6,1,STEEL,SLATY]],
 Smithyard:[[[-12.3,19.2],[18.6,10.2],25.5,7.5,9.6,2,PALE,LIGHT],[[-12.3,-4.3],[13.8,-11.8],19,7.5,9.4,2,PALE,LIGHT],[[-14.9,-19.0],[10.2,-26.3],10.6,6,7.4,1,PALE,LIGHT]]};
const B=[['Boathouse1',45.4,-5385,4.4,[.994,-.109]],['Boathouse2',66.4,-5415,4.0,[.138,.99]],['Boathouse3',46.9,-5446.2,4.3,[.268,-.964]],['Boathouse4',21.1,-5468,4.8,[.859,-.512]],['Boathouse5',11.9,-5498.9,5.4,[.998,.057]],['Boathouse6',32.2,-5521.6,5.2,[.225,.974]]];
export const TOWN=[...B,['Canoeplaceinn',259.5,-5521.5,4.7,[-.546,-.838]],['Cowfish',123,-5729.9,2.7,[-.665,-.747]],['Cowfishbar',121,-5762,2.4,[-.665,-.747]],['Indianyard',254.2,-5664.2,2.6,[0,-1]],['Jacksonyard',-162.8,-5894,2.3,[0,-1]],['Smithyard',2195.1,-8232.2,2.3,[0,-1]]];
export const DRAW={
 Boathouse1:L=>boathouse(L,{w:40,d:17,n:4}),Boathouse2:L=>boathouse(L,{w:36,d:16,n:4,k:BLUE,ends:'r'}),Boathouse3:L=>boathouse(L,{w:36,d:16,n:4,ends:'l'}),Boathouse4:L=>boathouse(L,{w:27,d:16}),Boathouse5:L=>boathouse(L,{w:27,d:16}),Boathouse6:L=>boathouse(L,{w:26,d:14,ends:'r'}),
 // the old inn: long and white under a dark roof, tall brick chimneys, the tall windows of the ballroom with its half-round bay, and a green and white awning over the way in
 Canoeplaceinn(L){const o=craft(1,1,10),s=craft(1,1,10);o.box(20,-1,-1,43,6.6,21,W,W);roof(o,-1.5,41.5,-11.5,9.5,5.6,10.4,W,SLATE,0);o.box(-19,-1,3,38,7.2,13,W,W);roof(o,-38,0,-3.5,9.5,6.2,10.2,W,SLATE,0);o.box(-37,-1,6,11,6.8,25,W,W);roof(o,-42.5,-31.5,-6.5,18.5,5.8,9.2,W,SLATE,1);o.box(-5,-1,-9,10,5.4,18,W,W);roof(o,-10,0,-18,0,4.4,7.4,W,SLATE,1);
  turn(o,[[-1,5.8],[5.0,5.8]],W,16,20,9.5);turn(o,[[4.9,6.2],[7.6,.2]],SLATE,16,20,9.5);for(let i=0;i<7;i++){const a=.35+i*.41,c=Math.cos(a),d=Math.sin(a);win(o,20+5.82*c,2.4,9.5+5.82*d,c,d,1.5,3.2)}
  for(const x of[3,6.5,10,30,33.5,37])win(o,x,2.5,9.5,0,1,1.5,3.2);for(const x of[2,7,12,17,22,27,32,37])win(o,x,2.3,-11.5,0,-1,1.1,2);for(let i=0;i<8;i++){const x=-30+i*3.9;win(o,x,4.7,9.5,0,1,1,1.5);win(o,x,1.7,9.5,0,1,1.1,1.8);win(o,x,4.7,-3.5,0,-1,1,1.5)}for(const z of[-3,2,7,12,16]){win(o,-42.5,4.4,z,-1,0,1,1.5);win(o,-42.5,1.6,z,-1,0,1,1.7)}for(const z of[-8,-4,0,4])win(o,41.5,2.4,z,1,0,1.3,2.2);
  for(const[x,z]of[[-27,4],[-12,4],[1,3],[34,-5]]){o.box(x,5,z,1.5,8.2,1.1,BRICK,BRICK);o.box(x,13.2,z,1.8,.25,1.4,W)}
  // the upper porch and its rail
  o.box(-19,3.2,10.6,30,.2,2.2,TRIM,DECK);fence(o,[-34,11.6],[-4,11.6],3.4);for(let i=0;i<=8;i++)o.box(-33.9+i*3.72,0,11.5,.18,3.2,.18,TRIM);
  // the awning: a striped vault on white posts
  const N=12;for(let i=0;i<14;i++){const z0=-18-i*.62,z1=z0-.62,k=i%2?W:GRN;for(let j=0;j<N;j++){const a=Math.PI*j/N,b=Math.PI*(j+1)/N,p=(t,z)=>[-5+1.9*Math.cos(t),2.6+1.3*Math.sin(t),z];s.quad(p(a,z0),p(b,z0),p(b,z1),p(a,z1),k)}}for(const x of[-6.9,-3.1])for(const z of[-22,-26.6])o.bar([x,0,z],[x,2.6,z],.14,TRIM,8);o.box(-5,0,-18.05,2.4,2.3,.1,PANE);L.push([o.done()],[s.done()])},
 // seafoam green with white rails: two floors, the upper deck toward the water
 Cowfish(L){const o=craft(1,1,10);o.box(0,-2,0,21,5.1,15,FOAM,DECK);o.box(-2,3.1,-2.5,13,3,10,FOAM,FOAM);roof(o,-8.5,4.5,-7.5,2.5,6.1,8.6,FOAM,SLATE,0);o.box(0,2.95,0,21.6,.2,15.6,TRIM,DECK);fence(o,[-10.5,7.5],[10.5,7.5],3.15);fence(o,[10.5,7.5],[10.5,-7.5],3.15);fence(o,[-10.5,7.5],[-10.5,-7.5],3.15);
  for(let i=0;i<6;i++)win(o,-8.4+i*3.36,1.5,7.5,0,1,2.5,1.7);for(let i=0;i<4;i++)win(o,-6.8+i*3.1,4.6,2.5,0,1,2,1.7);for(const g of[-1,1])for(const z of[-5,-1.5,2,5.5])win(o,g*10.5,1.5,z,g,0,1.6,1.6);for(const x of[-7,-3,5])win(o,x,1.6,-7.5,0,-1,1.2,1.3);o.box(1,0,-7.55,1.8,2.2,.1,DARK);o.box(0,-2,10.5,21,2.3,6,DECK,DECK);fence(o,[-10.5,13.4],[10.5,13.4],.3);L.push([o.done()])},
 // the bar on the lawn: a clear roof that rises to a point on wooden beams, blue flaps over the counter
 Cowfishbar(L){const o=craft(1,1,10),s=craft(1,1,10);const P=[[-5.5,3.4,2.5],[0,6.6,5.2],[6.5,3.0,2.5],[4.5,2.9,-5],[-4,3.1,-5]];s.quad(P[0],P[1],[0,4.4,-5.2],P[4],[.70,.76,.80]).quad(P[1],P[2],P[3],[0,4.4,-5.2],[.70,.76,.80]);
  for(const[a,b]of[[0,1],[1,2],[2,3],[3,4],[4,0]])o.bar(P[a],P[b],.16,WOOD,4);o.bar(P[1],[0,4.4,-5.2],.16,WOOD,4);for(const t of[.25,.5,.75]){const m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*t);o.bar(m(P[0],P[4]),m(P[1],[0,4.4,-5.2]),.07,WOOD,4);o.bar(m(P[2],P[3]),m(P[1],[0,4.4,-5.2]),.07,WOOD,4)}
  for(const[x,z,y]of[[0,3,5.6],[-4,1.6,3.5],[5,1.6,3.3],[-3.4,-4.2,3],[3.8,-4.2,2.9]])o.bar([x,0,z],[x,y,z],.11,TRIM,8);o.box(0,-1,-.8,9,.9+1.1,.6+5,LIGHT,WOOD);o.box(0,-1,-.9,11,1.05,9,DECK,DECK);
  for(const[a,b,A,C]of[[[-4.6,2.4],[-.2,3.4],[-5,3.6],[-.2,4.7]],[[.2,3.4],[5.4,2.4],[.2,4.7],[5.8,3.6]]])s.quad([a[0],2.7,a[1]],[b[0],2.7,b[1]],[C[0],2.35,C[1]],[A[0],2.35,A[1]],NAVY);
  for(let i=0;i<9;i++){const x=-4.6+i*1.15,z=3.2+(i<5?i:8-i)*.22;o.box(x,.75,z,.42,.06,.42,TRIM);for(const q of[-.17,.17])o.bar([x+q,.05,z-.15],[x-q,.75,z+.15],.03,TRIM,3);o.bar([x,.8,z+.2],[x,1.2,z+.25],.04,WOOD,4)}L.push([o.done()],[s.done()])},
 ...Object.fromEntries(Object.entries(S).map(([k,v])=>[k,L=>{const o=craft(1,1,10);sheds(o,v);L.push([o.done()])}]))};
export const FAR=[...B.map(b=>b[0]),...Object.keys(S)];
// the plain blocks that stood in these places
export const GONE=[...B.map(b=>[b[1],b[2],16]),[259.5,-5521.5,30],[123,-5729.9,10],[254.2,-5664.2,30],[-162.8,-5894,20],[-139.4,-5861.1,9],[-135.4,-5921.7,8],[-140.6,-5910.5,8],[2195.1,-8232.2,24]];
