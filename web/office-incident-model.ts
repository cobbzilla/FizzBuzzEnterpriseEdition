import {scoringPolicy} from './scoring-rules.ts';
export type IncidentKind='heist'|'flight'|'race';
export type IncidentEnd='skipped'|'cancelled'|'disabled';
/** Versioned, deterministic spacing; decimal identities never pass through Number. */
export function flightInterval(mandate:string,sequence:bigint){
 let hash=2166136261;for(const c of `paper-airways-v2|${mandate}|${sequence}`)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 return BigInt(60+10*(hash%5));
}
/** A single lease owns the presentation hold; stale releases cannot free another incident. */
export class OfficeIncidentCoordinator {
 designEditing=false;
 private serial=0;private owner?:{kind:IncidentKind;id:number};private listeners=new Set<()=>void>();private endings=new Map<IncidentKind,(reason:IncidentEnd)=>void>();
 private heistCaptures=0;private capturedLease?:number;private flights=0n;private last=0n;private mandate='15';private nextFlight=30n;
 flightsAvailable=false;
 private raceWaiting=false;private raceYielded=false;
 requestRace(){this.raceWaiting=true;}
 cancelRace(){this.raceWaiting=false;this.raceYielded=false;}
 get active(){return !!this.owner;}
 get kind(){return this.owner?.kind;}
 get heistsRetired(){return this.heistCaptures>=scoringPolicy.heistCaptureLimit;}
 captureHeist(lease:number){
  if(this.owner?.kind!=='heist'||this.owner.id!==lease||this.capturedLease===lease)return false;
  this.capturedLease=lease;this.heistCaptures++;return true;
 }
 subscribe(listener:()=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 private notify(){for(const listener of this.listeners)listener();}
 register(kind:IncidentKind,end:(reason:IncidentEnd)=>void){this.endings.set(kind,end);}
 acquire(kind:IncidentKind){if(this.owner||this.designEditing)return;const id=++this.serial;this.owner={kind,id};this.notify();return id;}
 release(kind:IncidentKind,id:number){if(this.owner?.id!==id||this.owner.kind!==kind)return false;this.owner=undefined;this.notify();return true;}
 finish(reason:IncidentEnd='cancelled'){if(this.owner)this.endings.get(this.owner.kind)?.(reason);}
 begin(mandate='15'){this.finish();this.cancelRace();this.heistCaptures=0;this.capturedLease=undefined;this.flights=0n;this.last=0n;this.mandate=mandate;this.nextFlight=30n;this.flightsAvailable=false;}
 admits(kind:IncidentKind,ordinal:string){
  if(ordinal.trim()!==ordinal||!/^[1-9][0-9]*$/.test(ordinal)||this.active||this.designEditing)return false;
  const n=BigInt(ordinal);if(n-this.last<30n)return false;
  if(kind==='race')return this.raceWaiting&&(this.raceYielded||!this.flightsAvailable||n<this.nextFlight);
  if(this.raceWaiting&&this.raceYielded)return false;
  return kind==='flight'?ordinal.endsWith('0')&&n>=this.nextFlight:!this.heistsRetired&&(!this.flightsAvailable||n<this.nextFlight);
 }
 record(kind:IncidentKind,ordinal:string){
  this.last=BigInt(ordinal);
  if(kind==='race')this.cancelRace();else{if(this.raceWaiting)this.raceYielded=true;if(kind==='flight'){this.flights++;this.nextFlight=this.last+flightInterval(this.mandate,this.flights);}}
 }
}
