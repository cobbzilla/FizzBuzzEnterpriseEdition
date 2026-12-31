import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HeistCoordinator,heistEligible,heistTactic,heistFinding,planHeist,heistChaseMs,heistReturnMs,type HeistResolution} from '../web/office-heist-model.ts';
import {estate,addresses,routes,pointAlong} from '../web/office-layout.ts';
import {ObservationClock,planOfficeSteps} from '../web/office-supervision-model.ts';
import {OfficeIncidentCoordinator} from '../web/office-incident-model.ts';

const cast=[{id:'snail',name:'Snail',emoji:'🐌'},{id:'ghost',name:'Ghost',emoji:'👻'},{id:'octopus',name:'Octopus',emoji:'🐙'}];
const plan=()=>planHeist('111','33','factor-resonance-v1',cast);
test('natural heists keep returning until ten actual captures, then retire only for this run',()=>{
 const gate=new OfficeIncidentCoordinator(),c=new HeistCoordinator(gate);gate.begin('100000');
 // Rehearsals, alibis, automatic returns, skipped and cancelled chases never retire the thief.
 for(let i=0;i<15;i++){
  assert(c.start(planHeist('111','33','rehearsal',cast,'rehearsal')));c.intercept(0);c.finish('cancelled');
  assert(c.start(plan()));assert.equal(c.intercept(1),false);c.follow();
  const outcome=(['automatic','skipped','cancelled','disabled'] as const)[i%4];
  if(outcome==='automatic'){c.advance(0,true);c.advance(18000,true);}else c.finish(outcome);
  assert.equal(gate.heistsRetired,false);
 }
 for(let captured=1;captured<=10;captured++){
  const ordinal=String(captured*99);assert(gate.admits('heist',ordinal));assert(c.start(plan()));gate.record('heist',ordinal);
  const id=c.snapshot!.id;if(captured%2)c.intercept(0);else c.recover('biscuit');
  assert.equal(c.intercept(0,id),false);c.recover('biscuit');
  assert.equal(gate.heistsRetired,captured===10);
  if(captured===10)assert.match(c.snapshot!.announcement,/Cease and De-stamp/);
  // Captures remain earned even if the return animation is subsequently skipped.
  c.finish('skipped');assert.equal(c.intercept(0,id),false);
 }
 assert.equal(gate.admits('heist','1221'),false);assert.equal(c.start(plan()),false);
 assert(gate.admits('flight','1100'));gate.requestRace();assert(gate.admits('race','1100'));
 assert(c.start(planHeist('111','33','rehearsal',cast,'rehearsal')));c.recover('biscuit');c.finish();assert(gate.heistsRetired);
 gate.begin('111');assert.equal(gate.heistsRetired,false);assert(gate.admits('heist','33'));assert(c.start(plan()));
});
test('a stale or duplicate capture lease cannot advance retirement',()=>{
 const gate=new OfficeIncidentCoordinator();gate.begin();
 for(let i=0;i<9;i++){const lease=gate.acquire('heist')!;assert(gate.captureHeist(lease));assert.equal(gate.captureHeist(lease),false);gate.release('heist',lease);assert.equal(gate.captureHeist(lease),false);}
 const flight=gate.acquire('flight')!;assert.equal(gate.captureHeist(flight),false);gate.release('flight',flight);assert.equal(gate.heistsRetired,false);
 const tenth=gate.acquire('heist')!;assert(gate.captureHeist(tenth));assert(gate.heistsRetired);
});
function pursuit(){const c=new HeistCoordinator();c.start(plan());c.advance(0,true);return c;}
for(const value of ['11','22','33','55','66','99','101','111','123454321','9'.repeat(180)])test('palindrome opportunity '+value.slice(0,24),()=>assert.equal(heistEligible(value),true));
for(const value of ['','0','3','5','9','010','033','33.0','+33','-33',' 33','33\n','１２１','123','100','12e21'])test('refused opportunity '+JSON.stringify(value),()=>assert.equal(heistEligible(value),false));
test('plans reproduce exactly and bind mandate, authority, ordinal and source',()=>{
 assert.deepEqual(plan(),plan());const keys=new Set([plan().key,planHeist('112','33','factor-resonance-v1',cast).key,planHeist('111','55','factor-resonance-v1',cast).key,planHeist('111','33','ordinal-constellation-v1',cast).key,planHeist('111','33','factor-resonance-v1',cast,'rehearsal').key]);assert.equal(keys.size,5);
});
test('the sealed cast cannot change its identity after the plot is approved',()=>{const actors=structuredClone(cast),p=planHeist('111','33','authority',actors);actors[0].emoji='💩';assert.equal(p.actors[0].emoji,'🐌');assert.throws(()=>Object.assign(p.actors[0],{id:'forged'}));assert.throws(()=>Object.assign(p.rooms,{0:'executive'}));});
test('repeated companions occupy one seat and the cast stays bounded at three',()=>{const p=planHeist('111','33','authority',[...cast,cast[0],{id:'duck',name:'Duck',emoji:'🦆'}]);assert.equal(p.actors.length,3);assert.equal(planHeist('111','33','authority',[cast[0],cast[0]]).actors.length,1);});
for(const [emoji,tactic]of [['🐌','snail'],['🐌📋','snail'],['👻','ghost'],['🐙','octopus'],['🐙📎','octopus'],['🦆','runner']] as const)test('tactic for '+emoji,()=>assert.equal(heistTactic(emoji),tactic));
test('all generated escape routes visit three distinct departments and work in both estate shapes',()=>{
 for(let n=1;n<=150;n++){const p=planHeist(String(n),'111','authority',cast),layout=estate(n.toString(16).padStart(32,'0'),n%8),book=addresses(layout),planner=routes(layout);assert.equal(new Set(p.rooms).size,4);assert.equal(p.rooms[0],'notary');
  for(let i=0;i<3;i++){const path=planner.route({room:p.rooms[i],station:'desk'},{room:p.rooms[i+1],station:'desk'});for(const t of [0,.1,.5,.9,1])assert.ok(Object.values(pointAlong(path,t)).every(Number.isFinite));const end=pointAlong(path,1),expected=book.resolve({room:p.rooms[i+1],station:'desk'});assert.equal(end.x,expected.x);assert.equal(end.z,expected.z);}
 }
});
test('one stamp passes between suspects at the three leg boundaries',()=>{const c=pursuit();for(const [time,holder]of [[4999,0],[5000,1],[9999,1],[10000,2],[14999,2]]){c.advance(time,true);assert.equal(c.snapshot!.holder,holder);}c.advance(15000,true);assert.equal(c.snapshot!.returning,true);assert.equal(c.snapshot!.resolution,'automatic');});
test('the company recovers its stamp without any visitor intervention',()=>{const c=pursuit();c.advance(heistChaseMs+heistReturnMs,true);assert.equal(c.active,false);assert.equal(c.records.length,1);assert.equal(c.records[0].resolution,'automatic');c.advance(999999,true);assert.equal(c.records.length,1);});
test('reorganization freezes chase time and resumption does not charge time spent moving',()=>{const c=pursuit();c.advance(600,true);c.advance(1000,false);c.advance(15000,false);assert.equal(c.snapshot!.elapsed,600);c.advance(20000,true);assert.equal(c.snapshot!.elapsed,600);c.advance(20500,true);assert.equal(c.snapshot!.elapsed,1100);});
test('a backwards or repeated clock cannot manufacture pursuit time',()=>{const c=pursuit();c.advance(100,true);c.advance(90,true);c.advance(100,true);assert.equal(c.snapshot!.elapsed,100);c.advance(101,true);assert.equal(c.snapshot!.elapsed,101);assert.throws(()=>c.advance(NaN,true));assert.throws(()=>c.advance(Infinity,true));});
test('wrong suspects supply alibis and leave stamp custody untouched',()=>{const c=pursuit();assert.equal(c.intercept(1),false);assert.match(c.snapshot!.announcement,/whereabouts/);assert.equal(c.snapshot!.returning,false);assert.equal(c.snapshot!.holder,0);assert.equal(c.records.length,0);});
for(const invalid of [-1,3,100,NaN,.5])test('invalid suspect '+String(invalid)+' cannot obtain custody',()=>{const c=pursuit();assert.equal(c.intercept(invalid),false);assert.equal(c.snapshot!.returning,false);});
test('the holder can be intercepted and then actually returns the stamp before releasing the hold',()=>{const c=pursuit();assert.equal(c.intercept(0),true);assert.equal(c.active,true);assert.equal(c.snapshot!.returning,true);c.advance(500,true);c.advance(3499,true);assert.equal(c.active,true);c.advance(3500,true);assert.equal(c.active,false);assert.equal(c.records[0].resolution,'intercepted');});
test('biscuits settle disputes once; later clicks cannot rewrite the resolution',()=>{const c=pursuit();c.recover('biscuit');assert.equal(c.intercept(0),false);c.recover('intercepted');c.advance(0,true);c.advance(3000,true);assert.equal(c.records[0].resolution,'biscuit');});
for(const time of [0,2500,7000,14999])test('recovery at '+time+' returns from the actual suspect and route position',()=>{const c=pursuit();c.advance(time,true);const before=c.snapshot!;c.recover('biscuit');const after=c.snapshot!;assert.equal(after.holder,before.holder);assert.equal(after.leg,before.leg);assert.equal(after.legProgress,before.legProgress);c.advance(20000,true);c.advance(21000,true);assert.equal(c.snapshot!.legProgress,before.legProgress);});
test('following footprints provides a route without stealing or duplicating the stamp',()=>{const c=pursuit();c.follow();assert.equal(c.snapshot!.footprints,true);assert.match(c.snapshot!.announcement,/Footprints lead/);assert.equal(c.snapshot!.elapsed,0);assert.equal(c.snapshot!.holder,0);});
for(const resolution of ['skipped','cancelled','disabled'] as const)test(resolution+' immediately releases the hold and ignores callbacks from the departed pursuit',()=>{const c=pursuit(),old=c.snapshot!.id;c.finish(resolution);assert.equal(c.active,false);assert.equal(c.records[0].finding,heistFinding(resolution));c.start(plan());c.advance(999999,true,old);assert.equal(c.snapshot!.elapsed,0);assert.equal(c.intercept(0,old),false);assert.equal(c.snapshot!.returning,false);});
test('a second start cannot replace an active chase',()=>{const c=pursuit(),first=c.snapshot!.id;assert.equal(c.start(planHeist('111','55','authority',cast)),false);assert.equal(c.snapshot!.id,first);assert.equal(c.snapshot!.plan.ordinal,'33');});
test('the ten incident minutes stay bounded after hundreds of unnecessary incidents',()=>{const c=new HeistCoordinator();for(let i=0;i<500;i++){assert.equal(c.start(plan()),true);c.finish('skipped');c.finish('cancelled');}assert.equal(c.records.length,10);assert.equal(c.records[0].id,491);assert.equal(c.records.at(-1)!.id,500);});
test('a one-companion conspiracy still resolves all handoffs',()=>{const c=new HeistCoordinator();c.start(planHeist('111','33','authority',[cast[0]]));c.advance(0,true);for(const now of [5000,10000]){c.advance(now,true);assert.equal(c.snapshot!.holder,0);}c.advance(18000,true);assert.equal(c.active,false);});
test('an observation interrupted by mischief retains its exact decision time and explicit pause',()=>{
 const [step]=planOfficeSteps([{ordinal:'33',kind:'PUBLICATION',office:'Printer',finding:'Print',document:'Fizz'}],{id:'held'}),clock=new ObservationClock(step);clock.tick(0,true);clock.tick(100,true);const before=clock.elapsed,c=pursuit();clock.tick(9000,!c.active);assert.equal(clock.elapsed,before);c.finish('skipped');const userPaused=true;clock.tick(18000,!c.active&&!userPaused);assert.equal(clock.elapsed,before);clock.tick(18100,true);assert.equal(clock.elapsed,before);clock.tick(18200,true);assert.ok(clock.elapsed>before);
});
for(const resolution of ['intercepted','biscuit','automatic','skipped','cancelled','disabled'] as HeistResolution[])test('readable incident minutes for '+resolution,()=>assert.ok(heistFinding(resolution).length>25));
