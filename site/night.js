// What shines after dark besides the chart's own lights: lamps on the wharves, anchor lights, red lights on the stacks, and what all of them leave on the water.
// The chart's lights (shore.js) have NOAA's colors and rhythms. The ones made here are invented: no list of the real ones was used.
import * as T from 'three';
import {PULL,LAMP,LIGHT,FAR,ONE} from './shore.js';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),hash=n=>{const s=Math.sin(n*12.9898)*43758.5453;return s-Math.floor(s)};
const WARM=[1,.74,.42],RED=[1,.10,.05],WHITE=[1,.95,.82];
// porch lights: warm, a few whiter. Street lights: white, some still the old orange sodium ones. Just under .9 in red, or the core would be white (the shader)
const PORCH=[[.80,.58,.32],[.80,.66,.44],[.78,.74,.64]],STREET=[[.89,.84,.74],[.89,.86,.80],[.89,.56,.22]];
export function makeNight({U,bay,shore,out}){
 const N=2400,K=64,grp=new T.Group();out.add(grp);
 const pts=(n,frag)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('col',new T.BufferAttribute(new Float32Array(n*4),4));return g};
 const pg=pts(N),P=new T.Points(pg,new T.ShaderMaterial({uniforms:{dusk:U.dusk,mist:U.mist},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 col;uniform float dusk;uniform vec4 mist;varying vec4 k;varying vec2 h;${FAR}${LIGHT}void main(){vec4 p=light();k=vec4(col.rgb,dusk*exp(-length(p.xyz)*mist.w*.6));p.xyz-=normalize(p.xyz)*.45;gl_Position=projectionMatrix*p;${PULL}gl_PointSize=col.a>0.?clamp(col.a*900./-p.z,3.,60.):0.;h=vec2(closing(length(p.xyz)),gl_PointSize);}`,
  fragmentShader:LAMP+ONE+'varying vec4 k;varying vec2 h;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||!one(h))discard;float w=step(.9,k.r)*step(.5,k.g);gl_FragColor=vec4(lamp(k.rgb,mix(k.rgb,vec3(1.,.95,.85),w),r)*k.a*mix(3.2,1.,w),1.);}'}));P.frustumCulled=false;P.renderOrder=8;grp.add(P);
 // a light's path on the water: a strip from under the light toward the eye, brightest where a flat mirror would show it, broken by the waves
 const strip=n=>{const p=new T.PlaneGeometry(1,1,1,10),g=new T.InstancedBufferGeometry();g.setIndex(p.index);g.setAttribute('position',p.attributes.position);for(const k of['at','hue'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;return g};
 const RM=new T.ShaderMaterial({uniforms:{dusk:U.dusk,mist:U.mist,eye:{value:V3()},t:{value:0},chop:{value:0},off:{value:V3()}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 at,hue;uniform vec3 eye;uniform float dusk,chop;uniform vec4 mist;varying vec4 k;varying vec3 q;void main(){
vec2 d=eye.xz-at.xz;float L=max(length(d),1.);d/=L;float hl=max(at.y-.5,.3),he=max(eye.y-.5,.3),f=hl/(hl+he),sp=.55+.35*chop,a=f*(1.-sp),b=min(f+(1.-f)*sp,1.-1.2/L);
float s=mix(a,b,position.y+.5),r=L*(1.-s),w=(.04+r*.007)*(1.+chop);vec2 p=at.xz+d*(L*s)+vec2(-d.y,d.x)*position.x*w*2.;
q=vec3(position.x*2.,(s-f)/max(.001,s<f?f-a:b-f),L*s);k=vec4(hue.rgb,hue.a*dusk*step(a+.001,b)/(1.+L*.0022)*exp(-L*mist.w*.8));vec4 v=viewMatrix*modelMatrix*vec4(p.x,.56,p.y,1.);gl_Position=projectionMatrix*v;gl_Position.z+=projectionMatrix[3][2]*.045;}`,
  fragmentShader:`uniform float t,chop;varying vec4 k;varying vec3 q;void main(){float e=(1.-q.x*q.x)*exp(-q.y*q.y*3.),l=q.z*1.7;e*=mix(.6,.10+.90*smoothstep(-.35,.9,sin(l+sin(l*.37+t*.9)*2.6+t*2.1)+.5*sin(l*2.7-t*3.3+q.x*2.)),clamp(fwidth(l)<1.5?1.:0.,0.,1.));gl_FragColor=vec4(k.rgb*k.a*e,1.);}`});
 const S=new T.Mesh(strip(N),RM),S2=new T.Mesh(strip(K),RM.clone());S2.material.uniforms.dusk=U.dusk;S2.material.uniforms.mist=U.mist;for(const m of[S,S2]){m.frustumCulled=false;m.renderOrder=7;(m===S?grp:out).add(m)}
 let sig=null,ox=0,oz=0,L=[],tick=0,near=[];const v=V3();
 function gather(s,town,harbor){ox=s.x;oz=s.z;L=[];const add=(x,y,z,c,size,path,float=0)=>{if(L.length<N)L.push([x-ox,.5+y-(float?0:s.tide),z-oz,c,size,path])};
  if(harbor){for(const[X,Z,y,r,h,st]of harbor.tanks)if(st===1&&Math.hypot(X-ox,Z-oz)<26000)add(X,y+h+1,Z,RED,3,.8);harbor.boats.forEach((b,i)=>{if(!b.gone&&b.k<2&&hash(i*3.7)<.4&&Math.hypot(b.x-ox,b.z-oz)<2600)add(b.x,(b.k===1?1.27:.32)*b.len,b.z,WHITE,.35,.35,1)})}
  if(town){for(const q of town.lamps)add(...q,WARM,1,.85);for(const[x,y,z,h,street,d]of town.porches)add(x,y,z,(street?STREET:PORCH)[h*3|0],street?.8:.45,d<500?.12:0)}
  L.sort((a,b)=>(b[5]>0)-(a[5]>0));const paths=L.filter(q=>q[5]>0).length;
  L.forEach(([x,y,z,c,size,path],i)=>{pg.attributes.position.array.set([x,y,z],i*3);pg.attributes.col.array.set([...c,size],i*4);S.geometry.attributes.at.array.set([x,y,z,0],i*4);S.geometry.attributes.hue.array.set([...c,path],i*4)});
  pg.setDrawRange(0,L.length);S.geometry.instanceCount=paths;for(const g of[pg,S.geometry])for(const k of['position','col','at','hue'])if(g.attributes[k])g.attributes[k].needsUpdate=true;near=[]}
 return{get count(){return L.length},grp,update(s,eye,dusk,Bi,town,harbor,own=[]){const on=dusk>.01;P.visible=S.visible=S2.visible=on;const nr=U.near.value;if(!on){for(const q of nr)q.w=0;return}
  const g=(town?town.at:0)+(harbor?harbor.at*3:0)+Math.round(s.tide*20)*.01;if(g!==sig){sig=g;gather(s,town,harbor)}
  grp.position.set(ox-s.x,0,oz-s.z);const u=RM.uniforms,w=S2.material.uniforms;u.eye.value.copy(eye).sub(grp.position);w.eye.value.copy(eye);u.t.value=w.t.value=s.t%3600;u.chop.value=w.chop.value=Math.min(1,s.kn/25);
  let n=0;const A=S2.geometry.attributes,{LP,LC,lampsOn}=shore;for(let i=0;i<lampsOn.length&&n<K;i++){if(!lampsOn[i]||LC[i*4+3]<=0)continue;const x=LP[i*3],z=LP[i*3+2];if(x*x+z*z>4e7)continue;A.at.array.set([x,LP[i*3+1],z,0],n*4);A.hue.array.set([LC[i*4],LC[i*4+1],LC[i*4+2],.9],n*4);n++}for(const q of own){if(n>=K)break;A.at.array.set([q.x,q.y,q.z,0],n*4);A.hue.array.set([...q.c,q.a],n*4);n++}S2.geometry.instanceCount=n;S2.visible=n>0;A.at.needsUpdate=A.hue.needsUpdate=true;
  // the three wharf lamps closest to her light her sides
  if(tick++%20===0)near=L.filter(q=>q[3]===WARM).map(q=>[Math.hypot(q[0]+ox-s.x,q[2]+oz-s.z),q]).sort((a,b)=>a[0]-b[0]).slice(0,3);
  for(let i=0;i<3;i++){const q=near[i];if(!q||q[0]>40){nr[i].w=0;continue}v.set(q[1][0]+ox-s.x,q[1][1],q[1][2]+oz-s.z).applyMatrix4(Bi);nr[i].set(v.x,v.y,v.z,dusk*1.1)}}}}
