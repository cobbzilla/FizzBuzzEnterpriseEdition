import type {PestId} from './office-custodial-model.ts';

export interface PestAnatomy {reference:string;body:string;gait:string;length:number;width:number;height:number;stride:number;legs:number;antennae:number;eyes:number;palette:readonly [string,string,string];}
/** Adult reference animals. Dimensions are relative to the existing gameplay size. */
export const pestAnatomy:Record<PestId,PestAnatomy>={
 cockroach:{reference:'German cockroach · Blattella germanica',body:'Flattened wing covers, spiny legs and long feelers',gait:'Alternating tripod scuttle',length:2.1,width:1.05,height:.43,stride:1.8,legs:6,antennae:2,eyes:2,palette:['#775034','#b7834c','#3c281d']},
 ant:{reference:'Pavement ant · Tetramorium immigrans',body:'Elbowed antennae, narrow waist and polished abdomen',gait:'Tripod runs and investigative stops',length:2.5,width:.65,height:.52,stride:1.8,legs:6,antennae:2,eyes:2,palette:['#523022','#986448','#281d18']},
 'house-spider':{reference:'Giant house spider · Eratigena atrica group',body:'Eight tapered legs, pedipalps and patterned abdomen',gait:'Alternating tetrapod skitter and planted pivots',length:1.8,width:.85,height:.67,stride:2.5,legs:8,antennae:0,eyes:8,palette:['#66513f','#a18a65','#382b23']},
 'house-centipede':{reference:'House centipede · Scutigera coleoptrata',body:'Thirty slender banded legs and long rear legs',gait:'Rapid traveling waves beneath a steady body',length:3.5,width:.53,height:.68,stride:2.1,legs:30,antennae:2,eyes:2,palette:['#b39557','#d9c38c','#5d4930']},
 cricket:{reference:'House cricket · Acheta domesticus',body:'Folded jumping thighs, wings and long antennae',gait:'Walk, crouch, launch, flight and landing',length:2.1,width:.8,height:.68,stride:1.9,legs:6,antennae:2,eyes:2,palette:['#a4824e','#d4b779','#4a3824']},
 silverfish:{reference:'Silverfish · Lepisma saccharina',body:'Tapered silver scales and three trailing filaments',gait:'Low darting steps with flexible trailing abdomen',length:2.4,width:.9,height:.25,stride:1.65,legs:6,antennae:2,eyes:2,palette:['#9aaeb4','#d9e3e2','#5c7078']},
 earwig:{reference:'European earwig · Forficula auricularia',body:'Short wing covers, segmented abdomen and rear forceps',gait:'Brisk walking with occasional backward steps',length:2.6,width:.65,height:.36,stride:1.7,legs:6,antennae:2,eyes:2,palette:['#784831','#b88651','#39291f']},
 woodlouse:{reference:'Common pillbug · Armadillidium vulgare',body:'Seven overlapping armor plates over fourteen legs',gait:'Rippling steps with a brief defensive curl',length:2.1,width:1.2,height:.6,stride:1.1,legs:14,antennae:2,eyes:2,palette:['#606b68','#9ca39a','#333d39']},
 'carpet-beetle':{reference:'Varied carpet beetle · Anthrenus verbasci',body:'Domed, mottled wing covers and clubbed antennae',gait:'Short deliberate steps and antenna checks',length:1.6,width:1.12,height:.65,stride:1.15,legs:6,antennae:2,eyes:2,palette:['#574233','#d8c393','#251f1b']},
 millipede:{reference:'White-legged snake millipede · Tachypodoiulus niger',body:'Dark cylindrical rings, paired pale legs and short antennae',gait:'Slow traveling footfall waves and following body rings',length:4.1,width:.6,height:.42,stride:.95,legs:150,antennae:2,eyes:2,palette:['#403931','#88796b','#cbb790']},
 weevil:{reference:'Rice weevil · Sitophilus oryzae',body:'Long rostrum, elbowed antennae and grooved wing covers',gait:'Measured steps and probing pauses',length:1.7,width:.9,height:.57,stride:1.25,legs:6,antennae:2,eyes:2,palette:['#66503b','#a4794c','#30271d']},
 'stink-bug':{reference:'Brown marmorated stink bug · Halyomorpha halys',body:'Shield outline, triangular back plate and banded edges',gait:'Broad, deliberate six-legged shuffle',length:1.9,width:1.45,height:.46,stride:1.5,legs:6,antennae:2,eyes:2,palette:['#776c4b','#b7aa7d','#403b2b']},
};
export type PestMotion='walk'|'reverse'|'crouch'|'airborne'|'land'|'curl';
export function pestBehavior(species:PestId,age:number,id:number,threat=false):{motion:PestMotion;phase:number;hop:number;speed:number}{
 const t=(age+id*137)%2400;
 if(species==='cricket'){
  if(t<180)return {motion:'crouch',phase:t/180,hop:0,speed:0};
  if(t<660){const phase=(t-180)/480;return {motion:'airborne',phase,hop:Math.sin(phase*Math.PI)*.13,speed:1.28};}
  if(t<820)return {motion:'land',phase:(t-660)/160,hop:0,speed:0};
 }
 if(threat&&(species==='woodlouse'||species==='millipede')&&t<620)return {motion:'curl',phase:Math.sin(Math.PI*t/620),hop:0,speed:0};
 if(species==='earwig'&&t<230)return {motion:'reverse',phase:t/230,hop:0,speed:-.65};
 const speed=species==='woodlouse'?.55:species==='millipede'?.6:species==='carpet-beetle'?.7:species==='weevil'?.7:species==='stink-bug'?.8:1;
 return {motion:'walk',phase:0,hop:0,speed};
}
export const wrapAngle=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
export function legPhase(species:PestId,pair:number,side:number){
 if(species==='house-centipede')return pair*.105+(side>0?.5:0);
 if(species==='millipede')return Math.floor(pair/2)*.12+pair%2*.045+(side>0?.5:0);
 if(species==='woodlouse')return pair*.16+(side>0?.5:0);
 return (pair%2)*.5+(side>0?.5:0);
}
