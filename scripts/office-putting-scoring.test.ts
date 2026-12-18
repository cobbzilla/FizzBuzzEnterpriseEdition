import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PuttingCoordinator,golfAimPath} from '../web/office-putting-model.ts';
import {golfWorld,makeGolfCourse} from '../web/office-putting-course.ts';
import {foundingEstate} from '../web/office-layout.ts';
import {EnterpriseScoringService,netPoints,scoringStorageKey} from '../web/scoring-service.ts';
import {auditLeaderboardReceipt} from '../deploy/leaderboard-audit.ts';
import {publicationReceipt} from '../web/leaderboard-model.ts';
import {preGolfBonusesEdition} from '../deploy/scoring-pre-golf-bonuses.ts';
import {roombaWaiverEdition} from '../deploy/scoring-roomba-waiver.ts';

const score=()=>{const s=new EnterpriseScoringService();s.begin('1000','factor-resonance-v1');return s;};
function shot(s:EnterpriseScoringService,practice=false,scored=true){const m=new PuttingCoordinator();m.bindScoring({runId:()=>scored?s.runId:undefined,award:(...args)=>s.golfHole(...args)});m.command({method:'start',...(practice?{practiceHole:0}:{})},'golfer');const r=m.snapshot.round!,cup=golfWorld(r.course,r.course.cup),distance=Math.hypot(cup.x-r.ball.x,cup.z-r.ball.z);assert(m.command({method:'putt',round:r.id,revision:r.ball.revision,angle:Math.atan2(cup.x-r.ball.x,cup.z-r.ball.z),power:Math.sqrt(2*.72*distance)/3.7},'golfer'));return m;}
test('each stroke under par earns exactly 10000 with no multipliers or over-par deductions',()=>{
 const s=score(),run=s.runId!,opening=netPoints(s.snapshot().current!);
 for(const [serial,hole,strokes,expected]of [[1,0,1,10000],[2,1,1,20000],[3,2,1,30000],[4,0,2,0],[5,2,7,0]])assert.equal(s.golfHole(serial,hole,strokes,run),expected);
 assert.equal(netPoints(s.snapshot().current!)-opening,60000n);assert.equal(s.snapshot().current!.buckets['golfUnderPar|1'].quantity,'6');assert.equal(s.golfHole(3,2,1,run),0);assert.equal(s.golfHole(6,9,-1,run),0);assert.equal(s.golfHole(7,0,1,'stale'),0);assert.equal(netPoints(s.snapshot().current!)-opening,60000n);
});
test('a real completed hole credits once and a practice retry cannot credit it again',()=>{
 const s=score(),m=shot(s);for(let ms=0;ms<5000&&m.snapshot.round!.ball.state!=='holed';ms+=25)m.advance(25);const r=m.snapshot.round!;assert.equal(r.results[0]?.points,10000);assert.equal(s.snapshot().current!.buckets['golfUnderPar|1'].awards,'1');
 assert(m.command({method:'retry',round:r.id},'golfer'));const r2=m.snapshot.round!,cup=golfWorld(r2.course,r2.course.cup);m.command({method:'putt',round:r.id,revision:r2.ball.revision,angle:Math.atan2(cup.x-r2.ball.x,cup.z-r2.ball.z),power:.38},'golfer');m.advance(5000);
 m.advance(5000);assert.equal(s.snapshot().current!.buckets['golfUnderPar|1'].awards,'1');
});
test('practice and text-only holes stay unscored; stopped or replaced mandates reject late finishes',()=>{
 for(const [practice,scored]of [[true,true],[false,false]]){const s=score(),m=shot(s,practice,scored);m.advance(6000);assert.equal(m.snapshot.round!.results[0].points,0);assert.equal(s.snapshot().current!.buckets['golfUnderPar|1'],undefined);}
 for(const replace of [false,true]){const s=score(),m=shot(s);s.finish('stopped');if(replace)s.begin('20','factor-resonance-v1');const before=s.snapshot();m.advance(6000);assert.equal(m.snapshot.round!.results[0].points,0);assert.deepEqual(s.snapshot(),before);}
});
test('new Roomba captures cost exactly 500 once while waived captures stay waived',()=>{
 const values=new Map<string,string>([[scoringStorageKey,JSON.stringify({equipment:{pending:'0',assessed:'500',rounds:['old'],recent:[{round:'old',points:'500',at:'2026-12-18T00:00:00Z'}]}})]]),s=new EnterpriseScoringService({getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)});
 assert.equal(s.snapshot().equipment!.pending,'0');assert.equal(s.snapshot().equipment!.assessed,'500');s.begin('15','factor-resonance-v1');s.golfHole(1,0,1,s.runId);const before=netPoints(s.snapshot().current!);
 s.equipmentLoss('old');s.equipmentLoss('waiver-era-recovered',0);assert.equal(netPoints(s.snapshot().current!),before);assert.equal(s.snapshot().equipment!.pending,'0');
 s.equipmentLoss('new');assert.equal(netPoints(s.snapshot().current!),before-500n);assert.equal(s.snapshot().equipment!.recent.at(-1)!.points,'500');assert.equal(s.snapshot().equipment!.assessed,'1000');
 s.equipmentLoss('new');assert.equal(netPoints(s.snapshot().current!),before-500n);assert.equal(s.snapshot().equipment!.pending,'0');assert.equal(s.snapshot().cabinet.holeInNone.tier,'1');
});
test('new golf receipts reconcile and the published pre-bonus edition remains accepted',async()=>{
 const s=new EnterpriseScoringService();s.begin('2','factor-resonance-v1');s.receive({start:'1',end:'2',global:{},cycles:{},closing:{},complete:true});await s.disclose('1',['1','2'],'factor-resonance-v1',async()=>[]);const previous=publicationReceipt(s.snapshot().current!)!;s.golfHole(1,2,1,s.runId);s.equipmentLoss('roomba-capture');s.finish('completed');const current=publicationReceipt(s.snapshot().current!)!;assert.equal(current.run.equipmentDebits,'500');assert.doesNotThrow(()=>auditLeaderboardReceipt(current,previous));
 const bad=structuredClone(current);bad.run.counters.golfStrokesUnderPar='4';assert.throws(()=>auditLeaderboardReceipt(bad));
 const old=structuredClone(previous);old.run.identity=preGolfBonusesEdition.identity;old.run.equipmentDebits='5';assert.doesNotThrow(()=>auditLeaderboardReceipt(old));assert.equal(old.run.equipmentDebits,'5');
 const waived=structuredClone(previous);waived.run.identity=roombaWaiverEdition.identity;assert.doesNotThrow(()=>auditLeaderboardReceipt(waived));waived.run.equipmentDebits='5';assert.throws(()=>auditLeaderboardReceipt(waived),/waived Roomba/);
});
test('the oblique preview uses the same material deflection as live impacts',()=>{
 const c={...makeGolfCourse(0,foundingEstate)!,origin:{x:0,z:0},yaw:0,solids:[],walls:[{a:{x:1,z:-2},b:{x:1,z:2},material:'wood' as const}]},path=golfAimPath(c,{x:0,z:0},Math.PI/4);assert.equal(path.length,3);const dx=path[2].x-path[1].x,dz=path[2].z-path[1].z;assert(Math.abs(dx/dz+.55)<1e-8);
});
