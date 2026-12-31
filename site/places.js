// The places she can be moved to, as points on the chart (Justine, 31 December 2026: the list had become too long to read). Points that would lie on top of each other are one bigger point with their number in it; a click on that goes closer.
// Everything is in the chart's own pixels; size: how many of them make one on the screen. v: the view, {x, z, m}, x to the west, m meters to a pixel.
export function makePlaces(starts){
 const short=n=>n.split(',')[0],at=(q,W,H,v)=>[W/2-(q[1]-v.x)/v.m,H/2-(q[2]-v.z)/v.m],TOUCH=24;
 // which points are one at this scale. It does not depend on where the view is, so nothing jumps when the chart is pulled along
 const groups=(W,H,v,size=1)=>{const G=[];for(const q of starts){const[x,y]=at(q,W,H,v),g=G.find(g=>Math.hypot(g.x-x,g.y-y)<30*size);if(g){g.list.push(q);const n=g.list.length;g.x+=(x-g.x)/n;g.y+=(y-g.y)/n}else G.push({x,y,list:[q]})}for(const g of G)g.key=g.list.map(q=>q[0]).join('|');return G};
 const api={groups,short,
  pick(px,py,W,H,v,size=1){let b=null,d=TOUCH*size;for(const g of groups(W,H,v,size)){const e=Math.hypot(g.x-px,g.y-py)-(g.list.length>1?6*size:0);if(e<d){d=e;b=g}}return b},
  // a view that shows a group's places apart, or all places there are
  fit(list,W,H,v){const X=list.map(q=>q[1]),Z=list.map(q=>q[2]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z);return{x:(a+b)/2,z:(c+d)/2,m:Math.max(3,Math.min(v?v.m/2:1e9,Math.max((b-a)/(W*(v?.72:.86)),(d-c)/(H*(v?.62:.74)))))}},
  // hot: the key of the group pointed at. on: the place chosen. her: where she is; the point she is at has a red ring
  draw(c,W,H,v,size,hot,on,her){const hx=W/2-(her.x-v.x)/v.m,hy=H/2-(her.z-v.z)/v.m;const G=groups(W,H,v,size),f=n=>`${n*size}px system-ui,sans-serif`,box=[];c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.textAlign='center';c.textBaseline='middle';let up=null;
   const inside=g=>g.x>-20*size&&g.y>-20*size&&g.x<W+20*size&&g.y<H+20*size;
   for(const g of G){if(!inside(g))continue;const n=g.list.length,sel=on&&g.list.includes(on),h=g.key===hot;if(h)up=g;c.beginPath();c.arc(g.x,g.y,(n>1?13:9)*size*(h?1.2:1),0,7);c.fillStyle=sel?'#ff2999':h?'#ffc53d':'#e0962a';c.fill();c.lineWidth=2.5*size;c.strokeStyle='#14201f';c.stroke();if(Math.hypot(g.x-hx,g.y-hy)<17*size){c.beginPath();c.arc(g.x,g.y,(n>1?17:13)*size*(h?1.2:1),0,7);c.lineWidth=3*size;c.strokeStyle='#c8261c';c.stroke()}if(n>1){c.fillStyle='#14201f';c.font='700 '+f(14);c.fillText(n,g.x,g.y+size*.5)}else{c.beginPath();c.arc(g.x,g.y,3*size,0,7);c.fillStyle='#14201f';c.fill()}box.push([g.x-14*size,g.y-14*size,g.x+14*size,g.y+14*size])}
   // names beside the single points, where there is room
   c.font='700 '+f(13);for(const g of G){if(!inside(g)||g.list.length>1||g===up)continue;const s=short(g.list[0][0]),w=c.measureText(s).width;for(const[x,y]of[[g.x+19*size+w/2,g.y],[g.x-19*size-w/2,g.y],[g.x,g.y+25*size],[g.x,g.y-25*size]]){const b=[x-w/2-3*size,y-9*size,x+w/2+3*size,y+9*size];if(b[0]<0||b[2]>W||b[1]<0||b[3]>H||box.some(o=>o[0]<b[2]&&o[2]>b[0]&&o[1]<b[3]&&o[3]>b[1]))continue;box.push(b);c.lineWidth=4*size;c.strokeStyle='#fffdf4';c.strokeText(s,x,y);c.fillStyle='#14201f';c.fillText(s,x,y);break}}
   if(up){const L=up.list.length>9?[...up.list.slice(0,8).map(q=>q[0]),`and ${up.list.length-8} more`]:up.list.map(q=>q[0]);c.font='600 '+f(15);const w=Math.max(...L.map(s=>c.measureText(s).width))+20*size,h=L.length*20*size+12*size,x=Math.max(4*size,Math.min(W-w-4*size,up.x-w/2)),y=up.y-h-20*size>0?up.y-h-20*size:Math.min(H-h-2*size,up.y+20*size);c.fillStyle='#14201ff2';c.beginPath();c.roundRect(x,y,w,h,7*size);c.fill();c.fillStyle='#f3efe4';L.forEach((s,i)=>c.fillText(s,x+w/2,y+(16+i*20)*size))}
   c.restore();c.textAlign='left';c.textBaseline='alphabetic'}};
 return api}
