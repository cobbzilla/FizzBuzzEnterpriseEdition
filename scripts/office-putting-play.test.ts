import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PuttingCoordinator,golfContact,golfAimPath} from '../web/office-putting-model.ts';
import {makeGolfCourse,golfWorld,golfLocal,golfClear} from '../web/office-putting-course.ts';
import {PuttingHold,puttingPowerPercent,puttingTurnDegrees} from '../web/office-putting-input.ts';
import {foundingEstate,estate} from '../web/office-layout.ts';
import {originalDesign} from '../web/office-design-model.ts';
import {deskLegPositions,greenTriangles,officeGolfSolids} from '../web/office-putting-geometry.ts';

function fresh(hole=0){const m=new PuttingCoordinator();assert(m.command({method:'start',...(hole?{practiceHole:hole}:{})},'golfer'));return m;}
function recover(m:PuttingCoordinator){const n=new PuttingCoordinator(m.saved());assert(n.command({method:'resume',round:n.snapshot.round!.id},'golfer'));return n;}
function seed(strokes:number,rolling=false,hole=0){const s=fresh(hole).saved();s.round!.strokes=strokes;if(rolling){s.round!.ball.state='rolling';s.round!.ball.vx=.1;}const m=new PuttingCoordinator(s);m.command({method:'resume',round:m.snapshot.round!.id},'golfer');return m;}
test('the direction guide reaches a distant bank and respects return lines through rotated rooms',()=>{
 const c={...makeGolfCourse(0,foundingEstate)!,origin:{x:0,z:0},yaw:0,solids:[],walls:[{a:{x:2,z:-2},b:{x:2,z:2},material:'wood' as const,thickness:.05}]},p={x:-1,z:0};
 const path=golfAimPath(c,p,Math.PI/2);assert.equal(path.length,3);assert(path[1].x>1.8,'The contact lies beyond the former 1.85m guide');assert(path[2].x<path[1].x-1);assert(Math.abs(path[2].z)<1e-8);
 const rotated={...c,origin:{x:9,z:-3},yaw:Math.PI/2,walls:[]},start=golfWorld(rotated,p),end=golfLocal(rotated,golfAimPath(rotated,start,Math.PI)[1]);assert(Math.abs(end.x-rotated.bounds.maxX)<1e-8);assert(Math.abs(end.z)<1e-8);
});
test('held aim starts gently, accelerates to a bounded speed and restarts slowly',()=>{
 assert.equal(puttingTurnDegrees(250),1);assert.equal(puttingTurnDegrees(2250)-puttingTurnDegrees(1250),75);
 const hold=new PuttingHold();hold.start('left',0,4,'pointer:1');assert.equal(hold.sample(100),-.4);assert(hold.sample(1000)<-20);hold.release('pointer:1');assert.equal(hold.sample(3000),0);hold.start('right',4000,4,'key:ArrowRight');assert.equal(hold.sample(4100),.4);
 const coarse=puttingTurnDegrees(1900),fine=new PuttingHold();fine.start('right',0,1,'key');let sum=0;for(let t=10;t<=1900;t+=10)sum+=fine.sample(t);assert(Math.abs(coarse-sum)<1e-10);
});
test('power rises linearly, wraps, and release uses the displayed value exactly once',()=>{
 assert.deepEqual([0,500,1000,1500,1999,2000,2500].map(puttingPowerPercent),[0,25,50,75,100,0,25]);
 const hold=new PuttingHold();hold.start('putt',100,9,'key:Space');hold.sample(1100);assert.equal(hold.power,50);assert.equal(hold.release('pointer:1'),undefined);assert(hold.active);assert.deepEqual(hold.release('key:Space'),{revision:9,power:.5});assert.equal(hold.release('key:Space'),undefined);
 hold.start('putt',0,10,'pointer:1');assert.equal(hold.release('pointer:1'),undefined);hold.start('putt',0,10,'pointer:1');hold.sample(999);hold.cancel();assert.equal(hold.release('pointer:1'),undefined);
});
test('seventh shot finishes rolling before a capped seven, and an eighth shot is refused',()=>{
 const m=seed(6),r=m.snapshot.round!;assert(m.command({method:'putt',round:r.id,revision:r.ball.revision,angle:0,power:.01},'golfer'));assert.equal(m.snapshot.round!.results.length,0);m.advance(500);assert.equal(m.snapshot.round!.results[0].strokes,7);assert.equal(m.snapshot.round!.results[0].pickedUp,true);assert.equal(m.command({method:'putt',round:r.id,revision:m.snapshot.round!.ball.revision,angle:0,power:.5},'golfer'),false);m.advance(1000);assert.equal(m.snapshot.round!.hole,1);assert.equal(m.snapshot.round!.strokes,0);
});
test('a holed seventh shot is seven without the cap marker',()=>{
 const s=seed(7).saved(),r=s.round!,cup=golfWorld(r.course,r.course.cup);Object.assign(r.ball,{x:cup.x,z:cup.z-.2,vx:0,vz:.4,state:'rolling'});const m=new PuttingCoordinator(s);m.command({method:'resume',round:r.id},'golfer');m.advance(400);assert.equal(m.snapshot.round!.results[0].strokes,7);assert.equal(m.snapshot.round!.results[0].pickedUp,false);
});
test('penalty reaches seven without an eighth stroke; three capped holes finish once',()=>{
 const s=seed(6).saved(),r=s.round!,p=golfWorld(r.course,{x:0,z:-2.85});Object.assign(r.ball,p,{vx:0,vz:-1,state:'rolling'});const m=new PuttingCoordinator(s);m.command({method:'resume',round:r.id},'golfer');m.advance(500);assert.equal(m.snapshot.round!.results[0].strokes,7);assert.equal(m.snapshot.round!.results[0].pickedUp,true);
 let game=seed(7);for(let hole=0;hole<3;hole++){game.advance(1500);if(hole<2){const saved=game.saved();saved.round!.strokes=7;game=new PuttingCoordinator(saved);game.command({method:'resume',round:saved.round!.id},'golfer');}}
 assert.equal(game.snapshot.round!.status,'completed');assert.deepEqual(game.snapshot.round!.results.map(h=>h.strokes),[7,7,7]);assert.equal(game.snapshot.history.length,1);game.advance(10000);assert.equal(game.snapshot.history.length,1);assert.equal(game.snapshot.events.filter(e=>e.cue==='golf-applause').length,1);
});
test('hole transition survives stepping away, pause and reload without duplicate results',()=>{
 let m=seed(7);m.advance(100);m.away('golfer');const before=m.snapshot.round!.transitionMs;m.advance(500,[],false);assert.equal(m.snapshot.round!.transitionMs,before);m=recover(m);m.advance(1200);assert.equal(m.snapshot.round!.hole,1);assert.equal(m.snapshot.round!.results.length,1);m.advance(2000);assert.equal(m.snapshot.round!.results.length,1);
});
test('real table legs bounce, while the space beneath the tabletop remains playable',()=>{
 const c=makeGolfCourse(2,foundingEstate)!;assert(golfClear(c,golfWorld(c,{x:0,z:0})));for(const leg of deskLegPositions)assert(!golfClear(c,golfWorld(c,leg)));
 for(const layout of [foundingEstate,estate('b'.repeat(32),2)]){
  const course=makeGolfCourse(0,layout)!,p=golfWorld(course,{x:.35,z:.38}),origin=golfWorld(course,{x:0,z:0}),forward=golfWorld(course,{x:1,z:0}),v={x:(forward.x-origin.x)*3.7,z:(forward.z-origin.z)*3.7},hit=golfContact(course,p,v,.2);assert(hit);assert.equal(hit.material,'metal');assert(hit.t>0&&hit.t<.2);assert(Math.abs(hit.normal.x*v.x+hit.normal.z*v.z+3.7)<1e-7);
 }
 const s=fresh().saved(),r=s.round!,p=golfWorld(r.course,{x:.35,z:.38});Object.assign(r.ball,p,{vx:3.7,vz:0,state:'rolling'});r.safe=p;const m=new PuttingCoordinator(s);m.command({method:'resume',round:r.id},'golfer');m.advance(120);assert(m.snapshot.round!.ball.vx<0);assert(!m.snapshot.events.some(e=>e.cue==='ball-return'));
});
test('round pots, rotated cabinet corners and thin bumpers use swept contacts and the same preview',()=>{
 const c=makeGolfCourse(0,foundingEstate)!;c.solids=[{kind:'circle',name:'pot',x:0,z:0,radius:.25,material:'wood'}];c.walls=[];const p=golfWorld(c,{x:-1,z:0}),v={x:4.2,z:0},hit=golfContact(c,p,v,.5)!;assert(Math.abs(hit.t-(1-.325)/4.2)<1e-8);assert.equal(hit.normal.x,-1);
 const path=golfAimPath(c,p,Math.PI/2);assert.equal(path.length,3);assert(Math.abs(path[1].x-(p.x+hit.t*4.2))<1e-8);assert(path[2].x<path[1].x);
 c.solids=[{kind:'box',name:'cabinet',x:0,z:0,width:.3,depth:.5,yaw:Math.PI/4,material:'metal'}];assert(golfContact(c,p,v,.5));c.solids=[];c.walls=[{a:{x:0,z:-1},b:{x:0,z:1},material:'rubber',thickness:.02}];const thin=golfContact(c,p,v,.5)!;assert(thin.t<.25);assert.equal(thin.material,'rubber');
});
test('course variations fit decorations and greens triangulate without filling their cutouts',()=>{
 const design=originalDesign();design.reception.items.push({id:1,slot:'plant',item:'cactus',x:-1.15,z:1,rotation:0});assert.notEqual(makeGolfCourse(0,foundingEstate,design)!.key,makeGolfCourse(0,foundingEstate)!.key);
 for(const layout of [foundingEstate,estate('a'.repeat(32),1),estate('b'.repeat(32),2)])for(let hole=0;hole<3;hole++){const c=makeGolfCourse(hole,layout)!;for(const polygon of c.greens){const indices=greenTriangles(polygon);assert.equal(indices.length,(polygon.length-2)*3);const polygonArea=Math.abs(polygon.reduce((n,p,i)=>n+p.x*polygon[(i+1)%polygon.length].z-p.z*polygon[(i+1)%polygon.length].x,0))/2;let triangles=0;for(let i=0;i<indices.length;i+=3){const[a,b,d]=indices.slice(i,i+3).map(j=>polygon[j]);triangles+=Math.abs((b.x-a.x)*(d.z-a.z)-(b.z-a.z)*(d.x-a.x))/2;}assert(Math.abs(triangles-polygonArea)<1e-8);}}
 const solids=officeGolfSolids('reception','classic');assert(solids.some(s=>s.name==='desk leg'));assert(!solids.some(s=>s.name==='desk collision'));
});
test('old scorecards remain recorded and an incompatible live hole restarts as practice',()=>{
 const s=fresh().saved();s.round!.course.key='putting-v1:0:reception:1';s.round!.strokes=4;s.history=[{id:'old',status:'completed',results:[{hole:0,par:2,strokes:8,pickedUp:true,assisted:false,course:'putting-v1:0:reception:1'}],practice:false,at:'2026-12-17'}];const m=new PuttingCoordinator(s);assert.equal(m.snapshot.history[0].results[0].strokes,8);assert.equal(m.snapshot.round!.strokes,0);assert(m.snapshot.round!.practice);assert.equal(m.snapshot.round!.status,'suspended');
});
test('maximum-strength banks do not tunnel into furniture or gain energy',()=>{
 for(let hole=0;hole<3;hole++)for(let direction=0;direction<16;direction++){
  const m=fresh(hole),r=m.snapshot.round!;m.command({method:'putt',round:r.id,revision:r.ball.revision,angle:direction*Math.PI/8,power:1},'golfer');let speed=3.7;
  for(let t=0;t<6000&&m.snapshot.round!.ball.state==='rolling';t+=50){m.advance(50);const b=m.snapshot.round!.ball,next=Math.hypot(b.vx,b.vz);assert(next<=speed+1e-7);speed=next;}
  assert(!m.snapshot.events.some(e=>e.message.startsWith('Technical reset')),JSON.stringify({hole,direction,events:m.snapshot.events}));
 }
});
test('a newly placed pot updates collision geometry without restarting an unobstructed hole',()=>{
 const m=fresh(),before=m.snapshot.round!,design=originalDesign();design.reception.items.push({id:1,slot:'plant',item:'cactus',x:1.2,z:1.1,rotation:0});m.environment(foundingEstate,design);const after=m.snapshot.round!;assert.equal(after.course.key,before.course.key);assert.equal(after.practice,false);assert(after.course.solids.some(s=>s.name==='decorated plant pot'&&s.x===1.2));assert(!golfClear(after.course,golfWorld(after.course,{x:1.2,z:1.1})));
});
