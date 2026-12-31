import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FlightCoordinator,flightEligible,holdingLoops,planFlight,flightPersonalities,personalityFor,flightFinding,foldMs,cruiseMs,loopMs,landingMs,type FlightResolution} from '../web/office-flight-model.ts';
import {OfficeIncidentCoordinator,flightInterval} from '../web/office-incident-model.ts';
import {HeistCoordinator,planHeist} from '../web/office-heist-model.ts';
import {ObservationClock,planOfficeSteps} from '../web/office-supervision-model.ts';
import {bestiary} from '../catalog/bestiary.ts';
import {rooms} from '../web/office-content.ts';
const cast=[{id:'snail',name:'Snail',emoji:'🐌'},{id:'octopus',name:'Octopus',emoji:'🐙'}];
const plan=(ordinal='100')=>planFlight('1000',ordinal,'Buzz','authority',cast);
function flight(ordinal='100'){const c=new FlightCoordinator();c.start(plan(ordinal));c.advance(0,true);return c;}
for(const [n,loops]of [['10',1],['20',1],['100',2],['2300',2],['1000',3],['10000',3],['90071992547409930',1],['1'+'0'.repeat(4096),3]] as const)test('exact zero-ending paperwork '+n.slice(0,25),()=>{assert.equal(flightEligible(n),true);assert.equal(holdingLoops(n),loops);});
for(const n of ['','0','00','010','10\n',' 10','10 ','10.0','+10','-10','１０','1e10','100x','5','33','101'])test('no departure for '+JSON.stringify(n),()=>{assert.equal(flightEligible(n),false);assert.throws(()=>holdingLoops(n));});
for(const p of flightPersonalities.filter(p=>p.id!=='clerk'))test('the '+p.id+' has a real catalog pilot, three distinct findings and a paired-personality match',()=>{assert.ok(Object.values(bestiary).some(c=>c.emoji===p.glyph));assert.equal(personalityFor(p.glyph).id,p.id);assert.equal(personalityFor(p.glyph+' 📋').id,p.id);assert.equal(new Set([p.fold,p.cruise,p.land]).size,3);assert.ok(p.brief.length>35);});
test('unclassified colleagues retain a complete fallback personality',()=>assert.equal(personalityFor('🧮').id,'clerk'));
for(const mandate of ['', '0','010','1000\n',' 1000','1000 ','1e3'])test('manifest rejects noncanonical mandate '+JSON.stringify(mandate),()=>assert.throws(()=>planFlight(mandate,'100','Buzz','authority',cast)));
test('plans reproduce and seal their exact manifest, source and appointed cast',()=>{const actors=structuredClone(cast),p=planFlight('1000','100','Buzz','authority',actors);assert.deepEqual(p,plan());actors[0].emoji='💩';assert.equal(p.actors[0].emoji,'🐌');assert.throws(()=>Object.assign(p.actors[0],{id:'other'}));assert.throws(()=>Object.assign(p.alternatives,{0:'missing'}));assert.equal(new Set([p.key,planFlight('2000','100','Buzz','authority',cast).key,planFlight('1000','100','Buzz','other',cast).key,planFlight('1000','100','Buzz','authority',cast,'rehearsal').key]).size,4);});
test('the crew has at most three distinct appointed colleagues',()=>{assert.equal(planFlight('100','100','Buzz','authority',[...cast,...cast]).actors.length,2);assert.throws(()=>planFlight('100','100','Buzz','authority',[]));});
for(const n of ['10','100','1000','10000'])test('all phase boundaries, finite duration and at-most-once landing for '+n,()=>{const c=flight(n),loops=holdingLoops(n);for(const [time,phase]of [[foldMs-1,'folding'],[foldMs,'cruise'],[foldMs+cruiseMs,'holding'],[foldMs+cruiseMs+loops*loopMs,'landing']] as const){c.advance(time,true);assert.equal(c.snapshot!.phase,phase);assert.ok(c.snapshot!.progress>=0&&c.snapshot!.progress<=1);}c.advance(foldMs+cruiseMs+loops*loopMs+landingMs,true);assert.equal(c.active,false);assert.equal(c.records[0].resolution,'landed');c.advance(999999,true);assert.equal(c.records.length,1);});
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const d of [-1,0,1])test('wind agreement '+[a,b,d].join('/'),()=>{const c=flight();for(const [i,n]of [a,b,d].entries())for(let j=0;j<(n<0?2:n);j++)assert.equal(c.turn(i),true);c.advance(foldMs+cruiseMs,true);assert.deepEqual(c.snapshot!.applied,[a,b,d]);assert.equal(c.snapshot!.arrival==='memory',a+b+d===0);assert.ok(rooms.some(r=>r.id===c.snapshot!.arrival));});
test('fan settings affect the next passing flight and later gusts can still change the approach',()=>{const c=flight();c.turn(0);assert.equal(c.snapshot!.arrival,'memory');c.advance(foldMs+cruiseMs/4,true);assert.notEqual(c.snapshot!.arrival,'memory');c.turn(0);c.turn(0);assert.equal(c.snapshot!.arrival,'memory');});
for(const index of [-1,3,NaN,.5])test('invalid fan '+String(index)+' cannot alter a flight',()=>{const c=flight();assert.equal(c.turn(index),false);assert.deepEqual(c.snapshot!.fans,[0,0,0]);});
for(const room of rooms)test('runway '+room.id+' follows the selected department and locks on final approach',()=>{const c=flight();assert.equal(c.destination(room.id),true);assert.equal(c.snapshot!.destination,room.id);c.land();assert.equal(c.destination('publication'),false);assert.equal(c.turn(0),false);});
test('fan and destination snapshots cannot mutate live air traffic',()=>{const c=flight();assert.throws(()=>Object.assign(c.snapshot!.fans,{0:1}));assert.throws(()=>Object.assign(c.snapshot!,{destination:'executive'}));assert.equal(c.snapshot!.destination,'memory');});
test('a room move freezes the aircraft clock and charges no relocation time',()=>{const c=flight();c.advance(3000,true);c.advance(3200,false);c.advance(20000,false);assert.equal(c.snapshot!.elapsed,3000);c.advance(30000,true);assert.equal(c.snapshot!.elapsed,3000);c.advance(30100,true);assert.equal(c.snapshot!.elapsed,3100);});
test('backwards, duplicate and nonfinite clock readings cannot invent flight time',()=>{const c=flight();c.advance(100,true);c.advance(50,true);c.advance(100,true);assert.equal(c.snapshot!.elapsed,100);assert.throws(()=>c.advance(NaN,true));assert.throws(()=>c.advance(Infinity,true));});
for(const elapsed of [0,1000,4000,9000])test('direct delivery from '+elapsed+' holds until landing and cannot be restarted',()=>{const c=flight();c.advance(elapsed,true);assert.equal(c.land(),true);assert.equal(c.land(),false);assert.equal(c.active,true);c.advance(10000,true);c.advance(10000+landingMs-1,true);assert.equal(c.active,true);c.advance(10000+landingMs,true);assert.equal(c.records[0].resolution,'expedited');});
for(const end of ['skipped','cancelled','disabled'] as const)test(end+' releases the current flight and stale instructions cannot affect its replacement',()=>{const c=flight(),old=c.snapshot!.id;c.finish(end);c.start(plan('1000'));assert.equal(c.turn(0,old),false);assert.equal(c.land(old),false);assert.equal(c.destination('executive',old),false);c.advance(999999,true,old);assert.equal(c.snapshot!.elapsed,0);assert.equal(c.records[0].resolution,end);});
test('hundreds of completed sorties retain only ten flight findings',()=>{const c=new FlightCoordinator();for(let i=0;i<500;i++){c.start(plan());c.finish();c.finish();}assert.equal(c.records.length,10);assert.equal(c.records[0].id,491);});
test('a flight and a heist cannot hold the same office simultaneously',()=>{const gate=new OfficeIncidentCoordinator(),a=new FlightCoordinator(gate),h=new HeistCoordinator(gate);a.start(plan());assert.equal(gate.kind,'flight');assert.equal(h.start(planHeist('111','33','authority',cast)),false);gate.finish('skipped');assert.equal(a.active,false);assert.equal(gate.active,false);assert.equal(h.start(planHeist('111','33','authority',cast)),true);assert.equal(a.start(plan()),false);gate.finish('cancelled');assert.equal(h.active,false);});
test('a stale lease cannot release a newer incident',()=>{const gate=new OfficeIncidentCoordinator(),first=gate.acquire('flight')!;gate.release('flight',first);const next=gate.acquire('heist')!;assert.equal(gate.release('flight',first),false);assert.equal(gate.release('flight',next),false);assert.equal(gate.kind,'heist');});
test('flights start at thirty and preserve exact admission boundaries',()=>{
 const gate=new OfficeIncidentCoordinator();for(const n of ['10','20','0','030','30\n',' 30','30 ','3e1','31','-30'])assert.equal(gate.admits('flight',n),false,n);
 assert.equal(gate.admits('flight','30'),true);gate.record('flight','30');for(const n of ['30','40','50','60','70','80'])assert.equal(gate.admits('flight',n),false,n);
});
test('heists cannot consume a due flight and disabled aviation does not reserve the airspace',()=>{
 const gate=new OfficeIncidentCoordinator();gate.flightsAvailable=true;assert.equal(gate.admits('heist','33'),false);assert.equal(gate.admits('flight','40'),true);
 gate.flightsAvailable=false;assert.equal(gate.admits('heist','33'),true);gate.record('heist','33');assert.equal(gate.admits('flight','60'),false);assert.equal(gate.admits('flight','70'),true);
});
test('hundreds of natural flights share custody and spacing with uncapped uncaught heists',()=>{
 const gate=new OfficeIncidentCoordinator();gate.begin('100000');gate.flightsAvailable=true;let flights=0,heists=0,last=0,lastFlight=0;
 for(let n=1;n<=100000;n++){
  const ordinal=String(n),kind=gate.admits('flight',ordinal)?'flight':ordinal===ordinal.split('').reverse().join('')&&n%3===0&&gate.admits('heist',ordinal)?'heist':undefined;
  if(!kind)continue;assert.ok(n-last>=30);if(kind==='flight'){assert.ok(!lastFlight||n-lastFlight>=60);lastFlight=n;flights++;}else heists++;
  const lease=gate.acquire(kind)!;assert.equal(gate.admits('flight',String(n+100)),false);gate.record(kind,ordinal);gate.release(kind,lease);last=n;
 }
 assert.ok(flights>1000);assert.ok(heists>10);assert.equal(gate.heistsRetired,false);
});
test('spacing is reproducible, varied, bounded, and exact beyond machine integers',()=>{
 const intervals=new Set<bigint>();for(let i=1n;i<=1000n;i++){const gap=flightInterval('90071992547409931234567890',i);assert.equal(gap,flightInterval('90071992547409931234567890',i));assert.ok(gap>=60n&&gap<=100n&&gap%10n===0n);intervals.add(gap);}assert.equal(intervals.size,5);
 const gate=new OfficeIncidentCoordinator(),n=10n**1000n;gate.begin(String(n));gate.record('flight',String(n));const next=n+flightInterval(String(n),1n);assert.equal(gate.admits('flight',String(next-10n)),false);assert.equal(gate.admits('flight',String(next)),true);
});
test('busy departures defer one opportunity and the next interval starts from the actual flight',()=>{
 const gate=new OfficeIncidentCoordinator();gate.begin('1000');gate.flightsAvailable=true;const lease=gate.acquire('heist')!;
 for(let n=30;n<=200;n+=10)assert.equal(gate.admits('flight',String(n)),false);
 gate.release('heist',lease);assert.equal(gate.admits('flight','210'),true);gate.record('flight','210');assert.equal(gate.admits('flight','220'),false);assert.equal(gate.admits('flight',String(210n+flightInterval('1000',1n))),true);
 gate.begin('1000');assert.equal(gate.admits('flight','30'),true);
});
test('incident release does not release an independent explicit observation pause',()=>{const [step]=planOfficeSteps([{ordinal:'100',kind:'PUBLICATION',office:'Printer',finding:'Print',document:'Buzz'}],{id:'airborne'}),clock=new ObservationClock(step),gate=new OfficeIncidentCoordinator(),c=new FlightCoordinator(gate);clock.tick(0,true);clock.tick(100,true);c.start(plan());clock.tick(5000,!gate.active);assert.equal(clock.elapsed,100);c.finish();const userPaused=true;clock.tick(6000,!gate.active&&!userPaused);assert.equal(clock.elapsed,100);clock.tick(7000,true);clock.tick(7100,true);assert.ok(clock.elapsed>100);});
for(const r of ['landed','redirected','expedited','skipped','cancelled','disabled'] as FlightResolution[])test('readable flight finding '+r,()=>assert.ok(flightFinding(r,'executive').length>30));
