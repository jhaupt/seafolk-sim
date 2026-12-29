// The shapes of the ships that ships.js moves: a bulk carrier, a tanker, a tug with its towline, and a scow with heaps of gravel. After what passes on the Sound in general; each one is invented. Meters, bow at +z.
import {craft,parts} from './craft.js';
import {FREIGHTER,TANKER,TUG,SCOW} from './ships.js';
const HULL=[-1,0,0],W=[.90,.90,.87],GLASS=[.09,.12,.15],INK=[.08,.09,.10],STEEL=[.60,.61,.62],BUFF=[.80,.66,.40],BOTTOM=[.40,.12,.09],ORANGE=[.88,.36,.08],WIRE=[.16,.16,.16];
const SHIP=b=>[[0,b*.80,8,b*.50],[.06,b*.96,8,b*.78],[.2,b,8,b*.99],[.76,b,8,b*.99],[.89,b*.80,8.7,b*.60],[.965,b*.38,10,b*.14],[1,.25,10.8,.1]];
// the block aft where they live, five decks of it, with the bridge and its wings on top, the funnel behind, boats at the sides
const block=(o,B,z,k)=>{for(let i=0;i<4;i++)o.house(8+i*2.75,2.75,[B*.80,B*.80,z-8,z+7-i*.4],[B*.80,B*.80,z-8,z+7-i*.4],W,W,{y:[.40,.66],n:5,f:9,aft:true,off:.06});
 o.box(0,18.95,z+2,B*2.02,.35,7,W).house(19.3,3.0,[B*.52,B*.52,z-4,z+6],[B*.55,B*.55,z-4,z+6.6],W,W,{y:[.34,.80],n:5,f:11,aft:true,off:.06}).box(0,22.3,z+1,B*1.16,.25,11,W);
 for(const g of[-1,1]){for(const h of[.6,1.1])o.bar([g*B,19.3+h,z-1.5],[g*B,19.3+h,z+5.5],.06,W,3);o.bar([g*B,8,z+2],[g*B,19,z+2],.22,W,4);o.house(12.6,2.1,[1.25,.5,z-4-3.6,z-4+3.4],[1.35,.7,z-4-3.8,z-4+3.6],ORANGE,ORANGE).shift(g*(B*.80+1.7));for(const e of[-2.6,2.4])o.bar([g*(B*.80),15.6,z-4+e],[g*(B*.80+2.1),15.4,z-4+e],.16,W,4)}
 o.house(8,16.4,[2.6,2.3,z-16.5,z-10.5],[2.1,1.9,z-16.2,z-11],k,INK).box(0,20,z-13.6,5.2,1.8,6.1,W);o.box(0,8,z-13,B*1.2,5.2,8,W);
 o.bar([0,22.5,z+1],[0,31,z],.28,W,5,.12).bar([-2.8,26.5,z+.5],[2.8,26.5,z+.5],.12,W,4).box(0,28,z+.9,4.6,.35,.4,W).box(0,25,z+1.1,3,.3,.4,W);
 return o};
const bow=(o,L)=>{o.bar([0,10,L*.5-13],[0,21,L*.5-13.5],.30,BUFF,5,.16).bar([-1.5,19,L*.5-13.4],[1.5,19,L*.5-13.4],.10,BUFF,4).box(0,9.3,L*.5-17,5,1.3,2.6,STEEL);o.rail([.90,.94,.975],1.1,.07,W);return o};
const freighter=()=>{const L=FREIGHTER.len,B=FREIGHTER.beam/2,o=craft(L,B*2).hull(SHIP(B),{rake:6,deep:3,n:16,deck:[.40,.20,.16],low:INK,band:HULL,foot:BOTTOM}),z=-L*.5+21;block(o,B,z,[.12,.22,.42]);
 for(let i=0;i<5;i++){const Z=-44+i*24.5;o.box(0,8.1,Z,B*1.32,1.5,18,[.44,.24,.19],[.34,.36,.37]);for(let j=-2;j<3;j++)o.box(0,9.6,Z+j*3.4,B*1.36,.35,.5,STEEL);
  if(i<4){const C=Z+12.25,g=i%2?1:-1;o.bar([0,8,C],[0,20,C],1.25,BUFF,8,1.05).box(0,20,C,3.4,3.0,3.4,BUFF).bar([0,20.8,C],[g*3,22.6,C+20],.55,BUFF,4,.25).bar([0,24.5,C],[g*3,22.8,C+20],.07,WIRE,3).bar([0,23,C],[0,24.8,C],.4,BUFF,4)}}
 for(const g of[-1,1])for(const h of[.55,1.1])o.bar([g*(B-.3),8+h,-58],[g*(B-.3),8+h,L*.38],.05,W,3);return parts([[bow(o,L).done()]])};
