// The lighthouses in these waters, each drawn after public photographs. Position and height of the light: NOAA charts. Footprints of the houses ashore: the building data. The rest, by eye from the pictures.
import * as T from 'three';
import {PLACE,PULL,NOISE} from './shore.js';
import {craft,parts} from './craft.js';
import * as GP from './greenport.js';
import * as PJ from './portjeff.js';
import * as SI from './shelter.js';
import * as SG from './sagharbor.js';
import * as MK from './montauk.js';
import * as OR from './orient.js';
import * as NS from './newsuffolk.js';
import * as CP from './cedar.js';
import * as GI from './gardiners.js';
import * as PL from './plum.js';
import * as FI from './fishers.js';
import * as RI from './robins.js';
import * as GG from './greatgull.js';
import * as CN from './canal.js';
import * as YD from './yards.js';
import * as SS from './southshore.js';
import * as HB from './hamptonbays.js';
import * as DN from './dunes.js';
import * as WS from './waterside.js';
import {LOT} from './cars.js';
export const W=[.90,.89,.85],BLACK=[.085,.085,.095],RUST=[.20,.14,.11],GRAN=[.56,.47,.37],GREY=[.50,.49,.47],TRIM=[.88,.87,.83],ROOF=[.36,.32,.28],SLATE=[.15,.15,.17],PANE=[.09,.12,.15],LAMP=[.70,.78,.80],IRON=[.16,.16,.17],COPPER=[.30,.42,.37];
// name, x, z, height of the ground, which way the front looks (world x west, z north)
export const LIGHTS=[['Orient',-23248,25377,0,[.8,.6]],['Bug',-16317,19400,0,[-.35,-.94]],['Stratford',50575,13860,0,[0,-1]],['Plum',-24286,26516,7.8,[1,0]],['OldField',52025,4636,12.9,[0,1]],['Horton',-4580,16660,22.6,[0,1]]];
// a round (or many sided) wall with a different radius at each height
const turn=(o,L,k,n=16,x=0,z=0,a0=0)=>o.sheet(L.map(([y,r])=>[...Array(n+1)].map((_,i)=>{const a=a0-i/n*6.28318;return[x+r*Math.cos(a),y,z+r*Math.sin(a)]})),k),disc=(o,y,r,k,n=16,x=0,z=0,a0=0)=>{for(let i=0;i<n;i++){const a=a0+i/n*6.28318,b=a0+(i+1)/n*6.28318;o.tri([x,y,z],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+r*Math.cos(a),y,z+r*Math.sin(a)],k)}return o},
 rail=(o,y,r,n,x=0,z=0,h=1.05,k=IRON)=>{for(let i=0;i<n;i++){const a=i/n*6.28318,b=(i+1)/n*6.28318,p=[x+r*Math.cos(a),y,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y,z+r*Math.sin(b)];o.bar(p,[p[0],y+h,p[2]],.035,k,3);for(const f of[.5,1])o.bar([p[0],y+h*f,p[2]],[q[0],y+h*f,q[2]],.028,k,3)}return o};
export {turn,disc,rail};
// a sash window in a wall: middle, which way the wall looks, width and height
export const win=(o,x,y,z,nx,nz,w=.9,h=1.6,k=TRIM)=>{const at=(a,b,d)=>[x-nz*a+nx*d,y+b,z+nx*a+nz*d],q=(a,A,b,B,d,c)=>o.quad(at(a,b,d),at(A,b,d),at(A,B,d),at(a,B,d),c);q(-w/2-.13,w/2+.13,-h/2-.13,h/2+.13,.05,k);q(-w/2,w/2,-h/2,h/2,.12,PANE);q(-w/2,w/2,-.03,.03,.17,k);q(-.02,.02,-h/2,h/2,.17,k);return o};
export const lamp=(L,x,y,z,r,h,n,roof=BLACK)=>{// the lantern: panes, bars, a cone with a ball on top
 const g=craft(1,1,10),o=craft(1,1,10);turn(g,[[y,r*.93],[y+h,r*.93]],LAMP,n,x,z);for(let i=0;i<n;i++){const a=i/n*6.28318;o.bar([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(a),y+h,z+r*Math.sin(a)],.05,roof,3)}turn(o,[[y+h-.08,r*1.18],[y+h+.05,r*1.2],[y+h+r*.55,r*.5],[y+h+r*.8,.12]],roof,n,x,z);disc(o,y+h-.08,r*1.18,roof,n,x,z);o.bar([x,y+h+r*.75,z],[x,y+h+r*.95,z],.20,roof,8).bar([x,y+h+r*.95,z],[x,y+h+r*.95+.7,z],.03,roof,3);o.bar([x,y+.2,z],[x,y+h*.8,z],r*.35,W,8);L.push([g.done(),3],[o.done()])};
