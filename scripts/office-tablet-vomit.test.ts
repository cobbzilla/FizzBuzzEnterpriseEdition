import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tabletVomit,vomitMouth,vomitPoint,vomitShot} from '../web/office-tablet-vomit.ts';
import {FelineCoordinator} from '../web/office-feline-model.ts';
import {addresses,foundingEstate,nextEstate} from '../web/office-layout.ts';
test('every facing aligns the printed front, stream, landing and frontal camera',()=>{
 for(let i=0;i<16;i++){const a=i*Math.PI/8,origin={x:12,z:-7},landing={x:12+Math.sin(a)*.6,z:-7+Math.cos(a)*.6},event=tabletVomit(origin,landing),mouth=vomitMouth(event),front={x:-Math.sin(event.yaw),z:-Math.cos(event.yaw)};
  assert(Math.abs((mouth.x-origin.x)*front.x+(mouth.z-origin.z)*front.z-.055)<1e-9);assert.deepEqual(vomitPoint(event,0),mouth);const end=vomitPoint(event,1);assert(Math.hypot(end.x-landing.x,end.z-landing.z)<1e-9);assert(Math.abs(end.y-.074)<1e-9);
  for(const aspect of [.45,1,2]){const camera=vomitShot(event,aspect);assert(Math.cos(camera.alpha)*front.x+Math.sin(camera.alpha)*front.z>.999999);assert(camera.radius>=3.4);assert.equal(camera.target.y,.68);}
 }
});
test('the authoritative deposit emits toward its actual non-overlapping persistent landing',()=>{
 for(const layout of [foundingEstate,nextEstate(foundingEstate)]){const origin=addresses(layout).local('reception',{x:0,y:0,z:1.4}),model=new FelineCoordinator(undefined,undefined,layout);const event=model.tabletVomit(origin);assert(event);assert.equal(model.floor.size,1);const mess=model.floor.get(model.floor.all()[0].id)!;assert.equal(mess.kind,'vomit');assert.deepEqual(event.landing,mess.world);assert(Math.hypot(origin.x-mess.world.x,origin.z-mess.world.z)>.43);assert.equal(model.snapshot.events.at(-1)?.sound,'hairball');assert.deepEqual(new FelineCoordinator(model.saved(),model.floor.all(),layout).floor.all(),model.floor.all());}
});
