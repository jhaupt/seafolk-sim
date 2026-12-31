// The relay of the tour guide: it passes messages between one headset and one phone, and that is all. It runs on Justine's own Cloudflare account (Workers and a Durable Object, free plan). Nothing is written to storage or to a log.
// wss://<relay>/host/<code>: the headset opens a room. wss://<relay>/guide/<code>: a phone joins it. A room lives as long as the headset's connection, takes one phone at a time, and a phone cannot open one.
// Either side brings a random key of its own (?k=), so that it can come back after its connection dropped and nobody else can take its place.
const SITES=['https://justine-haupt.com','https://www.justine-haupt.com'],CODE=/^\/(host|guide)\/([A-HJ-NP-Z2-9]{2,6})$/,MOST=2e4,BURST=40,PER_S=10,HOURS=4;
export default{async fetch(q,env){const u=new URL(q.url),m=CODE.exec(u.pathname);
 if(q.headers.get('Upgrade')!=='websocket')return new Response('This is the relay of a sailing simulator. It only passes messages between a headset and a phone.\n');
 if(!SITES.includes(q.headers.get('Origin'))||!m)return new Response('No',{status:403});
 return env.ROOMS.get(env.ROOMS.idFromName(m[2])).fetch(q)}};
export class Room{
 constructor(ctx){this.ctx=ctx;ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('.','.'))}
 of(role){return this.ctx.getWebSockets(role).filter(w=>w.readyState===1)}
 tell(role,o){for(const w of this.of(role))w.send(JSON.stringify(o))}
 async fetch(q){const u=new URL(q.url),role=u.pathname.split('/')[1],key=(u.searchParams.get('k')||'').slice(0,40),[there,here]=Object.values(new WebSocketPair()),no=(code,why)=>{here.accept();here.close(code,why);return new Response(null,{status:101,webSocket:there})};
  const old=this.of(role),mine=key&&old.length&&old.every(w=>w.deserializeAttachment().key===key);
  if(role==='guide'&&!old.length&&!this.of('host').length)return no(4004,'No headset is waiting under that code.');
  if(role==='guide'&&old.length&&!mine)return no(4009,'Another phone is already the guide.');
  if(role==='host'&&old.length&&!mine)return no(4009,'That code is in use.');
  for(const w of old){w.serializeAttachment({role:'gone'});w.close(4010,'Replaced.')}
  this.ctx.acceptWebSocket(here,[role]);here.serializeAttachment({role,key,n:BURST,t:Date.now()});if(role==='host')await this.ctx.storage.setAlarm(Date.now()+HOURS*36e5);
  const other=role==='host'?'guide':'host';here.send(JSON.stringify({peer:this.of(other).length>0}));this.tell(other,{peer:true});return new Response(null,{status:101,webSocket:there})}
 webSocketMessage(w,m){const a=w.deserializeAttachment(),t=Date.now();if(a.role==='gone')return;a.n=Math.min(BURST,a.n+(t-a.t)/1e3*PER_S)-1;a.t=t;if(a.n<0||typeof m!=='string'||m.length>MOST){w.close(4008,'Too much at once.');this.gone(w);return}w.serializeAttachment(a);for(const o of this.of(a.role==='host'?'guide':'host'))o.send(m)}
 // done: the guest pressed End (1000) and the phone is told so. Any other close may be a bad connection, and the phone waits
 gone(w,done){const a=w.deserializeAttachment();if(!a||a.role==='gone')return;w.serializeAttachment({role:'gone'});const other=a.role==='host'?'guide':'host';for(const o of this.of(other))if(a.role==='host'&&done){o.serializeAttachment({role:'gone'});o.close(4001,'The guest has ended the tour.')}else o.send(JSON.stringify({peer:false}));if(!this.ctx.getWebSockets().some(o=>o!==w&&o.readyState===1))return this.ctx.storage.deleteAll()}
 webSocketClose(w,code){try{w.close(code===1005||code===1006?1000:code)}catch{}return this.gone(w,code===1000)}
 webSocketError(w){return this.gone(w)}
 alarm(){for(const w of this.ctx.getWebSockets())w.close(4000,'The tour has run for four hours. Start a new one.')}
}
