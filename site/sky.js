// The sky at any hour: sun, moon, stars and the same clouds lit from wherever the light comes. Everything else takes its light from here.
// The full sky is drawn only where you see it. The water and the haze read a small picture of it, made again when the time has moved on.
import * as T from 'three';
import {LAMP} from './night.js';
import {sunAt,moonAt,skyTurn,planets,stars} from './almanac.js';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,step=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// bearing and height to the world's axes: x west, y up, z north
export const toward=(az,el,v=V3())=>v.set(-Math.sin(az*R)*Math.cos(el*R),Math.sin(el*R),Math.cos(az*R)*Math.cos(el*R));
// The look by height of the sun. Colors are judged by eye, not measured.
// sky: overhead Z, added toward the horizon H, added away from overhead M, glow around the sun G, band over the sunset W, sunlight on clouds K, skylight on clouds A
// amb, key: light from the sky and from the sun on everything else
const LOOK=[
 [25, {Z:[.085,.215,.52],H:[.42,.42,.27],M:[.05,.10,.13],G:[1.05,1,.9],W:[0,0,0],K:[.87,.845,.80],A:[.80,.88,1],amb:[1,1,1],key:[1,1,1]}],
 [10, {Z:[.070,.170,.41],H:[.40,.30,.13],M:[.05,.075,.09],G:[1.15,1,.62],W:[.22,.11,.01],K:[.92,.66,.33],A:[.44,.46,.55],amb:[.86,.86,.90],key:[1.22,1.02,.74]}],
 [4,  {Z:[.050,.115,.27],H:[.24,.15,.06],M:[.045,.050,.06],G:[1.3,.72,.22],W:[.50,.21,-.08],K:[.98,.46,.12],A:[.20,.18,.24],amb:[.62,.62,.73],key:[1.45,.88,.42]}],
 [0,  {Z:[.032,.066,.17],H:[.17,.10,.05],M:[.035,.035,.05],G:[1.3,.46,.10],W:[.55,.165,-.07],K:[.95,.36,.13],A:[.24,.24,.34],amb:[.46,.45,.56],key:[.80,.40,.20]}],
 [-4, {Z:[.019,.042,.125],H:[.085,.070,.10],M:[.025,.03,.05],G:[.30,.10,.03],W:[.42,.11,-.04],K:[.30,.09,.07],A:[.095,.10,.16],amb:[.29,.30,.41],key:[0,0,0]}],
 [-8, {Z:[.007,.016,.048],H:[.030,.035,.060],M:[.008,.012,.02],G:[.05,.02,.01],W:[.115,.036,.016],K:[.03,.01,.01],A:[.028,.033,.058],amb:[.16,.18,.27],key:[0,0,0]}],
 [-15,{Z:[.0026,.0052,.0145],H:[.0065,.009,.016],M:[.001,.0015,.003],G:[0,0,0],W:[.004,.0016,.001],K:[0,0,0],A:[.0055,.0065,.011],amb:[.125,.145,.215],key:[0,0,0]}]];
// Seasons and skies (Justine, 28 December 2026). Clear, partly cloudy and overcast in every season; the kind of cloud and the feel of the light go with the season.
// file: which picture of clouds, null for none. The rest turns the colors above, which are a summer day's: Z overhead, H the horizon, A skylight and K sunlight on the clouds, amb and key the light on everything else.
// gray: how much color a closed sky takes out. sun: how much of the sun itself comes through. halo: the ring that ice draws around it. Judged by eye, all of it
export const SEASONS=['Spring','Summer','Fall','Winter'],SKIES=['Clear','Partly cloudy','Overcast'];
const W1=[1,1,1],WEATHER={
 Spring:{Clear:{Z:[.98,1.04,1.04],H:[1.02,1.02,1.02]},'Partly cloudy':{file:'-spring',Z:[1.02,1.05,1.02]},Overcast:{file:'-gray',gray:1,sky:[.62,.68,.74],A:[.70,.74,.77],amb:[1.0,1.04,1.07]}},
 Summer:{Clear:{},'Partly cloudy':{file:''},Overcast:{file:'-storm',gray:1,sky:[.30,.345,.34],A:[.265,.305,.325],amb:[.70,.76,.79]}},
 Fall:{Clear:{Z:[.80,.86,1.0],H:[.80,.86,.98],key:[1.06,.98,.86]},'Partly cloudy':{file:'-fall',Z:[.72,.82,1.0],H:[.86,.88,.96],K:[1.08,1.02,.94],key:[1.07,.97,.82],amb:[.95,.96,1.03],halo:.25},Overcast:{file:'-gray',gray:1,sky:[.54,.54,.56],A:[.60,.595,.61],amb:[.94,.94,.97]}},
 // winter is a deeper blue and darker altogether, by day (Justine, 29 December 2026)
 Winter:{Clear:{day:1,Z:[.34,.45,.66],H:[.62,.72,.84],M:[.60,.70,.85],key:[.84,.80,.77],amb:[.66,.72,.84],halo:.45},'Partly cloudy':{day:1,file:'-winter',Z:[.38,.48,.67],H:[.66,.74,.84],M:[.60,.70,.85],K:[.80,.80,.84],A:[.66,.70,.76],key:[.76,.74,.75],amb:[.68,.73,.85],halo:1},Overcast:{day:1,file:'-snow',gray:1,sky:[.50,.525,.565],A:[.55,.575,.615],amb:[.80,.84,.91]}}};
