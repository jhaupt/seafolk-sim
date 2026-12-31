// The relay of the tour guide without Cloudflare: its Worker run against stand-ins for their sockets. node tests/relay.mjs
import worker,{Room} from '../relay/worker.js';
let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
class Sock{constructor(){this.readyState=1;this.got=[];this.att=null}accept(){}serializeAttachment(a){this.att=structuredClone(a)}deserializeAttachment(){return structuredClone(this.att)}
 send(m){if(this.readyState!==1)throw new Error('closed');this.other.got.push(m)}close(c,w){if(this.readyState!==1)return;this.readyState=3;this.other.readyState=3;this.other.closed=[c,w];this.other.onclosed?.(c)}}
globalThis.WebSocketPair=class{constructor(){const a=new Sock,b=new Sock;a.other=b;b.other=a;this[0]=a;this[1]=b}};globalThis.WebSocketRequestResponsePair=class{};
const R0=globalThis.Response;globalThis.Response=class extends R0{constructor(b,o={}){super(b,o.status===101?{}:o);this.ws=o.webSocket;this.st=o.status??200}};
const rooms=new Map,env={ROOMS:{idFromName:n=>n,get(n){if(!rooms.has(n)){const S=[];const ctx={S,setWebSocketAutoResponse(){},acceptWebSocket(w,t){w.tags=t;S.push(w)},getWebSockets:t=>S.filter(w=>!t||w.tags.includes(t)),storage:{alarm:0,setAlarm(t){this.alarm=t},async deleteAll(){this.alarm=0}}};const r=new Room(ctx);r.ctx_=ctx;rooms.set(n,r)}return rooms.get(n)}}};
const go=async(path,o='https://justine-haupt.com')=>{const r=await worker.fetch(new Request('https://relay'+path,{headers:{Upgrade:'websocket',Origin:o}}),env),c=r.ws;if(!c)return r.st;const room=rooms.get(path.split('/')[2].split('?')[0]),s=c.other;c.say=m=>room.webSocketMessage(s,m);c.leave=(code=1000)=>{c.readyState=s.readyState=3;return room.webSocketClose(s,code)};return c};
const C='ABC234';
ok('another site is refused',await go(`/host/${C}`,'https://example.com')===403);ok('a bad code is refused',await go('/host/abc')===403&&await go('/host/A')===403);
ok('a phone cannot open a room',(await go(`/guide/${C}?k=g`)).closed?.[0]===4004);
let h=await go(`/host/${C}?k=h`);ok('a headset opens one',h.got[0]==='{"peer":false}');
let g=await go(`/guide/${C}?k=g`);ok('a phone joins, and both know',g.got[0]==='{"peer":true}'&&h.got.at(-1)==='{"peer":true}');
ok('a second phone and a second headset are refused',(await go(`/guide/${C}?k=x`)).closed?.[0]===4009&&(await go(`/host/${C}?k=x`)).closed?.[0]===4009);
g.say('{"t":"place"}');h.say('{"t":"now"}');ok('messages go across, both ways',h.got.at(-1)==='{"t":"place"}'&&g.got.at(-1)==='{"t":"now"}');
const g2=await go(`/guide/${C}?k=g`);ok('the same phone comes back over its old connection',g.closed?.[0]===4010&&g2.got[0]==='{"peer":true}');g=g2;
await h.leave(1006);ok('a dropped headset does not end the tour',g.readyState===1&&g.got.at(-1)==='{"peer":false}');
h=await go(`/host/${C}?k=h`);h.say('back');ok('and it finds the phone again',h.got[0]==='{"peer":true}'&&g.got.at(-1)==='back');
await h.leave(1000);ok('ending the tour ends it for the phone',g.closed?.[0]===4001);ok('nothing is left behind',rooms.get(C).ctx_.storage.alarm===0);
h=await go('/host/DEF234?k=h');for(let i=0;i<60&&!h.closed;i++)h.say('x');ok('a flood is cut off',h.closed?.[0]===4008);
h=await go('/host/GHJ234?k=h');h.say('x'.repeat(3e4));ok('so is a huge message',h.closed?.[0]===4008);
h=await go('/host/K7?k=h');g=await go('/guide/K7?k=g');ok('two characters are enough',h.got.at(-1)==='{"peer":true}'&&(await go('/host/K7?k=x')).closed?.[1]==='That code is in use.');
console.log(bad?`${bad} failed`:'all good');process.exit(bad?1:0);
