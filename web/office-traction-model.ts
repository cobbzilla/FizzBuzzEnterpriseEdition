import {addresses,foundingEstate,type EstateLayout} from './office-layout.ts';
import {floorClear,floorLocal,type CustodialSnapshot} from './office-custodial-model.ts';
import type {OfficeDesign} from './office-design-model.ts';
import type {RoomId} from './office-content.ts';

export const tractionPolicy={cell:.15,width:.45,fullMs:120000,fadeMs:60000,lifetimeMs:180000} as const;
export type FloorPoint={x:number;z:number};
export type TractionTrophy='frictionless-leadership'|'controlled-slide'|'streamlined-procedure';
export type TractionCue='pad-lower'|'pad-lift'|'wheel-glide'|'wheel-grip-return'|'shoe-skid'|'cat-paw-scrabble'|'golf-slick-roll';
export interface TractionEvent {id:number;cue:TractionCue}
export interface TractionSaved {version:1;estate:string;floors:Record<string,string>;cells:[string,number][]}
export interface TractionDelta {set:[string,number][];removed:string[];estate?:string;floors?:Record<string,string>}
export const polishStrength=(polishedAt:number,now:number)=>Math.max(0,Math.min(1,(tractionPolicy.lifetimeMs-Math.max(0,now-polishedAt))/tractionPolicy.fadeMs));
const estateKey=(l:EstateLayout)=>l.seed+':'+l.edition;
const floorKeys=(l:EstateLayout,d?:OfficeDesign)=>Object.fromEntries(l.placements.map(p=>[p.room,(d?.[p.room]?.carpet||'default')]));

