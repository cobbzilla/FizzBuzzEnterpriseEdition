import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EnterpriseScoringService,netPoints} from '../web/scoring-service.ts';
import {publicationReceipt} from '../web/leaderboard-model.ts';
import {auditLeaderboardReceipt} from '../deploy/leaderboard-audit.ts';
import {preHeistRetirementEdition} from '../deploy/scoring-pre-heist-retirement.ts';

async function fixture(){
 const data=new Map<string,string>(),storage={getItem:(key:string)=>data.get(key)||null,setItem:(key:string,value:string)=>{data.set(key,value);}};
 const scoring=new EnterpriseScoringService(storage);scoring.begin('10000','factor-resonance-v1');
 const lines=Array.from({length:1000},(_,i)=>{const n=i+1;return n%15===0?'FizzBuzz':n%3===0?'Fizz':n%5===0?'Buzz':String(n);});
 scoring.receive({start:'1',end:'1000',global:{},cycles:{},closing:{},complete:true});await scoring.disclose('1',lines,undefined,async()=>[]);
 return {scoring,storage};
}
function chase(scoring:EnterpriseScoringService,id:number,caught:boolean){
 assert(scoring.startIncident('heist',String(id),'999','Common'));
 scoring.incidentWork(String(id),{heistCase:1,heistSuspect:1,heistTactic:1});
 scoring.advanceHeist(String(id),caught?5000:15000,caught?'player':'automatic');
 scoring.finishIncident(String(id),true);
}
test('ten captures award one retirement trophy, accept unlimited misses and keep historical receipts publishable',async()=>{
 const {scoring,storage}=await fixture();
 for(let i=1;i<=16;i++){
  chase(scoring,i,false);const receipt=publicationReceipt(scoring.snapshot().current!)!;auditLeaderboardReceipt(receipt);
  assert.equal(receipt.run.counters.heists,undefined);assert.equal(receipt.run.badges.stampRetirement,undefined);
  if(i===3||i===4){const old=structuredClone(receipt);old.run.identity=preHeistRetirementEdition.identity;if(i===3)auditLeaderboardReceipt(old);else assert.throws(()=>auditLeaderboardReceipt(old),/heist custody/);}
 }
 for(let captures=1;captures<=10;captures++){
  chase(scoring,16+captures,true);const r=scoring.snapshot().current!;
  assert.equal(r.counters.heists,String(captures));assert.equal(r.badges.stampRetirement,captures===10?'1':undefined);
  assert.equal(r.badges.affairs,captures>=3?'1':undefined);auditLeaderboardReceipt(publicationReceipt(r));
 }
 const retired=scoring.snapshot().current!;assert.equal(retired.closedHeists!.length,26);
 assert.equal(retired.buckets['affairs|1'].quantity,'1');assert.equal(retired.buckets['stampRetirement|1'],undefined);
 assert.equal(scoring.startIncident('heist','27','999','Common'),false);scoring.advanceHeist('26',6000,'player');assert.deepEqual(scoring.snapshot().current,retired);
 assert(scoring.startIncident('flight','1','1000','Common'));scoring.finishIncident('1',false);
 scoring.finish('stopped');const restored=new EnterpriseScoringService(storage);assert.equal(restored.snapshot().cabinet.stampRetirement.tier,'1');assert.equal(netPoints(restored.snapshot().current!),netPoints(scoring.snapshot().current!));
 restored.begin('10000','factor-resonance-v1');assert.equal(restored.snapshot().current!.counters.heists,undefined);assert.equal(restored.snapshot().current!.badges.stampRetirement,undefined);assert.equal(restored.snapshot().cabinet.stampRetirement.tier,'1');
});
test('the public register rejects invented capture progress and chases after retirement',async()=>{
 const {scoring}=await fixture();for(let i=1;i<=10;i++)chase(scoring,i,true);
 const receipt=publicationReceipt(scoring.snapshot().current!)!;auditLeaderboardReceipt(receipt);
 const extra=structuredClone(receipt),fake=structuredClone(extra.run.closedHeists![0]);fake.id='11';fake.counts.heistCatch='0';extra.run.closedHeists!.push(fake);assert.throws(()=>auditLeaderboardReceipt(extra),/after the thief retired/);
 const missing=structuredClone(receipt);missing.run.closedHeists![0].counts.heistCatch='0';assert.throws(()=>auditLeaderboardReceipt(missing),/captures do not match/);
 const premature=structuredClone(receipt);premature.run.closedHeists![0].settled=false;assert.throws(()=>auditLeaderboardReceipt(premature),/Invalid heist capture/);
});
