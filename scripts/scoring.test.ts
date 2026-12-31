import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {EnterpriseScoringService,cycleAuthority,heistFinancials,netPoints,decodeScoringRun,scoringStorageKey,cabinetStorageKey,type ScoringEvidence} from '../web/scoring-service.ts';
import {meritRules,ruleById,financialRules,rarityTables,badgeRules,rulesIdentity,validateRules,guidePath} from '../web/scoring-rules.ts';
import {evaluate,describe,operation,integer} from '../web/scoring-language.ts';
import {parseStructuredWork,scoringEvidence} from '../web/scoring-evidence.ts';
import {formatPoints} from '../web/scoring-format.ts';
import {badgeSVG,badgeArtwork} from '../web/scoring-badges.ts';
import {renderScoringGuide,scoringGuideTemplates} from './scoring-guide.ts';
import {bestiary,catalogVersion,type Rarity} from '../catalog/bestiary.ts';
import {newPortfolio,portfolioStorageKey} from '../web/portfolio-model.ts';
import type {Discovery} from '../web/discovery-model.ts';
import {PointGainTracker,pointPopupPose} from '../web/score-popups-model.ts';
import {scorePopupStyle} from '../web/score-popups-config.ts';
import {PendingWorkPoints,type PointsEvent} from '../web/scoring-feedback.ts';
import {heistDebitIntervalMs} from '../web/scoring-service.ts';
const now='2026-11-20T12:00:00.000Z',policy='factor-resonance-v1';
const lines=(start:number,count:number)=>Array.from({length:count},(_,i)=>{const n=start+i;return n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);});
function evidence(start:number,count:number,mandate:string,rarity:Rarity='Common',paired=false):Discovery[]{
 const companion=Object.values(bestiary).find(c=>c.rarity===rarity&&c.kind===(paired?'pair':'single'))!;
 return lines(start,count).flatMap((text,i)=>/^(Fizz|Buzz)/.test(text)?[{companion,assignment:{ordinal:String(start+i),flavor:text as 'Fizz'|'Buzz'|'FizzBuzz',companionId:companion.id,ticket:42,factors:{factors:'3',cofactor:'1',complete:true,divisions:1,divisionBudget:128,trialPrimeCeiling:97}},mandate,strategy:policy,catalogVersion,seedPolicy:'mandate-v1',discoveredAt:now}]:[]);
}
class MemoryStorage {values=new Map<string,string>();getItem(key:string){return this.values.get(key)??null;}setItem(key:string,value:string){this.values.set(key,value);}}
function fresh(mandate='1000000',storage=new MemoryStorage()){const store=new EnterpriseScoringService(storage,()=>now);store.begin(mandate,policy);return store;}
function packet(start:number,count:number):ScoringEvidence{return {start:String(start),end:String(start+count-1),global:{},cycles:{},closing:{},complete:true};}
async function disclose(store:EnterpriseScoringService,start:number,count:number,rarity:Rarity|undefined='Common',paired=false){const mandate=store.snapshot().current!.verification.mandate;store.receive(packet(start,count));await store.disclose(String(start),lines(start,count),rarity?policy:undefined,async()=>evidence(start,count,mandate,rarity,paired));}
const current=(s:EnterpriseScoringService)=>s.snapshot().current!;

