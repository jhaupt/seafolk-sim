// Cushions for the two benches on the aft deck (Justine, 31 December 2026): a flat one on each, big enough to sprawl on, and against each coaming two giant pillows, which are not fitted but lie as they were dropped.
// They are the page's own, not in the boat design yet: docs/FOR_THE_BOAT.md. Boat axes, meters. Sizes other than the bench and the coaming, which were measured in the boat file, are estimates.
const TOP=2.592,IN=.785,OUT=2.045,AFT=-6.17,FORE=-4.305,THICK=.105,RIM=2.885,cl=(x,a,b)=>x<a?a:x>b?b:x; // bench: its top, its edges, and the top of the coaming
export const SEAT=TOP+THICK;
// They are half as thick as at first, and low, so that the coamings and the winches on them stay clear (Justine, later the same day): they lie on the cushion with their upper edge propped on the coaming, and nothing of them goes past its inner edge.
// And two thirds as deep across the bench as they were then (Justine, 1 January 2027), which leaves more of the bench to sit on.
// each pillow: side, middle fore and aft, width, height, how fat, how far it is turned and tipped, where its foot is, how steep it starts and how steep it ends up against the coaming
const PILE=[[1,-5.70,.94,.47,.20,.10,.03,1.60,16,42],[1,-4.79,.90,.46,.21,-.14,-.05,1.615,13,46],[-1,-5.68,.92,.47,.21,-.12,.04,1.605,14,44],[-1,-4.76,.95,.455,.20,.14,-.03,1.62,17,40]];
const noise=(x,y,s)=>Math.sin(x*5.1+s)*Math.sin(y*4.3+s*1.7)+.5*Math.sin(x*11.3+y*6.1+s*2.9)+.3*Math.sin(x*7.7-y*13.1+s*.7);
export function makeLounge({T,scene,mat,shadow}){const out=[];
 // two skins on a grid, sewn together along the rim. f(u, v, 1 or -1) => where it is now, and where it lies in the flat cloth
 const skin=(nu,nv,f,shade)=>{const P=[],R=[],L=[],I=[],id=[];for(const s of[1,-1])for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const rim=!i||!j||i===nu||j===nv,k=(j*(nu+1)+i)+(s<0?(nu+1)*(nv+1):0);if(rim&&s<0){id[k]=id[j*(nu+1)+i];continue}id[k]=P.length/3;const[p,r]=f(i/nu*2-1,j/nv*2-1,s);P.push(...p);R.push(...r);L.push(...shade(p,s))}
  for(const s of[0,1])for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=s*(nu+1)*(nv+1)+j*(nu+1)+i,a=id[o],b=id[o+1],c=id[o+nu+1],d=id[o+nu+2];s?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry(),n=P.length/3,F=(k,a)=>g.setAttribute(k,new T.Float32BufferAttribute(a,3)),B=(k,a)=>g.setAttribute(k,new T.BufferAttribute(new Uint8Array(a),4,true));F('position',P);g.setIndex(I);
  const rest=new T.BufferGeometry();rest.setAttribute('position',new T.Float32BufferAttribute(R,3));rest.setIndex(I);rest.computeVertexNormals();g.setAttribute('rest',rest.attributes.position);g.setAttribute('restN',rest.attributes.normal);
  g.computeVertexNormals();B('lit',L);B('col',Array(n).fill([255,255,255,30]).flat());B('more',Array(n).fill(MORE).flat());g.computeBoundingSphere();const o=new T.Mesh(g,mat);o.matrixAutoUpdate=false;scene.add(o);out.push(o);return o};
 const MORE=[0,92,0,0]; // the light in the dodger reaches them
 for(const g of[1,-1]){const X=(OUT-IN)/2,Z=(FORE-AFT)/2,cx=g*(IN+OUT)/2,cz=(AFT+FORE)/2,r=.045,ease=(t,l)=>{const a=Math.abs(t),k=r/l;return Math.sign(t)*(a<.7?a/.7*(1-k):1-k+k*(a-.7)/.3)};
  skin(20,20,(u,v,s)=>{const x=ease(u,X)*X,z=ease(v,Z)*Z,e=Math.min(X-Math.abs(x),Z-Math.abs(z)),h=Math.sqrt(Math.max(0,1-(1-Math.min(1,e/r))**2)),y=s*THICK/2*h+(s>0?.010*(1-u*u)*(1-v*v)+.0025*noise(x*2,z*2,g+2)*h:0);return[[cx+x,TOP+THICK/2+y,cz+z],[x*g,y,z+g*.3]]},(p,s)=>[s>0?146:105,6,170,0])}
 PILE.forEach(([g,z0,W,H,D,turn,tip,foot,a0,a1],n)=>{
  // the way its middle goes, from its foot on the cushion up against the coaming and over it
  const way=[];{let x=foot,y=SEAT+D*.10;for(let i=0;i<=24;i++){way.push([x,y]);const a=(a0+(a1-a0)*Math.pow(i/24,1.3))*Math.PI/180;x+=Math.cos(a)*H/24;y+=Math.sin(a)*H/24}}
  skin(26,24,(u,v,s)=>{const pin=1-.085*(1-v*v)*Math.abs(u)**3,pin2=1-.10*(1-u*u)*Math.abs(v)**3,x=u*W/2*pin,t=v*pin2, // the corners stick out like ears
    fat=Math.pow((1-u**4)*(1-v**4),.62)*(1-.36*v-.14*v*v),fold=.017*noise(u*1.5,v*1.3,n*2.3+s)+.008*noise(u*3.4,v*3.1,n*1.3+s*2)*(1-.5*fat)+.012*Math.sin(u*10+v*4+n)*Math.abs(u*v)-.03*Math.exp(-((u*.9+v*.35-.1+.12*n)**2)*26)*(v>-.6?1:0)*(1+v)*.6,h=s*(D/2*fat)+fold*Math.min(1,fat*3),
    i=cl((t+1)*12,0,23.999),k=i|0,f=i-k,px=way[k][0]+(way[k+1][0]-way[k][0])*f,py=way[k][1]+(way[k+1][1]-way[k][1])*f,dx=way[k+1][0]-way[k][0],dy=way[k+1][1]-way[k][1],l=Math.hypot(dx,dy);
   let X=px-dy/l*h+tip*x*.5,Y=py+dx/l*h+tip*x*.9-.05*Math.abs(u)**2.4*(v+1)/2,Z=z0+x+turn*(t*H/2);X+=turn*x*.6;
   // it gives way where it lies on something
   if(X<OUT+.01||Y<RIM-.12)Y=Math.max(Y,SEAT+.002);if(X>OUT-.02)X=OUT-.02+.018*(1-Math.exp((OUT-.02-X)/.018));
   return[[g*X,Y,Z],[x+n*.37,t*H/2+n*.21,h]]},(p,s)=>{const a=cl((p[1]-SEAT)/.32,0,1);return[s>0?92+58*a:70+40*a,6,110+60*a,0]})});
 return{all:out,shade(s){for(const o of out)s.add(o.geometry,null)}}}
