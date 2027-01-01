// The cloth of the cushions: branching corals on cream linen, in the style of an upholstery fabric that Justine picked (31 December 2026).
// The pattern is grown here, twig by twig, and is not a copy of that fabric. One piece of it covers SIZE meters and repeats without a seam.
export const SIZE=.82,CLOTH=[[25,113,111]]; // and the color in the boat file that is a coral cushion: settee, saloon chair and the mattresses, which get a plain blue instead
const PLAIN=[53,65,78],GRAY=[92,93,97]; // the canting helm's seat is plain dark gray (Justine, 31 December 2026)
const N=1024,GROUND='#e9e3d5';
// two tones each, the darker one for some of the branches; line: drawn in outline only
const INK={navy:['#90a1d0','#4d5e93'],teal:['#75adb8','#3f7585'],sage:['#b3c3b6','#758f7e'],coal:['#9c9790','#645f5b'],sand:['#c4bbb1','#a89e95'],line:['#4a4340','#4a4340']};
// the saloon's own: the same corals, light on a darker, muted blue (Justine, 1 January 2027; the shades were left to the page)
const SALOON={ground:'#596a7b',ink:{navy:['#93a5c2','#a9b8d0'],teal:['#86afb5','#9cc2c5'],sage:['#a9bcab','#c0d0bf'],coal:['#37434f','#424f5c'],sand:['#c6bcac','#d5ccbc'],line:['#d3d4cd','#d3d4cd']}};
// kind, where its foot is on the piece (0 to 1), how tall, which way it leans, how thick its twigs are
const PLAN=[['sand',.56,.30,.17,.05,.8],['sand',.05,.17,.16,-.05,.8],['sand',.57,.86,.17,-.05,.8],['navy',.27,.36,.25,-.05,1.],['teal',.80,.42,.28,.05,1.05],['sage',.80,.72,.23,-.06,.95],['coal',.09,.68,.23,.08,1.],['line',.46,.63,.27,.03,1.],['navy',.32,.97,.25,.06,1.05],['coal',.62,1.09,.22,-.05,1.],['teal',.02,1.02,.24,-.03,1.]];
function grow(r,tall,lean,thick){ // a fan of twigs, all growing at once, which keep clear of each other
 const w=tall*.058*thick,st=w*.42,all=[],twigs=[],gap=w*1.62;
 const twig=(x,y,a,d,mum)=>{const t={p:[[x,y]],x,y,a,home:a,d,mum,w:w*(1.12-d*.07),n:0,ph:r()*6.3,fr:.17+r()*.12,amp:.16+r()*.16,next:d?7+r()*6:5+r()*3,side:r()<.5?-1:1,live:true,dark:r()<(d?.36:.5)};twigs.push(t);return t};
 const free=(X,Y,t)=>{for(const[a,b,o]of all){if(o===t)continue;const n=o===t.mum||!o.d&&!t.d?t.n:o.mum===t?o.n:9,g=gap*Math.min(1,n/8.5);if((a-X)**2+(b-Y)**2<g*g)return false}return true}; // less strict where two have just parted
 const foot=[-1.02,-.38,.3,.98].map(a=>twig((a>0?1:-1)*w*.18,0,a*1.0+lean+(r()-.5)*.24,0,null));foot.forEach(t=>{t.mum=foot[0]===t?null:foot[0]});
 for(let k=0;k<110;k++)for(const t of[...twigs]){if(!t.live)continue;t.n++;
  const up=(lean+(t.home-lean)*.72),a=t.a=t.home+(up-t.home)*Math.min(1,t.n/26)+Math.sin(t.n*t.fr+t.ph)*t.amp*Math.min(1,t.n/4),X=t.x+Math.sin(a)*st,Y=t.y-Math.cos(a)*st,edge=(X/(tall*.98))**2+(Y/tall)**2;
  if(edge>1||Y>w*.6||!free(X,Y,t)){t.live=false;continue}t.x=X;t.y=Y;t.p.push([X,Y]);all.push([X,Y,t,t.n]);
  if(t.n>t.next&&t.d<4&&edge<.86){const s=t.side;t.side=-s;t.next=t.n+6+r()*6;twig(X,Y,a+s*(.62+r()*.38),t.d+1,t)}}
 return twigs.filter(t=>t.p.length>4)}
