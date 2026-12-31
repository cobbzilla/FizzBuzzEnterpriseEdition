import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LiveOfficeEngine,defaultLivePolicy,readLivePolicy,type LiveRuntime} from '../web/live-office-engine.ts';
import {EnterpriseScoringService,netPoints} from '../web/scoring-service.ts';
import {originalDesign} from '../web/office-design-model.ts';
import {foundingEstate} from '../web/office-layout.ts';
import {bestiary,catalogVersion} from '../catalog/bestiary.ts';
import type {LiveOfficeAction,LiveOfficePolicy,LiveOfficeSnapshot} from '../web/live-office-protocol.ts';
import {LiveOfficeStorage} from '../web/live-office-storage.ts';
import {LiveOfficeDelivery} from '../web/live-office-delivery.ts';
import type {LiveOfficeReply} from '../web/live-office-protocol.ts';
import {liveOffice,liveEstate} from '../web/office-live-state.ts';
import {RelocationCoordinator,type EstateEvent} from '../web/office-relocation-model.ts';
import type {HeistCompanion} from '../web/office-heist-model.ts';
import {planFlight} from '../web/office-flight-model.ts';
import {planRace} from '../web/office-race-model.ts';
const text=(n:number)=>n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);
const cast=Object.values(bestiary).slice(0,3);
const rehearsalCast:HeistCompanion[]=[...['🐌','🐙'].map(emoji=>Object.values(bestiary).find(c=>c.emoji===emoji)!),{id:'security-ghost-v1',name:'Ghost of Pending Approval',emoji:'👻'}];
function response(start:number,count:number){return new Response(JSON.stringify({schema:'slopbuzz-execution/v1',text:Array.from({length:count},(_,i)=>text(start+i)+'\n').join(''),trace:{events:Array.from({length:count},(_,i)=>({ordinal:String(start+i),kind:'PUBLICATION',office:'Publication',finding:'Published the supplied number.',document:text(start+i)})),omitted:0,work:{schema:'slopbuzz-work/v1',complete:true,ordinals:{}}}}),{headers:{'Content-Type':'application/json','X-SlopBuzz-Cache':'MISS'}});}
function fixture(policy:Partial<LiveOfficePolicy>={}){
 const requests:string[]=[];
 const runtime:LiveRuntime={
  async proclamation(path){requests.push(path);const u=new URL(path,'https://example.test');return response(Number(u.searchParams.get('start')||1),Number(u.searchParams.get('count')||u.searchParams.get('limit')));},
  async request(path){const u=new URL(path,'https://example.test');if(u.pathname==='/companions/catalog')return Response.json({schema:'slopbuzz-companions/v1',version:catalogVersion,tickets:1000000000,entries:Object.values(bestiary)});
   const start=Number(u.searchParams.get('start')),mandate=u.searchParams.get('seed'),strategy=u.searchParams.get('strategy');
   return Response.json({schema:'slopbuzz-companion-window/v2',seedPolicy:'mandate-v1',mandateSeed:mandate,catalogVersion,strategy,start:String(start),count:100,assignments:Array.from({length:100},(_,i)=>{const ordinal=start+i,c=cast[ordinal%3];return {ordinal:String(ordinal),flavor:text(ordinal),companionId:c.id,ticket:42,factors:{factors:'3',cofactor:'1',complete:true,divisions:1,divisionBudget:128,trialPrimeCeiling:97}};}).filter(a=>/^(Fizz|Buzz)/.test(a.flavor))});}
 };
 const storage=new Map<string,string>(),scoring=new EnterpriseScoringService({getItem:key=>storage.get(key)||null,setItem:(key,value)=>{storage.set(key,value);}});
 const engine=new LiveOfficeEngine('test-session',runtime,scoring);let now=0;
 const command=(action:LiveOfficeAction,id=crypto.randomUUID())=>engine.command({id,session:engine.session,run:engine.snapshot().run,action});
 const start=(mandate='120')=>command({kind:'start',mandate,policy:{...defaultLivePolicy,cadence:'0',heists:false,flights:false,races:false,...policy},layout:foundingEstate,design:originalDesign()});
 const tick=async(ms=100)=>{now+=ms;engine.tick(now);for(let i=0;i<12;i++)await Promise.resolve();};
 const until=async(predicate:(s:LiveOfficeSnapshot)=>boolean,max=12000)=>{for(let i=0;i<max&&!predicate(engine.snapshot());i++)await tick();assert.ok(predicate(engine.snapshot()),JSON.stringify({status:engine.snapshot().status,through:engine.snapshot().through,error:engine.snapshot().error}));};
 return {engine,scoring,runtime,requests,command,start,tick,until,storage};
}
for(const capture of [false,true])test(`natural heists ${capture?'retire after ten captures':'continue beyond three unattended attempts'} with aviation and races enabled`,async()=>{
 const f=fixture({heists:true,flights:true,races:true,cat:false}),seen=new Set<number>(),ordinals:string[]=[];let flights=0,races=0;
 f.start('99999999999999999');
 try{
  for(let i=0;i<65000&&BigInt(f.engine.snapshot().through)<1101n;i++){
   await f.tick(250);const s=f.engine.snapshot();
   if(s.flight)flights++;if(s.race)races++;
   if(s.heist&&!seen.has(s.heist.id)){
    seen.add(s.heist.id);ordinals.push(s.heist.plan.ordinal);
    if(capture){assert(f.command({kind:'incident',model:'heist',incident:s.heist.id,method:seen.size%2?'intercept':'recover',args:seen.size%2?[s.heist.holder]:['biscuit']}));}
   }
  }
  assert(BigInt(f.engine.snapshot().through)>=1101n);assert(flights>0&&races>0);
  assert.deepEqual(ordinals,capture?['99','252','282','444','515','545','666','828','858','969']:['99','252','282','444','515','545','666','828','858','969','999']);
  const account=f.scoring.snapshot().current!;assert.equal(account.counters.heists,capture?'10':undefined);assert.equal(account.badges.stampRetirement,capture?'1':undefined);assert.equal(f.engine.incidents.heistsRetired,capture);
  if(capture){assert.equal(f.engine.incidents.admits('heist','2442'),false);f.command({kind:'policy',policy:{heists:false}});f.command({kind:'policy',policy:{heists:true}});assert(f.engine.incidents.heistsRetired);}
  f.start('111');assert.equal(f.engine.incidents.heistsRetired,false);assert.equal(f.scoring.snapshot().current!.counters.heists,undefined);assert.equal(f.scoring.snapshot().cabinet.stampRetirement?.tier,capture?'1':undefined);
 }finally{f.command({kind:'stop'});}
});
test('run mode is immutable and retired reveal commands cannot bypass 3D playback',async()=>{
 const f=fixture({companions:false});f.start('15');await f.until(s=>s.through==='1');const before=f.engine.snapshot();
 assert.equal(f.command({kind:'reveal'}),false);assert.equal(f.command({kind:'policy',policy:{hovering:false}}),false);assert.equal(f.engine.snapshot().policy.hovering,true);
 assert(f.command({kind:'policy',policy:{cadence:'225'}}));assert.equal(f.engine.snapshot().through,before.through);await f.until(s=>BigInt(s.through)>1n);assert(f.engine.snapshot().cue);assert(netPoints(f.scoring.snapshot().current!)>0n);
});
test('text-only output owns its progress without a score account, including incidental cabinet updates',async()=>{
 const f=fixture({hovering:false,companions:false,cadence:'225'}),points:unknown[]=[];f.engine.subscribe(e=>{if(e.kind==='score')points.push(...e.points);});f.start('15');await f.until(s=>s.through==='3');
 const before=f.engine.snapshot();f.command({kind:'pause',value:true});f.scoring.custodialCapture(1,1,'ant',1);assert.equal(f.engine.snapshot().run,before.run);assert.equal(f.engine.snapshot().through,'3');assert.equal(f.scoring.snapshot().current,undefined);
 assert.equal(f.command({kind:'policy',policy:{hovering:true}}),false);f.command({kind:'pause',value:false});await f.until(s=>s.status==='completed');assert.deepEqual(f.engine.joined().folios.map(x=>x.text),Array.from({length:15},(_,i)=>text(i+1)));assert.deepEqual(points,[]);
 const restored=new LiveOfficeEngine('recovered',f.runtime,f.scoring,foundingEstate,undefined,undefined,undefined,undefined,undefined,f.engine.snapshot());assert.equal(restored.snapshot().run,before.run);assert.equal(restored.snapshot().through,'15');assert.equal(restored.snapshot().status,'completed');assert.equal(restored.snapshot().policy.hovering,false);
});
test('a silent text run retains an earlier banked score without changing it',async()=>{
 const f=fixture({companions:false});f.start('3');await f.until(s=>s.status==='completed');const banked=f.scoring.snapshot();
 f.command({kind:'start',mandate:'15',policy:{...defaultLivePolicy,hovering:false,companions:false,cadence:'0'},layout:foundingEstate,design:originalDesign()});await f.until(s=>s.status==='completed');assert.deepEqual(f.scoring.snapshot(),banked);assert.notEqual(f.engine.snapshot().run,banked.current!.id);assert.equal(f.engine.snapshot().through,'15');
});
test('earned auxiliary driving keeps production running and rejects commands from another view',async()=>{
 const f=fixture({hovering:true,companions:false,cadence:'0'});f.start('100');await f.until(s=>s.through==='1');f.engine.custodial.unlock();
 const command=(action:LiveOfficeAction,owner:string)=>f.engine.command({id:crypto.randomUUID(),session:f.engine.session,run:f.engine.snapshot().run,action},owner);
 assert(command({kind:'custodial-start'},'driver'));const d=f.engine.snapshot().custodial!.drive!;assert.equal(f.engine.incidents.active,false);
 assert(!command({kind:'custodial-input',drive:d.id,forward:1,turn:0,active:true},'observer'));assert(!command({kind:'custodial-end',drive:d.id},'observer'));
 for(let i=0;i<20;i++){command({kind:'custodial-input',drive:d.id,forward:1,turn:0,active:true},'driver');await f.tick(100);}
 assert(BigInt(f.engine.snapshot().through)>1n);assert(f.engine.snapshot().custodial!.drive);assert.equal(f.scoring.snapshot().current!.counters.custodialDrives,'1');
 const elapsed=f.engine.snapshot().custodial!.drive!.elapsed;f.command({kind:'pause',value:true});await f.tick(1000);assert.equal(f.engine.snapshot().custodial!.drive!.elapsed,elapsed);
 f.command({kind:'pause',value:false});f.command({kind:'stop'});assert.equal(f.engine.snapshot().custodial!.drive,undefined);assert.equal(f.engine.snapshot().custodial!.cooldownMs,20000);
});
for(const incident of ['heist','flight','race','roomba'] as const)test(`putting yields to ${incident}, keeps the accepted shot and resumes only on request`,async()=>{
 const f=fixture({hovering:false,companions:false,cadence:'225'});f.start('300');await f.until(s=>s.through==='1');const own=(action:LiveOfficeAction,view='golfer')=>f.engine.command({id:crypto.randomUUID(),session:f.engine.session,run:f.engine.snapshot().run,action},view);
 assert(own({kind:'putting',action:{method:'start'}}));const r=f.engine.snapshot().putting!.round!;assert(!own({kind:'putting',action:{method:'resume',round:r.id}},'spectator'));assert(own({kind:'putting',action:{method:'putt',round:r.id,revision:r.ball.revision,angle:Math.PI/2,power:.2}}));
 if(incident==='heist')assert(own({kind:'heist-rehearsal',actors:rehearsalCast}));
 if(incident==='flight'){f.engine.flight.start(planFlight('300','30','FizzBuzz','factor-resonance-v1',cast));assert(own({kind:'incident',model:'flight',incident:f.engine.flight.snapshot!.id,method:'turn',args:[0]}));}
 if(incident==='race'){f.engine.race.start(planRace('300','60',cast));assert(own({kind:'incident',model:'race',incident:f.engine.race.snapshot!.id,method:'support',args:[1]}));}
 if(incident==='roomba'){f.engine.custodial.unlock();assert(own({kind:'custodial-start'}));}
 assert.equal(f.engine.snapshot().putting!.round!.owner,undefined);await f.tick(1000);const away=f.engine.snapshot().putting!.round!;assert.equal(away.id,r.id);assert.equal(away.strokes,1);assert.notEqual(away.ball.x,r.ball.x);
 f.engine.incidents.finish('cancelled');f.engine.custodial.stop();assert.equal(f.engine.snapshot().putting!.round!.owner,undefined);assert(own({kind:'putting',action:{method:'resume',round:r.id}}));assert.equal(f.engine.snapshot().putting!.round!.owner,'golfer');
 f.command({kind:'pause',value:true});const frozen=f.engine.snapshot().putting!.round!.ball;await f.tick(1000);assert.deepEqual(f.engine.snapshot().putting!.round!.ball,frozen);f.command({kind:'stop'});assert.equal(f.engine.snapshot().putting!.round!.status,'suspended');
});
test('natural numerical completion preserves a current drive and freezes its completed account',async()=>{
 const f=fixture({hovering:true,companions:false,cadence:'0'});f.start('3');await f.until(s=>s.through==='1');f.engine.custodial.unlock();f.command({kind:'custodial-start'});const d=f.engine.snapshot().custodial!.drive!;
 await f.until(s=>s.status==='completed');assert(f.engine.snapshot().custodial!.drive);const before=f.scoring.snapshot().current!;
 assert.equal(f.scoring.custodialAward('custodialExpert',d.id,1,before.id),false);await f.tick(250);assert.deepEqual(f.scoring.snapshot().current,before);
});
for(const completed of [false,true])test(`a replacement owner retains a ${completed?'completed':'browser-interrupted'} receipt without restarting its mandate`,async()=>{
 const f=fixture({hovering:true,companions:false,cadence:completed?'0':'225'});f.start('15');await f.until(s=>completed?s.status==='completed':s.through==='1');const before=f.scoring.snapshot().current!;
 const scoring=new EnterpriseScoringService({getItem:key=>f.storage.get(key)||null,setItem:(key,value)=>{f.storage.set(key,value);}});
 const policy={...f.engine.snapshot().policy,flights:false,heists:false,races:false};const replacement=new LiveOfficeEngine('replacement',f.runtime,scoring,undefined,undefined,undefined,policy);replacement.tick(10000);await Promise.resolve();assert.deepEqual(replacement.snapshot().policy,policy);
 assert.equal(replacement.snapshot().status,completed?'completed':'interrupted');assert.equal(replacement.snapshot().run,before.id);assert.equal(replacement.snapshot().through,before.verification.through);assert.equal(netPoints(scoring.snapshot().current!),netPoints(before));assert.equal(f.requests.length,1);
});
test('malformed saved presentation settings retain safe defaults without losing valid opt-outs',()=>{
 assert.deepEqual(readLivePolicy(null),defaultLivePolicy);assert.deepEqual(readLivePolicy({flights:false,heists:'false',cadence:'-1',authority:[],runtime:'other',engine:'untrusted',hovering:false}),{...defaultLivePolicy,flights:false,hovering:false});
});
test('a shared rehearsal holds disclosure, respects Pause and finishes without points or appointments',async()=>{
 const f=fixture({hovering:true,companions:false,cadence:'0'});f.start('100');await f.until(s=>s.through==='1');
 const before=f.engine.joined();assert.equal(f.command({kind:'heist-rehearsal',actors:rehearsalCast}),true);
 assert.equal(f.engine.snapshot().heist!.plan.source,'rehearsal');assert.equal(f.engine.snapshot().mandate,'100');
 await f.tick(500);await f.tick(1000);assert.equal(f.engine.snapshot().through,'1');assert.deepEqual(f.scoring.snapshot(),before.score);assert.deepEqual(f.engine.joined().discoveries,before.discoveries);
 f.command({kind:'pause',value:true});const elapsed=f.engine.snapshot().heist!.elapsed;await f.tick(5000);assert.equal(f.engine.snapshot().heist!.elapsed,elapsed);assert.equal(f.engine.snapshot().through,'1');
 f.command({kind:'pause',value:false});await f.until(s=>!s.heist);assert.equal(f.engine.snapshot().heistRecords.at(-1)!.resolution,'automatic');
 await f.until(s=>BigInt(s.through)>1n);assert.equal(f.scoring.snapshot().current!.counters.heists,undefined);assert.equal(f.scoring.snapshot().current!.stolen,'0');assert.equal(f.requests.length,1);
});
for(const ending of ['stop','replace'] as const)test(`${ending} cancels a shared rehearsal without releasing stale output`,async()=>{
 const f=fixture({hovering:true,companions:false,cadence:'0'});f.start('100');await f.until(s=>s.through==='1');f.command({kind:'heist-rehearsal',actors:rehearsalCast});await f.tick(1000);
 const before=f.scoring.snapshot().current!;
 if(ending==='stop')f.command({kind:'stop'});else f.start('1');
 for(let i=0;i<20;i++)await f.tick(1000);assert.equal(f.engine.snapshot().heist,undefined);assert.equal(f.engine.snapshot().heistRecords.at(-1)!.resolution,'cancelled');
 const saved=ending==='stop'?f.scoring.snapshot().current!:f.scoring.snapshot().saved!;assert.equal(saved.id,before.id);assert.equal(saved.verification.through,before.verification.through);assert.equal(netPoints(saved),netPoints(before));
 assert.equal(f.engine.snapshot().through,'1');assert.equal(f.engine.snapshot().status,ending==='stop'?'stopped':'completed');
});
test('rehearsals reject stale runs, invalid casts and competing incidents without restarting an accepted command',async()=>{
 const f=fixture({hovering:false,companions:false,cadence:'225'});f.start('100');await f.until(s=>s.through==='1');
 assert.equal(f.command({kind:'heist-rehearsal',actors:cast}),false);
 const id=crypto.randomUUID(),run=f.engine.snapshot().run;assert.equal(f.command({kind:'heist-rehearsal',actors:rehearsalCast},id),true);await f.tick(500);await f.tick(500);const held=f.engine.snapshot().heist;
 assert.equal(f.command({kind:'heist-rehearsal',actors:rehearsalCast},id),true);assert.deepEqual(f.engine.snapshot().heist,held);
 assert.equal(f.command({kind:'heist-rehearsal',actors:rehearsalCast}),false);assert.deepEqual(f.engine.snapshot().heist,held);
 f.start('100');assert.equal(f.engine.command({id:crypto.randomUUID(),session:f.engine.session,run,action:{kind:'heist-rehearsal',actors:rehearsalCast}}),false);
 f.command({kind:'stop'});assert.equal(f.command({kind:'heist-rehearsal',actors:rehearsalCast}),false);assert.equal(f.engine.snapshot().heist,undefined);
});
for(const unavailable of [false,true])for(const policy of [{hovering:false,cadence:'225'},{hovering:false,cadence:'0'},{hovering:true,cadence:'0'}])test(`Pause holds late ${unavailable?'unavailable':'valid'} companion evidence before disclosure (${JSON.stringify(policy)})`,async()=>{
 const f=fixture(policy),request=f.runtime.request;let release!:(response:Response)=>void,pending:Response|undefined;
 f.runtime.request=async path=>{const response=await request(path);if(!path.startsWith('/companions/window'))return response;const answer=unavailable?new Response('{}',{status:503}):response;if(pending)return answer;pending=answer;return new Promise<Response>(resolve=>{release=resolve;});};
 f.start('15');await f.until(()=>!!release);f.command({kind:'pause',value:true});const before=f.engine.joined();release(pending!);
 for(let i=0;i<10;i++)await f.tick(1000);
 assert.equal(f.engine.snapshot().through,before.snapshot.through);assert.deepEqual(f.scoring.snapshot(),before.score);assert.deepEqual(f.engine.joined().folios,before.folios);
 f.command({kind:'pause',value:false});await f.until(s=>s.status==='completed');assert.equal(f.engine.snapshot().through,'15');assert.equal(f.requests.length,1);assert.equal(new Set(f.engine.joined().folios.map(f=>f.ordinal)).size,15);
});
for(const manualFirst of [false,true])test(`a single step releases one delayed publication and retains Pause (${manualFirst?'already stepped':'step after acquisition'})`,async()=>{
 const f=fixture({hovering:true}),request=f.runtime.request;let release!:(response:Response)=>void,pending:Response|undefined;
 f.runtime.request=async path=>{const response=await request(path);if(!path.startsWith('/companions/window'))return response;pending=response;return new Promise<Response>(resolve=>{release=resolve;});};
 f.start('15');
 if(manualFirst){await f.until(s=>s.status==='running');f.command({kind:'pause',value:true});for(const ordinal of ['1','2']){f.command({kind:'step'});await f.until(s=>s.through===ordinal);}f.command({kind:'step'});}
 await f.until(()=>!!release);if(!manualFirst)f.command({kind:'pause',value:true});release(pending!);
 if(!manualFirst){for(let i=0;i<10;i++)await f.tick(1000);assert.equal(f.engine.snapshot().through,'2');f.command({kind:'step'});}
 await f.until(s=>s.through==='3');for(let i=0;i<10;i++)await f.tick(1000);assert.equal(f.engine.snapshot().through,'3');assert.equal(f.engine.snapshot().paused,true);
 f.command({kind:'step'});await f.until(s=>s.through==='4');for(let i=0;i<10;i++)await f.tick(1000);assert.equal(f.engine.snapshot().through,'4');assert.equal(f.engine.snapshot().paused,true);
});
for(const mandate of ['0','15'])test(`Pause retains a late ${mandate}-line numerical response without repeating the request`,async()=>{
 const f=fixture({hovering:false,companions:false}),proclamation=f.runtime.proclamation;let release!:()=>void;
 f.runtime.proclamation=async path=>{const response=await proclamation(path);return new Promise<Response>(resolve=>{release=()=>resolve(response);});};
 f.start(mandate);await f.until(()=>!!release);f.command({kind:'pause',value:true});const score=f.scoring.snapshot();release();for(let i=0;i<10;i++)await f.tick(1000);
 assert.equal(f.engine.snapshot().status,'requesting');assert.equal(f.engine.joined().packet,undefined);assert.deepEqual(f.scoring.snapshot(),score);assert.equal(f.requests.length,1);
 f.command({kind:'pause',value:false});await f.until(s=>s.status==='completed');assert.equal(f.engine.snapshot().through,mandate);assert.equal(f.requests.length,1);
});
for(const action of ['stop','replace'] as const)test(`${action} discards late companion evidence without awarding an obsolete run`,async()=>{
 const f=fixture({hovering:true,cadence:'0'}),request=f.runtime.request;let release!:(response:Response)=>void,pending:Response|undefined;
 f.runtime.request=async path=>{const response=await request(path);if(!path.startsWith('/companions/window'))return response;pending=response;return new Promise<Response>(resolve=>{release=resolve;});};
 f.start('15');await f.until(()=>!!release);const prior=f.scoring.snapshot().current!;
 if(action==='stop')f.command({kind:'stop'});else f.start('1');release(pending!);for(let i=0;i<20;i++)await f.tick(1000);
 const retained=action==='stop'?f.scoring.snapshot().current!:f.scoring.snapshot().saved!;assert.equal(retained.id,prior.id);assert.equal(retained.verification.through,prior.verification.through);assert.equal(netPoints(retained),netPoints(prior));
 if(action==='replace'){await f.until(s=>s.status==='completed');assert.equal(f.engine.snapshot().through,'1');}
});
test('one DOM-free owner completes exact numerical output and a bounded retained archive',async()=>{
 const f=fixture({hovering:false});f.start('1100');await f.until(s=>s.status==='completed');assert.equal(f.engine.snapshot().through,'1100');assert.equal(f.engine.joined().folios.length,1000);assert.equal(f.requests.length,11);assert.equal(f.scoring.snapshot().current,undefined);assert.equal(f.engine.snapshot().cue,undefined);
});
test('one sanitized usage event describes an extended run and catch-up never replays it',async()=>{
 const f=fixture({hovering:false,companions:false}),usage:Extract<LiveOfficeReply,{kind:'usage'}>[]=[];f.engine.subscribe(event=>{if(event.kind==='usage')usage.push(event);});
 f.start('1100');await f.until(s=>s.status==='completed');assert.equal(usage.length,1);assert.equal(f.requests.length,11);
 assert.deepEqual(Object.keys(usage[0].detail).sort(),['cache_outcome','duration_ms','event','outcome','runtime_mode']);assert.equal(usage[0].detail.outcome,'success');assert.equal(usage[0].detail.cache_outcome,'BYPASS');assert.ok(Number.isFinite(usage[0].detail.duration_ms));
 for(let i=0;i<3;i++)assert.equal('usage'in f.engine.joined(),false);assert.equal(usage.length,1);
});
test('a failed first request emits one redacted usage event and a refused usage sink cannot stop successful work',async()=>{
 const f=fixture({hovering:false,companions:false}),usage:Extract<LiveOfficeReply,{kind:'usage'}>[]=[];f.engine.subscribe(event=>{if(event.kind==='usage')usage.push(event);});
 const proclamation=f.runtime.proclamation;f.runtime.proclamation=async()=>{throw Error('private transport detail');};f.start('15');await f.until(s=>s.status==='interrupted');assert.equal(usage.length,1);assert.equal(usage[0].detail.outcome,'failure');assert.ok(!JSON.stringify(usage).includes('private'));
 f.runtime.proclamation=proclamation;f.engine.subscribe(event=>{if(event.kind==='usage')throw Error('Usage unavailable');});f.start('15');await f.until(s=>s.status==='completed');assert.equal(f.engine.snapshot().through,'15');assert.equal(usage.length,2);
});
for(const cadence of ['0','225'])test(`retained window packets preserve replay context without repeating packets in line updates (${cadence})`,async()=>{
 const f=fixture({hovering:false,companions:false,cadence}),packets=new Map<string,NonNullable<ReturnType<typeof f.engine.joined>['packet']>>();let packet:ReturnType<typeof f.engine.joined>['packet'];
 f.engine.subscribe(event=>{if(event.kind==='packet')packet=event.packet;if(event.kind==='disclosed')for(const folio of event.folios){assert.equal(folio.packet,undefined);assert.ok(folio.packetContext);packets.set(folio.packetContext.start,packet!);}});
 f.start('1100');await f.until(s=>s.status==='completed');const archive=structuredClone(f.engine.joined());assert.equal(archive.folios.length,1000);assert.equal(new Set(archive.folios.map(f=>f.packet)).size,10);
 for(const folio of archive.folios){const start=String(Math.floor((Number(folio.ordinal)-1)/100)*100+1);assert.deepEqual(folio.packetContext,{start,count:100});assert.deepEqual(folio.packet,packets.get(start));assert.equal(folio.packet!.text.split('\n')[Number(folio.ordinal)-Number(start)],folio.text);}
});
for(const mandate of ['0','15'])test(`a coalesced ${mandate}-line run delivers its identity, evidence and completion together`,async()=>{
 const f=fixture({hovering:false,companions:false}),received:LiveOfficeReply[]=[];
 const delivery=new LiveOfficeDelivery(event=>{if(event.kind!=='usage')received.push(structuredClone(event));},()=>f.engine.joined());delivery.visible=true;
 delivery.synchronize();const initial=f.engine.snapshot().sequence;f.engine.subscribe(event=>delivery.post(event));
 f.start(mandate);await f.until(s=>s.status==='completed');
 // The initial view has not acknowledged: a fast new run must not leak its
 // packet, score or disclosures into that older view, even within 250 ms.
 assert.equal(received[0].kind,'joined');assert.ok(received.slice(1).every(event=>event.kind==='discoveries'&&!event.state.run));received.length=0;
 delivery.acknowledge(initial);assert.equal(received.length,1);
 const caughtUp=received[0];assert.equal(caughtUp.kind,'joined');if(caughtUp.kind!=='joined')return;
 assert.equal(caughtUp.snapshot.run,f.engine.snapshot().run);assert.equal(caughtUp.snapshot.status,'completed');assert.ok(caughtUp.packet);assert.equal(caughtUp.folios.length,Number(mandate));assert.equal(caughtUp.score.current,undefined);
 delivery.acknowledge(caughtUp.snapshot.sequence);delivery.flush();assert.equal(received.length,1);assert.equal(f.requests.length,1);
});
test('even an immediately responsive presenter sees a new run before its incremental evidence',async()=>{
 const f=fixture({hovering:false,companions:false});let run:string|undefined;const packets:string[]=[];
 const delivery=new LiveOfficeDelivery(event=>{
  if(event.kind==='joined'||event.kind==='snapshot'){run=event.snapshot.run;delivery.acknowledge(event.snapshot.sequence);}
  if(event.kind==='packet'||event.kind==='disclosed'){assert.equal(event.run,run);if(event.kind==='packet')packets.push(run!);}
  if(event.kind==='score')assert.equal(event.state.current?.id,run);
 },()=>f.engine.joined());delivery.visible=true;delivery.synchronize();f.engine.subscribe(event=>delivery.post(event));
 f.start('15');await f.until(s=>s.status==='completed');f.start('0');await f.until(s=>s.status==='completed');assert.equal(new Set(packets).size,2);
});
test('stale acknowledgements cannot release a slow view or duplicate its catch-up disclosures',async()=>{
 const f=fixture({hovering:false,companions:false}),received:LiveOfficeReply[]=[];let now=1000;
 // Count state messages; transient usage does not await snapshot acknowledgement.
 const delivery=new LiveOfficeDelivery(event=>{if(event.kind!=='usage')received.push(structuredClone(event));},()=>f.engine.joined(),()=>now);delivery.visible=true;
 f.start('100');delivery.synchronize();const sequence=f.engine.snapshot().sequence;f.engine.subscribe(event=>delivery.post(event));now+=300;
 await f.until(s=>s.status==='completed');delivery.acknowledge(sequence-1);delivery.flush();assert.equal(received.length,1);
 delivery.acknowledge(sequence);assert.equal(received.length,2);const caughtUp=received[1];assert.equal(caughtUp.kind,'joined');if(caughtUp.kind!=='joined')return;
 assert.equal(caughtUp.folios.length,100);assert.equal(new Set(caughtUp.folios.map(f=>f.ordinal)).size,100);
 delivery.acknowledge(sequence);delivery.acknowledge(caughtUp.snapshot.sequence);delivery.flush();assert.equal(received.length,2);
});
for(const kind of ['heist','flight','race'] as const)test(`${kind} naturally completes without a view or paint acknowledgement`,async()=>{
 const f=fixture({[kind==='heist'?'heists':kind==='flight'?'flights':'races']:true});f.start();await f.until(s=>!!s[kind]);const first=f.engine.snapshot()[kind]!;const through=f.engine.snapshot().through;
 await f.until(s=>s[`${kind}Records`].some(r=>r.id===first.id));assert.notEqual(f.engine.snapshot()[`${kind}Records`][0].resolution,'cancelled');
 await f.until(s=>BigInt(s.through)>BigInt(through));assert.equal(f.requests.length,1);assert.equal(f.scoring.incident,undefined);
});
for(const kind of ['heist','flight','race'] as const)test(`explicit pause freezes ${kind} while late callbacks and UI attachment do not resume it`,async()=>{
 const f=fixture({[kind==='heist'?'heists':kind==='flight'?'flights':'races']:true});f.start();await f.until(s=>!!s[kind]);await f.tick(500);f.command({kind:'pause',value:true});const elapsed=f.engine.snapshot()[kind]!.elapsed;
 await f.tick(60000);assert.equal(f.engine.snapshot()[kind]!.elapsed,elapsed);assert.equal(f.engine.joined().snapshot.paused,true);assert.equal(f.requests.length,1);
 f.command({kind:'pause',value:false});await f.tick();await f.tick(60000);assert.equal(f.engine.snapshot()[kind],undefined);assert.equal(f.engine.snapshot()[`${kind}Records`].length,1);
});
test('attaching and reconnecting viewers returns the latest state without replay or accounting',async()=>{
 const f=fixture({flights:true});f.start();await f.until(s=>!!s.flight);await f.tick(1000);const before=f.scoring.snapshot(),seq=f.engine.snapshot().sequence;
 for(let i=0;i<100;i++){const joined=f.engine.joined();assert.equal(joined.snapshot.session,'test-session');assert.equal(joined.snapshot.sequence,seq);assert.equal(joined.snapshot.flight!.elapsed,f.engine.snapshot().flight!.elapsed);}
 assert.deepEqual(f.scoring.snapshot(),before);assert.equal(f.requests.length,1);
});
test('duplicate fan commands are idempotent; stale incident and replaced-run commands are rejected',async()=>{
 const f=fixture({flights:true});f.start();await f.until(s=>!!s.flight);const state=f.engine.snapshot(),id=crypto.randomUUID(),command={id,session:state.session,run:state.run,action:{kind:'incident' as const,model:'flight' as const,incident:state.flight!.id,method:'turn',args:[0]}};
 assert.equal(f.engine.command(command),true);const fans=f.engine.snapshot().flight!.fans;assert.equal(f.engine.command(command),true);assert.deepEqual(f.engine.snapshot().flight!.fans,fans);
 f.command({kind:'incident',model:'flight',incident:state.flight!.id,method:'land',args:[]});await f.until(s=>!s.flight);assert.equal(f.engine.command({...command,id:crypto.randomUUID()}),false);
 f.start('15');assert.equal(f.engine.command({...command,id:crypto.randomUUID(),action:{kind:'stop'}}),false);assert.equal(f.engine.snapshot().status,'requesting');
});
test('resolving an incident while paused never resumes the global run',async()=>{
 const f=fixture({heists:true});f.start();await f.until(s=>!!s.heist);f.command({kind:'pause',value:true});const through=f.engine.snapshot().through;
 f.command({kind:'incident',model:'heist',incident:f.engine.snapshot().heist!.id,method:'finish',args:['skipped']});await f.tick(60000);assert.equal(f.engine.snapshot().paused,true);assert.equal(f.engine.snapshot().through,through);assert.equal(f.engine.snapshot().heist,undefined);
});
test('Pause freezes an estate move and an explicit waiver never resumes production',async()=>{
 const f=fixture();f.start();await f.until(s=>s.status==='running');f.command({kind:'estate',method:'request'});await f.tick(1000);await f.tick(1000);f.command({kind:'pause',value:true});const before=f.engine.snapshot(),progress=before.relocation!.progress;
 await f.tick(60000);assert.equal(f.engine.snapshot().relocation!.progress,progress);assert.equal(f.engine.snapshot().through,before.through);
 f.command({kind:'estate',method:'finish'});await f.tick(10000);assert.equal(f.engine.snapshot().relocation,undefined);assert.equal(f.engine.snapshot().layout.edition,before.layout.edition+1);assert.equal(f.engine.snapshot().paused,true);assert.equal(f.engine.snapshot().through,before.through);
});
test('Land now completes a paused flight exactly once without resuming production or repeating numerical work',async()=>{
 const f=fixture({flights:true});f.start('55');await f.until(s=>!!s.flight);f.command({kind:'pause',value:true});const before=f.engine.snapshot(),id=crypto.randomUUID();
 const action:LiveOfficeAction={kind:'incident',model:'flight',incident:before.flight!.id,method:'land',args:[]};assert.equal(f.command(action,id),true);assert.equal(f.command(action,id),true);await f.tick(60000);
 assert.equal(f.engine.snapshot().flight,undefined);assert.equal(f.engine.snapshot().flightRecords.length,1);assert.equal(f.engine.snapshot().flightRecords[0].resolution,'expedited');assert.equal(f.engine.snapshot().paused,true);assert.equal(f.engine.snapshot().through,before.through);assert.equal(f.scoring.snapshot().current!.counters.flights,'1');assert.equal(f.requests.length,1);
});
test('a replacement mandate settles the current move without restoring a stale presenter layout',async()=>{
 const f=fixture();f.start();await f.until(s=>s.status==='running');f.command({kind:'estate',method:'request'});await f.tick(1000);assert.ok(f.engine.snapshot().relocation);
 f.start('15');assert.equal(f.engine.snapshot().relocation,undefined);assert.equal(f.engine.snapshot().layout.edition,1);assert.equal(f.engine.snapshot().mandate,'15');
});
test('a presenter observes instant and coalesced estate commits exactly once',async()=>{
 const f=fixture();f.start();await f.until(s=>s.status==='running');
 const presenter=liveEstate(new RelocationCoordinator()),events:EstateEvent[]=[];const off=presenter.subscribe(event=>events.push(event));
 const deliver=()=>{liveOffice.snapshot=f.engine.snapshot();for(const listener of liveOffice.listeners)listener();};deliver();
 f.command({kind:'estate',method:'reorganize'});deliver();deliver();
 assert.equal(presenter.current.edition,1);assert.deepEqual(events.map(e=>[e.kind,e.relocation.from.edition,e.relocation.to.edition]),[['committed',0,1]]);
 f.command({kind:'estate',method:'reorganize'});f.command({kind:'estate',method:'reorganize'});deliver();
 assert.equal(presenter.current.edition,3);assert.deepEqual(events.map(e=>[e.kind,e.relocation.from.edition,e.relocation.to.edition]),[['committed',0,1],['committed',1,3]]);
 off();liveOffice.snapshot=undefined;
});
test('presenter receipt updates and page cleanup cannot finalize a live score',async()=>{
 const f=fixture();f.start();await f.until(s=>s.through==='1');const view=new EnterpriseScoringService(),inspections:string[]=[];view.presenter((kind,id)=>inspections.push(kind+':'+id));view.present(f.scoring.snapshot());view.finish('interrupted');view.inspect('department','notary');assert.deepEqual(inspections,['department:notary']);assert.equal(view.snapshot().current!.status,'active');assert.equal(f.scoring.snapshot().current!.status,'active');
});
test('stopping a pending numerical response prevents its late disclosure and never retries it',async()=>{
 let release!:(r:Response)=>void,calls=0;const runtime:LiveRuntime={request:async()=>Response.json({}),proclamation:async()=>{calls++;return new Promise<Response>(resolve=>{release=resolve;});}};
 const engine=new LiveOfficeEngine('pending',runtime,new EnterpriseScoringService());const send=(action:LiveOfficeAction)=>engine.command({id:crypto.randomUUID(),session:'pending',run:engine.snapshot().run,action});
 send({kind:'start',mandate:'15',policy:defaultLivePolicy,layout:foundingEstate,design:originalDesign()});await Promise.resolve();send({kind:'stop'});release(response(1,15));for(let i=0;i<20;i++)await Promise.resolve();assert.equal(calls,1);assert.equal(engine.snapshot().status,'stopped');assert.equal(engine.joined().folios.length,0);
});
test('a manually stepped publication discloses its line before later audit cleanup',async()=>{
 const runtime:LiveRuntime={request:async()=>Response.json({}),proclamation:async()=>{const packet=await response(1,1).json();packet.trace.events.push({ordinal:'1',kind:'AUDIT_APPEND',office:'Audit',finding:'The published line was recorded.',document:null});return Response.json(packet);}};
 const engine=new LiveOfficeEngine('publication',runtime,new EnterpriseScoringService());let now=0;
 const send=(action:LiveOfficeAction)=>engine.command({id:crypto.randomUUID(),session:engine.session,run:engine.snapshot().run,action});
 const until=async(predicate:()=>boolean)=>{for(let n=0;n<200&&!predicate();n++){engine.tick(now+=100);for(let m=0;m<20;m++)await Promise.resolve();}assert(predicate());};
 send({kind:'start',mandate:'1',policy:{...defaultLivePolicy,companions:false},layout:foundingEstate,design:originalDesign()});await until(()=>engine.snapshot().status==='running');send({kind:'pause',value:true});send({kind:'step'});await until(()=>engine.snapshot().observed===1);
 assert.equal(engine.snapshot().through,'1');assert.equal(engine.joined().folios[0].text,'1');assert.equal(engine.snapshot().status,'running');assert.equal(engine.snapshot().cue!.step.event.kind,'PUBLICATION');
 send({kind:'step'});await until(()=>engine.snapshot().status==='completed');assert.equal(engine.snapshot().through,'1');assert.equal(engine.joined().folios.length,1);
});
test('slow persistence retains one in-flight transaction and coalesces later receipts',async()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'indexedDB');
 type Transaction={oncomplete?:()=>void;objectStore:()=>{put:(value:string,key:string)=>void;getAllKeys:()=>{result:string[];onsuccess?:()=>void}}};
 const writes:{transaction:Transaction;values:Map<string,string>}[]=[];
 const db={transaction:(_store:string,mode:string)=>{
  const values=new Map<string,string>();const transaction:Transaction={objectStore:()=>({put:(value,key)=>{values.set(key,value);},getAllKeys:()=>{const request:{result:string[];onsuccess?:()=>void}={result:[]};queueMicrotask(()=>{request.onsuccess?.();queueMicrotask(()=>transaction.oncomplete?.());});return request;}})};
  if(mode==='readwrite')writes.push({transaction,values});return transaction;
 }};
 Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>{const request:{result:typeof db;onsuccess?:()=>void}={result:db};queueMicrotask(()=>request.onsuccess?.());return request;}}});
 try{
  const store=await LiveOfficeStorage.open('slow-disk',{});store.setItem('score','0');await Promise.resolve();assert.equal(writes.length,1);
  for(let n=1;n<=10000;n++)store.setItem('score',String(n));await Promise.resolve();assert.equal(writes.length,1);
  writes[0].transaction.oncomplete!();await Promise.resolve();assert.equal(writes.length,2);assert.equal(writes[1].values.get('score'),'10000');writes[1].transaction.oncomplete!();await store.flush();assert.equal(writes.length,2);
 }finally{if(original)Object.defineProperty(globalThis,'indexedDB',original);else Reflect.deleteProperty(globalThis,'indexedDB');}
});

