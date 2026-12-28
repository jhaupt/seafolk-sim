// Boats on their moorings and in slips, the ferry, barges, tanks and stacks. Where they are comes from town.bin; what they look like is invented here.
import * as T from 'three';
import {PLACE,PULL,NOISE} from './shore.js';
export const REACH=2600; // meters to the farthest boat that is drawn
const hash=n=>{const s=Math.sin(n*12.9898)*43758.5453;return s-Math.floor(s)};
const WHITE=[.90,.90,.87],GLASS=[.10,.13,.15],DECK=[.80,.79,.74],DARK=[.13,.14,.15],HULL=[-1,0,0],SPAR=[.72,.71,.66];
// a shape is a list of triangles with a color each. Units: along z from -.5 to .5 of the length, across x from -.5 to .5 of the beam, up in tenths of the length
function shape(){const P=[],C=[];const tri=(a,b,c,k)=>{P.push(...a,...b,...c);C.push(...k,...k,...k)},quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)};const o={
 box(x,y,z,w,h,l,k,ks=k,t=1){const a=w/2,c=l/2,p=(sx,sy,sz)=>[x+sx*a*(sy?t:1),y+sy*h,z+sz*c*(sy?t:1)];quad(p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1),k);for(const[u,v]of[[[-1,-1],[-1,1]],[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]]])quad(p(u[0],0,u[1]),p(v[0],0,v[1]),p(v[0],1,v[1]),p(u[0],1,u[1]),ks);return o},
 // sections from stern to bow: [z, half breadth at the deck, height of the deck, half breadth at the water]
 hull(S,k,deck,low=-.25){for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];for(const g of[-1,1]){quad([g*a[3],low,a[0]],[g*b[3],low,b[0]],[g*b[1],b[2],b[0]],[g*a[1],a[2],a[0]],k)}quad([-a[1],a[2],a[0]],[-b[1],b[2],b[0]],[b[1],b[2],b[0]],[a[1],a[2],a[0]],deck)}const a=S[0];quad([-a[3],low,a[0]],[a[3],low,a[0]],[a[1],a[2],a[0]],[-a[1],a[2],a[0]],k);return o},
 pole(x,z,y0,y1,rx,rz,k){const p=(i,y)=>[x+rx*Math.cos(i*2.094),y,z+rz*Math.sin(i*2.094)];for(let i=0;i<3;i++)quad(p(i,y0),p(i+1,y0),p(i+1,y1),p(i,y1),k);return o},
 done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('tc',new T.Float32BufferAttribute(C,3));return g}};return o}
