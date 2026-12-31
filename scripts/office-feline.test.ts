import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FelineFloor,TabletMessTravel,type FelineMess} from '../web/office-feline-floor.ts';
import {FelineCoordinator,type FelineContext,type OfficeCat} from '../web/office-feline-model.ts';
import {CustodialCoordinator,floorClear,custodialPolicy} from '../web/office-custodial-model.ts';
import {PuttingCoordinator} from '../web/office-putting-model.ts';
import {addresses,foundingEstate,nextEstate} from '../web/office-layout.ts';
import {golfWorld} from '../web/office-putting-course.ts';
import {EnterpriseScoringService,netPoints} from '../web/scoring-service.ts';
import {acceptedEditions} from '../deploy/leaderboard-audit.ts';

const origin=addresses(foundingEstate).local('reception',{x:0,y:0,z:0});
const point=(x:number,z:number)=>({x:origin.x+x,z:origin.z+z});
const mess=(id:number,x:number,z:number,kind:FelineMess['kind']='defecation'):FelineMess=>({id,visit:id,room:'reception',x,z,kind});
function context():FelineContext {return {active:true,allow:true,unlocked:true,robot:new CustodialCoordinator(undefined,true),putting:new PuttingCoordinator()};}
function catAt(p={x:0,z:1.6}):OfficeCat {return {visit:1,...point(p.x,p.z),yaw:0,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[],messDone:true,messAt:10000,meowAt:30000,decisionAt:90000,delivered:false,boardingOffered:false};}
function savedCat(cat:OfficeCat){return {...new FelineCoordinator().saved(),serial:1,cat};}
function tick(model:FelineCoordinator,c:FelineContext,ms:number){for(let t=0;t<ms;t+=25)model.advance(Math.min(25,ms-t),c);}

