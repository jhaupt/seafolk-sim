// What falls and what drifts: rain, snow, fog banks, and a squall that comes and goes. Chosen on the World tab; without a choice it stays dry.
// Everything here is judged by eye: how thick the fog is, how hard it rains, how a squall runs. Nothing is a forecast or a record.
// U.mist: a color and how much of it lies in each meter of air. Shore, water, boats, lamps and sky all look through it. U.wet: rain on the water.
import * as T from 'three';
const cl=(x,a,b)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mod=(a,n)=>((a%n)+n)%n;
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
export const KINDS=['Dry','Wet','Fog','Squall'];
// a squall in seconds: a lull, the front with its shift of wind, the rain, and it is over
// It crosses the water as a real one does, at about 25 knots, from 8 km upwind: some ten minutes before it is there. Its clock T is 0 when the lull begins and runs on faster when she sails toward it
export const SQUALL={speed:12.9,away:8000,lull:50,front:12,hard:170,ease:100,tail:50,kn:30,veer:40};
export function makeWeather({U,out,sim,sky,shadow}){
 const BOX=16,N=3600,SN=7000,seeds=n=>Float32Array.from({length:n*3},()=>Math.random());
 const FU={base:{value:V3()},eye:{value:V3()},vel:{value:V3(0,-8,0)},L:{value:BOX},t:{value:0},px:{value:600},roof:{value:null},area:{value:new T.Vector4(0,0,1,1)},amb:U.amb,mist:U.mist};
 // each drop lives in a box around the eye and comes in again on the other side. Where something of the boat is above it, it is not drawn
 const DROP=`uniform vec3 base,eye,vel;uniform float L,t,px;uniform highp sampler2D roof;uniform vec4 area;varying float a;vec3 at(vec3 s){vec3 p=mod(s*L+base,L)-L*.5;return p;}
float dry(vec3 b){vec2 u=(b.xz-area.xy)/area.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return step(b.y,texture2D(roof,u).r);}`;
 const rg=new T.BufferGeometry(),s0=seeds(N),two=new Float32Array(N*6),end=new Float32Array(N*2);for(let i=0;i<N;i++){two.set(s0.subarray(i*3,i*3+3),i*6);two.set(s0.subarray(i*3,i*3+3),i*6+3);end[i*2+1]=1}rg.setAttribute('position',new T.BufferAttribute(two,3));rg.setAttribute('end',new T.BufferAttribute(end,1));
 const rain=new T.LineSegments(rg,new T.ShaderMaterial({uniforms:FU,transparent:true,depthWrite:false,vertexShader:DROP+`attribute float end;void main(){vec3 p=at(position);float d=length(p);vec4 b=modelMatrix*vec4(eye+p,1.);a=(1.-smoothstep(L*.32,L*.5,d))*smoothstep(.5,1.6,d)*(1.-dry(b.xyz))*mix(.62,.12,end);p-=vel*.05*end;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(eye+p,1.);if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:'uniform vec3 amb;varying float a;void main(){gl_FragColor=vec4(vec3(.80,.86,.90)*(amb*.85+.05),a);}'}));
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(seeds(SN),3));
 const snow=new T.Points(sg,new T.ShaderMaterial({uniforms:FU,transparent:true,depthWrite:false,vertexShader:DROP+`void main(){vec3 s=position,p=at(s+vec3(sin(t*.9+s.y*40.),0.,cos(t*.7+s.x*37.))*.022);float d=length(p);vec4 b=modelMatrix*vec4(eye+p,1.);a=(1.-smoothstep(L*.34,L*.5,d))*smoothstep(.35,1.,d)*(1.-dry(b.xyz));gl_Position=projectionMatrix*viewMatrix*b;gl_PointSize=clamp(px*(.016+.018*fract(s.z*91.))/max(gl_Position.w,.2),1.7,16.);if(a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:'uniform vec3 amb;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.95,.97,1.)*(amb*.92+.05),a*(1.-smoothstep(.45,1.,r))*.9);}'}));
 // a bolt: crooked strips from the cloud to the water, seen for a third of a second
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(new Float32Array(1800),3));const BU={a:{value:0}},bolt=new T.Mesh(bg,new T.ShaderMaterial({uniforms:BU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'uniform float a;void main(){gl_FragColor=vec4(vec3(.86,.88,1.)*a,1.);}'}));
 for(const o of[rain,snow,bolt]){o.frustumCulled=false;o.visible=false;o.renderOrder=o===bolt?5.7:12;out.add(o)}
 const strike=(d=900+Math.random()**.7*5200,az=Math.random()*6.283,seen=Math.random()<.6)=>{const cx=Math.sin(az)*d,cz=Math.cos(az)*d,rx=Math.cos(az),rz=-Math.sin(az),P=bg.attributes.position.array;let n=0;const seg=(a,h,b,k,w)=>{if(n>P.length-18)return;const q=[[a-w,h],[a+w,h],[b+w*.8,k],[a-w,h],[b+w*.8,k],[b-w*.8,k]];for(const[u,y]of q){P[n++]=cx+rx*u;P[n++]=y;P[n++]=cz+rz*u}};
  if(seen){const run=(a,h,to,w)=>{while(h>to){const k=Math.max(to,h-25-Math.random()*60),b=a+(Math.random()-.5)*70;seg(a,h,b,k,w);if(w>d*.0007&&Math.random()<.16)run(b,k,Math.max(150,k-120-Math.random()*320),w*.45);a=b;h=k}};run((Math.random()-.5)*200,1100,0,d*.0011)}
  bg.setDrawRange(0,n/3);bg.attributes.position.needsUpdate=true;flash={t:0,d,k:cl(1.5-d/5200,.35,1.1)};api.strikes++;return d};
 let front=null,px=0,pz=0;let kind='Dry',T0=0,flash=null,wait=8,own=null,set=null,off=V3(),drift=0,rate=0,mist=0,look=0;const v=V3(),E=V3();
 // the wind she was given is kept, and what is changed on the menu during a squall is added to it
 const wind=(kn,veer)=>{if(!own)own={kn:sim.kn,from:sim.from};if(set){own.kn=cl(own.kn+sim.kn-set.kn,3,33);own.from=mod(own.from+sim.from-set.from,360)}sim.kn=Math.round(cl(kn(own.kn),3,33));sim.from=mod(own.from+veer,360);set={kn:sim.kn,from:sim.from}},
  rest=()=>{if(own){if(set){own.kn=cl(own.kn+sim.kn-set.kn,3,33);own.from=mod(own.from+sim.from-set.from,360)}sim.kn=Math.round(own.kn);sim.from=own.from}own=set=null};
 const api={strikes:0,strike,rain,snow,bolt,get kind(){return kind},get T(){return T0},set T(x){T0=x},get rate(){return rate},get mist(){return mist},get flash(){return flash},
  // the squall's front: the way it comes from, and how many meters it is off, less than 0 once it is over her. It is still seen going away when the squall is over here
  get front(){return front&&{x:front.x,z:front.z,d:(SQUALL.lull-T0)*SQUALL.speed}},
  // chosen again while it is still far off, it is a minute away
  choose(k){if(k==='Squall'&&kind===k&&T0<-10){T0=-10;return}if(kind==='Squall')rest();kind=k;wait=6;front=null;if(k==='Squall'){const f=sim.from*Math.PI/180;front={x:-Math.sin(f),z:Math.cos(f)};T0=SQUALL.lull-SQUALL.away/SQUALL.speed}else T0=0},
  // after the sky has set the light and before anything is drawn. eye: where one looks from, in world directions from the boat
  update(dt,eye,{winter,below,sound,still}){dt=still?0:dt;const mx=sim.x-px,mz=sim.z-pz;px=sim.x;pz=sim.z;if(front&&dt){T0+=dt+(Math.hypot(mx,mz)<60?(mx*front.x+mz*front.z)/SQUALL.speed:0);if(kind!=='Squall'&&(T0>1100||winter))front=null}let to=0,fog=0,lid=60;const wet=()=>winter?.0021:.0006;if(kind==='Wet'){to=winter?.75:.7;fog=wet();lid=700}
   if(kind==='Fog'){drift+=dt*Math.max(1.5,sim.kn*.4);const f=sim.from*Math.PI/180,x=sim.x-Math.sin(f)*drift,z=sim.z+Math.cos(f)*drift,n=noise(x/420,z/420)*.7+noise(x/130+9,z/130)*.3;fog=.005+.040*ease(.25,.78,n)}
   if(kind==='Squall'){const q=SQUALL,a=q.lull,b=a+q.front,c=b+q.hard,d=c+q.ease,e=d+q.tail,on=ease(a,b,T0)*(1-ease(c,d,T0));to=Math.max(on,.16*ease(a-12,a,T0)*(1-ease(d,e,T0)));fog=.0004+(winter?.009:.0048)*on;lid=700;wind(k=>k+(k*.5-k)*ease(5,30,T0)*(1-ease(a,b,T0))+(Math.max(k,q.kn-3*ease(b,c,T0))-k)*on,q.veer*ease(a-3,b+8,T0)*(1-.5*ease(c,e,T0)));
    if(!winter&&T0<d+20&&(wait-=dt)<0){wait=6+Math.random()*(on>.5?9:T0<12?22:16);
     // while it is still coming, the lightning is in it and not around her
     sound?.thunder(T0<12?strike((a-T0)*q.speed+Math.random()*2500,Math.atan2(front.x,front.z)+(Math.random()-.5)*1.2):strike())}if(T0>e){rest();kind='Dry'}}
   rate+=(to-rate)*Math.min(1,dt/3);if(rate<.004&&!to)rate=0;mist+=(fog-mist)*Math.min(1,dt/(kind==='Fog'?6:4));if(mist<2e-5&&!fog)mist=0;
   // the light under it. A flash lights everything for a moment, twice at most, and the next is seconds away
   let F=0;if(flash){flash.t+=still?.016:dt;const t=flash.t;F=flash.k*(Math.exp(-t*16)*ease(0,.03,t)*1.2+.55*Math.exp(-Math.max(0,t-.24)*14)*ease(.22,.25,t));if(t>.8){flash=null;F=0}}
   const A=U.amb.value,K=U.key.value,thick=1-Math.exp(-mist*lid*1.6),l=A.x*.3+A.y*.6+A.z*.1;if(mist){K.multiplyScalar(1-.92*thick);U.glint.value.multiplyScalar(1-.9*thick);A.lerp(v.setScalar(l*(1+.05*thick)),.6*thick)}
   const M=U.mist.value,storm=kind==='Squall'?.80:1;M.set(.80*l*storm,.83*l*storm,.85*l*storm,mist);if(sky.night>0){M.x+=.016*sky.night;M.y+=.013*sky.night;M.z+=.011*sky.night}sky.S.lid.value+=(lid-sky.S.lid.value)*Math.min(1,dt/4||1);if(F){A.addScalar(F*.75);M.x+=F*.30;M.y+=F*.32;M.z+=F*.38}
   BU.a.value=flash?Math.min(1,F*1.3)*Math.exp(-flash.d*mist*.22):0;bolt.visible=BU.a.value>.01;
   U.wet.value=winter?0:rate;U.rt.value=(U.rt.value+dt)%1000;rain.visible=rate>0&&!winter;snow.visible=rate>0&&!!winter;if(rate>0){const f=sim.from*Math.PI/180,w=sim.kn*.514*(winter?.55:.8),fall=winter?1.25:8.2;v.set(Math.sin(f)*w,-fall,-Math.cos(f)*w);FU.vel.value.copy(v);off.addScaledVector(v,dt);for(const k of['x','y','z'])off[k]=mod(off[k],BOX);E.set(eye.x+sim.x%4096,eye.y,eye.z+sim.z%4096);FU.base.value.set(mod(off.x-E.x,BOX),mod(off.y-E.y,BOX),mod(off.z-E.z,BOX));FU.eye.value.copy(eye);FU.t.value=U.rt.value;const n=Math.round(N*Math.min(1,.2+rate*.8));rg.setDrawRange(0,n*2);sg.setDrawRange(0,Math.round(n/N*SN))}
   sound?.rain(winter?0:rate,below)},
  // her own shape from above, so that it stays dry under a roof. Made again now and then: sails go up and down
  roof(R){if(rate<=0||(look-=1)>0)return;look=200;const q=shadow.above(R);if(q){FU.roof.value=q.map;FU.area.value.copy(q.area)}const c=R.getSize(new T.Vector2());FU.px.value=R.xr.isPresenting?1100:c.y*R.getPixelRatio()*.9}};
 return api}
