import test from 'node:test';
import assert from 'node:assert/strict';
import {CameraFollowModel,cameraSubjects} from '../web/office-camera-follow-model.ts';
import {OfficeCameraOrbit} from '../web/office-camera-controls.ts';

test('subjects stay in a stable order; no stamp thief or other actor enters the list',()=>{
 assert.deepEqual(cameraSubjects({race:3,cat:1,flight:2,session:'office'}),[{kind:'tabulator'},{kind:'cat',instance:'office:1'},{kind:'flight',instance:'office:2'},{kind:'race',instance:'office:3'}]);
 const model=new CameraFollowModel();model.update({heist:1} as {});assert.equal(model.enabled,false);assert.deepEqual(model.options,[{kind:'tabulator'}]);
});
test('a current cat remains selectable while still or paused; incidents do not take selection',()=>{
 const model=new CameraFollowModel();model.update({cat:1});assert(model.choose(model.options[1]));
 for(let i=0;i<100;i++){model.update({cat:1,flight:2,race:3});assert.equal(model.selected.kind,'cat');assert(model.enabled);}
});
test('expired subjects return to the tablet and later instances are not silently followed',()=>{
 for(const kind of ['cat','flight','race'] as const){const model=new CameraFollowModel();model.update({[kind]:1});const old=model.options[1];assert(model.choose(old));model.update({[kind]:2});assert.equal(model.selected.kind,'tabulator');assert.equal(model.choose(old),false);model.update({});assert.equal(model.enabled,false);}
});
test('worker session replacement invalidates a reused subject ID',()=>{
 const model=new CameraFollowModel();model.update({session:'a',cat:1});model.choose(model.options[1]);model.update({session:'b',cat:1});assert.equal(model.selected.kind,'tabulator');
});
test('camera locks preserve a valid selection but do not prolong an expired target',()=>{
 for(const lock of ['roomba','decorating','relocation','unavailable'] as const){const model=new CameraFollowModel();model.update({cat:1});model.choose(model.options[1]);model.update({cat:1},lock);assert.equal(model.enabled,false);assert.equal(model.choose({kind:'tabulator'}),false);assert.equal(model.selected.kind,'cat');model.update({cat:1});assert.equal(model.selected.kind,'cat');model.update({},lock);assert.equal(model.selected.kind,'tabulator');}
});
test('two views choose independently',()=>{const a=new CameraFollowModel(),b=new CameraFollowModel();a.update({cat:1});b.update({cat:1});a.choose(a.options[1]);assert.equal(a.selected.kind,'cat');assert.equal(b.selected.kind,'tabulator');});
test('following holds world angles and keeps independent zoom when returning from the race',()=>{
 const orbit=new OfficeCameraOrbit();orbit.extent(60);orbit.rotate(.4,.2);orbit.zoom(1.5);const tablet=orbit.follow('tabulator');
 for(let i=0;i<1000;i++)assert.deepEqual(orbit.follow('tabulator'),tablet);
 const race=orbit.follow('race',40);assert.equal(race.radius,40);assert.equal(race.alpha,tablet.alpha);assert.equal(race.beta,tablet.beta);orbit.zoom(.8);assert.equal(orbit.follow('race',40).radius,32);assert.deepEqual(orbit.follow('tabulator'),tablet);assert.equal(orbit.follow('race',40).radius,32);
});