test('under-table floor admits the Roomba while individual legs, pots and walls block it',()=>{
 for(const layout of [foundingEstate,nextEstate(foundingEstate)]){const p=(x:number,z:number)=>addresses(layout).local('reception',{x,y:0,z});assert.equal(floorClear(p(0,0),.28,layout),true);assert.equal(floorClear(p(.722,.38),.28,layout),false);assert.equal(floorClear(p(0,2.75),.28,layout),true);assert.equal(floorClear(p(2.7,.25),.28,layout),false);}
});
test('nearest reachable free sites do not stack; no gameplay cap; removal opens the original site',()=>{
 const floor=new FelineFloor(),preferred=point(0,0);const first=floor.nearestOpen(preferred);assert(first);assert(Math.hypot(first.world.x-preferred.x,first.world.z-preferred.z)<.3);
 for(let i=1;i<=40;i++){const s=floor.nearestOpen(preferred);assert(s);assert(floor.add({id:i,visit:i,room:s.room,x:s.x,z:s.z,kind:i%2?'defecation':'hairball'}));}assert.equal(floor.size,40);assert.equal(floor.add({...floor.all()[0],id:99}),false);
 const restored=new FelineFloor(JSON.parse(JSON.stringify(floor.all())));assert.equal(restored.size,40);floor.remove(1);assert.deepEqual(floor.nearestOpen(preferred),first);
 const id=restored.all()[0].id,local=restored.all()[0],layout=nextEstate(foundingEstate);restored.environment(layout);assert.deepEqual(restored.get(id)?.world,(({x,z})=>({x,z}))(addresses(layout).local('reception',{...local,y:0})));
});
test('thousands of retained piles use spatial queries and small deltas instead of a capped list',()=>{
 const records=Array.from({length:2000},(_,i)=>mess(i+1,i%40-20,Math.floor(i/40)-25));const f=new FelineFloor(records);assert.equal(f.size,2000);assert.equal(f.drain().added.length,0);assert(f.query(point(0,0)).length<=1);f.remove(1000);assert.deepEqual(f.drain().removed,[1000]);assert.equal(f.size,1999);
});
for(const rate of [.5,1,2,12])test(`tablet detours avoid every pile at rate ${rate}`,()=>{
 const floor=new FelineFloor([mess(1,0,1.4)]),clock=new TabletMessTravel(floor,[point(-1.1,1.4),point(1.1,1.4)],1000,1200);let time=0,detoured=false,previous={...clock.position};
 while(clock.elapsed<1200&&time<10000){clock.advance(25,rate);assert(!clock.blocked);assert(floor.clear(previous,clock.position,.2));detoured||=Math.abs(clock.position.z-point(0,1.4).z)>.3;previous={...clock.position};time+=25;}
 assert.equal(clock.elapsed,1200);assert(detoured);assert(time>1200/rate);
});
test('blocked tablet stays put until a complete route opens; partial cleanup is insufficient',()=>{
 const floor=new FelineFloor([mess(1,0,1.4),mess(2,.36,1.4)]),clock=new TabletMessTravel(floor,[point(-1.1,1.4),point(0,1.4)],1000,1200);clock.advance(100,1);assert(clock.blocked);const before={...clock.position};clock.advance(5000,12);assert.deepEqual(clock.position,before);assert.equal(clock.elapsed,0);floor.remove(1);clock.advance(100,1);assert(clock.blocked);floor.remove(2);clock.advance(1500,1);assert.equal(clock.elapsed,1200);
});
test('a newly added pile replans from the current position without teleporting or crossing it',()=>{
 const floor=new FelineFloor(),clock=new TabletMessTravel(floor,[point(-1.2,1.4),point(1.2,1.4)],1000,1200);clock.advance(100,1);const before={...clock.position};floor.add(mess(1,0,1.4));clock.advance(25,1);assert(Math.hypot(clock.position.x-before.x,clock.position.z-before.z)<.1);assert(floor.clear(before,clock.position,.2));
});
test('probability map strongly prefers furniture and existing piles, keeps the chosen room and never overlaps',()=>{
 const floor=new FelineFloor(),room='reception';assert(floor.placementWeight(room,point(0,0))>100*floor.placementWeight(room,point(0,1.5)));
 floor.add(mess(1,0,1.5));assert(floor.placementWeight(room,point(0,1.93))>floor.placementWeight(room,point(0,0)));
 for(let i=0;i<50;i++){const site=floor.depositSite(room,i/50);assert(site);assert.equal(site.room,room);assert(floor.add(mess(i+2,site.x,site.z)));}assert.equal(floor.size,51);
});
test('cat navigation routes around piles with swept body clearance',()=>{
 const floor=new FelineFloor([mess(1,0,1.4)]),path=floor.path(point(-1,1.4),point(1,1.4));assert(path.length>2);for(let i=1;i<path.length;i++)assert(floor.clear(path[i-1],path[i]));
});
test('paused or text-only contexts create no visits; first and subsequent active intervals are respected',()=>{
 const c=context(),model=new FelineCoordinator(undefined,undefined,foundingEstate,undefined,undefined,()=>.5);tick(model,{...c,active:false},60000);assert.equal(model.snapshot.cat,undefined);tick(model,{...c,allow:false},60000);assert.equal(model.snapshot.nextVisitMs,45000);tick(model,c,45000);assert(model.snapshot.cat);tick(model,c,67500);assert.equal(model.saved().cat?.mode,'leave');for(let i=0;i<3600&&model.snapshot.cat;i++)model.advance(25,c);assert.equal(model.snapshot.cat,undefined);assert.equal(model.snapshot.nextVisitMs,240000);model.configure(false);tick(model,c,300000);assert.equal(model.snapshot.cat,undefined);
});
test('visit outcome draws sixty percent any mess then sixty-six percent poop regardless of Roomba unlock',()=>{
 for(const unlocked of [false,true])for(const [chance,type,expected]of [[.59,.65,'defecation'],[.59,.66,'hairball'],[.6,.1,undefined]] as const){const draws=[.5,chance,type,.5,.5,.5,.5];const model=new FelineCoordinator({...new FelineCoordinator().saved(),nextVisitMs:0},undefined,foundingEstate,undefined,undefined,()=>draws.shift()??.5);model.advance(25,{...context(),unlocked,robot:new CustodialCoordinator(undefined,unlocked)});assert.equal(model.snapshot.cat?.mess,expected);}
});
test('thirty unattended minutes accumulate both mess types before unlocking and retain them after recovery',()=>{
 const outcomes=[];
 for(const unlocked of [false,true]){const c={...context(),unlocked,robot:new CustodialCoordinator(undefined,unlocked)},model=new FelineCoordinator();
  tick(model,c,30*60*1000);assert(model.snapshot.serial>=5);assert(model.floor.size>=2);assert.deepEqual(new Set(model.floor.all().map(m=>m.kind)),new Set(['defecation','hairball']));assert.equal(c.robot.snapshot.unlocked,unlocked);
  const restored=new FelineCoordinator(model.saved(),model.floor.all());assert.deepEqual(restored.floor.all(),model.floor.all());outcomes.push({visits:model.snapshot.serial,messes:model.floor.all()});
 }assert.deepEqual(outcomes[0],outcomes[1],'Unlocking the cleaner must not change the cat’s visit or mess outcomes');
});
test('a mess survives disabled visits and recovery, and gentle variants never immediately repeat',()=>{
 const c=context(),model=new FelineCoordinator(savedCat(catAt()),[mess(1,0,0)],foundingEstate,undefined,undefined,()=>.5);tick(model,c,75000);const meows=model.snapshot.events.filter(e=>e.sound==='gentle');assert(meows.length>=2);for(let i=1;i<meows.length;i++)assert.notEqual(meows[i].variant,meows[i-1].variant);model.configure(false);const recovered=new FelineCoordinator(model.saved(),model.floor.all());assert.equal(recovered.floor.size,1);assert.equal(recovered.snapshot.enabled,false);
});
test('cat pest claims are exclusive, occupy their slot, retire without captures and preserve budget',()=>{
 const robot=new CustodialCoordinator(undefined,true);robot.advance(0);robot.start('driver');for(let t=25;t<10000;t+=25){robot.presence('driver',true);robot.advance(t);}const d=robot.snapshot.drive!,p=d.pests[0];assert(p);const budget=d.pestBudget;assert(robot.claimPest(d.id,p.id));assert.equal(robot.claimPest(d.id,p.id),false);assert(robot.releasePest(d.id,p.id,true));assert.equal(robot.releasePest(d.id,p.id,true),false);assert.equal(robot.snapshot.drive!.captures,0);assert.equal(robot.snapshot.drive!.pestBudget,budget);assert.equal(robot.snapshot.drive!.pests[0].state,'eaten');
});
test('spray requires golf ownership, cancels an armed revision, protects later holes and survives recovery',()=>{
 const c=context();c.putting.command({method:'start'},'golfer');const round=c.putting.snapshot.round!,cat=catAt();cat.x=round.ball.x+.4;cat.z=round.ball.z;cat.elapsed=6000;const model=new FelineCoordinator(savedCat(cat));model.advance(25,c);assert(model.snapshot.cat?.warning);assert.equal(model.spray(round.id,'other',c.putting),false);assert.equal(model.spray(round.id,'golfer',c.putting),true);assert(c.putting.snapshot.round!.ball.revision>round.ball.revision);assert.equal(c.putting.snapshot.round!.strokes,0);const saved=model.saved(),recovered=new FelineCoordinator(saved);assert.equal(recovered.snapshot.protectedRound,round.id);assert.equal(recovered.spray(round.id,'golfer',c.putting),false);
});
test('real cat contact moves the ball without adding a stroke and invalidates held aim',()=>{
 const golf=new PuttingCoordinator();golf.command({method:'start'},'golfer');const r=golf.snapshot.round!,p=r.ball;golf.advance(100,[{key:'cat',kind:'cat',name:'Cat',radius:.1,from:{x:p.x-.4,z:p.z},to:{x:p.x+.2,z:p.z}}]);assert.equal(golf.snapshot.round!.catAssisted,true);assert.equal(golf.snapshot.round!.strokes,0);assert(golf.snapshot.round!.ball.revision>p.revision);
});
test('cat-sunk untouched ball resets without a score, while a played assisted hole retains its bonus',()=>{
 for(const strokes of [0,1]){const base=new PuttingCoordinator();base.command({method:'start'},'golfer');const saved=base.saved(),r=saved.round!,cup=golfWorld(r.course,r.course.cup);r.catAssisted=true;r.assisted=true;r.strokes=strokes;Object.assign(r.ball,{x:cup.x-.14,z:cup.z,vx:.8,vz:0,state:'rolling'});const golf=new PuttingCoordinator(saved);let trophies=0;golf.bindScoring({runId:()=>undefined,award:()=>0,catHole:()=>{trophies++;}});golf.command({method:'resume',round:r.id},'golfer');golf.advance(250);assert.equal(golf.snapshot.round!.results.length,strokes?1:0);assert.equal(trophies,strokes?1:0);if(!strokes)assert.equal(golf.snapshot.round!.ball.state,'resting');}
});
test('feline cleanup and deliveries award flat live points once; practice only earns trophies',()=>{
 const score=new EnterpriseScoringService();score.felineAward('cleanup','1');assert(score.snapshot().cabinet.felineCleanup);assert.equal(score.snapshot().current,undefined);score.begin('15','factor-resonance-v1');const before=netPoints(score.snapshot().current!);score.felineAward('cleanup','2',score.runId);score.felineAward('cleanup','2',score.runId);score.felineAward('chauffeur','3',score.runId);assert.equal(netPoints(score.snapshot().current!)-before,7500n);score.finish('stopped');const closed=score.snapshot().current;score.felineAward('cleanup','4',closed!.id);assert.deepEqual(score.snapshot().current,closed);assert(acceptedEditions.has('50c39284'));
});

