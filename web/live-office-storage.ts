import {discoveryStorageKey} from './discovery-model.ts';
import {scoringStorageKey,cabinetStorageKey} from './scoring-service.ts';
import {portfolioStorageKey} from './portfolio-model.ts';
export const liveLegacyKeys=[scoringStorageKey,cabinetStorageKey,portfolioStorageKey,discoveryStorageKey,'slopbuzz:custodial:v1','slopbuzz:putting:v1'];
/** Synchronous model adapter backed by coalesced, ordered IndexedDB commits. */
export class LiveOfficeStorage {
 private values=new Map<string,string>();private dirty=false;private flushing?:Promise<void>;private pending=false;
 private db?:IDBDatabase;
 private constructor(db?:IDBDatabase){this.db=db;}
 static async open(name:string,legacy:Record<string,string>){
  let db:IDBDatabase|undefined;
  try{db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}catch{/* Session execution remains available if persistence is refused. */}
  const store=new LiveOfficeStorage(db);
  if(db)try{await new Promise<void>((resolve,reject)=>{const tx=db!.transaction('state','readonly'),r=tx.objectStore('state').getAllKeys();r.onsuccess=()=>{for(const key of r.result){const read=tx.objectStore('state').get(key);read.onsuccess=()=>{if(typeof read.result==='string')store.values.set(String(key),read.result);};}};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}catch{store.db=undefined;}
  for(const key of liveLegacyKeys)if(!store.values.has(key)&&typeof legacy[key]==='string')store.values.set(key,legacy[key]);
  return store;
 }
 getItem(key:string){return this.values.get(key)||null;}
 setItem(key:string,value:string){this.values.set(key,value);this.dirty=true;if(!this.pending){this.pending=true;queueMicrotask(()=>{this.pending=false;void this.flush();});}}
 async flush(){
  if(this.flushing)return this.flushing;if(!this.dirty||!this.db)return;
  // Keep one transaction and the current map, even if disk writes are slower
  // than production. Intermediate receipts cannot build an unbounded queue.
  this.flushing=(async()=>{
   while(this.dirty&&this.db){
    this.dirty=false;const values=[...this.values],db=this.db;
    try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction('state','readwrite');for(const [key,value]of values)tx.objectStore('state').put(value,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}
    catch{this.db=undefined;}
   }
  })().finally(()=>{this.flushing=undefined;if(this.dirty&&this.db)void this.flush();});
  return this.flushing;
 }
 get persistent(){return !!this.db;}
}