// a gabled house in the middle, long side along z: half width, half length, foot, eave, ridge
export const gable=(o,hw,hl,y,e,r,k,roof,over=.4)=>{const c=(a,b,Y)=>[a*hw,Y,b*hl];o.quad(c(-1,1,y),c(1,1,y),c(1,1,e),c(-1,1,e),k).quad(c(1,-1,y),c(-1,-1,y),c(-1,-1,e),c(1,-1,e),k);for(const g of[-1,1]){o.quad(c(g,-1,y),c(g,1,y),c(g,1,e),c(g,-1,e),k);o.tri(c(-1,g,e),c(1,g,e),[0,r,g*hl],k);const d=(r-e)/hw*over,z=hl+over;o.quad([g*(hw+over),e-d,-z],[g*(hw+over),e-d,z],[0,r+.05,z],[0,r+.05,-z],roof);for(const s of[-1,1])o.bar([g*(hw+over),e-d-.08,s*z],[0,r-.03,s*z],.16,TRIM,4);o.bar([g*(hw+over),e-d-.08,-z],[g*(hw+over),e-d-.08,z],.12,TRIM,4)}return o};
const MAKE={
 // the coffee pot: rusty caisson, white below and black above, two galleries. Height of the light 20.3 m
 Orient(L,H){const c=craft(1,1,10),o=craft(1,1,10);turn(c,[[-5,3.9],[6.6,3.9],[7.6,4.2],[8.1,5.3],[8.35,5.35]],(j,i)=>i<2?RUST:BLACK,24);L.push([c.done(),2]);const w=craft(1,1,10);turn(w,[[8.35,3.45],[13.2,3.0]],W,24);L.push([w.done(),2]);disc(o,8.36,5.35,[.40,.37,.33],24);turn(o,[[13.2,3.02],[15.9,2.8],[16.3,3.6],[16.5,3.65]],BLACK,24);disc(o,16.5,3.65,BLACK,24);turn(o,[[16.5,1.85],[18.7,1.8],[18.8,2.35],[18.95,2.35]],BLACK,16);disc(o,18.95,2.35,BLACK,16);rail(o,8.36,5.2,18);rail(o,16.5,3.5,14);rail(o,18.95,2.25,10,0,0,.9);
  for(const[a,y]of[[.3,10.6],[2.4,10.6],[4.4,10.6],[1.3,14.6],[3.6,14.6]])win(o,Math.cos(a)*(y<13?3.24:2.93),y,Math.sin(a)*(y<13?3.24:2.93),Math.cos(a),Math.sin(a),.7,1.4,y<13?BLACK:BLACK);for(let i=0;i<14;i++){const a=i/14*6.283;o.bar([4.0*Math.cos(a),7.0,4.0*Math.sin(a)],[5.2*Math.cos(a),8.2,5.2*Math.sin(a)],.09,BLACK,3)}
  o.bar([-6.4,1.6,1.2],[-5.0,8.3,1.2],.08,IRON,3).bar([-6.4,1.6,2.0],[-5.0,8.3,2.0],.08,IRON,3);for(let i=0;i<16;i++)o.box(-6.4+i*.09,1.6+i*.42,1.6,.3,.05,.8,IRON);o.box(-8.4,1.3,1.5,5.6,.35,3,[.60,.58,.54]);o.bar([1.2,16.5,-1.4],[1.2,23,-1.4],.05,W,3);L.push([o.done()]);lamp(L,0,18.95,0,1.35,1.75,10)},
 // Bug Light: white clapboards on a stone foot, dark mansard roof with dormers, a tower in the middle. The house burned in 1963 and was built again in 1990
 Bug(L,H){const s=craft(1,1,10),o=craft(1,1,10);s.house(-3,5.6,[5.2,5.2,-4.9,4.9],[5.1,5.1,-4.8,4.8],GREY,GREY);L.push([s.done(),1]);o.house(2.6,5.4,[4.7,4.7,-4.4,4.4],[4.7,4.7,-4.4,4.4],W,W).house(8,.25,[5.1,5.1,-4.8,4.8],[5.1,5.1,-4.8,4.8],TRIM,TRIM).house(8.25,2.5,[4.9,4.9,-4.6,4.6],[4.0,4.0,-3.7,3.7],SLATE,SLATE);
  for(const[nx,nz,d]of[[0,1,4.4],[0,-1,4.4],[1,0,4.7],[-1,0,4.7]])for(const a of[-2.7,0,2.7]){const x=nx*d-nz*a,z=nz*d+nx*a;if(!(nz===1&&a===0))win(o,x,4.3,z,nx,nz);win(o,x,6.7,z,nx,nz,.9,1.4);const X=nx*(d-.1)-nz*a,Z=nz*(d-.1)+nx*a;o.box(X-nx*.6,8.5,Z-nz*.6,1.5,1.9,1.5,W,SLATE);win(o,X+nx*.15,9.4,Z+nz*.15,nx,nz,.8,1.3)}o.box(0,2.6,4.42,1.2,2.3,.1,[.30,.18,.14]);
  turn(o,[[10.7,1.9],[14.4,1.55]],W,8);turn(o,[[14.4,1.6],[14.9,2.3],[15.1,2.3]],BLACK,8);disc(o,15.1,2.3,BLACK,8);rail(o,15.1,2.2,8);turn(o,[[15.1,1.25],[16.4,1.25]],BLACK,8);win(o,1.62,12.8,0,1,0,.6,1.1);win(o,0,12.8,1.62,0,1,.6,1.1);o.bar([-3,10.7,-2.6],[-3,13,-2.6],.35,[.45,.25,.20],4);for(const z of[-1.1,1.1])o.box(3.6,1.4,5.2+z*0,2.4,.2,1.2,GREY);L.push([o.done()]);lamp(L,0,16.4,0,1.15,1.9,8)},
 // Stratford Shoal: a granite house on a round granite pier, the tower in front, white lantern
 Stratford(L,H){const s=craft(1,1,10),o=craft(1,1,10);turn(s,[[-6,9.0],[5.4,8.3],[5.8,8.5]],GREY,20);disc(s,5.8,8.5,GREY,20);gable(s,4.4,4.2,5.8,11.0,14.4,GREY,SLATE);turn(s,[[5.8,2.5],[13.0,2.4],[13.1,2.1],[16.3,2.1]],GREY,8,0,5.2,.3927);L.push([s.done(),1]);turn(o,[[16.3,2.2],[17.0,3.2],[17.2,3.2]],BLACK,8,0,5.2,.3927);disc(o,17.2,3.2,BLACK,8,0,5.2,.3927);rail(o,17.2,3.1,8,0,5.2);rail(o,5.8,8.2,22,0,0);
  for(const g of[-1,1]){for(const z of[-2.2,1.4]){win(o,g*4.4,7.6,z,g,0);win(o,g*4.4,9.9,z,g,0,.9,1.3)}win(o,g*2.2,7.6,-4.2,0,-1);win(o,g*2.2,9.9,-4.2,0,-1,.9,1.3)}for(const y of[7.6,10.4,14.6])win(o,0,y,7.55-(y>13?.35:.05),0,1,.8,1.6);L.push([o.done()]);lamp(L,0,17.2,5.2,1.6,2.1,8,[.78,.78,.75]);o.bar([-8.6,.5,-3],[-7.8,5.8,-1],.08,TRIM,3)},
 // Plum Island and Old Field Point were built to one plan in 1869: a granite house with the tower on its front gable
 Plum(L,H,k=0){const s=craft(1,1,10),o=craft(1,1,10);gable(s,4.4,4.9,-2,6.2,9.4,GRAN,ROOF);gable(s,2.6,2.4,-2,3.1,4.6,GRAN,ROOF).shift(0);L.push([s.done(),1]);const w=craft(1,1,10);gable(w,2.7,1.9,-2,3.2,4.9,GRAN,ROOF);L.push([w.done(),1,-6.6]);
  for(const g of[-1,1]){for(const z of[-3,0,3]){if(k||z)win(o,g*4.4,1.9,z,g,0);if(z)win(o,g*4.4,4.7,z,g,0,.85,1.4)}win(o,g*2.9,1.9,4.9,0,1);win(o,g*2.9,4.7,4.9,0,1,.85,1.4);win(o,g*.65,4.7,4.9,0,1,.6,1.4)}o.box(0,0,5.0,1.7,2.9,.35,TRIM);o.box(0,0,5.2,1.1,2.3,.06,[.92,.92,.90]);
  const t=k?BLACK:[.80,.76,.68];o.house(7.0,1.9,[1.55,1.55,2.6,5.5],[1.45,1.45,2.7,5.4],t,t).house(8.9,2.2,[1.35,1.35,2.75,5.3],[1.25,1.25,2.85,5.2],t,t).house(11.1,.35,[1.35,1.35,2.75,5.3],[2.0,2.0,2.05,6.0],t,BLACK);for(const[x,z,nx,nz]of[[0,5.25,0,1],[1.3,4.05,1,0],[-1.3,4.05,-1,0]])win(o,x,10,z,nx,nz,.5,1.1,t);rail(o,11.45,1.95,8,0,4.05);turn(o,[[11.45,1.3],[12.4,1.3]],BLACK,8,0,4.05);o.house(8.2,2.6,[.55,.55,-3.6,-2.6],[.55,.55,-3.6,-2.6],[.42,.34,.28],SLATE);L.push([o.done()]);lamp(L,0,12.4,4.05,1.25,1.7,8)},
 OldField(L,H){MAKE.Plum(L,H,1)},
 // Horton Point: a square white tower that tapers, joined to a white house, green lantern
 Horton(L,H){const o=craft(1,1,10);o.house(-2,H-2.0+2,[2.5,2.5,-2.5,2.5],[2.05,2.05,-2.05,2.05],W,W).house(H-2,.35,[2.15,2.15,-2.15,2.15],[2.4,2.4,-2.4,2.4],TRIM,TRIM);win(o,0,H-4.2,2.2,0,1,.8,1.4);win(o,2.2,H-4.2,0,1,0,.8,1.4);win(o,-2.2,H-4.2,0,-1,0,.8,1.4);win(o,0,3,2.4,0,1,.8,1.4);rail(o,H-1.65,1.9,8);turn(o,[[H-1.65,1.35],[H-.9,1.35]],COPPER,8);L.push([o.done()]);lamp(L,0,H-.9,0,1.25,1.7,8,COPPER);
  const h=craft(1,1,10);gable(h,3.85,8.75,-2,5.0,7.8,W,ROOF);for(const g of[-1,1])for(let i=0;i<5;i++){win(h,g*3.85,1.7,-6.6+i*3.3,g,0);win(h,g*3.85,4.0,-6.6+i*3.3,g,0,.8,1.2)}h.bar([0,7,3],[0,9.4,3],.45,[.45,.25,.20],4);L.push([h.done(),0,[11,7,157]])}};
