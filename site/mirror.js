// The mirrors below: they show the other side of the cabin, and whoever looks into them (Justine, 30 December 2026). Each mirror is a window for a second look at the room, taken from
// where the eye would be behind the glass, so that what is seen in it lines up. Only the mirror one can see is worked out, only while one is near, and in the headset once for each eye.
// Who looks back is a sailor in foul weather gear, nobody in particular (sailor.bin, from tools/make_sailor.py). Meta does not give a web page the wearer's own avatar.
// The head and the hands are where the headset and the controllers are. Everything between them, the arms, the back, the legs and the steps, is an estimate. The sailor is seen in mirrors only.
import * as T from 'three';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ease=x=>x*x*(3-2*x),UP=V3(0,1,0);
// measured in the boat file: the middle of the glass, how much light its lamps throw on a face, half its width and height, and the way it faces
export const MIRRORS=[{name:'port cabin',c:[.017,1.9855,3.083],lit:.25,w:.281,h:.4735,n:[1,0,0]},{name:'starboard cabin',c:[-.011,1.9855,3.083],lit:.25,w:.281,h:.4735,n:[-1,0,0]},{name:'aft head',c:[-2.07,1.7995,-4.271],lit:.9,w:.175,h:.2595,n:[0,0,1]}];
// NEAR: from how many meters off a mirror is worked out. SIZE: points of the picture per meter of glass, on a screen and in the headset
export const NEAR=5,SIZE=[1300,850];
export function makeMirrors({scene,out,keep,U,SKY,unpack,cast,lamps}){
 const LU={...U,lp:{value:[V3(),V3(),V3()]},lw:{value:[0,0,0]}},grp=new T.Group();grp.visible=false;scene.add(grp);
 // ---- the sailor. Every bone is set by itself, in the boat's axes
 let B=null,R0=null,eye0=null,asked=false,lit=0;const bones=[],o=V3(),q=new T.Quaternion(),q2=new T.Quaternion(),m=new T.Matrix4(),m2=new T.Matrix4(),X=V3(),Y=V3(),Z=V3();
 async function load(){asked=true;try{const r=await fetch('sailor.bin');if(!r.ok)throw Error(r.status);const b=await unpack(await r.blob()),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),at=4+n,g=new T.BufferGeometry(),a=(C,k,j,s,norm)=>new T.BufferAttribute(new C(b.slice(at+H[k],at+H[k]+H.count*j*s)),j,norm);
   const p=new Int16Array(b.slice(at+H.p,at+H.p+H.count*8)),f=new Float32Array(H.count*3),kind=new Float32Array(H.count);for(let i=0;i<H.count;i++){kind[i]=p[i*4+3];for(let j=0;j<3;j++)f[i*3+j]=p[i*4+j]/1e4}g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('kind',new T.BufferAttribute(kind,1));g.setAttribute('normal4',a(Int8Array,'n',4,1,true));g.setAttribute('col',a(Uint8Array,'c',4,1,true));g.setAttribute('skinIndex',a(Uint8Array,'b',4,1,false));g.setAttribute('skinWeight',a(Uint8Array,'w',4,1,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(at+H.i,at+H.i+H.tri*6)),1));
   R0={};const D={};for(const[name,,x]of H.bones){const k=new T.Bone();k.name=name;R0[name]=V3(...x);k.position.set(...x);D[name]=k;bones.push(k);grp.add(k)}eye0=V3(...H.eye);
   const mesh=new T.SkinnedMesh(g,new T.ShaderMaterial({uniforms:LU,vertexShader:`attribute vec4 col,normal4;attribute float kind;varying float pt;varying vec3 at;varying vec4 k;varying vec3 n,w;varying float g;
#include <common>
#include <skinning_pars_vertex>
void main(){k=col;g=normal4.w;pt=kind;at=position;
#include <skinbase_vertex>
vec3 objectNormal=normal4.xyz;
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 p=modelMatrix*vec4(transformed,1.);w=p.xyz;n=mat3(modelMatrix)*objectNormal;gl_Position=projectionMatrix*viewMatrix*p;}`,
    // the two nearest cabin lamps, the ones beside the mirror, and a little from everywhere
    fragmentShader:SKY+`uniform float lamp;uniform vec3 lp[3];uniform float lw[3];varying float pt;varying vec3 at;varying vec4 k;varying vec3 n,w;varying float g;
float px;float line(float d,float r){return 1.-smoothstep(r-px,r+px,abs(d));}
// what is sewn on the clothes, and the lips, by where a point sits when the sailor stands with the arms a little out
vec3 cloth(vec3 c){px=length(fwidth(at))*.6+1e-5;float x=abs(at.x),y=at.y;vec3 dark=vec3(.030,.038,.055),refl=vec3(.62,.65,.66);if(pt<.5)return c;
if(pt>2.5){if(at.z<.06)return c;float u=x/.0235,h=y-(1.5392+.0012*u*u),top=.0068*(1.-u*u)*(1.-.22*exp(-u*u*40.)),low=.0082*(1.-u*u*u*u);float m=smoothstep(.0012,-.0008,h>0.?h-top:-h-low)*step(u,1.);c=mix(c,vec3(.43,.185,.150),m*.75);return mix(c,vec3(.13,.045,.04),.8*(1.-smoothstep(.0004,.0012+px,abs(h)))*smoothstep(1.08,.9,u));}
if(pt>1.5)return mix(c,refl,line(y-.25,.018));
if(x>.185+(1.30-y)*.27){float t=dot(vec2(x-.156,y-1.385),vec2(.948,-1.6935));c=mix(c,refl,line(t-.70,.038));c=mix(c,dark,smoothstep(.910-px,.910+px,t));return mix(c,c*.55,line(t-.893,.003));}
c=mix(c,dark,smoothstep(.913+px,.913-px,y));if(at.z>0.){c=mix(c,c*1.12,line(x,.024));c*=1.-.45*line(x-.024,.0012);c=mix(c,vec3(.02),line(x,.0035));vec2 q=abs(vec2(x-.094,y-1.02))-vec2(.044,.058);float d=max(q.x,q.y);c*=1.-.45*line(d,.0014);c*=1.-.5*line(y-1.052,.0014)*step(q.x,0.);c=mix(c,dark,line(at.x-.090,.026)*line(y-1.270,.0032));}
return mix(c,refl,line(y-1.180,.014)*(1.-smoothstep(.176-px,.176+px,x)));}
void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);vec3 E=amb*amb*(.12+.05*N.y)+lamp*vec3(1.,.80,.55)*(.17+.05*N.y),s=vec3(0.);
for(int i=0;i<3;i++){vec3 d=lp[i]-w;float q=dot(d,d);d/=sqrt(q);float f=lw[i]*lamp/(1.+q*.55);vec3 l=vec3(1.34,1.0,.66)*f;E+=l*pow(max(0.,dot(N,d)*.5+.5),1.6)*.85;s+=l*(pow(max(0.,dot(N,normalize(d+V))),mix(10.,120.,g))*g*mix(.25,1.3,g));}
float r=pow(1.-max(0.,dot(N,V)),4.);E*=mix(.25,1.,k.a);s+=(vec3(.62,.68,.74)*amb*amb*.25+vec3(1.,.8,.6)*lamp*.14)*r*g;gl_FragColor=vec4(tone((cloth(k.rgb*k.rgb)*E+s*k.a)*.8),1.);}`}));
   mesh.frustumCulled=false;grp.add(mesh);grp.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));B=D}catch(e){console.warn('no sailor',e)}}
 // axes with y along a limb and the side it bends to
 const axes=(y,p,to)=>{Y.copy(y).normalize();X.crossVectors(Y,p);if(X.lengthSq()<1e-8)X.set(1,0,0);X.normalize();Z.crossVectors(X,Y);return to.makeBasis(X,Y,Z)};
 const from=(y0,p0,y1,p1,Q)=>{axes(y1,p1,m);axes(y0,p0,m2);return Q.setFromRotationMatrix(m.multiply(m2.transpose()))};
 // two bones from A toward P, bent to the side of pole. Sets both and gives where the far end came to be
 const limb=(up,lo,end,A,P,pole,rest,s)=>{const a=R0[up],b=R0[lo],c=R0[end],l1=a.distanceTo(b)*s,l2=b.distanceTo(c)*s,d=P.clone().sub(A),L=cl(d.length(),.12*s,(l1+l2)*.998);d.normalize();const k=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k)),n=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),K=A.clone().addScaledVector(d,k).addScaledVector(n,h),E=A.clone().addScaledVector(d,L);
  B[up].position.copy(A);from(o.copy(b).sub(a),rest,K.clone().sub(A),n,B[up].quaternion);B[lo].position.copy(K);from(o.copy(c).sub(b),rest,E.clone().sub(K),n,B[lo].quaternion);return E};
 const s={yaw:null,tall:1.6,foot:[null,null],t:[1,1],a:[V3(),V3()],b:[V3(),V3()],ya:[0,0],yb:[0,0],hand:[V3(),V3()]};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // head: where the eyes are and which way they look. floor: where one stands. hold: the left and the right controller, or nothing
 function pose(dt,cam,floor,hold,real,M){
  const E=V3(),Qh=new T.Quaternion();cam.matrixWorld.decompose(E,Qh,o);const f=V3(0,0,-1).applyQuaternion(Qh),level=Math.hypot(f.x,f.z)>.25?Math.atan2(f.x,f.z):s.yaw??0;Qh.multiply(q.setFromAxisAngle(UP,Math.PI));
  // as tall as the eyes have been high, and bent when they are lower. On a screen the eyes are always at their height
  const high=E.y-floor.y;s.tall=real?cl(Math.max(s.tall-dt*.004,high),1.35,1.90):cl(high,1.35,1.90);const k=s.tall/eye0.y;
  // the body turns after the head, at once when it has to. Hands held out draw it along a little
  if(s.yaw===null)s.yaw=level;let d=wrap(level-s.yaw);s.yaw=wrap(s.yaw+d*Math.min(1,dt*(Math.abs(d)>.6?6:1.2)));d=wrap(level-s.yaw);if(Math.abs(d)>1.2)s.yaw=wrap(level-Math.sign(d)*1.2);
  const F=V3(Math.sin(s.yaw),0,Math.cos(s.yaw)),S=V3(F.z,0,-F.x),head=E.clone().sub(o.copy(eye0).sub(R0.head).multiplyScalar(k).applyQuaternion(Qh));
  // the neck goes half the way with the head
  const Qb=new T.Quaternion().setFromAxisAngle(UP,s.yaw),Qn=Qb.clone().slerp(Qh,.45),neck=head.clone().sub(o.copy(R0.head).sub(R0.neck).multiplyScalar(k).applyQuaternion(Qn));
  // the hips are over the feet if the back is long enough for it, and go backward and down when one bends or crouches
  const Lb=(R0.neck.y-R0.hips.y)*k,top=R0.hips.y*k+floor.y,v=V3(neck.x-floor.x,0,neck.z-floor.z);let h=Math.min(v.length(),Lb*.8);const way=v.length()>.06?v.normalize():F;let y=neck.y-Math.sqrt(Lb*Lb-h*h);if(y>top){y=top;h=Math.sqrt(Math.max(0,Lb*Lb-(neck.y-y)**2))}const low=cl((top-y)/k,0,.6);
  const hips=V3(neck.x-way.x*h-F.x*low*.22,Math.max(y,floor.y+.30),neck.z-way.z*h-F.z*low*.22),Qs=from(UP,V3(0,0,1),neck.clone().sub(hips),F,new T.Quaternion()).clone();
  // axes() puts z across the pole's side, so the front stays the front
  const put=(n,Q,c)=>{B[n].position.copy(R0[n]).sub(R0.hips).multiplyScalar(k).applyQuaternion(Qs).add(hips);B[n].quaternion.copy(Q);return B[n].position};
  put('hips',Qs);put('spine',Qs);put('chest',Qs);B.neck.position.copy(neck);B.neck.quaternion.copy(Qn);B.head.position.copy(head);B.head.quaternion.copy(Qh);
  // feet stand still until they are too far off, then take a step, one after the other
  for(let i=0;i<2;i++){const g=i?-1:1,w=V3(floor.x,floor.y,floor.z).addScaledVector(S,g*.105*k).addScaledVector(F,-.02),turn=s.yaw+g*.16;if(!s.foot[i]||s.foot[i].distanceTo(w)>.9){s.foot[i]=w.clone();s.yb[i]=turn;s.b[i].copy(w);s.t[i]=1}
   if(s.t[i]>=1){if(s.t[1-i]>=1&&(s.foot[i].distanceTo(w)>.13||Math.abs(wrap(s.yb[i]-turn))>.5)){s.a[i].copy(s.foot[i]);s.ya[i]=s.yb[i];s.t[i]=0}}
   if(s.t[i]<1){s.t[i]=Math.min(1,s.t[i]+dt/.26);s.b[i].copy(w);s.yb[i]=s.ya[i]+wrap(turn-s.ya[i]);const e=ease(s.t[i]);s.foot[i].copy(s.a[i]).lerp(w,e);s.now=s.now||[0,0];s.now[i]=s.ya[i]+(s.yb[i]-s.ya[i])*e}else{s.now=s.now||[s.yb[0],s.yb[1]];s.now[i]=s.yb[i]}
   const up=Math.sin(Math.PI*s.t[i])*(s.t[i]<1?.07:0),n=i?'R':'L',yaw=s.now[i],toe=V3(Math.sin(yaw),0,Math.cos(yaw)),A=o.copy(R0['leg'+n]).sub(R0.hips).multiplyScalar(k).applyQuaternion(Qs).add(hips).clone(),P=s.foot[i].clone().addScaledVector(toe,R0['foot'+n].z*k);P.y=floor.y+R0['foot'+n].y*k+up;
   const e=limb('leg'+n,'shin'+n,'foot'+n,A,P,toe.clone().addScaledVector(UP,.15),V3(0,0,1),k);B['foot'+n].position.copy(e);B['foot'+n].quaternion.setFromAxisAngle(UP,yaw)}
  // arms
  const t=performance.now()/1e3;for(let i=0;i<2;i++){const n=i?'R':'L',g=i?-1:1,c=hold?.[i],A=o.copy(R0['arm'+n]).sub(R0.hips).multiplyScalar(k).applyQuaternion(Qs).add(hips).clone(),u=R0['hand'+n].clone().sub(R0['fore'+n]).normalize();let P,Q=null;
   if(c){const cp=V3(),cq=new T.Quaternion();c.matrixWorld.decompose(cp,cq,o);const fw=V3(0,-.35,-1).normalize().applyQuaternion(cq),th=V3(0,1,-.35).normalize().applyQuaternion(cq);P=cp.addScaledVector(fw,-.085*k);Q=from(u,V3(0,0,1),fw,th,new T.Quaternion()).clone();const r=P.distanceTo(A),l=(R0['arm'+n].distanceTo(R0['fore'+n])+R0['fore'+n].distanceTo(R0['hand'+n]))*k;if(r>l)A.lerp(P,Math.min(.07,r-l)/r)}
   else P=o.set(g*.285,.80+.004*Math.sin(t*1.6),.075).sub(R0.hips).multiplyScalar(k).applyQuaternion(Qs).add(hips).clone();
   if(s.hand[i].distanceTo(P)>1.5||c)s.hand[i].copy(P);else s.hand[i].lerp(P,Math.min(1,dt*8));
   const pole=V3().addScaledVector(S,g*.55).addScaledVector(F,-.65).addScaledVector(UP,-.75),e=limb('arm'+n,'fore'+n,'hand'+n,A,s.hand[i],pole,V3(0,0,-1),k);B['hand'+n].position.copy(e);B['hand'+n].quaternion.copy(Q||B['fore'+n].quaternion)}
  for(const b of bones)b.scale.setScalar(k);
  const L=lamps().map(p=>[E.distanceToSquared(p),p]).sort((a,b)=>a[0]-b[0]).slice(0,2);for(let i=0;i<2;i++){if(L[i])LU.lp.value[i].lerp(L[i][1],lit?.05:1);LU.lw.value[i]=L[i]?1:0}lit=1;LU.lp.value[2].copy(M.c).addScaledVector(M.n,.15);LU.lw.value[2]=M.lit}
 // ---- the glass
 const view=new T.PerspectiveCamera();view.matrixAutoUpdate=false;view.matrixWorldAutoUpdate=false;let rt=null,tick=0,draws=0;const cu={map:{value:null},two:{value:0},e0:{value:V3()},e1:{value:V3()}};
 const L=MIRRORS.map(M=>{const n=V3(...M.n),c=V3(...M.c),x=V3().crossVectors(n,UP),g=new T.PlaneGeometry(M.w*2,M.h*2),glass=new T.Mesh(g,new T.ShaderMaterial({uniforms:cu,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   // which eye this is: the one of the two that is nearer to where the picture was taken from. A mirror gives back a little less than it gets, a trace greener
   fragmentShader:'uniform sampler2D map;uniform float two;uniform vec3 e0,e1;varying vec2 q;void main(){vec2 u=vec2(1.-q.x,q.y);if(two>.5){float k=distance(cameraPosition,e0)<distance(cameraPosition,e1)?0.:1.;u.x=(clamp(u.x,.002,.998)+k)*.5;}vec3 c=texture2D(map,u).rgb;vec2 e=min(q,1.-q);gl_FragColor=vec4(c*vec3(.94,.97,.955)+.012,1.);}'}));
  // the plane's own x runs to the right of whoever stands before it
  glass.matrixAutoUpdate=false;glass.matrix.makeBasis(V3().crossVectors(UP,n),UP,n).setPosition(c.clone().addScaledVector(n,.003));glass.matrixWorldNeedsUpdate=true;glass.visible=false;scene.add(glass);return{...M,n,c,x,glass,seen:false,wait:0}});
 const eyes=[V3(),V3()],e=V3(),fr=new T.Frustum(),ball=new T.Sphere(),v=V3();
 // is any of it in sight: the middle and four points toward the corners
 const sight=(M,h)=>{for(const[a,b]of[[0,0],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]]){v.copy(M.c).addScaledVector(M.x,a*M.w).addScaledVector(UP,b*M.h).addScaledVector(M.n,.03).sub(h);const l=v.length();if(cast(h,v.divideScalar(l),l)>=l-.02)return true}return false};
 // the rig, a third of the boat's triangles: the headset leaves it out of its mirrors, as next to none of it shows from below
 const aloft=c=>{const g=c.geometry;if(!g?.attributes.position)return false;if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.min.y>2.45&&g.boundingBox.max.y>8};
 const api={MIRRORS:L,sailor:grp,pose:s,get draws(){return draws},get map(){return rt},get ready(){return!!B},on:true,
  // before the picture itself. at: {head, feet, hold}. slow: the headset does not keep up, so the eyes take turns
  draw(R,cam,dt,{head,floor,hold,on,slow}){let M=null;for(const q of L){const d=o.copy(head).sub(q.c).dot(q.n);let k=on&&api.on&&d>.03&&head.distanceTo(q.c)<NEAR;if(k){cam.updateMatrixWorld();m.multiplyMatrices((R.xr.isPresenting?R.xr.getCamera():cam).projectionMatrix,m2.copy(cam.matrixWorld).invert());fr.setFromProjectionMatrix(m);ball.set(q.c,Math.hypot(q.w,q.h));k=fr.intersectsSphere(ball)||R.xr.isPresenting&&V3(0,0,-1).transformDirection(cam.matrixWorld).dot(v.copy(q.c).sub(head).normalize())>.3}
    if(k){if(q.wait--<=0){q.seen=sight(q,head);q.wait=q.seen?20:6}k=q.seen}else q.wait=0;if(k&&!M)M=q;else q.glass.visible=false}
   if(!M)return;if(!asked)load();if(B)pose(dt,cam,floor,hold,R.xr.isPresenting,M);
   const xr=R.xr.isPresenting;let n=1;eyes[0].copy(head);if(xr){R.xr.updateCamera(cam);const C=R.xr.getCamera().cameras;if(C.length>1){n=2;for(let i=0;i<2;i++)eyes[i].setFromMatrixPosition(C[i].matrixWorld)}}
   const px=SIZE[xr?1:0]*(xr?1:Math.min(1.5,R.getPixelRatio())),W=Math.round(M.w*2*px)*n,H=Math.round(M.h*2*px);if(!rt||rt.width!==W||rt.height!==H){rt?.dispose();rt=new T.WebGLRenderTarget(W,H,{samples:4,generateMipmaps:false});cu.map.value=rt.texture}
   cu.two.value=n>1?1:0;const was=R.getRenderTarget(),wx=R.xr.enabled,hid=[];for(const c of scene.children)if(c.visible&&!(keep(c,xr)&&!(xr&&aloft(c)))){c.visible=false;hid.push(c)}for(const c of out.children)if(c.visible&&!keep(c,xr)){c.visible=false;hid.push(c)}
   grp.visible=!!B;grp.updateMatrixWorld(true);R.xr.enabled=false;R.setRenderTarget(rt);tick++;
   for(let i=0;i<n;i++){if(n>1&&slow&&(tick+i)%2)continue;(i?cu.e1:cu.e0).value.copy(eyes[i]);const d=Math.max(.02,e.copy(eyes[i]).sub(M.c).dot(M.n));e.copy(eyes[i]).addScaledVector(M.n,-2*d);
    // from behind the glass into the room, from a finger's width before the glass on
    v.copy(M.c).sub(e);const x=v.dot(M.x),y=v.dot(UP);view.matrixWorld.makeBasis(M.x,UP,v.copy(M.n).negate()).setPosition(e);view.matrixWorldInverse.copy(view.matrixWorld).invert();const k=(d+.012)/d;view.projectionMatrix.makePerspective((x-M.w)*k,(x+M.w)*k,(y+M.h)*k,(y-M.h)*k,d*k,40000);view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
    if(n>1){rt.viewport.set(i*W/2,0,W/2,H);rt.scissor.set(i*W/2,0,W/2,H);rt.scissorTest=true}else{rt.viewport.set(0,0,W,H);rt.scissorTest=false}R.setRenderTarget(rt);R.clear();R.render(scene,view);draws++}
   grp.visible=false;for(const c of hid)c.visible=true;R.setRenderTarget(was);R.xr.enabled=wx;M.glass.visible=true}};
 return api}