function stroke(g,t,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();const p=t.p;g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p[p.length-1]);g.stroke()}
export function paint(c,saloon){const ground=saloon?SALOON.ground:GROUND,ink=saloon?SALOON.ink:INK;const g=c.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;c.width=c.height=N;g.fillStyle=ground;g.fillRect(0,0,N,N);
 const o=document.createElement('canvas'),k=o.getContext('2d');
 for(const[kind,fx,fy,tall,lean,thick]of PLAN){const h=tall*N,R=Math.ceil(h*1.3);o.width=R*2;o.height=Math.ceil(R*1.2);const oy=R*1.05;k.setTransform(1,0,0,1,R,oy);k.lineCap=k.lineJoin='round';const T=grow(r,h,lean,thick),[a,b]=ink[kind];
  if(kind==='line'){for(const t of T)stroke(k,t,t.w+5,a);k.globalCompositeOperation='destination-out';for(const t of T)stroke(k,t,t.w-1,'#000')}
  else{for(const t of T)stroke(k,t,t.w,a);for(const t of T)if(t.dark)stroke(k,t,t.w*.86,b)}
  // thread shows through the print
  k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='destination-out';k.fillStyle='rgba(0,0,0,.38)';for(let i=0;i<o.width*o.height/(kind==='line'?60:26);i++)k.fillRect(r()*o.width|0,r()*o.height|0,1+(r()*2.4|0),1);
  g.globalCompositeOperation=saloon?'source-over':'multiply';g.globalAlpha=.94;for(const x of[-1,0,1])for(const y of[-1,0,1]){const X=(fx+x)*N-R,Y=(fy+y)*N-oy;if(X<N&&Y<N&&X+o.width>0&&Y+o.height>0)g.drawImage(o,X,Y)}}
 // the weave: ribs across, and threads a little lighter or darker than the next
 g.globalCompositeOperation='source-over';g.globalAlpha=1;for(let y=0;y<N;y+=4){g.fillStyle=`rgba(70,55,35,${.05+r()*.05})`;g.fillRect(0,y,N,1);for(let i=0;i<9;i++){g.fillStyle=r()<.5?'rgba(255,255,250,.10)':'rgba(80,65,45,.07)';const x=r()*N,l=30+r()*120;g.fillRect(x,y+1,l,2);g.fillRect(x-N,y+1,l,2)}}}
// the two mattresses in the sleeping cabin: one plain blue, woven but without a pattern (Justine, 1 January 2027; the shade was left to the page)
export const MATTRESS='#6f8cab',BERTHS=2.4; // everything of that cloth forward of z 2.4 is a mattress
export function weave(c){const g=c.getContext('2d');let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,n=c.width=c.height=256;g.fillStyle=MATTRESS;g.fillRect(0,0,n,n);for(let i=0;i<n;i+=2){g.fillStyle=`rgba(20,30,50,${.03+r()*.05})`;g.fillRect(0,i,n,1);g.fillStyle=`rgba(235,242,255,${.02+r()*.05})`;g.fillRect(i,0,1,n)}}
// cut the cushions out of a piece of the boat: they stay in the same mesh, with a cloth of their own. mat: (up) => material (third argument: 'berth' or 'saloon'), up the way the corals grow on a level cushion
export function cover(o,mat){const g=o.geometry,c=g.attributes.col?.array,p=g.attributes.position.array,ix=g.index?.array;if(!c||!ix)return;for(let i=0;i<c.length;i+=4)if(c[i]===PLAIN[0]&&c[i+1]===PLAIN[1]&&c[i+2]===PLAIN[2]){c[i]=GRAY[0];c[i+1]=GRAY[1];c[i+2]=GRAY[2]}
 const on=new Uint8Array(c.length/4);let n=0;
 for(let i=0;i<on.length;i++)for(const q of CLOTH)if(c[i*4]===q[0]&&c[i*4+1]===q[1]&&c[i*4+2]===q[2]){on[i]=1;n++}if(!n)return;
 const a=[],b=[];for(let i=0;i<ix.length;i+=3)(on[ix[i]]?b:a).push(ix[i],ix[i+1],ix[i+2]);
 let y=0,z=9;for(let i=0;i<on.length;i++)if(on[i]){y+=p[i*3+1]/n;z=Math.min(z,p[i*3+2])}const m=[0,0,0,0,0,0];for(let i=0;i<on.length;i++)if(on[i]){const k=p[i*3+1]>y?0:3;m[k]+=p[i*3];m[k+1]+=p[i*3+2];m[k+2]++}
 const X=m[0]/(m[2]||1)-m[3]/(m[5]||1),Z=m[1]/(m[2]||1)-m[4]/(m[5]||1),up=Math.hypot(X,Z)<.05?[0,1]:Math.abs(X)>Math.abs(Z)?[Math.sign(X),0]:[0,Math.sign(Z)]; // toward the back rest
 ix.set(a);ix.set(b,a.length);g.addGroup(0,a.length,0);g.addGroup(a.length,b.length,1);o.material=[o.material,mat(up,false,z>BERTHS?'berth':'saloon')];return up}
// the same light as the rest of her (VS, from index.html), the cloth laid on from three sides
// loose: a pillow, whose corals go with the cloth as it lies flat (attributes rest and restN), not with the place where it lies now
export const clothVS=(VS,loose)=>VS.replace(/col\.rgb/g,'vec3(1.)').replace('void main(){',(loose?'attribute vec3 rest,restN;':'')+'varying vec3 cp,cn;void main(){'+(loose?'cp=rest;cn=restN;':'cp=position;cn=normal;'));
export const CLOTH_FS=`varying vec3 cp,cn;uniform vec2 up;vec3 cloth(sampler2D m){vec3 w=pow(abs(normalize(cn)),vec3(8.));w/=w.x+w.y+w.z;vec3 p=cp/${SIZE.toFixed(3)};return texture2D(m,vec2(p.z*sign(cn.x),p.y)).rgb*w.x+texture2D(m,vec2(dot(p.xz,vec2(up.y,-up.x)),dot(p.xz,up))).rgb*w.y+texture2D(m,vec2(-p.x*sign(cn.z),p.y)).rgb*w.z;}`;
