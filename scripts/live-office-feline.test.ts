import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LiveOfficeEngine,defaultLivePolicy,type LiveRuntime} from '../web/live-office-engine.ts';
import {LiveOfficeStorage} from '../web/live-office-storage.ts';
import {EnterpriseScoringService} from '../web/scoring-service.ts';
import {FelineCoordinator} from '../web/office-feline-model.ts';
import {foundingEstate} from '../web/office-layout.ts';
import {originalDesign} from '../web/office-design-model.ts';
import type {LiveOfficeAction} from '../web/live-office-protocol.ts';

test('the shared feline clock needs no renderer and freezes on Pause and Stop, including text-only runs',async()=>{
 for(const hovering of [true,false]){
  const runtime:LiveRuntime={proclamation:()=>new Promise(()=>{}),request:()=>new Promise(()=>{})},saved={...new FelineCoordinator().saved(),nextVisitMs:1000};
  const engine=new LiveOfficeEngine('feline-clock',runtime,new EnterpriseScoringService(),foundingEstate,undefined,originalDesign(),undefined,undefined,undefined,undefined,saved);
  const send=(action:LiveOfficeAction)=>engine.command({id:crypto.randomUUID(),session:engine.session,run:engine.snapshot().run,action});engine.tick(0);send({kind:'start',mandate:'100',policy:{...defaultLivePolicy,hovering,companions:false},layout:foundingEstate,design:originalDesign()});await Promise.resolve();engine.tick(1000);
  assert.equal(!!engine.snapshot().feline?.cat,hovering);send({kind:'pause',value:true});const before=engine.snapshot().feline;engine.tick(2000);assert.deepEqual(engine.snapshot().feline,before);send({kind:'pause',value:false});engine.tick(3000);if(hovering)assert(engine.snapshot().feline!.cat!.elapsed>0);send({kind:'stop'});const stopped=engine.snapshot().feline;engine.tick(10000);assert.deepEqual(engine.snapshot().feline,stopped);
 }
});
test('individual mess writes and deletes persist; legacy import cannot resurrect a cleaned pile',async()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'indexedDB'),disk=new Map<string,string>(),writes:string[][]=[];
 type Request<T>={result:T;onsuccess?:()=>void};
 const db={transaction:(_name:string,mode:string)=>{const touched:string[]=[],tx:{oncomplete?:()=>void;objectStore:()=>unknown}={objectStore:()=>({getAllKeys:()=>request([...disk.keys()]),get:(key:string)=>request(disk.get(key)),put:(value:string,key:string)=>{disk.set(key,value);touched.push(key);},delete:(key:string)=>{disk.delete(key);touched.push('-'+key);}})};function request<T>(value:T):Request<T>{const r:Request<T>={result:value};queueMicrotask(()=>r.onsuccess?.());return r;}if(mode==='readwrite')writes.push(touched);setTimeout(()=>tx.oncomplete?.(),0);return tx;}};
 Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open:()=>{const r:Request<typeof db>={result:db};queueMicrotask(()=>r.onsuccess?.());return r;}}});
 try{const legacy={'slopbuzz:feline:v1:mess:1':'first','slopbuzz:feline:v1:mess:2':'second'},store=await LiveOfficeStorage.open('feline-storage',legacy);await store.flush();assert.equal(store.entries('feline-mess:').length,2);writes.length=0;store.removeItem('feline-mess:1');store.setItem('session','new-clock');await store.flush();assert.deepEqual(writes.flat().sort(),['-feline-mess:1','session']);const restored=await LiveOfficeStorage.open('feline-storage',legacy);await restored.flush();assert.deepEqual(restored.entries('feline-mess:'),[['feline-mess:2','second']]);assert.equal(restored.getItem('session'),'new-clock');}finally{if(descriptor)Object.defineProperty(globalThis,'indexedDB',descriptor);else Reflect.deleteProperty(globalThis,'indexedDB');}
});
