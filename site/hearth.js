// The fire in the saloon's wood stove and the television on the bulkhead beside it (Justine, 30 December 2026). Both go on and off when you point at them and pull, like the doors. Point at the television and a strip on its screen has the volume, down to nothing.
// Neither is part of the boat's design file: the stove is, its fire is drawn behind the arched pane that its door already has. The television is only here.
// The film is a file of its own and runs from the moment you come aboard, wherever you are (Justine, 31 December 2026). Its pictures go to the graphics chip only while someone is near enough to see them, through a window too. Before the first click or pull it runs without sound, as browsers want it. Where it comes from: docs/TELEVISION.md.
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
// measured in the boat file. The pane: x0,y0 to x1,y1, the arch springs at y1-arch, on the face of the door. The television: middle, size, the bulkhead behind it
export const PANE={x0:-.13,x1:.13,y0:.73,y1:.99,arch:.06,z:2.0865},TV={x:1.30,y:1.86,w:.72,h:.42,z:2.376,deep:.085};
export const LOUD={fire:.16,tv:.5},FILM='tv/teenagers.mp4';
// how bright the picture is, twice a second, so that the light it throws on the cabin goes with it
const LEVEL='3>>??>>>>><=GEEFFFFFGHHIHHHHFEEEEFFFFFGHGFFEEEFDDCCCMNONNNOOPPMGGNNNNNNNNNNOPONNOOOOONNKKKKJKKKKKKKKLMMLKKKKKJJJJJJIHGGIJKJIIIJJIHIHHGFFFFFABAAAAAK==?FDOPOOOOPPPPOOOOOOPPQQQHGCHmZCkjHHIJJAADB@?@>=>>>===>><;;;>GGGHGGFEDCDEFFFFHHGIIGGGGFEC?<9C@?>=<;::9:89899::::<<:::::;;:::;:99999:;>CA<>>?>>>>>??????@9999::::;::@>>>BAAA>>==<<<=>?A@>==<;;98899999<<:<<<<<;9;;;<==>>@BA@@>@@@@AAAAAA>>?<<@@@???B<@>=<<>=<====???>===BBB;<;;<==>C:;0==<<==<<;:9::;;>?>@@@@@AABBBAAAA=>>=<==>>>>>?>@????>=>??HHHEC@AA@@@@@@ACCB@???CCBAA<<>>>>>>>>=<=<?>>><=?@>>>>@C===>>>>>>BCCC??????@@@@?????>>>?@@@>>?????>>>>==@@@AAAAA?;:@@@??AA<<???>>>>>>??@@@A@@>>>AAA@@ABB???4';
export function makeHearth({scene,U,mat,doors,shadow}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q=V();
 // a thing to point at that stays where it is. t runs to 1 when it is on
 const entry=(name,g,geo,on,say)=>{const bvh=new MeshBVH(geo),box0=new T.Box3();bvh.getBoundingBox(box0);const d={name,g,bvh,box0,box:box0.clone(),t:on,to:on,inv:new T.Matrix4(),v:.7,set(){},say};g.matrixAutoUpdate=false;scene.add(g);doors.push(d);return d};
 const box=(w,h,l,x,y,z)=>new T.BoxGeometry(w,h,l).translate(x,y,z);
 // ---- fire: logs, embers and three sheets of flame, one behind the other, so that in the headset it has depth
 const P=PANE,W=P.x1-P.x0,H=P.y1-P.y0,s=new T.Shape();s.moveTo(P.x0,P.y0);s.lineTo(P.x1,P.y0);s.lineTo(P.x1,P.y1-P.arch);for(let i=1;i<24;i++){const a=i/24*Math.PI;s.lineTo(Math.cos(a)*W/2,P.y1-P.arch+Math.sin(a)*P.arch)}s.lineTo(P.x0,P.y1-P.arch);
 const fu={ex:U.ex,day:U.day,lamp:U.lamp,t:{value:0},lit:{value:1}},fire=new T.Mesh(new T.ShapeGeometry(s),new T.ShaderMaterial({uniforms:fu,side:T.DoubleSide,vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`uniform float ex,day,lamp,t,lit;varying vec3 p;
float h1(vec2 v){v=fract(v*vec2(.1031,.1130));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x*7.31);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
float fb(vec2 v){return ns(v)*.55+ns(v*2.1+7.3)*.3+ns(v*4.3+3.1)*.15;}
vec3 tone(vec3 c){c*=ex;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return sqrt(clamp(c,0.,1.));}
void main(){vec3 v=normalize(p-cameraPosition);float vz=max(.12,abs(v.z));vec2 s=v.xy/vz;vec2 b=p.xy-vec2(0.,${P.y0.toFixed(3)});
 // the back and the sides of the box, which glow a little
 vec2 k=b+s*.20;float side=step(.15,abs(k.x)),d=side>.5?clamp((.15-abs(b.x))/max(.01,abs(s.x)),0.,.2):.2;vec2 r=b+s*d;float brick=.6+.4*fb(vec2(side>.5?d*40.:r.x*30.,r.y*30.));
 float fl=.8+.35*ns(vec2(t*5.,1.))-.2*ns(vec2(t*11.,4.));vec3 c=vec3(.035,.033,.032)*(.2+.5*day+.4*lamp)*brick+lit*fl*vec3(.55,.13,.025)*brick*exp(-max(0.,r.y)*9.);
 // bed of embers
 float y0=.028;if(b.y<y0){/* the ash lip at the front */c=vec3(.07,.062,.056)*(.25+.5*day+.45*lamp)*(.5+.6*fb(b*90.))+lit*fl*vec3(.34,.07,.01)*smoothstep(-.012,y0,b.y)*(.35+.65*fb(b*60.));}
 else if(s.y*.20+b.y<y0){float e=clamp((y0-b.y)/s.y,0.,.2);vec2 g=vec2((b.x+s.x*e)*55.,e*55.);float m=fb(g),w=smoothstep(.30,.85,m+.10*sin(t*1.3+m*9.));w*=w;c=mix(vec3(.05,.045,.04)*(.3+.5*day+.4*lamp),vec3(2.2,.42,.05)*(.25+w*1.4),lit*(.25+.75*w));}
 // flames behind the logs, logs, flames in front
 for(int i=0;i<4;i++){float z=i==0?.135:i==1?.10:i==2?.075:.045;vec2 u=b+s*z;
  if(i==2){for(int j=0;j<2;j++){float a=j==0?.16:-.22,cy=j==0?.047:.079,R=j==0?.021:.018,l=j==0?.105:.08;float q=u.y-cy-u.x*a,m=abs(q)/R;if(m<1.&&abs(u.x+(j==0?0.:.012))<l){float n=sqrt(1.-m*m),bk=fb(vec2(u.x*45.,q*170.+float(j)*9.));vec3 g=vec3(.17,.10,.055)*(.35+.65*bk)*(.25+.5*day+.5*lamp)*(.35+.65*n);
     float cr=smoothstep(.52,.70,fb(vec2(u.x*60.+3.,q*120.))+.10*sin(t*.9+u.x*50.))*(.35+.65*smoothstep(.4,-1.,q/R));c=g*.6+lit*(vec3(2.4,.50,.06)*cr*fl+vec3(.50,.14,.02)*(1.-n)*step(q,0.));}}continue;}
  float f=float(i),Y=(u.y-(i==3?.045:.055))/(i==3?.13:.185);if(Y<-.12||Y>1.3)continue;float g=lit*(.88+.24*ns(vec2(t*1.7+f*9.,f)));
  float X=u.x+(fb(vec2(u.x*9.+f*5.,u.y*13.-t*1.9))-.5)*.075*max(0.,Y+.15);float to=fb(vec2(X*30.+f*17.,u.y*13.-t*2.6)),tg=.45+.75*ns(vec2(X*26.+f*31.+t*.35,t*.8+f*3.));
  float e=g*tg*(1.-pow(abs(X)/.112,2.4))-Y+(to-.5)*.75-.10;float a=smoothstep(0.,.32,e)*smoothstep(-.12,.02,Y);if(a<=0.)continue;
  vec3 h=mix(vec3(1.5,.22,.02),vec3(3.0,1.05,.16),smoothstep(.12,.55,e));h=mix(h,vec3(3.4,2.2,.75),smoothstep(.5,.95,e));c=c*(1.-a*.55)+h*a*(i==3?.55:.8);}
 // the glass, sooty toward its edge
 float ed=smoothstep(.0,.035,min(min(.13-abs(p.x),p.y-${P.y0.toFixed(3)}),${P.y1.toFixed(3)}-p.y));c*=.45+.55*ed;c+=vec3(.05,.052,.055)*(.15+.6*day)*pow(1.-abs(v.z),3.);gl_FragColor=vec4(tone(c),1.);}`}));
 fire.position.z=P.z;fire.rotation.y=0;const grate=new T.Group();grate.add(fire);
 const stove=entry('Fire',grate,box(.34,.35,.03,0,.86,2.10),1,()=>stove.to?'Put out the fire':'Light the fire');
 // ---- television
 const paint=(g,c,l)=>{const n=g.attributes.position.count,a=(v)=>{const f=new Float32Array(n*4);for(let i=0;i<n;i++)f.set(v,i*4);return new T.BufferAttribute(f,4)};g.setAttribute('col',a(c));g.setAttribute('lit',a(l));g.setAttribute('more',a([0,0,0,0]));return g};
 const set_=new T.Group(),z0=TV.z-TV.deep,body=new T.Mesh(paint(box(TV.w,TV.h,TV.deep,TV.x,TV.y,TV.z-TV.deep/2),[.16,.16,.17,.35],[.25,.42,.6,1]),mat);
 const film=document.createElement('video');film.loop=true;film.playsInline=true;film.preload='none';film.crossOrigin='anonymous';film.muted=true;film.width=384;film.height=288;
 const tex=new T.Texture(film);tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter;tex.colorSpace=T.NoColorSpace;
 const vu={pic:{value:tex},on:{value:0},day:U.day,lamp:U.lamp,standby:{value:0}},glass=new T.Mesh(new T.PlaneGeometry(TV.w-.024,TV.h-.03).rotateY(Math.PI).translate(TV.x,TV.y+.004,z0-.001),new T.ShaderMaterial({uniforms:vu,vertexShader:'varying vec2 q;varying vec3 p;void main(){q=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`uniform sampler2D pic;uniform float on,day,lamp,standby;varying vec2 q;varying vec3 p;
void main(){float asp=${((TV.w-.024)/(TV.h-.03)).toFixed(4)};vec2 u=vec2((q.x-.5)*asp*.75+.5,q.y);vec3 c=vec3(0.);if(abs(u.x-.5)<.5){c=texture2D(pic,u).rgb;/* the copy is gray where the film is black */c=pow(clamp((c-.12)*1.28,0.,1.),vec3(.88))*vec3(.96,1.,1.05);}
 c=c*on+.006;float f=pow(1.-abs(normalize(p-cameraPosition).z),3.);c+=vec3(.10,.11,.12)*(day*.6+lamp*.2)*(.16+f);vec2 e=(q-vec2(.985,.03))*vec2(asp,1.);c=mix(c,vec3(.75,.08,.05),standby*smoothstep(.008,.004,length(e)));gl_FragColor=vec4(c,1.);}`}));
 set_.add(body,glass);const tv=entry('Television',set_,box(TV.w,TV.h,TV.deep,TV.x,TV.y,TV.z-TV.deep/2),1,()=>part==='less'?`Television: quieter (${vol} of 10)`:part==='more'?`Television: louder (${vol} of 10)`:part==='bar'?`Television: volume ${vol} of 10`:tv.to?'Turn off the television':'Turn on the television');tv.v=4;
 // the strip along the foot of the screen: power, quieter, the volume, louder. It comes when someone points at the screen, and goes after a while when the pointer is still or gone. A pull or a tap while it is hidden only brings it out: a finger on a phone cannot point first
 let vol=5,part='power',want=1,until=0,seen=0,px_=9,py_=9,sig='';const SW=TV.w-.03,SH=.125,SY=TV.y-TV.h/2+.018+SH/2,CUT=[.15,.31,.84],sc=document.createElement('canvas');sc.width=768;sc.height=144;
 const sx=sc.getContext('2d'),st=new T.CanvasTexture(sc);st.generateMipmaps=false;st.minFilter=T.LinearFilter;st.colorSpace=T.SRGBColorSpace;
 const strip=new T.Mesh(new T.PlaneGeometry(SW,SH).rotateY(Math.PI).translate(TV.x,SY,z0-.005),new T.MeshBasicMaterial({map:st,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));strip.visible=false;strip.renderOrder=3;set_.add(strip);
 const now=()=>performance.now()/1000,show=()=>{const t=now();if(t>until)seen=t;until=t+3},save=()=>{try{localStorage.setItem('tv volume',vol)}catch{}};try{const v=localStorage.getItem('tv volume');if(v!==null&&v>=0&&v<=10)vol=Math.round(v)}catch{}
 // where on the screen someone points: o the eye or hand, v the way, r how far to the screen
 tv.at=(o,v,r)=>{const x=(TV.x+SW/2-o.x-v.x*r)/SW,y=(o.y+v.y*r-SY)/SH;if(Math.hypot(x-px_,(y-py_)*.18)>.006){px_=x;py_=y;show()}part=y>.6?'power':x<CUT[0]?'power':x<CUT[1]?'less':x<CUT[2]?'bar':'more';want=Math.max(0,Math.min(10,Math.round((x-CUT[1]-.02)/(CUT[2]-CUT[1]-.04)*10)))};
 tv.can=()=>{const t=now(),hid=t>until||t-seen<.25;show();if(hid)return false;if(part==='power')return true;vol=part==='less'?Math.max(0,vol-1):part==='more'?Math.min(10,vol+1):want;save();return false};
 const draw=()=>{const on=tv.to,k=[part,vol,on].join();if(k===sig)return;sig=k;const W=768,H=144,hi='#ffd27a',lo='#e9ecee';sx.clearRect(0,0,W,H);sx.fillStyle='rgba(10,13,17,.86)';sx.beginPath();sx.roundRect(2,2,W-4,H-4,22);sx.fill();sx.lineWidth=9;sx.lineCap='round';
  const c=n=>{sx.strokeStyle=sx.fillStyle=part===n?hi:lo},line=(...p)=>{sx.beginPath();sx.moveTo(p[0],p[1]);sx.lineTo(p[2],p[3]);sx.stroke()};c('power');sx.beginPath();sx.arc(60,76,28,-1.0,4.14);sx.stroke();line(60,38,60,72);c('less');line(152,72,202,72);c('more');line(682,72,732,72);line(707,47,707,97);
  const a=CUT[1]*W+14,b=CUT[2]*W-14,s=(b-a)/10;for(let i=0;i<10;i++){const h=26+i*6;sx.fillStyle=i<vol?part==='bar'?hi:lo:'rgba(233,236,238,.22)';sx.fillRect(a+i*s+4,H/2+40-h,s-9,h)}if(!vol){sx.fillStyle=lo;sx.font='600 34px system-ui,sans-serif';sx.textAlign='left';sx.textBaseline='middle';sx.fillText('Sound off',a+6,44)}st.needsUpdate=true};shadow?.add(body.geometry,body);
 // ---- what they do from frame to frame
 let heard=0,A=null,fg,fp,fm,tg,tp,tm,ready=false,asked=false,shown=-1,alive=0,wait=0,noise=null,pop=0,wired=false;
 // no picture from the page for a second, as with the headset taken off: the sound stops too
 setInterval(()=>{if(!film.paused&&performance.now()-alive>1000)film.pause()},500);
 film.addEventListener('error',()=>{if(asked){api.broken=true;console.warn('no film')}});
 const wire=au=>{A=au.A;const G=v=>{const n=A.createGain();n.gain.value=v;return n},B=(t,f,Q=.7)=>{const n=A.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=Q;return n},pan=()=>A.createStereoPanner?A.createStereoPanner():G(1),join=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1])};
  noise=A.createBuffer(1,A.sampleRate*4,A.sampleRate);const d=noise.getChannelData(0);let lo=0;for(let i=0;i<d.length;i++){lo+=(Math.random()*2-1-lo)*.5;d[i]=lo}for(let i=0,n=4000;i<n;i++){const k=i/n,e=d.length-n+i;d[e]=d[e]*(1-k)+d[i]*k}
  fg=G(0);fp=pan();fm=B('lowpass',9000,.5);tm=B('lowpass',9000,.5);join(fg,fm,fp,au.master);const r=A.createBufferSource();r.buffer=noise;r.loop=true;r.loopStart=4000/A.sampleRate;r.loopEnd=noise.duration;const rg=G(.30);join(r,B('lowpass',260,.4),B('highpass',50),rg,fg);r.start();
  // the small loudspeaker of a television
  tg=G(0);tp=pan();try{join(A.createMediaElementSource(film),B('highpass',170),B('lowpass',6500),tg,tm,tp,au.master);wired=true;film.muted=false}catch(e){console.warn('television without sound',e)}};
 // a crack in the wood: a very short snap, now and then a few on top of each other
 const crack=()=>{const t=A.currentTime+.005,n=Math.random()<.18?3+Math.random()*4|0:1;for(let i=0;i<n;i++){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),a=t+i*(.02+Math.random()*.05),v=.25+Math.random()**3*1.6,d=.006+Math.random()*.03;s.buffer=noise;f.type='bandpass';f.frequency.value=700+Math.random()**2*3800;f.Q.value=.9;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v*2,a+.001);g.gain.exponentialRampToValueAtTime(1e-3,a+d);s.connect(f).connect(g).connect(fg);s.start(a,Math.random()*3,d+.02)}api.cracks++};
 const start=()=>{if(wait>0||!film.paused)return;wait=1.5;if(!asked){asked=true;film.preload='auto';film.src=FILM}film.play()?.catch(e=>{if(e.name==='NotAllowedError'&&!film.muted){film.muted=true;api.mute=true}})};
 const api={fire:stove,tv,film,strip,get volume(){return vol},get sound(){return tg?tg.gain.value:0},get heard(){return heard},get bus(){return A?{fire:fp,television:tp}:{}},get wired(){return wired},PANE,TV,cracks:0,broken:false,glass,
  // below: someone is inside the boat. open: how much of the cabin's sound comes out through the hatch to where they are, 0 with it closed. hatch: where that is. pan: how far to the right of the way they look a place is
  step(dt,{below,open=0,hatch,head,pan,au}){alive=performance.now();wait-=dt;fu.t.value=(fu.t.value+dt)%1000;fu.lit.value=stove.t;if(!A&&au?.A)wire(au);
   const t=fu.t.value,F=.80+.13*Math.sin(t*7.3+Math.sin(t*3.1)*2)+.09*Math.sin(t*13.7+1.3)+.07*Math.sin(t*2.3),here=below,out=!below&&open>.0005;
   if(api.mute&&wired&&navigator.userActivation?.isActive){film.muted=api.mute=false}if(tv.to&&!api.broken)start();else if(!film.paused)film.pause();
   const got=film.readyState>=2,c=Math.floor(film.currentTime*24);if(got&&(here||out||q.set(TV.x,TV.y,z0).distanceTo(head)<30)&&c!==shown){shown=c;tex.needsUpdate=true;ready=true}
   const on=tv.t*(ready?1:0);vu.on.value=on;vu.standby.value=tv.to&&!api.broken?0:1;const L=(LEVEL.charCodeAt(Math.floor(film.currentTime*2)%LEVEL.length)-48)/62||0;
   U.glo.value[0].set(0,(P.y0+P.y1)/2+.01,P.z-.02,.62*F*stove.t);U.glo.value[1].set(TV.x,TV.y,z0-.01,.9*L*on);
   {const o=strip.material.opacity,w=now()<until?1:0;strip.material.opacity=o+Math.max(-dt*3,Math.min(dt*9,w-o));strip.visible=strip.material.opacity>.01;if(strip.visible)draw()}
   const loud=(vol/5)**1.5;heard=0;
   if(A&&au.on){const T0=A.currentTime,to=(p,v)=>p.setTargetAtTime(v,T0,.12),far=(x,y,z)=>1/(1+(q.set(x,y,z).distanceTo(head)/1.4)**2);if(here||out){const f=here?far(0,.86,P.z):open,v=here?far(TV.x,TV.y,z0):open,m=here?9000:1300;heard=LOUD.tv*2*tv.t*v*loud;to(fg.gain,LOUD.fire*4*stove.t*f);to(tg.gain,heard);to(fm.frequency,m);to(tm.frequency,m);if(fp.pan)to(fp.pan,here?pan(0,.86,P.z):pan(...hatch));if(tp.pan)to(tp.pan,here?pan(TV.x,TV.y,z0):pan(...hatch));if(stove.t>.4&&(pop-=dt)<0){pop=.05+Math.random()**2*1.3;crack()}}else{to(fg.gain,0);to(tg.gain,0)}}}};
 return api}