function obstructionFixture(){
 const f=fixture({companions:false,cat:false,cadence:'800'}),original=f.runtime.proclamation;
 f.runtime.proclamation=async path=>{const response=await original(path),packet=await response.json();packet.trace.events=packet.trace.events.flatMap((e:{ordinal:string})=>[{...e,kind:'CONTINUATION',office:'Continuation',finding:'Continue processing.',document:''},e]);return Response.json(packet);};return f;
}
test('locked cleaner blockage vomits once, fires once, rejects resume and acknowledges a terminal score',async()=>{
 const f=obstructionFixture();f.start('100');await f.until(s=>!!s.cue?.step.origin&&!!s.cue.file&&s.cue.travel>0&&s.cue.travel<1);
 const {floorRoom,floorLocal}=await import('../web/office-custodial-model.ts'),{addresses}=await import('../web/office-layout.ts');
 const p=f.engine.snapshot().cue!.file!,layout=f.engine.estate.current,room=floorRoom(p,layout)||'reception';
 for(let i=0;i<8;i++){const angle=i*Math.PI/4,q={x:p.x+Math.sin(angle)*.48,z:p.z+Math.cos(angle)*.48},local=floorLocal(q,addresses(layout).placement(room));assert(f.engine.feline.floor.add({id:100+i,visit:1,room,...local,kind:'defecation'}));}
 const before=netPoints(f.scoring.snapshot().current!);await f.until(s=>s.status==='failed');const failed=f.engine.snapshot(),score=f.scoring.snapshot().current!;
 assert.equal(failed.cue?.fired,true);assert.equal(failed.cue?.vomiting,false);assert.equal(failed.cue?.vomitPhase,1);assert(failed.cue?.vomit);assert.equal(score.firingDebits,String(before/2n));assert.equal(netPoints(score),before-before/2n);assert.equal(score.dividend,'0');assert.equal(score.badges.fired,'1');assert.equal(f.engine.feline.floor.all().filter(m=>m.kind==='vomit').length,1);
 for(let i=0;i<30;i++)await f.tick();assert.equal(f.engine.snapshot().observed,failed.observed);assert.equal(f.engine.snapshot().through,failed.through);assert.deepEqual(f.scoring.snapshot().current,score);
 assert.equal(f.command({kind:'pause',value:false}),false);assert.equal(f.command({kind:'custodial-start'}),false);assert(f.command({kind:'acknowledge-fired'}));assert.equal(f.engine.snapshot().status,'failed');assert.equal(f.engine.snapshot().fired?.acknowledged,true);
 const restored=new LiveOfficeEngine('restored',f.runtime,new EnterpriseScoringService({getItem:k=>f.storage.get(k)||null,setItem:(k,v)=>f.storage.set(k,v)}),layout,undefined,originalDesign(),undefined,undefined,undefined,f.engine.snapshot(),f.engine.feline.saved(),f.engine.feline.floor.all());
 assert.deepEqual(restored.snapshot().cue,failed.cue);assert.equal(restored.snapshot().status,'failed');assert.equal(restored.snapshot().fired?.acknowledged,true);assert.equal(restored.scoring.snapshot().current!.firingDebits,score.firingDebits);
});

