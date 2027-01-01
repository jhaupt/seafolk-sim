// The buoy courses: gates to sail through in order, along fixed paths between all the ports (Justine, 29 December 2026). No graphics here; gates.js draws them. The gates are a game, not charted marks.
// The gates never move. Their numbers count up from the port she starts at, so gate 1 is wherever that is, and from a port in the middle there is a path each way.
// A gate: longitude and latitude of its middle, and meters between its two buoys, 120 if not given.
// WAY runs from off Port Jefferson along the Sound, around through Plum Gut and up the bays: tools/paths.mjs finds it. A port's own gates run from the dock outward and were set by hand.
// `from` is where the trail of lights to the first gate begins, some way off the dock, and the first gate is 400 m or more from it (Justine, 30 December 2026). Port Jefferson's are the first ones of all, and the trail runs beside the logo on the start screen: leave them.
// The last one joins the way: at its start or end (at), or beside it, and then she can turn off either way.
export const WAY=[[-73.08773,40.98803],[-73.07941,40.99343],[-73.06062,40.99469],[-73.02234,40.99505],[-73.00046,40.99613],[-72.97787,40.99613],[-72.95576,40.99667],[-72.93317,40.99667],[-72.91058,40.99667],[-72.88823,40.99667],[-72.86564,40.99667],[-72.84305,40.99667],[-72.82189,40.99901],[-72.80809,40.99901],[-72.78551,40.99901],[-72.76292,40.99901],[-72.74033,40.99901],[-72.71988,41.00261],[-72.70395,41.01468],[-72.68801,41.02675],[-72.66994,41.03485],[-72.64735,41.03485],[-72.62476,41.03485],[-72.60217,41.03485],[-72.57958,41.03485],[-72.55153,41.04115],[-72.53797,41.0462],[-72.5199,41.04926],[-72.51086,41.05448],[-72.50135,41.06114],[-72.49279,41.06763],[-72.48067,41.07681],[-72.46592,41.08798],[-72.44642,41.09608],[-72.43192,41.09608],[-72.41551,41.10671],[-72.39958,41.11859],[-72.38365,41.13066],[-72.36772,41.14273],[-72.35726,41.14957],[-72.34537,41.15011],[-72.3292,41.15839],[-72.31541,41.162],[-72.29543,41.16218],[-72.27308,41.16434],[-72.25786,41.16632],[-72.24859,41.17154],[-72.23456,41.17172],[-72.21649,41.16524],[-72.23004,41.14795],[-72.24169,41.13462],[-72.25097,41.12976],[-72.26809,41.11841],[-72.28188,41.10797],[-72.29258,41.10491],[-72.30875,41.10509],[-72.32658,41.11283],[-72.33704,41.11031],[-72.34941,41.10022],[-72.3612,41.0870],[-72.36986,41.07627],[-72.3777,41.07411],[-72.38436,41.07519],[-72.39031,41.07195],[-72.39031,41.06403],[-72.37889,41.05394],[-72.37057,41.0426],[-72.37295,41.03539],[-72.38389,41.02729],[-72.38722,41.02134],[-72.38722,41.00928],[-72.39578,40.99487],[-72.41171,40.9828],[-72.42764,40.97074],[-72.43977,40.96155],[-72.44524,40.95345],[-72.4614,40.94354],[-72.48233,40.93796],[-72.49826,40.9259],[-72.52014,40.92482],[-72.54273,40.92482],[-72.55438,40.92554]];
export const PORTS=[
 {name:'Port Jefferson',at:0,from:[-73.0719,40.9500],gates:[[-73.0739,40.9518,50],[-73.0775,40.9544,50],[-73.0800,40.9588,60],[-73.0862,40.9640,55],[-73.0893,40.9682,50],[-73.0925,40.9715,50],[-73.0980,40.9762,65],[-73.0915,40.9815,65]]},
 {name:'Mt. Sinai',from:[-73.04245,40.96266],gates:[[-73.04379,40.96408,60],[-73.04375,40.96580,70],[-73.04385,40.96800,80],[-73.0445,40.9780]]},
 {name:'Greenport',from:[-72.3594,41.0989],gates:[[-72.3560,41.0983,60]]},
 {name:'Shelter Island',from:[-72.3492,41.0893],gates:[[-72.3515,41.0930]]},
 {name:'Great Peconic Bay Marina',at:-1,from:[-72.58148,40.93430],gates:[[-72.58155,40.93217,22],[-72.57805,40.93198,24],[-72.57312,40.93153,24],[-72.56830,40.93117,24],[-72.56706,40.93072,24],[-72.56700,40.93000,24],[-72.56420,40.92690,60]]},
 // out past the end of the breakwater, along the channel between North Haven and Shelter Island, and west into the bays: found by the tool, all but the first
 {name:'Sag Harbor',from:[-72.29521,41.00524],gates:[[-72.29586,41.00915,50],[-72.29448,41.01342,40],[-72.29424,41.01558,75],[-72.294,41.01774],[-72.29828,41.02819],[-72.294,41.03089],[-72.30423,41.0429],[-72.31755,41.0428],[-72.32658,41.04025],[-72.34013,41.03539],[-72.35844,41.02531],[-72.36803,41.02775]]},
 // out of Lake Montauk between the jetties, west along the shore, past the north end of Gardiners Island to Plum Gut. The five inside the inlet were set by hand
 {name:'Montauk',from:[-71.93022,41.07155],gates:[[-71.93329,41.07356,40],[-71.93557,41.07442,40],[-71.93705,41.07535,40],[-71.93779,41.07729,40],[-71.93828,41.08,50],[-71.94316,41.08204],[-71.95505,41.08204],[-71.97336,41.08204],[-71.99595,41.08204],[-72.01854,41.08204],[-72.04065,41.08276],[-72.05658,41.09482],[-72.07204,41.10635],[-72.09439,41.11535],[-72.10652,41.12454],[-72.11555,41.13138],[-72.13125,41.14327],[-72.15479,41.14615],[-72.17238,41.14615],[-72.19497,41.14615],[-72.20496,41.14597]]},
 // off the ferry basin. Before Orient, whose name begins the same way
 {name:'Orient Point',from:[-72.2370,41.1510],gates:[[-72.2345,41.1475]]},
 // down Orient Harbor, past the end of Long Beach
 {name:'Orient',from:[-72.30805,41.1341],gates:[[-72.3112,41.13040],[-72.3122,41.12094]]},
 // across Cutchogue Harbor and out between Nassau Point and Robins Island
 {name:'New Suffolk',from:[-72.46585,40.9927],gates:[[-72.4605,40.9923,100],[-72.4555,40.9908],[-72.4495,40.9878],[-72.4460,40.9815],[-72.4405,40.9720]]},
 // out of Smith Cove, onto the way from Sag Harbor west, beside the South Ferry: `on` names the port and the two of its gates that the last one joins
 {name:'Smith Cove',on:['Sag Harbor',6,7],from:[-72.3103,41.0505],gates:[[-72.3118,41.0468]]},
 // from below Cedar Point, south of the shoals, to Sag Harbor's way
 {name:'Northwest Harbor',on:['Sag Harbor',4,5],from:[-72.2592,41.0332],gates:[[-72.2655,41.0310],[-72.2715,41.0235],[-72.2820,41.0236],[-72.2900,41.0232]]},
 {name:'Gardiners Island',on:['Montauk',18,19],from:[-72.1185,41.0876],gates:[[-72.1240,41.0868],[-72.1400,41.0850],[-72.1600,41.0900],[-72.1550,41.1100],[-72.1560,41.1300]]},
 {name:'Plum Island',from:[-72.2069,41.1697],gates:[[-72.2085,41.1650],[-72.2060,41.1590]]},
 // out of West Harbor by its western channel, down through the Race between Race Rock and Little Gull, and past Constellation Rock to Montauk's way
 {name:'Fishers Island',on:['Montauk',18,19],from:[-72.0069,41.2676],gates:[[-72.0044,41.2712,90],[-72.0070,41.2752,100],[-72.0130,41.2762,100],[-72.0205,41.2806,90],[-72.0320,41.2790],[-72.0450,41.2690],[-72.0580,41.2580],[-72.0700,41.2450],[-72.0780,41.2300],[-72.0855,41.2140],[-72.0930,41.1950],[-72.1050,41.1750],[-72.1250,41.1640],[-72.1600,41.1560]]},
 // from the cove north of Robins Island to New Suffolk's way
 {name:'Robins Island',on:['New Suffolk',2,3],from:[-72.4672,40.9805],gates:[[-72.4650,40.9853],[-72.4585,40.9851],[-72.4545,40.9868]]},
 // from the south side of Great Gull down to the way from Fishers Island
 {name:'Great Gull Island',on:['Fishers Island',11,12],from:[-72.1160,41.1975],gates:[[-72.1140,41.1935],[-72.1130,41.1850]]},
 // north through the canal between the jetties, along the dredged channel and up to the way across Great Peconic Bay
 {name:'Shinnecock Canal',from:[-72.50193,40.8922],gates:[[-72.50287,40.89598,24],[-72.50320,40.89725,24],[-72.50363,40.89904,50],[-72.50444,40.90189,70],[-72.5040,40.9070,100],[-72.5010,40.9160]]},
 {name:'North Sea Harbor',from:[-72.4130,40.9575],gates:[[-72.4247,40.9599]]},
 // north to Gardiners Bay, past the shoals west of Cartwright; found by the tool
 {name:'Acabonack Harbor',on:['Gardiners Island',0,1],from:[-72.1225,41.0220],gates:[[-72.1258,41.0259],[-72.1284,41.0336],[-72.1274,41.0410],[-72.1272,41.0514],[-72.1285,41.0660],[-72.1325,41.0785]]},
 // around Goff Point and north to Montauk's way; found by the tool
 {name:'Napeague Harbor',on:['Montauk',10,11],from:[-72.0680,41.0195],gates:[[-72.0613,41.0248,115],[-72.0602,41.0275],[-72.0585,41.0336],[-72.0585,41.0458],[-72.0585,41.0590],[-72.0585,41.0730]]},
 // north through the harbor and the dredged channel, between the jetties and the two buoys, and up to Montauk's way. The part outside: found by the tool
 {name:'Three Mile Harbor',on:['Montauk',18,19],from:[-72.18161,41.02008],gates:[[-72.18231,41.02374,30],[-72.18182,41.02760,24],[-72.18242,41.02906,24],[-72.18322,41.03008,28],[-72.18689,41.03301,28],[-72.18802,41.03476,24],[-72.18883,41.03593,28],[-72.1896,41.0377,50],[-72.1893,41.0410],[-72.1890,41.0467],[-72.18427,41.06799],[-72.18166,41.0842],[-72.1822,41.1080],[-72.1835,41.1360]]},
 // south around Little Ram Island, out between the spits along the charted buoys, and north through Gardiners Bay
 {name:'Coecles Harbor',from:[-72.3188,41.0783],gates:[[-72.3143,41.0767,60],[-72.3130,41.0731,40],[-72.3044,41.0720,60],[-72.2960,41.0718],[-72.2875,41.0712,60],[-72.2822,41.0696,24],[-72.2775,41.0691,24],[-72.2715,41.0679,40],[-72.2600,41.0657],[-72.2523,41.0687],[-72.2518,41.0892],[-72.2540,41.1030],[-72.2592,41.1155]]},
 // down the creek along the channel, around the bend and out between the jetties to the way along the Sound
 {name:'Mattituck Inlet',from:[-72.54808,41.00878],gates:[[-72.54981,41.01327,24],[-72.55158,41.01380,24],[-72.55320,41.01429,24],[-72.55460,41.01408,24],[-72.55627,41.01309,24],[-72.55770,41.01278,24],[-72.55824,41.01362,24],[-72.55999,41.01545,28],[-72.5625,41.0200,90],[-72.5655,41.0270]]},
 // out of Wickham Creek along the dredged channel, and across Cutchogue Harbor to New Suffolk's way
 {name:'Cutchogue',on:['New Suffolk',1],from:[-72.4699,41.0035],gates:[[-72.4653,41.00187,24],[-72.4622,41.0010,28],[-72.4604,40.9975,60],[-72.4588,40.9934,90]]},
 {name:'Southold',from:[-72.4050,41.0590],gates:[[-72.3976,41.0640]]},
 {name:'West Neck Harbor',on:['Sag Harbor',8,9],from:[-72.3372,41.0442],gates:[[-72.3350,41.0398]]},
 {name:'Noyack',on:['Sag Harbor',9,10],from:[-72.3500,41.0090],gates:[[-72.3500,41.0135]]},
 {name:'James Creek',from:[-72.5245,40.9695],gates:[[-72.5220,40.9650],[-72.5143,40.9592],[-72.5117,40.9430],[-72.5100,40.9345]]},
 {name:'Sebonac Creek',from:[-72.4589,40.92157],gates:[[-72.4640,40.9258],[-72.4690,40.9320]]},
 // the ocean side has a way of its own, which joins none of the others (sea): out over the bar of Moriches Inlet, 2 m deep at low water, and along the beaches to Shinnecock
 {name:'Moriches Inlet',sea:true,from:[-72.7530,40.7668],gates:[[-72.7544,40.7627,40],[-72.7540,40.7602,50],[-72.7528,40.7575,100],[-72.7385,40.7570],[-72.7205,40.7625],[-72.7005,40.7717],[-72.6791,40.7770],[-72.6587,40.7827],[-72.6380,40.7865],[-72.6154,40.7907],[-72.5966,40.7997],[-72.5764,40.8060],[-72.5555,40.8114],[-72.5360,40.8153],[-72.5140,40.8166],[-72.4955,40.8195]]},
 {name:'Shinnecock Inlet',on:['Moriches Inlet',15],from:[-72.4805,40.8437],gates:[[-72.4762,40.8415,55],[-72.47722,40.8382,90],[-72.47746,40.83514,110],[-72.4830,40.8245]]}];
