// A tabletop drill press on the workbench in the machine space, in the corner by the shower partition (Justine, 1 January 2027). The page's own, not in the boat design: docs/FOR_THE_BOAT.md.
// It faces inboard, so that somebody stands at the bench to use it, with the feed handles on the right, away from the partition, and its cord goes to the first outlet on the partition.
// Where the bench, the partition, the pipe along it and the outlets are was measured in the boat file. The machine is an ordinary one of its size, 76 cm high, invented.
export const AT=[-1.90,1.262,-5.875],TALL=.76; // on the bench top, under the spindle
const OUTLET=[-1.832,1.437,-5.583],LAMP=[-1.60,2.40,-5.92];
export function makeDrill({T,scene,mat}){const P=[],N=[],C=[],L=[],M=[];
 const GREEN=[78,112,94],IRON=[150,156,160],STEEL=[206,210,212],BLACK=[34,36,38],RED=[168,38,30],CREAM=[226,220,200],WOOD=[176,128,78],q=new T.Vector3(),n=new T.Vector3(),l=new T.Vector3();
 // its own axes: x toward whoever works at it, y up from the bench, z to their left, under the pipe. gloss: 0 dull to 1
 const add=(g,c,gloss=.35,dark=1)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,m=g.attributes.normal;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);n.fromBufferAttribute(m,i).normalize();P.push(AT[0]+q.x,AT[1]+q.y,AT[2]+q.z);N.push(n.x,n.y,n.z);C.push(...c,gloss*255);
   // the tube over the bench, what comes back from the white walls, and less of both low down and underneath: by judgment, near what the boat's own surfaces there get
   l.set(LAMP[0]-AT[0]-q.x,LAMP[1]-AT[1]-q.y,LAMP[2]-AT[2]-q.z).normalize();const o=dark*(.72+.28*Math.min(1,q.y/.25));L.push(.04*255,(.21+.06*n.x+.30*Math.max(0,n.dot(l)))*o*255,.46*o*255,.85*255);M.push(0,0,0,.84*255)}};
 const cyl=(r0,r1,h,x,y,z,k=24)=>new T.CylinderGeometry(r1,r0,h,k).translate(x,y+h/2,z),box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);
 // a plate with round corners, seen from above, w along x and d along z, with a soft edge
 const slab=(x0,x1,d,h,r,y,z=0,e=.006)=>{const s=new T.Shape(),a=x0+e,b=x1-e,c=d/2-e,R=Math.max(.001,r-e);s.moveTo(a+R,-c);s.lineTo(b-R,-c);s.absarc(b-R,-c+R,R,-Math.PI/2,0);s.lineTo(b,c-R);s.absarc(b-R,c-R,R,0,Math.PI/2);s.lineTo(a+R,c);s.absarc(a+R,c-R,R,Math.PI/2,Math.PI);s.lineTo(a,-c+R);s.absarc(a+R,-c+R,R,Math.PI,Math.PI*1.5);return new T.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:3,curveSegments:10}).rotateX(-Math.PI/2).translate(0,y+e,z)};
 const turn=(a,x,z)=>new T.LatheGeometry(a.map(v=>new T.Vector2(...v)),28).translate(x,0,z),tube=(a,r,k=20)=>new T.TubeGeometry(new T.CatmullRomCurve3(a.map(v=>new T.Vector3(...v))),k,r,8);
 const back=-.155; // the column, toward the hull
 // foot, with two slots and its bolts
 add(slab(back-.075,.10,.205,.026,.03,0),GREEN,.3,.9);add(slab(-.07,.085,.15,.008,.012,.026,0,.002),IRON,.5);for(const z of[-.035,.035])add(box(.11,.0015,.011,.008,.034,z),BLACK,.1);for(const[x,z]of[[back-.05,-.08],[back-.05,.08],[.075,-.085],[.075,.085]])add(cyl(.009,.008,.008,x,.026,z,6),STEEL,.6);
 add(turn([[.058,.026],[.054,.04],[.044,.05],[.042,.085],[.036,.088]],back,0),GREEN,.3);
 add(cyl(.029,.029,.60,back,.05,0),STEEL,.8);add(box(.010,.33,.012,back+.031,.10,0),IRON,.5); // column and rack
 // table on its arm, its crank and clamp, and a piece of scrap wood with holes on it
 add(cyl(.045,.045,.075,back,.225,0),GREEN,.3);add(slab(back+.02,.02,.05,.035,.012,.247),GREEN,.3);add(cyl(.045,.055,.022,0,.262,0),GREEN,.3);add(slab(-.095,.095,.19,.014,.012,.283,0,.003),IRON,.55);
 for(const a of[.785,2.356,3.927,5.498])add(box(.07,.0012,.010,.0,0,0).translate(.062,0,0).rotateY(a).translate(0,.2968,0),BLACK,.1);
 add(box(.125,.017,.085,.012,.2975,.008),WOOD,.1);for(const[x,z,r]of[[-.022,.030,.005],[.040,-.016,.004],[.052,.030,.003]])add(cyl(r,r,.0008,x,.3143,z,10),BLACK,0);
 add(cyl(.008,.008,.05,0,0,0,12).rotateX(-Math.PI/2).translate(back,.262,-.045),STEEL,.7);add(new T.BoxGeometry(.012,.075,.008).translate(back,.285,-.099),IRON,.5);add(cyl(.008,.009,.032,0,0,0,12).rotateX(-Math.PI/2).translate(back,.318,-.100),BLACK,.3);
 add(cyl(.005,.005,.085,0,0,0,10).rotateX(Math.PI/2).translate(back-.03,.245,.030),STEEL,.7);
 // head: a casting with the quill under it, the front plate, the switch
 add(slab(back-.05,.055,.135,.165,.045,.475),GREEN,.4);add(cyl(.036,.040,.032,0,.445,0),GREEN,.4);add(cyl(.022,.022,.045,0,.412,0),STEEL,.8);
 add(turn([[.0001,.349],[.010,.349],[.017,.362],[.0225,.368],[.0225,.388],[.0235,.389],[.0235,.404],[.016,.412],[.0001,.413]],0,0),STEEL,.7);for(let i=0;i<14;i++)add(box(.0012,.013,.0022,.0235,0,0).rotateY(i/14*6.283).translate(0,.390,0),BLACK,.2);
 add(cyl(.0006,.0028,.036,0,.316,0,8),IRON,.6); // the bit, just over the wood
 add(box(.004,.085,.088,.056,.515,0),BLACK,.3);add(box(.0015,.018,.066,.0585,.572,0),CREAM,.2);add(box(.010,.030,.022,.060,.524,.018),RED,.4);add(cyl(.009,.008,.008,0,0,0,16).rotateZ(-Math.PI/2).translate(.058,.540,-.022),[52,122,70],.4);
 // depth stop beside the quill
 add(cyl(.0035,.0035,.13,.035,.385,.046,10),STEEL,.7);add(cyl(.008,.008,.007,.035,.47,.046,10),BLACK,.3);add(slab(-.01,.045,.022,.008,.008,.40,.040,.002),IRON,.5);
 // feed: hub and three spokes with knobs, on the right of whoever stands there
 add(cyl(.024,.021,.036,0,0,0).rotateX(-Math.PI/2).translate(-.012,.522,-.066),IRON,.5);add(cyl(.013,.011,.014,0,0,0).rotateX(-Math.PI/2).translate(-.012,.522,-.102),STEEL,.7);
 for(let i=0;i<3;i++){const a=.5+i*2.094,c=Math.cos(a),s=Math.sin(a),e=new T.Vector3(c*.115,s*.115,-.034),m=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),e.clone().normalize()),o=[-.012,.522,-.090];add(cyl(.0045,.0045,e.length(),0,0,0,10).applyQuaternion(m).translate(...o),STEEL,.8);add(new T.SphereGeometry(.0125,16,12).translate(o[0]+e.x,o[1]+e.y,o[2]+e.z),BLACK,.5)}
 // the belt cover on top, with its seam, latch and plate, and the motor that hangs behind the column
 add(slab(back-.115,.07,.155,.085,.07,.645,0,.012),GREEN,.45);add(slab(back-.116,.071,.157,.003,.071,.668,0,.001),BLACK,.1);add(box(.012,.022,.018,.070,.660,0),STEEL,.6);add(turn([[.0001,.742],[.016,.740],[.018,.730]],0,0),BLACK,.3);add(box(.07,.032,.0015,-.05,.688,-.0785),CREAM,.2);
 add(turn([[.0001,.470],[.040,.470],[.050,.478],[.052,.49],[.052,.60],[.050,.615],[.040,.625],[.02,.645]],back-.105,0),IRON,.35);for(let i=0;i<20;i++)add(box(.003,.10,.0035,.0525,.495,0).rotateY(i/20*6.283).translate(back-.105,0,0),IRON,.3,.8);add(box(.05,.05,.03,back-.105,.525,.058),BLACK,.2);
 // cord: down behind the head, over the bench to the first outlet
 const o=OUTLET.map((v,i)=>v-AT[i]);add(tube([[back-.105,.53,.073],[back-.10,.40,.095],[back-.07,.14,.115],[back-.03,.012,.145],[.0,.008,.20],[.05,.02,.245],[o[0],.10,o[2]-.05],[o[0],o[1],o[2]-.022]],.0035,60),BLACK,.25);add(box(.024,.026,.024,o[0],o[1]-.013,o[2]-.011),BLACK,.3);
 const g=new T.BufferGeometry(),B=(k,a)=>g.setAttribute(k,new T.BufferAttribute(new Uint8Array(a.map(v=>Math.max(0,Math.min(255,v)))),4,true));g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));B('col',C);B('lit',L);B('more',M);g.computeBoundingSphere();
 const m=new T.Mesh(g,mat),soft=new T.Mesh(new T.PlaneGeometry(.50,.38).rotateX(-Math.PI/2).translate(AT[0]-.06,AT[1]+.0015,AT[2]),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){vec2 d=max(abs(q)-vec2(.55,.42),0.)/vec2(.45,.58);gl_FragColor=vec4(0.,0.,0.,.5*pow(max(0.,1.-length(d)),2.));}'}));
 soft.renderOrder=1;for(const o of[m,soft]){o.matrixAutoUpdate=false;scene.add(o)}return{mesh:m,tris:P.length/9}}
