// Shadows from the sun and the moon: her masts, booms, sails and house on herself, on the water and on the docks, and the sun that
// comes in through the windows. She is drawn once more as seen from the sun, depth only, and everything asks that picture whether
// anything stands in the way. It is in her own axes, so it follows as she turns and heels. Only she casts shadows.
import * as T from 'three';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const LEVELS=[['none',0,1],['less',1024,3],['full',2048,2]]; // name, size of the picture, and in a headset every how many frames it is drawn. On a screen every frame
// c: place in the picture. r: how soft, in points of the picture
export const SHADE=`uniform highp sampler2DShadow sh;uniform float shOn,shPx;float shade(vec3 c,float r){if(shOn<=0.||c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 1.;c.z=clamp(c.z,0.,.9999);vec2 a=vec2(r,r*.4)*shPx,b=vec2(-a.y,a.x);
return mix(1.,.25*(texture(sh,vec3(c.xy+a,c.z))+texture(sh,vec3(c.xy-a,c.z))+texture(sh,vec3(c.xy+b,c.z))+texture(sh,vec3(c.xy-b,c.z))),shOn);}
`;
export function makeShade({U}){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),mat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}),items=[],box=new T.Box3(),P=V3(),s=V3(),x=V3(),y=V3(),m=new T.Matrix4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 // something to ask before the first picture is made, and when shadows are off
 const blank=new T.DepthTexture(1,1,T.UnsignedIntType);blank.compareFunction=T.LessEqualCompare;blank.minFilter=blank.magFilter=T.LinearFilter;blank.needsUpdate=true;U.sh.value=blank;
 let rt=null,level=2,n=0,on=false,draws=0;scene.matrixWorldAutoUpdate=false;cam.matrixAutoUpdate=false;
 function size(){rt?.dispose();rt?.depthTexture.dispose();rt=null;const w=LEVELS[level][1];if(!w){U.sh.value=blank;U.shOn.value=0;return}
  const d=new T.DepthTexture(w,w,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;rt=new T.WebGLRenderTarget(w,w,{depthTexture:d,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});U.sh.value=blank;U.shOn.value=0;U.shPx.value=1/w;n=0}
 const api={set:0,get level(){return level},set level(v){level=Math.max(0,Math.min(2,v));size()},get name(){return LEVELS[level][0]},get draws(){return draws},get ready(){return on},get tris(){return items.reduce((a,q)=>a+q.o.geometry.index.count/3,0)},
  // g: a shape in her axes. from: the part it moves with, if it moves
  add(g,from){const o=new T.Mesh(g,mat);o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;o.frustumCulled=false;scene.add(o);items.push({o,from})},
  open(b){box.copy(b);on=true;size()},
  // sun: which way the light comes from, in her axes
  draw(R,sun,dt){if(!on||!rt)return;const k=U.key.value;if(k.x+k.y+k.z<.03){n=0;return}U.shOn.value=Math.min(1,U.shOn.value+dt);if(n++%(R.xr.isPresenting?LEVELS[level][2]:1))return;
   s.copy(sun).normalize();y.set(0,1,0);if(Math.abs(s.y)>.8)y.set(0,0,1);x.crossVectors(y,s).normalize();y.crossVectors(s,x);
   let a=[9e9,9e9,9e9],b=[-9e9,-9e9,-9e9];for(let i=0;i<8;i++){P.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z);[x,y,s].forEach((v,j)=>{const d=P.dot(v);a[j]=Math.min(a[j],d);b[j]=Math.max(b[j],d)})}
   cam.left=a[0];cam.right=b[0];cam.bottom=a[1];cam.top=b[1];cam.near=0;cam.far=b[2]-a[2]+.2;cam.updateProjectionMatrix();cam.matrixWorld.makeBasis(x,y,s).setPosition(P.copy(s).multiplyScalar(b[2]+.1));cam.matrixWorldInverse.copy(cam.matrixWorld).invert();cam.matrixWorldAutoUpdate=false;
   U.shM.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
   for(const{o,from}of items)if(from){o.visible=from.visible;o.matrixWorld.copy(from.matrixWorld)}
   const was=R.getRenderTarget(),xr=R.xr.enabled;R.xr.enabled=false;R.setRenderTarget(rt);R.clear();R.render(scene,cam);R.setRenderTarget(was);R.xr.enabled=xr;U.sh.value=rt.depthTexture;draws++}};
 // how high she reaches at every spot, seen from straight above: rain and snow stop there
 let top=null;api.above=R=>{if(!on||!items.length)return null;if(!top){const hm=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float y;void main(){vec4 p=modelMatrix*vec4(position,1.);y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}'});top={hm,c:new T.OrthographicCamera(-1,1,1,-1,0,1),rt:new T.WebGLRenderTarget(192,768,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false}),area:new T.Vector4(),clear:new T.Color()};top.map=top.rt.texture;top.c.matrixAutoUpdate=false;top.c.matrixWorldAutoUpdate=false}
  const c=top.c,b=box;top.area.set(b.min.x,b.min.z,b.max.x-b.min.x,b.max.z-b.min.z);c.left=b.min.x;c.right=b.max.x;c.bottom=b.min.z;c.top=b.max.z;c.near=0;c.far=b.max.y-b.min.y+1;c.updateProjectionMatrix();x.set(1,0,0);y.set(0,0,1);s.set(0,1,0);
  // looking down with z up the picture would turn x round, so the picture is made mirrored, which two-sided surfaces do not mind
  c.matrixWorld.makeBasis(x,y,s).setPosition(0,b.max.y+.5,0);c.matrixWorldInverse.set(1,0,0,0,0,0,1,0,0,1,0,-b.max.y-.5,0,0,0,1);
  for(const{o,from}of items)if(from){o.visible=from.visible;o.matrixWorld.copy(from.matrixWorld)}
  const was=R.getRenderTarget(),xr=R.xr.enabled,a=R.getClearAlpha();R.getClearColor(top.clear);R.xr.enabled=false;scene.overrideMaterial=top.hm;R.setRenderTarget(top.rt);R.setClearColor(0x000000,0);R.clear();R.render(scene,c);R.setRenderTarget(was);R.setClearColor(top.clear,a);scene.overrideMaterial=null;R.xr.enabled=xr;return top};
 return api}
