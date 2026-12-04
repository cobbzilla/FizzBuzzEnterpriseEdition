import {audioPolicy,type SoundEffect} from './sound-catalog.ts';
export const soundPreferenceKey='slopbuzz:sound:v1';
export interface SoundPreference {enabled:boolean;volume:number}
export function readSoundPreference(raw:string|null):SoundPreference {
 try{const value=JSON.parse(raw||'null');if(value&&typeof value.enabled==='boolean'&&typeof value.volume==='number'&&Number.isFinite(value.volume)&&value.volume>=0&&value.volume<=1)return {enabled:value.enabled,volume:value.volume};}catch{}
 return {enabled:true,volume:audioPolicy.defaultVolume};
}
/** Small, bounded admission ledger. Muted/hidden events are consumed, never queued for later. */
export class SoundAdmission {
 private seen=new Set<string>();private groups=new Map<string,number>();private routines:number[]=[];
 reset(){this.seen.clear();this.groups.clear();this.routines=[];}
 admit(effect:SoundEffect,now:number,key?:string,eligible=true):boolean {
  if(key){if(this.seen.has(key))return false;this.seen.add(key);while(this.seen.size>1024)this.seen.delete(this.seen.values().next().value!);}
  if(!eligible||!Number.isFinite(now))return false;
  if(effect.loop)return true; // The mixer owns a single loop; resumption needs no historical cooldown.
  const group=effect.priority<=1?effect.group:effect.id;
  if(now-(this.groups.get(group)??-Infinity)<effect.cooldownMs)return false;
  this.routines=this.routines.filter(t=>now-t<1000);
  if(effect.priority<=1&&this.routines.length>=audioPolicy.maxRoutinePerSecond)return false;
  this.groups.set(group,now);if(effect.priority<=1)this.routines.push(now);return true;
 }
 get retainedIdentities(){return this.seen.size;}
}
