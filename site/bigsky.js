// Weather far off: a summer thunderhead that builds and drifts by, gray curtains of rain under a passing cloud, now and then a rainbow in one, and the dark wall that comes ahead of a squall.
// None of it reaches her: a real squall only comes when it is chosen on the World tab. The cloud was worked out once (tools/textures/thunderhead.py). When and where they come is chance, by eye and not from records.
// The address of the page with #bigsky at the end brings one within seconds.
import * as T from 'three';
import {SQUALL} from './weather.js';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},rnd=(a,b)=>a+(b-a)*Math.random(),R=Math.PI/180;
// They come only while the weather is allowed to change by itself (free, from drift.js; Justine, 30 December 2026), and then hours apart.
// seconds until the first, between two, and how long one stays
export const EVERY={first:[1500,4500],next:[4000,11000],stay:[780,1300]};
export function makeBigSky({U,PIC,sky,sun,out,quick=false}){
 const S=sky.S,grp=new T.Group();out.add(grp);let pic=null;
 // a flat picture that always faces her, as far away as the sky itself. at: direction and distance in meters, size: width, height
 const FU=()=>({...PIC.u,at:{value:new T.Vector4(0,1,2e4,1)},size:{value:new T.Vector2(34e3,14300)},tex:{value:null},K:S.K,A:S.A,lid:S.lid,sun:{value:sun},w4:{value:new T.Vector4()},flash:{value:V3()},t:{value:0},dark:{value:0},seed:{value:0}});
 const VS=`uniform vec4 at;uniform vec2 size;varying vec2 q;varying vec3 d;void main(){q=vec2(position.x+.5,position.y);vec3 p=vec3(at.x*at.z-at.y*position.x*size.x,position.y*size.y-3.,at.y*at.z+at.x*position.x*size.x);d=normalize(p);gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+mat3(modelMatrix)*d*7900.,1.);gl_Position.z=gl_Position.w*.999999;}`;
 const HEAD=PIC.glsl+`uniform vec4 at,w4;uniform vec2 size;uniform sampler2D tex;uniform vec3 K,A,sun,flash;uniform float lid,t,dark,seed;varying vec2 q;varying vec3 d;
vec3 disp(vec3 a){vec3 b=max(a,0.)*1.12;b=b*(2.51*b+.03)/(b*(2.43*b+.59)+.14)*1.02;return pow(clamp(b,0.,1.),vec3(1./2.2));}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*8.9)*.08;}
// far things take the color of the sky behind the horizon, and fog hides them
vec4 far_(vec3 c,float a){vec3 hz=photo(vec3(d.x,.015,d.z),.004);c=mix(c,hz,(1.-exp(-at.z/36000.))*exp(-max(d.y,0.)*3.6));return vec4(show(c),a*at.w*(mist.w>0.?max(.8*dark,exp(-mist.w*lid/max(d.y,.012))):1.));}
// rain below the cloud: streaks that hang down and lean, x across in km, y up from 0 to 1
float shaft(float x,float y){float s=x-y*.7;return (.45+.55*vn(vec2(s*1.1+seed,1.)))*(.72+.28*vn(vec2(s*5.+seed*3.,y*1.5+t*.05)))*(.85+.15*vn(vec2(s*17.,y*2.+t*.12)));}
`;
 const mk=fs=>{const u=FU(),g=new T.PlaneGeometry(1,1,24,1);g.translate(0,.5,0);const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:VS,fragmentShader:HEAD+fs}));m.frustumCulled=false;m.renderOrder=5.6;m.visible=false;grp.add(m);return m};
 const head=mk(`void main(){vec2 p=vec2(q.x,q.y);vec4 lo=texture2D(tex,vec2(p.x,p.y*.5)),hi=texture2D(tex,vec2(p.x,p.y*.5+.5));if(p.y>.995||p.y<.005)lo.r=0.;float a=smoothstep(.03,.97,lo.r)*smoothstep(1.,.90,p.x)*smoothstep(0.,.02,p.x)*smoothstep(.078,.135,p.y+.02*(vn(vec2(p.x*60.,seed))-.5));
float L=dot(vec4(hi.rgb,lo.b),w4);float low=smoothstep(.06,.42,p.y);vec3 c=disp((K*L*L*1.15+A*lo.g*lo.g*.40)*mix(.30,1.,low));c+=vec3(.62,.68,.85)*flash.z*exp(-dot((p-flash.xy)*vec2(34.,14.3),(p-flash.xy)*vec2(34.,14.3))*.10)*(.35+.65*lo.g);
float x=(p.x-.5)*34.,y=p.y*14.3/1.7;if(y<1.){float r=shaft(x*.8,y)*smoothstep(-10.,-6.,x)*smoothstep(6.,1.5,x)*smoothstep(1.,.7,y)*.85;vec3 rc=disp(A*.10+K*.015);c=mix(rc,c,a*smoothstep(.62,.95,y));a=max(a,r);}
if(a<.004)discard;gl_FragColor=far_(c,a);}`);
 // a cloud with a flat dark base, 0.45 of the height up, and its rain
 const rain=mk(`void main(){float W=size.x*.001,x=(q.x-.5)*W,e=smoothstep(.5,.30,abs(q.x-.5)),y=q.y/.45,b=1.+.10*(fb(vec2(x*.35+seed,2.))-.5);
float n=fb(vec2(x*.42+seed,q.y*size.y*.0011)),a=smoothstep(.34,.52,n*.85+.40*e-.95*max(0.,q.y-.50))*smoothstep(b-.10,b+.06,y)*smoothstep(1.,.72,q.y)*e;
float s=clamp((q.y-.45)/.5,0.,1.);vec3 c=disp((A*mix(.13,.60,s*(.5+.9*n))+K*(.02+.55*s*s*n)*(1.-dark))*(1.-.62*dark));
float r=shaft(x,y)*smoothstep(b+.05,b-.35,y)*smoothstep(.50,.34,abs(q.x-.5+(1.-y)*.02))*mix(.72,.95,dark);vec3 rc=disp(A*mix(.13,.055,dark)+K*.03*(1.-dark));c=mix(rc,c,a);a=max(a,r);if(a<.004)discard;gl_FragColor=far_(c,a);gl_FragColor.rgb*=1.-.30*dark;}`);
 // the bow: around the point opposite the sun, 42 degrees out, red outside; a fainter one at 51 the other way around
 const bg=new T.PlaneGeometry(1,1,160,1),BU={...PIC.u,sun:{value:sun},lid:S.lid,at:{value:new T.Vector4()},k:{value:0}},bow=new T.Mesh(bg,new T.ShaderMaterial({uniforms:BU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`uniform vec3 sun;varying float r;varying vec3 d;void main(){vec3 a=-normalize(sun),e=normalize(vec3(-a.z,0.,a.x)),f=cross(e,a);if(f.y<0.)f=-f;float p=position.x*6.2832;r=mix(38.,56.,position.y+.5);float c=radians(r);d=a*cos(c)+(e*sin(p)+f*cos(p))*sin(c);gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+mat3(modelMatrix)*d*7900.,1.);gl_Position.z=gl_Position.w*.999999;}`,
  fragmentShader:PIC.glsl+`uniform vec4 at;uniform float k,lid;varying float r;varying vec3 d;vec3 hue(float x){return max(vec3(0.),vec3(exp(-pow((x-.80)*3.6,2.))+.35*exp(-pow((x-.05)*7.,2.)),exp(-pow((x-.48)*4.2,2.)),exp(-pow((x-.18)*4.8,2.))));}
void main(){if(d.y<0.)discard;float a=(r-40.3)/2.2,b=(53.6-r)/3.2;vec3 c=hue(a)*step(-.3,a)*step(a,1.4)+hue(b)*.34*step(-.3,b)*step(b,1.4)+vec3(.10)*smoothstep(40.6,38.,r)*smoothstep(38.,38.6,r);
float g=dot(normalize(d.xz),at.xy);c*=smoothstep(at.z,at.w,g)*smoothstep(-.01,.03,d.y)*mix(1.,.45,smoothstep(.22,.42,d.y))*k*(mist.w>0.?exp(-mist.w*lid/max(d.y,.012)):1.);gl_FragColor=vec4(c*vec3(.17,.155,.19),1.);}`}));bow.frustumCulled=false;bow.renderOrder=5.65;bow.visible=false;grp.add(bow);
 const q={kind:'',wait:quick?8:rnd(...EVERY.first),t:0,stay:0,x:0,z:0,vx:0,vz:0,k:0,bow:0,arc:0,next:6,fl:0,fx:.4,fy:.5,want:''};
 const load=()=>{if(pic)return;pic=new T.TextureLoader().load('thunderhead.jpg',t=>{t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.needsUpdate=true;t.ready=1},undefined,()=>console.warn('no thunderhead'));head.material.uniforms.tex.value=pic};
 // where one can come: summer afternoons build thunderheads; rain passes by in every season but winter
 const start=(s,kind)=>{const el=sky.sun?.el??0,az=(sky.sun?.az??0)*R;let a,d;q.kind=kind;q.t=0;q.stay=rnd(...EVERY.stay);q.bow=0;
  if(kind==='head'){load();a=rnd(235,345)*R;d=rnd(23e3,31e3);const m=rnd(60,105)*R;q.vx=-Math.sin(m)*9;q.vz=Math.cos(m)*9;head.material.uniforms.size.value.set(34e3*rnd(.85,1.1)*(Math.random()<.5?-1:1),14300)}
  else{const low=el>5&&el<36;if(kind==='bow'||low&&Math.random()<.4){a=az+Math.PI+rnd(-.5,.5);q.bow=1}else a=rnd(0,360)*R;d=rnd(9e3,15e3);const m=rnd(50,110)*R;q.vx=-Math.sin(m)*5;q.vz=Math.cos(m)*5;rain.material.uniforms.size.value.set(q.bow?24e3:rnd(12e3,17e3),rnd(3600,4600));q.kind='rain'}
  rain.material.uniforms.seed.value=head.material.uniforms.seed.value=rnd(0,90);q.x=s.x-Math.sin(a)*d;q.z=s.z+Math.cos(a)*d};
 let wall=0;const api={free:false,q,head,rain,bow,now(k){q.want=k},
  update(s,dt,weather,snd){const how=sky.how,sum=how[0]==='Summer',cloudy=how[1]!=='Clear',night=sky.night>.6;let show=null,X=0,Z=1,D=1e4,k=0,dark=0;
   const sq=!!weather?.front&&how[0]!=='Winter';if(q.want){start(s,q.want);if(q.want==='now')q.t=0;q.want=''}
   if((api.free||quick)&&!q.kind&&!sq&&!weather?.rate&&(q.wait-=dt)<0){const hour=(sky.sun?.az??0)>170;if(sum&&(hour||night)&&(quick||Math.random()<.65)&&!(sky.closed))start(s,'head');else if(how[0]!=='Winter'&&cloudy)start(s,'rain');else q.wait=rnd(...EVERY.next)*.5}
   if(q.kind){q.t+=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;X=q.x-s.x;Z=q.z-s.z;D=Math.hypot(X,Z);k=ease(0,quick?20:110,q.t)*(1-ease(q.stay-150,q.stay,q.t));const off=q.kind==='head'&&(!sum||sky.closed)||how[0]==='Winter'||!cloudy&&q.kind==='rain';if(q.t>q.stay||D>45e3||D<3500||off){q.kind='';q.wait=quick?25:rnd(...EVERY.next)}else show=q.kind==='head'?(pic?.ready?head:null):rain}
   // ahead of a squall, the wall of rain from upwind, and the same wall going away on the other side. It stands where the squall's front is and moves no faster
   const w=weather?.front;if(w&&how[0]!=='Winter'){const come=w.d>0,far=come?w.d:-w.d-SQUALL.hard*SQUALL.speed;if(come||far>0){X=come?w.x:-w.x;Z=come?w.z:-w.z;D=Math.max(1500,far+(come?0:1500));k=come?ease(-60,300,w.d)*ease(0,25,wall+=dt):ease(0,900,far)*(1-ease(6e3,9e3,far));dark=1;show=k>.01?rain:null;if(show)rain.material.uniforms.size.value.set(30e3,3000)}}else wall=0;
   head.visible=show===head;rain.visible=show===rain;const m=show;if(m){const u=m.material.uniforms,l=Math.hypot(X,Z)||1,fx=X/l,fz=Z/l;u.at.value.set(fx,fz,D,k*(m===head?1:.92));u.t.value=s.t%3e3;u.dark.value=dark;
    if(m===head)u.size.value.y=14300*(.72+.28*ease(0,420,q.t));
    // where the sun or moon stands as seen from the cloud: left, right, behind us, behind it
    const h=Math.hypot(sun.x,sun.z)||1,sx=sun.x/h,sz=sun.z/h,r=(-sx*fz+sz*fx)*Math.sign(u.size.value.x),b=-(sx*fx+sz*fz);u.w4.value.set(Math.max(0,-r)**2,Math.max(0,r)**2,Math.max(0,b)**2,Math.max(0,-b)**2);
    if(m===head&&k>.5){if((q.next-=dt)<0){q.next=Math.random()<.35?rnd(.15,.5):rnd(3,14);q.fl=rnd(.5,1);q.fx=rnd(.30,.60);q.fy=rnd(.15,.75);api.flashes=(api.flashes||0)+1;if(D<16e3&&q.next>1)snd?.thunder(D)}q.fl=Math.max(0,q.fl-dt*(q.fl>.5?2.2:4.5));u.flash.value.set(q.fx,q.fy,q.fl*(.25+.75*U.dusk.value))}else u.flash.value.z=0}
   const el=sky.sun?.el??-9;q.arc+=((q.bow&&m===rain&&!dark&&el>3&&el<40?k*ease(3,7,el)*(1-ease(34,40,el)):0)-q.arc)*Math.min(1,dt/9);bow.visible=q.arc>.01;if(bow.visible){const l=Math.hypot(X,Z)||1;BU.at.value.set(X/l,Z/l,.62,.92);BU.k.value=q.arc}}};
 return api}
