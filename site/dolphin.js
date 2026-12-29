// A friend: a small cartoon bottlenose dolphin with a notch in its fin, so that it is always the same one. Justine's idea (28 December 2026). It has no name yet.
// It turns up now and then in open water, from spring to fall and by day, rides the bow wave, leaps, comes alongside, puts its head up and says something. Nobody looks, and it swims off.
// It also comes when it has a hint to give: a jib that flaps, a dock ahead with no fenders out, shallows ahead. Nothing about it can be hit, and it keeps out of the view ahead.
// The address of the page with #dolphin at the end brings it within seconds.
import * as T from 'three';
import {PLACE,PULL} from './shore.js';
import {makeBubble,SHAPE} from './bubble.js';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ease=x=>x*x*(3-2*x),turnTo=a=>Math.atan2(Math.sin(a),Math.cos(a)),D2=Math.PI/180;
// what it says, a bubble at a time. All of it approved by Justine (29 December 2026). ASK only while Virtual Justine has not shown herself since the page was opened
export const HINTS={jib:[`Psst. Your jib's flapping.`,`Pull it in till it stops. I do the same with my lunch.`],dock:[`Dock coming up!`,`Fenders first, then bravery.`],shoal:[`Shallow ahead!`,`I fit. You don't.`]},
 JOKES=[[`Why don't dolphins ever get lost?`,`We always go with the flow.`],[`I'd tell you the one about the anchor, but it never lands.`,`It just drags.`],[`What do you call a dolphin with no plans?`,`Free, Willy-nilly.`]],ASK=[`Have you met Justine yet?`];