const lum=v=>v[0]*.3+v[1]*.6+v[2]*.1;
// day: what winter takes away it takes by day; f is 0 at night
function grade(q,w,f=1){f=w.day?f:1;if(w.gray){const l=lum(q.Z)+lum(q.H)*.55+lum(q.M)*.4,a=lum(q.amb),c=lum(q.A);q.Z=(w.sky).map(v=>v*l*1.15);q.H=w.sky.map(v=>v*l*.35);q.M=[0,0,0];q.G=[0,0,0];q.W=q.W.map(v=>v*.10);q.K=q.K.map(v=>v*.10);q.A=w.A.map(v=>v*c);q.amb=q.amb.map((v,i)=>(v*.35+a*.65)*w.amb[i]);q.key=[0,0,0];if(f<1)for(const k of['Z','H','A','amb'])q[k]=q[k].map(v=>v*(1.35-.35*f))}
 else for(const k of['Z','H','M','A','K','amb','key'])if(w[k])q[k]=q[k].map((v,i)=>v*(1+(w[k][i]-1)*f));return q}
// how far the sun dogs stand to the sides of the sun, as a difference in bearing, for its height: light through upright-sided plates of ice at least deviation. Above 61 degrees there are none
export const dogs=el=>{if(el<-1||el>58)return 0;const h=Math.max(0,el)*R,n=Math.sqrt(1.31*1.31-Math.sin(h)**2)/Math.cos(h);return n>=2?0:2*Math.asin(n/2)-Math.PI/3};
function look(el){let i=0;while(i<LOOK.length-2&&el<LOOK[i+1][0])i++;const[a,p]=LOOK[i],[b,q]=LOOK[i+1],f=cl((a-el)/(a-b),0,1),o={};for(const k in p)o[k]=p[k].map((v,j)=>v+(q[k][j]-v)*f);return o}
const GL=`uniform sampler2D clouds,rays,own;uniform vec3 sS,sM,Z,H,M,G,W,K,A,mK,mG,town,wS,wM,amb;uniform float mine,halo,dogs,lid;uniform vec4 mist;
// fog and rain lie in a layer lid meters thick, so there is more of it to look through near the horizon
vec3 veil(vec3 c,vec3 d){return mist.w>0.?mix(c,mist.rgb,1.-exp(-mist.w*lid/max(d.y,.012))):c;}
vec3 disp(vec3 a){vec3 b=max(a,0.)*1.12;b=b*(2.51*b+.03)/(b*(2.43*b+.59)+.14)*1.02;return pow(clamp(b,0.,1.),vec3(1./2.2));}
float hg(float c,float g){float d=1.+g*g-2.*g*c;return(1.-g*g)/(12.566*d*sqrt(d));}
float phase(float m){return .62+.5*7.5*(.65*hg(m,.55)+.35*hg(m,-.15));}
// what ice crystals in the air do to the light of the sun: a ring 22 degrees out, red on its inside, with less light within it, and a sun dog on either side at the height of the sun, red toward it, with a white tail. The ring is brightest at its top
vec3 ice(vec3 c,vec3 d,float m,vec2 f,float k){float o=acos(min(m,1.)),x=o-.377;c*=1.-.10*k*smoothstep(.0,-.02,x)*smoothstep(.10,.30,o);
float top=.75+.5*smoothstep(.2,1.,(d.y-sS.y)/max(sin(o),.01));c+=G*k*.34*top*smoothstep(-.010,.008,x)*exp(-max(x,0.)*20.)*mix(vec3(1.25,.72,.45),vec3(.80,.98,1.15),smoothstep(-.004,.030,x));
if(dogs>0.){float h=asin(clamp(d.y,-1.,1.))-asin(clamp(sS.y,-1.,1.)),b=(acos(clamp(dot(f,normalize(sS.xz+vec2(1e-5))),-1.,1.))-dogs)*sqrt(max(1.-sS.y*sS.y,.01)),v=exp(-h*h/.00042);
c+=G*k*smoothstep(-.016,.004,b)*v*(1.5*exp(-max(b,0.)*max(b,0.)/.0011)*mix(vec3(1.5,.42,.14),mix(vec3(1.3,1.0,.40),vec3(.75,1.,1.25),smoothstep(.012,.036,b)),smoothstep(-.004,.016,b))+.45*exp(-max(b,0.)*11.));}return c;}
// what comes from direction d, and how much of what lies behind the clouds gets through
vec3 sky(vec3 d,out float thru){float z=max(d.y,0.),m=dot(d,sS),n=dot(d,sM);vec2 f=normalize(d.xz+vec2(1e-5));float t=dot(f,normalize(sS.xz+vec2(1e-5)))*.5+.5;t=clamp(t,0.,1.);
vec3 c=Z+H*exp(-7.5*z)+M*(1.-z)+W*(exp(-10.*z)*pow(t,2.5)+.22*exp(-3.2*z)*t)+vec3(W.x,W.x*.5,W.x*.62)*.16*exp(-14.*abs(z-.16))*pow(1.-t,2.)+town*exp(-13.*z);vec3 g=c;
float s=max(m,0.),l=max(n,0.);c+=G*(pow(s,6.)*.10+pow(s,60.)*.28+pow(s,900.)*1.2)+mG*(pow(l,40.)*.12+pow(l,900.)*.6);
float az=atan(-d.x,d.z)/6.2831853,e=asin(clamp(d.y,-1.,1.))/1.5707963;vec2 q=vec2(az,max(e,.0085));thru=1.;
if(mine>.5){return pow(max(texture2D(own,vec2(az,max(e,.0085))).rgb*amb,0.),vec3(2.2));}
vec3 k=texture2D(clouds,q).rgb,r=texture2D(rays,q).rgb;k*=k;r*=r*1.4;float a=k.r*smoothstep(-.004,.02,e);
vec3 w=K*dot(r,wS)*phase(m)+mK*dot(r,wM)*phase(n)+A*k.g+town*.8*(1.-e);w=mix(w,g,k.b);thru=1.-a;c=mix(c,w,a);if(halo>0.&&m>.68)c=ice(c,d,m,f,halo*(.55+.45*a));return c;}
`;
export function makeSky({U,sun,out,OUTSIDE,LIFT}){
 const white=new T.DataTexture(new Uint8Array([0,120,0,255]),1,1);white.needsUpdate=true;
 const S={clouds:{value:white},rays:{value:white},own:{value:white},mine:{value:0},halo:{value:0},dogs:{value:0},sS:{value:V3(0,1,0)},sM:{value:V3(0,-1,0)},wS:{value:V3(1,0,0)},wM:{value:V3(1,0,0)},town:{value:V3()},mK:{value:V3()},mG:{value:V3()},phaseTo:{value:V3()},mlit:{value:1},amb:U.amb,ex:U.ex,mist:U.mist,lid:{value:60}};for(const k of'ZHMGWKA')S[k]={value:V3()};
 const tex=(f,k)=>new T.TextureLoader().load(f,t=>{t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;S[k].value=t;if(k==='own')S.mine.value=1;old=1e9},undefined,()=>console.warn('no '+f));
 let old=1e9,want=0,W_=WEATHER.Summer['Partly cloudy'],how=['Summer','Partly cloudy'];
 // both pictures of a sky are loaded before it changes, so that clouds are never lit by another sky's light. The old ones are let go
 const load=()=>{const f=W_.file,n=++want,k=W_,set=(a,b)=>{if(n!==want){for(const t of[a,b])if(t!==white)t.dispose();return}for(const[q,t]of[['clouds',a],['rays',b]]){const o=S[q].value;S[q].value=t;if(o!==white&&o!==t)o.dispose()}on=k;old=1e9};
  if(f===undefined)return set(white,white);const g=q=>new T.TextureLoader().loadAsync(q+f+'.jpg').then(t=>{t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return t});Promise.all([g('clouds'),g('cloudlight')]).then(q=>set(...q),()=>console.warn('no clouds'+f))};let on=W_;if(OUTSIDE.image)tex(OUTSIDE.image,'own');else load();
 const dome=new T.Mesh(new T.SphereGeometry(8000,48,32),new T.ShaderMaterial({uniforms:S,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+mat3(modelMatrix)*position,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader:GL+`uniform float ex,mlit;uniform vec3 phaseTo;varying vec3 d;void main(){vec3 v=normalize(d);float thru;vec3 c=sky(v,thru);
// the sun, drawn half again as large as it is, like the moon. The glow right around it is held back, or the disk would be lost in it (Justine, 29 December 2026). Low down it takes the color of the light
float s=distance(v,sS),u=max(dot(v,sS),0.);if(mine<.5&&s<.6){c-=thru*G*(pow(u,900.)*.80+pow(u,60.)*.08);float e=fwidth(s)*.7+.00012;c=mix(c,max(c,G*mix(4.5,9.,smoothstep(.1,.9,G.z))),thru*(1.-smoothstep(.0080-e,.0080+e,s))*step(.02,G.x));}
// the moon, drawn half again as large as it is, lit from where the sun is
vec3 o=v-sM;float r=length(o)/.0068;if(r<1.&&mG.x>0.){vec3 n=normalize(o/.0068-sM*sqrt(1.-r*r));float a=smoothstep(-.06,.10,dot(n,phaseTo));vec3 p=n*2.3;float sea_=.5+.25*(sin(p.x*2.1+p.y*1.3)+sin(p.z*2.7-p.y*1.9+1.));c+=thru*(mix(vec3(.50,.48,.44),vec3(.95,.92,.84),smoothstep(.25,.8,sea_))*a+.004)*(1.-smoothstep(.93,1.,r));}
c=veil(disp(c),v)*pow(ex/.62,.12);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`}));
 dome.renderOrder=5;dome.frustumCulled=false;out.add(dome);
 // the small picture, without the sun and moon themselves
 const rt=new T.WebGLRenderTarget(1024,256,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false});rt.texture.wrapS=T.RepeatWrapping;
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);qs.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:S,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:GL+'varying vec2 q;void main(){float a=q.x*6.2831853,e=q.y*1.5707963,t;vec3 d=vec3(-sin(a)*cos(e),sin(e),cos(a)*cos(e));gl_FragColor=vec4(veil(disp(sky(d,t)),d),1.);}'})));
 // the same picture out of focus, by some 7 degrees: what water shows whose ripples are too small to see one by one. Made when the small picture is, and not in every frame
 const soft=new T.WebGLRenderTarget(256,64,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false});soft.texture.wrapS=T.RepeatWrapping;
 const bs=new T.Scene();bs.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{pic:{value:rt.texture}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D pic;varying vec2 q;void main(){float a=q.x*6.2831853,e=q.y*1.5707963;vec3 d=vec3(-sin(a)*cos(e),sin(e),cos(a)*cos(e)),x=vec3(-cos(a),0.,-sin(a)),y=cross(x,d);vec3 c=vec3(0.);
for(int i=0;i<64;i++){float k=(float(i)+.5)/64.,r=.123*sqrt(-2.*log(1.-k*.985)),t=float(i)*2.3999632;vec3 v=normalize(d+(x*cos(t)+y*sin(t))*r);vec3 s=texture2D(pic,vec2(atan(-v.x,v.z)/6.2831853,max(asin(min(abs(v.y),1.))/1.5707963,.004))).rgb;c+=s*s;}gl_FragColor=vec4(sqrt(c/64.),1.);}`})));
 // ---- stars, in their real places, drawn the way far lamps ashore are: a soft spot three pixels wide that glides between pixels (Justine, 30 December 2026).
 // Before, each was one hard pixel that jumped along the grid, on its own in each eye, and all but the faintest were clipped to the same white.
 // The light goes by the catalog's magnitude, pressed together (PRESS, five magnitudes are 17 to 1 instead of 100 to 1): a screen cannot show the 1000 to 1 between Sirius and the faintest here
 const PRESS=.62,L=[...stars(),...Array(5).fill([0,-1,0,9,0])],NP=L.length-5,sg=new T.BufferGeometry(),P=[],C=[];for(const[x,y,z,m,c]of L){P.push(x,y,z);C.push(cl(.85+.25*c,.7,1),.92,cl(1.12-.35*c,.55,1),m)}sg.setAttribute('position',new T.Float32BufferAttribute(P,3));sg.setAttribute('col',new T.Float32BufferAttribute(C,4));sg.setAttribute('calm',new T.Float32BufferAttribute(L.map((q,i)=>i<NP?1:.25),1));
 // the five planets are the last five points, set for the hour. They hardly twinkle
 let plan=1e18;const wander=(ms,lat,lon)=>{if(Math.abs(ms-plan)<6e4)return;plan=ms;const M=SU.turn.value.elements,p=sg.attributes.position,k=sg.attributes.col;planets(ms,lat,lon).forEach(([x,y,z,m,c],i)=>{p.setXYZ(NP+i,M[0]*x+M[1]*y+M[2]*z,M[3]*x+M[4]*y+M[5]*z,M[6]*x+M[7]*y+M[8]*z);k.setXYZW(NP+i,cl(.85+.25*c,.7,1),.92-.12*Math.max(0,c-1.2),cl(1.12-.35*c,.45,1),m)});p.needsUpdate=k.needsUpdate=true};
 const SU={clouds:S.clouds,dark:{value:0},tw:{value:0},vr:{value:0}},sky=new T.Points(sg,new T.ShaderMaterial({uniforms:SU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 col;attribute float calm;uniform sampler2D clouds;uniform float dark,tw;uniform mat3 turn;varying vec4 k;void main(){vec3 d=turn*position;
// the air lifts what is low, and dims it by a quarter of a magnitude for each thickness of air more than overhead
d.y+=.000297*(1.-d.y*d.y)/(max(d.y,0.)+.03);d=normalize(d);float up=max(d.y,0.),air=1./(up+.025*exp(-11.*up)),e=asin(clamp(d.y,-1.,1.))/1.5707963,a=texture2D(clouds,vec2(atan(-d.x,d.z)/6.2831853,max(e,.0085))).r;
float b=min(5.,1.3*pow(10.,-.4*${PRESS.toFixed(2)}*(col.a+.25*(air-1.))))*(1.-a*a)*smoothstep(0.,.02,d.y);
// twilight, the moon and mist take the faint ones first
b-=.1*(1.-dark)/max(dark,.01);float h=fract(sin(dot(position.xy,vec2(127.1,311.7)))*43758.5)*6.283;k=vec4(col.rgb*(1.-calm*mix(.42,.10,smoothstep(.05,.8,d.y))*(.5+.5*sin(tw*(7.+h)+h*9.)*sin(tw*(4.3+h*.6)+h*5.))),b);
gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+mat3(modelMatrix)*d*8000.,1.);gl_Position.z=gl_Position.w;gl_PointSize=3.;if(b<=.002||gl_Position.w<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  // in the headset exactly the lamps of night.js (the anchor lights on the masts), with the star's own brightness and color: they flash and fade against the pixels, and a steadier spot looked like a disk (Justine).
  // On a screen, where the view can stand still, the spot's light adds up to nearly the same wherever it falls between the pixels, or a star would look brighter or fainter by luck
  fragmentShader:LAMP+'uniform float vr;varying vec4 k;void main(){vec2 q=(gl_PointCoord-.5)*3.;if(vr>.5){float r=length(q)/1.5;if(r>1.)discard;gl_FragColor=vec4(lamp(k.rgb,k.rgb,r)*pow(k.a,.4545)*1.35,1.);}else gl_FragColor=vec4(k.rgb*pow(min(1.,k.a*exp(-dot(q,q)*3.6)),.4545),1.);}'}));
 SU.turn={value:new T.Matrix3()};sky.renderOrder=5.5;sky.frustumCulled=false;out.add(sky);
 const api={dome,stars:sky,pic:rt.texture,soft:soft.texture,rt,S,sun:null,moon:null,draws:0,get how(){return how},get closed(){return!!on.gray},get loaded(){return on===W_},change(season,sky){how=[season,sky];W_=WEATHER[season][sky];load()}};
 const ways=(az,el,v)=>{const h=step(6,38,el),w=.5-.5*Math.sin(az*R);v.set(h,(1-h)*w,(1-h)*(1-w))};
 // ms: the time, as computers count it
 api.set=(ms,lat,lon,R_)=>{const s=api.sun=sunAt(ms,lat,lon),m=api.moon=moonAt(ms,lat,lon),q=grade(look(s.el),on,step(-8,3,s.el));S.halo.value=on.halo||0;S.dogs.value=dogs(s.el);
  const mi=(on.gray?.25:1)*Math.pow(m.lit,1.4)*step(-1,14,m.el)*step(-5,-11,s.el),night=step(-3,-10,s.el);api.moonlight=mi;api.night=night;
  for(const k of'ZHMGWKA')S[k].value.fromArray(q[k]);S.Z.value.add(V3(.0035,.008,.020).multiplyScalar(mi));S.H.value.add(V3(.008,.012,.021).multiplyScalar(mi));S.A.value.add(V3(.012,.017,.028).multiplyScalar(mi));
  toward(s.az,s.el,S.sS.value);toward(m.az,m.el,S.sM.value);ways(s.az,s.el,S.wS.value);ways(m.az,m.el,S.wM.value);S.town.value.set(.010,.0066,.0032).multiplyScalar(night);
  const up_=step(-2,1,m.el),dk=step(4,-6,s.el);S.mK.value.set(.050,.058,.072).multiplyScalar(mi);S.mG.value.set(.10,.115,.14).multiplyScalar(Math.max(.02,dk)*m.lit*up_);
  // which way the moon is lit: seen from here, the sun lies this far around from it
  {const a=S.sM.value,b=S.sS.value,e=Math.acos(cl(2*m.lit-1,-1,1)),t=b.clone().addScaledVector(a,-a.dot(b)).normalize();S.phaseTo.value.copy(a).multiplyScalar(-Math.cos(e)).addScaledVector(t,Math.sin(e)).normalize()}
  const byMoon=s.el<-4;sun.copy(byMoon?S.sM.value:S.sS.value);if(!byMoon&&sun.y<.01){sun.y=.01;sun.normalize()}
  U.amb.value.fromArray(q.amb).add(V3(.045,.055,.080).multiplyScalar(mi));U.key.value.fromArray(q.key).add(V3(.20,.24,.31).multiplyScalar(byMoon?mi:0));
  const a=U.amb.value;U.day.value=cl(a.x*.3+a.y*.6+a.z*.1,0,1);U.dusk.value=step(1.5,-3.5,s.el);
  // sun or moon on the water
  U.glint.value.fromArray(q.G).multiplyScalar(byMoon?0:step(-1,2,s.el)*(1+.0*s.el));if(byMoon)U.glint.value.set(.15,.17,.20).multiplyScalar(mi);
  SU.turn.value.set(...skyTurn(ms,lat,lon));wander(ms,lat,lon);SU.dark.value=step(-5,-13,s.el)*(1-.45*mi)*Math.exp(-U.mist.value.w*S.lid.value*3);sky.visible=SU.dark.value>.01;SU.vr.value=R_.xr.isPresenting?1:0;SU.tw.value=performance.now()/1e3%6283; // they twinkle, most near the horizon

  const sig=s.el*40+s.az*10+(night>0?m.el*10:0)+Math.round(U.mist.value.w*S.lid.value*12)*2;if(Math.abs(sig-old)>1||old===1e9){old=sig;api.draws++;const was=R_.getRenderTarget(),xr=R_.xr.enabled;R_.xr.enabled=false;R_.setRenderTarget(rt);R_.render(qs,qc);R_.setRenderTarget(soft);R_.render(bs,qc);R_.setRenderTarget(was);R_.xr.enabled=xr}};
 return api}
