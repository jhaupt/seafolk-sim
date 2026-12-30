// The names of the lines, printed on the clutches that hold them (Justine, 30 December 2026), and a small name in the headset for a sheet or halyard that has no clutch or is pointed at from farther off.
// The labels belong to the simulator and not to the boat's design. Which line runs through which clutch, and where each bank of clutches sits, comes from `running` in seafolk.json;
// how a bank is shaped is measured from the model here, so if a bank gets another shape, AT is the place to change.
const cap=s=>s[0].toUpperCase()+s.slice(1),V=(T,a)=>new T.Vector3(...a);
// from the middle of a bank: the first clutch, the step to the next, then the two fields of each clutch: middle, length along the words, height of the letters' line, ink. read: which way the words run, n: out of the surface
const WHITE='#f2efe6',DARK='#15201f',AT=[
 {is:/pilothouse wall/,first:[.118,0,0],step:[-.028,0,.0022],read:[0,-1,-.078],n:[-.078,.078,-1],up:[[.004,.0605,-.0292],[.043,.025],WHITE],down:[[0,-.0135,-.0455],[.069,.0175],DARK]},
 {is:/side bank/,first:[-.030,0,0],step:[.030,0,0],mirror:1,read:[0,.133,-1],n:[0,1,.133],up:[[0,.0255,.056],[.044,.026],WHITE],down:[[0,.0445,-.0155],[.068,.0175],DARK]},
 {is:/fore mast/,first:[0,0,-.014],step:[0,0,.028],side:1,read:[0,-1,0],n:[1,0,0],up:[[.0465,.022,0],[.070,.0175],DARK],down:[[.0365,-.049,0],[.047,.026],WHITE]}];