const motor=shape().hull([[-.5,.46,.95,.40],[-.1,.5,1.05,.44],[.22,.44,1.25,.32],[.40,.24,1.42,.12],[.5,.02,1.55,.01]],HULL,DECK).box(0,1.0,.02,.72,.75,.46,WHITE,GLASS,.86).box(0,1.75,-.04,.66,.10,.36,WHITE).box(0,1.85,-.08,.55,.42,.16,WHITE,WHITE,.9).box(0,2.75,-.10,.62,.06,.24,WHITE).pole(.27,-.18,1.85,2.75,.012,.004,SPAR).pole(-.27,-.18,1.85,2.75,.012,.004,SPAR).done();
const sail=shape().hull([[-.5,.30,.95,.20],[-.2,.48,.92,.36],[.08,.5,.98,.38],[.32,.30,1.12,.17],[.5,.015,1.28,.01]],HULL,DECK).box(0,.92,.05,.50,.38,.36,WHITE,GLASS,.85).pole(0,.10,.9,12.6,.022,.007,SPAR).box(0,2.0,-.12,.07,.10,.40,SPAR).box(0,2.1,-.12,.13,.24,.38,[.14,.22,.38]).box(0,8.6,.10,.62,.03,.004,SPAR).pole(0,.485,1.2,12.3,.006,.002,DARK).pole(0,-.485,1.0,12.4,.006,.002,DARK).box(0,.96,-.26,.66,.62,.10,[.20,.28,.40]).done();
const barge=shape().box(0,-.1,0,1,.45,1,HULL).box(0,.35,.30,.8,.10,.22,DARK,HULL).box(0,.35,-.36,.55,.55,.12,WHITE,GLASS).done();
// the ferry, 91 m by 16 m: a white double-decker with an open car deck, after pictures of the real ones. Details are guesses
const ferry=shape().hull([[-.5,.40,.62,.30],[-.38,.5,.62,.44],[.30,.5,.62,.42],[.42,.34,.70,.2],[.5,.05,.80,.02]],HULL,[.24,.36,.31]).box(0,.62,-.05,.96,.62,.76,[.24,.36,.31],WHITE).box(0,1.24,-.02,.90,.32,.62,[.24,.36,.31],GLASS).box(0,1.56,-.02,.92,.05,.63,WHITE).box(0,1.61,.20,.84,.30,.09,WHITE,GLASS).box(0,1.61,-.16,.24,.50,.08,DARK,[.60,.15,.12],.85).box(0,1.61,.02,.5,.12,.16,WHITE).pole(0,.21,1.9,2.9,.02,.004,SPAR).box(.4,1.61,-.05,.10,.10,.30,[.85,.40,.12]).box(-.4,1.61,-.05,.10,.10,.30,[.85,.40,.12]).done();
const KINDS=[motor,sail,motor,barge,ferry];
export function drawHarbor({PIC,U,harbor,shore,out,sun}){
 const SU={...shore.SU,sun:{value:sun},eye:{value:new T.Vector3()},t:{value:0}},grp=new T.Group();out.add(grp);
 const VS=body=>`attribute vec3 tc;attribute vec4 at,sz;attribute vec3 hue;uniform vec3 eye;uniform float t,tide;varying vec3 v,q,cl,l;varying float far,st;${PLACE}void main(){${body}q=b;v=b-eye;gl_Position=place(vec4(b,1.));${PULL}}`;
 const FS=PIC+`uniform vec3 sun;varying vec3 v,q,cl,l;varying float far,st;${NOISE}${shore.haze}void main(){vec3 n=normalize(cross(dFdx(q),dFdy(q)));if(dot(n,v)>0.)n=-n;vec3 L=amb*.55+key*.52*max(0.,dot(n,sun));vec3 c=cl;if(st>.5)c=mix(vec3(.88,.86,.82),vec3(.72,.13,.09),step(.5,fract(l.y*3.5+.5)));if(st<-.5)c*=.94+.1*vn(q*.4);gl_FragColor=vec4(hazy(c*L,v),1.);}`;
 const BM=new T.ShaderMaterial({uniforms:SU,side:T.DoubleSide,vertexShader:VS('float r=sin(t*.9+at.x*.7+at.y*.3)*.018*sz.w,c=cos(at.z),s=sin(at.z);vec3 a=position*vec3(sz.y,sz.x*.1*sz.z,sz.x);a.x+=-r*a.y;cl=tc.x<0.?hue:tc;l=a;st=0.;vec3 b=vec3(at.x+a.z*c-a.x*s,.5+a.y+.03*sz.w*sin(t*1.3+at.y),at.y+a.z*s+a.x*c);'),fragmentShader:FS});
 const TM=new T.ShaderMaterial({uniforms:SU,side:T.DoubleSide,vertexShader:VS('cl=hue;st=sz.w;l=position;float f=mix(1.,.62,position.y*step(.5,sz.w));vec3 b=vec3(at.x+position.x*sz.x*f,.5-tide+at.w-1.5+position.y*(sz.y+1.5),at.y+position.z*sz.x*f);'),fragmentShader:FS});
 const set=(g,m,n)=>{const q=new T.InstancedBufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);if(g.index)q.setIndex(g.index);for(const[k,w]of[['at',4],['sz',4],['hue',3]])q.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*w),w).setUsage(T.DynamicDrawUsage));q.instanceCount=0;const o=new T.Mesh(q,m);o.frustumCulled=false;o.renderOrder=1;grp.add(o);return o};
 const kind=k=>k===4?3:k===5?4:k===1?1:k===3?1:0,L=harbor.boats,sets=KINDS.map((g,i)=>set(g,BM,L.filter(b=>kind(b.k)===i).length||1));
 const cyl=new T.CylinderGeometry(1,1,1,28,1).translate(0,.5,0);cyl.setAttribute('tc',new T.Float32BufferAttribute(new Float32Array(cyl.attributes.position.count*3),3));const tanks=set(cyl,TM,harbor.tanks.length);
 const HUES=[WHITE,WHITE,WHITE,[.86,.87,.86],[.10,.16,.28],[.12,.24,.20],[.55,.12,.11],[.80,.76,.64]];
 let ox=1e9,oz=0,shown=0,dir=null;
 function gather(x,z){ox=x;oz=z;const N=sets.map(()=>0);L.forEach((b,i)=>{if(Math.hypot(b.x-x,b.z-z)>(b.k>3?9000:REACH))return;const k=kind(b.k),n=N[k]++,A=sets[k].geometry.attributes;A.at.array.set([b.x-x,b.z-z,Math.atan2(b.uz,b.ux),0],n*4);
   A.sz.array.set([b.len,b.beam,b.k===4||b.k===5?1:b.len<8?1.15:1,b.k>1?.25:1],n*4);A.hue.array.set(b.k===4?(b.beam>12?[.45,.17,.13]:[.36,.33,.30]):b.k===5?WHITE:HUES[hash(i)*HUES.length|0],n*3)});
  sets.forEach((s,i)=>{s.geometry.instanceCount=N[i];s.visible=N[i]>0});shown=N.reduce((a,b)=>a+b,0);const A=tanks.geometry.attributes;let n=0;for(const[X,Z,y,r,h,s]of harbor.tanks){if(Math.hypot(X-x,Z-z)>(s?26000:6000))continue;A.at.array.set([X-x,Z-z,0,y],n*4);A.sz.array.set([r,h,0,s?1:-1],n*4);A.hue.array.set([.84,.84,.81],n*3);n++}
  tanks.geometry.instanceCount=n;tanks.visible=n>0;for(const s of[...sets,tanks])for(const k of['at','sz','hue'])s.geometry.attributes[k].needsUpdate=true}
 return{tanks:harbor.tanks,boats:L,get at(){return ox+oz*7},get shown(){return shown},update(s){
  // moored boats lie to the wind and the current together; they are set again when either has changed
  const w=s.from*Math.PI/180,c=s.curTo*Math.PI/180,a=-Math.sin(w)*s.kn*.05+Math.sin(c)*s.cur/.5144,b=Math.cos(w)*s.kn*.05-Math.cos(c)*s.cur/.5144,d=Math.atan2(b,a);
  if(dir===null||Math.abs(d-dir)>.02){dir=d;for(const q of L)if(q.k<2){q.ux=Math.cos(d);q.uz=Math.sin(d)}ox=1e9}
  if(Math.hypot(s.x-ox,s.z-oz)>90)gather(s.x,s.z);SU.t.value=s.t%1e4;grp.position.set(ox-s.x,0,oz-s.z);SU.eye.value.copy(shore.eye).sub(grp.position)}}}
