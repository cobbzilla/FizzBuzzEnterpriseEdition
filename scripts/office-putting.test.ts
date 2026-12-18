import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PuttingCoordinator,golfMotions,type GolfMotion,type GolfSnapshot} from '../web/office-putting-model.ts';
import {makeGolfCourse,golfWorld} from '../web/office-putting-course.ts';
import {foundingEstate,estate} from '../web/office-layout.ts';
import {originalDesign} from '../web/office-design-model.ts';
import {EnterpriseScoringService,netPoints,decodeScoringRun} from '../web/scoring-service.ts';
import {HeistCoordinator,planHeist} from '../web/office-heist-model.ts';
import {RaceCoordinator,planRace,type RaceActor} from '../web/office-race-model.ts';
import {incidentGroundActors} from '../web/office-actor-paths.ts';
import {golfInside,golfLocal,golfClear} from '../web/office-putting-course.ts';
import {auditLeaderboardReceipt} from '../deploy/leaderboard-audit.ts';
import {publicationReceipt} from '../web/leaderboard-model.ts';
import {prePuttingEdition} from '../deploy/scoring-pre-putting.ts';
const model=()=>new PuttingCoordinator(undefined,foundingEstate,undefined,()=> 'golf-round-1',()=> '2026-12-18T01:00:00Z');
function start(){const m=model();assert.equal(m.command({method:'start'},'golfer'),true);return m;}
function putt(m:PuttingCoordinator,angle:number,power:number){const r=m.snapshot.round!;return m.command({method:'putt',round:r.id,revision:r.ball.revision,angle,power},'golfer');}
function settle(m:PuttingCoordinator){for(let t=0;t<16000&&m.snapshot.round!.ball.state==='rolling';t+=25)m.advance(25);}
function collision(m:PuttingCoordinator,kind:GolfMotion['kind'],ingest=false){const p=m.snapshot.round!.ball;m.advance(100,[{key:'actor',from:{x:p.x,z:p.z-.8},to:{x:p.x,z:p.z+.8},radius:kind==='roomba'?.28:.4,kind,name:'Procurement',ingest,yaw:0}]);}