// 'flying jib sheet, port' is a FLYING JIB and a SHEET
export const parts=s=>{const w=s.replace(/,.*/,''),m=w.match(/^(.*?) (sheet|halyard|topping lift|furling line|front|back)$/);return m?[m[1],m[2]==='furling line'?'furl':m[2]].map(q=>q.toUpperCase()):[w.toUpperCase(),'']};
// what a line is called in the pop-up, or nothing for the stretches that move and are named elsewhere
export const lineName=k=>/topping lift, aloft|at the l|leech/.test(k)?'':cap(k.replace(/, (aloft.*|tail)$/,'').replace(/^(reef \d) /,'$1, '));
export function makeLabels({T,scene,running,U}){
 const banks=running?.clutch_banks||{},cv=document.createElement('canvas'),W=1024,H=1024,x=(cv.width=W,cv.height=H,cv.getContext('2d')),P=[],Q=[],I=[],where={};let row=0,col=0;const CW=256,CH=80;x.textAlign='center';x.textBaseline='middle';
 const field=(text,at,[l,h],ink,read,up)=>{if(!text||row*CH+CH>H)return;const X=col*CW,Y=row*CH,words=text.split(' ');if(++col===W/CW){col=0;row++}
  // on one line, or on two where that makes the letters larger. The field on the canvas has the same shape as the one on the clutch
  const px=CW/l,hh=h*px,fit=L=>{let f=hh/L.length*(L.length>1?.98:.92);x.font='700 100px system-ui,sans-serif';const w=Math.max(...L.map(s=>x.measureText(s).width))/100;return Math.min(f,(CW-6)/w)},one=[text],two=words.length>1?[words.slice(0,-1).join(' '),words[words.length-1]]:one,L=fit(two)>fit(one)*1.08?two:one,f=fit(L);
  const k=Math.min(1,CH/hh);x.save();x.beginPath();x.rect(X,Y,CW,CH);x.clip();x.translate(X+CW/2,Y+CH/2);x.scale(1,k);x.font=`700 ${f}px system-ui,sans-serif`;x.fillStyle=ink;L.forEach((s,i)=>x.fillText(s,0,(i-(L.length-1)/2)*f*.96+f*.04));x.restore();
  const n=P.length/3,vh=Math.min(CH,hh*k);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=at.clone().addScaledVector(read,a*l/2).addScaledVector(up,b*h/2);P.push(p.x,p.y,p.z);Q.push((X+CW/2+a*CW/2)/W,1-(Y+CH/2-b*vh/2)/H)}I.push(n,n+1,n+2,n,n+2,n+3)};
 for(const[name,b]of Object.entries(banks)){const S=AT.find(q=>q.is.test(name)),list=b.order_from_door_outward||b.order_from_inboard||b.order_from_aft;if(!S||!list||!b.center)continue;const c=V(T,b.center),s=Math.sign(b.center[0])||1,flip=a=>V(T,S.mirror||S.side?[a[0]*s,a[1],a[2]]:a),read=flip(S.read).normalize(),n=flip(S.n).normalize(),up=n.clone().cross(read);
  list.forEach((line,i)=>{const at=c.clone().add(flip(S.first)).addScaledVector(flip(S.step),i),t=parts(line);where[line]=at;[S.up,S.down].forEach(([o,size,ink],j)=>field(t[j],at.clone().add(flip(o)).addScaledVector(n,.0008),size,ink,read,up))})}
 let mesh=null;if(I.length){const g=new T.BufferGeometry(),tex=new T.CanvasTexture(cv);tex.anisotropy=8;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setIndex(I);
  mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{tex:{value:tex},amb:U.amb,key:U.key},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D tex;uniform vec3 amb,key;varying vec2 q;void main(){vec4 c=texture2D(tex,q);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb/max(c.a,.01)*min(vec3(1.),amb*.75+key*.2+.03),c.a);}'}));mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh)}
 // ---- the pop-up: a small plate that floats just above the line and faces you
 const lc=document.createElement('canvas');lc.width=512;lc.height=72;const y=lc.getContext('2d'),lt=new T.CanvasTexture(lc);lt.generateMipmaps=false;lt.minFilter=T.LinearFilter;const tag=new T.Mesh(new T.PlaneGeometry(1,72/512),new T.MeshBasicMaterial({map:lt,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,opacity:0}));tag.visible=false;tag.renderOrder=21;scene.add(tag);
 let text='',want='',since=0,seen_=0;const to=new T.Vector3(),up=new T.Vector3();
 const write=s=>{text=s;y.clearRect(0,0,512,72);y.font='600 38px system-ui,sans-serif';y.textAlign='center';y.textBaseline='middle';const w=Math.min(504,y.measureText(s).width+44);y.fillStyle='rgba(16,27,26,.86)';y.beginPath();y.roundRect(256-w/2,4,w,64,14);y.fill();y.fillStyle='#f2efe6';y.fillText(s,256,38,w-30);lt.needsUpdate=true};
 return{mesh,where,tag,get text(){return tag.visible?text:''},
  // h: {name, at} of the line that is pointed at, or null. It waits a third of a second, so that a hand that only passes by brings nothing up
  show(h,dt,cam,night){if(h&&h.name!==want){want=h.name;since=0}else if(h)since+=dt;if(h)seen_=0;else if((seen_+=dt)>.25)want='';
   const on=!!h&&since>(tag.visible?.12:.33);if(on&&text!==h.name)write(h.name);const m=tag.material;m.opacity+=((on||want&&want===text&&tag.visible&&seen_<.25&&since>.12?1:0)-m.opacity)*Math.min(1,dt*12);tag.visible=m.opacity>.03;if(!tag.visible)return;m.color.setScalar(1-.55*night);
   cam.getWorldPosition(to);if(h&&on){const d=Math.max(.35,h.at.distanceTo(to)),k=.30*d;up.set(0,1,0).applyQuaternion(cam.getWorldQuaternion(tag.quaternion));to.copy(h.at).addScaledVector(up,.032*d+.02);if(m.opacity<.2)tag.position.copy(to);else tag.position.lerp(to,Math.min(1,dt*14));tag.scale.setScalar(k)}else cam.getWorldQuaternion(tag.quaternion)}}}
