// The other boats and the cars, ready made: boats.bin comes from tools/make_boats.mjs, where their shapes are. Each has three levels of detail: 0 close by, 1 a stone's throw off, 2 far away.
import * as T from 'three';
// under: the same boat with her fenders aboard, for boats under way.
// Shapes are kept as craft.js keeps them: x in beams, y in tenths of the length, z in lengths, so that one shape serves boats of many sizes. oc: how much sky a corner does not see, and how much it shines
export async function loadBoats(unpack){const buf=await fetch('boats.bin').then(r=>{if(!r.ok)throw Error('no boats');return r.blob()}).then(unpack),n=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,M={};
 for(const h of H.models){const p=new Int16Array(buf,o+h.p,h.n*4),q=new Int8Array(buf,o+h.nn,h.n*4),c=new Uint8Array(buf,o+h.c,h.n*4),x=new Uint8Array(buf,o+h.x,h.n*2),S=[h.W,h.L*.1,h.L],P=new Float32Array(h.n*3),N=new Float32Array(h.n*3),C=new Float32Array(h.n*3),E=new Float32Array(h.n*2);
  for(let i=0;i<h.n;i++){for(let j=0;j<3;j++){P[i*3+j]=p[i*4+j]/1000/S[j];N[i*3+j]=q[i*4+j]/127*S[j];C[i*3+j]=c[i*4+3]?0:(c[i*4+j]/255)**2}if(c[i*4+3])C[i*3]=c[i*4]===2?-4:-1;E[i*2]=1-x[i*2]/255;E[i*2+1]=x[i*2+1]/255}
  const g=new T.BufferGeometry(),ix=new Uint16Array(buf,o+h.t,h.i),off=[];if(h.d<2)for(let i=0;i<h.i;i+=3)if(!p[ix[i]*4+3])off.push(ix[i],ix[i+1],ix[i+2]);for(const[k,a,w]of[['position',P,3],['nm',N,3],['tc',C,3],['oc',E,2]])g.setAttribute(k,new T.BufferAttribute(a,w));g.setIndex(new T.BufferAttribute(ix,1));g.userData={len:h.L,beam:h.W};if(off.length&&off.length<h.i){const b=g.userData.under=new T.BufferGeometry();for(const k in g.attributes)b.setAttribute(k,g.attributes[k]);b.setIndex(off)}(M[h.name]=M[h.name]||[])[h.d]=g}
 return M}
export const triangles=g=>(g.index?g.index.count:g.attributes.position.count)/3;
// light on paint, glass and cloth: the sky and the water mirrored in what shines, the sun in it, less light in the corners. e: 1 - the sky it sees, and the shine. Needs PIC, sun
export const PAINT=`vec3 paint(vec3 c,vec3 n,vec3 v,vec2 e){vec3 V=normalize(v),r=reflect(V,n);float a=1.-e.x,s=e.y,f=smoothstep(.12,.55,a);vec3 L=amb*.74*a*(.88+.20*n.y)+key*.64*max(0.,dot(n,sun))*f;float g=step(.95,s),F=(mix(.035,.09,g)+mix(.55,.91,g)*pow(1.-max(0.,-dot(V,n)),5.))*s;
vec3 m=photo(vec3(r.x,abs(r.y)+.02,r.z),0.)*mix(.42,.95,smoothstep(-.10,.10,r.y));return c*L*(1.-F)+m*F*(.35+.65*a)+key*F*f*8.*pow(max(0.,dot(r,sun)),mix(90.,500.,s));}`;
// the cloth of covers, hoods and awnings: which color, from a number of the boat's own
export const CLOTHS=`vec3 cover(float h){vec3 c=vec3(.24,.035,.045);if(h<.88)c=vec3(.17,.175,.18);if(h<.76)c=vec3(.04,.10,.075);if(h<.62)c=vec3(.42,.38,.29);if(h<.42)c=vec3(.045,.075,.165);return c;}`;
