// The ship's cats, all asleep, after four real ones (Justine, 31 December 2026): the captain in the canting helm chair, a white one in the port berth with a smaller tuxedo cat against him, and a gray tabby on the lid in the aft head.
// Only the captain has a label, and it says no more than that (tips.js). That is the joke, so the others get none. Their shapes are in cats.bin, made by tools/make_cats.py.
import * as T from 'three';
// where they lie, in meters in the boat, measured in the model: middle of the cat, height of what it lies on, and where the face points (0 forward, 90 to port). breath: seconds
export const BEDS={captain:{at:[-.925,2.425,-1.34],to:84,breath:3.4,on:'helm'},white:{at:[1.60,1.327,3.42],to:-88,breath:3.9},tuxedo:{at:[1.565,1.327,3.708],to:-90,breath:2.9},tabby:{at:[-1.0,.868,-2.63],to:-118,breath:3.2}};
const NEAR=9,FUR=[2.2,3.4],SHELLS=7; // meters: from where they are drawn at all, and from where their fur stands out, thinning over the last part
export function makeCats({scene,U,SKY,unpack,lamps,mv}){
 const V=(...a)=>new T.Vector3(...a),L=[],p=V(),c=V(),inv=new T.Matrix4();let asked=false;
 const vs=`attribute vec4 body,normal4,col,flow;attribute vec2 hair;uniform float air,fluff,layers;varying vec4 k;varying vec3 n,w;varying vec2 h;varying float f,l;
void main(){k=col;h=hair;l=normal4.w;f=layers>0.?(float(gl_InstanceID)+1.)/layers:0.;vec3 a=normal4.xyz,b=body.xyz*1.6384+a*body.w*1.6384*air*.0042;
b+=(a*(1.-.35*f)+flow.xyz*.95*f)*l*.012*f*fluff;b.y=max(b.y,.001);vec4 p=modelMatrix*vec4(b,1.);w=p.xyz;n=mat3(modelMatrix)*a;gl_Position=projectionMatrix*viewMatrix*p;}`;
 // a coat: strands along the way the hair lies, darker at the root. In the shells above the skin only the longer ones are left
 const fs=SKY+`uniform float lamp,layers,fluff;uniform vec3 lp[3];uniform vec4 glo[2];varying vec4 k;varying vec3 n,w;varying vec2 h;varying float f,l;
float h1(vec2 v){v=fract(v*vec2(.1031,.1130));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x*7.31);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
void main(){vec2 q=h*1.6384+40.;float far=clamp(1.-length(fwidth(q))*420.,0.,1.),s=mix(.5,ns(vec2(q.x*95.+ns(q*60.)*1.6,q.y*950.)),far);
if(layers>0.&&(l<.02||s<.30+f*.55))discard;
vec3 N=normalize(n),V=normalize(cameraPosition-w);float hairy=smoothstep(0.,.1,l);vec3 c=k.rgb*k.rgb*mix(1.,mix(.80+.36*s,.86+.30*f,step(.5,layers)),hairy);
vec3 E=amb*amb*(.16+.07*N.y)+lamp*vec3(1.,.80,.55)*(.17+.05*N.y),g=vec3(0.);float r=pow(1.-max(0.,dot(N,V)),3.);
for(int i=0;i<3;i++){vec3 d=lp[i]-w;float q=dot(d,d);d/=sqrt(q);float a=lamp/(1.+q*.55);vec3 t=vec3(1.34,1.0,.66)*a;E+=t*pow(max(0.,dot(N,d)*.5+.5),1.5)*.85;g+=t*pow(max(0.,dot(N,normalize(d+V))),14.)*.035;}
for(int i=0;i<2;i++)if(glo[i].w>.004){vec3 d=glo[i].xyz-w;float q=length(d);E+=(i==0?vec3(1.5,.52,.13):vec3(.62,.74,1.))*glo[i].w*max(0.,d.z/q)*(.5+.5*dot(N,d)/q)/(.16+q*q)*smoothstep(5.,2.,q);}
E*=mix(.22,1.,k.a)*mix(1.,.82+.22*f,step(.5,layers));c=c*E*(1.+r*.35*hairy)+(g+E*r*.05)*k.a;gl_FragColor=vec4(tone(c),1.);}`;
 // a soft dark patch, so that each lies on its bed and not over it
 const shade=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float r=max(0.,1.-dot(q,q));gl_FragColor=vec4(0.,0.,0.,min(.6,r*1.5));}'});
 async function load(){asked=true;try{const r=await fetch('cats.bin');if(!r.ok)throw Error(r.status);const b=await unpack(await r.blob()),m=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,m))),at=4+m,a=(C,k,n,norm)=>new T.BufferAttribute(new C(b,at+H[k],H.count*n),n,norm);
   const A={body:a(Int16Array,'p',4,true),normal4:a(Int8Array,'n',4,true),col:a(Uint8Array,'c',4,true),flow:a(Int8Array,'f',4,true),hair:a(Int16Array,'u',2,true)},I=new T.BufferAttribute(new Uint32Array(b,at+H.i,H.tri*3),1);A.position=A.body;
   for(const[name,[from,n]]of Object.entries(H.cats)){const B=BEDS[name],g=new T.Group(),u={...U,air:{value:0},fluff:{value:1},lp:{value:[V(),V(),V()]}},own={air:u.air,fluff:u.fluff,lp:u.lp};if(!B)continue;
    const geo=k=>{const o=k?new T.InstancedBufferGeometry():new T.BufferGeometry();for(const q in A)o.setAttribute(q,A[q]);o.setIndex(I);o.setDrawRange(from,n);if(k)o.instanceCount=k;o.boundingSphere=new T.Sphere(V(0,.08,0),.36);return o},mat=k=>new T.ShaderMaterial({uniforms:{...U,...own,layers:{value:k}},vertexShader:vs,fragmentShader:fs});
    const skin=new T.Mesh(geo(0),mat(0)),coat=new T.Mesh(geo(SHELLS),mat(SHELLS));const under=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shade);under.position.y=.004;under.scale.set(name==='tabby'?.31:.48,1,name==='tabby'?.48:.48);under.renderOrder=1;g.add(skin,coat,under);g.position.set(...B.at);g.rotation.y=B.to*Math.PI/180;g.visible=false;const M=B.on&&mv[B.on];
    if(M){g.updateMatrix();g.matrixAutoUpdate=false;M.g.add(g)}else scene.add(g);L.push({name,g,coat,skin,own,B,t:Math.random()*9,asleep:0})}}catch(e){console.warn('no cats',e)}}
 const s=new T.Sphere(),ray=new T.Ray(),hit=V();
 return{list:L,
  // the cat that a ray meets: how far, and the name of its label, which only the captain has
  at(o,d){let b=null;ray.origin.copy(o);ray.direction.copy(d);for(const q of L)if(q.g.visible){q.g.getWorldPosition(s.center);s.center.y+=.075;s.radius=.15;if(ray.intersectSphere(s,hit)){const t=hit.distanceTo(o);if(!b||t<b.t)b={n:q.name==='captain'?'captain':null,t}}}return b},
  // once a frame. at: where the eyes are. sat: someone is in the helm chair, and the captain has gone elsewhere
  update(dt,at,sat){if(!asked){if(lamps.length)load();return}for(const q of L){q.g.getWorldPosition(p);const d=p.distanceTo(at);q.g.visible=d<NEAR&&!(q.B.on&&sat);if(!q.g.visible)continue;
   q.t+=dt/q.B.breath;const b=q.t%1;q.own.air.value=b<.42?.5-.5*Math.cos(b/.42*Math.PI):b<.86?.5+.5*Math.cos((b-.42)/.44*Math.PI):0; // in, out, a rest
   q.coat.visible=d<FUR[1];q.own.fluff.value=1;q.coat.geometry.instanceCount=d<FUR[0]?SHELLS:Math.max(2,Math.round(SHELLS*(FUR[1]-d)/(FUR[1]-FUR[0])));q.coat.material.uniforms.layers.value=q.coat.geometry.instanceCount;
   const S=lamps.map(l=>[p.distanceToSquared(l),l]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<3;i++)if(S[i])q.own.lp.value[i].copy(S[i][1])}}}}
