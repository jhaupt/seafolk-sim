// Draws the buoy course in a style of its own: flat bright colors, dark outlines and a glow, and no haze, light or weather, so that nobody takes it for a real mark.
import * as T from 'three';
import {PLACE,PULL} from './shore.js';
const NEXT=[1,.16,.60],LATER=[.52,.40,1],PAST=[.62,.70,.80];
export function drawGates({course,out}){
 // everything is placed about O, which follows her in steps, so that the numbers stay small. Only gates within NEAR meters are drawn
 const G=course.nodes,O=[0,0],NEAR=7000,grp=new T.Group();out.add(grp);
 const U={t:{value:0},num:{value:null}};
 const VS=(attrs,body)=>`${attrs}attribute vec4 at;attribute vec3 hue;uniform float t;varying vec3 c;varying vec2 q;varying float far,s,n;${PLACE}
// a flat picture that faces the eye and stays upright in the world
vec4 board(vec3 p,vec2 o){vec3 f=normalize((viewMatrix*modelMatrix*vec4(p,1.)).xyz),u=normalize((viewMatrix*modelMatrix*vec4(0.,1.,0.,0.)).xyz),r=normalize(cross(f,u));return place(vec4(p,1.))+projectionMatrix*vec4(r*o.x+u*o.y,0.);}
void main(){c=hue;s=at.z;n=at.w;q=uv;float d=distance((modelMatrix*vec4(at.x,.5,at.y,1.)).xyz,cameraPosition);${body}${PULL}}`;
 const FS=b=>`uniform float t;uniform sampler2D num;varying vec3 c;varying vec2 q;varying float far,s,n;void main(){${b}}`;
 const mesh=(g,vs,fs,o={},order=7)=>{const q=new T.InstancedBufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);const m=new T.Mesh(q,new T.ShaderMaterial({uniforms:U,vertexShader:VS('',vs),fragmentShader:FS(fs),...o}));m.frustumCulled=false;m.renderOrder=order;grp.add(m);return m};
 const fill=(m,L)=>{const n=Math.max(1,L.length),a=new Float32Array(n*4),h=new Float32Array(n*3);L.forEach((q,i)=>{a.set(q[0],i*4);h.set(q[1],i*3)});m.geometry.setAttribute('at',new T.InstancedBufferAttribute(a,4));m.geometry.setAttribute('hue',new T.InstancedBufferAttribute(h,3));m.geometry.instanceCount=L.length;m.visible=L.length>0};
 // a fat toy buoy, 6 m tall
 const body=new T.LatheGeometry([[0,-1],[1.5,-.9],[2.0,-.2],[2.05,.5],[1.75,1.1],[1.25,1.5],[1.15,2.4],[.95,3.6],[.62,4.6],[.55,4.75],[.85,5.05],[.95,5.4],[.80,5.8],[.45,6.05],[0,6.12]].map(p=>new T.Vector2(...p)),22);
 const at='float b=.5+.25*sin(t*1.5+at.x);vec3 p=position*(s>.5?1.12:s<-.5?.7:1.);p.xz+=p.y*.05*vec2(sin(t*1.1+at.y),cos(t*.9+at.x));';
 const glow=mesh(new T.PlaneGeometry(2,2),'float z=max(8.,d*.022);gl_Position=board(vec3(at.x,3.2,at.y),position.xy*z);','float r=length(q-.5)*2.;gl_FragColor=vec4(c,pow(max(0.,1.-r),2.)*(.55+.15*sin(t*3.)));',{transparent:true,depthWrite:false,blending:T.AdditiveBlending},7);
 const line=mesh(body,at+'p+=normal*clamp(d*.0022,.16,.8);gl_Position=place(vec4(at.x+p.x,b+p.y,at.y+p.z,1.));','gl_FragColor=vec4(.05,.03,.14,1.);',{side:T.BackSide},8);
 const toy=mesh(body,at+'q.y=position.y;q.x=dot(normalize(mat3(viewMatrix*modelMatrix)*normal),vec3(-.35,.75,.55));gl_Position=place(vec4(at.x+p.x,b+p.y,at.y+p.z,1.));gl_Position.z+=projectionMatrix[3][2]*.006;','float w=step(1.5,q.y)*step(q.y,2.5)+step(3.5,q.y)*step(q.y,4.6);vec3 k=mix(c,vec3(1.,.97,.86),w);k*=q.x>.88?1.25:q.x>.18?1.:.74;gl_FragColor=vec4(min(k+vec3(.04),1.),1.);',{},9);
 // a low curtain of light between the two buoys of the next gate
 const veil=mesh(new T.PlaneGeometry(1,1,24,1),'vec2 e=vec2(at.z,at.w),a=at.xy+e*position.x;gl_Position=place(vec4(a.x,.4+uv.y*2.6,a.y,1.));','float a=(1.-q.y)*.5+.12*sin(q.x*40.-t*4.)*(1.-q.y);gl_FragColor=vec4(c,max(0.,a));',{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending},10);
 // a numbered pin that hops over each buoy
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d');x.textAlign='center';x.textBaseline='middle';
 // eight pins at a time, drawn anew when the numbers change
 const pins=L=>{x.clearRect(0,0,1024,512);L.slice(0,8).forEach((n,i)=>{const X=(i%4)*256+128,Y=(i>>2)*256;x.save();x.translate(X,Y);x.beginPath();x.arc(0,104,82,Math.PI*.82,Math.PI*2.18);x.lineTo(0,240);x.closePath();x.lineJoin='round';x.lineWidth=30;x.strokeStyle='#00f';x.stroke();x.fillStyle='#f00';x.fill();x.fillStyle='#ff0';x.font=`800 ${n<10?124:n<100?104:78}px system-ui,sans-serif`;x.fillText(n,0,110);x.restore()});U.num.value.needsUpdate=true};
 U.num.value=new T.CanvasTexture(cv);U.num.value.colorSpace=T.NoColorSpace;
 const pin=mesh(new T.PlaneGeometry(1,1),'float z=max(s>.5?4.2:3.,d*(s>.5?.045:.024));gl_Position=board(vec3(at.x,7.6+(s>.5?abs(sin(t*2.4))*.25*z:0.),at.y),vec2(position.x,position.y+.5)*z);','vec2 u=vec2((mod(n,4.)+q.x)/4.,1.-(floor(n/4.)+1.-q.y)/2.);vec4 k=texture2D(num,u);if(k.a<.5)discard;vec3 h=mix(vec3(.05,.03,.14),c,k.r/max(k.a,.01));h=mix(h,vec3(1.),k.g);gl_FragColor=vec4(h,1.);',{},11);
 // the trail of lights to the next gate, which runs toward it
 const dot=mesh(new T.PlaneGeometry(2,2),'float w=pow(.5+.5*sin(t*3.2-n*.8),4.),z=max(.42,d*.0042)*(1.+.7*w);s=w;gl_Position=board(vec3(at.x,1.5,at.y),position.xy*z);','float r=length(q-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(r>.68?vec3(.05,.03,.14):mix(c,vec3(1.,.98,.8),s*.8+.2*step(r,.3)),1.);',{},8);
 let sig=-1;const api={grp,update(s){grp.visible=course.on;if(!grp.visible)return;const moved=Math.hypot(s.x-O[0],s.z-O[1])>1000;if(moved){O[0]=s.x;O[1]=s.z}
   grp.position.set(O[0]-s.x,0,O[1]-s.z);U.t.value=s.t%3600;if(sig===course.sig&&!moved)return;sig=course.sig;
   const B=[],N=[],V=[],L=[],num=[],[ox,oz]=O,close=g=>Math.hypot(g.x-ox,g.z-oz)<NEAR,show=(g,st)=>{if(!close(g))return;const next=st>0||course.next.some(i=>course.after(i).includes(g.i));let n=0;if(st>=0&&next&&num.length<8){n=num.push(g.num)-1}else if(next)return;
     for(const b of g.buoys){const q=[[b[0]-ox,b[1]-oz,st,n],st>0?NEXT:st?PAST:LATER];B.push(q);if(next&&st>=0)N.push(q)}};
   for(const i of course.next)show(G[i],1);for(const i of course.ahead())if(!course.next.includes(i))show(G[i],0);for(const i of course.passed)show(G[i],-1);
   pins(num);fill(line,B);fill(toy,B);fill(pin,N);fill(glow,N.filter(q=>q[0][2]>0));
   for(const i of course.next){const g=G[i],[a,b]=g.buoys,p=course.back(g),l=Math.hypot(g.x-p[0],g.z-p[1]),n=Math.floor(l/28);V.push([[g.x-ox,g.z-oz,b[0]-a[0],b[1]-a[1]],NEXT]);
     for(let k=1;k<n;k++){const f=k/n;L.push([[p[0]+(g.x-p[0])*f-ox,p[1]+(g.z-p[1])*f-oz,0,k],[1,.80,.18]])}}
   fill(veil,V);fill(dot,L)},
  // on the chart: the way ahead as a line, then the gates with their numbers, as many as there is room for
  chart(c,W,H,v,k=1){if(!course.on)return;const far=v.m*k>55,X=x=>W/2-(x-v.x)/v.m,Z=z=>H/2-(z-v.z)/v.m,on=m=>!far&&m[0]>-40&&m[0]<W+40&&m[1]>-40&&m[1]<H+40,at=[];c.save();c.textAlign='center';c.textBaseline='middle';
   const ahead=course.ahead();c.strokeStyle=far?'#7a5cf050':'#7a5cf0a0';c.lineWidth=2*k;c.setLineDash([5*k,5*k]);c.beginPath();for(const i of ahead){const g=G[i],p=course.back(g);c.moveTo(X(p[0]),Z(p[1]));c.lineTo(X(g.x),Z(g.z))}c.stroke();c.setLineDash([]);
   for(const i of[...course.next,...ahead.filter(i=>!course.next.includes(i)),...course.passed]){const g=G[i],m=[X(g.x),Z(g.z)];if(!on(m))continue;const w=course.next.includes(i),h=w?'#ff2999':course.passed.includes(i)?'#8795a8':'#7a5cf0',[a,b]=g.buoys.map(q=>[X(q[0]),Z(q[1])]);
    c.strokeStyle=h;c.lineWidth=(w?4:2.5)*k;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();if(at.some(q=>Math.hypot(q[0]-m[0],q[1]-m[1])<24*k))continue;at.push(m);
    c.fillStyle=h;c.strokeStyle='#fff';c.lineWidth=1.5*k;c.beginPath();c.arc(...m,(g.num>99?11:9)*k,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.font=`700 ${(g.num>99?10:12)*k}px system-ui,sans-serif`;c.fillText(g.num,m[0],m[1]+k*.5)}c.restore()}};
 return api}