test('every authored hole fits the founding and reorganized office without moving furniture',()=>{
 for(const layout of [foundingEstate,estate('a'.repeat(32),1),estate('b'.repeat(32),2)])for(let hole=0;hole<3;hole++){const c=makeGolfCourse(hole,layout,originalDesign());assert.ok(c,`hole ${hole}, estate ${layout.edition}`);assert.equal(c.par,hole+2);assert.ok(c.walls.length);}
});
test('a real first-hole putt settles in the cup with exactly one stroke',()=>{
 const m=start(),r=m.snapshot.round!,cup=golfWorld(r.course,r.course.cup),dx=cup.x-r.ball.x,dz=cup.z-r.ball.z,d=Math.hypot(dx,dz),power=Math.sqrt(2*.72*d)/3.7;
 assert.equal(putt(m,Math.atan2(dx,dz),power),true);assert.equal(putt(m,0,.5),false);settle(m);assert.equal(m.snapshot.round!.ball.state,'holed');assert.equal(m.snapshot.round!.strokes,1);assert.equal(m.snapshot.round!.results[0].assisted,false);
});
test('step away cancels authority while a ball continues, with an explicit handoff to another view',()=>{
 const m=start(),r=m.snapshot.round!;assert.equal(putt(m,Math.PI/2,.2),true);const before=m.snapshot.round!.ball.x;
 assert.equal(m.command({method:'away',round:r.id},'golfer'),true);m.advance(100);assert.notEqual(m.snapshot.round!.ball.x,before);settle(m);
 assert.equal(putt(m,0,.2),false);assert.equal(m.command({method:'resume',round:r.id},'other-tab'),true);assert.equal(m.command({method:'resume',round:r.id},'golfer'),false);assert.equal(m.snapshot.round!.strokes,1);
});
test('chair and heist contact moves a resting ball without adding a stroke or accepting stale aim',()=>{
 for(const kind of ['chair','shoe'] as const){const m=start(),r=m.snapshot.round!;collision(m,kind);assert.equal(m.snapshot.round!.assisted,true);assert.equal(m.snapshot.round!.strokes,0);assert.notDeepEqual({x:m.snapshot.round!.ball.x,z:m.snapshot.round!.ball.z},{x:r.ball.x,z:r.ball.z});assert.equal(m.command({method:'putt',round:r.id,revision:r.ball.revision,angle:0,power:.3},'golfer'),false);}
});
test('global pause freezes physical contact; stepping away does not',()=>{
 const m=start(),r=m.snapshot.round!;m.command({method:'away',round:r.id},'golfer');const b=m.snapshot.round!.ball;m.advance(1000,[{key:'chair',from:{x:b.x,z:b.z-1},to:{x:b.x,z:b.z+1},kind:'chair',radius:.4,name:'Chair'}],false);assert.deepEqual(m.snapshot.round!.ball,b);collision(m,'chair');assert.equal(m.snapshot.round!.assisted,true);
});
test('manual Roomba intake ends the whole round once and cannot be resumed after recovery',()=>{
 const m=start();collision(m,'roomba',true);const s=m.snapshot;assert.equal(s.round!.status,'lost');assert.equal(s.round!.ball.state,'swallowed');assert.deepEqual(s.round!.loss,{id:'golf-round-1',fine:500});assert.equal(m.command({method:'resume',round:s.round!.id},'golfer'),false);m.advance(1000);assert.equal(m.snapshot.events.filter(e=>e.cue==='roomba-ball-ingestion').length,1);
 const recovered=new PuttingCoordinator(s);assert.equal(recovered.snapshot.round!.status,'lost');assert.equal(recovered.command({method:'resume',round:s.round!.id},'golfer'),false);
});
test('an idle or parking robot only deflects; teleports do not generate contact',()=>{
 const m=start();collision(m,'roomba',false);assert.equal(m.snapshot.round!.status,'active');assert.equal(m.snapshot.round!.loss,undefined);
 assert.deepEqual(golfMotions([{key:'a',x:0,z:0,radius:.3,kind:'shoe',name:'A'}],[{key:'a',x:100,z:0,radius:.3,kind:'shoe',name:'A'}]),[]);
});
test('marked return lines charge player shots but not external interference',()=>{
 for(const external of [false,true]){const saved=start().saved(),r=saved.round!,p=golfWorld(r.course,{x:0,z:-2.7});Object.assign(r.ball,p,{vx:0,vz:-1,state:'rolling',external});r.strokes=1;const m=new PuttingCoordinator(saved);m.command({method:'resume',round:r.id},'golfer');settle(m);assert.equal(m.snapshot.round!.strokes,external?1:2);assert(m.snapshot.events.some(e=>e.message.includes(external?'Free safe drop':'One penalty')));}
});
test('room reorganization carries a live ball and cosmetic decoration preserves the round',()=>{
 const m=start(),r=m.snapshot.round!,design=originalDesign();design.reception.finish='';m.environment(foundingEstate,design);assert.deepEqual(m.snapshot.round!.ball,r.ball);m.environment(estate('a'.repeat(32),1),design);assert.equal(m.snapshot.round!.id,r.id);assert.equal(m.snapshot.round!.strokes,0);assert.equal(m.snapshot.round!.loss,undefined);
});
test('equipment fine is paid once, preserved across recovery, and a trophy never credits points',()=>{
 const values=new Map<string,string>(),store={getItem:(key:string)=>values.get(key)||null,setItem:(key:string,value:string)=>values.set(key,value)},score=new EnterpriseScoringService(store);
 assert.equal(score.equipmentLoss('lost-1'),true);assert.equal(score.equipmentLoss('lost-1'),false);assert.equal(score.snapshot().equipment!.pending,'500');assert.equal(score.snapshot().cabinet.holeInNone.tier,'1');
 score.begin('15','factor-resonance-v1');const r=score.snapshot().current!;assert.equal(netPoints(r),0n);assert.ok(BigInt(r.equipmentDebits!)>0n);assert.ok(decodeScoringRun(r));const pending=score.snapshot().equipment!.pending;score.finish('stopped');const final=score.snapshot().current!;score.equipmentLoss('lost-2');assert.deepEqual(score.snapshot().current,final);assert.equal(score.snapshot().equipment!.pending,String(BigInt(pending)+500n));
 const recovered=new EnterpriseScoringService(store);assert.equal(recovered.equipmentLoss('lost-2'),false);assert.equal(recovered.snapshot().equipment!.pending,score.snapshot().equipment!.pending);
});
test('reserved heist funds cannot be consumed by equipment fines',()=>{
 const score=new EnterpriseScoringService();score.begin('15','factor-resonance-v1');score.startIncident('heist','1','0','Common');const before=score.snapshot().current!,reserved=BigInt(before.incident!.budget);score.equipmentLoss('lost-during-heist');const after=score.snapshot().current!;assert.ok(netPoints(after)>=reserved);score.advanceHeist('1',20000,'automatic');assert.ok(netPoints(score.snapshot().current!)>=0n);assert.ok(decodeScoringRun(score.snapshot().current));
});