test('a real intake sweep cleans persisted messes exactly once and does not end steering',()=>{
 const c=context(),awards:unknown[][]=[],model=new FelineCoordinator({...new FelineCoordinator().saved(),enabled:false},[mess(1,0,1.99),mess(2,0,2.4,'hairball')],foundingEstate,undefined,(...a)=>awards.push(a));c.run='run';c.robot.advance(0);assert(c.robot.start('driver','run'));model.advance(0,c);
 for(let t=25;t<=550;t+=25){c.robot.steer('driver',1,1,0,true);c.robot.advance(t);model.advance(25,c);}assert.equal(model.floor.size,0);assert.equal(awards.filter(a=>a[0]==='cleanup').length,2);assert.equal(c.robot.snapshot.drive!.phase,'driving');assert.equal(c.robot.snapshot.drive!.elapsed,550);assert.equal(model.snapshot.events.filter(e=>e.sound.endsWith('-clean')).length,2);
});
test('cat reaches an available deposit site and produces one persistent mess per visit',()=>{
 const c=context(),cat=catAt();cat.mess='hairball';cat.messDone=false;cat.messAt=1000;const model=new FelineCoordinator(savedCat(cat),undefined,foundingEstate,undefined,undefined,()=>.5);tick(model,c,50000);assert.equal(model.floor.size,1);assert.equal(model.floor.all()[0].kind,'hairball');const saved=model.saved(),restored=new FelineCoordinator(saved,model.floor.all());tick(restored,c,10000);assert.equal(restored.floor.size,1);
});
test('cat claims a live pest before intake and retires it with no capture or species award',()=>{
 const c=context();c.robot.advance(0);c.robot.start('driver');for(let t=25;t<=3000;t+=25){c.robot.presence('driver',true);c.robot.advance(t);}const d=c.robot.snapshot.drive!,p=d.pests[0];assert(p);const cat=catAt();Object.assign(cat,{x:p.x+.1,z:p.z,elapsed:6000,decisionAt:0});const model=new FelineCoordinator(savedCat(cat),undefined,foundingEstate,undefined,undefined,()=>.1);model.advance(25,c);assert.equal(c.robot.snapshot.drive!.pests[0].state,'claimed');assert.equal(model.snapshot.cat?.mode,'play');tick(model,c,4000);assert.equal(c.robot.snapshot.drive!.pests[0].state,'eaten');assert.equal(c.robot.snapshot.drive!.captures,0);
});
test('voluntary boarding leaves a full drive; ending safely dismounts without a reward',()=>{
 const c=context(),awards:unknown[][]=[],cat=catAt();cat.decisionAt=0;const model=new FelineCoordinator(savedCat(cat),undefined,foundingEstate,undefined,(...a)=>awards.push(a),()=>0);c.robot.advance(0);c.robot.start('driver');model.advance(25,c);assert(model.snapshot.cat?.offer);tick(model,c,1000);assert(model.snapshot.cat?.ride);assert.equal(model.snapshot.targetMode,'passenger');assert.equal(c.robot.snapshot.drive!.phase,'driving');assert.equal(custodialPolicy.driveMs,60000);c.robot.stop();model.advance(25,{...c,active:false,allow:false});assert.equal(model.snapshot.cat?.ride,undefined);assert.equal(awards.length,0);
});
test('no passenger offers in the final twenty seconds, and an interrupted saved ride cannot restart',()=>{
 const c=context();c.robot.advance(0);c.robot.start('driver');for(let t=25;t<=41000;t+=25){c.robot.presence('driver',true);c.robot.advance(t);}const cat=catAt();cat.decisionAt=0;const model=new FelineCoordinator(savedCat(cat),undefined,foundingEstate,undefined,undefined,()=>0);model.advance(25,c);assert.equal(model.snapshot.cat?.offer,undefined);const saved=savedCat(cat);saved.cat!.ride={drive:1,destination:point(2,1)};saved.cat!.mode='ride';const recovered=new FelineCoordinator(saved);assert.equal(recovered.snapshot.cat?.ride,undefined);
});

