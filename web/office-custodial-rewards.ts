import type {CustodialCoordinator} from './office-custodial-model.ts';
import type {HeistCoordinator} from './office-heist-model.ts';
import type {FlightCoordinator} from './office-flight-model.ts';
import type {ScoringState} from './scoring-service.ts';
export function earnedCustodialUnlock(score:ScoringState){return [score.current,score.saved].some(r=>!!r&&BigInt(r.counters.heists||'0')>0n)||!!score.cabinet.affairs||!!score.cabinet.untouched||!!score.cabinet.reappropriation;}
/** Follow authoritative outcomes, including immediate interception before the return animation. */
export function bindCustodialRewards(robot:CustodialCoordinator,heist:HeistCoordinator,flight:FlightCoordinator){
 const syncHeist=()=>{const s=heist.snapshot;if(s?.plan.source==='encounter'){robot.incidentStarted('heist',s.id);if(s.resolution)robot.incidentFinished('heist',s.id,['intercepted','biscuit'].includes(s.resolution));}const last=heist.records.at(-1);if(last?.plan.source==='encounter')robot.incidentFinished('heist',last.id,['intercepted','biscuit'].includes(last.resolution));};
 const syncFlight=()=>{const s=flight.snapshot;if(s?.plan.source==='encounter')robot.incidentStarted('flight',s.id);const last=flight.records.at(-1);if(last?.plan.source==='encounter')robot.incidentFinished('flight',last.id,['landed','redirected','expedited'].includes(last.resolution));};
 const a=heist.subscribe(syncHeist),b=flight.subscribe(syncFlight);return()=>{a();b();};
}
