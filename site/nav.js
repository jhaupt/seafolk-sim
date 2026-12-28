// Her own lights: running lights (port red, starboard green, stern white), a steaming light on the foremast, and the lamps of the deck lights.
// The arcs are those of the collision rules. Where they are mounted is a placeholder of the simulator, not part of the boat's design:
// sidelights on the bow rail, stern light on the aft arch, steaming light about 9 m above the water. What the deck lights shine on is baked, see lamps.js.
import * as T from 'three';
import {FLOODS} from './lamps.js';
// to port, up, forward; color; middle of the arc in degrees from ahead, positive to port; width of the arc; which switch
const L=[[[.99,3.97,8.5],[1,.08,.04],56.25,112.5,'run'],[[-.99,3.97,8.5],[.05,1,.35],-56.25,112.5,'run'],[[0,5.78,-7.74],[1,.95,.82],180,135,'run'],[[0,9.8,3.58],[1,.95,.82],0,225,'steam'],...FLOODS.map(p=>[p,[1,.93,.78],0,360,'deck'])];
export function makeNav({scene,U,cam}){
 const n=L.length,g=new T.BufferGeometry(),e=new T.Vector3(),v=new T.Vector3(),api={run:false,steam:false,seen:[],lights:L};
 g.setAttribute('position',new T.Float32BufferAttribute(L.flatMap(q=>q[0]),3));g.setAttribute('col',new T.Float32BufferAttribute(new Float32Array(n*4),4));
 const P=new T.Points(g,new T.ShaderMaterial({uniforms:{day:U.day},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute vec4 col;varying vec4 k;void main(){k=col;vec4 p=viewMatrix*modelMatrix*vec4(position,1.);p.xyz-=normalize(p.xyz)*.12;gl_Position=projectionMatrix*p;gl_PointSize=col.a>0.?clamp(420./-p.z,5.,64.):0.;}',
  fragmentShader:'uniform float day;varying vec4 k;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4((k.rgb*exp(-r*r*6.)*mix(1.,.35,day)+mix(k.rgb,vec3(1.),.45)*step(r,.2)*.9)*(1.-r)*k.a,1.);}'}));P.frustumCulled=false;P.renderOrder=8;scene.add(P);
 // a small dark housing for each
 const H=new T.InstancedMesh(new T.CylinderGeometry(.035,.04,.09,12),new T.ShaderMaterial({uniforms:{amb:U.amb},vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 amb;void main(){gl_FragColor=vec4(sqrt(amb*.02),1.);}'}),n),m=new T.Matrix4();
 L.forEach((q,i)=>H.setMatrixAt(i,m.makeTranslation(q[0][0],q[0][1]+(q[4]==='deck'?.07:-.05),q[0][2])));H.frustumCulled=false;scene.add(H);
 // which of them the eye is in the arc of. B takes the boat's axes to the world's
 api.update=B=>{cam.getWorldPosition(e);const a=g.attributes.col.array;api.seen.length=0;let any=false;L.forEach(([p,c,mid,wide,sw],i)=>{let s=(sw==='deck'?U.flood.value>0:api[sw])?1:0;if(s&&wide<360){let d=Math.atan2(e.x-p[0],e.z-p[2])*180/Math.PI-mid;d=Math.abs(((d+540)%360+360)%360-180);s=Math.min(1,Math.max(0,(wide/2+5-d)/4))}
   if(s&&sw==='deck')s*=e.y<p[1]?1:.15;a.set([...c,s],i*4);if(s>0){any=true;v.set(...p).applyMatrix4(B);api.seen.push({x:v.x,y:v.y,z:v.z,c,a:s*(sw==='deck'?.5:.75)})}});P.visible=any;g.attributes.col.needsUpdate=true};
 return api}
