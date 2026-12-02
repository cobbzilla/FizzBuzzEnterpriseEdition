import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RaceCoordinator,planRace,racePolicy,raceInterval,racePersonalities,raceDurations,type RaceActor,type RaceSnapshot,type RaceResolution} from '../web/office-race-model.ts';
import {OfficeIncidentCoordinator} from '../web/office-incident-model.ts';
import {raceWork,raceOutcome} from '../web/office-race-scoring.ts';
import {EnterpriseScoringService,netPoints} from '../web/scoring-service.ts';
import {auditLeaderboardReceipt} from '../deploy/leaderboard-audit.ts';
import {preRaceEdition} from '../deploy/scoring-pre-race.ts';
import {publicationReceipt} from '../web/leaderboard-model.ts';
import {bestiary,catalogVersion} from '../catalog/bestiary.ts';
import type {Discovery} from '../web/discovery-model.ts';
const cast:RaceActor[]=[{id:'penguin',name:'Penguin',emoji:'🐧',rarity:'Common'},{id:'snail',name:'Snail',emoji:'🐌',rarity:'Mythic'},{id:'cat',name:'Cat',emoji:'🐈',rarity:'Common'}];
const plan=planRace('1000','60',cast);
function finish(step:number,route:'direct'|'smooth'='direct',handoff:'stop'|'rolling'='stop'){
 const c=new RaceCoordinator();c.start(plan);c.chooseRoute(route);c.chooseHandoff(handoff);for(let t=0;c.active;t+=step)c.advance(t,true);return c.records[0];
}
test('race cadence is deterministic, exact and unlimited for huge mandates and sequence numbers',()=>{
 const values=new Set<number>();for(let i=0n;i<200n;i++){const v=raceInterval('9'.repeat(300),i);values.add(Number(v));assert.equal(v,raceInterval('9'.repeat(300),i));}assert.deepEqual([...values].sort((a,b)=>a-b),[36,42,48,54,60]);assert.ok(raceInterval('1'+'0'.repeat(100),10n**100n)>=36n);
});
test('only distinct real-sized rosters and exact disclosed ordinal ranges can form a heat',()=>{
 for(const [mandate,ordinal,actors]of [['1000','60',[cast[0]]],['1000','60',[cast[0],cast[0]]],['15','60',cast],['1e9','60',cast],['1000','060',cast]] as const)assert.throws(()=>planRace(mandate,ordinal,actors));assert.ok(Object.isFrozen(plan.actors[0]));
});
test('every personality and instruction combination finishes within thirty active seconds',()=>{
 for(const p of racePersonalities){const actor={...cast[0],id:p.id,emoji:p.glyphs[0]||p.id};const heat=planRace('1000','60',[actor,{...cast[1],id:'other'}]);for(const route of ['direct','smooth'] as const)for(const handoff of ['stop','rolling'] as const)assert.ok(racePolicy.startMs+raceDurations(heat,0,route,handoff).reduce((a,b)=>a+b,0)+racePolicy.podiumMs<=racePolicy.maxMs);}
});
test('race outcome and all completed facts are independent of frame rate',()=>{
 const a=finish(7,'smooth','rolling'),b=finish(537,'smooth','rolling'),c=finish(31000,'smooth','rolling');assert.deepEqual(a.snapshot,b.snapshot);assert.deepEqual(a.snapshot,c.snapshot);assert.deepEqual(a.snapshot.racers.map(r=>[r.legs,r.handoffs,r.signature,r.finished]),[[3,2,true,true],[3,2,true,true],[3,2,true,true]]);
});
test('rarity changes rewards rather than driving or finish order',()=>{
 const c=new RaceCoordinator();c.start(planRace('1000','60',cast.map(a=>({...a,rarity:'Legendary'}))));c.advance(0,true);c.advance(30000,true);assert.deepEqual(c.records[0].snapshot.order,finish(100).snapshot.order);assert.deepEqual(c.records[0].snapshot.racers.map(r=>r.finishAt),finish(100).snapshot.racers.map(r=>r.finishAt));
});
test('tactical choices change actual timings, lock at their checkpoints, and ignore stale IDs',()=>{
 const c=new RaceCoordinator();c.start(plan);assert.equal(c.support(1,999),false);assert.equal(c.support(3),false);c.advance(0,true);c.advance(5000,true);assert.equal(c.support(1),false);assert.equal(c.chooseRoute('smooth'),true);c.advance(8000,true);assert.equal(c.chooseRoute('direct'),false);c.chooseHandoff('rolling');c.advance(12000,true);assert.equal(c.chooseHandoff('stop'),false);c.advance(30000,true);assert.ok(c.records[0].snapshot.racers[0].finishAt<finish(100).snapshot.racers[0].finishAt);assert.ok(c.records[0].snapshot.clean);
});
test('pause, backwards clocks and relocation preserve exact progress without a catch-up jump',()=>{
 const c=new RaceCoordinator();c.start(plan);c.advance(100,true);c.advance(2100,true);c.advance(2000,true);assert.equal(c.snapshot!.elapsed,2000);c.advance(2200,false);c.advance(100000,false);c.advance(100100,true);assert.equal(c.snapshot!.elapsed,2000);c.advance(100200,true);assert.equal(c.snapshot!.elapsed,2100);c.relocated();c.advance(200000,true);assert.equal(c.snapshot!.elapsed,2100);assert.equal(c.snapshot!.resumed,true);assert.throws(()=>c.advance(NaN,true));
});
test('a due flight gets one turn, then a waiting race cannot be starved by flights or heists',()=>{
 const g=new OfficeIncidentCoordinator();g.begin('1000');g.flightsAvailable=true;g.requestRace();assert.equal(g.admits('race','30'),false);assert.equal(g.admits('flight','30'),true);g.record('flight','30');assert.equal(g.admits('race','59'),false);assert.equal(g.admits('race','60'),true);assert.equal(g.admits('heist','66'),false);assert.equal(g.admits('flight','200'),false);g.record('race','60');assert.equal(g.admits('flight','200'),true);
});
test('incident leases, cancellation and record retention remain bounded',()=>{
 const gate=new OfficeIncidentCoordinator(),c=new RaceCoordinator(gate);c.start(plan);assert.equal(gate.acquire('flight'),undefined);gate.finish('disabled');assert.equal(c.records[0].resolution,'disabled');assert.equal(gate.active,false);for(let i=0;i<20;i++){c.start(plan);c.finish('cancelled');}assert.equal(c.records.length,10);assert.equal(c.active,false);
});
async function score(){
 const s=new EnterpriseScoringService(undefined,()=>new Date(0).toISOString(),()=> '00000000-0000-4000-8000-000000000001');s.begin('1000','factor-resonance-v1');const companion=Object.values(bestiary).find(c=>c.rarity==='Common'&&c.kind==='single')!;
 const lines=Array.from({length:100},(_,i)=>{const n=i+1;return n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);});
 const finds:Discovery[]=lines.flatMap((text,i)=>/^(Fizz|Buzz)/.test(text)?[{companion,assignment:{ordinal:String(i+1),flavor:text as 'Fizz'|'Buzz'|'FizzBuzz',companionId:companion.id,ticket:0,factors:{factors:'3',cofactor:'1',complete:true,divisions:1,divisionBudget:128,trialPrimeCeiling:97}},mandate:'1000',strategy:'factor-resonance-v1',catalogVersion,seedPolicy:'mandate-v1',discoveredAt:new Date(0).toISOString()}]:[]);
 s.receive({start:'1',end:'100',global:{},cycles:{},closing:{},complete:true});await s.disclose('1',lines,'factor-resonance-v1',async()=>finds);return s;
}
function award(s:EnterpriseScoringService,snapshot:RaceSnapshot,resolution?:RaceResolution){for(const work of raceWork(snapshot,resolution))s.incidentWork('1',work.counts,s.runId,work.actorIndex);}
test('race scoring pays exact work once, preserves per-racer notices and audits on the Worker',async()=>{
 const s=await score(),before=netPoints(s.snapshot().current!),r=finish(100,'smooth','rolling'),events:{actorIndex?:number;points:bigint;kind:string}[]=[];s.subscribePoints(e=>events.push(e));s.startIncident('race','1','60','Common');award(s,r.snapshot,'finished');const credited=netPoints(s.snapshot().current!);award(s,r.snapshot,'finished');assert.equal(netPoints(s.snapshot().current!),credited);s.finishIncident('1',true,undefined,s.runId,raceOutcome(r.snapshot));
 assert.equal(credited-before,5575n+300n+250n+(r.snapshot.supported===r.snapshot.order[0]?500n:0n));assert.deepEqual(new Set(events.filter(e=>e.actorIndex!==undefined).map(e=>e.actorIndex)),new Set([0,1,2]));assert.ok(events.some(e=>e.kind==='banked'&&e.points===1000n));assert.equal(s.snapshot().current!.badges.raceLicense,'1');auditLeaderboardReceipt(publicationReceipt(s.snapshot().current!));
});
test('cancelled races retain completed work and never earn unfinished podium or completion grants',async()=>{
 const s=await score(),c=new RaceCoordinator();c.start(plan);c.advance(0,true);c.advance(14000,true);c.finish('cancelled');s.startIncident('race','1','60','Common');award(s,c.records[0].snapshot,'cancelled');s.finishIncident('1',false);const r=s.snapshot().current!;assert.equal(r.buckets['raceCompletion|1'],undefined);assert.equal(r.badges.raceLicense,undefined);assert.ok(BigInt(r.buckets['raceLeg|1'].quantity)>0n);auditLeaderboardReceipt(publicationReceipt(r));
});
test('captured host rarity and cycle factors stay finite and actor inflation is capped',async()=>{
 const s=await score();s.startIncident('race','1','60','Mythic');const before=netPoints(s.snapshot().current!);for(let i=0;i<6;i++)s.incidentWork('1',{raceLeg:999},s.runId,i);assert.equal(netPoints(s.snapshot().current!)-before,9n*100n*25n);s.finishIncident('1',false);const same=netPoints(s.snapshot().current!);s.incidentWork('1',{raceLeg:999});assert.equal(netPoints(s.snapshot().current!),same);
});
test('previous scoring receipts remain accepted at their original identity and prices',async()=>{
 const s=await score(),receipt=publicationReceipt(s.snapshot().current!)!;receipt.run.identity=preRaceEdition.identity;assert.equal(auditLeaderboardReceipt(receipt).run.identity,preRaceEdition.identity);assert.equal(auditLeaderboardReceipt(receipt).run.gross,receipt.run.gross);
});
