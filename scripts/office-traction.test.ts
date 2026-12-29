import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TractionCoordinator,polishStrength,tractionChevrons,type TractionSaved} from '../web/office-traction-model.ts';
import {CustodialCoordinator,floorClear,type CustodialSnapshot} from '../web/office-custodial-model.ts';
import {addresses,foundingEstate,nextEstate} from '../web/office-layout.ts';
import {originalDesign} from '../web/office-design-model.ts';
import {PuttingCoordinator,type GolfSnapshot} from '../web/office-putting-model.ts';
import {golfWorld,makeGolfCourse} from '../web/office-putting-course.ts';
import {tractionMask} from '../web/office-traction-mask.ts';
import {HeistCoordinator,planHeist} from '../web/office-heist-model.ts';
import {heistGround} from '../web/office-actor-paths.ts';
import {FelineCoordinator,type OfficeCat} from '../web/office-feline-model.ts';
import {EnterpriseScoringService} from '../web/scoring-service.ts';
import {LiveOfficeEngine,type LiveRuntime} from '../web/live-office-engine.ts';
import {preTractionEdition} from '../deploy/scoring-pre-traction.ts';
import {acceptedEditions} from '../deploy/leaderboard-audit.ts';
const origin=addresses(foundingEstate).local('reception',{x:0,y:0,z:0}),point=(x:number,z:number)=>({x:origin.x+x,z:origin.z+z});
function broadPatch(at=1000){const template=new TractionCoordinator(undefined,foundingEstate,undefined,()=>at).saved();for(const room of foundingEstate.placements)for(let x=-23;x<=23;x++)for(let z=-20;z<=20;z++)template.cells.push([room.room+':'+x+':'+z,at]);return template;}
function robot(){const r=new CustodialCoordinator(undefined,true);r.advance(0);r.start('driver');return r;}
function painted(){let now=1000;const s=new TractionCoordinator(undefined,foundingEstate,undefined,()=>now),r=robot();r.polish('driver',1,true);let snapshot=r.snapshot;s.follow(snapshot,true);for(let i=0;i<20;i++){snapshot=structuredClone(snapshot);snapshot.pose.x+=.04;snapshot.drive!.pose=snapshot.pose;snapshot.drive!.moving=true;s.follow(snapshot,true);}return {s,r,snapshot,advance:(ms:number)=>now+=ms};}

