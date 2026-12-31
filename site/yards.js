// The big buildings of the marinas and boatyards at Three Mile Harbor (Harbor Marina with the blue roofs, the marina on Gann Road, Three Mile Harbor Marina at the head), Coecles Harbor and Mattituck Creek.
// Footprints: OpenStreetMap contributors (ODbL) and the public USGS aerial photograph, which also shows the colors of the roofs. Heights, walls, doors and which way some of the roofs run are guesses.
// Drawn by lighthouse.js with the sheds of canal.js. x east and z south of the place in TOWN, heights above its ground.
import {craft} from './craft.js';
import {sheds} from './canal.js';
// the middle of one end and of the other, width, eave, ridge, doors to an end, color of the walls and of the roof
const S={Threemileyards:[[[-6.3,46.0],[-6.3,14.0],31.8,6,8.6,2,[0.84,0.85,0.84],[0.74,0.76,0.77]],[[49.5,-9.1],[18.2,-9.1],29.4,7,10,2,[0.84,0.85,0.84],[0.27,0.36,0.7]],[[-24.8,-29.8],[-11.2,-29.8],20,4.5,6.6,1,[0.84,0.85,0.84],[0.27,0.36,0.7]]],
 Gannyard:[[[-13.2,-7],[20.3,-2],24,5.6,8,2,[0.84,0.85,0.84],[0.5,0.53,0.56]],[[-12,11],[21,17],16,5,7,1,[0.84,0.85,0.84],[0.74,0.76,0.77]]],
 Headyards:[[[-27.1,-21.3],[14.7,-6.4],24.7,7,10,2,[0.62,0.66,0.7],[0.5,0.53,0.56]],[[21.0,7.1],[29.2,-10.0],14.7,5,7,1,[0.62,0.66,0.7],[0.5,0.53,0.56]],[[38.7,3.1],[55.5,8.5],14,4,6,1,[0.74,0.71,0.64],[0.74,0.76,0.77]],[[-74.7,60.9],[-61.1,60.0],14,4,6,1,[0.74,0.71,0.64],[0.5,0.53,0.56]]],
 Coeclesyard:[[[-11.6,41.7],[-8.9,-36.8],31.2,7,10.5,3,[0.84,0.85,0.84],[0.74,0.76,0.77]],[[8.8,-20.6],[36.0,-19.7],20,5.6,8,2,[0.84,0.85,0.84],[0.74,0.76,0.77]]],
 Mattituckyards:[[[11.5,202.9],[37.3,121.6],26.7,8,11,3,[0.84,0.85,0.84],[0.74,0.76,0.77]],[[-34.3,-63.6],[-21.2,-124.2],20,7,9.6,2,[0.84,0.85,0.84],[0.74,0.76,0.77]],[[39.6,27.2],[30.0,105.3],19.7,7.4,10,2,[0.84,0.85,0.84],[0.74,0.76,0.77]],[[26.0,2.3],[8.3,-47.8],19.8,7,9.4,2,[0.74,0.71,0.64],[0.74,0.76,0.77]],[[5.6,-157.6],[-5.8,-176.6],14,4,6,1,[0.74,0.71,0.64],[0.5,0.53,0.56]],[[-48.4,-69.5],[-22,-71.8],20,5,7.5,1,[0.84,0.85,0.84],[0.74,0.76,0.77]]]};
export const TOWN=[['Threemileyards',-26870,9440,2,[0,-1]],['Gannyard',-26940,10405,2.4,[0,-1]],['Headyards',-26680,7210,2,[0,-1]],['Coeclesyard',-15020,15910,2.2,[0,-1]],['Mattituckyards',4100,8040,3,[0,-1]]];
export const FAR=Object.keys(S);
export const DRAW=Object.fromEntries(FAR.map(k=>[k,L=>{const o=craft(1,1,10);sheds(o,S[k]);L.push([o.done()])}]));
// the plain blocks that stood in these places
export const GONE=[[-26904,9449,3],[-26935,10400,3],[-26730,7203,3],[-26717,7206,3],[-26705,7211,3],[-26674,7224,3],[-26616,7147,3],[-26608,7144,3],[-26864,9410,3],[-26854,9469,3],[-15043,15943,3],[-15042,15930,3],[-15010,15908,3],[4065,7974,3],[4076,7878,3],[4083,8063,3],[4097,8202,3],[4105,8210,3],[4125,8152,3],[4139,8123,3]];
