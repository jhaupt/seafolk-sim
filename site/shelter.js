// Dering Harbor and the North Ferry on Shelter Island: the yacht club with its blue awnings, the club's shingled house beside it, the paved landing with cars waiting. Also the cars on the lots of Great Peconic Bay Marina.
// Footprints: OpenStreetMap and the building data. The club's look: public photographs from across the harbor. The shingled house stands where those photographs put it, to within some meters. Paving: the aerial photograph. Heights by eye, the cars are invented.
// Drawn by lighthouse.js like Greenport's, the cars by cars.js. Local meters: z the way the front looks, x to the right as seen from the front, y above the foot.
import {craft} from './craft.js';
import {car} from './cars.js';
import {win,W,TRIM,PANE,IRON} from './lighthouse.js';
import {pole} from './greenport.js';
import {roof,fence} from './portjeff.js';
const BLUE=[.10,.10,.36],MOSS=[.33,.35,.29],SHING=[.29,.24,.20],BROWN=[.30,.25,.21],DECK=[.45,.41,.35],BLOCK=[.62,.58,.54],TAR=[.37,.37,.37],TAR2=[.31,.30,.31],LINE=[.78,.77,.72],DARK=[.05,.06,.07];
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};export {hash,inside};
// paving that follows the ground, and no lower than low, in small squares
export const pave=(o,P,Y,k,d=3)=>{const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),clip=(Q,f)=>{const R=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],u=f(a),v=f(b);if(u>=0)R.push(a);if(u*v<0){const t=u/(u-v);R.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return R};
 for(let x=Math.min(...xs);x<Math.max(...xs);x+=d)for(let z=Math.min(...zs);z<Math.max(...zs);z+=d){let Q=P;for(const f of[p=>p[0]-x,p=>x+d-p[0],p=>p[1]-z,p=>z+d-p[1]]){Q=clip(Q,f);if(!Q.length)break}for(let i=1;i<Q.length-1;i++)o.tri([Q[0][0],Y(...Q[0]),Q[0][1]],[Q[i][0],Y(...Q[i]),Q[i][1]],[Q[i+1][0],Y(...Q[i+1]),Q[i+1][1]],k)}};
