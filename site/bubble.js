// A speech bubble: a flat picture with words in it, its point at the middle of the lower edge. Who uses it puts it in place and turns it to the reader. box is where the bubble is in the picture
import * as T from 'three';
export const SHAPE=.5; // height over width
export function makeBubble(){const W=1024,HH=W*SHAPE,cv=document.createElement('canvas');cv.width=W;cv.height=HH;const x=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.anisotropy=4;
 const mesh=new T.Mesh(new T.PlaneGeometry(1,SHAPE),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));mesh.renderOrder=30;mesh.visible=false;
 const api={mesh,box:[0,0,0,0],write(t){x.clearRect(0,0,W,HH);let z=62,L=[];for(;z>30;z-=2){x.font=`500 ${z}px system-ui,sans-serif`;L=[''];for(const w of t.split(' ')){const a=L[L.length-1],b=a?a+' '+w:w;if(x.measureText(b).width>W-130&&a)L.push(w);else L[L.length-1]=b}if(L.length*z*1.28<HH-130&&L.every(l=>x.measureText(l).width<=W-120))break}
  const h=L.length*z*1.28+64,w=Math.max(...L.map(l=>x.measureText(l).width))+96,l=(W-w)/2,y=HH-62-h;api.box=[l/W,y/HH,(l+w)/W,(HH-62)/HH];x.beginPath();x.roundRect(l,y,w,h,46);x.moveTo(W/2-34,HH-64);x.lineTo(W/2-8,HH-8);x.lineTo(W/2+30,HH-64);x.closePath();x.fillStyle='#fdfbf4';x.strokeStyle='#143049';x.lineWidth=9;x.lineJoin='round';x.stroke();x.fill();
  x.fillStyle='#143049';x.textAlign='center';x.textBaseline='middle';L.forEach((l,i)=>x.fillText(l,W/2,y+32+z*1.28*(i+.5)));tex.needsUpdate=true}};return api}