const W=120,RAD=180/Math.PI;
export function makeCourse(bay,way=WAY,ports=PORTS){
 const N=[],put=q=>{const[x,z]=bay.xz(q[0],q[1]);N.push({i:N.length,x,z,w:q[2]||W,adj:[],port:null});return N.length-1},link=(a,b)=>{N[a].adj.push(b);N[b].adj.push(a)};
 const L=way.map(put);for(let i=1;i<L.length;i++)link(L[i-1],L[i]);
 // how far a place is from the leg between two gates, and how far along
 const off=(x,z,a,b)=>{const X=b.x-a.x,Z=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*X+(z-a.z)*Z)/(X*X+Z*Z)));return Math.hypot(x-a.x-X*t,z-a.z-Z*t)};
 const SEA=[],leg=(x,z,all)=>{let b=null,d=1e9;if(all)for(let i=1;i<SEA.length;i++){const e=off(x,z,N[SEA[i-1]],N[SEA[i]]);if(e<d){d=e;b=[SEA[i-1],SEA[i]]}}for(let i=1;i<L.length;i++){const e=off(x,z,N[L[i-1]],N[L[i]]);if(e<d){d=e;b=[L[i-1],L[i]]}}return b};
 for(const p of ports){const k=p.gates.map(put);for(let i=1;i<k.length;i++)link(k[i-1],k[i]);N[k[0]].port=p.name;N[k[0]].from=bay.xz(...p.from);p.first=k[0];const o=k[k.length-1];N[o].turn=p.at===undefined&&p.on?.length!==2&&!p.sea;p.k=k;if(p.on)for(const i of p.on.slice(1))link(o,ports.find(q=>q.name===p.on[0]).k[i]);else if(p.sea);else if(p.at===undefined)for(const j of leg(N[o].x,N[o].z))link(o,j);else link(o,L[p.at<0?L.length-1:p.at])}
 {const a=ports.find(p=>p.sea),b=ports.find(p=>p.name==='Shinnecock Inlet');if(a&&b)SEA.push(...a.k,...b.k.slice().reverse())}
 // a gate stands square to the middle of the turn between the first two gates it is joined to, whichever way she sails. Where she can turn off, it stands between the two ways out
 for(const g of N){const u=j=>{const x=N[j].x-g.x,z=N[j].z-g.z,l=Math.hypot(x,z);return[x/l,z/l]},T_=g.turn?g.adj.slice(-2).map(u):null,a=T_?[-T_[0][0]-T_[1][0],-T_[0][1]-T_[1][1]]:u(g.adj[0]),b=T_?[0,0]:g.from?((x,z,l=Math.hypot(x,z))=>[x/l,z/l])(g.from[0]-g.x,g.from[1]-g.z):u(g.adj[1]);let x=b[0]-a[0],z=b[1]-a[1];const l=Math.hypot(x,z);g.n=[x/l,z/l];const h=g.w/2;g.buoys=[[g.x-g.n[1]*h,g.z+g.n[0]*h],[g.x+g.n[1]*h,g.z-g.n[0]*h]]}
 let px=null,pz=0;
 const o={nodes:N,best:{},on:true,from:'',
  // number the gates from a port, by its name, or from any other place: then both ends of the nearest leg are gate 1
  start(x,z,name=''){const p=ports.find(p=>name.startsWith(p.name)&&/dock|bulkhead/.test(name)||['Shelter Island','Orient Point','Noyack','Orient','New Suffolk','Smith Cove','Northwest Harbor','Gardiners Island','Plum Island','Fishers Island','Robins Island','Great Gull Island','North Sea Harbor','Acabonack Harbor','Napeague Harbor','Southold','West Neck Harbor','James Creek','Sebonac Creek','Moriches Inlet'].includes(p.name)&&name.startsWith(p.name)),k=p?[p.first]:leg(x,z,true);o.from=p?p.name:name;o.root=p?N[p.first].from:[x,z];for(const g of N){g.num=0;g.prev=-1}
   let Q=k;Q.forEach(i=>N[i].num=1);while(Q.length){const R=[];for(const i of Q)for(const j of N[i].adj)if(!N[j].num){N[j].num=N[i].num+1;N[j].prev=i;R.push(j)}Q=R}
   o.first=k;o.reset()},
  reset(){o.at=-1;o.passed=[];o.t0=o.done=null;o.time=0;o.clean=true;o.next=o.first.slice();o.sig=(o.sig||0)+1},
  after:i=>N[i].adj.filter(j=>N[j].prev===i),
  // where the leg to a gate begins, and the way through it from there
  back:g=>g.prev<0?o.root:[N[g.prev].x,N[g.prev].z],
  through(g){const[x,z]=o.back(g),s=(g.x-x)*g.n[0]+(g.z-z)*g.n[1]<0?-1:1;return[g.n[0]*s,g.n[1]*s]},
  // the ports that lie beyond a gate, the closest first
  toward(g){const r=[];let Q=[g.i];while(Q.length){const R=[];for(const i of Q){if(N[i].port&&o.first[0]!==i)r.push(N[i].port);R.push(...o.after(i))}Q=R}return r},
  // every gate still ahead of her
  ahead(){const r=[];let Q=o.next;while(Q.length){r.push(...Q);Q=Q.flatMap(o.after)}return r},
  // call it every frame with where she is. It returns nothing, or what has happened: {what:'gate', 'missed' or 'done', g, skipped}
  step(x,z,t){const ax=px,az=pz;px=x;pz=z;if(ax===null||!o.on||!o.next)return null;if(o.t0!==null)o.time=t-o.t0;if(Math.hypot(x-ax,z-az)>30)return null;
   const cross=g=>{const d=o.through(g),s0=(ax-g.x)*d[0]+(az-g.z)*d[1],s1=(x-g.x)*d[0]+(z-g.z)*d[1];if(s0>=0||s1<0)return 0;const f=s0/(s0-s1),e=Math.abs((ax+(x-ax)*f-g.x)*-d[1]+(az+(z-az)*f-g.z)*d[0]);return e<g.w/2?1:e<g.w/2+150?2:0};
   if(o.at>=0&&o.first.some(i=>o.passed[0]===i&&o.passed.length>1&&cross(N[i])===1)){const f=o.passed[0];o.reset();return go(N[f],t,false)}
   let miss=null;for(const i of o.next){const k=cross(N[i]);if(k===1)return go(N[i],t,false);if(k===2)miss=N[i]}
   // one gate may be left out. That run does not count for the best time
   if(o.at>=0)for(const i of o.next)for(const j of o.after(i))if(cross(N[j])===1)return go(N[j],t,true);
   return miss?{what:'missed',g:miss}:null},
  // the next gate, or of two the one closer to the bow: meters to its middle, and degrees off the bow, + to starboard
  aim(s){if(!o.next.length)return null;return o.next.map(i=>{const g=N[i],x=g.x-s.x,z=g.z-s.z,b=Math.atan2(-x,z)*RAD-s.psi;return{g,n:g.num,m:Math.hypot(x,z),b:((b+540)%360+360)%360-180}}).sort((a,b)=>Math.abs(a.b)-Math.abs(b.b))[0]}};
 function go(g,t,skipped){if(o.at<0){o.t0=t;o.time=0;o.done=null;o.clean=true}else if(skipped)o.clean=false;if(skipped)o.passed.push(g.prev);o.passed.push(g.i);o.at=g.i;o.next=o.after(g.i);o.sig++;if(o.next.length)return{what:'gate',g,skipped};
  // the last gate of a port: the way is done, and the numbers now start here
  const e={what:'done',g,skipped,from:o.from,to:g.port,time:t-o.t0,count:g.num,clean:o.clean};if(o.from&&o.clean){const k=o.from+' to '+g.port;if(!(o.best[k]<=e.time)){e.first=!o.best[k];e.better=true;o.best[k]=e.time}e.best=o.best[k]}
  const b=ports.find(p=>p.name===g.port),n=N[g.adj[0]],l=Math.hypot(g.x-n.x,g.z-n.z);o.start(g.x+(g.x-n.x)/l*80,g.z+(g.z-n.z)/l*80,b.name+', at the dock');return e}
 o.start(...bay.xz(-73.0719,40.9500),'Port Jefferson, at the dock');return o}
export const clock=s=>s<3600?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
