// the sun and moon against the US Naval Observatory's times for 40.95 N 73.07 W, read from aa.usno.navy.mil on 27 December 2026. usage: node tests/almanac.mjs
import{sunAt,moonAt,crosses,stars,skyTurn}from'../site/almanac.js';
const la=40.95,lo=-73.07,S=t=>sunAt(t,la,lo).el,M=t=>moonAt(t,la,lo).el,at=(d,h)=>Date.parse(`${d}T${h}:00-05:00`);let bad=0;
for(const[d,what,f,h,up,want,tol]of[['2026-06-21','sunrise',S,-.267,1,'04:20',2],['2026-06-21','sunset',S,-.267,0,'19:28',2],['2026-12-27','sunrise',S,-.267,1,'07:16',2],['2026-12-27','sunset',S,-.267,0,'16:31',2],['2026-12-27','end of civil twilight',S,-6,0,'17:02',2],['2026-06-21','moonrise',M,-.26,1,'11:46',5],['2026-06-21','moonset',M,-.26,0,'23:47',5],['2026-12-27','moonset',M,-.26,0,'10:03',5],['2026-12-27','moonrise',M,-.26,1,'21:08',5]]){const t=crosses(f,at(d,'00:05'),h,!!up),e=(t-at(d,want))/6e4,ok=Math.abs(e)<=tol;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',d,what,want,`off by ${e.toFixed(1)} min`)}
for(const[d,h,w]of[['2026-12-27','12:00',.82],['2026-06-21','12:00',.48]]){const l=moonAt(at(d,h),la,lo).lit,ok=Math.abs(l-w)<.04;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',d,'moon lit',l.toFixed(2),'given',w)}
const n=stars(),s=n.reduce((a,b)=>b[3]<a[3]?b:a);console.log(n.length,'stars, brightest magnitude',s[3].toFixed(2));
// stars against Stellarium 24.3 for the same place: time (UT), name, bearing, height without the lift of the air, magnitude. Each has to have a star of the catalog within a tenth of a degree and a quarter of a magnitude. Castor counts as its two stars together
const REF=[["2027-01-09T03:00:00","Sirius",156.64,29.03,-1.45],
["2027-01-09T03:00:00","Polaris",359.55,41.47,1.95],
["2027-01-09T03:00:00","Betelgeuse",164.43,55.56,0.45],
["2027-01-09T03:00:00","Rigel",181.83,40.86,0.15],
["2027-01-09T03:00:00","Capella",354.69,84.9,0.05],
["2027-01-09T03:00:00","Aldebaran",204.47,63.83,0.85],
["2027-01-09T03:00:00","Deneb",327.03,7.3,1.25],
["2027-01-09T03:00:00","Regulus",92.6,21.2,1.35],
["2027-01-09T03:00:00","Pollux",102.06,57.6,1.15],
["2027-01-09T03:00:00","Castor",97.83,61.56,1.58],
["2027-01-09T03:00:00","Procyon",129.45,42.56,0.4],
["2027-01-09T03:00:00","Dubhe",36.44,36.99,2.0],
["2027-01-09T03:00:00","Alkaid",32.3,11.55,1.85],
["2027-01-09T03:00:00","Caph",319.23,40.21,2.25],
["2027-01-09T03:00:00","Bellatrix",177.74,55.4,1.6],
["2027-01-09T03:00:00","Mintaka",175.47,48.68,2.4],
["2027-07-05T04:00:00","Vega",103.05,82.33,0.0],
["2027-07-05T04:00:00","Polaris",0.56,40.49,1.95],
["2027-07-05T04:00:00","Arcturus",262.45,38.09,0.15],
["2027-07-05T04:00:00","Antares",200.91,19.51,1.05],
["2027-07-05T04:00:00","Spica",246.98,8.43,0.95],
["2027-07-05T04:00:00","Deneb",67.62,60.28,1.25],
["2027-07-05T04:00:00","Altair",134.18,49.43,0.75],
["2027-07-05T04:00:00","Dubhe",327.91,29.51,2.0],
["2027-07-05T04:00:00","Alkaid",302.85,46.25,1.85],
["2027-07-05T04:00:00","Caph",37.44,33.01,2.25],
["2026-10-25T02:00:00","Vega",292.61,37.07,0.0],
["2026-10-25T02:00:00","Polaris",0.69,41.29,1.95],
["2026-10-25T02:00:00","Capella",52.25,28.58,0.05],
["2026-10-25T02:00:00","Aldebaran",84.23,18.99,0.85],
["2026-10-25T02:00:00","Deneb",292.25,60.92,1.25],
["2026-10-25T02:00:00","Altair",250.46,33.86,0.75],
["2026-10-25T02:00:00","Fomalhaut",185.19,19.38,1.15],
["2026-10-25T02:00:00","Dubhe",1.98,12.61,2.0],
["2026-10-25T02:00:00","Alkaid",336.86,5.76,1.85],
["2026-10-25T02:00:00","Caph",18.55,70.11,2.25],
["2026-10-25T02:00:00","Bellatrix",84.37,3.24,1.6],
["2027-05-09T06:30:00","Vega",86.4,68.36,0.0],
["2027-05-09T06:30:00","Polaris",0.34,40.39,1.95],
["2027-05-09T06:30:00","Arcturus",246.46,51.59,0.15],
["2027-05-09T06:30:00","Antares",183.39,22.48,1.05],
["2027-05-09T06:30:00","Spica",232.92,20.57,0.95],
["2027-05-09T06:30:00","Deneb",63.4,47.5,1.25],
["2027-05-09T06:30:00","Altair",114.39,37.81,0.75],
["2027-05-09T06:30:00","Dubhe",323.36,37.47,2.0],
["2027-05-09T06:30:00","Alkaid",300.11,58.26,1.85],
["2027-05-09T06:30:00","Caph",31.65,25.03,2.25]];
{let far=0,dm=0;const D=Math.PI/180;for(const[t,name,az,el,mag]of REF){const M=skyTurn(Date.parse(t+'Z'),la,lo),w=[-Math.sin(az*D)*Math.cos(el*D),Math.sin(el*D),Math.cos(az*D)*Math.cos(el*D)];let best=9,m=9;
 for(const[x,y,z,g]of n){const v=[0,3,6].map(i=>M[i]*x+M[i+1]*y+M[i+2]*z),a=Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])/D;if(a<best){best=a;m=g}}
 far=Math.max(far,best);dm=Math.max(dm,Math.abs(m-mag));if(best>.1||Math.abs(m-mag)>.25){bad++;console.log('FAIL',t,name,`off by ${best.toFixed(2)} degrees, magnitude ${m.toFixed(2)} for ${mag}`)}}
 console.log(REF.length,'star places against Stellarium: at most',far.toFixed(3),'degrees and',dm.toFixed(2),'magnitudes off')}
console.log(bad?'problems':'all good');process.exit(bad?1:0)