test('observed work produces exact pending amounts without mutating or publishing an account',async()=>{
 const store=fresh('1'),events:PointsEvent[]=[];store.subscribePoints(event=>events.push(event));
 store.receive({...packet(1,1),cycles:{'1':{ballot:'2',continuation:'1',notary:'1'}}});
 const before=current(store),event={ordinal:'1',kind:'CONTINUATION',office:'Continuation',finding:'',document:''};
 store.observeWork(event,'step-1');assert.equal(store.pendingPoints,4n);assert.deepEqual(current(store),before);
 store.observeWork(event,'step-1');store.observeWork(event,'duplicate-source');assert.equal(store.pendingPoints,4n);
 store.observeWork({...event,kind:'NOTARY'},'step-2');assert.equal(store.pendingPoints,12n);
 assert.deepEqual(events.map(e=>[e.kind,e.points]),[['pending',4n],['pending',8n]]);
 await store.disclose('1',['1'],undefined,async()=>[]);
 assert.equal(store.pendingPoints,0n);const bank=events.filter(e=>e.kind==='banked');assert.equal(bank.length,1);
 assert.equal(bank[0].points,netPoints(current(store))-netPoints(before));assert.equal(bank[0].points,20n);
 const count=events.length;store.observeWork(event,'replayed');assert.equal(events.length,count);
 assert.equal(new Set(events.map(e=>e.id)).size,events.length);
});
test('pending work honors boost factors and receipt bounds, including missing or omitted work',()=>{
 const pending=new PendingWorkPoints();pending.receive({'251':{classification:'2',witness:'1',acceptedGlyph:'1'}});
 const event={ordinal:'251',kind:'CLASSIFICATION',office:'',finding:'',document:''};
 assert.equal(pending.observe(event,'a',cycleAuthority('251').factor),14n);
 assert.equal(pending.observe(event,'b',2),0n);
 assert.equal(pending.observe({...event,kind:'GLYPH_ACCEPTED'},'c',2),8n);
 assert.equal(pending.observe({...event,kind:'GLYPH_ACCEPTED'},'d',2),0n);
 assert.equal(pending.observe({...event,ordinal:'252'},'e',2),0n);
 assert.equal(pending.total,22n);pending.settle('251');assert.equal(pending.total,0n);
});
test('cancelled previews and old asynchronous disclosures cannot enter a replacement run',async()=>{
 const store=fresh('1');store.receive({...packet(1,1),cycles:{'1':{notary:'1'}}});
 store.observeWork({ordinal:'1',kind:'NOTARY',office:'',finding:'',document:''},'one');assert.equal(store.pendingPoints,8n);
 let resolve!:(value:readonly Discovery[])=>void;const old=store.disclose('1',['1'],policy,()=>new Promise(r=>resolve=r));
 const oldId=store.runId;store.begin('2',policy);assert.equal(store.pendingPoints,0n);
 const events:PointsEvent[]=[];store.subscribePoints(e=>events.push(e));const before=current(store);
 resolve([]);await old;assert.deepEqual(current(store),before);assert.equal(events.length,0);
 store.observeWork({ordinal:'1',kind:'NOTARY',office:'',finding:'',document:''},'one',oldId);assert.equal(store.pendingPoints,0n);
});
test('score events keep theft, recovery and catch awards separate and reconcile half-second debits',async()=>{
 assert.equal(heistDebitIntervalMs,500);
 const store=fresh('15');await disclose(store,1,15,'Legendary');store.startIncident('heist','1','15','Legendary');
 const opening=BigInt(store.incident!.opening),events:PointsEvent[]=[];store.subscribePoints(e=>events.push(e));
 for(let ms=0;ms<=6500;ms+=heistDebitIntervalMs)store.advanceHeist('1',ms);
 const debits=events.filter(e=>e.kind==='stolen');assert.equal(debits.length,7);
 assert.equal(debits.reduce((s,e)=>s+e.points,0n),heistFinancials(opening,6500).stolen);
 const before=current(store);store.advanceHeist('1',6750,'player');
 assert.equal(events.filter(e=>e.kind==='recovered').length,1);
 assert.equal(events.find(e=>e.kind==='recovered')!.points,BigInt(current(store).recovered));
 assert.equal(events.filter(e=>e.kind==='stolen').reduce((s,e)=>s+e.points,0n),BigInt(current(store).stolen));
 assert.equal(events.filter(e=>e.kind==='earned').reduce((s,e)=>s+e.points,0n),BigInt(current(store).gross)-BigInt(before.gross));
 const count=events.length;store.advanceHeist('1',6750,'player');assert.equal(events.length,count);
});
test('full heist at half-second intervals reaches the same budget, and early catches show no loss or recovery',async()=>{
 const store=fresh('15');await disclose(store,1,15,'Legendary');store.startIncident('heist','1','15','Legendary');
 const events:PointsEvent[]=[];store.subscribePoints(e=>events.push(e));
 for(let ms=0;ms<=15000;ms+=heistDebitIntervalMs)store.advanceHeist('1',ms);
 assert.equal(events.filter(e=>e.kind==='stolen').length,24);assert.equal(store.incident!.stolen,store.incident!.budget);
 store.finishIncident('1',false);store.startIncident('heist','2','15','Legendary');events.length=0;
 store.advanceHeist('2',2000,'player');assert.ok(events.some(e=>e.kind==='earned'));assert.ok(!events.some(e=>e.kind==='stolen'||e.kind==='recovered'));
});

