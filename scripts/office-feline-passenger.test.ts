import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FelineCoordinator,type OfficeCat,type FelineContext} from '../web/office-feline-model.ts';
import {CustodialCoordinator,type CustodialDrive} from '../web/office-custodial-model.ts';
import {PuttingCoordinator} from '../web/office-putting-model.ts';
import {foundingEstate,nextEstate} from '../web/office-layout.ts';

function passenger(aboard=true){
 const awards:unknown[][]=[],captures:unknown[][]=[],robot=new CustodialCoordinator(undefined,true,foundingEstate,undefined,(...args)=>captures.push(args));
 robot.advance(0);assert(robot.start('driver','run'));
 const cat:OfficeCat={...robot.snapshot.pose,visit:1,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[],messDone:true,messAt:90000,meowAt:30000,decisionAt:0,delivered:false,boardingOffered:!aboard};
 const feline=new FelineCoordinator({...new FelineCoordinator().saved(),cat,serial:1},undefined,foundingEstate,undefined,(...args)=>awards.push(args),()=>0);feline.bindCustodial(robot);
 const context:FelineContext={active:true,allow:true,unlocked:true,run:'run',robot,putting:new PuttingCoordinator()};
 for(let t=0;t<1050;t+=25)feline.advance(25,context);
 assert.equal(!!feline.snapshot.cat?.ride,aboard);
 const drive=Reflect.get(robot,'drive') as CustodialDrive;drive.nextSpawn=90000;
 const seed=(count=1)=>{drive.pestBudget=count;drive.pests=Array.from({length:count},(_,i)=>({id:i+1,species:'ant',x:drive.pose.x+(i-(count-1)/2)*.06,z:drive.pose.z+.72,yaw:0,age:1000,state:'chasing',rare:false,hop:0,moving:false,decisionAt:90000,pauseUntil:90000,escapeAt:90000}));};
 let now=0;const tick=(ms:number,allow=true)=>{for(let t=0;t<ms;t+=25){now+=25;robot.presence('driver',true);robot.steer('driver',drive.id,1,0,true);robot.advance(now,allow);feline.advance(25,{...context,allow});}};
 return {robot,feline,context,drive,captures,awards,seed,tick};
}
test('a passenger steals an actual intake sweep before points, capture counts or species trophies',()=>{
 for(const aboard of [false,true]){const f=passenger(aboard);f.seed();f.tick(175);const p=f.robot.snapshot.drive!.pests[0];assert.equal(p.state,aboard?'claimed':'captured');assert.equal(f.robot.snapshot.drive!.captures,aboard?0:1);assert.equal(f.captures.length,aboard?0:1);if(aboard){assert(f.feline.snapshot.cat?.ride?.grab);f.robot.hardStop();for(let i=0;i<40;i++)f.feline.advance(25,f.context);assert.equal(f.robot.snapshot.drive!.pests[0].state,'eaten');assert.equal(f.robot.snapshot.drive!.points,0);assert.equal(f.awards.length,0);assert.equal(f.feline.snapshot.events.filter(e=>e.sound==='pest-eat').length,1);}}
});
test('simultaneous passenger claims stay exclusive and free their slots without extending the pest budget',()=>{
 const f=passenger();f.seed(3);f.tick(175);assert(f.drive.pests.every(p=>p.state==='claimed'));assert.equal(f.drive.captures,0);assert.equal(f.captures.length,0);assert.equal(f.drive.pestBudget,3);for(const p of f.drive.pests)assert.equal(f.robot.claimPest(f.drive.id,p.id),false);
 for(let i=0;i<40;i++)f.feline.advance(25,f.context);assert(f.drive.pests.every(p=>p.state==='eaten'));assert.equal(f.feline.snapshot.cat?.ride?.grab,undefined);
});
test('passenger meows recur every four to seven active seconds, vary, and stop during pause',()=>{
 const f=passenger();for(let i=0;i<800;i++)f.feline.advance(25,f.context);const sounds=f.feline.snapshot.events.filter(e=>e.sound==='gentle');assert(sounds.length>=5);for(let i=1;i<sounds.length;i++)assert.notEqual(sounds[i].variant,sounds[i-1].variant);const frozen=f.feline.snapshot;for(let i=0;i<400;i++)f.feline.advance(25,{...f.context,allow:false});assert.deepEqual(f.feline.snapshot,frozen);
});
test('a paused paw swipe neither consumes the claimed pest nor awards a capture',()=>{
 const f=passenger();f.seed();f.tick(175);const before=f.feline.snapshot.cat!.ride!.grab;f.tick(1000,false);assert.deepEqual(f.feline.snapshot.cat!.ride!.grab,before);assert.equal(f.drive.pests[0].state,'claimed');assert.equal(f.captures.length,0);
});
for(const ending of ['disabled','relocation','drive-end'] as const)test(`passenger claims cannot linger after ${ending}`,()=>{
 const f=passenger();f.seed();f.tick(175);assert.equal(f.drive.pests[0].state,'claimed');
 if(ending==='disabled')f.feline.configure(false,f.robot);else if(ending==='relocation')f.feline.environment(nextEstate(foundingEstate));else{f.robot.stop();f.feline.advance(0,{...f.context,active:false,allow:false});}
 assert.equal(f.feline.snapshot.cat?.ride,undefined);assert.equal(f.captures.length,0);if(f.robot.snapshot.drive)assert(f.robot.snapshot.drive.pests.every(p=>p.state!=='claimed'));
});
