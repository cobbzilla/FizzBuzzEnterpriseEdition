import test from 'node:test';
import assert from 'node:assert/strict';
import {CameraFollowModel,cameraSubjects} from '../web/office-camera-follow-model.ts';
import {OfficeCameraOrbit} from '../web/office-camera-controls.ts';

test('subjects stay in a stable order; no stamp thief or other actor enters the list',()=>{
 assert.deepEqual(cameraSubjects({race:3,cat:1,flight:2,session:'office'}),[{kind:'tabulator'},{kind:'free'},{kind:'cat',instance:'office:1'},{kind:'flight',instance:'office:2'},{kind:'race',instance:'office:3'}]);
 const model=new CameraFollowModel();model.update({heist:1} as {});assert.equal(model.enabled,true);assert.deepEqual(model.options,[{kind:'tabulator'},{kind:'free'}]);
});
for(const kind of ['cat','flight','race'] as const)test(`${kind} arrival automatically follows once, permits manual override, and follows the next instance`,()=>{
 const model=new CameraFollowModel();model.update({});assert.equal(model.update({[kind]:1}),true);assert.deepEqual(model.selected,{kind,instance:'local:1'});
 assert(model.choose({kind:'tabulator'}));for(let i=0;i<100;i++){assert.equal(model.update({[kind]:1}),false);assert.equal(model.selected.kind,'tabulator');}
 const old=model.options[2];assert.equal(model.update({[kind]:2}),true);assert.deepEqual(model.selected,{kind,instance:'local:2'});assert.equal(model.choose(old),false);
 model.update({});assert.equal(model.selected.kind,'tabulator');assert.equal(model.enabled,true);
});
test('a new subject takes over an existing one, but manual choices survive ongoing motion and pause',()=>{
 const model=new CameraFollowModel();model.update({cat:1});model.update({cat:1,flight:2});assert.equal(model.selected.kind,'flight');
 model.choose(model.options[2]);for(let i=0;i<100;i++){model.update({cat:1,flight:2});assert.equal(model.selected.kind,'cat');}
 model.update({cat:1,flight:2,race:3});assert.equal(model.selected.kind,'race');model.update({cat:1,flight:2});assert.equal(model.selected.kind,'tabulator');
 model.update({cat:1,flight:2});assert.equal(model.selected.kind,'tabulator');
});
test('simultaneous arrivals consistently prefer race, then flight, then cat',()=>{
 const model=new CameraFollowModel();model.update({cat:1,flight:2,race:3});assert.equal(model.selected.kind,'race');
 model.update({});model.update({cat:2,flight:3});assert.equal(model.selected.kind,'flight');
});
test('a new worker session follows its subjects and rejects previous-session choices',()=>{
 const model=new CameraFollowModel();model.update({session:'a',cat:1});const old=model.selected;model.update({session:'b',cat:1});assert.deepEqual(model.selected,{kind:'cat',instance:'b:1'});assert.equal(model.choose(old),false);
});
for(const lock of ['roomba','decorating','relocation','unavailable'] as const)test(`${lock} consumes arrivals without a delayed cutaway and still expires departed subjects`,()=>{
 const model=new CameraFollowModel();model.update({cat:1});model.update({cat:1,flight:2},lock);assert.equal(model.enabled,true);assert.equal(model.selected.kind,'cat');
 model.update({cat:1,flight:2});assert.equal(model.selected.kind,'cat');model.update({flight:2},lock);assert.equal(model.selected.kind,'tabulator');
 model.update({flight:2});assert.equal(model.selected.kind,'tabulator');model.update({flight:2,race:3});assert.equal(model.selected.kind,'race');
});
test('golf suppresses automatic changes without disabling explicit camera selection',()=>{
 const model=new CameraFollowModel();model.update({cat:1},undefined,false);assert.equal(model.selected.kind,'tabulator');assert(model.enabled);
 assert(model.choose(model.options[2]));model.update({cat:1,flight:2},undefined,false);assert.equal(model.selected.kind,'cat');
 model.update({cat:1,flight:2});assert.equal(model.selected.kind,'cat');
});
test('two views automatically notice arrivals but choose independently',()=>{
 const a=new CameraFollowModel(),b=new CameraFollowModel();a.update({cat:1});b.update({cat:1});a.choose({kind:'tabulator'});assert.equal(a.selected.kind,'tabulator');assert.equal(b.selected.kind,'cat');
});
test('following holds world angles and keeps independent zoom when returning from the race',()=>{
 const orbit=new OfficeCameraOrbit();orbit.extent(60);orbit.rotate(.4,.2);orbit.zoom(1.5);const tablet=orbit.follow('tabulator');
 for(let i=0;i<1000;i++)assert.deepEqual(orbit.follow('tabulator'),tablet);
 const race=orbit.follow('race',40);assert.equal(race.radius,40);assert.equal(race.alpha,tablet.alpha);assert.equal(race.beta,tablet.beta);orbit.zoom(.8);assert.equal(orbit.follow('race',40).radius,32);assert.deepEqual(orbit.follow('tabulator'),tablet);assert.equal(orbit.follow('race',40).radius,32);
});

test('free viewing persists through arrivals, departures and session replacement until a subject is chosen',()=>{
 const model=new CameraFollowModel();assert(model.choose({kind:'free'}));
 for(const source of [{cat:1},{cat:1,flight:2},{race:3},{},{session:'new',cat:2}]){assert.equal(model.update(source),false);assert.equal(model.selected.kind,'free');}
 assert(model.choose({kind:'tabulator'}));model.update({session:'new',cat:2,flight:3});assert.equal(model.selected.kind,'flight');
});
test('the picker can select a later view during every camera lock',()=>{
 for(const lock of ['roomba','decorating','relocation','unavailable'] as const){const model=new CameraFollowModel();model.update({cat:1},lock);assert(model.enabled);assert(model.choose({kind:'free'}));model.update({cat:1});assert.equal(model.selected.kind,'free');assert(model.choose(model.options[2]));assert.equal(model.selected.kind,'cat');}
});