export function prepare(bay,town){WS.prepare(bay,town);// before the docks and houses are drawn: rocks around the ones that stand in the water, no made-up house where a lighthouse stands
 const at=n=>LIGHTS.find(l=>l[0]===n),arm=(n,L,w,top)=>{const[,x,z]=at(n);for(const[a,b,c,d]of L)town.lines.push([1,x+a,z+b,x+c,z+d,w,top,top])};
 // the two arms of stone at Orient Point: their direction is a guess
 arm('Orient',[[-3,-6,10,-9],[10,-9,24,-20],[3,7,-9,9],[-9,9,-17,2]],7,2.5);arm('Bug',[[-10,0,10,0],[-6,-7,6,-7],[-6,7,6,7]],7,2.1);arm('Stratford',[[-13,-6,-9,9],[9,-10,14,4]],6,1.8);
 for(const[x,z,P,w,top]of FI.ROCKS)for(const[a,b,c,d]of P)town.lines.push([1,x+a,z+b,x+c,z+d,w,top,top]);
 for(const[a,b,x,z,h]of FI.LAMPS)for(const l of bay.lights)if(Math.hypot(l.x-a,l.z-b)<3){l.x=x;l.z=z;l.h=h}
 // the plain round pavilion that stood for the carousel
 town.harbor.tanks=town.harbor.tanks.filter(q=>Math.hypot(q[0]+11678,q[1]-18508.3)>2);
 const h=town.houses,S=town.size,gone=[...GP.GONE,...PJ.GONE,...SI.GONE,...SG.GONE,...MK.GONE,...OR.GONE,...NS.GONE,...CP.GONE,...GI.GONE,...PL.GONE,...FI.GONE,...RI.GONE,...GG.GONE,...CN.GONE,...YD.GONE,...SS.GONE,...HB.GONE,...DN.GONE,...WS.GONE,[-24289,26516,7],[-24284,26517,7],[52025,4636,7],[-4569,16667,5]];for(const[a,c,o,m]of town.houseSquares)for(let i=o;i<o+m;i++){const x=a*S+h.x[i]/50,z=c*S+h.z[i]/50;if(gone.some(g=>Math.hypot(x-g[0],z-g[1])<g[2]))h.w[i]=h.d[i]=h.h[i]=0}
 for(const l of bay.lights)if(Math.hypot(l.x-52026,l.z-4664)<5){l.x=52025;l.z=4640}else if(Math.hypot(l.x+54093,l.z-15061)<5){l.x=-54074.6;l.z=15100.9}}