const tanker=()=>{const L=TANKER.len,B=TANKER.beam/2,o=craft(L,B*2).hull(SHIP(B),{rake:6,deep:3,n:16,deck:[.20,.34,.27],low:INK,band:HULL,foot:BOTTOM}),z=-L*.5+21;block(o,B,z,[.55,.13,.10]);
 for(const x of[-2.1,-1.2,-.3,.6,1.5])o.bar([x,9.8,-58],[x,9.8,L*.34],.28,x>0?STEEL:[.52,.50,.46],5);o.box(0,10.6,6,1.5,.15,122,STEEL);for(let i=0;i<13;i++){const Z=-52+i*9.6;o.box(-.3,8.3,Z,6,1.3,.35,STEEL);if(i%2)for(const g of[-1,1]){o.bar([g*7,8.2,Z],[g*7,9.6,Z],.8,[.62,.20,.14],7);o.bar([g*9.5,8.2,Z+3],[g*9.5,11.4,Z+3],.13,W,4)}}
 for(let i=0;i<5;i++)o.bar([-B+1.5,9.7,-3+i*2.4],[B-1.5,9.7,-3+i*2.4],.26,STEEL,5);o.bar([0,8,9.5],[0,19,9.5],.75,BUFF,7,.6).bar([0,18.6,9.5],[0,19.6,-6],.35,BUFF,4,.2);
 for(const g of[-1,1])for(const h of[.55,1.1])o.bar([g*(B-.3),8+h,-58],[g*(B-.3),8+h,L*.38],.05,W,3);return parts([[bow(o,L).done()]])};
// a towline: down from the stern into the water. It hangs deep between the two
const sag=(o,a,z,k)=>{const L=[...Array(7)].map((_,i)=>{const u=i/6;return[a[0]*(1-u),a[1]-(a[1]+1.6)*u*u,a[2]+z*u]});return o.line(L,.055,k,4)};
const tug=()=>{const L=TUG.len,o=craft(L,TUG.beam).hull([[0,3.7,1.7,3.4],[.25,4.6,1.65,4.3],[.55,4.65,2.05,4.25],[.8,3.8,3.0,2.7],[.94,1.9,3.8,.8],[1,.004,4.15,.004]],{rake:1.6,deep:.45,n:13,deck:[.30,.16,.13],low:INK,band:HULL,foot:INK});
 o.house(1.9,2.9,[3.0,2.3,-4.5,8.2],[3.0,2.2,-4.5,7.9],W,[.62,.64,.63],{y:[.46,.72],n:5,f:3,off:.04}).house(4.8,2.5,[2.4,1.9,.5,7.0],[2.3,1.7,.5,6.6],W,W,{y:[.40,.70],n:3,f:3,off:.04}).house(7.3,2.6,[1.9,1.5,1.8,6.0],[2.1,1.7,1.6,6.4],W,W,{y:[.28,.82],n:3,f:3,aft:true,off:.04}).box(0,9.9,3.9,4.6,.16,5.4,[.66,.16,.12]);
 for(const g of[-1,1])o.house(4.8,4.4,[.62,.62,-3.4,-1.6],[.50,.50,-3.6,-1.9],[.66,.16,.12],INK).shift(g*1.7);
 o.bar([0,10,2.6],[0,17.5,2.4],.16,W,5,.08).bar([-1.2,13.2,2.5],[1.2,13.2,2.5],.06,W,3).box(0,12.2,3.0,2.2,.18,.3,W).bar([1.5,10,2],[1.6,14,1.9],.03,W,3);
 o.bar([-1.2,3.0,-6.4],[1.2,3.0,-6.4],.95,WIRE,9);for(const g of[-1,1]){o.box(g*1.45,1.8,-6.4,.3,2.2,1.9,BUFF);o.bar([g*1.1,1.5,-10.5],[g*1.1,2.9,-10.5],.22,BUFF,6)}
 for(const g of[-1,1])for(let i=0;i<8;i++){const q=o.at(.08+i*.11);o.bar([g*(q.b-.05),q.y-.75,q.z],[g*(q.b+.28),q.y-.75,q.z],.55,INK,8)}o.bar([-1.6,2.9,L*.5-.4],[1.6,2.9,L*.5-.4],.75,INK,7);
 o.rail([.6,.7,.8,.9],.9,.03,W);o.bar([0,3.6,-6.4],[0,2.5,-L/2],.055,BUFF,4);sag(o,[0,2.5,-L/2],-30,BUFF);return parts([[o.done()]])};
