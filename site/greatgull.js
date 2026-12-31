// Great Gull Island: what is left of Fort Michie, among the terns. The two gun batteries, the watchtower, and the brick headquarters of the bird station with the two houses beside it.
// Footprints: the public USGS aerial photograph and OpenStreetMap contributors (ODbL). Heights of the ground and of the concrete: the public elevation data. The look: public photographs of 2010 to 2017.
// Guesses: the height of the tower (counted in its floors), what the two houses look like, the inner walls of Battery Palmer, where the watching stands are.
// Drawn by lighthouse.js. Seen from the south: x is east, z south, heights above the chart's zero. The tables are in pixels of the photograph, .4514 m each.
import {craft} from './craft.js';
import {turn,disc,win,TRIM} from './lighthouse.js';
import {block} from './plum.js';
const CONC=[.60,.58,.52],TOP=[.68,.67,.62],SHADE=[.47,.45,.38],BRICK=[.46,.21,.16],SHINGLE=[.34,.35,.37],LEDGE=[.55,.54,.50],WHITE=[.86,.86,.83],WOOD=[.60,.57,.50],HOLE=[.07,.07,.07],POND=[.22,.26,.16],ROOFS=[.55,.55,.57];
export const TOWN=[['Fortmichie',-32046.4,29657.4,0,[0,-1]],['Batterydavis',-32320.7,29815,0,[0,-1]]];
export const FAR=['Fortmichie','Batterydavis'];
const M=.4514,mid=(u,v)=>[(u-1300)*M,(v-850)*M],dav=(u,v)=>[(u-1905)*M,(v-500)*M];
// a flat surface between two outlines with the same number of corners, and the walls down from it on both sides
const shell=(o,A,B,top,ya,yb,k,kt)=>A.forEach((a,i)=>{const n=(i+1)%A.length,b=A[n],c=B[n],d=B[i];o.quad([a[0],top,a[1]],[b[0],top,b[1]],[c[0],top,c[1]],[d[0],top,d[1]],kt);o.quad([a[0],ya,a[1]],[b[0],ya,b[1]],[b[0],top,b[1]],[a[0],top,a[1]],k);o.quad([d[0],yb,d[1]],[c[0],yb,c[1]],[c[0],top,c[1]],[d[0],top,d[1]],SHADE)});
// a stand of boards on four legs, for watching birds
const stand=(o,[x,z],y,h=2.6)=>{for(const a of[-1,1])for(const b of[-1,1])o.bar([x+a*1.1,y-.4,z+b*1.1],[x+a*.75,y+h,z+b*.75],.06,WOOD,4);o.box(x,y+h,z,1.9,.12,1.9,WOOD);for(const f of[.45,.9]){for(const g of[-1,1]){o.bar([x-.9,y+h+f,z+g*.9],[x+.9,y+h+f,z+g*.9],.04,WOOD,3);o.bar([x+g*.9,y+h+f,z-.9],[x+g*.9,y+h+f,z+.9],.04,WOOD,3)}}for(const a of[-1,1])for(const b of[-1,1])o.bar([x+a*.9,y+h,z+b*.9],[x+a*.9,y+h+1,z+b*.9],.05,WOOD,3)};
export const DRAW={
 // the open emplacement of the 16 inch gun of 1923: a court with high walls, steps around a round pit with green water, and the roof of the magazines behind it
 Batterydavis(L){const c=craft(1,1,10),o=craft(1,1,10),top=10.7,fl=4.0;
  const A=[[1893,446],[1958,456],[1984,467],[1996,494],[1987,524],[1947,554],[1893,544]].map(q=>dav(...q)),B=[[1903,464],[1950,468],[1970,476],[1979,496],[1973,515],[1941,540],[1903,530]].map(q=>dav(...q));shell(c,A,B,top,1,fl-1.5,CONC,TOP);
  block(c,[[1821,443],[1894,446],[1894,544],[1828,534],[1813,522]].map(q=>dav(...q)),top,CONC,TOP,1);
  block(o,B,fl,LEDGE,LEDGE,fl-1);{const[x,z]=dav(1950,502);for(let i=0;i<4;i++)turn(o,[[fl+.01+i*.03,9.4-i*.7],[fl+.25-i*.03,9.3-i*.7]],i%2?SHADE:LEDGE,24,x,z);disc(o,fl+.38,7.1,[.36,.20,.13],24,x,z);disc(o,fl+.42,6.7,POND,24,x,z)}
  // the mouths of the magazines at the back of the court
  for(const v of[476,520]){const[x,z]=dav(1903,v);o.quad([x+.05,fl+.3,z-1.3],[x+.05,fl+.3,z+1.3],[x+.05,fl+3.4,z+1.3],[x+.05,fl+3.4,z-1.3],HOLE)}
  // grass on the roof
  for(const[a,b,e,f]of[[1836,466,1848,512],[1862,458,1880,528]])block(o,[[a,b],[e,b],[e,f],[a,f]].map(q=>dav(...q)),top+.02,[.38,.42,.22],[.38,.42,.22],top);
  // what is left of Battery North and the small block with a wide roof
  block(c,[[1617,477],[1642,474],[1645,486],[1660,485],[1676,481],[1684,496],[1672,514],[1660,521],[1606,506]].map(q=>dav(...q)),8.2,CONC,TOP,3);{const[x,z]=dav(1701,505);c.box(x,6,z,5.4,4.3,5.4,CONC);o.box(x,10.3,z,7.2,.35,7.2,TOP);for(const g of[-1,1]){o.box(x,9.2,z+g*2.72,4.4,.7,.06,HOLE);o.box(x+g*2.72,9.2,z,.06,.7,4.4,HOLE)}}
  block(c,[[1793,482],[1804,479],[1807,489],[1797,493]].map(q=>dav(...q)),10.4,CONC,TOP,5);
  for(const[u,v,y]of[[1845,590,5],[1760,572,6],[2020,535,5.2],[2032,470,5],[1990,575,5]])stand(o,dav(u,v),y);
  L.push([c.done(),7]);L.push([o.done()])},
 Fortmichie(L){const c=craft(1,1,10),o=craft(1,1,10),b=craft(1,1,10),P=(...a)=>a.map(q=>mid(...q));
  // Battery Palmer, two guns that looked east: a long bank of concrete with two open floors toward the inside of the island
  const T=11.6,F=9.7;block(c,P([1364,736],[1409,736],[1409,790],[1364,790]),T,CONC,TOP,4);block(c,P([1409,736],[1421,742],[1421,898],[1409,904]),T+.3,CONC,TOP,5);block(c,P([1362,836],[1409,836],[1409,862],[1362,862]),T,CONC,TOP,4);block(c,P([1409,896],[1416,906],[1382,926],[1372,920]),T,CONC,TOP,4);
  for(const[a,e]of[[790,836],[862,910]])block(c,P([1364,a],[1409,a],[1409,e-(a>800?8:0)],[1370,e]),F,SHADE,LEDGE,4);{const[x,z]=mid(1396,803);o.box(x,F,z,5,1.5,6,CONC,[.35,.33,.28])}
  for(const v of[742,752,762,772,782,842,850,857]){const[x,z]=mid(1363,v);o.quad([x+.35,8.1,z+.6],[x+.35,8.1,z-.6],[x+.35,9.9,z-.6],[x+.35,9.9,z+.6],HOLE)}
  // the headquarters: brick, one floor, a low gray roof with sloping ends, a chimney
  {const[x,z]=mid(1322,848),y=3.7,h=3.6,a=5,d=7.2;b.box(x,y-1.5,z,2*a,h+1.5,2*d,BRICK,BRICK);const e=y+h,A=a+.45,D=d+.45,r=e+1.5;o.box(x,e-.12,z,2*A,.16,2*D,TRIM);o.quad([x-A,e,z+D],[x-A,e,z-D],[x,r,z-2.6],[x,r,z+2.6],SHINGLE).quad([x+A,e,z-D],[x+A,e,z+D],[x,r,z+2.6],[x,r,z-2.6],SHINGLE).tri([x-A,e,z-D],[x+A,e,z-D],[x,r,z-2.6],SHINGLE).tri([x+A,e,z+D],[x-A,e,z+D],[x,r,z+2.6],SHINGLE);
   for(const g of[-1,1]){for(let i=0;i<6;i++)win(o,x+g*a,y+1.7,z-5.8+i*2.32,g,0,.9,i%3===1?2.3:1.8,WHITE);for(const s of[-2.4,2.4])win(o,x+s,y+1.7,z+g*d,0,g,.9,1.8,WHITE)}b.box(x+3.4,e,z-3,.8,2.7,.8,BRICK)}
  // the two houses west of it: white, one floor and a half
  for(const[u,v,y]of[[1220,809,3.4],[1230,860,3.7]]){const[x,z]=mid(u,v),k=Math.hypot(33,-22),d=[33/k,-22/k],n=[-d[1],d[0]],l=8.6,w=4.9,e=y+3.7,r=y+7.3,f=(t,s,Y)=>[x+d[0]*t+n[0]*s,Y,z+d[1]*t+n[1]*s];
   for(const g of[-1,1]){o.quad(f(-l,g*w,y-1.5),f(l,g*w,y-1.5),f(l,g*w,e),f(-l,g*w,e),WHITE);o.quad(f(-l-.3,g*(w+.4),e-.3),f(l+.3,g*(w+.4),e-.3),f(l+.3,0,r+.05),f(-l-.3,0,r+.05),ROOFS);o.quad(f(g*l,-w,y-1.5),f(g*l,w,y-1.5),f(g*l,w,e),f(g*l,-w,e),WHITE).tri(f(g*l,-w,e),f(g*l,w,e),f(g*l,0,r),WHITE);
    for(const t of[-6,-2.6,2.6,6]){const p=f(t,g*w,y+1.8);win(o,p[0],p[1],p[2],n[0]*g,n[1]*g,.95,1.6)}for(const s of[-2.4,2.4]){const p=f(g*l,s,y+1.8);win(o,p[0],p[1],p[2],d[0]*g,d[1]*g,.9,1.6)}{const p=f(g*l,0,y+4.9);win(o,p[0],p[1],p[2],d[0]*g,d[1]*g,.9,1.4)}}
   const p=f(1.5,0,r-.6);b.box(p[0],p[1],p[2],.8,1.7,.8,BRICK)}
  // the watchtower: four floors of concrete, two bands of open slits, a flat roof that sticks out
  {const[x,z]=mid(1263,925),y=7.6,a=2.7;c.box(x,y-2,z,2*a,8.0,2*a,CONC);c.box(x,y+6.45,z,2*a+.1,2.1,2*a+.1,CONC);c.box(x,y+9.05,z,2*a+1.3,.32,2*a+1.3,CONC,TOP);for(const v of[6.0,8.55])c.box(x,y+v,z,2*a-.7,.5,2*a-.7,HOLE);for(const v of[6.0,8.55])for(const s of[-1,-.33,.33,1])for(const g of[-1,1]){o.bar([x+s*(a-.12),y+v,z+g*(a-.12)],[x+s*(a-.12),y+v+.5,z+g*(a-.12)],.09,TOP,4);o.bar([x+g*(a-.12),y+v,z+s*(a-.12)],[x+g*(a-.12),y+v+.5,z+s*(a-.12)],.09,TOP,4)}
   for(const[nx,nz]of[[1,0],[0,1],[-1,0],[0,-1]])o.quad([x+nx*2.73-nz*.9,y+3.2,z+nz*2.73+nx*.9],[x+nx*2.73+nz*.1,y+3.2,z+nz*2.73-nx*.1],[x+nx*2.73+nz*.1,y+5,z+nz*2.73-nx*.1],[x+nx*2.73-nz*.9,y+5,z+nz*2.73+nx*.9],HOLE);o.bar([x,y+9.3,z],[x,y+13,z],.04,LEDGE,4);c.box(x+.6,y-1.5,z+6.5,4,3.6,3.6,CONC,TOP)}
  // the shed at the dock, and stumps of walls
  {const[x,z]=mid(1238,694);o.box(x,2.5,z,6,2.9,5.5,WOOD,ROOFS)}for(const[u,v,w,d,h]of[[1258,985,8,13,8.4],[1182,1010,4,12,7],[1050,948,9,8,4.6],[1110,931,9,7,5.4],[1314,968,9,14,9],[781,1174,9,14,5]]){const[x,z]=mid(u,v);c.box(x,h-4,z,w,4,d,CONC,TOP)}
  for(const[u,v,y]of[[1180,900,5],[1000,1000,5]])stand(o,mid(u,v),y);
  L.push([c.done(),7]);L.push([b.done(),5]);L.push([o.done()])}};
// everything OpenStreetMap has on the island
export const GONE=[[-32080,29690,480]];
