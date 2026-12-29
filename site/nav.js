// Her own lights, from the boat design (`navLights` and the deck floods among `lamps`, in seafolk.json): sidelights, sternlight, steaming light, the light at
// anchor, and red over green at the masthead. The arcs are the design's, which are those of the collision rules. The fittings are in the model.
import * as T from 'three';
import {group} from './lamps.js';
const HUE={red:[1,.08,.04],green:[.05,1,.35],white:[1,.95,.82]},WHICH=[[/^sidelight|^sternlight/,'run'],[/^steaming/,'steam'],[/^anchor/,'anchor'],[/^(green|red)_light/,'mast']];
export function makeNav({scene,U,cam,plan}){
 // to port, up, forward; color; middle of the arc in degrees from ahead, positive to port; width of the arc; which switch
 const L=[...plan.navLights.map(q=>[q.at,HUE[q.color],(q.arc[0]+q.arc[1])/2,q.arc[1]-q.arc[0],WHICH.find(w=>w[0].test(q.name))?.[1]||'run']),...plan.lamps.filter(l=>group(l)==='deck').map(l=>[l.at,[1,.93,.78],0,360,'deck'])];
 const n=L.length,g=new T.BufferGeometry(),e=new T.Vector3(),v=new T.Vector3(),api={run:false,steam:false,anchor:false,mast:false,seen:[],lights:L};
 g.setAttribute('position',new T.Float32BufferAttribute(L.flatMap(q=>q[0]),3));g.setAttribute('col',new T.Float32BufferAttribute(new Float32Array(n*4),4));
 const P=new T.Points(g,new T.ShaderMaterial({uniforms:{day:U.day},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute vec4 col;varying vec4 k;void main(){k=col;vec4 p=viewMatrix*modelMatrix*vec4(position,1.);p.xyz-=normalize(p.xyz)*.12;gl_Position=projectionMatrix*p;gl_PointSize=col.a>0.?clamp(420./-p.z,5.,64.):0.;}',
  fragmentShader:'uniform float day;varying vec4 k;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4((k.rgb*exp(-r*r*6.)*mix(1.,.35,day)+mix(k.rgb,vec3(1.),.45)*step(r,.2)*.9)*(1.-r)*k.a,1.);}'}));P.frustumCulled=false;P.renderOrder=8;scene.add(P);
 // which of them the eye is in the arc of. B takes the boat's axes to the world's
 api.update=B=>{cam.getWorldPosition(e);const a=g.attributes.col.array;api.seen.length=0;let any=false;L.forEach(([p,c,mid,wide,sw],i)=>{let s=(sw==='deck'?U.flood.value>0:api[sw])?1:0;if(s&&wide<360){let d=Math.atan2(e.x-p[0],e.z-p[2])*180/Math.PI-mid;d=Math.abs(((d+540)%360+360)%360-180);s=Math.min(1,Math.max(0,(wide/2+5-d)/4))}
   if(s&&sw==='deck')s*=e.y<p[1]?1:.15;a.set([...c,s],i*4);if(s>0){any=true;v.set(...p).applyMatrix4(B);api.seen.push({x:v.x,y:v.y,z:v.z,c,a:s*(sw==='deck'?.5:.75)})}});P.visible=any;g.attributes.col.needsUpdate=true};
 return api}