test('point effects baseline restored totals, preserve huge gains, and reset between runs',()=>{
 const total=10n**80n,tracker=new PointGainTracker({runId:'restored',total});
 assert.equal(tracker.observe({runId:'restored',total}),undefined);
 assert.deepEqual(tracker.observe({runId:'restored',total:total+9007199254740993n}),{runId:'restored',points:9007199254740993n});
 assert.equal(tracker.observe({runId:'restored',total:total+9007199254740993n}),undefined);
 assert.deepEqual(tracker.observe({runId:'new',total:9n}),{runId:'new',points:9n});
 assert.equal(tracker.observe(undefined),undefined);
});
test('point effects reconcile real awards, theft recovery and completion without celebrating theft',async()=>{
 const store=fresh('15'),tracker=new PointGainTracker(store.positivePoints),opening=store.positivePoints!.total;let shown=0n;
 const unsubscribe=store.subscribe(()=>{shown+=tracker.observe(store.positivePoints)?.points||0n;});
 await disclose(store,1,15,'Legendary');store.startIncident('heist','1','15','Legendary');
 const beforeTheft=shown;store.advanceHeist('1',6000);assert.equal(shown,beforeTheft);assert.ok(BigInt(current(store).stolen)>0n);
 store.incidentWork('1',{heistFootprints:1});assert.ok(shown>beforeTheft);
 const beforeRecovery=shown;store.advanceHeist('1',9000,'player');assert.ok(shown>beforeRecovery);assert.ok(BigInt(current(store).recovered)>0n);
 store.finishIncident('1',true);store.finish('completed');
 assert.equal(shown+opening,BigInt(current(store).gross)+BigInt(current(store).dividend)+BigInt(current(store).recovered));
 assert.equal(shown+opening-netPoints(current(store)),BigInt(current(store).stolen));
 const settled=shown;store.mergeCabinet(store.snapshot().cabinet);assert.equal(shown,settled);unsubscribe();
});
test('point popups wave upward and expire on schedule; reduced motion only fades',()=>{
 const duration=scorePopupStyle.durationMs;assert.ok(duration>0);assert.ok(scorePopupStyle.fadeStart>0&&scorePopupStyle.fadeStart<1);
 const first=pointPopupPose(duration*.1),later=pointPopupPose(duration*.4),end=pointPopupPose(duration);
 assert.ok(first.x>0);assert.ok(later.x<0);assert.ok(later.y<first.y);assert.equal(end.opacity,0);assert.equal(end.complete,true);
 assert.equal(pointPopupPose(duration-1).complete,false);
 for(const elapsed of [0,.1,.4,.8,1].map(t=>t*duration)){const pose=pointPopupPose(elapsed,true);assert.equal(pose.x,0);assert.equal(pose.y,0);assert.equal(pose.scale,1);assert.equal(pose.opacity,pointPopupPose(elapsed).opacity);}
});