// seconds of open water before the first visit and between visits, and between two hints of one kind and of any kind
export const EVERY={first:[240,420],next:[480,840],same:420,any:90};
const DEEP=-1.0; // how far down its middle is when nothing of it shows
// ---- its shape, 2.5 m long, nose forward along z. part: 0 body, 1 lower jaw, 2 flippers, 3 eyes
function shape(){const P=[],N=[],C=[],K=[],I=[];
 // a grid of points closed around, smooth
 const skin=(G,col,part)=>{const n=G[0].length,o=P.length/3,q=(i,j)=>G[cl(i,0,G.length-1)][(j+n)%n];for(let i=0;i<G.length;i++)for(let j=0;j<n;j++){const p=q(i,j),a=q(i+1,j),b=q(i-1,j),c=q(i,j+1),d=q(i,j-1),u=V3(a[0]-b[0],a[1]-b[1],a[2]-b[2]),v=V3(c[0]-d[0],c[1]-d[1],c[2]-d[2]),m=v.cross(u);if(m.lengthSq()<1e-14)m.set(0,0,i?1:-1);m.normalize();P.push(...p);N.push(m.x,m.y,m.z);C.push(...col(p,m,i,j));K.push(part)}
  for(let i=0;i<G.length-1;i++)for(let j=0;j<n;j++){const a=o+i*n+j,b=o+i*n+(j+1)%n;I.push(a,b,b+n,a,b+n,a+n)}};
 const spline=(L,m)=>{const R=[];for(let i=0;i<L.length-1;i++)for(let k=0;k<m;k++){const t=k/m,a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)];R.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}R.push(L[L.length-1]);return R};
 const ring=(z,y,w,h,n)=>[...Array(n)].map((_,j)=>{const a=j/n*2*Math.PI;return[Math.cos(a)*Math.max(w,.001),y+Math.sin(a)*Math.max(h,.001),z]});
 const BACK=[.17,.29,.42],SIDE=[.36,.51,.63],PALE=[.90,.88,.84],mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),st=(a,b,x)=>ease(cl((x-a)/(b-a),0,1));
 const BODY=spline([[-1.06,0,.02,.03],[-.98,0,.04,.055],[-.78,.01,.06,.10],[-.50,.01,.125,.175],[-.15,0,.215,.25],[.15,0,.27,.29],[.42,.01,.285,.295],[.62,.03,.265,.275],[.78,.045,.215,.225],[.88,.045,.155,.165],[.94,.012,.108,.092],[1.02,.0,.088,.048],[1.14,.002,.078,.037],[1.23,.006,.052,.027],[1.27,.008,.004,.004]],4);
 skin(BODY.map(q=>ring(...q,28)),(p,m)=>{const f=p[2]>.9?-.10:.0;return mix(mix(PALE,SIDE,st(-.52+f,-.30+f,m.y)),BACK,st(.05,.62,m.y))},0);
 skin(spline([[.80,-.055,.05,.02],[.90,-.066,.090,.034],[1.02,-.062,.080,.032],[1.13,-.055,.068,.027],[1.20,-.050,.045,.02],[1.235,-.047,.004,.004]],3).map(q=>ring(...q,16)),(p,m)=>m.y>.75&&p[2]>.95?[.62,.26,.28]:PALE,1);
 const at=z=>{let i=0;while(i<BODY.length-2&&BODY[i+1][0]<z)i++;const a=BODY[i],b=BODY[i+1],f=cl((z-a[0])/(b[0]-a[0]),0,1);return a.map((v,k)=>v+(b[k]-v)*f)};
 // the big smile: a dark line from the root of the beak up over each cheek
 for(const g of[-1,1]){const L=spline([[1.10,-.030],[1.0,-.036],[.90,-.052],[.80,-.062],[.70,-.045],[.645,.0],[.635,.03]],5).map(([z,y])=>{const[,y0,w,h]=at(z),e=cl((y-y0)/h,-1,1);return[g*w*Math.sqrt(1-e*e),y,z]});skin(L.map((p,i)=>{const r=.0095*Math.sin(Math.PI*cl((i+2)/(L.length+2),0,1))+.002;return[...Array(6)].map((_,j)=>{const a=j/6*2*Math.PI;return[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]+(i===0||i===L.length-1?0:Math.cos(a)*r*.5)]})}),()=>[.05,.09,.14],0)}
 // a fin: rows from root to tip of [front, rear, thickness], each front and rear a point, thick along t
 const fin=(rows,t,col,part)=>skin(rows.map(([a,b,w])=>[...Array(14)].map((_,j)=>{const u=j/14*2*Math.PI,f=.5-.5*Math.cos(u),h=Math.sin(u)*w*(1-.45*f);return a.map((v,i)=>v+(b[i]-v)*f+t[i]*h)})),col,part);
 // the back fin, with a small bite out of its rear edge
 {const R=[];for(let i=0;i<=26;i++){const v=i/26,y=.20+.40*v,bite=Math.max(0,1-Math.abs(v-.60)/.10);const z=.14-.42*Math.pow(v,1.3);R.push([[0,y,z],[0,y-.02*v,z-.43*Math.pow(1.004-v,.72)+.075*bite],.030*Math.sqrt(1.02-v)])}fin(R,[1,0,0],()=>BACK,0)}
 for(const g of[-1,1]){const F=[],K_=[];for(let i=0;i<=12;i++){const v=i/12,c=.105*Math.sqrt(1.01-v*v)+.01,z=.42-.24*v-.10*v*v;F.push([[g*(.20+.40*v),-.13-.17*v,z+c],[g*(.20+.40*v),-.14-.17*v,z-c],.030*Math.sqrt(1.02-v)]);
   const w=.12*Math.sqrt(1.01-v*v)+.004,q=-1.0-.02*v-.17*v*v;K_.push([[g*(.0+.43*v),0,q+w*.9],[g*(.0+.43*v),0,q-w*.8+.06*(1-v)*(1-v)],.026*Math.sqrt(1.02-v)])}
  fin(F,[g*.4,.9,0],(p,m)=>m.y>-.2?mix(SIDE,BACK,.6):SIDE,2);fin(K_,[0,1,0],(p,m)=>m.y>-.2?BACK:SIDE,0)}
 const ball=(x,y,z,r,k,s=[1,1,1])=>skin([...Array(9)].map((_,i)=>{const b=i/8*Math.PI;return[...Array(12)].map((_,j)=>{const a=j/12*2*Math.PI,R=Math.max(1e-4,Math.sin(b));return[x+Math.cos(a)*R*r*s[0],y+Math.sin(a)*R*r*s[1],z-Math.cos(b)*r*s[2]]})}),()=>k,3);
 for(const g of[-1,1]){ball(g*.196,.095,.735,.074,[.97,.97,.95],[.8,1.12,.9]);ball(g*.226,.092,.766,.047,[.02,.03,.05],[.8,1.15,.9]);ball(g*.252,.118,.793,.014,[1,1,1])}
 const g=new T.BufferGeometry();for(const[k,a,n]of[['position',P,3],['nm',N,3],['tc',C,3],['part',K,1]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),n));g.setIndex(I);return g}
