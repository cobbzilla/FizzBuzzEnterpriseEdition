import {addresses,foundingEstate,layoutToken,type EstateLayout} from './office-layout.ts';
import {floorClear,floorLocal,floorRoom,sweptDistance,custodialPolicy} from './office-custodial-model.ts';
import type {RoomId} from './office-content.ts';
import type {OfficeDesign} from './office-design-model.ts';

export interface FloorPoint {x:number;z:number}
export type MessKind='defecation'|'hairball';
export interface FelineMess extends FloorPoint {id:number;room:RoomId;kind:MessKind;visit:number}
export interface WorldMess extends FelineMess {world:FloorPoint}
export interface MessDelta {revision:number;added:FelineMess[];removed:number[]}
export const messRadius=.16;
const cellSize=.6,cell=(v:number)=>Math.floor(v/cellSize),distance=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const key=(x:number,z:number)=>x+':'+z;

/** Persistent records are room-local. The spatial index is transient and changes only with geometry. */
export class FelineFloor {
 private records=new Map<number,FelineMess>();private worlds=new Map<number,WorldMess>();private cells=new Map<string,Set<number>>();
 private layout:EstateLayout;private design?:OfficeDesign;private geometry='';private nodes=new Map<string,FloorPoint>();private reachable?:FloorPoint[];
 private changes:MessDelta={revision:0,added:[],removed:[]};revision=0;
 constructor(saved:unknown=undefined,layout=foundingEstate,design?:OfficeDesign){this.layout=layout;this.design=design;
  if(Array.isArray(saved))for(const v of saved){if(!v||!Number.isSafeInteger(v.id)||v.id<1||!Number.isSafeInteger(v.visit)||!['defecation','hairball'].includes(v.kind)||![v.x,v.z].every(Number.isFinite)||Math.abs(v.x)>50||Math.abs(v.z)>50||!layout.placements.some(p=>p.room===v.room)||this.records.has(v.id))continue;const record={id:v.id,visit:v.visit,kind:v.kind,room:v.room,x:v.x,z:v.z} as FelineMess;this.records.set(record.id,Object.freeze(record));}
  this.environment(layout,design,true);
 }
 get size(){return this.records.size;}
 has(id:number){return this.records.has(id);}
 values(){return this.records.values();}
 all(){return [...this.records.values()];}
 worldValues(){return this.worlds.values();}
 get(id:number){return this.worlds.get(id);}
 private index(record:FelineMess){const world=addresses(this.layout).local(record.room,{x:record.x,y:0,z:record.z}),entry={...record,world:{x:world.x,z:world.z}};this.worlds.set(record.id,entry);const k=key(cell(world.x),cell(world.z));let set=this.cells.get(k);if(!set)this.cells.set(k,set=new Set());set.add(record.id);}
 environment(layout:EstateLayout,design?:OfficeDesign,force=false){const identity=layoutToken(layout);if(force||identity!==this.geometry){this.layout=layout;this.worlds.clear();this.cells.clear();for(const r of this.records.values())this.index(r);this.revision++;}if(force||identity!==this.geometry||this.design!==design){this.reachable=undefined;this.nodes.clear();}this.geometry=identity;this.design=design;}
 query(a:FloorPoint,b=a,radius=messRadius){const result:WorldMess[]=[];for(let x=cell(Math.min(a.x,b.x)-radius);x<=cell(Math.max(a.x,b.x)+radius);x++)for(let z=cell(Math.min(a.z,b.z)-radius);z<=cell(Math.max(a.z,b.z)+radius);z++)for(const id of this.cells.get(key(x,z))||[]){const m=this.worlds.get(id)!;if(sweptDistance(m.world,a,b)<=radius)result.push(m);}return result;}
 add(record:FelineMess){if(this.records.has(record.id))return false;const world=addresses(this.layout).local(record.room,{...record,y:0});if(this.query(world,world,messRadius*2+.02).length)return false;const r=Object.freeze({...record});this.records.set(r.id,r);this.index(r);this.changes.added.push(r);this.revision++;return true;}
 remove(id:number){const entry=this.worlds.get(id);if(!entry)return false;this.records.delete(id);this.worlds.delete(id);const k=key(cell(entry.world.x),cell(entry.world.z)),set=this.cells.get(k);set?.delete(id);if(!set?.size)this.cells.delete(k);this.changes.removed.push(id);this.revision++;return true;}
 drain():MessDelta{const delta={...this.changes,revision:this.revision};this.changes={revision:this.revision,added:[],removed:[]};return delta;}
 /** Flood-fill once per floor plan. Every candidate admits the whole Roomba, including its approach. */
 private navigable(){
  if(this.reachable)return this.reachable;
  const spacing=.32,{bounds}=this.layout,valid=new Map<string,FloorPoint>();
  for(let ix=Math.ceil(bounds.minX/spacing);ix<=Math.floor(bounds.maxX/spacing);ix++)for(let iz=Math.ceil(bounds.minZ/spacing);iz<=Math.floor(bounds.maxZ/spacing);iz++){const p={x:ix*spacing,z:iz*spacing};if(floorClear(p,custodialPolicy.radius,this.layout,this.design))valid.set(key(ix,iz),p);}
  const start=addresses(this.layout).local('reception',{x:0,y:0,z:1.6}),nearest=[...valid.entries()].sort((a,b)=>distance(a[1],start)-distance(b[1],start))[0];
  const queue=nearest?[nearest[0]]:[],seen=new Set(queue);for(let i=0;i<queue.length;i++){const k=queue[i],p=valid.get(k)!,[x,z]=k.split(':').map(Number);for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const n=key(x+dx,z+dz),next=valid.get(n);if(!next||seen.has(n)||!floorClear({x:(p.x+next.x)/2,z:(p.z+next.z)/2},custodialPolicy.radius,this.layout,this.design))continue;seen.add(n);queue.push(n);}}
  this.nodes=new Map(queue.map(k=>[k,valid.get(k)!]));this.reachable=[...this.nodes.values()];return this.reachable;
 }
 nearestOpen(preferred:FloorPoint){const options=this.navigable().slice().sort((a,b)=>distance(a,preferred)-distance(b,preferred));for(const p of options){const room=floorRoom(p,this.layout);if(room&&!this.query(p,p,messRadius*2+.02).length)return {room,...floorLocal(p,addresses(this.layout).placement(room)),world:p};}return undefined;}
 preferred(room:RoomId,choice:number){const sites=[{x:2.2,z:.25},{x:-2.6,z:2.05},{x:2.6,z:2.05},{x:0,z:0},{x:.53,z:-.95},{x:-2.35,z:-1.6},{x:2.35,z:-1.6},{x:0,z:1.35}],plants=(this.design?.[room].items||[]).filter(i=>i.slot==='plant').map(p=>({x:p.x-.55,z:p.z}));const options=[...sites,...plants],p=options[Math.floor(choice*options.length)%options.length];return addresses(this.layout).local(room,{...p,y:0});}
 /** A short grid path also supplies a real reachability/duration estimate for passenger trips. */
 path(from:FloorPoint,to:FloorPoint){const points=this.navigable();if(!points.length)return[];const nearest=(p:FloorPoint)=>points.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b),a=nearest(from),b=nearest(to),k=(p:FloorPoint)=>key(Math.round(p.x/.32),Math.round(p.z/.32)),start=k(a),end=k(b),queue=[start],parent=new Map<string,string|undefined>([[start,undefined]]);
  for(let i=0;i<queue.length&&!parent.has(end);i++){const current=queue[i],[x,z]=current.split(':').map(Number);for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const next=key(x+dx,z+dz);if(this.nodes.has(next)&&!parent.has(next)){parent.set(next,current);queue.push(next);}}}
  if(!parent.has(end))return[];const result:FloorPoint[]=[];for(let p:string|undefined=end;p!==undefined;p=parent.get(p))result.push(this.nodes.get(p)!);return result.reverse();
 }
}

