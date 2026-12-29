import {discoveryStorageKey} from './discovery-model.ts';
import {scoringStorageKey,cabinetStorageKey} from './scoring-service.ts';
import {portfolioStorageKey} from './portfolio-model.ts';
export const liveLegacyKeys=['slopbuzz:traction:v1',scoringStorageKey,cabinetStorageKey,portfolioStorageKey,discoveryStorageKey,'slopbuzz:custodial:v1','slopbuzz:putting:v1','slopbuzz:feline:v1'];
/** Synchronous model adapter backed by coalesced, ordered IndexedDB commits. */
export class LiveOfficeStorage {
 private values=new Map<string,string>();private dirty=false;private changedKeys=new Set<string>();private flushing?:Promise<void>;private pending=false;
 private db?:IDBDatabase;
 private constructor(db?:IDBDatabase){this.db=db;}
 static async open(name:string,legacy:Record<string,string>){
  let db:IDBDatabase|undefined;
  try{db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}catch{/* Session execution remains available if persistence is refused. */}
  const store=new LiveOfficeStorage(db);
  if(db)try{await new Promise<void>((resolve,reject)=>{const tx=db!.transaction('state','readonly'),r=tx.objectStore('state').getAllKeys();r.onsuccess=()=>{for(const key of r.result){const read=tx.objectStore('state').get(key);read.onsuccess=()=>{if(typeof read.result==='string')store.values.set(String(key),read.result);};}};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch{store.db=undefined;}
  for(const key of liveLegacyKeys)if(!store.values.has(key)&&typeof legacy[key]==='string'){store.values.set(key,legacy[key]);store.mark(key);}
  if(!store.getItem('feline-imported')){for(const [key,value]of Object.entries(legacy))if(/^slopbuzz:feline:v1:mess:[1-9][0-9]*$/.test(key))store.setItem('feline-mess:'+key.split(':').at(-1),value);store.setItem('feline-imported','true');}
  return store;
 }
 getItem(key:string){return this.values.get(key)||null;}
 entries(prefix:string){return [...this.values].filter(([key])=>key.startsWith(prefix));}
 setItem(key:string,value:string){if(this.values.get(key)===value)return;this.values.set(key,value);this.mark(key);}
 removeItem(key:string){if(this.values.delete(key))this.mark(key);}
 private mark(key:string){this.changedKeys.add(key);this.dirty=true;if(!this.pending){this.pending=true;queueMicrotask(()=>{this.pending=false;void this.flush();});}}
 async flush(){
  if(this.flushing)return this.flushing;if(!this.dirty||!this.db)return;
  // Keep one transaction and the current map, even if disk writes are slower
  // than production. Intermediate receipts cannot build an unbounded queue.
  this.flushing=(async()=>{
   while(this.dirty&&this.db){
    this.dirty=false;const values=[...this.changedKeys].map(key=>[key,this.values.get(key)] as const),db=this.db;this.changedKeys.clear();
    try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction('state','readwrite');for(const [key,value]of values)if(value===undefined)tx.objectStore('state').delete(key);else tx.objectStore('state').put(value,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}
    catch{this.db=undefined;}
   }
  })().finally(()=>{this.flushing=undefined;if(this.dirty&&this.db)void this.flush();});
  return this.flushing;
 }
 get persistent(){return !!this.db;}
}
