import test from 'node:test';
import assert from 'node:assert/strict';
import {OfficeCameraOrbit} from '../web/office-camera-controls.ts';

test('tracking zoom stays at the selected distance through changing director shots',()=>{
 const orbit=new OfficeCameraOrbit();orbit.rotate(.5,.2);orbit.zoom(.75);
 for(const base of [{alpha:-1,beta:.8,radius:10},{alpha:2,beta:.7,radius:18}]){
  const shot=orbit.apply(base);assert.ok(Math.abs(shot.alpha-(base.alpha-.5))<1e-10);assert.ok(Math.abs(shot.beta-(base.beta-.2))<1e-10);assert.equal(shot.radius,5.2*.75);
  for(let frame=0;frame<1000;frame++)assert.deepEqual(orbit.apply(base),shot);
 }
});
test('extreme gestures keep the camera above ground and within useful zoom limits',()=>{
 const orbit=new OfficeCameraOrbit();for(let i=0;i<1000;i++){orbit.rotate(100,-100);orbit.zoom(.01);}
 assert.equal(orbit.scale,3.2/5.2);assert.ok(Math.abs(orbit.yaw)<=Math.PI);assert.deepEqual({...orbit.apply({alpha:0,beta:.8,radius:5}),alpha:0},{alpha:0,beta:1.3,radius:3.2});
 orbit.rotate(0,100);orbit.extent(25);orbit.zoom(1e9);const far=orbit.apply({alpha:0,beta:.8,radius:60});assert.equal(far.beta,.28);assert.equal(far.radius,45);assert(far.radius>5.5*2.5);
});
test('reset restores the standard tracking distance and rejected input cannot corrupt it',()=>{
 const orbit=new OfficeCameraOrbit(),base={alpha:1,beta:.9,radius:12};orbit.rotate(1,1);orbit.zoom(.5);orbit.reset();
 for(const factor of [NaN,Infinity,-1,0])orbit.zoom(factor);orbit.rotate(NaN,0);orbit.rotate(0,Infinity);
 assert.deepEqual(orbit.apply(base),{...base,radius:5.2});assert.deepEqual(base,{alpha:1,beta:.9,radius:12});
});
test('incident framing can widen independently and returning to the tablet restores its distance',()=>{
 const orbit=new OfficeCameraOrbit();orbit.zoom(2);const base={alpha:0,beta:.7,radius:11};assert.equal(orbit.apply(base,false).radius,22);assert.equal(orbit.apply(base).radius,10.4);
});

test('free view captures the current frame once, pans in screen coordinates and ignores moving targets',()=>{
 const orbit=new OfficeCameraOrbit(),bounds={minX:-20,maxX:20,minZ:-20,maxZ:20},base={alpha:-Math.PI/2,beta:.8,radius:10,target:{x:1,y:1,z:2}};
 orbit.beginFree();const initial=orbit.freeView(base,bounds);assert.deepEqual(initial,base);orbit.panPixels(100,0,500);const moved=orbit.freeView({...base,target:{x:15,y:0,z:15}},bounds);assert(moved.target.x<initial.target.x);assert.equal(moved.target.z,initial.target.z);assert.equal(moved.alpha,initial.alpha);
 for(let i=0;i<100;i++)assert.deepEqual(orbit.freeView({...base,target:{x:i,y:2,z:i}},bounds),moved);
 orbit.panPixels(0,100,500);assert(orbit.freeView(base,bounds).target.z>moved.target.z);orbit.reset();assert.deepEqual(orbit.freeView(base,bounds).target,base.target);
});
test('free pan is bounded, rejects invalid input, preserves follow zoom and can start from a new location',()=>{
 const orbit=new OfficeCameraOrbit(),bounds={minX:-10,maxX:10,minZ:-10,maxZ:10};orbit.zoom(2);const tablet=orbit.follow('tabulator');const base={...tablet,target:{x:0,y:.8,z:0}};
 orbit.beginFree();orbit.freeView(base,bounds);orbit.panPixels(1e8,1e8,400);const far=orbit.freeView(base,bounds);assert(Math.abs(far.target.x)<=10&&Math.abs(far.target.z)<=10);
 for(const args of [[NaN,0,400],[0,Infinity,400],[0,0,0]])orbit.panPixels(args[0],args[1],args[2]);assert.deepEqual(orbit.freeView(base,bounds),far);
 orbit.zoom(.5);assert.deepEqual(orbit.follow('tabulator'),tablet);orbit.beginFree();const next=orbit.freeView({...base,target:{x:7,y:.8,z:4}},bounds);assert.deepEqual(next.target,{x:7,y:.8,z:4});assert.equal(next.radius,tablet.radius);
});

test('free view copies vector coordinates exposed through prototype getters',()=>{
 class Vector {get x(){return 2;}get y(){return .8;}get z(){return -3;}}
 const orbit=new OfficeCameraOrbit(),base={alpha:0,beta:.8,radius:8,target:new Vector()},bounds={minX:-10,maxX:10,minZ:-10,maxZ:10};
 assert.deepEqual(orbit.freeView(base,bounds).target,{x:2,y:.8,z:-3});orbit.panPixels(40,20,400);const p=orbit.freeView(base,bounds).target;assert([p.x,p.y,p.z].every(Number.isFinite));
});
