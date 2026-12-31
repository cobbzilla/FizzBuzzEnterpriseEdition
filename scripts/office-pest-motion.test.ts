import test from 'node:test';
import assert from 'node:assert/strict';
import {pestAnatomy,pestBehavior,legPhase} from '../web/office-pest-anatomy.ts';
import {PestPresentation,PlantedFoot} from '../web/office-pest-motion.ts';
import {pestCatalog,type CustodialPest,CustodialCoordinator} from '../web/office-custodial-model.ts';
test('twelve reference anatomies retain stable species identities and correct limb inventories',()=>{
 assert.equal(Object.keys(pestAnatomy).length,12);for(const p of pestCatalog){assert.equal(pestAnatomy[p.id].legs,p.legs);assert(pestAnatomy[p.id].reference.includes(' · '));}
 assert.equal(pestAnatomy['house-centipede'].legs,30);assert.equal(pestAnatomy.woodlouse.legs,14);assert.equal(pestAnatomy['house-spider'].antennae,0);assert.equal(pestAnatomy['house-spider'].eyes,8);
});
test('stance feet stay planted while the animal advances and rotates',()=>{
 const foot=new PlantedFoot(),scale=.1,neutral={x:1,y:0,z:0};const a=foot.sample({x:0,z:0,yaw:0},neutral,scale,.1,0,.2,3);
 const pose={x:.01,z:.01,yaw:.1},b=foot.sample(pose,neutral,scale,.2,30,.2,3);assert(Math.abs(pose.x+(b.x*Math.cos(pose.yaw)+b.z*Math.sin(pose.yaw))*scale-a.x*scale)<1e-9);assert(Math.abs(pose.z+(-b.x*Math.sin(pose.yaw)+b.z*Math.cos(pose.yaw))*scale-a.z*scale)<1e-9);assert.equal(b.y,0);
 const swing=foot.sample(pose,neutral,scale,.8,60,.2,3);assert(swing.y>0);const planted=foot.sample(pose,neutral,scale,.05,100,.2,3);assert.equal(planted.y,0);
});
test('presenters interpolate accepted movement, settle exactly, and freeze with authority time',()=>{
 const p:CustodialPest={id:1,species:'ant',x:0,z:0,yaw:3.1,age:0,state:'chasing',rare:false,hop:0,moving:true,decisionAt:0,pauseUntil:0,escapeAt:0,travel:0},sample=new PestPresentation();sample.sample(p,0);p.z=.1;p.age=50;p.travel=.1;p.yaw=-3.1;sample.sample(p,50);const half=sample.sample(p,75);assert(Math.abs(half.z-.05)<1e-9);assert(Math.abs(half.yaw-Math.PI)<.001);const stopped=sample.sample(p,100);assert.deepEqual(sample.sample(p,10000),stopped);p.state='claimed';assert.equal(sample.sample(p,10001).state,'claimed');
});
test('spiders coordinate four-leg groups, centipede and millipede waves propagate',()=>{
 const phases=Array.from({length:4},(_,i)=>[-1,1].map(side=>legPhase('house-spider',i,side)%1)).flat();assert.equal(phases.filter(p=>p===0).length,4);assert.equal(phases.filter(p=>p===.5).length,4);
 for(const species of ['house-centipede','millipede','woodlouse'] as const)assert(new Set(Array.from({length:7},(_,i)=>legPhase(species,i,-1))).size>4);
});
test('cricket launch, flight and landing are ordered, grounded stages do not bounce',()=>{
 assert.equal(pestBehavior('cricket',90,0).motion,'crouch');assert.equal(pestBehavior('cricket',90,0).hop,0);assert.equal(pestBehavior('cricket',420,0).motion,'airborne');assert.equal(pestBehavior('cricket',420,0).hop,.13);assert.equal(pestBehavior('cricket',700,0).motion,'land');assert.equal(pestBehavior('cricket',700,0).hop,0);assert.equal(pestBehavior('cricket',1000,0).motion,'walk');
});
test('defensive curls require a nearby threat; earwig retreats without reversing its anatomy',()=>{
 assert.equal(pestBehavior('woodlouse',200,0,false).motion,'walk');assert.equal(pestBehavior('woodlouse',200,0,true).motion,'curl');assert.equal(pestBehavior('millipede',200,0,true).speed,0);assert(pestBehavior('earwig',100,0).speed<0);
});
test('simulation pause freezes pest clocks and travel, and preserves catchable spawn limits',()=>{
 const r=new CustodialCoordinator(undefined,true);r.advance(0);r.start('driver');for(let t=25;t<4000;t+=25){r.presence('driver',true);r.advance(t);}const before=r.snapshot.drive!.pests;assert(before.length);r.advance(5000,false);assert.deepEqual(r.snapshot.drive!.pests,before);assert(before.every(p=>Number.isFinite(p.travel||0)));assert(before.length<=3);
});
