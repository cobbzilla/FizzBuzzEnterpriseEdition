import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CustodialCoordinator,custodialPolicy,floorClear,pestCatalog,sweptDistance,type CustodialDrive} from '../web/office-custodial-model.ts';
import {addresses,foundingEstate,nextEstate} from '../web/office-layout.ts';
import {originalDesign} from '../web/office-design-model.ts';
import {earnedCustodialUnlock,bindCustodialRewards} from '../web/office-custodial-rewards.ts';
import {EnterpriseScoringService} from '../web/scoring-service.ts';
import {HeistCoordinator,planHeist} from '../web/office-heist-model.ts';
import {FlightCoordinator} from '../web/office-flight-model.ts';
import {OfficeIncidentCoordinator} from '../web/office-incident-model.ts';
const fixture=(unlocked=true)=>{
 const awards:unknown[][]=[],robot=new CustodialCoordinator(undefined,unlocked,foundingEstate,(...args)=>awards.push(args));let now=0;robot.advance(0);
 const tick=(ms:number,focused=true)=>{for(let left=ms;left>0;){const step=Math.min(25,left);left-=step;now+=step;if(focused)robot.presence('driver',true);robot.advance(now);}};
 const start=()=>robot.start('driver','run'),end=()=>{robot.end('driver',robot.snapshot.drive!.id);};
 return {robot,tick,start,end,awards};
};
test('Roomba requires an earned unlock and explicit activation',()=>{
 const f=fixture(false);assert.equal(f.start(),false);f.robot.incidentStarted('flight',1);f.robot.incidentFinished('flight',1,true);assert.equal(f.robot.snapshot.unlocked,false);
 f.robot.incidentStarted('heist',1);f.robot.incidentFinished('heist',1,false);assert.equal(f.start(),false);
 f.robot.incidentStarted('heist',2);f.robot.incidentFinished('heist',2,true);assert.equal(f.robot.snapshot.unlocked,true);assert.equal(f.robot.snapshot.drive,undefined);f.tick(60000);assert.equal(f.start(),true);
 assert.equal(f.robot.start('other'),false);
});
test('normal cooldown lasts exactly twenty seconds after parking',()=>{
 const f=fixture();f.start();f.end();assert.equal(f.robot.snapshot.cooldownMs,20000);f.tick(19999);assert.equal(f.start(),false);f.tick(1);assert.equal(f.start(),true);
});
for(const incident of ['heist','flight'] as const)for(const wait of [0,90000])test(`${incident}: bank seven seconds, wait ${wait} before activation, cool down seven after driving`,()=>{
 const f=fixture();f.start();f.end();f.tick(13000);f.robot.incidentStarted(incident,1);f.tick(2000);f.robot.incidentFinished(incident,1,true);
 assert.equal(f.robot.snapshot.cooldownMs,0);assert.equal(f.robot.snapshot.bankMs,7000);assert.equal(f.robot.snapshot.drive,undefined);f.tick(wait);assert.equal(f.robot.snapshot.bankMs,7000);
 assert.equal(f.start(),true);assert.equal(f.robot.snapshot.drive!.nextCooldownMs,7000);f.end();assert.equal(f.robot.snapshot.cooldownMs,7000);f.tick(6999);assert.equal(f.start(),false);f.tick(1);assert.equal(f.start(),true);f.end();assert.equal(f.robot.snapshot.cooldownMs,20000);
});
test('bank survives natural expiry during the incident and cannot be overwritten while ready',()=>{
 const f=fixture();f.start();f.end();f.tick(13000);f.robot.incidentStarted('flight',1);f.tick(10000);f.robot.incidentFinished('flight',1,true);assert.equal(f.robot.snapshot.bankMs,7000);
 f.robot.incidentStarted('heist',1);f.robot.incidentFinished('heist',1,true);assert.equal(f.robot.snapshot.bankMs,7000);f.start();f.end();assert.equal(f.robot.snapshot.cooldownMs,7000);
 f.robot.incidentFinished('flight',1,true);assert.equal(f.robot.snapshot.cooldownMs,7000);
});
test('failure neither resets nor shortens cooldown; stale incident cannot bank into a newer drive',()=>{
 const f=fixture();f.start();f.end();f.tick(1000);f.robot.incidentStarted('heist',1);f.tick(1000);f.robot.incidentFinished('heist',1,false);assert.equal(f.robot.snapshot.cooldownMs,18000);
 f.robot.incidentStarted('flight',1);f.tick(18000);f.start();f.robot.incidentFinished('flight',1,true);assert.equal(f.robot.snapshot.drive!.nextCooldownMs,20000);assert.equal(f.robot.snapshot.bankMs,undefined);
});
test('banked shortened cooldown can itself bank a smaller remainder',()=>{
 const f=fixture();f.start();f.end();f.tick(13000);f.robot.incidentStarted('flight',1);f.robot.incidentFinished('flight',1,true);f.start();f.end();f.tick(4000);f.robot.incidentStarted('heist',1);f.robot.incidentFinished('heist',1,true);f.start();f.end();assert.equal(f.robot.snapshot.cooldownMs,3000);
});
test('saved ready reward does not launch or lose its bank on restoration',()=>{
 const f=fixture();f.start();f.end();f.tick(13000);f.robot.incidentStarted('heist',1);f.robot.incidentFinished('heist',1,true);
 const restored=new CustodialCoordinator(f.robot.saved());assert.equal(restored.snapshot.unlocked,true);assert.equal(restored.snapshot.bankMs,7000);assert.equal(restored.snapshot.drive,undefined);
 restored.start('new');assert.equal(restored.snapshot.drive!.nextCooldownMs,7000);const afterCrash=new CustodialCoordinator(restored.saved());assert.equal(afterCrash.snapshot.drive,undefined);assert.equal(afterCrash.snapshot.cooldownMs,7000);
});
test('steering lease, owner identity, cutoff and cleanup are independent of rendering',()=>{
 const f=fixture();f.start();const id=f.robot.snapshot.drive!.id,start=f.robot.snapshot.pose;
 assert.equal(f.robot.steer('other',id,1,0,true),false);assert.equal(f.robot.steer('driver',id,NaN,0,true),false);
 f.robot.steer('driver',id,1,0,true);f.tick(200);assert.notDeepEqual(f.robot.snapshot.pose,start);f.tick(1000);const stopped=f.robot.snapshot.pose;f.tick(1000);assert.deepEqual(f.robot.snapshot.pose,stopped);
 f.tick(60000-2200-2);assert.equal(f.robot.snapshot.drive!.phase,'driving');assert.equal(f.robot.steer('driver',id,0,1,true),true);const yaw=f.robot.snapshot.pose.yaw;f.tick(1);assert.notEqual(f.robot.snapshot.pose.yaw,yaw);f.tick(1);assert.equal(f.robot.snapshot.drive,undefined);assert.equal(f.robot.snapshot.cooldownMs,20000);
});
test('an idle present driver still receives pests; a disconnected driver ends safely',()=>{
 const f=fixture();f.start();f.tick(20000);assert(f.robot.snapshot.drive!.pests.length>=1);assert(f.robot.snapshot.drive!.pests.filter(p=>p.state==='chasing').length<=3);f.tick(10025,false);assert.equal(f.robot.snapshot.drive,undefined);
});
test('explicit pause freezes both drive and cooldown without replaying held movement',()=>{
 const r=new CustodialCoordinator(undefined,true);r.advance(0);r.start('d');r.steer('d',1,1,0,true);r.advance(1000,false);assert.equal(r.snapshot.drive!.elapsed,0);r.advance(2000);assert.equal(r.snapshot.drive!.moving,false);r.stop();const remaining=r.snapshot.cooldownMs;r.advance(20000,false);assert.equal(r.snapshot.cooldownMs,remaining);
});
for(const layout of [foundingEstate,nextEstate(foundingEstate)])test(`ground navigation respects doors, furniture and decorations in estate ${layout.edition}`,()=>{
 const b=addresses(layout),point=(x:number,z:number)=>b.local('reception',{x,y:0,z});
 assert.equal(floorClear(point(0,2.75),.28,layout),true);assert.equal(floorClear(point(1.8,2.75),.28,layout),false);assert.equal(floorClear(point(0,0),.28,layout),true);assert.equal(floorClear(point(.722,.38),.28,layout),false);
 const d=originalDesign();d.reception.items.push({id:1,item:'fern',slot:'plant',x:-1.5,z:1,rotation:0});assert.equal(floorClear(point(-1.5,1),.28,layout,d),false);assert.equal(floorClear(point(0,1.6),.28,layout,d),true);
});
test('capture sweep sees targets crossed between samples',()=>{assert.equal(sweptDistance({x:.5,z:0},{x:0,z:0},{x:1,z:0}),0);assert.equal(sweptDistance({x:2,z:0},{x:0,z:0},{x:1,z:0}),1);});
test('roster is finite, distinctive and small enough for the intake',()=>{assert.equal(pestCatalog.length,12);assert.equal(new Set(pestCatalog.map(p=>p.id)).size,12);assert.ok(pestCatalog.every(p=>p.size<custodialPolicy.radius&&p.legs>=6));});
test('rehearsal capture never unlocks; authentic capture unlocks before return animation finishes',()=>{
 const gate=new OfficeIncidentCoordinator(),heist=new HeistCoordinator(gate),flight=new FlightCoordinator(gate),robot=new CustodialCoordinator();bindCustodialRewards(robot,heist,flight);
 const cast=[{id:'test',name:'Test',emoji:'🐌',rarity:'Common' as const}];
 heist.start(planHeist('111','33','test',cast,'rehearsal'));heist.recover('biscuit');assert.equal(robot.snapshot.unlocked,false);heist.finish('biscuit');
 heist.start(planHeist('111','66','test',cast));heist.recover('biscuit');assert.equal(robot.snapshot.unlocked,true);
});
test('unlock migration requires a credited player capture',()=>{
 const scoring=new EnterpriseScoringService();assert.equal(earnedCustodialUnlock(scoring.snapshot()),false);const s=scoring.snapshot();s.cabinet.affairs={firstEarned:new Date().toISOString(),tier:'1'};assert.equal(earnedCustodialUnlock(s),true);
});
for(const type of pestCatalog)test(`${type.name}: swept intake captures once, awards its tier and clears it after parking`,()=>{
 const awards:string[]=[],r=new CustodialCoordinator({version:1,unlocked:true,cooldownMs:0,serial:0,pose:{x:0,z:0,yaw:Math.PI/2}},true,foundingEstate,rule=>awards.push(rule));r.advance(0);r.start('driver','run');
 // Arrange one grounded specimen directly ahead to exercise each species'
 // real movement/capture branch, independently of random spawn selection.
 const d=(r as unknown as {drive:CustodialDrive}).drive;
 d.pests.push({id:1,species:type.id,x:.65,z:0,yaw:0,age:type.id==='cricket'?900:0,state:'chasing',rare:false,hop:0,moving:false,decisionAt:Infinity,pauseUntil:Infinity,escapeAt:Infinity});
 for(let now=25;now<=1000;now+=25){r.steer('driver',1,1,0,true);r.advance(now);}
 assert.equal(r.snapshot.drive!.captures,1);assert.equal(awards.filter(rule=>rule==='custodial'+type.tier[0].toUpperCase()+type.tier.slice(1)).length,1);
 r.end('driver',1);r.advance(6000);assert.equal(r.snapshot.drive,undefined);
});
test('many seeded drives produce reachable visible spawns, a varied roster and bounded populations',()=>{
 const roster=new Set<string>();let spawned=0,rare=0;
 for(let serial=0;serial<80;serial++){
  const r=new CustodialCoordinator({version:1,unlocked:true,cooldownMs:0,serial,pose:{x:-5,z:0,yaw:Math.PI/2}},true);r.advance(0);r.start('driver');
  for(let now=25;now<=7000;now+=25){r.steer('driver',serial+1,1,0,true);r.advance(now);const s=r.snapshot;if(s.drive!.pests.length){const p=s.drive!.pests[0];assert(floorClear(p,.16,foundingEstate));assert(Math.hypot(p.x-s.pose.x,p.z-s.pose.z)<2.11);assert(s.drive!.elapsed<45000);roster.add(p.species);spawned++;if(p.rare)rare++;break;}}
 }
 assert(spawned>=70,`${spawned} drives spawned`);assert.equal(roster.size,12);assert(rare>0&&rare<12,`${rare}/${spawned} rare opportunities`);
});
test('relocation preserves a drive and its room-local heading while releasing held input',()=>{
 const f=fixture();f.start();const before=f.robot.snapshot.pose,next=nextEstate(foundingEstate),local=addresses(next).local('reception',{x:0,y:0,z:1.6});f.robot.environment(next,originalDesign(),true);
 const after=f.robot.snapshot;assert.equal(after.drive!.id,1);assert.equal(after.pose.x,local.x);assert.equal(after.pose.z,local.z);assert.equal(after.pose.yaw,before.yaw+addresses(next).placement('reception').yaw);
});
test('auxiliary scoring preserves a simultaneous incident, rejects duplicates and caps combined captures',()=>{
 const s=new EnterpriseScoringService();s.begin('100','factor-resonance-v1');const run=s.runId!;assert(s.startIncident('heist','1','0','Common'));const incident=s.snapshot().current!.incident;
 assert(s.startCustodial(1));assert(s.custodialAward('custodialExpert',1,1,run));assert(!s.custodialAward('custodialExpert',1,1,run));assert(!s.custodialAward('custodialStandard',1,1,run));
 assert(s.custodialAward('custodialStandard',1,2,run));assert(s.custodialAward('custodialAgile',1,3,run));assert(!s.custodialAward('custodialEscape',1,4,run));for(let pest=4;pest<=12;pest++)assert(s.custodialAward('custodialExpert',1,pest,run));assert(!s.custodialAward('custodialExpert',1,13,run));assert(s.custodialAward('custodialEscape',1,1,run));assert(!s.custodialAward('custodialEscape',1,1,run));
 assert.deepEqual(s.snapshot().current!.incident,incident);assert(!s.custodialAward('custodialClean',1,1,'old'));assert(!s.startCustodial(1));
});
test('rare refuge escape is physical, remains uncredited and disappears at the end',()=>{
 const f=fixture();f.start();let refuge:{x:number;z:number}|undefined;
 for(let x=-12;x<-9&&!refuge;x+=.05)for(let z=-4;z<-2;z+=.05)if(floorClear({x,z},.07,foundingEstate)&&!floorClear({x,z},.28,foundingEstate)){refuge={x,z};break;}
 assert(refuge);const d=(f.robot as unknown as {drive:CustodialDrive}).drive;
 d.pests.push({id:1,species:'ant',...refuge,yaw:0,age:10000,state:'chasing',rare:true,hop:0,moving:false,decisionAt:Infinity,pauseUntil:Infinity,escapeAt:7000});
 f.tick(25);assert.equal(f.robot.snapshot.drive!.pests[0].state,'escaped');assert.equal(f.robot.snapshot.drive!.captures,0);assert.equal(f.awards.length,0);f.end();assert.equal(f.robot.snapshot.drive,undefined);
});
