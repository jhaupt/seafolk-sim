// Boats on their moorings and in slips, barges, tanks and stacks. Where they are comes from town.bin; what they look like is invented here.
import * as T from 'three';
import {PLACE,PULL,NOISE} from './shore.js';
import {makeCraft,makeBall} from './craft.js';
export const REACH=2600,CLOSE=300,MOST=46; // meters to the farthest boat that is drawn, to the farthest in full detail, and how many of those
const hash=n=>{const s=Math.sin(n*12.9898)*43758.5453;return s-Math.floor(s)};
const WHITE=[.90,.90,.87];
export function drawHarbor({PIC,U,harbor,shore,out,sun}){
 const SU={...shore.SU,sun:{value:sun},eye:{value:new T.Vector3()},t:{value:0}},grp=new T.Group();out.add(grp);
 const VS=body=>`attribute vec3 tc,nm;attribute vec4 at,sz;attribute vec3 hue;uniform vec3 eye;uniform float t,tide;varying vec3 v,q,cl,l,N;varying float far,st;${PLACE}void main(){${body}q=b;v=b-eye;gl_Position=place(vec4(b,1.));${PULL}}`;
 const FS=PIC+`uniform vec3 sun;varying vec3 v,q,cl,l,N;varying float far,st;${NOISE}${shore.haze}void main(){vec3 n=dot(N,N)>.01?normalize(N):normalize(cross(dFdx(q),dFdy(q)));if(dot(n,v)>0.)n=-n;vec3 L=amb*.55+key*.52*max(0.,dot(n,sun));vec3 c=cl;if(st>.5&&st<1.5)c=mix(vec3(.88,.86,.82),vec3(.72,.13,.09),step(.5,fract(l.y*3.5+.5)));if(st<-.5)c*=.94+.1*vn(q*.4);if(st>1.5&&st<2.5){float m=smoothstep(.08,.1,abs(fract(atan(l.z,l.x)*3.8197)-.5)*2.*-1.+1.);c=mix(vec3(.85),vec3(.24,.30,.33),m*step(.32,l.y)*step(l.y,.93));}if(st>2.5)c=vec3(.40,.41,.43)*(.9+.2*step(.5,fract(atan(l.z,l.x)*1.9)));gl_FragColor=vec4(hazy(c*L,v),1.);}`;
 const BM=new T.ShaderMaterial({uniforms:SU,side:T.DoubleSide,vertexShader:VS('float r=sin(t*.9+at.x*.7+at.y*.3)*.018*sz.w,c=cos(at.z),s=sin(at.z);vec3 a=position*vec3(sz.y,sz.x*.1*sz.z,sz.x);a.x+=-r*a.y;cl=tc.x<0.?hue:tc;l=a;st=0.;vec3 m=nm/vec3(sz.y,sz.x*.1*sz.z,sz.x);N=vec3(m.z*c-m.x*s,m.y,m.z*s+m.x*c);vec3 b=vec3(at.x+a.z*c-a.x*s,.5+a.y+.03*sz.w*sin(t*1.3+at.y),at.y+a.z*s+a.x*c);'),fragmentShader:FS});
 const TM=new T.ShaderMaterial({uniforms:SU,side:T.DoubleSide,vertexShader:VS('N=vec3(0.);cl=hue;st=sz.w;l=position;float f=mix(1.,sz.w>2.5?.12:.62,position.y*step(.5,sz.w)*(1.-step(1.5,sz.w)*step(sz.w,2.5)));vec3 b=vec3(at.x+position.x*sz.x*f,.5-tide+at.w-1.5+position.y*(sz.y+1.5),at.y+position.z*sz.x*f);'),fragmentShader:FS});
 const set=(g,m,n)=>{const q=new T.InstancedBufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);if(g.index)q.setIndex(g.index);for(const[k,w]of[['at',4],['sz',4],['hue',3]])q.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*w),w).setUsage(T.DynamicDrawUsage));q.instanceCount=0;const o=new T.Mesh(q,m);o.frustumCulled=false;o.renderOrder=1;grp.add(o);return o};
 // kinds of boat: 0 cruiser 1 sloop 2 center console, each close by and far off, then the barge, the dragger, the lobster boat, the mooring ball, the big motor yacht, and the Coast Guard's cutter
 const F=makeCraft(),kind=b=>b.k===8?11:b.k===2&&b.len>17?10:b.k===4?6:b.k===6?7:b.k===7?8:b.k===1||b.k===3?1:b.len<8?2:0,L=harbor.boats,sets=[...F.near,...F.far,F.barge,F.dragger,F.lobster].map((g,i)=>set(g,BM,i<3?MOST:L.filter(b=>kind(b)===(i>5?i:i-3)).length||1));
 // the ball of a mooring that has no boat on it, in spring and fall. In winter they are ashore. A white ball with a blue band, invented
 const ball=set(makeBall(),BM,L.filter(b=>b.k<2).length||1);sets.push(ball,set(F.yacht,BM,L.filter(b=>kind(b)===10).length||1),set(F.cutter,BM,1));let time=1;
 const stats=()=>sets.reduce((a,s)=>a+s.geometry.instanceCount*s.geometry.attributes.position.count/3,0);
 const cyl=new T.CylinderGeometry(1,1,1,28,1).translate(0,.5,0);cyl.setAttribute('tc',new T.Float32BufferAttribute(new Float32Array(cyl.attributes.position.count*3),3));const tanks=set(cyl,TM,harbor.tanks.length);
 const HUES=[WHITE,WHITE,WHITE,[.86,.87,.86],[.10,.16,.28],[.12,.24,.20],[.55,.12,.11],[.80,.76,.64]];
 const YH=[WHITE,WHITE,WHITE,WHITE,[.10,.14,.24],[.66,.68,.68]];
 const DRAG=[[.13,.24,.20],[.14,.19,.32],[.80,.80,.76],[.40,.13,.11]];
 let ox=1e9,oz=0,shown=0,dir=null;
 function gather(x,z){ox=x;oz=z;const N=sets.map(()=>0),D=L.map((b,i)=>[Math.hypot(b.x-x,b.z-z),b,i]).filter(([d,b])=>!b.gone&&d<(b.k>3?9000:REACH)).sort((a,b)=>a[0]-b[0]);let close=0;for(const[d,b,i]of D){let k=kind(b);if(k<3&&(d>CLOSE||++close>MOST))k+=3;const n=N[k]++,A=sets[k].geometry.attributes;A.at.array.set([b.x-x,b.z-z,Math.atan2(b.uz,b.ux),0],n*4);
   A.sz.array.set([b.len,b.beam,b.k===4?47/b.len:b.len<8?1.15:1,b.k>1?.25:1],n*4);A.hue.array.set(b.k===4?(b.beam>12?[.45,.17,.13]:[.36,.33,.30]):(b.k===6?DRAG:kind(b)===10?YH:HUES)[hash(i)*(b.k===6?DRAG:kind(b)===10?YH:HUES).length|0],n*3);if(b.k===8)A.hue.array.set(WHITE,n*3)}
  if(time!==3)for(const b of L)if(b.gone&&b.k<2&&Math.hypot(b.x-x,b.z-z)<900){const n=N[9]++,A=ball.geometry.attributes;A.at.array.set([b.x-x,b.z-z,0,0],n*4);A.sz.array.set([.55,.55,10,1],n*4);A.hue.array.set(WHITE,n*3)}
  sets.forEach((s,i)=>{s.geometry.instanceCount=N[i];s.visible=N[i]>0});shown=N.reduce((a,b)=>a+b,0);const A=tanks.geometry.attributes;let n=0;for(const[X,Z,y,r,h,s]of harbor.tanks){if(Math.hypot(X-x,Z-z)>(s===1?26000:6000))continue;A.at.array.set([X-x,Z-z,0,y],n*4);A.sz.array.set([r,h,0,s||-1],n*4);A.hue.array.set([.84,.84,.81],n*3);n++}
  tanks.geometry.instanceCount=n;tanks.visible=n>0;for(const s of[...sets,tanks])for(const k of['at','sz','hue'])s.geometry.attributes[k].needsUpdate=true}
 return{tanks:harbor.tanks,boats:L,season(n){time=n;ox=1e9},get at(){return ox+oz*7+time*.13},get shown(){return shown},get tris(){return stats()},update(s,at=s){
  // moored boats lie to the wind and the current together; they are set again when either has changed
  const w=s.from*Math.PI/180,c=s.curTo*Math.PI/180,a=-Math.sin(w)*s.kn*.05+Math.sin(c)*s.cur/.5144,b=Math.cos(w)*s.kn*.05-Math.cos(c)*s.cur/.5144,d=Math.atan2(b,a);
  if(dir===null||Math.abs(d-dir)>.02){dir=d;for(const q of L)if(q.k<2){q.ux=Math.cos(d);q.uz=Math.sin(d)}ox=1e9}
  if(Math.hypot(at.x-ox,at.z-oz)>70)gather(at.x,at.z);SU.t.value=s.t%1e4;grp.position.set(ox-s.x,0,oz-s.z);SU.eye.value.copy(shore.eye).sub(grp.position)}}}