interface Crossing {id:number;at:number;delay:number;key:string}
/** Travel advances in presentation units; mess debt is paid in real active milliseconds. */
export class TabletMessTravel {
 elapsed=0;private version=-1;private crossings:Crossing[]=[];private seen=new Set<string>();private debt?:{id:number;ms:number};
 private floor:FelineFloor;private path:readonly FloorPoint[];private arrival:number;private duration:number;
 constructor(floor:FelineFloor,path:readonly FloorPoint[],arrival:number,duration:number){this.floor=floor;this.path=path;this.arrival=arrival;this.duration=duration;}
 route(path:readonly FloorPoint[],arrival=this.arrival,duration=this.duration){if(path!==this.path||arrival!==this.arrival){this.path=path;this.arrival=arrival;this.duration=duration;this.version=-1;}}
 private refresh(){if(this.version===this.floor.revision)return;this.version=this.floor.revision;this.crossings=[];let length=0;for(let i=1;i<this.path.length;i++)length+=distance(this.path[i-1],this.path[i]);if(!length||!this.arrival)return;
  let offset=0;const exits=new Map<number,number>();for(let i=1;i<this.path.length;i++){const a=this.path[i-1],b=this.path[i],segment=distance(a,b);if(!segment)continue;const vx=(b.x-a.x)/segment,vz=(b.z-a.z)/segment;
   for(const m of this.floor.query(a,b,messRadius)){const dx=m.world.x-a.x,dz=m.world.z-a.z,projection=dx*vx+dz*vz,perp=dx*dx+dz*dz-projection*projection,half=Math.sqrt(Math.max(0,messRadius*messRadius-perp)),entry=offset+Math.max(0,projection-half),exit=offset+Math.min(segment,projection+half),prior=exits.get(m.id);exits.set(m.id,exit);if(prior!==undefined&&entry<=prior+.00001)continue;const at=entry/length*this.arrival,key=m.id+':'+Math.round(entry*10000);if(at+1e-7<this.elapsed||this.seen.has(key))continue;this.crossings.push({id:m.id,at,delay:m.kind==='defecation'?150:75,key});}offset+=segment;
  }this.crossings.sort((a,b)=>a.at-b.at);
 }
 advance(ms:number,rate:number){this.refresh();if(rate<=0)return this.elapsed;let time=Math.max(0,ms);if(!Number.isFinite(rate))rate=12;
  while(time>1e-8&&this.elapsed<this.duration){if(this.debt){if(!this.floor.has(this.debt.id))this.debt=undefined;else{const spent=Math.min(time,this.debt.ms);time-=spent;this.debt.ms-=spent;if(this.debt.ms>1e-8)break;this.debt=undefined;}}
   const next=this.crossings.find(c=>!this.seen.has(c.key)&&c.at>=this.elapsed-1e-7);const target=next?.at??this.duration,needed=Math.max(0,target-this.elapsed)/rate;
   if(needed>time){this.elapsed=Math.min(this.duration,this.elapsed+time*rate);break;}this.elapsed=target;time-=needed;if(next){this.seen.add(next.key);this.debt={id:next.id,ms:next.delay};}else break;
  }return this.elapsed;
 }
 get remainingDelay(){return this.debt&&this.floor.has(this.debt.id)?this.debt.ms:0;}
}
