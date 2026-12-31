import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FelineCoordinator,type FelineContext,type OfficeCat} from '../web/office-feline-model.ts';
import {officeEntrances} from '../web/office-entrances.ts';
import {addresses,foundingEstate,nextEstate,type EstateLayout} from '../web/office-layout.ts';
import {CustodialCoordinator,floorClear} from '../web/office-custodial-model.ts';
import {PuttingCoordinator} from '../web/office-putting-model.ts';
const context=():FelineContext=>({active:true,allow:true,unlocked:true,robot:new CustodialCoordinator(undefined,true),putting:new PuttingCoordinator()});
const distance=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
function expired(layout=foundingEstate):OfficeCat {const p=addresses(layout).local('reception',{x:0,y:0,z:1.4});return {...p,yaw:0,visit:1,elapsed:90000,duration:90000,mode:'walk',modeMs:0,path:[],messDone:true,messAt:90000,meowAt:90000,decisionAt:90000,delivered:false,boardingOffered:true};}
const saved=(cat:OfficeCat)=>({...new FelineCoordinator().saved(),serial:1,cat});
function walkOut(model:FelineCoordinator,c:FelineContext,layout:EstateLayout){
 let previous=model.snapshot.cat!,last=previous,gate=officeEntrances(layout).find(g=>g.id===previous.passage!.entrance)!;
 for(let time=0;time<90000&&model.snapshot.cat;time+=100){model.advance(100,c);const next=model.snapshot.cat;if(next){assert(distance(previous,next)<=.24001,'No teleporting during departure');assert(model.floor.clear(previous,next),'No walking through mess');gate=officeEntrances(layout).find(g=>g.id===next.passage!.entrance)!;last=next;previous=next;}}
 assert.equal(model.snapshot.cat,undefined,'Departure must reach an exterior exit');assert(distance(last,gate.outside)<.25,'Only disappear beyond the exterior threshold');assert(model.snapshot.nextVisitMs>=180000&&model.snapshot.nextVisitMs<=300000);
}
for(const layout of [foundingEstate,nextEstate(foundingEstate)]){
 test(`exterior entrances connect clear corridor edges in estate ${layout.edition}`,()=>{
  const model=new FelineCoordinator(undefined,undefined,layout),p=expired(layout);for(const gate of officeEntrances(layout)){assert(floorClear(gate.inside,.18,layout));assert(!floorClear(gate.outside,.18,layout));assert(model.floor.path(p,gate.inside,.18).length);}
 });
 for(const [i,name]of ['west','east','north','south'].entries())test(`estate ${layout.edition}: expiry chooses ${name} and walks all the way outside`,()=>{
  const model=new FelineCoordinator(saved(expired(layout)),undefined,layout,undefined,undefined,()=>i/4+.05),c=context();model.advance(25,c);assert.equal(model.snapshot.cat?.passage?.entrance,name);assert.equal(model.snapshot.cat?.mode,'leave');walkOut(model,c,layout);
 });
}
test('arrival starts outside, crosses an entrance at walking speed, and survives saving mid-entry',()=>{
 const initial={...new FelineCoordinator().saved(),nextVisitMs:0},c=context();let model=new FelineCoordinator(initial,undefined,foundingEstate,undefined,undefined,()=>.8);model.advance(25,c);
 const cat=model.snapshot.cat!,gate=officeEntrances(foundingEstate).find(g=>g.id===cat.passage!.entrance)!;assert.deepEqual({x:cat.x,z:cat.z},gate.outside);assert.equal(cat.mode,'enter');model.advance(100,c);const before=model.snapshot.cat!;assert(distance(before,cat)>.1);assert(distance(before,cat)<.12);
 model=new FelineCoordinator(model.saved(),model.floor.all());assert.equal(model.snapshot.cat?.mode,'enter');assert.deepEqual(model.snapshot.cat?.passage,{...before.passage,urgent:false});
 for(let i=0;i<12&&model.snapshot.cat?.passage;i++)model.advance(100,c);assert.equal(model.snapshot.cat?.passage,undefined);assert(distance(model.snapshot.cat!,gate.inside)<.001);
});
test('departure survives pause and reload without a renewed visit',()=>{
 const cat=expired(),c=context(),model=new FelineCoordinator(saved(cat));model.advance(25,c);const before=model.snapshot;model.advance(250,{...c,allow:false});model.advance(250,{...c,active:false});assert.deepEqual(model.snapshot,before);
 const restored=new FelineCoordinator(model.saved(),model.floor.all());assert.equal(restored.snapshot.cat?.elapsed,90000);assert.equal(restored.snapshot.cat?.mode,'leave');assert.deepEqual(restored.snapshot.cat?.passage,before.cat?.passage);walkOut(restored,c,foundingEstate);
});
test('expiry dismounts an actual passenger and releases an actual claimed pest without rewards',()=>{
 for(const kind of ['ride','claim'] as const){const c=context();c.robot.advance(0);c.robot.start('driver');if(kind==='claim')for(let t=25;t<=3000;t+=25){c.robot.presence('driver',true);c.robot.advance(t);}const drive=c.robot.snapshot.drive!,target=kind==='ride'?drive.pose:drive.pests[0];assert(target);const cat={...expired(),x:target.x+.1,z:target.z,elapsed:0,duration:2000,decisionAt:0,boardingOffered:false},awards:string[]=[];
  const model=new FelineCoordinator(saved(cat),undefined,foundingEstate,undefined,kind=>awards.push(kind),()=>kind==='ride'?0:.5);for(let i=0;i<45;i++)model.advance(25,c);assert(model.snapshot.cat?.[kind]);for(let i=0;i<40;i++)model.advance(25,c);assert.equal(model.snapshot.cat?.[kind],undefined);assert.equal(model.snapshot.cat?.mode,'leave');assert.equal(awards.length,0);if(kind==='claim'){assert.equal(c.robot.snapshot.drive!.pests[0].state,'escaped');assert.equal(c.robot.snapshot.drive!.captures,0);}
 }
});
test('a trapped cat stays visible and waits for cleanup rather than disappearing on a timer',()=>{
 const cat=expired(),p=addresses(foundingEstate).placement('reception'),messes=Array.from({length:8},(_,i)=>({id:i+1,visit:1,room:'reception',kind:'hairball',x:cat.x-p.position.x+Math.sin(i*Math.PI/4)*.48,z:cat.z-p.position.z+Math.cos(i*Math.PI/4)*.48}));
 const c=context(),model=new FelineCoordinator(saved(cat),messes);model.advance(25,c);assert.equal(model.snapshot.cat?.mode,'leave');assert.equal(model.snapshot.cat?.path.length,0);const point={x:cat.x,z:cat.z},gate=model.snapshot.cat!.passage!.entrance;
 for(let i=0;i<100;i++)model.advance(250,c);assert.deepEqual({x:model.snapshot.cat!.x,z:model.snapshot.cat!.z},point);assert.equal(model.snapshot.cat?.passage?.entrance,gate);
 for(const m of model.floor.all())model.floor.remove(m.id);model.advance(25,c);assert(model.snapshot.cat!.path.length);walkOut(model,c,foundingEstate);
});
test('disabling visits sends the existing cat outside and prevents new arrivals',()=>{
 const cat={...expired(),elapsed:1000},c=context(),model=new FelineCoordinator(saved(cat));model.configure(false,c.robot);assert.equal(model.snapshot.cat?.mode,'leave');walkOut(model,c,foundingEstate);for(let i=0;i<1300;i++)model.advance(250,c);assert.equal(model.snapshot.cat,undefined);assert.equal(model.snapshot.serial,1);
});
test('sprayed cats leave quickly through an exit instead of vanishing after 1.5 seconds',()=>{
 const c=context();c.putting.command({method:'start'},'golfer');const r=c.putting.snapshot.round!,cat={...expired(),x:r.ball.x+.4,z:r.ball.z,elapsed:6000},model=new FelineCoordinator(saved(cat));model.advance(25,c);assert(model.spray(r.id,'golfer',c.putting));for(let i=0;i<16;i++)assert.deepEqual(model.advance(100,c),[],'Sprayed cats must not knock the protected golf ball during departure');assert.equal(model.snapshot.cat?.mode,'flee');assert.equal(model.snapshot.cat?.passage?.kind,'exit');walkOut(model,c,foundingEstate);
});
test('reorganization carries an in-progress threshold crossing to the corresponding exterior entrance',()=>{
 for(const kind of ['enter','exit'] as const){const old=officeEntrances(foundingEstate)[1],cat={...expired(),...(kind==='enter'?old.outside:old.inside),mode:kind==='enter'?'enter' as const:'leave' as const,elapsed:kind==='enter'?0:90000,passage:{kind,entrance:old.id,crossing:true}},model=new FelineCoordinator(saved(cat)),c=context(),layout=nextEstate(foundingEstate),gate=officeEntrances(layout)[1];model.environment(layout);assert(distance(model.snapshot.cat!,kind==='enter'?gate.outside:gate.inside)<.001);for(let i=0;i<11;i++)model.advance(100,c);if(kind==='exit')assert.equal(model.snapshot.cat,undefined);else {assert.equal(model.snapshot.cat?.passage,undefined);assert(floorClear(model.snapshot.cat!,.18,layout));}}
});
