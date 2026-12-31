// The north end of the Shinnecock Canal: the light on the east jetty, and the big sheds of the boatyards on the west side.
// Position, color and height of the light: NOAA charts. That it stands on a frame of steel is a guess, there was no picture of it.
// Footprints of the sheds: OpenStreetMap contributors (ODbL); which way the roofs run and their colors: the public USGS aerial photograph. Their heights, the metal walls and the doors are guesses.
// Drawn by lighthouse.js. x right as seen from the front, z toward the one who looks, heights above the chart's zero.
import {craft} from './craft.js';
import {IRON,TRIM,PANE} from './lighthouse.js';
const STEEL=[.62,.63,.62],CONC=[.60,.58,.53],GREEN=[.05,.36,.20],DOOR=[.62,.64,.64];
export const TOWN=[['Canallight',244.6,-4175.8,0,[0,1]],['Canalyards',309.6,-4785.6,2.7,[0,-1]]];
export const FAR=['Canalyards'];
// the middle of one end and of the other,width,eave,ridge,doors at the end toward the water
const SHEDS=[[[-48.5,-17.6],[5.4,-33.0],20.2,6.2,8.6,3],[[-10.0,128.1],[24.9,117.6],42,6.4,10.0,2],[[6.8,2.7],[22.7,3.6],17.5,5.2,7,1],[[26.3,0.0],[47.1,-4.5],18,5.4,7.6,1],[[-27.2,-144.3],[-15.9,-147.1],22,4.6,6.2,1]];
// big sheds with gable roofs and doors at both ends, also for the other yards (yards.js)
export function sheds(o,S){S.forEach(([A,B,w,e,r,n,wall,roof],j)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],q=[-d[1],d[0]],h=w/2,f=(t,c,Y)=>[A[0]+d[0]*t+q[0]*c,Y,A[1]+d[1]*t+q[1]*c],k=wall||[[.72,.75,.77],[.55,.62,.68],[.78,.77,.72]][j%3],R=roof?roof:j===1?[.50,.54,.58]:[.80,.81,.80];
  for(const g of[-1,1]){o.quad(f(0,g*h,-2),f(l,g*h,-2),f(l,g*h,e),f(0,g*h,e),k);o.quad(f(-.3,g*(h+.3),e-.05),f(l+.3,g*(h+.3),e-.05),f(l+.3,0,r),f(-.3,0,r),R);
   for(let t=3;t<l-1;t+=4){o.bar(f(t,g*(h+.04),0),f(t,g*(h+.04),e),.05,TRIM,3);o.bar(f(t,g*(h+.3),e),f(t,0,r+.05),.04,TRIM,3)}
   for(let t=5;t<l-3;t+=8)o.quad(f(t-1.6,g*(h+.05),e-1.5),f(t+1.6,g*(h+.05),e-1.5),f(t+1.6,g*(h+.05),e-.6),f(t-1.6,g*(h+.05),e-.6),PANE)}
  o.bar(f(-.3,0,r+.05),f(l+.3,0,r+.05),.18,TRIM,4);
  for(const[t,g]of[[0,-1],[l,1]]){o.quad(f(t,-h,-2),f(t,h,-2),f(t,h,e),f(t,-h,e),k).tri(f(t,-h,e),f(t,h,e),f(t,0,r),k);const D=Math.min(6.5,w/n*.6),T=e-.7;for(let i=0;i<n;i++){const c=w*((i+.5)/n-.5);o.quad(f(t+g*.06,c-D/2,0),f(t+g*.06,c+D/2,0),f(t+g*.06,c+D/2,T),f(t+g*.06,c-D/2,T),DOOR);for(let y=.6;y<T;y+=.6)o.bar(f(t+g*.09,c-D/2,y),f(t+g*.09,c+D/2,y),.025,TRIM,3)}}})}
export const DRAW={Canallight(L,H){const o=craft(1,1,10),c=craft(1,1,10),f=y=>1.05-.62*(y-2.6)/(H-3.4);
 c.box(0,-2,0,3.4,4.6,3.4,CONC);L.push([c.done(),7]);
 const Y=[2.6,2.6+(H-3.4)/3,2.6+(H-3.4)*2/3,H-.8],S=[[-1,-1],[1,-1],[1,1],[-1,1]];
 S.forEach(([a,b],i)=>{const[c_,d]=S[(i+1)%4];o.bar([a*f(Y[0]),Y[0],b*f(Y[0])],[a*f(Y[3]),Y[3],b*f(Y[3])],.07,STEEL,4);for(let j=0;j<3;j++){const p=f(Y[j]),q=f(Y[j+1]);o.bar([a*q,Y[j+1],b*q],[c_*q,Y[j+1],d*q],.045,STEEL,3);o.bar([a*p,Y[j],b*p],[c_*q,Y[j+1],d*q],.035,STEEL,3)}});
 o.box(0,H-.8,0,1.3,.08,1.3,STEEL);for(const[x,z,w,d]of[[0,.72,1.2,.04],[0,-.72,1.2,.04],[.72,0,.04,1.2],[-.72,0,.04,1.2]])o.box(x,H-2.3,z,w,1.2,d,GREEN);
 for(let y=2.8;y<H-1;y+=.32)o.bar([-.2,y,f(y)+.02],[.2,y,f(y)+.02],.02,IRON,3);o.box(0,H-.7,0,.28,.5,.28,GREEN);L.push([o.done()])},
 Canalyards(L){const o=craft(1,1,10);sheds(o,SHEDS);L.push([o.done()])}};
// the plain blocks that stood in these places
export const GONE=[[331,-4760,16],[302,-4908,16],[295,-4789,16],[273,-4783,16],[331,-4640,16]];