/** Finite spatial field, in room coordinates. Time is wall time, never simulation time. */
export class TractionCoordinator {
 private cells=new Map<string,number>();private pending=new Map<string,number>();private removed=new Set<string>();
 private layout:EstateLayout;private design?:OfficeDesign;private floors:Record<string,string>;private lastPrune=0;
 private drive=0;private area=new Set<string>();private previous?:FloorPoint;private enabled=false;
 private eventSerial=0;private events:TractionEvent[]=[];private cooldown=new Map<TractionCue,number>();
 private mask:(p:FloorPoint)=>boolean=()=>false;
 readonly now:()=>number;private trophy:(id:TractionTrophy)=>void;
 constructor(saved?:unknown,layout=foundingEstate,design?:OfficeDesign,now:()=>number=Date.now,trophy:(id:TractionTrophy)=>void=()=>{}){
  this.now=now;this.trophy=trophy;this.layout=layout;this.design=design;this.floors=floorKeys(layout,design);
  const s=saved as TractionSaved|undefined,t=now();
  if(s?.version===1&&Array.isArray(s.cells))for(const row of s.cells.slice(0,100000)){
   if(!Array.isArray(row)||row.length!==2)continue;const [key,at]=row;if(typeof key!=='string'||!Number.isFinite(at)||at>t||!polishStrength(at,t))continue;
   const room=key.split(':')[0];if(room==='c'?s.estate!==estateKey(layout):s.floors?.[room]!==this.floors[room])continue;
   const p=this.point(key);if(p&&this.inBounds(p))this.cells.set(key,at);
  }
 }
 bindMask(mask:(p:FloorPoint)=>boolean){this.mask=mask;}
 get active(){return this.cells.size>0;}
 get count(){return this.cells.size;}
 get cues(){return this.events;}
 cue(cue:TractionCue,gap=600){const now=this.now();if(now-(this.cooldown.get(cue)??-Infinity)<gap)return;this.cooldown.set(cue,now);this.events.push({id:++this.eventSerial,cue});this.events=this.events.slice(-16);}
 award(id:TractionTrophy){this.trophy(id);}
 private inBounds(p:FloorPoint){const b=this.layout.bounds;return p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ;}
 private address(p:FloorPoint){
  for(const r of this.layout.placements){const q=floorLocal(p,r);if(Math.abs(q.x)<3.5&&Math.abs(q.z)<3)return {room:r.room,p:q};}
  return {room:'c',p};
 }
 private key(p:FloorPoint){const a=this.address(p);return a.room+':'+Math.floor(a.p.x/tractionPolicy.cell)+':'+Math.floor(a.p.z/tractionPolicy.cell);}
 point(key:string):FloorPoint|undefined{
  const [room,x,z,...extra]=key.split(':');if(extra.length||!/^(-?\d+)$/.test(x||'')||!/^(-?\d+)$/.test(z||''))return;
  const p={x:(Number(x)+.5)*tractionPolicy.cell,z:(Number(z)+.5)*tractionPolicy.cell};if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return;
  if(room==='c')return p;if(!this.layout.placements.some(r=>r.room===room))return;
  return addresses(this.layout).local(room as RoomId,{...p,y:0});
 }
 strength(p:FloorPoint){const at=this.cells.get(this.key(p));return at===undefined||!floorClear(p,.035,this.layout,this.design)||this.mask(p)?0:polishStrength(at,this.now());}
 golfMultiplier(p:FloorPoint,material:string){return material==='sand'?1:1-this.strength(p)*(material==='felt'?.35:.5);}
 environment(layout:EstateLayout,design?:OfficeDesign){
  const floors=floorKeys(layout,design),moved=estateKey(layout)!==estateKey(this.layout);
  for(const key of this.cells.keys()){const room=key.split(':')[0];if(room==='c'?moved:floors[room]!==this.floors[room])this.remove(key);}
  this.layout=layout;this.design=design;this.floors=floors;if(moved)this.previous=undefined;
 }
 private remove(key:string){this.cells.delete(key);this.pending.delete(key);this.removed.add(key);}
 expire(){const now=this.now();if(now-this.lastPrune<1000)return;this.lastPrune=now;for(const [key,at]of this.cells)if(!polishStrength(at,now))this.remove(key);}
 /** A swept rear pad follows actual motion only. Caller performs vacuum cleanup first. */
 follow(robot:CustodialSnapshot|undefined,allow:boolean){
  this.expire();const d=robot?.drive,on=!!d?.polishing&&allow;
  if(on!==this.enabled){this.cue(on?'pad-lower':'pad-lift',0);this.enabled=on;}
  if(d?.id!==this.drive){this.drive=d?.id||0;this.area.clear();this.previous=undefined;}
  const p=d?{x:d.pose.x-Math.sin(d.pose.yaw)*.24,z:d.pose.z-Math.cos(d.pose.yaw)*.24}:undefined,a=this.previous;this.previous=p;
  if(!d||!on||!d.moving||!p||!a||Math.hypot(p.x-a.x,p.z-a.z)>1)return;
  // Pure rotation does not spread polish: require chassis displacement upstream.
  const length=Math.hypot(p.x-a.x,p.z-a.z),steps=Math.max(1,Math.ceil(length/.04)),now=this.now(),cx=Math.cos(d.pose.yaw),cz=-Math.sin(d.pose.yaw);
  for(let i=0;i<=steps;i++)for(let side=-.225;side<=.226;side+=.045){
   const q={x:a.x+(p.x-a.x)*i/steps+cx*side,z:a.z+(p.z-a.z)*i/steps+cz*side};if(!this.inBounds(q)||!floorClear(q,.035,this.layout,this.design)||this.mask(q))continue;
   const key=this.key(q),center=this.point(key)!;if(!floorClear(center,.035,this.layout,this.design)||this.mask(center))continue;
   this.cells.set(key,now);this.pending.set(key,now);this.removed.delete(key);this.area.add(key);
  }
  if(this.area.size*tractionPolicy.cell**2>=10)this.award('frictionless-leadership');
 }
 drain():TractionDelta{const d={set:[...this.pending],removed:[...this.removed],estate:estateKey(this.layout),floors:{...this.floors}};this.pending.clear();this.removed.clear();return d;}
 saved():TractionSaved{this.expire();return {version:1,estate:estateKey(this.layout),floors:{...this.floors},cells:[...this.cells]};}
}

/** Double chevrons mark only coated parts of the direction/first-bank preview. */
export function tractionChevrons(path:readonly FloorPoint[],surface?:{strength:(p:FloorPoint)=>number}){
 const result:{x:number;z:number;yaw:number}[]=[];if(!surface)return result;
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],length=Math.hypot(b.x-a.x,b.z-a.z),yaw=Math.atan2(b.x-a.x,b.z-a.z);
  for(let d=.25;d<length&&result.length<24;d+=.38){const p={x:a.x+(b.x-a.x)*d/length,z:a.z+(b.z-a.z)*d/length};if(surface.strength(p)>.05)result.push({...p,yaw});}
 }return result;
}
