import test from 'node:test';
import assert from 'node:assert/strict';
import {CustodialCoordinator,floorClear,type CustodialDrive,type CustodialPest,pestCatalog} from '../web/office-custodial-model.ts';
import {CustodialGuide} from '../web/office-custodial-guide.ts';
import {foundingEstate,addresses} from '../web/office-layout.ts';
import {EnterpriseScoringService} from '../web/scoring-service.ts';
import {pestBadgeId} from '../web/office-pest-achievements.ts';
const internal=(r:CustodialCoordinator)=>(r as unknown as {drive:CustodialDrive}).drive;
const at=(x:number,z:number)=>addresses(foundingEstate).local('reception',{x,y:0,z});
const pest=(id:number,x:number,z:number):CustodialPest=>({id,species:'ant',...at(x,z),yaw:0,age:0,state:'chasing',rare:false,hop:0,moving:false,decisionAt:Infinity,pauseUntil:Infinity,escapeAt:Infinity});
test('a completed mandate releases an ongoing drive into practice without ending its timer',()=>{
 const r=new CustodialCoordinator(undefined,true);r.start('driver','scored-run');r.practice();assert.equal(r.snapshot.drive?.run,undefined);assert.equal(r.snapshot.drive?.phase,'driving');assert.equal(r.snapshot.drive?.elapsed,0);
});
test('drive budgets span 1–12 and a full floor waits without forcing ordinary pests out',()=>{
 const budgets=new Set<number>();for(let serial=0;serial<80;serial++){const r=new CustodialCoordinator({version:1,serial,unlocked:true,cooldownMs:0});r.advance(0);r.start('driver');budgets.add(r.snapshot.drive!.pestBudget);}assert.deepEqual([...budgets].sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1));
 const r=new CustodialCoordinator(undefined,true);r.advance(0);r.start('driver');const d=internal(r);d.pestBudget=12;
 for(let now=25;now<=15000;now+=25){r.presence('driver',true);r.advance(now);for(const p of d.pests){p.rare=false;p.pauseUntil=Infinity;}assert(d.pests.filter(p=>p.state==='chasing').length<=3);}assert.equal(d.pests.length,3);
 for(let now=15025;now<=25000;now+=25){r.presence('driver',true);r.advance(now);}assert.equal(d.pests.length,3);d.pests[0].state='captured';r.advance(25025);assert.equal(d.pests.length,4);assert.equal(new Set(d.pests.map(p=>p.species)).size,4);
});
test('practice captures grant each persistent species trophy and ten-in-one without points',()=>{
 const storage=new Map<string,string>(),adapter={getItem:(k:string)=>storage.get(k)||null,setItem:(k:string,v:string)=>{storage.set(k,v);}},score=new EnterpriseScoringService(adapter),events:unknown[]=[];score.subscribePoints(p=>events.push(p));
 for(const [i,p]of pestCatalog.entries())score.custodialCapture(1,i+1,p.id,i+1);
 assert.equal(score.snapshot().current,undefined);assert.deepEqual(events,[]);for(const p of pestCatalog)assert(score.snapshot().cabinet[pestBadgeId(p.id)]);assert(score.snapshot().cabinet.pestTen);
 const before=score.snapshot();assert.equal(score.custodialCapture(1,12,'stink-bug',12),false);assert.deepEqual(score.snapshot(),before);const restored=new EnterpriseScoringService(adapter);assert.deepEqual(restored.snapshot().cabinet,before.cabinet);
 const nine=new EnterpriseScoringService();for(let i=1;i<=9;i++)nine.custodialCapture(1,i,'ant',i);assert.equal(nine.snapshot().cabinet.pestTen,undefined);nine.custodialCapture(2,1,'ant',1);assert.equal(nine.snapshot().cabinet.pestTen,undefined);
});
test('guide chooses a reachable nearest pest, retargets on capture, and clears at no targets',()=>{
 const r=new CustodialCoordinator(undefined,true);r.start('driver');const d=internal(r),guide=new CustodialGuide();d.pests=[pest(1,-.8,1.6),pest(2,1.2,1.6)];assert.equal(guide.update(d,foundingEstate,undefined,0)?.id,1);d.pests[0].state='captured';assert.equal(guide.update(d,foundingEstate,undefined,1)?.id,2);d.pests[1].state='escaped';assert.equal(guide.update(d,foundingEstate,undefined,2),undefined);
});
test('guide routes around the desk instead of directing the driver through it',()=>{
 const r=new CustodialCoordinator(undefined,true);r.start('driver');const d=internal(r);d.pests=[pest(1,0,-1.8)];const guide=new CustodialGuide().update(d,foundingEstate,undefined,0);assert(guide);assert(guide.distance>Math.hypot(d.pose.x-guide.target.x,d.pose.z-guide.target.z));assert(floorClear(guide.waypoint,.28,foundingEstate));
 for(let i=0;i<=20;i++)assert(floorClear({x:d.pose.x+(guide.waypoint.x-d.pose.x)*i/20,z:d.pose.z+(guide.waypoint.z-d.pose.z)*i/20},.28,foundingEstate));
});