test('zero presentation budget freezes tablet movement and production time',()=>{
 const clock=new TabletMessTravel(new FelineFloor(),[point(-1,1.4),point(1,1.4)],1000,1000);clock.advance(100,1);const before={elapsed:clock.elapsed,position:{...clock.position}};clock.advance(500,0);assert.deepEqual({elapsed:clock.elapsed,position:clock.position},before);
});
test('a real passenger drive reaches its sunny destination and awards exactly once',()=>{
 const c=context(),awards:unknown[][]=[],cat=catAt();cat.decisionAt=0;const model=new FelineCoordinator(savedCat(cat),undefined,foundingEstate,undefined,(...a)=>awards.push(a),()=>0);c.robot.advance(0);c.robot.start('driver');model.advance(25,c);tick(model,c,1000);const ride=model.snapshot.cat?.ride;assert(ride);
 const path=model.floor.path(c.robot.snapshot.pose,ride.destination);let waypoint=0;
 for(let now=25;now<30000&&model.snapshot.cat?.ride;now+=25){const pose=c.robot.snapshot.pose;while(waypoint<path.length-1&&Math.hypot(path[waypoint].x-pose.x,path[waypoint].z-pose.z)<.17)waypoint++;const p=path[waypoint],angle=Math.atan2(p.x-pose.x,p.z-pose.z),delta=Math.atan2(Math.sin(angle-pose.yaw),Math.cos(angle-pose.yaw));c.robot.steer('driver',1,Math.abs(delta)<.35?1:0,Math.max(-1,Math.min(1,delta*3)),true);c.robot.advance(now);model.advance(25,c);}
 assert.equal(model.snapshot.cat?.delivered,true);assert.equal(awards.filter(a=>a[0]==='chauffeur').length,1);assert(c.robot.snapshot.drive);tick(model,c,5000);assert.equal(awards.filter(a=>a[0]==='chauffeur').length,1);
});
