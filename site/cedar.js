// The old lighthouse on Cedar Point: a granite house of 1868 on a round granite pier, out since 1934, and the small steel tower at the edge of the stones that carries the light now.
// Footprint, heights and roof lines, the pier and the shed: measured in the USGS laser survey of 2024. Look: public photographs. The lantern was off the tower for repair in that survey: it is drawn as in the photographs of before.
// Guesses: the windows of the west end and of the tower's far side, and the shape of the steel tower; its height is the chart's.
// Drawn by lighthouse.js like Greenport's. Local meters: z the way the front looks (southwest, over the bay), x to the right as seen from the front, y above the top of the pier.
import {craft} from './craft.js';
import {turn,disc,rail,win,PANE,IRON,TRIM} from './lighthouse.js';
import {roof} from './portjeff.js';
const STONE=[.74,.70,.61],PIER=[.60,.57,.52],SLATE=[.17,.17,.19],RUST=[.42,.20,.14],DOOR=[.33,.29,.25],WHITE=[.86,.86,.83],TIN=[.40,.41,.43],STEEL=[.62,.64,.65],GREEN=[.05,.36,.22];
export const TOWN=[['Cedar',-20104.2,11744.3,3.45,[.515,-.857]],['Cedarlight',-20022.7,11697.8,1.9,[0,-1]]];
export const FAR=['Cedar','Cedarlight'];
// a window under a flat stone, and the small half-round one in a gable
const arch=(o,x,y,z,nx,nz,r)=>{for(const[R,d,k]of[[r+.13,.05,TRIM],[r,.09,PANE]])for(let i=0;i<8;i++){const p=j=>{const a=j/8*Math.PI,c=-R*Math.cos(a);return[x-nz*c+nx*d,y+R*Math.sin(a),z+nx*c+nz*d]};o.tri([x+nx*d,y,z+nz*d],p(i),p(i+1),k)}return o};
export const DRAW={
 Cedar(L){const s=craft(1,1,10),o=craft(1,1,10),p=craft(1,1,10),E=7.0,R=8.7,x0=-5,x1=5,z1=4.7,b0=-.95,b1=-5.1,a0=-1.5,rz=1.6,rx=2.05,f=(q,y)=>[q[0],y,q[1]];
  turn(p,[[-4,8.75],[-.35,8.5],[-.35,8.62],[0,8.62]],PIER,28);disc(p,0,8.62,PIER,28);L.push([p.done(),1]);
  // the walls, an L with the tower in its corner
  const W=[[x0,z1],[x1,z1],[x1,b1],[b0,b1],[b0,a0],[x0,a0]];W.forEach((q,i)=>{const n=W[(i+1)%6];s.quad(f(q,0),f(n,0),f(n,E),f(q,E),STONE)});
  s.tri([x0,E,a0],[x0,E,z1],[x0,R,rz],STONE).tri([x1,E,b1],[b0,E,b1],[rx,R,b1],STONE);
  // the two long roofs meet in a hip over the front corner; a gable in the middle of each front
  const v=.3,e=E-.12;const w=2.75;o.quad([x0-v,e,z1+v],[-w-v,e,z1+v],[0,R,rz],[x0-v,R,rz],SLATE).quad([w+v,e,z1+v],[x1+v,e,z1+v],[rx,R,rz],[0,R,rz],SLATE).quad([x0-v,e,a0-v],[x0-v,R,rz],[rx,R,rz],[b0-v,e,a0-v],SLATE).quad([x1+v,e,z1+v],[x1+v,e,w+v-.3],[rx,R,-.3],[rx,R,rz],SLATE).quad([x1+v,e,-w-v-.3],[x1+v,e,b1-v],[rx,R,b1-v],[rx,R,-.3],SLATE).quad([b0-v,e,a0-v],[rx,R,rz],[rx,R,b1-v],[b0-v,e,b1-v],SLATE);
  for(const[c,out]of[[0,(a,d,y)=>[a,y,z1+d]],[-.3,(a,d,y)=>[x1+d,y,-.3-a]]]){const deep=c?-(x1-rx):-(z1-rz);s.tri(out(-w,.02,E),out(w,.02,E),out(0,.02,R),STONE);
   for(const g of[-1,1]){o.quad(out(g*(w+v),.35,e),out(0,.35,R+.03),out(0,deep,R+.03),out(g*(w+v),deep,e),SLATE);o.bar(out(g*(w+v),.33,e-.05),out(0,.33,R-.05),.12,TRIM,4)}}
  for(const g of[-1,1]){o.bar([x0-v,e-.03,g<0?a0-v:z1+v],[x0-v,R-.03,rz],.11,TRIM,4);o.bar([g<0?b0-v:x1+v,e-.03,b1-v],[rx,R-.03,b1-v],.11,TRIM,4)}
  for(const[a,b]of[[[x0-v,z1+.12],[-w-v,z1+.12]],[[w+v,z1+.12],[x1+.12,z1+.12]],[[x1+.12,z1+.12],[x1+.12,w-.3+v]],[[x1+.12,-w-.3-v],[x1+.12,b1-v]],[[x0-v,a0-.1],[b0,a0-.1]]])o.bar(f(a,E-.16),f(b,E-.16),.15,TRIM,4);
  const face=(x,z,nx,nz,A,mid)=>{for(const a of A){const X=x-nz*a*-1,Z=z+nx*a*-1;if(a||!mid)win(o,X,2.2,Z,nx,nz,.85,1.65,STONE);win(o,X,5.0,Z,nx,nz,.85,1.65,STONE)}};
  face(0,z1,0,1,[-2.75,0,2.75],1);face(x1,-.3,1,0,[-2.75,0,2.75]);face(rx,b1,0,-1,[-1.1,1.1]);face(x0,rz,-1,0,[-1.3,1.3]);arch(o,0,7.25,z1+.03,0,1,.42);arch(o,x1+.03,7.25,-.3,1,0,.42);arch(o,rx,7.15,b1,0,-1,.42);arch(o,x0,7.15,rz,-1,0,.42);
  // the wide door, in a flat arch
  o.box(0,.02,z1+.03,1.95,2.45,.1,DOOR);for(let i=0;i<8;i++){const q=j=>{const a=j/8*Math.PI;return[-.975*Math.cos(a),2.47+.42*Math.sin(a),z1+.08]};o.tri([0,2.47,z1+.08],q(i),q(i+1),DOOR)}o.box(0,.02,z1+.09,.05,2.75,.04,[.2,.18,.16]);
  o.box(-4.4,8.2,1.9,.85,1.75,.6,PIER,SLATE);
  // the tower
  const tx=-1.75,tz=-2.35,t=1.32,H=9.75;s.box(tx,0,tz,2*t,H,2*t,STONE);L.push([s.done(),1]);o.box(tx,H-.35,tz,2*t+.3,.35,2*t+.3,TRIM).box(tx,H,tz,2*t+.75,.16,2*t+.75,IRON,IRON);
  for(const[nx,nz]of[[0,-1],[-1,0]]){win(o,tx+nx*t,2.1,tz+nz*t,nx,nz,.75,1.6,STONE);win(o,tx+nx*t,8.25,tz+nz*t,nx,nz,.75,1.1,STONE);for(const[r,d,k]of[[.55,.04,TRIM],[.38,.09,PANE]])for(let i=0;i<12;i++){const q=j=>{const a=j/12*6.28318,c=r*Math.cos(a);return[tx+nx*(t+d)-nz*c,5.1+r*Math.sin(a),tz+nz*(t+d)+nx*c]};o.tri([tx+nx*(t+d),5.1,tz+nz*(t+d)],q(i),q(i+1),k)}}
  const D=H+.16,h=1.62;for(const[a,b]of[[[-h,-h],[h,-h]],[[h,-h],[h,h]],[[h,h],[-h,h]],[[-h,h],[-h,-h]]]){for(const y of[.5,1])o.bar([tx+a[0],D+y,tz+a[1]],[tx+b[0],D+y,tz+b[1]],.028,IRON,3);for(const u of[0,.5])o.bar([tx+a[0]+(b[0]-a[0])*u,D,tz+a[1]+(b[1]-a[1])*u],[tx+a[0]+(b[0]-a[0])*u,D+1,tz+a[1]+(b[1]-a[1])*u],.035,IRON,3)}
  turn(o,[[D,1.12],[D+.85,1.12]],RUST,8,tx,tz);turn(o,[[D+.85,1.05],[D+2.15,1.05]],[.40,.42,.42],8,tx,tz);for(let i=0;i<8;i++){const a=i/8*6.28318;o.bar([tx+1.08*Math.cos(a),D+.85,tz+1.08*Math.sin(a)],[tx+1.08*Math.cos(a),D+2.15,tz+1.08*Math.sin(a)],.05,RUST,3)}
  turn(o,[[D+2.1,1.3],[D+2.22,1.32],[D+2.95,.3],[D+3.0,.12]],RUST,8,tx,tz);disc(o,D+2.1,1.3,RUST,8,tx,tz);o.bar([tx,D+2.95,tz],[tx,D+3.3,tz],.17,RUST,8).bar([tx,D+3.3,tz],[tx,D+4.2,tz],.03,IRON,3);
  rail(o,0,8.35,24);
  // the white shed on the beach side
  o.box(11,-2.3,1.9,3,2.9,2.4,WHITE);roof(o,9.5,12.5,.7,3.1,.6,1.5,WHITE,TIN,0,.25);L.push([o.done()])},
 // three thin legs with crosspieces, a small platform, green boards
 Cedarlight(L,H){const o=craft(1,1,10),P=[0,1,2].map(i=>{const a=i*2.0944+.5;return[.62*Math.cos(a),.62*Math.sin(a)]}),T=H-.7,n=6;o.box(0,-1.5,0,2.2,1.9,2.2,PIER);P.forEach((p,i)=>{const q=P[(i+1)%3];o.bar([p[0],.3,p[1]],[p[0],T+.9,p[1]],.045,STEEL,5);
   for(let k=0;k<=n;k++){const y=.5+(T-.5)*k/n,Y=.5+(T-.5)*(k+1)/n;o.bar([p[0],y,p[1]],[q[0],y,q[1]],.025,STEEL,3);if(k<n)o.bar([p[0],y,p[1]],[q[0],Y,q[1]],.02,STEEL,3)}});o.box(0,T,0,1.3,.06,1.3,STEEL);
  for(const z of[-.75,.75])o.box(0,T-2.1,z,1.1,1.1,.04,GREEN);o.bar([0,T+.06,0],[0,H-.15,0],.05,STEEL,5).bar([0,H-.15,0],[0,H+.12,0],.11,GREEN,8);L.push([o.done()])}};
// the plain block that stood in the lighthouse's place
export const GONE=[[-20104,11744.5,6]];
