import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FelineFloor,type FelineMess,type MessKind} from '../web/office-feline-floor.ts';
import {FelineCoordinator,felinePolicy,type FelineContext,type OfficeCat} from '../web/office-feline-model.ts';
import {CustodialCoordinator,floorClear,floorRoom} from '../web/office-custodial-model.ts';
import {PuttingCoordinator} from '../web/office-putting-model.ts';
import {addresses,foundingEstate,estate,nextEstate} from '../web/office-layout.ts';
import {messHallways,messWorld,isHallway,type MessPlace} from '../web/office-mess-address.ts';
import {messAppearance,messShape} from '../web/office-mess-appearance.ts';
import {hairballShape,sampleHairFiber} from '../web/office-hairball.ts';

const context=():FelineContext=>({active:true,allow:true,unlocked:true,robot:new CustodialCoordinator(undefined,true),putting:new PuttingCoordinator()});
function producer(kind:MessKind,place:MessPlace='reception',random=()=>.5){const p=addresses(foundingEstate).local('reception',{x:0,y:0,z:1.4}),cat:OfficeCat={...p,yaw:0,visit:1,elapsed:1000,duration:90000,mode:'walk',modeMs:0,path:[],mess:kind,messRoom:place,messDone:false,messAt:0,meowAt:90000,decisionAt:90000,delivered:false,boardingOffered:true};return new FelineCoordinator({...new FelineCoordinator().saved(),serial:1,cat},undefined,foundingEstate,undefined,undefined,random);}
for(const kind of ['hairball','defecation'] as const)for(const place of ['reception','hallway-0'] as const)test(`${kind} uses the correct end of the cat in ${place}`,()=>{
 const model=producer(kind,place),c=context();for(let t=0;t<60000&&model.snapshot.cat?.mode!=='mess';t+=25)model.advance(25,c);const cat=model.snapshot.cat!;assert.equal(cat.mode,'mess');assert(cat.deposit);const delta={x:cat.deposit.world.x-cat.x,z:cat.deposit.world.z-cat.z},forward=delta.x*Math.sin(cat.yaw)+delta.z*Math.cos(cat.yaw);assert(kind==='hairball'?forward>.4:forward<-.4);
 for(let i=0;i<80;i++)model.advance(25,c);assert.equal(model.floor.size,1);const record=model.floor.all()[0],world=model.floor.get(record.id)!.world;assert.equal(record.room,place);assert.equal(record.kind,kind);assert(Math.hypot(world.x-cat.deposit.world.x,world.z-cat.deposit.world.z)<1e-6);assert(model.floor.clear(model.snapshot.cat!));
});
test('hallway selection is one-in-five conditional on producing a mess, without changing mess or kind probabilities',()=>{
 assert.equal(felinePolicy.messChance,.6);assert.equal(felinePolicy.defecationChance,.66);assert.equal(felinePolicy.hallwayChance,.2);
 for(const draw of [.1999,.2]){const model=producer('hairball'),saved=model.saved();saved.cat!.messRoom=undefined;const sequence=[.5,draw,.05,.5],restored=new FelineCoordinator(saved,undefined,foundingEstate,undefined,undefined,()=>sequence.shift()??.5);restored.advance(25,context());assert.equal(isHallway(restored.snapshot.cat?.messRoom),draw<.2);}
});
test('hallway sites are clear, centered, non-overlapping and accessible to the cat and Roomba',()=>{
 for(const layout of [foundingEstate,nextEstate(foundingEstate)]){const floor=new FelineFloor(undefined,layout);for(const hall of messHallways(layout)){let made=0;for(let i=0;i<30;i++){const site=floor.depositSite(hall.id,.5);if(!site)break;assert.equal(site.x,0);assert.equal(floorRoom(site.world,layout),undefined);assert(floorClear(site.world,.28,layout));assert(floor.add({id:floor.size+1,visit:1,kind:'defecation',room:site.room,x:site.x,z:site.z}));made++;}assert(made>=8);assert(made<25);}
  const records=floor.all();for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length;j++){const a=floor.get(records[i].id)!.world,b=floor.get(records[j].id)!.world;assert(Math.hypot(a.x-b.x,a.z-b.z)>.34);}
 }
});
test('hallway clusters move intact to different halls through repeated reorganizations and reloads',()=>{
 for(const seed of ['00000000000000000000000000000000','123456789abcdef0123456789abcdef0']){let layout=estate(seed,0);const records:FelineMess[]=messHallways(layout).flatMap((h,i)=>[-.64,0,.64].map((z,j)=>({id:i*3+j+1,visit:1,kind:j===1?'hairball':'defecation',room:h.id,x:0,z}))),original=JSON.stringify(records);let floor=new FelineFloor(records,layout);
  for(let edition=1;edition<=6;edition++){const before=new Map([...floor.worldValues()].map(m=>[m.id,m.world]));layout=nextEstate(layout);floor.environment(layout);assert.equal(JSON.stringify(floor.all()),original);for(const m of floor.worldValues()){assert(floorClear(m.world,.28,layout));assert.equal(floorRoom(m.world,layout),undefined);assert(Math.hypot(m.world.x-before.get(m.id)!.x,m.world.z-before.get(m.id)!.z)>1);}
   for(let i=0;i<10;i++){const a=floor.get(i*3+1)!.world,b=floor.get(i*3+3)!.world;assert(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-1.28)<1e-8);}floor=new FelineFloor(JSON.parse(JSON.stringify(floor.all())),layout);assert.equal(floor.size,30);
  }
 }
});
test('old room piles retain their exact local records and unknown hallway addresses are rejected',()=>{
 const original:FelineMess={id:1,visit:1,kind:'hairball',room:'reception',x:.2,z:1.1},floor=new FelineFloor([original,{...original,id:2,room:'hallway-99'},{...original,id:3,room:'hallway-1',x:1}]);assert.deepEqual(floor.all(),[original]);floor.environment(nextEstate(foundingEstate));assert.deepEqual(floor.all(),[original]);const expected=addresses(nextEstate(foundingEstate)).local('reception',{...original,y:0});assert.deepEqual(floor.get(1)!.world,{x:expected.x,z:expected.z});
});
test('a hallway mess remains a cleanup target and is removed and scored exactly once by the intake',()=>{
 const mess:FelineMess={id:1,visit:1,kind:'hairball',room:'hallway-0',x:0,z:0},p=messWorld(mess,foundingEstate),robot=new CustodialCoordinator({version:1,unlocked:true,cooldownMs:0,serial:0,pose:{x:p.x,z:p.z-.55,yaw:0}},true),awards:string[]=[],model=new FelineCoordinator({...new FelineCoordinator().saved(),enabled:false},[mess],foundingEstate,undefined,kind=>awards.push(kind)),c={...context(),robot,run:'live'};robot.advance(0);assert(robot.start('driver','live'));model.advance(0,c);
 for(let t=25;t<=600;t+=25){robot.steer('driver',1,1,0,true);robot.advance(t);model.advance(25,c);}assert.equal(model.floor.size,0);assert.deepEqual(awards,['cleanup']);assert.equal(new FelineFloor(model.floor.all()).size,0);
});
test('mess appearance is deterministic, varied and independent of location or visit',()=>{
 for(const kind of ['defecation','hairball','vomit'] as const){const looks=Array.from({length:200},(_,i)=>messAppearance({id:i+1,kind})),size=kind==='hairball'?.55:1;assert.equal(new Set(looks.map(l=>l.variant)).size,3);assert(new Set(looks.map(l=>l.rotation)).size>100);assert(new Set(looks.map(l=>l.scale)).size>=12);for(let i=0;i<looks.length;i++){assert.deepEqual(looks[i],messAppearance({id:i+1,kind}));assert(looks[i].scale>=.85*size&&looks[i].scale<=size);}}
});
test('all nine basic shapes differ, fit the collision footprint, and distinguish coils, fibers and puddles',()=>{
 const distinct=new Set<string>();for(const kind of ['defecation','hairball','vomit'] as const)for(let variant=0;variant<3;variant++){const shape=messShape(kind,variant);distinct.add(JSON.stringify(shape));for(const l of shape.lobes)assert(Math.hypot(l.x,l.z)+Math.max(l.width,l.depth)/2<=.16);assert.equal(shape.fibers.length>0,kind==='hairball');const height=Math.max(...shape.lobes.map(l=>l.y+l.height/2));if(kind==='vomit'){assert.equal(shape.lobes.length,0);assert.equal(shape.outline?.length,28);assert(shape.outline.every(p=>Math.hypot(p.x,p.z)<=.16));}if(kind==='defecation')assert(height>.14);}
 assert.equal(distinct.size,9);
});
test('hairballs have round clumps and dense, fine, smoothly joined hairs inside the cleanup footprint',()=>{
 for(let variant=0;variant<3;variant++){
  const shape=hairballShape(variant),core=shape.lobes[0],dimensions=[core.width,core.height,core.depth];assert(Math.max(...dimensions)/Math.min(...dimensions)<1.3);
  assert(shape.fibers.length>=100);assert(shape.fibers.some(f=>f.dark)&&shape.fibers.some(f=>!f.dark));assert.deepEqual(shape,hairballShape(variant));
  for(const fiber of shape.fibers){
   assert(fiber.radius>0&&fiber.radius<.001);const path=sampleHairFiber(fiber);assert(path.length>=20);
   for(const p of path){assert(Object.values(p).every(Number.isFinite));assert(Math.hypot(p.x,p.z)+fiber.radius<.16);assert(p.y>=.065&&p.y<.28);}
   for(let i=1;i<fiber.curves.length;i++){
    const a=fiber.curves[i-1],b=fiber.curves[i];assert.deepEqual(a.end,b.start);
    for(const axis of ['x','y','z'] as const)assert(Math.abs((a.end[axis]-a.second[axis])-(b.first[axis]-b.start[axis]))<1e-12,'Spline tangents must join without a corner');
   }
  }
 }
});