export const TOWN=[['Club',-12416,16844,1.9,[.445,-.895]],['Sailhouse',-12377,16857,1.7,[.40,-.917]],['Landing',-11935,16880,0,[0,1]],['Lots',6850,190,0,[0,1]]];
export const DRAW={
 Club(L){const o=craft(1,1,10);
  // the deck on its piles
  o.box(.4,-.45,10,17,.35,20,DECK,DECK);o.box(10,-.45,3,7.4,.35,22,DECK,DECK);for(let i=0;i<8;i++)for(const z of[8,14,19.6])o.bar([-7.8+i*2.3,-4.5,z],[-7.8+i*2.3,-.3,z],.15,DECK,6);for(let i=0;i<6;i++)o.bar([13.4,-4.5,-6+i*4],[13.4,-.3,-6+i*4],.15,DECK,6);
  fence(o,[-8,19.8],[8.7,19.8],-.1);fence(o,[8.7,14],[13.5,14],-.1);fence(o,[13.5,14],[13.5,-7.5],-.1);fence(o,[-8,19.8],[-8,11],-.1);
  // the house: a long roof that comes down low in front, a dormer with two pairs of windows, a chimney at the end
  o.box(4.2,-1.2,-6,15.6,4.4,14,SHING,MOSS);roof(o,-3.6,12,-13,1,3.0,8.8,SHING,MOSS,0,.5);o.quad([-4,3.45,1.3],[12.4,3.45,1.3],[12.4,2.75,3.6],[-4,2.75,3.6],MOSS);o.box(4.6,4.6,-1.6,8.6,2.2,3.4,SHING,MOSS);for(const x of[1.6,2.7,6.6,7.7])win(o,x,5.75,.1,0,1,.95,1.2);win(o,12,5.6,-6,1,0,1.0,1.5);win(o,12,1.5,-9,1,0,1.1,1.4);win(o,-3.6,6,-6,-1,0,.9,1.2);o.box(11.4,3,-6.6,1.0,7.0,1.2,BLOCK,DARK);
  o.box(-9.7,-1.2,-7,12.4,4.2,17,SHING,MOSS);roof(o,-15.9,-3.4,-15.5,1.5,2.8,5.4,SHING,MOSS,1,.4);o.box(-15.6,-1.2,-3,4.6,3.9,7.2,TRIM,TRIM);for(const z of[-12,-7])win(o,-15.9,1.3,z,-1,0,1.2,1.3);for(let i=0;i<4;i++)win(o,-12+i*2.2,1.3,1.5,0,1,1.5,1.6);for(let i=0;i<5;i++)win(o,-1.8+i*2.9,1.25,1,0,1,2.2,2.1);
  // the awnings: a tent over the deck that is highest in the middle, a second one lower to the right, each with a straight valance
  const tent=(x0,x1,z0,z1,e,h,m,b)=>{const T=[[m-b,h,z0],[m+b,h,z0]],A=[x0,e,z1],B=[x1,e,z1],C=[x1,e,z0],D=[x0,e,z0];o.quad(A,B,T[1],T[0],BLUE).tri(B,C,T[1],BLUE).tri(D,A,T[0],BLUE);for(const[p,q]of[[A,B],[B,C],[D,A]])o.quad([p[0],p[1]-.42,p[2]],[q[0],q[1]-.42,q[2]],q,p,BLUE)};tent(-8.4,9.0,1.2,19.6,2.75,5.3,1.2,1.4);tent(9.1,14.0,-7.6,14.2,2.75,3.9,10.5,1.2);
  for(let i=0;i<7;i++)o.bar([-8+i*2.75,-.1,19.4],[-8+i*2.75,2.6,19.4],.05,TRIM,5);for(let i=0;i<6;i++)o.bar([13.7,-.1,-7+i*4.1],[13.7,2.6,-7+i*4.1],.05,TRIM,5);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-5.8+i*3.1,z=6+j*5;o.bar([x,-.1,z],[x,.65,z],.05,IRON,5).box(x,.65,z,1.1,.05,1.1,TRIM);for(const g of[-1,1]){o.box(x+g*.85,-.1,z,.42,.46,.42,DECK);o.box(x+g*1.05,.36,z,.06,.46,.42,DECK)}}
  pole(o,17.5,10,13);L.push([o.done()])},
 // brown shingles over a white ground floor, a stair up to the door under a small awning
 Sailhouse(L){const o=craft(1,1,10),a=8.2,b=4.2;o.box(0,-1.2,0,2*a,3.9,2*b,TRIM,TRIM);o.box(0,2.7,0,2*a+.06,2.7,2*b+.06,SHING,SHING);roof(o,-a,a,-b,b,5.4,7.9,SHING,BROWN,0,.45);for(const x of[-3.2,-1.2,1.0,2.9,4.4,7.0])win(o,x,4.2,b+.03,0,1,x<0?1.0:.85,1.5);for(const z of[-1.6,1.0])for(const g of[-1,1])win(o,g*(a+.03),4.1,z,g,0,1.4,1.4);for(const x of[3.4,6.6])o.quad([x-.55,-.1,b+.03],[x+.55,-.1,b+.03],[x+.55,2.0,b+.03],[x-.55,2.0,b+.03],DARK);
  o.box(-5.8,2.55,b+.8,2.6,.14,1.6,TRIM,DECK);fence(o,[-7.1,b+1.6],[-4.5,b+1.6],2.7,TRIM,.95);for(let i=0;i<12;i++)o.box(-4.2+i*.27,2.5-i*.21,b+.95,.3,.05,1.0,DECK);o.bar([-4.4,3.6,b+1.5],[-1.2,1.1,b+1.5],.05,TRIM,4);win(o,-5.8,3.85,b+.03,0,1,1.0,2.1);o.quad([-7.3,4.95,b+1.7],[-4.3,4.95,b+1.7],[-4.3,5.3,b],[-7.3,5.3,b],BLUE);for(const x of[-4.6,0,4.6])o.quad([x-.4,6.25,2.95],[x+.4,6.25,2.95],[x+.4,6.75,2.13],[x-.4,6.75,2.13],DARK);
  for(let i=0;i<5;i++){const x=-6+i*3.3,k=[[.75,.76,.74],[.70,.16,.12],[.13,.25,.42]][i%3];o.bar([x-1.3,.2,b+2.4],[x,.2,b+2.4],.12,k,6,.34).bar([x,.2,b+2.4],[x+1.4,.2,b+2.4],.34,k,6,.12)}L.push([o.done()])},
 Landing(L,H,bay,X,Z){const o=craft(1,1,10),w=P=>P.map(([x,z])=>[x-X,z-Z]),Y=(x,z)=>Math.max(bay.height(x+X,z+Z)+.14,z+Z>16878?1.72:-9),APRON=w([[-11910.2,16892],[-11909.8,16901],[-11926.8,16912.2],[-11953,16914.6],[-11959,16898.4],[-11968,16880],[-11990,16877.5],[-11990,16871],[-11962,16870],[-11936,16874],[-11922.8,16876.1],[-11915,16889]]),LOT=w([[-11896.6,16825.4],[-11930.4,16809.5],[-11945.3,16833.5],[-11973.3,16860.8],[-11954.8,16866.2],[-11936,16874],[-11922.8,16876.1]]);
  pave(o,APRON,Y,TAR);pave(o,LOT,(x,z)=>Y(x,z)-.02,TAR2);for(let i=0;i<APRON.length;i++){const a=APRON[i],b=APRON[(i+1)%APRON.length];o.quad([a[0],-1.5,a[1]],[b[0],-1.5,b[1]],[b[0],Y(...b),b[1]],[a[0],Y(...a),a[1]],DECK)}
  // cars that wait in three lines for the boat, and the ones left on the lot
  let n=0;const put=(x,z,t)=>{x-=X;z-=Z;car(o,x,Y(x,z),z,t,++n)};for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const x=-11929-r*3.3-i*3.6,z=16897-r*2.6-i*4.6;if(hash(r*9+i+3)<.8&&z>16874)put(x,z,.62)}const u=[-.515,-.857],v=[-.857,.515];for(let r=0;r<4;r++)for(let i=0;i<14;i++){const x=-11917-v[0]*0+u[0]*(-2+i*2.9)-r*9.5*.857,z=16866+u[1]*(-2+i*2.9)*1+r*9.5*.30;if(inside(LOT,x-X,z-Z)&&inside(LOT,x-X+2.4,z-Z+1)&&inside(LOT,x-X-2.4,z-Z-1)&&hash(r*31+i*3.7)<.72)put(x,z,2.11)}
  L.push([o.done()])},
 Lots(L,H,bay,X,Z){const o=craft(1,1,10);let n=40;for(const[x0,z0,dx,dz,c,t]of[[6838,168,0,3.0,18,1.57],[6826,176,-1.0,3.0,14,1.57]])for(let i=0;i<c;i++){const x=x0+dx*i,z=z0+dz*i,h=bay.height(x,z);if(hash(i*2.3+x0)<.5&&h>.8&&bay.kindAt(x,z)===9)car(o,x-X,h+.08,z-Z,t,++n)}L.push([o.done()])}};
export const GONE=[[-12417.4,16850.1,3],[-12412.7,16831.3,3],[-12398.8,16852.3,3]];