test('unlocked cleaner cooldown keeps ticking during blockage; only clearing a route resumes production',async()=>{
 const f=obstructionFixture();f.start('100');f.engine.custodial.unlock();assert(f.command({kind:'custodial-start'}));assert(f.command({kind:'custodial-end',drive:f.engine.custodial.snapshot.serial}));
 await f.until(s=>!!s.cue?.step.origin&&!!s.cue.file&&s.cue.travel>0&&s.cue.travel<1);
 const {floorRoom,floorLocal}=await import('../web/office-custodial-model.ts'),{addresses}=await import('../web/office-layout.ts'),p=f.engine.snapshot().cue!.file!,layout=f.engine.estate.current,room=floorRoom(p,layout)||'reception';
 for(let i=0;i<8;i++){const angle=i*Math.PI/4,q={x:p.x+Math.sin(angle)*.48,z:p.z+Math.cos(angle)*.48};assert(f.engine.feline.floor.add({id:100+i,visit:1,room,...floorLocal(q,addresses(layout).placement(room)),kind:'defecation'}));}
 await f.until(s=>!!s.cue?.blocked);assert.equal(f.engine.snapshot().cue?.fired,undefined);const observed=f.engine.snapshot().observed,cooldown=f.engine.custodial.snapshot.cooldownMs;for(let i=0;i<30;i++)await f.tick();assert(f.engine.custodial.snapshot.cooldownMs<cooldown);assert.equal(f.engine.snapshot().status,'running');assert.equal(f.engine.snapshot().observed,observed);assert.equal(f.engine.feline.floor.all().filter(m=>m.kind==='vomit').length,1);
 await f.until(s=>s.custodial?.cooldownMs===0);assert(f.command({kind:'custodial-start'}));await f.tick();assert(f.engine.snapshot().cue?.blocked);assert.equal(f.engine.snapshot().observed,observed);
 for(const m of f.engine.feline.floor.all())f.engine.feline.floor.remove(m.id);await f.until(s=>s.observed>observed);assert.equal(f.scoring.snapshot().current!.firingDebits,undefined);f.command({kind:'stop'});
});