function toward(m:PuttingCoordinator,target:{x:number;z:number}){const b=m.snapshot.round!.ball,d=Math.hypot(target.x-b.x,target.z-b.z);assert(putt(m,Math.atan2(target.x-b.x,target.z-b.z),Math.max(.02,Math.sqrt(2*.72*d)/3.7)));settle(m);}
test('all three authored routes reach their cups below the cap and complete automatically',()=>{
 const m=start();for(let hole=0;hole<3;hole++){
  const r=m.snapshot.round!,c=r.course;assert.equal(r.hole,hole);
  for(const target of c.route){if(m.snapshot.round!.ball.state==='holed')break;toward(m,golfWorld(c,target));}
  assert.equal(m.snapshot.round!.ball.state,'holed',JSON.stringify({hole,ball:golfLocal(c,m.snapshot.round!.ball),events:m.snapshot.events}));assert(m.snapshot.round!.strokes<7);m.advance(1100);
 }
 assert.equal(m.snapshot.round!.status,'completed');assert.equal(m.snapshot.round!.results.length,3);assert(Object.values(m.snapshot.bests)[0]<21);
});
test('bounded physics gives the same shot result for ordinary and delayed office frames',()=>{
 const shots=[start(),start()];for(const m of shots)putt(m,1.2,.36);for(let t=0;t<6000;t+=25)shots[0].advance(25);for(let t=0;t<6000;t+=200)shots[1].advance(200);assert.deepEqual(shots[0].snapshot.round!.ball,shots[1].snapshot.round!.ball);
});
test('cup capture and moving intake resolve by contact time, with no fine after a holed ball',()=>{
 for(const first of ['cup','intake'] as const){const saved=start().saved(),r=saved.round!,cup=golfWorld(r.course,r.course.cup);Object.assign(r.ball,{x:cup.x-.25,z:cup.z,vx:.5,vz:0,state:'rolling',external:false});r.strokes=1;const m=new PuttingCoordinator(saved);m.command({method:'resume',round:r.id},'golfer');const x=cup.x+(first==='cup'?.5:.1);m.advance(500,[{key:'driver',from:{x,z:cup.z},to:{x:x-.5,z:cup.z},radius:.28,kind:'roomba',name:'Custodial',ingest:true,yaw:-Math.PI/2}]);assert.equal(m.snapshot.round!.ball.state,first==='cup'?'holed':'swallowed');assert.equal(!!m.snapshot.round!.loss,first==='intake');}
});
test('an assisted zero-putt hole stays distinct from a hole in one and retry excludes clean bests',()=>{
 const saved=start().saved(),r=saved.round!,cup=golfWorld(r.course,r.course.cup);Object.assign(r.ball,{x:cup.x-.2,z:cup.z,vx:.4,vz:0,state:'rolling',external:true});r.assisted=true;const m=new PuttingCoordinator(saved);m.command({method:'resume',round:r.id},'golfer');settle(m);assert.equal(m.snapshot.round!.results[0].strokes,0);assert.equal(m.snapshot.round!.results[0].assisted,true);assert(!m.snapshot.events.some(e=>e.message.includes('hole in one')));
 const practice=start();toward(practice,golfWorld(practice.snapshot.round!.course,practice.snapshot.round!.course.cup));assert(practice.command({method:'retry',round:practice.snapshot.round!.id},'golfer'));assert.equal(practice.snapshot.round!.practice,true);assert.equal(practice.snapshot.round!.strokes,0);assert.equal(practice.snapshot.round!.results.length,0);
});
for(const kind of ['heist','race'] as const)test(`a real ${kind} route hits a saved floor ball without a renderer`,()=>{
 const actors:RaceActor[]=[{id:'a',name:'Clerk',emoji:'🦆',rarity:'Common'},{id:'b',name:'Colleague',emoji:'🐧',rarity:'Common'}],incident=kind==='heist'?new HeistCoordinator():new RaceCoordinator(),hole=kind==='heist'?0:1;
 const begin=()=>{if(incident instanceof HeistCoordinator){const plan=Array.from({length:100},(_,i)=>planHeist(String(i+100),'33','factor-resonance-v1',actors)).find(p=>p.rooms.includes('reception'))!;assert(plan);incident.start(plan);}else incident.start(planRace('1000','60',actors));incident.advance(0,true);};
 const positions=()=>incidentGroundActors(foundingEstate,incident instanceof HeistCoordinator?incident.snapshot:undefined,incident instanceof RaceCoordinator?incident.snapshot:undefined);
 begin();const c=makeGolfCourse(hole,foundingEstate)!;let lie:{x:number;z:number}|undefined;
 for(let t=25;t<30000&&incident.active&&!lie;t+=25){incident.advance(t,true);lie=positions().find(p=>golfInside(c,p,.15)&&golfClear(c,p,.12));}assert(lie,'An actual participant must cross playable floor');incident.finish('cancelled');begin();
 const seed=model();seed.command({method:'start',practiceHole:hole},'golfer');const saved=seed.saved();Object.assign(saved.round!.ball,lie);saved.round!.safe={...lie};const golf=new PuttingCoordinator(saved);golf.command({method:'resume',round:golf.snapshot.round!.id},'golfer');golf.away('golfer');
 let before=positions();for(let t=25;t<30000&&incident.active&&!golf.snapshot.round!.assisted;t+=25){incident.advance(t,true);const after=positions();golf.advance(25,golfMotions(before,after));before=after;}
 assert.equal(golf.snapshot.round!.assisted,true);assert.equal(golf.snapshot.round!.strokes,0);assert(golf.snapshot.events.some(e=>e.cue===(kind==='heist'?'impact-shoe':'impact-chair-caster')));
});
test('new fine receipts reconcile for score publication and the prior scoring edition remains accepted',async()=>{
 const score=new EnterpriseScoringService();score.begin('2','factor-resonance-v1');score.receive({start:'1',end:'2',global:{},cycles:{},closing:{},complete:true});await score.disclose('1',['1','2'],'factor-resonance-v1',async()=>[]);score.equipmentLoss('publication-loss');score.inspect('department','reception');score.finish('completed');
 const run=score.snapshot().current!;assert(BigInt(run.equipmentDebits!)>0n);const receipt=publicationReceipt(run)!;assert(receipt);assert.doesNotThrow(()=>auditLeaderboardReceipt(receipt));
 const old=new EnterpriseScoringService();old.begin('2','factor-resonance-v1');old.receive({start:'1',end:'2',global:{},cycles:{},closing:{},complete:true});await old.disclose('1',['1','2'],'factor-resonance-v1',async()=>[]);old.finish('completed');const prior=old.snapshot().current!;prior.identity=prePuttingEdition.identity;delete prior.equipmentDebits;assert.doesNotThrow(()=>auditLeaderboardReceipt(publicationReceipt(prior)!));
});
