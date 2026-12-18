import {addresses,layoutToken,pointAlong,routes,type EstateLayout,type Point} from './office-layout.ts';
import type {RoomId} from './office-content.ts';
import type {HeistSnapshot} from './office-heist-model.ts';
import type {RaceSnapshot} from './office-race-model.ts';
import {raceStyle} from './office-race-config.ts';

const cache=new Map<string,readonly (readonly Point[])[]>();
function paths(key:string,build:()=>readonly (readonly Point[])[]){let value=cache.get(key);if(!value){value=build();cache.set(key,value);while(cache.size>12)cache.delete(cache.keys().next().value!);}return value;}
/** Ground motion is identical for simulation, 2D and reduced-motion presentations. */
export function heistGround(s:HeistSnapshot,layout:EstateLayout){
 const book=addresses(layout),key=layoutToken(layout)+'|heist|'+s.plan.key;
 const path=paths(key,()=>{const planner=routes(layout);return s.plan.rooms.slice(0,3).map((room,i)=>planner.route({room,station:'desk'},{room:s.plan.rooms[i+1],station:'desk'}));})[s.leg];
 const actor=s.plan.actors[s.holder],t=actor.tactic==='snail'?s.legProgress**3:s.legProgress;
 const start=book.resolve({room:s.plan.rooms[s.leg],station:'desk'}),end=book.resolve({room:s.plan.rooms[s.leg+1],station:'desk'});
 const carrier=actor.tactic==='ghost'?{x:start.x+(end.x-start.x)*t,y:0,z:start.z+(end.z-start.z)*t}:pointAlong(path,t);
 return {carrier,path,progress:t,positions:s.plan.actors.map((_,i)=>i===s.holder?carrier:book.local(s.plan.rooms[Math.min(3,s.leg+1)],{x:i===0?-1.5:1.5,y:0,z:-1.6}))};
}
export function raceGround(s:RaceSnapshot,layout:EstateLayout){
 const key=layoutToken(layout)+'|race|'+s.route+'|'+s.supported;
 const all=paths(key,()=>{const planner=routes(layout),rooms:RoomId[]=['personnel','procurement','notary','publication'];return Array.from({length:3},(_,i)=>rooms.slice(1).map((to,leg)=>leg===1&&i===s.supported&&s.route==='smooth'?[...planner.route({room:rooms[leg],station:'entrance'},{room:'premises',station:'entrance'}),...planner.route({room:'premises',station:'entrance'},{room:to,station:'entrance'})]:planner.route({room:rooms[leg],station:'entrance'},{room:to,station:'entrance'}))).flat();});
 return s.racers.map((r,i)=>{const path=all[i*3+r.leg],p=pointAlong(path,r.progress),ahead=pointAlong(path,Math.min(1,r.progress+.01)),offset=(i-(s.racers.length-1)/2)*raceStyle.laneOffset;return {x:p.x+offset*.82,z:p.z+offset*.57,y:0,yaw:Math.atan2(ahead.x-p.x,ahead.z-p.z)+(r.personality==='crab'?Math.PI/2:0)};});
}
export interface GroundActor {key:string;x:number;z:number;radius:number;kind:'chair'|'shoe';name:string}
export function incidentGroundActors(layout:EstateLayout,heist?:HeistSnapshot,race?:RaceSnapshot):GroundActor[]{
 const result:GroundActor[]=[];
 if(heist&&!heist.returning){const g=heistGround(heist,layout);result.push({key:`heist:${heist.id}:${heist.leg}:${heist.holder}`,x:g.carrier.x,z:g.carrier.z,radius:.23,kind:'shoe',name:heist.plan.actors[heist.holder].name});}
 if(race){const g=raceGround(race,layout);for(const [i,r]of race.racers.entries())if(r.stage==='rolling'&&!r.finished)result.push({key:`race:${race.id}:${i}:${r.leg}`,x:g[i].x,z:g[i].z,radius:.4,kind:'chair',name:r.actor.name});}
 return result;
}
