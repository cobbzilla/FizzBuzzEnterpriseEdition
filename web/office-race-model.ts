import type {Rarity} from '../catalog/bestiary.ts';
import type {OfficeIncidentCoordinator,IncidentEnd} from './office-incident-model.ts';
import {raceHash,racePolicy,raceInterval} from './office-race-policy.ts';
export {racePolicy,raceInterval};
// Pace, cornering and paperwork costs are milliseconds, independent of rarity and rendering.
export const racePersonalities=[
 {id:'snail',glyphs:['🐌'],name:'Advance-Permission Specialist',hint:'Slow rolling; preapproved handoffs. Prefer the smooth lane and a rolling exchange.',pace:600,corner:1100,paper:0,mishap:0,quip:'The snail submitted this application last Tuesday.'},
 {id:'cat',glyphs:['🐈','🐱'],name:'Discretionary Seating Inspector',hint:'Excellent corners; the smooth detour contains a suspiciously comfortable box. Stop to stamp.',pace:0,corner:0,paper:100,mishap:900,quip:'The cat is reassessing the box as a potential headquarters.'},
 {id:'dog',glyphs:['🐕','🐶','🦮','🐩'],name:'Director of Accelerated Fetch',hint:'Fast straights; rolling exchanges may become fetch contracts. Stop to stamp.',pace:0,corner:1000,paper:100,mishap:1000,quip:'The dog has retrieved the document it just handed over.'},
 {id:'penguin',glyphs:['🐧'],name:'Seated Ice-Breaker',hint:'Polished detours suit the belly-slide. A rolling exchange keeps momentum.',pace:100,corner:1000,paper:100,mishap:0,quip:'The penguin has delegated sitting to the chair.'},
 {id:'octopus',glyphs:['🐙','🦑'],name:'Eight-Way Steering Committee',hint:'Rapid handoffs, conflicting corners. Prefer the smooth lane and rolling exchange.',pace:200,corner:1000,paper:0,mishap:100,quip:'Seven arms approve the turn. The eighth has filed an appeal.'},
 {id:'crab',glyphs:['🦀','🦞'],name:'Lateral Velocity Consultant',hint:'Narrow turns are a specialty. Forward progress requires patience.',pace:500,corner:0,paper:150,mishap:300,quip:'Sideways remains a valid strategic direction.'},
 {id:'turtle',glyphs:['🐢'],name:'Mobile Document Tray',hint:'Reliable turns; stop to keep the papers in their shell-approved order.',pace:450,corner:100,paper:100,mishap:700,quip:'The shell has retained all supporting documentation.'},
 {id:'fox',glyphs:['🦊'],name:'Shortcut Procurement Officer',hint:'Direct routes are fast, but rolling shortcuts invite an authorization check.',pace:100,corner:0,paper:200,mishap:750,quip:'The shortcut has acquired its own authorization desk.'},
 {id:'owl',glyphs:['🦉'],name:'Peer-Reviewed Cornering Fellow',hint:'Careful corners and tidy rolling exchanges. The finish line has been cited.',pace:300,corner:200,paper:0,mishap:0,quip:'The owl requests the primary source for the finish line.'},
 {id:'bee',glyphs:['🐝'],name:'Buzz Mobility',hint:'Quick starts and rolling exchanges; wide turns accommodate six-sided inspection.',pace:0,corner:850,paper:50,mishap:100,quip:'The racing line has passed its hexagonal inspection.'},
 {id:'cautious',glyphs:[],name:'Cautious Clerk',hint:'Measured corners; stop-and-stamp preserves confidence.',pace:400,corner:200,paper:150,mishap:700,quip:'All four wheels have received written reassurance.'},
 {id:'novice',glyphs:[],name:'Enthusiastic Novice',hint:'Quick starts; smooth lanes and stopped exchanges help with the enthusiasm.',pace:0,corner:1000,paper:150,mishap:800,quip:'The novice has exceeded expectations concerning direction.'},
 {id:'perfectionist',glyphs:[],name:'Procedural Perfectionist',hint:'Careful driving and faultless rolling paperwork.',pace:350,corner:300,paper:0,mishap:0,quip:'The receipt for the receipt is already prepared.'}
] as const;
export type RacePersonality=typeof racePersonalities[number]['id'];
export interface RaceActor {readonly id:string;readonly name:string;readonly emoji:string;readonly rarity:Rarity;readonly kind?:'single'|'pair'}
export function racePersonality(actor:Pick<RaceActor,'emoji'|'id'>){return racePersonalities.find(p=>p.glyphs.some(g=>actor.emoji.includes(g)))||racePersonalities[10+raceHash(actor.id)%3];}
export type RaceRoute='direct'|'smooth';
export type RaceHandoff='stop'|'rolling';
export type RaceResolution='finished'|IncidentEnd;
export interface RacePlan {readonly key:string;readonly mandate:string;readonly ordinal:string;readonly actors:readonly RaceActor[];readonly host:RaceActor}
export interface RacerSnapshot {index:number;actor:RaceActor;personality:RacePersonality;leg:number;progress:number;legs:number;handoffs:number;signature:boolean;finished:boolean;finishAt:number;stage:'waiting'|'rolling'|'handoff'|'finished'}
export interface RaceSnapshot {id:number;plan:RacePlan;elapsed:number;phase:'assembly'|'countdown'|'racing'|'podium';supported:number;route:RaceRoute;handoff:RaceHandoff;routeUsed:boolean;handoffUsed:boolean;clean:boolean;racers:readonly RacerSnapshot[];order:readonly number[];endAt:number;resumed:boolean;announcement:string}
export interface RaceRecord {id:number;plan:RacePlan;resolution:RaceResolution;snapshot:RaceSnapshot;finding:string;points?:string}
export function planRace(mandate:string,ordinal:string,actors:readonly RaceActor[]):RacePlan {
 if(!/^[1-9][0-9]*$/.test(mandate)||!/^[1-9][0-9]*$/.test(ordinal)||BigInt(ordinal)>BigInt(mandate)||actors.length<2||actors.length>3||new Set(actors.map(a=>a.id)).size!==actors.length||actors.some(a=>!a.id||!a.name||!a.emoji||!['Common','Uncommon','Rare','Legendary','Mythic'].includes(a.rarity)))throw Error('A heat requires two or three distinct, actually appointed companions and a disclosed ordinal.');
 const sealed=Object.freeze(actors.map(a=>Object.freeze({...a}))),key=[racePolicy.version,mandate,ordinal,...actors.map(a=>a.id)].join('|');
 return Object.freeze({key,mandate,ordinal,actors:sealed,host:sealed[0]});
}
export function raceDurations(plan:RacePlan,index:number,route:RaceRoute,handoff:RaceHandoff){
 const actor=plan.actors[index],p=racePersonality(actor),variation=raceHash(plan.key+'|'+actor.id)%451;
 return [4100+p.pace+variation,350+p.paper,route==='direct'?4200+p.corner:4700+(p.id==='cat'?700:0),handoff==='stop'?600+p.paper:300+p.mishap,4100+p.pace+variation] as const;
}
function racer(plan:RacePlan,index:number,elapsed:number,route:RaceRoute,handoff:RaceHandoff):RacerSnapshot {
 const actor=plan.actors[index],durations=raceDurations(plan,index,route,handoff),finishAt=racePolicy.startMs+durations.reduce((a,b)=>a+b,0);
 let remaining=elapsed-racePolicy.startMs,legs=0,handoffs=0,signature=false,leg=0,progress=0,stage:RacerSnapshot['stage']=remaining<0?'waiting':'rolling';
 for(let i=0;i<durations.length&&remaining>=0;i++){
  if(i===2&&remaining>=durations[i]/2)signature=true;
  if(remaining>=durations[i]){if(i%2===0)legs++;else handoffs++;remaining-=durations[i];continue;}
  leg=Math.floor(i/2);progress=i%2===0?remaining/durations[i]:1;stage=i%2===0?'rolling':'handoff';break;
 }
 const finished=elapsed>=finishAt;if(finished){leg=2;progress=1;stage='finished';}
 return {index,actor,personality:racePersonality(actor).id,leg,progress,legs,handoffs,signature,finished,finishAt,stage};
}
/** The race clock owns progress. Rendering cannot move a chair through a checkpoint. */
export class RaceCoordinator {
 private serial=0;private lease?:number;private last?:number;private allowed=false;private listeners=new Set<()=>void>();
 private pending?:{id:number;plan:RacePlan;elapsed:number;supported:number;route:RaceRoute;handoff:RaceHandoff;resumed:boolean};
 readonly records:RaceRecord[]=[];
 private readonly gate?:OfficeIncidentCoordinator;
 constructor(gate?:OfficeIncidentCoordinator){this.gate=gate;gate?.register('race',reason=>this.finish(reason));}
 get active(){return !!this.pending;}
 /** Display metadata supplied by the ledger; this never creates an award. */
 recordPoints(id:number,points:bigint){const record=this.records.find(r=>r.id===id);if(record&&points>=0n)record.points=String(points);}
 subscribe(listener:()=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 private notify(){for(const listener of this.listeners)listener();}
 get snapshot():RaceSnapshot|undefined {
  const p=this.pending;if(!p)return;
  const racers=p.plan.actors.map((_,i)=>racer(p.plan,i,p.elapsed,i===p.supported?p.route:'direct',i===p.supported?p.handoff:'stop'));
  const endAt=Math.max(...racers.map(r=>r.finishAt))+racePolicy.podiumMs;
  const phase=p.elapsed<racePolicy.assemblyMs?'assembly':p.elapsed<racePolicy.startMs?'countdown':p.elapsed<endAt-racePolicy.podiumMs?'racing':'podium';
  const order=racers.slice().sort((a,b)=>a.finished&&b.finished?a.finishAt-b.finishAt||a.actor.id.localeCompare(b.actor.id):Number(b.finished)-Number(a.finished)||(b.legs+(b.stage==='rolling'?b.progress*.8:b.stage==='handoff'?-.05:0))-(a.legs+(a.stage==='rolling'?a.progress*.8:a.stage==='handoff'?-.05:0))||a.index-b.index).map(r=>r.index);
  const actual=raceDurations(p.plan,p.supported,p.route,p.handoff),baseline=raceDurations(p.plan,p.supported,'direct','stop');
  const routeUsed=racers[p.supported].legs>=2&&p.route!=='direct',handoffUsed=racers[p.supported].handoffs>=2&&p.handoff!=='stop';
  const announcement=phase==='assembly'?'Unscheduled Seated Mobility Exercise. Choose your entrant.':phase==='countdown'?'PROPOSED → REVIEWED → REGRETTABLY APPROVED':phase==='podium'?p.plan.actors[order[0]].name+' receives the Golden Caster.':racePersonality(racers[order[0]].actor).quip;
  return Object.freeze({...p,phase,racers,order,endAt,routeUsed,handoffUsed,clean:routeUsed&&handoffUsed&&actual[2]<baseline[2]&&actual[3]<baseline[3],announcement});
 }
 start(plan:RacePlan){if(this.active)return false;if(this.gate){this.lease=this.gate.acquire('race');if(this.lease===undefined)return false;}this.pending={id:++this.serial,plan,elapsed:0,supported:0,route:'direct',handoff:'stop',resumed:false};this.last=undefined;this.allowed=false;this.notify();return true;}
 advance(now:number,allow:boolean,id=this.pending?.id){const p=this.pending;if(!p||p.id!==id)return;if(!Number.isFinite(now))throw Error('Race clock must be finite.');const delta=this.last===undefined||!this.allowed||!allow?0:Math.max(0,now-this.last);this.last=Math.max(this.last??now,now);this.allowed=allow;if(!delta)return;p.elapsed=Math.min(racePolicy.maxMs,p.elapsed+delta);const end=this.snapshot!.endAt;if(p.elapsed>=end){p.elapsed=end;this.finish('finished');}else this.notify();}
 support(index:number,id=this.pending?.id){const p=this.pending;if(!p||p.id!==id||p.elapsed>=racePolicy.startMs||!Number.isInteger(index)||!p.plan.actors[index])return false;p.supported=index;this.notify();return true;}
 chooseRoute(route:RaceRoute,id=this.pending?.id){const p=this.pending;if(!p||p.id!==id||p.elapsed>=racePolicy.routeLockMs||!['direct','smooth'].includes(route))return false;p.route=route;this.notify();return true;}
 chooseHandoff(handoff:RaceHandoff,id=this.pending?.id){const p=this.pending;if(!p||p.id!==id||p.elapsed>=racePolicy.handoffLockMs||!['stop','rolling'].includes(handoff))return false;p.handoff=handoff;this.notify();return true;}
 relocated(){if(this.pending){this.pending.resumed=true;this.last=undefined;this.allowed=false;this.notify();}}
 finish(resolution:RaceResolution='skipped'){const s=this.snapshot;if(!s)return;const finding=resolution==='finished'?s.plan.actors[s.order[0]].name+' won. The remaining chairs have been encouraged to pursue leadership opportunities.':'The remaining ceremony was waived. Completed race work retains its credit.';this.records.push({id:s.id,plan:s.plan,snapshot:s,resolution,finding});if(this.records.length>10)this.records.shift();this.pending=undefined;this.last=undefined;this.allowed=false;if(this.lease!==undefined)this.gate?.release('race',this.lease);this.lease=undefined;this.notify();}
}
