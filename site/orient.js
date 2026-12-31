// What people know Orient's harbor by: the red shed of the Orient Yacht Club at the end of the village wharf, and the white church with the square tower on Village Lane behind it.
// Footprints: OpenStreetMap. Heights and roof lines of both, and the tower: measured in the USGS laser survey of 2024. Look: public photographs from the air. The church's windows, the shed's north side and the cars are guesses.
// Drawn by lighthouse.js like Greenport's. Local meters: z the way the front looks, x to the right as seen from the front, y above the foot.
import {craft} from './craft.js';
import {car} from './cars.js';
import {turn,win,W,TRIM,PANE,IRON} from './lighthouse.js';
import {pole} from './greenport.js';
import {roof} from './portjeff.js';
const RED=[.42,.11,.10],PALE=[.66,.66,.64],GRAY=[.36,.36,.36],WOOD=[.50,.46,.40],TAR=[.36,.36,.36],LINE=[.80,.79,.74],BLUE=[.13,.27,.52],PINK=[.80,.50,.44],CLOTH=[[.12,.24,.55],[.10,.30,.62],[.36,.37,.38],[.80,.80,.78],[.12,.24,.55]];
export const TOWN=[['Orientclub',-16276.1,22363.4,2.07,[.987,-.161]],['Orientwharf',-16350.7,22377.9,2.05,[0,1]],['Orientchurch',-16540.4,22654.7,4.4,[.983,.181]]];
// the edges of the wharf from the shore to the yacht club: north side, south side
const N=[[-61.6,22.5],[-45.3,18.9],[-13.6,9.9],[13.6,3.6],[49.9,-3.2],[60.8,-4.5]],S=[[-61.6,11.7],[-45.3,8.1],[-13.6,-1.4],[13.6,-7.7],[49.9,-14.9],[60.8,-18.5]];
export const DRAW={
 // the gable with the awning looks out over the bay, the long side with the two little sheds to the south, which is to the right
 Orientclub(L){const o=craft(1,1,10),a=4.3,b=10.7,e=3.7,r=5.4;o.box(0,-.3,0,2*a,e+.3,2*b,RED,RED);roof(o,-a,a,-b,b,e,r,RED,PALE,1,.3);for(const x of[-a,a])for(const z of[-b,b])o.box(x,0,z,.16,e,.16,TRIM);
  const at=f=>b-2*b*f;for(const q of[-.85,0,.85])win(o,a,1.75,at(.15)+q,1,0,.72,1.2);for(const f of[.27,.37,.64,.75])win(o,a,1.75,at(f),1,0,.95,1.25);
  for(const[f,w]of[[.52,2.7],[.88,5]]){const z=at(f),X=a+1.9;o.box(a+.95,0,z,1.9,2.1,w,RED,GRAY);o.quad([X+.2,2.15,z-w/2-.15],[X+.2,2.15,z+w/2+.15],[a,2.75,z+w/2+.15],[a,2.75,z-w/2-.15],GRAY);for(const g of[-1,1])o.tri([a,2.1,z+g*w/2],[X,2.1,z+g*w/2],[a,2.7,z+g*w/2],RED);
   for(const c of w>4?[-1.2,1.2]:[0]){const D=X+.05,h=.75;o.box(D,.05,z+c,.06,1.9,1.5,RED);for(const g of[-1,1]){o.bar([D+.05,.1,z+c+g*h],[D+.05,1.95,z+c+g*h],.05,TRIM,4);o.bar([D+.05,g>0?1.95:.1,z+c-h],[D+.05,g>0?1.95:.1,z+c+h],.05,TRIM,4);o.bar([D+.05,g>0?.1:1.95,z+c-h],[D+.05,g>0?1.95:.1,z+c+h],.045,TRIM,4)}}}
  for(const z of[-7,-2.5,2.5,7])win(o,-a,1.75,z,-1,0,1.0,1.25);o.box(0,0,-b-.04,2.6,2.5,.08,TRIM);win(o,-2.7,1.75,-b,0,-1,.9,1.2);win(o,2.7,1.75,-b,0,-1,.9,1.2);
  // the awning in broad stripes, on thin posts, with the doors behind it
  for(let i=0;i<9;i++){const x=-a+2*a*i/9,X=x+2*a/9,c=i%4===2?PINK:BLUE;o.quad([x,2.35,b+3.4],[X,2.35,b+3.4],[X,3.3,b+.05],[x,3.3,b+.05],c).quad([x,2.05,b+3.4],[X,2.05,b+3.4],[X,2.35,b+3.4],[x,2.35,b+3.4],c)}for(const x of[-4.2,-1.4,1.4,4.2])o.bar([x,0,b+3.35],[x,2.35,b+3.35],.035,TRIM,5);for(const x of[-.75,.75])win(o,x,1.15,b,0,1,1.4,2.1);for(const x of[-3,3])win(o,x,1.7,b,0,1,1.3,1.3);
  // round tables on the deck, and the flagstaff at the edge
  for(const[x,z]of[[-3.6,15.6],[4.2,15.4],[6.6,12.6]]){turn(o,[[.72,.62],[.76,.62],[.78,.02]],WOOD,10,x,z);o.bar([x,0,z],[x,.74,z],.05,WOOD,5);for(let i=0;i<4;i++){const q=.6+i*1.571;o.box(x+Math.cos(q)*1.05,.4,z+Math.sin(q)*1.05,.42,.06,.42,WOOD);o.bar([x+Math.cos(q)*1.05,0,z+Math.sin(q)*1.05],[x+Math.cos(q)*1.05,.4,z+Math.sin(q)*1.05],.05,WOOD,4)}}pole(o,.4,16.9,9);
  for(const[x,z]of[[-1.6,4],[1.4,-3.4],[-1.2,-6]]){o.bar([x,4.6,z],[x,5.9,z],.16,PALE,6)}L.push([o.done()])},
 // paving with a low timber along each side, dinghies under covers along the south one, cars nose to the north one
 Orientwharf(L){const o=craft(1,1,10),Y=.06;for(let i=1;i<N.length;i++){const[a,b,c,d]=[N[i-1],N[i],S[i],S[i-1]];o.quad([a[0],Y,a[1]],[b[0],Y,b[1]],[c[0],Y,c[1]],[d[0],Y,d[1]],TAR);for(const[p,q]of[[a,b],[d,c]])o.bar([p[0],.14,p[1]],[q[0],.14,q[1]],.13,WOOD,5)}
  const at=(E,x)=>{let i=1;while(i<E.length-1&&E[i][0]<x)i++;const[p,q]=[E[i-1],E[i]],t=(x-p[0])/(q[0]-p[0]),l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[x,p[1]+(q[1]-p[1])*t,(q[0]-p[0])/l,(q[1]-p[1])/l]};
  let n=1400;for(let i=0;i<19;i++){const x=-42+i*3,[X,z,ux,uz]=at(N,x),p=[X,z-.3],q=[X+uz*4.9+ux*1.4,z-.3-ux*4.9+uz*1.4],T=Y+.012;o.quad([p[0]-ux*.05,T,p[1]-uz*.05],[p[0]+ux*.05,T,p[1]+uz*.05],[q[0]+ux*.05,T,q[1]+uz*.05],[q[0]-ux*.05,T,q[1]-uz*.05],LINE);
   if([1,2,5,8,9,13,16].includes(i))car(o,(p[0]+q[0])/2+ux*1.5,Y,(p[1]+q[1])/2+uz*1.5,Math.atan2(p[0]-q[0],p[1]-q[1]),++n)}
  for(let i=0;i<5;i++){const[x,z,ux,uz]=at(S,56-i*2.5),nx=-uz,nz=ux,c=CLOTH[i],P=(t,w,y)=>[x+nx*(.5+t)+ux*w,Y+y,z+nz*(.5+t)+uz*w],R=[[0,.62,.75],[1.2,.78,.95],[2.6,.72,1.1],[3.8,.38,1.0],[4.4,.05,.95]];
   for(let k=1;k<R.length;k++){const[t,w,h]=R[k-1],[T,V,H]=R[k];for(const g of[-1,1]){o.quad(P(t,g*w,h-.25),P(T,g*V,H-.25),P(T,0,H),P(t,0,h),c).quad(P(t,g*w*.5,.3),P(T,g*V*.5,.32),P(T,g*V,H-.25),P(t,g*w,h-.25),c)}}o.quad(P(0,-.31,.3),P(0,.31,.3),P(0,.62,.5),P(0,-.62,.5),c);o.bar(P(3.0,0,.9),P(3.0,0,6.2),.035,PALE,5);for(const t of[.8,3])o.box(P(t,0,0)[0],Y,P(t,0,0)[2],.5,.34,.5,WOOD)}
  L.push([o.done()])},
 // a white wooden church, its square tower over the front with a pinnacle on each corner
 Orientchurch(L){const o=craft(1,1,10),a=5.0,z0=-20,z1=2,e=6.5,r=9.9,G=[.60,.60,.58];o.box(0,-1,(z0+z1)/2,2*a,e+1,z1-z0,W,W);roof(o,-a,a,z0,z1,e,r,W,G,1,.3);o.box(0,-1,3.1,7.4,6.6,2.2,W,W);roof(o,-3.7,3.7,2,4.2,5.6,7.4,W,G,1,.2);o.box(0,0,4.24,1.9,2.9,.08,[.22,.20,.18]);for(const x of[-2.5,2.5])win(o,x,2.6,4.2,0,1,.8,2.4);win(o,0,4.7,4.2,0,1,.9,1.1);
  const t=2.4;o.box(0,e,0,2*t,6.7,2*t,W,W);o.box(0,13.0,0,2*t+.5,.28,2*t+.5,TRIM,TRIM);for(const[x,z]of[[0,1],[1,0],[0,-1],[-1,0]]){win(o,x*t,11.1,z*t,x,z,1.3,2.0);o.box(x*t,13.25,z*t,x?.14:2*t,.55,z?.14:2*t,TRIM)}for(const x of[-t,t])for(const z of[-t,t]){o.box(x,13.2,z,.42,.95,.42,TRIM);o.bar([x,14.1,z],[x,14.9,z],.17,TRIM,4,.02)}
  for(const g of[-1,1])for(let i=0;i<4;i++)win(o,g*a,3.3,-2.5-i*4.6,g,0,1.2,3.4);o.box(2.6,8.0,-7.5,.8,2.6,.8,[.44,.22,.17]);L.push([o.done()])}};
// the plain blocks that stood in these places
export const GONE=[[-16275.2,22364.1,3],[-16547.8,22652.9,4]];