test('rules are closed, unique, documented and have complete original SVG artwork',()=>{validateRules();assert.equal(new Set(meritRules.map(r=>r.id)).size,meritRules.length);for(const rule of meritRules)assert.ok(describe(rule.formula).length);assert.equal(badgeRules.length,44);assert.equal(new Set(Object.values(badgeArtwork)).size,badgeRules.length);for(const b of badgeRules){assert.match(badgeSVG(b.id),/viewBox="0 0 64 64"/);assert.doesNotMatch(badgeSVG(b.id),/<script|onload|href=/);}assert.match(guidePath,new RegExp(rulesIdentity));});
test('DSL uses exact integer arithmetic and rejects missing or invalid facts',()=>{assert.equal(evaluate(operation('ceilDivide',integer(1),integer(10)),{}),1n);assert.equal(evaluate(operation('multiply',integer(10n**100n),integer(25)),{}),25n*10n**100n);assert.throws(()=>evaluate({variable:'missing'},{}));assert.throws(()=>evaluate(operation('floorDivide',integer(-1),integer(10)),{}));assert.throws(()=>evaluate({lookup:'unknown',key:'rarity'},{rarity:'Common'},rarityTables));});
for(const [cycle,factor,remaining]of [[250,1,0],[251,2,20],[270,2,1],[271,1,0],[500,1,0],[501,3,10],[510,3,1],[511,1,0],[1001,5,4],[1004,5,1],[1005,1,0],[5001,10,1],[5002,1,0],[10001,10,1],[10002,1,0]] as const)test(`cycle ${cycle} has only ×${factor} with ${remaining} cycles remaining`,()=>assert.deepEqual([cycleAuthority(String(cycle)).factor,cycleAuthority(String(cycle)).remaining],[factor,remaining]));
test('permanent momentum never appears, even at arbitrary precision ordinals',()=>{assert.equal(cycleAuthority(10n**100n+1n).factor,10);assert.equal(cycleAuthority(10n**100n+2n).factor,1);});
for(const [ms,stolen,percent,recovered,loss]of [[2000,0,10000,0,0],[4000,1000,10000,1000,0],[6000,3000,8200,2460,540],[9000,6000,5500,3300,2700],[12000,9000,2800,2520,6480],[14000,11000,1000,1100,9900],[15000,12000,0,0,12000]] as const)test(`heist financial fixture at ${ms}ms`,()=>{const f=heistFinancials(150000n,ms,true);assert.equal(f.budget,12000n);assert.deepEqual([f.stolen,f.recoveryBasisPoints,f.recovery,f.stolen-f.recovery],[stolen,percent,recovered,loss].map(BigInt));});
test('recovery is still at least ten percent just before timeout, never after it',()=>{const before=heistFinancials(150000n,14999,true),after=heistFinancials(150000n,15000,true);assert.equal(before.stolen,11999n);assert.equal(before.recovery,1200n);assert.equal(after.recovery,0n);});
test('tiny balances round recovery upward without inventing debt or excess refunds',()=>{for(let score=0;score<250;score++)for(const ms of [0,3000,4000,6000,14000,14999,15000]){const f=heistFinancials(BigInt(score),ms,true);assert.ok(f.stolen<=BigInt(score));assert.ok(f.recovery<=f.stolen);if(ms<15000)assert.ok(f.recovery*10n>=f.stolen);}assert.equal(heistFinancials(0n,14999,true).recovery,0n);});
test('all numerical distinctions stack at independently calculated rates',()=>{for(const [ordinal,expected]of [[30,28],[33,506],[100,251]])assert.equal(meritRules.filter(r=>r.category==='Numerical distinctions').reduce((sum,r)=>sum+evaluate(r.formula,{ordinal},rarityTables),0n),BigInt(expected));});
test('fifteen ordinary lines reconcile publication, mathematics, appointments, bingo and decade award',async()=>{const store=fresh('15');await disclose(store,1,15);assert.equal(current(store).categories.Publication,'253');assert.equal(current(store).categories['Numerical distinctions'],'691');assert.equal(current(store).categories.Companions,'1700');assert.equal(current(store).categories.Achievements,'10500');assert.equal(netPoints(current(store)),13153n);store.finish('completed');assert.equal(current(store).dividend,'7815');assert.equal(netPoints(current(store)),20968n);assert.ok(decodeScoringRun(current(store)));});
for(const [rarity,basic]of [['Common',100n],['Uncommon',500n],['Rare',5000n],['Legendary',350000n],['Mythic',5000000n]] as const)test(`${rarity} repeated singleton appointments retain their full salary and entrance grants`,async()=>{const store=fresh('15');await disclose(store,1,15,rarity);assert.equal(BigInt(current(store).categories.Companions!),7n*basic+1000n);assert.equal(current(store).counters.appointments,'7');});
test('pairs and tenth-appointment loyalty are supplements, not duplicate appointments',async()=>{const store=fresh('30');await disclose(store,1,30,'Rare',true);assert.equal(current(store).counters.appointments,'14');assert.equal(current(store).categories.Companions,String(14n*(1000n+250n)*5n+1000n+500n*5n));assert.equal(current(store).badges.committee,'1');});
test('same evidence cannot pay twice and snapshots cannot mutate custody',async()=>{const store=fresh('15');await disclose(store,1,15);const before=current(store);await store.disclose('1',lines(1,15),policy,async()=>evidence(1,15,'15','Mythic'));assert.deepEqual(current(store),before);const copy=current(store);copy.gross='999999999';assert.equal(current(store).gross,before.gross);});
test('reveal-all and single-line disclosure retain the same boost totals',async()=>{const slow=fresh('1005'),fast=fresh('1005');for(let i=1;i<=1005;i++)await disclose(slow,i,1,undefined);await disclose(fast,1,1005,undefined);assert.equal(netPoints(current(slow)),netPoints(current(fast)));assert.deepEqual(current(slow).buckets,current(fast).buckets);assert.equal(current(slow).counters.boosted,'54');});
test('cache work cannot manufacture fresh HR or glyph work',async()=>{const store=fresh('15');store.receive({...packet(1,15),global:{cacheLookup:'1',cacheDisposition:'1',priorExam:'5',priorReuse:'1'},closing:{complete:'1'}});await store.disclose('1',lines(1,15),undefined,async()=>[]);assert.equal(current(store).categories['Procedural work'],'59');assert.equal(current(store).buckets['hrPlanning|1'],undefined);assert.equal(current(store).buckets['allocation|1'],undefined);});
test('truncated narration cannot truncate complete structured work',()=>{const work=parseStructuredWork({schema:'slopbuzz-work/v1',complete:true,ordinals:{global:{runtime:'1',complete:'1'},'1':{hrPlanning:'1'},'1000':{acceptedGlyph:'8'},'1001':{ballot:'2'}}});assert.ok(work);const receipt=scoringEvidence(work,'1',1000,'1000');assert.equal(receipt.complete,true);assert.deepEqual(receipt.cycles['1000'],{acceptedGlyph:'8'});assert.deepEqual(receipt.closing,{complete:'1',ballot:'2'});assert.equal(parseStructuredWork({schema:'slopbuzz-work/v1',complete:true,ordinals:{'1':{madeUp:'5'}}}),undefined);});
test('unavailable companion evidence preserves output and explicitly marks the score partial',async()=>{const store=fresh('15');store.receive(packet(1,15));await store.disclose('1',lines(1,15),policy,async()=>{throw Error('offline');});assert.equal(current(store).verification.through,'15');assert.equal(current(store).verification.unscored,'7');assert.equal(current(store).partial,true);assert.equal(current(store).categories.Companions,undefined);});
test('late asynchronous evidence cannot enter a replacement run',async()=>{const store=fresh('15');let deliver!:(d:Discovery[])=>void;const pending=store.disclose('1',lines(1,15),policy,()=>new Promise(resolve=>{deliver=resolve;}));store.begin('30',policy);const before=current(store);deliver(evidence(1,15,'15','Mythic'));await pending;assert.deepEqual(current(store),before);});
test('completion requires full disclosure and no unsettled incident; stopped runs have no dividend',async()=>{const store=fresh('15');assert.throws(()=>store.finish('completed'));await disclose(store,1,15);assert.equal(store.startIncident('heist','1','15','Common'),true);assert.throws(()=>store.finish('completed'));store.finish('stopped');assert.equal(current(store).dividend,'0');const points=netPoints(current(store));store.finish('completed');assert.equal(netPoints(current(store)),points);});
test('heist debit is fixed at opening balance and recovery is not fresh income',async()=>{const store=fresh('15');await disclose(store,1,15,'Mythic');const opening=netPoints(current(store));store.startIncident('heist','1','15','Mythic');store.incidentWork('1',{heistCase:1,heistSuspect:3,heistTactic:1});const earned=current(store).gross;store.advanceHeist('1',9000,'player');const f=heistFinancials(opening,9000,true),r=current(store);assert.equal(r.stolen,String(f.stolen));assert.equal(r.recovered,String(f.recovery));assert.equal(BigInt(r.gross)-BigInt(earned),25000n);assert.equal(r.counters.heists,'1');const once=current(store);store.advanceHeist('1',10000,'player');assert.deepEqual(current(store),once);});
test('catching during grace prevents theft and unlocks recognition; timeout never recovers',async()=>{for(const [time,resolution]of [[2000,'player'],[15000,'automatic']] as const){const store=fresh('15');await disclose(store,1,15);store.startIncident('heist','1','15','Common');store.advanceHeist('1',time,resolution);assert.equal(current(store).recovered,'0');assert.equal(current(store).badges.untouched,resolution==='player'?'1':undefined);assert.equal(current(store).counters.heists,resolution==='player'?'1':undefined);}});
test('clock repeats and cancellation cannot add duplicate losses or refund stolen points',async()=>{const store=fresh('15');await disclose(store,1,15);store.startIncident('heist','1','15','Common');store.advanceHeist('1',9000);const stolen=current(store).stolen;store.advanceHeist('1',9000);assert.equal(current(store).stolen,stolen);store.advanceHeist('1',9000,'cancelled');store.finishIncident('1',false);assert.equal(current(store).stolen,stolen);assert.equal(current(store).recovered,'0');assert.equal(current(store).counters.heists,undefined);});
test('incidents retain their cycle factor, enforce per-incident caps and reject late owners',async()=>{const store=fresh('300');await disclose(store,1,260,undefined);store.startIncident('flight','1','260','Rare');store.incidentWork('1',{flightManifest:1,flightCrew:99,flightLoop:99});assert.equal(current(store).buckets['flightManifest|10'].points,'1000');assert.equal(current(store).buckets['flightCrew|10'].quantity,'3');assert.equal(current(store).buckets['flightLoop|10'].quantity,'3');const before=netPoints(current(store));store.incidentWork('1',{flightLoop:99});assert.equal(netPoints(current(store)),before);const owner=store.runId;store.finishIncident('1',true,'clerk');store.begin('300',policy);store.incidentWork('1',{flightLanding:1},owner);assert.equal(current(store).categories['Extraordinary operations'],undefined);});
test('reorganizations use warrants and base rates even during boosted cycles',async()=>{const store=fresh('300');await disclose(store,1,251,undefined);assert.equal(current(store).warrants,'3');for(let i=0;i<3;i++)assert.equal(store.reorganized(['hearts','bars'],true,true),true);const points=current(store).categories['Extraordinary operations'];assert.equal(points,String(3*(100+8*(25+50+25+10+25)+56+100+100)));assert.equal(store.reorganized(['cheese'],false,true),false);assert.equal(current(store).partitions.includes('cheese'),false);await disclose(store,252,1,undefined);assert.equal(current(store).buckets['moveResume|1'].points,'750');assert.equal(current(store).buckets['moveResume|2'],undefined);});
test('literacy counts real appointed identities and each inspection once per run',async()=>{const store=fresh('30');store.inspect('biography','not-appointed');assert.equal(current(store).categories['Office literacy'],undefined);await disclose(store,1,15);const id=current(store).verification.seen[0];store.inspect('biography',id);store.inspect('biography',id);store.inspect('department','reception');store.inspect('department','reception');store.inspect('evidence','NOTARY');store.inspect('curiosity','stamp:0');assert.equal(current(store).categories['Office literacy'],'60');});
test('reload retains exact net balance and cabinet; reset begins a fresh run',async()=>{const storage=new MemoryStorage(),store=fresh('15',storage);await disclose(store,1,15,'Legendary');store.startIncident('heist','1','15','Legendary');store.advanceHeist('1',9000);const value=netPoints(current(store)),reloaded=new EnterpriseScoringService(storage);assert.equal(netPoints(current(reloaded)),value);assert.equal(current(reloaded).status,'interrupted');assert.equal(reloaded.snapshot().cabinet.legendary.tier,'1');reloaded.begin('15',policy);assert.equal(current(reloaded).gross,'9');assert.equal(reloaded.snapshot().cabinet.legendary.tier,'1');assert.equal(current(reloaded).badges.legendary,undefined);});
test('cabinet merging preserves earliest dates and highest tiers without importing points',()=>{const store=fresh();store.mergeCabinet({century:{tier:'3',firstEarned:now}});store.mergeCabinet({century:{tier:'1',firstEarned:'2026-11-19T12:00:00.000Z'},invented:{tier:'999',firstEarned:now}});assert.deepEqual(store.snapshot().cabinet.century,{tier:'3',firstEarned:'2026-11-19T12:00:00.000Z'});assert.equal(store.snapshot().cabinet.invented,undefined);assert.equal(netPoints(current(store)),14n);});
test('legacy receipts remain available without being rescored',()=>{const storage=new MemoryStorage(),old=newPortfolio('old','15',policy,now);storage.setItem(portfolioStorageKey,JSON.stringify({current:old}));const service=new EnterpriseScoringService(storage);assert.equal(service.snapshot().legacy?.rules,'companion-portfolio/v1');assert.equal(service.snapshot().current,undefined);});
test('storage denial preserves exact in-memory scoring',async()=>{const store=new EnterpriseScoringService({getItem(){throw Error('denied');},setItem(){throw Error('denied');}});store.begin('15',policy);await disclose(store,1,15);assert.equal(netPoints(current(store)),13153n);assert.equal(store.snapshot().persistent,false);});
test('malformed persisted negative or duplicate financial custody is rejected',async()=>{const store=fresh('15');await disclose(store,1,15);const r=current(store);for(const patch of [{gross:'-1'},{stolen:'10000000000'},{recovered:'1'},{identity:'unknown'}])assert.equal(decodeScoringRun({...r,...patch}),undefined);});
test('browser-style locale grouping preserves every digit of huge integer totals',()=>{assert.equal(formatPoints(123456789n,'en-US'),'123,456,789');assert.equal(formatPoints(123456789n,'de-DE'),'123.456.789');assert.equal(formatPoints(123456789n,'fr-FR'),'123\u202f456\u202f789');assert.equal(formatPoints(123456789n,'en-IN'),'12,34,56,789');const huge=10n**100n+9007199254740993n;assert.equal(formatPoints(huge,'en-US').replaceAll(',',''),String(huge));});
test('generated guide documents every live rule and badge using its exact manifest',()=>{const html=renderScoringGuide();for(const r of meritRules)assert.ok(html.includes('id="rule-'+r.id+'"'),r.id);for(const b of badgeRules)assert.ok(html.includes(b.title));assert.ok(html.includes(rulesIdentity));assert.ok(html.includes('12,000'));assert.ok(html.includes('2,460'));assert.doesNotMatch(html,/eval\(|new Function/);});
test('current guidance can evolve without rewriting archived scoring editions',async()=>{
 const directory='catalog/scoring-archives',files=(await readdir(directory)).filter(f=>/^[a-f0-9]{8}\.json$/.test(f));
 const before=await Promise.all(files.map(f=>readFile(directory+'/'+f,'utf8'))),pages=await scoringGuideTemplates(),live=pages.find(([,path])=>path==='scoring')![0];
 assert.deepEqual(await Promise.all(files.map(f=>readFile(directory+'/'+f,'utf8'))),before);
 assert.doesNotMatch(live,/Reveal-all pays|Grace begins only once controls|a hidden tab and reorganization freeze/);
 for(const raw of before){const saved=JSON.parse(raw),html=pages.find(([,path])=>path===`scoring/${saved.manifest.version}/${saved.identity}`)![0];assert.match(html,/class="archived-scoring-notice"/);assert.equal(html.replace(/<p class="archived-scoring-notice">.*?<\/p>/,''),saved.html);}
 assert.match(live,/Only a run authorized with Enable executive hovering earns Enterprise Points/);
});
test('long runs keep a bounded receipt list and aggregates, without per-ordinal dedup logs',async()=>{const store=fresh('15000');for(let start=1;start<=15000;start+=100)await disclose(store,start,100,undefined);const r=current(store);assert.equal(r.recent.length,100);assert.equal(r.verification.through,'15000');assert.ok(JSON.stringify(r).length<90000);assert.ok(Object.keys(r.buckets).length<150);assert.ok(decodeScoringRun(r));});
test('Stop freezes the receipt before late companion evidence returns',async()=>{const store=fresh('15');store.receive(packet(1,15));let deliver!:(value:Discovery[])=>void;const pending=store.disclose('1',lines(1,15),policy,()=>new Promise(resolve=>{deliver=resolve;}));store.finish('stopped');const before=current(store);deliver(evidence(1,15,'15'));await pending;assert.deepEqual(current(store),before);assert.equal(current(store).verification.through,'0');assert.equal(current(store).categories.Companions,undefined);assert.equal(current(store).dividend,'0');assert.ok(decodeScoringRun(current(store)));});
test('late evidence cannot alter either the previous banked receipt or its replacement',async()=>{const store=fresh('15');store.receive(packet(1,15));let deliver!:(value:Discovery[])=>void;const pending=store.disclose('1',lines(1,15),policy,()=>new Promise(resolve=>{deliver=resolve;}));const old=store.runId;store.begin('30',policy);const before=current(store),previous=store.snapshot().saved;deliver(evidence(1,15,'15'));await pending;assert.deepEqual(current(store),before);assert.deepEqual(store.snapshot().saved,previous);assert.equal(store.snapshot().saved!.id,old);assert.equal(store.snapshot().saved!.categories.Companions,undefined);assert.equal(store.snapshot().saved!.status,'replaced');});
test('a stale tab merges badges without overwriting a newer banked run receipt',async()=>{const storage=new MemoryStorage(),running=fresh('15',storage),stale=new EnterpriseScoringService(storage);await disclose(running,1,15);running.finish('completed');const bank=storage.getItem(scoringStorageKey);stale.mergeCabinet(JSON.parse(storage.getItem(cabinetStorageKey)!));assert.equal(storage.getItem(scoringStorageKey),bank);assert.equal(stale.snapshot().cabinet.ratified.tier,'1');assert.equal(current(stale).status,'interrupted');});

test('firing deducts half the current net once, retains historical points and produces an auditable terminal receipt',async()=>{
 const store=fresh('15');await disclose(store,1,15);const before=netPoints(current(store)),identity=current(store).identity;
 assert(store.fire());const failed=current(store);assert.equal(failed.status,'failed');assert.equal(failed.firingDebits,String(before/2n));assert.equal(netPoints(failed),before-before/2n);assert.equal(failed.dividend,'0');assert.equal(failed.badges.fired,'1');assert.equal(store.fire(),false);assert.deepEqual(current(store),failed);
 const {auditLeaderboardReceipt}=await import('../deploy/leaderboard-audit.ts'),{publicationReceipt}=await import('../web/leaderboard-model.ts');const receipt=publicationReceipt(failed)!;assert(receipt);assert.equal(auditLeaderboardReceipt(receipt).run.identity,identity);
 assert.throws(()=>auditLeaderboardReceipt({...receipt,run:{...failed,firingDebits:'0'}}));
 store.begin('15','factor-resonance-v1');assert.equal(store.snapshot().saved!.firingDebits,failed.firingDebits);assert.equal(store.snapshot().cabinet.fired.tier,'1');
});
