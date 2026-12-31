// Tour guide (Justine, 31 December 2026): someone in the same room takes a guest around from their phone, on guide.html. This is the headset's side of it, and the wire between the two.
// The headset starts it, never the phone: it opens a room under a short code, and the room closes with it. What goes over the wire is in `hello` and `now` below: places, buttons, where the guest is and looks. No pictures, sound, names or addresses.
// RELAY: the address of the small server in relay/ that passes the messages on. Empty: none is connected, and the button for it does not show. With #tour the two pages find each other inside one browser, for tests
export const RELAY='wss://seafolk-tour.justine-haupt.workers.dev';
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',local=()=>/tour/.test(location.hash);
export const canTour=()=>!!RELAY||local();
// two characters are enough (Justine, 31 December 2026); if somebody has that code, the headset takes another
export const newCode=(n=2)=>[...crypto.getRandomValues(new Uint32Array(n))].map(n=>AB[n%AB.length]).join('');
// role: 'host' or 'guide'. on: {up(), down(why), msg(o), peer(there)}
export function wire(role,code,on){let ws=null,bc=null,dead=false,wait=1e3,beat=0;const api={live:false,say(o){if(bc)bc.postMessage({role,o});else if(ws?.readyState===1)ws.send(JSON.stringify(o))},end(){dead=true;api.live=false;clearInterval(beat);if(bc){bc.postMessage({role,bye:1});bc.close()}ws?.close(1000)}};
 if(local()){bc=new BroadcastChannel('seafolk-tour-'+code);let there=false;const see=v=>{if(v!==there){there=v;on.peer?.(v)}};bc.onmessage=e=>{const m=e.data;if(m.role===role||dead)return;if(m.bye){see(false);if(role==='guide'){on.down?.('The guest has ended the tour.');api.end()}return}if(m.hi&&!m.re)bc.postMessage({role,hi:1,re:1});see(true);if(m.o)on.msg?.(m.o)};bc.postMessage({role,hi:1});api.live=true;setTimeout(()=>on.up?.(),0);return api}
 const key=newCode(12);const open=()=>{const me=ws=new WebSocket(`${RELAY}/${role}/${code}?k=${key}`);ws.onopen=()=>{wait=1e3;api.live=true;on.up?.();clearInterval(beat);beat=setInterval(()=>ws.readyState===1&&ws.send('.'),25e3)};
  ws.onmessage=e=>{if(e.data==='.')return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.peer!==undefined)on.peer?.(m.peer);else on.msg?.(m)};
  // the relay says no with a reason and a number from 4000 up; anything else is a bad connection, and it tries again
  ws.onclose=e=>{if(me!==ws)return;api.live=false;clearInterval(beat);if(dead)return;if(e.code>=4000){dead=true;on.down?.(e.reason||'The tour has ended.');return}on.down?.('');setTimeout(()=>dead||open(),wait);wait=Math.min(wait*1.7,15e3)}};open();return api}

// The headset's side. w: what the page can do: {starts(), chart(), plan(), lists(), now(), move(q), spot([x,z],below), ground([x,z]), hint(text), changed()}. spot and ground give the move, or in words why not; spot gives null while she is still being measured, and the touch then waits
export function makeTour({T,scene,w}){
 // the fade: a dark shell around the guest's head
 const shell=new T.Mesh(new T.SphereGeometry(.6,16,12),new T.MeshBasicMaterial({color:0x0b1312,side:T.BackSide,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));shell.renderOrder=1e5;shell.frustumCulled=false;shell.visible=false;scene.add(shell);
 let next=null,L=null,job=null,held=null,tries=0,ft=0,seen='',menu='',t_=0,tm=0;const api={code:'',guide:false,get on(){return!!L},shell,get busy(){return!!job}};
 const hello=()=>{seen=menu='';L?.say({t:'hello',v:2,starts:w.starts().map(q=>[q[0],Math.round(q[1]),Math.round(q[2])]),chart:w.chart(),plan:w.plan()});push(true)},
  push=()=>{if(!L||!api.guide)return;const m=JSON.stringify(w.lists().map(s=>({h:s.h,k:s.k,b:s.b.map(q=>[q[0],q[2]||0,q[3]?1:0,q[4]||1])})));if(m!==menu){menu=m;L.say({t:'menu',l:JSON.parse(m)})}const n=JSON.stringify(w.now());if(n!==seen){seen=n;L.say({t:'now',...JSON.parse(n)})}},
  // a move asked for during another waits for it, and the last one asked for wins
  // a move under the fade: dark in .35 s, the move, light again in .6 s
  fade=f=>{job={f,s:0};ft=0},then_=f=>{if(job)next=f;else fade(f)};
 const heard=o=>{if(!o||typeof o!=='object')return;
  if(o.t==='place'){const q=w.starts().find(q=>q[0]===o.n);if(q)then_(()=>w.move(q))}
  else if(o.t==='press'){const s=w.lists().find(s=>s.k===o.k),q=s?.b[o.i];if(!q||q[0]!==o.n||q[2]===2||q[2]===3){menu='';return}if(s.k==='spots'){then_(q[1])}else q[1]();tm=0}
  // a touch on the plan of the boat, in her axes and on deck or below, or on a dock, in the world's
  else if(o.t==='spot'){const ok=q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite),q=ok(o.b)?w.spot(o.b,o.l==='below'):ok(o.w)?w.ground(o.w):'';held=null;if(typeof q==='function'){L.say({t:'ok'});then_(q)}else if(q===null){held=o;L.say({t:'wait'})}else if(q)L.say({t:'no',w:q})}
  else if(o.t==='hello')hello()};
 api.start=()=>{if(L||!canTour())return;api.code=newCode();L=wire('host',api.code,{up(){w.changed()},down(why){api.guide=false;if(why){const again=/in use/.test(why)&&tries++<9;api.stop();if(again)api.start();else{tries=0;w.hint(why)}}w.changed()},peer(v){tries=0;api.guide=v;if(v)hello();w.hint(v?'Your guide has joined':'Your guide has left');w.changed()},msg:heard})};
 api.stop=()=>{held=null;L?.end();L=null;api.code='';api.guide=false;w.changed()};
 api.step=(dt,head)=>{if(job){ft+=dt;const a=job.s?Math.max(0,1-(ft-.25)/.6):Math.min(1,ft/.35);if(!job.s&&ft>=.4){job.s=1;ft=0;try{job.f()}catch(e){console.error(e)}}else if(job.s&&ft>.85){job=null;if(next){const f=next;next=null;fade(f)}}shell.material.opacity=job?Math.min(1,a):0;shell.visible=!!job;shell.position.copy(head)}
  if(L&&(t_+=dt)>.5){t_=0;push();if(held)heard(held)}};
 return api}
