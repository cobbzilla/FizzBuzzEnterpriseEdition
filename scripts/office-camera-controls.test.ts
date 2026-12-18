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