export function makeDolphin({PIC,U,bay,shore,out,sun,quick=false}){
 const SU={...shore.SU,glow:U.glow,sun:{value:sun},eye:{value:shore.eye},pose:{value:new T.Matrix4()},how:{value:new T.Vector4()},jaw:{value:0},lid:{value:0},fins:{value:0}},grp=new T.Group();out.add(grp);
 const M=new T.ShaderMaterial({uniforms:SU,side:T.DoubleSide,vertexShader:`attribute vec3 nm,tc;attribute float part;uniform vec3 eye;uniform mat4 pose;uniform vec4 how;uniform float jaw,lid,fins;varying vec3 v,N,cl;varying float far,wet;${PLACE}
void turn(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);mat2 m=mat2(c,-s,s,c);p.yz=m*(p.yz-o)+o;n.yz=m*n.yz;}
void main(){vec3 p=position,n=nm;wet=part>2.5?2.:1.;
// how: phase of the tail's beat, its size, the head bent down toward the belly, the back arched
if(part>.5&&part<1.5)turn(p,n,vec2(-.05,.80),-jaw);
if(part>1.5&&part<2.5){float g=sign(p.x),a=fins*g,c=cos(a),s=sin(a);vec2 o=vec2(g*.2,-.13);p.xy=mat2(c,s,-s,c)*(p.xy-o)+o;n.xy=mat2(c,s,-s,c)*n.xy;}
if(part>2.5)p.y=.095+(p.y-.095)*(1.-.93*lid);
turn(p,n,vec2(0.,.30),-how.z*smoothstep(.12,.62,position.z));
float k=max(0.,.45-position.z);k=k*k*.45;float a=how.x+position.z*2.4;p.y+=how.y*k*sin(a)-how.w*position.z*position.z;n=normalize(n-vec3(0.,0.,1.)*n.y*(how.y*k*2.4*cos(a)-2.*how.w*position.z));
N=mat3(pose)*n;cl=tc;p=(pose*vec4(p,1.)).xyz;v=p-eye;gl_Position=place(vec4(p,1.));${PULL}}`,
  fragmentShader:PIC+`uniform vec3 sun;varying vec3 v,N,cl;varying float far,wet;${shore.haze}void main(){vec3 n=normalize(N),e=normalize(-v);float up=.5+.5*n.y;vec3 c=cl*(amb*(.42+.26*up)+key*.62*pow(max(0.,dot(n,sun)*.75+.25),1.3));float r=pow(1.-max(0.,dot(n,e)),3.);c+=amb*r*.16+key*pow(max(0.,dot(n,normalize(sun+e))),wet>1.5?160.:55.)*.42*wet;gl_FragColor=vec4(hazy(c,v),1.);}`});
 const body=new T.Mesh(shape(),M);body.frustumCulled=false;body.renderOrder=2;grp.add(body);
 // ---- drops thrown up where it leaves the water and where it comes down
 const DN=120,DU={...shore.SU,glow:U.glow,eye:{value:shore.eye},org:{value:[new T.Vector4(),new T.Vector4()]},age:{value:[9,9]}},dg=new T.InstancedBufferGeometry();dg.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));dg.setIndex([0,1,2,0,2,3]);dg.setAttribute('rnd',new T.InstancedBufferAttribute(new Float32Array([...Array(DN*2*4)].map((_,i)=>i%4===3?(i>>2)%2:Math.random())),4));dg.instanceCount=DN*2;
 const drops=new T.Mesh(dg,new T.ShaderMaterial({uniforms:DU,transparent:true,depthWrite:false,vertexShader:`attribute vec4 rnd;uniform vec3 eye;uniform vec4 org[2];uniform float age[2];varying vec2 q;varying vec3 v;varying float far,f;${PLACE}void main(){int i=int(rnd.w+.5);vec4 o=i==0?org[0]:org[1];float t=i==0?age[0]:age[1],a=rnd.x*6.2832,s=.35+1.1*rnd.y,h=1.4+2.5*rnd.z;vec3 p=o.xyz+vec3(cos(a)*(.18+s*t),h*o.w*t-4.9*t*t,sin(a)*(.18+s*t));q=position.xy;v=p-eye;f=1.-smoothstep(.55,1.,t);
if(t>1.||p.y<o.y-.05)gl_Position=vec4(0.,0.,2.,1.);else{gl_Position=place(vec4(p,1.));gl_Position.xy+=position.xy*(.011+.032*rnd.y*rnd.z)*o.w*vec2(projectionMatrix[0][0],projectionMatrix[1][1]);${PULL}}}`,
  fragmentShader:PIC+`uniform float glow;varying vec2 q;varying vec3 v;varying float far,f;${shore.haze}void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(hazy(vec3(.86,.90,.92)*(amb*.55+key*.42),v)+vec3(.08,.60,.58)*glow,f*(1.-r*r)*.9);}`}));drops.frustumCulled=false;drops.renderOrder=3;drops.visible=false;grp.add(drops);
 const wetAt=[[0,0],[0,0]];let slot=0;
 const bubble=makeBubble(),bub=bubble.mesh;grp.add(bub);body.visible=false;
 // ---- what it is about. x and z in the world, y from the water's surface, up: 0 swims, 1 stands in the water with its head out. bx, bz: where to, from her middle, to port and forward
 const rnd=([a,b])=>a+(b-a)*Math.random(),q={state:'away',t:0,x:0,z:0,y:-3,vx:0,vz:0,yaw:0,pitch:0,up:0,side:1,bx:0,bz:0,ev:null,rest:0,wait:quick?6:rnd(EVERY.first),kind:'',lines:null,page:-1,say:0,seen:0,lost:0,calls:0,talks:0,met:false,ph:0,jaw:0,blink:3,cool:{jib:0,dock:0,shoal:0},any:0,had:{jib:0,dock:0,shoal:0},open:false,tick:0,deck:JOKES.map((_,i)=>i).sort(()=>Math.random()-.5),said:[]};
 const depth=(s,x,z)=>s.tide-bay.floor(x,z),e=new T.Euler(),Q=new T.Quaternion(),p=V3(),one=V3(1,1,1),X=V3(),Y=V3(),Z=V3(),m=new T.Matrix4();
 let c=1,n=0;const toX=(s,x,z)=>s.x+c*x-n*z,toZ=(s,x,z)=>s.z+n*x+c*z;
 // open water: deep all around out to 150 m, and nothing standing or moored near
 const open=s=>{let bad=0;for(let i=0;i<12;i++)for(const r of[50,150])if(depth(s,s.x+r*Math.sin(i*.5236),s.z+r*Math.cos(i*.5236))<2.6)bad++;return bad<2&&depth(s,s.x,s.z)>2.6&&!bay.solids(s.x,s.z,80).some(o=>Math.hypot((o.x??s.x)-s.x,(o.z??s.z)-s.z)<110+(o.l||0))};
 const dockAhead=s=>{const vx=-n*s.ug+c*s.vg,vz=c*s.ug+n*s.vg,v=Math.hypot(vx,vz);if(v<.6)return false;for(let d=30;d<=150;d+=12)if(bay.solids(s.x+vx/v*d,s.z+vz/v*d,8).some(o=>{if(!o.tie)return false;const dx=s.x+vx/v*d-o.x,dz=s.z+vz/v*d-o.z,l=dx*o.ux+dz*o.uz,k=-dx*o.uz+dz*o.ux;return Math.abs(l)<o.l+6&&Math.abs(k)<o.w+9}))return true;return false};
 const flaps=s=>s.mode==='sail'&&s.aws>3.5&&Math.abs(s.awa)>32&&['jib','outer_jib'].some(k=>{const j=s.sails[k];return j&&j.want&&j.set>.7&&j.fill<.35});
 // a place to put its head up: clear of her, in sight, near where they look already, not straight ahead of her, and never in a dock or another boat
 function spot(s,v){let best=null,bs=-1e9;const f=v.ahead;for(const g of[-1,1])for(const a of[6,7.2,8.8,11,14])for(let b=-9;b<=15;b+=3){const x=toX(s,g*a,b),z=toZ(s,g*a,b);if(depth(s,x,z)<1.3)continue;const X_=x-s.x,Z_=z-s.z,y=s.height(X_,Z_)+.1,l=v.look(X_,y,Z_);if(!l.clear)continue;const r=Math.hypot(X_-shore.eye.x,Z_-shore.eye.z)||1,ox=(Z_-shore.eye.z)/r*.45,oz=-(X_-shore.eye.x)/r*.45,hid=[-1,0,1].filter(j=>{const l=v.look(X_+ox*j,y+.5,Z_+oz*j);return!l.clear||l.veil}).length;const w=Math.abs(turnTo(Math.atan2(X_-shore.eye.x,Z_-shore.eye.z)-f));const k=l.dot*2+(l.mid?2.5:0)-hid*1.2-(w<.3?(.3-w)*6:0)-l.far*.05;if(k>bs&&!bay.solids(x,z,3).length){bs=k;best=[g*a,b]}}return best}
 const splash=(k,au)=>{slot^=1;wetAt[slot]=[q.x,q.z];DU.age.value[slot]=0;DU.org.value[slot].w=k;if(au)au.splash(3.2*k/(1+q.far/12))};
 const gone=w=>{q.state='away';q.wait=w??(quick?25:rnd(EVERY.next));q.page=-1;q.ev=null;q.lines=null;q.up=0;q.y=-3;body.visible=bub.visible=false};
 const start=(s,kind)=>{if(q.state==='away'){q.side=Math.random()<.5?-1:1;q.x=toX(s,q.side*34,-22);q.z=toZ(s,q.side*34,-22);if(depth(s,q.x,q.z)<1.6){q.side*=-1;q.x=toX(s,q.side*34,-22);q.z=toZ(s,q.side*34,-22)}q.y=DEEP;q.vx=q.vz=0;q.up=0}q.kind=kind;q.lines=null;q.page=-1;q.t=0;q.calls=0;q.rest=1;q.state=kind?'come':'ride';q.spot=null;q.dur=26+Math.random()*12};
 const leave=()=>{q.state='leave';q.t=0;q.page=-1;q.away=0;q.side=Math.sign(q.bx)||1};
 const pick=()=>{if(q.kind)return HINTS[q.kind];if(!q.met&&q.talks%3===1)return ASK;const i=q.deck.shift();q.deck.push(i);return JOKES[i]};
 const api={q,body,bub,drops,bubble,open,now(kind=''){q.want=kind},
  // v: on: somebody is on deck to see it, day 0 to 1, season 0 spring to 3 winter, wind and weather fit for it, shoal: how far ahead the shallows are, ahead: her heading, look(x,y,z): whether a point is in the picture and nothing in the way, wide: width of the picture at one meter, met: Virtual Justine has been
  update(s,dt,v){const au=v.au;c=Math.cos(s.psi*D2);n=Math.sin(s.psi*D2);q.met||=v.met;const may=v.on&&(v.day>.35||v.glow>.3)&&v.season<3&&v.fit;q.any-=dt;for(const k in q.cool)q.cool[k]-=dt;
   if((q.tick-=dt)<0){q.tick=.5;q.open=may&&(q.state==='away'||q.state==='ride')?open(s):q.open;
    const H=q.had,moving=Math.hypot(s.ug,s.vg)>.5;H.shoal=v.shoal>0&&moving?H.shoal+.5:0;H.jib=flaps(s)?H.jib+.5:Math.max(0,H.jib-.25);H.dock=s.mode!=='moored'&&!s.fend.port&&!s.fend.stbd&&!s.lines.length&&dockAhead(s)?H.dock+.5:0;
    if(may&&q.any<0&&(q.state==='away'||q.state==='ride')&&depth(s,s.x,s.z)>1.9)for(const[k,w]of[['dock',.5],['shoal',1],['jib',5]])if(H[k]>=w&&q.cool[k]<0){q.cool[k]=EVERY.same;start(s,k);break}}
   if(q.want!==undefined){const k=q.want;q.want=undefined;if(q.state!=='away')gone();start(s,k)}
   if(q.state==='away'){drops.visible=false;if(!may||!q.open)return;if((q.wait-=dt)<0)start(s,'');if(q.state==='away')return}
   // ---- where it wants to be
   q.t+=dt;const st=q.state,vx=-n*s.ug+c*s.vg,vz=c*s.ug+n*s.vg,way=Math.hypot(vx,vz);let up=0,event='',fast=5.5;
   if(Math.hypot(q.x-s.x,q.z-s.z)>120){gone();return}
   if(!may&&st!=='leave')leave();
   if(st==='ride'){const u=q.t%17;if(way>.9){if(u<9){q.bx=q.side*(1.7+.5*Math.sin(q.t*.9));q.bz=12.2+.6*Math.sin(q.t*.6);event='roll'}else{q.bx=q.side*7;q.bz=7+3*Math.sin((u-9)*.5);event='leap'}}else{const a=q.side*q.t*.30;q.bx=q.side*11*Math.cos(a);q.bz=16*Math.sin(a);event=u<9?'roll':'leap'}
    if(q.t>q.dur){q.state='come';q.t=0;q.spot=null}}
   if(st==='come'){if(!q.spot){q.tries=(q.tries??0)-dt;if(q.tries<=0){q.tries=.7;q.spot=spot(s,v);if(q.spot){if(Math.sign(q.spot[0])!==q.side&&q.kind){q.side=Math.sign(q.spot[0]);if(q.y<DEEP+.1){q.x=toX(s,q.side*20,q.spot[1]-9);q.z=toZ(s,q.side*20,q.spot[1]-9)}}[q.bx,q.bz]=q.spot}}if(q.t>9){leave()}}else{fast=8;if(Math.hypot(q.x-toX(s,q.bx,q.bz),q.z-toZ(s,q.bx,q.bz))<1.1){q.state='talk';q.t=0;q.dim=0;q.wait_=0;q.seen=0;q.lost=0;q.page=-1;q.call=0}else if(q.t>25)leave()}}
   if(st==='talk'){up=1;const y=s.height(q.x-s.x,q.z-s.z)+.6,l=v.look(q.x-s.x,y,q.z-s.z),dim=q.dim=l.clear?0:(q.dim||0)+dt,see=dim<.8&&l.dot>0&&l.in;q.clear=dim<.8;q.see=see;q.seen=see?q.seen+dt:0;q.lost=see?0:q.lost+dt;
    if(q.up>.9){if(q.page<0){if((q.call-=dt)<0){q.call=4.5;q.jaws=.9;au?.dolphin(.8/(1+q.far/14),q.pan,'call')}if(q.seen>.5){if(q.kind==='shoal'&&!(v.shoal>0)&&!q.test){leave()}else{q.lines=pick();q.said.push(q.lines);q.talks++;q.page=0;q.say=0;q.read=0;bubble.write(q.lines[0]);q.any=EVERY.any;au?.dolphin(1/(1+q.far/14),q.pan,'chat')}}else if(q.lost>15)leave()}
     else{q.say+=dt;q.read+=dt*(see?1:.25);if(q.read>1.7+q.lines[q.page].length*.068){if(++q.page<q.lines.length){q.say=q.read=0;bubble.write(q.lines[q.page]);au?.dolphin(1/(1+q.far/14),q.pan,'chat')}else{q.page=-1;if(!q.kind&&q.lines!==ASK)au?.dolphin(.9/(1+q.far/14),q.pan,'laugh');leave()}}else if(q.lost>12)leave()}}}
   if(q.state==='leave'){q.bx=q.side*(9+q.t*4.5);q.bz=q.t*2.5-4;fast=7;if(q.t>1.6&&!q.away){q.away=1;event='leap';q.rest=0}else event=q.away?'roll':'';if(q.t>10&&!q.ev&&q.up<.05){gone();return}}
   // ---- it swims there. Whatever she does is added, so that it keeps up with her
   const X_=toX(s,q.bx,q.bz)-q.x,Z_=toZ(s,q.bx,q.bz)-q.z,l=Math.hypot(X_,Z_)||1e-6,g=Math.min(fast,l*(up?1.6:1.1)),k=Math.min(1,dt*2.6);
   if(q.ev?.k==='leap'){}else{q.vx+=(vx+X_/l*g-q.vx)*k;q.vz+=(vz+Z_/l*g-q.vz)*k}q.x+=q.vx*dt;q.z+=q.vz*dt;{const rx=q.x-s.x,rz=q.z-s.z,bx=c*rx+n*rz,bz=-n*rx+c*rz;if(q.y>-3.2&&Math.abs(bx)<3.7&&Math.abs(bz)<11){const d=(Math.sign(bx)||1)*3.7-bx;q.x+=c*d;q.z+=n*d}}const sp=Math.hypot(q.vx,q.vz);
   const rx=q.x-s.x,rz=q.z-s.z,bx=c*rx+n*rz,bz=-n*rx+c*rz,under=Math.abs(bx)<3.9&&bz>-11.5&&bz<11.5; // her hull is in the way: below her, then
   if(depth(s,q.x,q.z)<1&&!up&&!q.ev){gone();return}
   // ---- up for air, or right out of the water
   const was=q.y;q.rest-=dt;if(!q.ev&&event&&!under&&q.rest<0&&q.up<.05&&q.y<DEEP+.15&&sp>1.2){const j=event==='leap'&&(Math.abs(bx)>4.6||bz>13.5);q.ev={k:j?'leap':'roll',u:0,T:j?1.45:1.7,h:j?1.15+.45*Math.random():-.13};if(j){const f=Math.max(1,4.2/sp);q.vx*=f;q.vz*=f}q.rest=j?2.6:1.1+Math.random()*1.4}
   let pitch=0,arch=0;if(q.ev){const E=q.ev;E.u+=dt/E.T;if(E.u>=1){q.ev=null;q.y=DEEP}else{const u=E.u,h=E.h-DEEP,dy=E.k==='leap'?h*4*(1-2*u)/E.T:h*Math.PI/E.T*Math.sin(2*Math.PI*u);q.y=DEEP+(E.k==='leap'?h*4*u*(1-u):h*Math.sin(Math.PI*u)**2);pitch=Math.atan2(dy,Math.max(3.2,sp))*(E.k==='leap'?1.15:.8);arch=E.k==='leap'?.13:.09;if(E.k==='leap'&&(was<-.1)!==(q.y<-.1))splash(q.y<-.1?1:.7,au);if(E.k==='roll'&&was<-.45&&q.y>=-.45){au?.blow(.7/(1+q.far/10),q.pan)}}}
   q.up=cl(q.up+(up?dt*1.3:-dt*1.6),0,1);const w=ease(q.up);if(!q.ev){const t=up||q.up>0?DEEP*(1-w)+w*(.24+.05*Math.sin(q.t*2.3)):under?-4.2:DEEP;q.y+=(t-q.y)*Math.min(1,dt*(under?2.5:up||q.up>0?9:2.5))}
   // ---- turn, bend and put it there. The seas carry it
   const X0=q.x-s.x,Z0=q.z-s.z,E_=shore.eye,to=Math.atan2(E_.x-X0,E_.z-Z0),want=w>.02?to:sp>.4?Math.atan2(q.vx,q.vz):q.yaw,dy=turnTo(want-q.yaw);q.yaw+=dy*Math.min(1,dt*(w>.02?5:4));q.pitch+=(pitch*(1-w)+1.22*w-q.pitch)*Math.min(1,dt*(q.ev?14:7));
   q.far=Math.hypot(E_.x-X0,E_.z-Z0,E_.y);q.pan=v.pan?v.pan(X0,Z0):0;const y=s.height(X0,Z0)+q.y,talk=q.page>=0&&q.say<q.lines[q.page].length*.05;q.jaws=Math.max(0,(q.jaws||0)-dt);const J=talk||q.jaws>0?.10+.42*Math.abs(Math.sin(q.t*15)*Math.sin(q.t*5.1+.6)):w*.05;q.jaw+=(J-q.jaw)*Math.min(1,dt*22);
   q.blink-=dt;if(q.blink<-.15)q.blink=1.4+Math.random()*4;q.ph-=dt*(5+Math.min(sp,7)*1.1+w*3);const down=cl(Math.atan2(E_.y-y-.7,Math.hypot(E_.x-X0,E_.z-Z0)),-.2,.9);
   SU.how.value.set(q.ph,q.ev?.k==='leap'?.12:.26-.08*w,w*(1.12-down*.75+.09*Math.sin(q.t*3.1)*(talk?1:.35)),arch);SU.jaw.value=q.jaw;SU.lid.value=q.blink<0?Math.sin(Math.PI*cl(-q.blink/.15,0,1)):0;SU.fins.value=w*(.22+.20*Math.sin(q.t*(talk?7.5:3.2)))-.15*(1-w);
   e.set(-q.pitch,q.yaw,(1-w)*cl(-dy*.8,-.5,.5)+w*.07*Math.sin(q.t*1.9),'YXZ');SU.pose.value.compose(p.set(X0,y,Z0),Q.setFromEuler(e),one);body.visible=q.y>-1.6;
   drops.visible=false;for(const i of[0,1]){const a=DU.age.value;a[i]+=dt;if(a[i]<1)drops.visible=true;const x=wetAt[i][0]-s.x,z=wetAt[i][1]-s.z,o=DU.org.value[i];o.x=x;o.z=z;o.y=s.height(x,z)}
   bub.visible=q.state==='talk'&&q.page>=0&&q.clear&&q.say>.12;if(bub.visible){const D=q.far,k=Math.min(.54*D,v.wide*D*.9);p.set(X0,s.height(X0,Z0)+1.62,Z0);Z.copy(E_).sub(p).normalize();X.crossVectors(Y.set(0,1,0),Z).normalize();Y.crossVectors(Z,X);bub.position.copy(p).addScaledVector(Y,k*SHAPE*.5);if(v.edge){const f=v.edge(p.x,p.y,p.z),o=Math.max(0,Math.abs(f)+k/(v.wide*D)-.97);bub.position.addScaledVector(X,-Math.sign(f)*Math.min(.38*k,o*v.wide*D/2))}bub.scale.setScalar(k*(q.page?1:ease(cl((q.say-.12)*4,0,1))));bub.quaternion.setFromRotationMatrix(m.makeBasis(X,Y,Z))}}};
 return api}
