import {racePolicy,type RaceSnapshot,type RaceResolution} from './office-race-model.ts';
export interface RaceWork {actorIndex?:number;counts:Record<string,number>}
/** Cumulative facts, keyed by racer. Repainting them cannot pay twice. */
export function raceWork(s:RaceSnapshot,resolution?:RaceResolution):RaceWork[]{
 const work:RaceWork[]=[{counts:{raceCharter:1,raceStart:s.elapsed>=racePolicy.startMs?1:0,raceRoute:s.routeUsed?1:0,raceExchange:s.handoffUsed?1:0}}];
 for(const r of s.racers)work.push({actorIndex:r.index,counts:{raceEntrant:1,raceInspection:s.elapsed>=(r.index+1)*700?1:0,raceLeg:r.legs,raceHandoff:r.handoffs,raceSignature:r.signature?1:0,raceFinish:r.finished?1:0}});
 if(resolution==='finished')work.push({counts:{racePodium:1,raceResults:1,raceCompletion:1,raceClean:s.clean?1:0,raceWinner:s.order[0]===s.supported?1:0}});
 return work;
}
export function raceOutcome(s:RaceSnapshot){return {underdog:s.order[0]===s.supported&&s.plan.actors[s.supported].rarity==='Common'&&s.plan.actors.some(a=>a.rarity==='Legendary'||a.rarity==='Mythic'),relocated:s.resumed};}