const scow=()=>{const L=SCOW.len,B=SCOW.beam,h=2.3,o=craft(L,B),S=[[-.5,1],[-.45,0],[.45,0],[.5,1]].map(([z,u])=>[z*L,u*2.0-1.1]);for(const g of[-1,1])for(let i=0;i<3;i++)o.quad([g*B/2,h,S[i][0]],[g*B/2,h,S[i+1][0]],[g*B/2,S[i+1][1],S[i+1][0]],[g*B/2,S[i][1],S[i][0]],HULL);for(let i=0;i<3;i+=2)o.quad([-B/2,S[i][1],S[i][0]],[B/2,S[i][1],S[i][0]],[B/2,S[i+1][1],S[i+1][0]],[-B/2,S[i+1][1],S[i+1][0]],HULL);for(const z of[S[0],S[3]])o.quad([-B/2,h,z[0]],[B/2,h,z[0]],[B/2,z[1],z[0]],[-B/2,z[1],z[0]],HULL);
 o.quad([-B/2,h,-L/2],[B/2,h,-L/2],[B/2,h,L/2],[-B/2,h,L/2],[.34,.29,.25]);const w=B*.40,l=L*.42;for(const g of[-1,1]){o.box(g*w,h,0,.35,2.6,l*2,HULL);o.box(0,h,g*l,w*2,2.6,.35,HULL);for(let i=0;i<14;i++)o.box(g*(w+.35),h,(i/13-.5)*l*2,.35,2.5,.25,HULL)}
 // heaps of gravel, as a crane drops them
 {const n=36,m=10,H=(x,z)=>{let y=1.7;for(const[a,b,r]of[[-.4,-26,7.6],[.5,-17.5,8.0],[-.2,-8.5,7.4],[.3,.8,8.2],[-.4,10,7.7],[.2,18.8,8.1],[-.2,27,7.2]])y=Math.max(y,r*.62-Math.hypot(x-a,(z-b))*.62+1.9);return y+.16*Math.sin(x*3.1+z*1.7)*Math.sin(z*2.3-x)};o.sheet([...Array(n+1)].map((_,i)=>[...Array(m+1)].map((_,j)=>{const x=(j/m-.5)*2*(w-.2),z=(i/n-.5)*2*(l-.2);return[x,h+H(x,z)-.6,z]})),[.56,.47,.36])}
 for(const g of[-1,1]){o.bar([g*(B/2-1),h,-L/2+1.5],[g*(B/2-1),h+.9,-L/2+1.5],.25,INK,6);o.bar([g*(B/2-1),h+.4,L/2-1],[0,.6,L/2+9],.05,WIRE,4)}o.bar([0,.6,L/2+9],[0,-1.4,L/2+20],.06,BUFF,4);
 for(const z of[-L/2+2,L/2-2])o.bar([0,h,z],[0,h+3.4,z],.08,W,4);return parts([[o.done()]])};
// a research vessel: white over blue, a big working deck aft with a frame that swings the submersible over the stern
const research=()=>{const L=RESEARCH.len,B=RESEARCH.beam/2,o=craft(L,B*2).hull([[0,B*.86,1.7,B*.8],[.3,B,1.6,B*.96],[.55,B,2.2,B*.92],[.8,B*.8,3.3,B*.5],[.94,B*.38,4.1,B*.14],[1,.004,4.5,.004]],{rake:2.6,deep:.4,n:14,deck:[.30,.42,.38],low:W,band:HULL,foot:BOTTOM});
 o.house(2.0,2.6,[B*.82,B*.66,-1.5,L*.5-7],[B*.82,B*.62,-1.5,L*.5-7.4],W,[.62,.66,.66],{y:[.42,.70],n:7,f:5,off:.04}).house(4.6,2.5,[B*.70,B*.52,0,L*.5-9],[B*.68,B*.50,0,L*.5-9.4],W,W,{y:[.40,.72],n:5,f:5,off:.04}).house(7.1,2.5,[B*.60,B*.46,1.5,L*.5-9.8],[B*.68,B*.54,1.3,L*.5-9.4],W,W,{y:[.30,.82],n:4,f:5,aft:true,off:.04});
 o.bar([0,9.6,3],[0,17,2.6],.18,W,5,.08).bar([-1.6,13,2.8],[1.6,13,2.8],.08,W,4).box(0,11.4,3.4,2.4,.2,.35,W).house(4.6,3.4,[.8,.7,-3.4,-1.4],[.65,.6,-3.5,-1.7],[.14,.30,.44],INK);ball_(o,[1.5,10.6,1.8],.75);
 for(const g of[-1,1])o.bar([g*(B-.7),1.6,-L*.5+2.2],[g*(B-1.0),7.4,-L*.5-.4],.22,BUFF,5);o.bar([-(B-1),7.4,-L*.5-.4],[B-1,7.4,-L*.5-.4],.26,BUFF,5).bar([0,7.3,-L*.5-.4],[0,5.6,-L*.5-.4],.03,WIRE,3);
 o.bar([2.6,1.7,-6],[2.6,5.4,-6],.35,BUFF,7).bar([2.6,5.3,-6],[-1.6,7.2,-10],.22,BUFF,4,.12).box(-2.2,1.6,-5.4,2.4,2.3,3.6,[.70,.34,.12]).box(.6,1.6,-10,1.8,.9,2.2,STEEL);o.rail([.02,.16,.30],1.05,.03,W);o.rail([.72,.82,.92],1.0,.03,W);return parts([[o.done()]])};
const ball_=(o,[x,y,z],r)=>o.sheet([...Array(6)].map((_,i)=>{const b=i/5*Math.PI,R=Math.sin(b)*r+.001;return[...Array(10)].map((_,j)=>{const a=j/9*6.28318;return[x+Math.cos(a)*R,y+Math.cos(b)*r,z+Math.sin(a)*R]})}),W);
export const RESEARCH={len:34,beam:9};
export const makeShapes=()=>({research:research(),freighter:freighter(),tanker:tanker(),tug:tug(),scow:scow()});
