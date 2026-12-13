import type {RuntimeClient} from './contracts.ts';
import type {Catalog,Assignment} from './companions.ts';
import {seedPolicy,type Discovery} from './discovery-model.ts';

/** Read-only evidence acquisition, shared by every view of a live run. */
export class LiveCompanionEvidence {
 private catalog?:Promise<Catalog>;
 private windows=new Map<string,Promise<Assignment[]>>();
 private readonly runtime:RuntimeClient;
 constructor(runtime:RuntimeClient){this.runtime=runtime;}
 async load(start:string,lines:readonly string[],mandate:string,strategy:string):Promise<Discovery[]>{
  if(!lines.some(line=>/^(Fizz|Buzz|FizzBuzz)$/.test(line)))return [];
  this.catalog??=this.runtime.request('/companions/catalog').then(async r=>{
   if(!r.ok)throw Error('Companion catalog unavailable.');const c:Catalog=await r.json();
   if(c.schema!=='slopbuzz-companions/v1'||c.tickets!==1000000000||!Array.isArray(c.entries)||c.entries.length<200)throw Error('Unfamiliar companion catalog.');return c;
  }).catch(error=>{this.catalog=undefined;throw error;});
  const catalog=await this.catalog,entries=new Map(catalog.entries.map(c=>[c.id,c]));
  const visible=new Map(lines.map((line,i)=>[String(BigInt(start)+BigInt(i)),line]));
  const starts=new Set([...visible].filter(([,line])=>/^(Fizz|Buzz|FizzBuzz)$/.test(line)).map(([n])=>String((BigInt(n)-1n)/100n*100n+1n)));
  const result:Discovery[]=[];
  for(const offset of starts){
   const key=[mandate,strategy,offset].join('|');
   if(!this.windows.has(key))this.windows.set(key,this.runtime.request(`/companions/window?start=${offset}&count=100&strategy=${encodeURIComponent(strategy)}&seed=${mandate}`).then(async r=>{
    if(!r.ok)throw Error('Companion appointments unavailable.');const d=await r.json();
    if(d.schema!=='slopbuzz-companion-window/v2'||d.seedPolicy!==seedPolicy||d.mandateSeed!==mandate||d.catalogVersion!==catalog.version||d.strategy!==strategy||d.start!==offset||d.count!==100||!Array.isArray(d.assignments))throw Error('Companion evidence belongs to a different charter.');return d.assignments as Assignment[];
   }).catch(error=>{this.windows.delete(key);throw error;}));
   for(const assignment of await this.windows.get(key)!){const companion=entries.get(assignment.companionId);if(companion&&visible.get(assignment.ordinal)===assignment.flavor)result.push({companion,assignment,mandate,strategy,catalogVersion:catalog.version,seedPolicy,discoveredAt:new Date().toISOString()});}
   while(this.windows.size>12)this.windows.delete(this.windows.keys().next().value!);
  }
  return result;
 }
}