test('every patch is full for 120 real seconds, fades linearly for 60, and is gone at 180',()=>{
 assert.equal(polishStrength(1000,121000),1);assert.equal(polishStrength(1000,151000),.5);assert.equal(polishStrength(1000,181000),0);
 const f=painted(),p=f.s.point(f.s.saved().cells[0][0])!;assert.equal(f.s.strength(p),1);f.advance(150000);assert.equal(f.s.strength(p),.5);const restored=new TractionCoordinator(f.s.saved(),foundingEstate,undefined,()=>181000);assert.equal(restored.count,0);f.advance(30000);f.s.expire();assert.equal(f.s.count,0);
});
test('disabled, paused and stationary robots deposit nothing; retracing refreshes without stacking',()=>{
 const r=robot(),s=new TractionCoordinator();s.follow(r.snapshot,true);r.polish('driver',1,true);for(let i=0;i<100;i++)s.follow(r.snapshot,true);assert.equal(s.count,0);
 const f=painted(),count=f.s.count;assert(count>0);f.advance(150000);f.s.follow({...f.snapshot,drive:{...f.snapshot.drive!,moving:false}},true);assert.equal(f.s.count,count);assert.equal(f.s.strength(f.s.point(f.s.saved().cells[0][0])!),.5);
 const before=f.s.saved();f.snapshot.pose.x+=.1;f.snapshot.drive!.pose=f.snapshot.pose;f.s.follow(f.snapshot,false);assert.deepEqual(f.s.saved().cells,before.cells);
});
test('patch age survives reload, a room move and ordinary furniture changes; replacement retires its coating',()=>{
 const f=painted(),saved=f.s.saved(),key=saved.cells[0][0],p=f.s.point(key)!;f.advance(60000);const moved=nextEstate(foundingEstate);f.s.environment(moved);assert.equal(f.s.saved().cells.find(([k])=>k===key)?.[1],1000);assert.notDeepEqual(f.s.point(key),p);
 const design=originalDesign();f.s.environment(moved,design);assert(f.s.count>0);design.reception={...design.reception,carpet:'marble'};f.s.environment(moved,design);assert.equal(f.s.count,0);
});
test('malformed, future and expired saved cells cannot create an immortal coating',()=>{
 const saved=broadPatch();saved.cells=[['reception:0:0',1001],['reception:0:1',-180000],['evil:0:0',1000],['reception:NaN:0',1000],['c:9999999:0',1000]];assert.equal(new TractionCoordinator(saved,foundingEstate,undefined,()=>1000).count,0);
});
test('bounded coverage does not grow with repeated passes and masks uncleared messes',()=>{
 const f=painted();for(let i=0;i<2000;i++){f.snapshot.pose.x=origin.x+(i%20)*.04;f.snapshot.drive!.pose=f.snapshot.pose;f.s.follow(f.snapshot,true);}assert(f.s.count<100);
 const p=f.s.point(f.s.saved().cells[0][0])!;f.s.bindMask(q=>Math.hypot(q.x-p.x,q.z-p.z)<.2);assert.equal(f.s.strength(p),0);
});
test('sand and cups are excluded; felt and hard-floor drag fade to their original values',()=>{
 let now=1000;const s=new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>now),p=point(0,1.6);assert.equal(s.golfMultiplier(p,'wood'),.5);assert.equal(s.golfMultiplier(p,'felt'),.65);assert.equal(s.golfMultiplier(p,'sand'),1);now=151000;assert.equal(s.golfMultiplier(p,'wood'),.75);now=181000;assert.equal(s.golfMultiplier(p,'felt'),1);
 const mask=tractionMask(()=>foundingEstate,()=>undefined,()=>false);for(let hole=0;hole<3;hole++){const c=makeGolfCourse(hole,foundingEstate)!;assert(mask(golfWorld(c,c.cup)));for(const patch of c.patches.filter(p=>p.material==='sand'))assert(mask(golfWorld(c,patch)));}
});
test('dry response stays exact; polished release brakes within 300ms; blur stops immediately',()=>{
 for(const slick of [false,true]){const r=robot();if(slick)r.bindTraction(new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000));r.steer('driver',1,1,0,true);r.advance(100);const p=r.snapshot.pose;if(!slick)assert(Math.abs(p.z-(origin.z+1.79))<1e-8);r.steer('driver',1,0,0,true);r.advance(400);const end=r.snapshot.pose;r.advance(425);assert.deepEqual(r.snapshot.pose,end);assert(Math.hypot(end.x-p.x,end.z-p.z)<.28);
 r.steer('driver',1,1,1,true);r.advance(450);r.presence('driver',false);const stopped=r.snapshot.pose;r.advance(475);assert.deepEqual(r.snapshot.pose,stopped);assert.equal(r.snapshot.drive!.moving,false);}
});
test('polishing input belongs only to the driver and resets on each drive',()=>{
 const r=robot();assert.equal(r.polish('other',1,true),false);assert.equal(r.polish('driver',2,true),false);assert(r.polish('driver',1,true));assert.equal(r.snapshot.drive!.polishing,true);r.end('driver',1);r.advance(20000);r.start('driver');assert(!r.snapshot.drive!.polishing);
});
test('small swept steps retain robot collision clearance while turning and reversing on polish',()=>{
 const r=robot();r.bindTraction(new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000));for(let t=25;t<10000;t+=25){r.steer('driver',1,t%3000<2000?1:-1,t%2500<1800?.7:-.6,true);r.advance(t);assert(floorClear(r.snapshot.pose,.28,foundingEstate));}
});
test('golf gains distance from reduced drag without extra speed or moving an untouched ball',()=>{
 const dry=new PuttingCoordinator(),slick=new PuttingCoordinator(),s=new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000);slick.bindTraction(s);
 for(const m of [dry,slick])m.command({method:'start'},'golfer');const original=slick.snapshot.round!.ball;slick.advance(1000);assert.deepEqual(slick.snapshot.round!.ball,original);assert(!slick.snapshot.round!.prepared);
 for(const m of [dry,slick]){const r=m.snapshot.round!;m.command({method:'putt',round:r.id,revision:r.ball.revision,angle:Math.PI/2,power:.15},'golfer');m.advance(100);}
 const a=dry.snapshot.round!.ball,b=slick.snapshot.round!.ball;assert(b.x>a.x);assert(Math.hypot(b.vx,b.vz)<=.15*3.7);assert(slick.snapshot.round!.prepared);assert(!dry.snapshot.round!.prepared);
});
test('under-par polished play earns its cosmetic trophy and keeps the normal golf award',()=>{
 const trophies:string[]=[],s=new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000,id=>trophies.push(id)),m=new PuttingCoordinator();m.bindTraction(s);let points=0;m.bindScoring({runId:()=> 'run',award:()=>points+=10000});m.command({method:'start'},'golfer');const r=m.snapshot.round!,cup=golfWorld(r.course,r.course.cup),dx=cup.x-r.ball.x,dz=cup.z-r.ball.z,power=Math.sqrt(2*.72*.65*Math.hypot(dx,dz))/3.7;m.command({method:'putt',round:r.id,revision:r.ball.revision,angle:Math.atan2(dx,dz),power},'golfer');for(let t=0;t<10000&&m.snapshot.round!.ball.state==='rolling';t+=25)m.advance(25);assert.equal(m.snapshot.round!.ball.state,'holed');assert.equal(points,10000);assert(m.snapshot.round!.results[0].prepared);assert(trophies.includes('streamlined-procedure'));
});
test('chevrons mark coated path segments only, including the first bank',()=>{
 const path=[{x:0,z:0},{x:0,z:2},{x:1,z:2}],marks=tractionChevrons(path,{strength:p=>p.z>1?1:0});assert(marks.length);assert(marks.every(p=>p.z>1));assert(marks.some(p=>p.x>0));assert.deepEqual(tractionChevrons(path),[]);
});
test('thief can stumble at most twice, has a matching physical carrier, and returns on its original deadline',()=>{
 const s=new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000),h=new HeistCoordinator();h.bindTraction(s,()=>foundingEstate);h.start(planHeist('111','33','traction',[{id:'a',name:'Runner',emoji:'🐈'}]));h.advance(0,true);for(let t=25;t<=15000;t+=25){h.advance(t,true);if(h.snapshot){const p=heistGround(h.snapshot,foundingEstate).carrier;assert(Number.isFinite(p.x));assert.equal(h.snapshot.chaseElapsed,Math.min(t,15000));}}assert(h.snapshot?.returning);assert(s.cues.filter(e=>e.cue==='shoe-skid').length<=2);h.advance(18000,true);assert.equal(h.active,false);
});
test('cosmetic trophies are idempotent in practice and the previous scoring edition remains accepted',()=>{
 const score=new EnterpriseScoringService();assert(score.tractionTrophy('controlled-slide'));assert.equal(score.tractionTrophy('controlled-slide'),false);assert.equal(score.snapshot().current,undefined);assert.equal(score.tractionTrophy('bogus'),false);assert(acceptedEditions.has(preTractionEdition.identity));
});
test('shared authority ages polish during idle, pause and stop; saved state never rewinds its timestamp',()=>{
 let wall=1000;const runtime={request:async()=>new Response(),proclamation:async()=>new Response()} as LiveRuntime,saved=broadPatch();const e=new LiveOfficeEngine('session',runtime,new EnterpriseScoringService(),foundingEstate,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,saved,()=>wall);const command=(action:any)=>e.command({id:crypto.randomUUID(),session:'session',run:e.snapshot().run,action});
 e.tick(0);assert(e.traction.count>0);const activePoint=e.traction.saved().cells.map(([key])=>e.traction.point(key)!).find(p=>e.traction.strength(p)>0)!;assert(activePoint);command({kind:'pause',value:true});wall=151000;e.tick(25);assert.equal(e.traction.strength(activePoint),.5);command({kind:'stop'});wall=181000;e.tick(50);assert.equal(e.traction.count,0);assert.equal(e.joined().traction!.cells.length,0);
});