const DRAW={...GP.DRAW,...PJ.DRAW,...SI.DRAW,...SG.DRAW,...MK.DRAW,...OR.DRAW,...NS.DRAW,...CP.DRAW,...GI.DRAW,...PL.DRAW,...FI.DRAW,...RI.DRAW,...GG.DRAW,...CN.DRAW,...YD.DRAW,...SS.DRAW,...HB.DRAW,...DN.DRAW,...WS.DRAW},TOWN=()=>[...GP.TOWN,...PJ.TOWN,...SI.TOWN,...SG.TOWN,...MK.TOWN,...OR.TOWN,...NS.TOWN,...CP.TOWN,...GI.TOWN,...PL.TOWN,...FI.TOWN,...RI.TOWN,...GG.TOWN,...CN.TOWN,...YD.TOWN,...SS.TOWN,...HB.TOWN,...DN.TOWN,...WS.TOWN];
export function drawLights({PIC,U,bay,shore,out,sun}){
 const words=new T.CanvasTexture(GP.letters(r=>{PJ.words(r);SG.words(r)}));words.anisotropy=4;const SU={...shore.SU,sun:{value:sun},eye:{value:new T.Vector3()},dusk:U.dusk,words:{value:words}},grp=new T.Group();out.add(grp);
 const M=new T.ShaderMaterial({uniforms:SU,side:T.DoubleSide,vertexShader:`attribute vec3 nm,tc;attribute vec4 pt;uniform vec3 eye;varying vec3 v,q,l,cl,N;varying float far,kd;${PLACE}void main(){kd=pt.x;cl=tc;l=position;N=mat3(modelMatrix)*nm;N=nm;v=position-eye;q=position;gl_Position=place(vec4(position,1.));${PULL}}`,
  fragmentShader:PIC+`uniform vec3 sun;uniform sampler2D words;uniform float dusk;varying vec3 v,q,l,cl,N;varying float far,kd;${NOISE}${shore.haze}void main(){vec3 n=normalize(N);if(dot(n,v)>0.)n=-n;vec3 c=cl;float near=1.-smoothstep(60.,400.,far);
if(kd>.5&&kd<1.5&&n.y<.35){float r=floor(l.y/.42),s=(abs(n.x)>abs(n.z)?l.z:l.x)/.8+fract(sin(r*7.7)*31.)*3.,t=fract(sin(dot(vec2(floor(s),r),vec2(12.9,78.2)))*4375.5);float e=min(min(fract(s),1.-fract(s))*.8,min(fract(l.y/.42),1.-fract(l.y/.42))*.42);c*=mix(1.,(.84+.30*t)*mix(.80,1.,smoothstep(.0,.045,e)),near);c=mix(c,c*vec3(1.08,.95,.84),.6*near*step(.7,fract(t*7.)));}
if(kd>1.5&&kd<2.5){float d=vn(vec3(l.x*1.6,l.y*.22,l.z*1.6));c=mix(c,vec3(.34,.20,.12),smoothstep(.52,.80,d)*.75);}
if(kd>3.5&&kd<4.5)c=texture2D(words,vec2(cl.x,1.-(cl.z+1.-cl.y)/14.)).rgb;
if(kd>6.5){float a=vn(l*vec3(.35,.5,.35)),b=vn(l*vec3(1.7,.35,1.7));c*=.80+.34*a;c=mix(c,vec3(.50,.40,.17),smoothstep(.56,.86,b)*.40*step(n.y,.5));c*=1.-.22*near*(1.-smoothstep(.0,.05,fract(l.y/.9)))*step(n.y,.5);}
else if(kd>5.5){float r=floor(l.y/.14),s=(abs(n.x)>abs(n.z)?l.z:l.x)/.15+fract(sin(r*7.7)*31.)*3.,t=fract(sin(dot(vec2(floor(s),r),vec2(12.9,78.2)))*4375.5),k=1.-smoothstep(12.,70.,far);c*=.84+.32*vn(l*.9);c*=mix(1.,(.80+.40*t)*mix(.62,1.,smoothstep(.0,.16,fract(l.y/.14)))*mix(.75,1.,smoothstep(.0,.07,fract(s))),k);}
else if(kd>4.5){float r=floor(l.y/.085),s=(abs(n.x)>abs(n.z)?l.z:l.x)/.24+mod(r,2.)*.5,t=fract(sin(dot(vec2(floor(s),r),vec2(12.9,78.2)))*4375.5),k=1.-smoothstep(10.,60.,far);c*=.86+.28*vn(l*1.3);c=mix(c,c*(.8+.4*t),k);c=mix(c,vec3(.62,.58,.52),k*(1.-smoothstep(.04,.10,min(min(fract(s),1.-fract(s))*2.4,min(fract(l.y/.085),1.-fract(l.y/.085))))));}
vec3 L=amb*.56+key*.5*max(0.,dot(n,sun));vec3 o=hazy(c*L,v);if(kd>2.5&&kd<3.5)o+=vec3(1.,.86,.62)*dusk*.75;gl_FragColor=vec4(o,1.);}`});
 // everything in world directions, so that the light of the sun needs no turning
 const cars=[],all=[...LIGHTS,...TOWN()].map(([n,x,z,y,f])=>{const l=bay.lights.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a),L=[],base=y,H=(l.h||18)+bay.high(x,z)-base;(MAKE[n]||DRAW[n])(L,H,bay,x,z);for(const[a,b,c,t,i]of LOT.splice(0)){const s=Math.sin(t),q=Math.cos(t);cars.push({x:x+a*f[1]+c*f[0],y:y+b,z:z-a*f[0]+c*f[1],ux:s*f[1]+q*f[0],uz:q*f[1]-s*f[0],n:i})}
  const g=parts(L.map(([g,k=0,at])=>{const p=g.attributes.position.array,m=g.attributes.nm.array,put=(c,s,dx,dz)=>{for(let i=0;i<p.length;i+=3){for(const[q,e]of[[p,1],[m,0]]){const X=q[i],Z=q[i+2];q[i]=X*c-Z*s*-1+dx*e;q[i+2]=-X*s+Z*c+dz*e}}};
   if(typeof at==='string')for(let i=2;i<p.length;i+=3)p[i]+=+at.slice(1);if(typeof at==='number')for(let i=2;i<p.length;i+=3)p[i]+=at;if(Array.isArray(at)){const a=at[2]/180*Math.PI;put(Math.sin(a),Math.cos(a),at[0],at[1])}else put(f[1],f[0],0,0);return[g,k]}));
  const o=new T.Mesh(g,M);o.frustumCulled=false;o.renderOrder=1;o.onBeforeRender=()=>{SU.eye.value.copy(shore.eye).sub(o.position);M.uniformsNeedUpdate=true};grp.add(o);return{n,x,z,y:base,o,g,H,far:DRAW[n]&&!MK.FAR.includes(n)&&!CP.FAR.includes(n)&&!GI.FAR.includes(n)&&!PL.FAR.includes(n)&&!YD.FAR.includes(n)&&!SS.FAR.includes(n)&&!HB.FAR.includes(n)&&!DN.FAR.includes(n)&&!WS.FAR.includes(n)&&!CN.FAR.includes(n)&&!FI.FAR.includes(n)&&!RI.FAR.includes(n)&&!GG.FAR.includes(n)?4500:17000}});
 return{all,grp,cars,get tris(){return all.reduce((a,l)=>a+(l.o.visible?l.g.attributes.position.count/3:0),0)},update(s){for(const l of all){const d=Math.hypot(l.x-s.x,l.z-s.z);l.o.visible=d<l.far&&(shore.SU.leaf.value>2.5||!WS.WINTER.includes(l.n));l.o.position.set(l.x-s.x,.5+l.y-s.tide,l.z-s.z)}}}}
