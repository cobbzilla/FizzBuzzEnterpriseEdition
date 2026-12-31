import type {TractionSaved} from './office-traction-model.ts';
export const liveTraction={saved:undefined as TractionSaved|undefined,revision:0};
import type {LiveOfficeConnection} from './live-office-connection';
import type {LiveOfficeSnapshot} from './live-office-protocol';
import type {EstateEvent} from './office-relocation-model';
import type {FelineMess} from './office-feline-floor.ts';
export const liveFelineMesses=new Map<number,FelineMess>();

export const liveOffice:{connection?:LiveOfficeConnection;snapshot?:LiveOfficeSnapshot;synchronizing:boolean;listeners:Set<()=>void>}={listeners:new Set(),synchronizing:false};
const cancelLocalIncidents=new Set<()=>void>();
export const liveRunning=()=>!!liveOffice.snapshot&&['requesting','running'].includes(liveOffice.snapshot.status);
export function observeLiveOffice(listener:()=>void){liveOffice.listeners.add(listener);return()=>liveOffice.listeners.delete(listener);}
export function attachLiveOffice(connection:LiveOfficeConnection){
 liveOffice.connection=connection;
 connection.subscribe(event=>{if(event.kind==='joined'){liveTraction.saved=event.traction;liveTraction.revision++;}if(event.kind==='traction'&&liveTraction.saved){const cells=new Map(liveTraction.saved.cells);for(const [key,at]of event.delta.set)cells.set(key,at);for(const key of event.delta.removed)cells.delete(key);liveTraction.saved={...liveTraction.saved,cells:[...cells],estate:event.delta.estate??liveTraction.saved.estate,floors:event.delta.floors??liveTraction.saved.floors};liveTraction.revision++;}});
 connection.subscribe(event=>{if(event.kind==='joined'){liveFelineMesses.clear();for(const m of event.messes||[])liveFelineMesses.set(m.id,m);}if(event.kind==='feline-messes'){for(const m of event.delta.added)liveFelineMesses.set(m.id,m);for(const id of event.delta.removed)liveFelineMesses.delete(id);}});
 connection.subscribe(event=>{if(event.kind!=='snapshot'&&event.kind!=='joined')return;liveOffice.synchronizing=event.kind==='joined';try{if(event.snapshot.run!==liveOffice.snapshot?.run)for(const cancel of cancelLocalIncidents)cancel();liveOffice.snapshot=event.snapshot;for(const listener of liveOffice.listeners)listener();}finally{liveOffice.synchronizing=false;}});
}
/** Keep existing accessible controls; only the session owner mutates live models. */
export function liveIncident<T extends object>(model:'heist'|'flight'|'race',local:T):T {
 cancelLocalIncidents.add(()=>{const value=local as {active:boolean;finish:(reason:string)=>void};if(value.active)value.finish('cancelled');});
 const methods={heist:['intercept','follow','recover','finish'],flight:['turn','destination','land','finish'],race:['support','chooseRoute','chooseHandoff','finish']};
 return new Proxy(local,{get(target,key){
  const state=liveOffice.snapshot,remote=!!state?.run&&liveRunning();
  if(key==='subscribe')return (listener:()=>void)=>{const off=(target as {subscribe:(l:()=>void)=>()=>void}).subscribe(listener),remoteOff=observeLiveOffice(listener);return()=>{off();remoteOff();};};
  if(remote){
   if(key==='snapshot')return state![model];if(key==='active')return !!state![model];
   if(key==='records')return state![`${model}Records`];
   if(typeof key==='string'&&methods[model].includes(key))return (...args:unknown[])=>{const incident=state![model];if(incident)liveOffice.connection?.command({kind:'incident',model,incident:incident.id,method:key,args});};
   if(['start','advance','recordPoints','relocated'].includes(String(key)))return ()=>false;
  }
  if(key==='records'&&state?.run)return [...state[`${model}Records`],...(Reflect.get(target,key,target) as unknown[])];
  const value=Reflect.get(target,key,target);if(typeof value==='function'&&typeof key==='string'&&methods[model].includes(key)&&key!=='finish')return (...args:unknown[])=>{document.dispatchEvent(new Event('putting-yield'));return value.apply(target,args);};return typeof value==='function'?value.bind(target):value;
 }});
}
export function liveIncidentGate<T extends object>(local:T):T{return new Proxy(local,{get(target,key){
 if(liveRunning()){
  const s=liveOffice.snapshot!;if(key==='active')return !!(s.heist||s.flight||s.race);if(key==='kind')return s.heist?'heist':s.flight?'flight':s.race?'race':undefined;
  if(['begin','finish','acquire','release','record','admits','captureHeist','requestRace','cancelRace'].includes(String(key)))return ()=>false;
 }
 if(key==='subscribe')return (listener:()=>void)=>{const off=(target as {subscribe:(l:()=>void)=>()=>void}).subscribe(listener),remoteOff=observeLiveOffice(listener);return()=>{off();remoteOff();};};
 const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
}});}
export function liveEstate<T extends object>(local:T):T{
 let previous:LiveOfficeSnapshot|undefined;const listeners=new Set<(event:EstateEvent)=>void>();
 observeLiveOffice(()=>{
  const s=liveOffice.snapshot!,prior=previous;const before=prior?.relocation,after=s.relocation;previous=s;if(!s.run)return;
  // Reduced-motion moves, and moves coalesced for a slow view, can arrive
  // entirely between snapshots. Still notify every estate consumer of the commit.
  const changed=prior?.run&&(prior.layout.seed!==s.layout.seed||prior.layout.edition!==s.layout.edition);
  const event:EstateEvent|undefined=after?{kind:before?.id===after.id?'progress':'staged',relocation:after}:before?{kind:s.layout.edition===before.to.edition?'committed':'cancelled',relocation:{...before,progress:1}}:changed?{kind:'committed',relocation:{id:s.layout.edition,from:prior!.layout,to:s.layout,progress:1,phase:'returning'}}:undefined;
  if(event)for(const listener of listeners)listener(event);
 });
 return new Proxy(local,{get(target,key){
  if(key==='subscribe')return (listener:(event:EstateEvent)=>void)=>{listeners.add(listener);const off=(target as {subscribe:(l:(e:EstateEvent)=>void)=>()=>void}).subscribe(listener);return()=>{listeners.delete(listener);off();};};
  const s=liveOffice.snapshot;if(s?.run){
   if(key==='current')return s.layout;if(key==='relocation')return s.relocation;if(key==='moving')return !!s.relocation;
   if(key==='displayed')return s.relocation&&s.relocation.progress>=.72?s.relocation.to:s.layout;
   if(key==='advance')return ()=>{};
   if(['request','reorganize'].includes(String(key)))return ()=>{liveOffice.connection?.command({kind:'estate',method:key as 'request'|'reorganize'});return s.layout;};
   // Presenter cleanup cannot commit another view's room move.
   if(['finish','cancel'].includes(String(key)))return ()=>false;
  }
  const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
 }});
}