test('ten distinct square metres earns one cabinet trophy; retracing alone cannot reach it',()=>{
 const score=new EnterpriseScoringService(),surface=new TractionCoordinator(undefined,foundingEstate,undefined,()=>1000,id=>score.tractionTrophy(id)),r=robot();r.polish('driver',1,true);let d=r.snapshot;d.drive!.moving=true;
 for(let row=0;row<12;row++){for(let i=0;i<90;i++){d=structuredClone(d);d.pose={...point(-2.1+(row%2?89-i:i)*.045,-2.2+row*.4),yaw:Math.PI/2};d.drive!.pose=d.pose;surface.follow(d,true);}}
 assert(score.snapshot().cabinet['frictionless-leadership']);
});
test('a real controlled turn on a prepared floor awards Controlled Slide without changing the score',()=>{
 const score=new EnterpriseScoringService(),r=robot(),s=new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000,id=>score.tractionTrophy(id));r.bindTraction(s);
 for(let t=25;t<=1500;t+=25){r.steer('driver',1,1,1,true);r.advance(t);}assert(score.snapshot().cabinet['controlled-slide']);assert.equal(score.snapshot().current,undefined);
});
test('cat walking slip stays small and floor-clear, and spray-protected golf cannot be nudged by that slip',()=>{
 const make=(protectedRound?:string)=>{const cat:OfficeCat={visit:1,...point(-1,1.2),yaw:0,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[point(1,1.2)],messDone:true,messAt:10000,meowAt:30000,decisionAt:0,delivered:false,boardingOffered:false};return new FelineCoordinator({...new FelineCoordinator().saved(),cat,serial:1,protectedRound});};
 const dry=make(),slick=make(),s=new TractionCoordinator(broadPatch(),foundingEstate,undefined,()=>1000);slick.bindTraction(s);const c={active:true,allow:true,unlocked:true,robot:robot(),putting:new PuttingCoordinator()};for(let i=0;i<10;i++){dry.advance(25,c);slick.advance(25,c);}const a=dry.snapshot.cat!,b=slick.snapshot.cat!;assert(Math.hypot(a.x-b.x,a.z-b.z)>0);assert(Math.hypot(a.x-b.x,a.z-b.z)<.28);assert(floorClear(b,.18,foundingEstate));assert(s.cues.some(e=>e.cue==='cat-paw-scrabble'));
 const putting=new PuttingCoordinator();putting.command({method:'start'},'golfer');const saved=putting.snapshot;saved.round!.ball={...saved.round!.ball,...point(-.9,1.43)};const restored=new PuttingCoordinator(saved);restored.command({method:'resume',round:saved.round!.id},'golfer');const protectedCat=make(saved.round!.id);protectedCat.bindTraction(s);const initial={...restored.snapshot.round!.ball};for(let i=0;i<10;i++){const motions=protectedCat.advance(25,{...c,putting:restored});restored.advance(25,motions);}assert.equal(restored.snapshot.round!.ball.x,initial.x);assert.equal(restored.snapshot.round!.ball.z,initial.z);
});
