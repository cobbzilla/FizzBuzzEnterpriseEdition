import {isHallway,messWorld,type MessPlace} from './office-mess-address.ts';
import {MessNavigation} from './office-mess-navigation.ts';
import {officeGolfSolids,solidClear} from './office-putting-geometry.ts';
import {addresses,foundingEstate,layoutToken,type EstateLayout} from './office-layout.ts';
import {floorClear,floorLocal,floorRoom,sweptDistance,custodialPolicy} from './office-custodial-model.ts';
import type {RoomId} from './office-content.ts';
import type {OfficeDesign} from './office-design-model.ts';

export interface FloorPoint {x:number;z:number}
export type MessKind='defecation'|'hairball'|'vomit';
export interface FelineMess extends FloorPoint {id:number;room:MessPlace;kind:MessKind;visit:number}
export interface MessSite extends FloorPoint {room:MessPlace;world:FloorPoint}
export interface WorldMess extends FelineMess {world:FloorPoint}
export interface MessDelta {revision:number;added:FelineMess[];removed:number[]}
export const messRadius=.16;
const cellSize=.6,cell=(v:number)=>Math.floor(v/cellSize),distance=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const key=(x:number,z:number)=>x+':'+z;

/** Persistent records are room- or hallway-local. The spatial index is transient and changes only with geometry. */
export class FelineFloor {
 private records=new Map<number,FelineMess>();private worlds=new Map<number,WorldMess>();private cells=new Map<string,Set<number>>();
 private layout:EstateLayout;private design?:OfficeDesign;private geometry='';private nodes=new Map<string,FloorPoint>();private reachable?:FloorPoint[];
 private navigation=new Map<number,MessNavigation>();
 private changes:MessDelta={revision:0,added:[],removed:[]};revision=0;
 constructor(saved:unknown=undefined,layout=foundingEstate,design?:OfficeDesign){this.layout=layout;this.design=design;
  if(Array.isArray(saved))for(const v of saved){if(!v||!Number.isSafeInteger(v.id)||v.id<1||!Number.isSafeInteger(v.visit)||!['defecation','hairball','vomit'].includes(v.kind)||![v.x,v.z].every(Number.isFinite)||Math.abs(v.x)>50||Math.abs(v.z)>50||!(isHallway(v.room)?Math.abs(v.x)<=.06&&Math.abs(v.z)<=2.2:layout.placements.some(p=>p.room===v.room))||this.records.has(v.id))continue;const record={id:v.id,visit:v.visit,kind:v.kind,room:v.room,x:v.x,z:v.z} as FelineMess;this.records.set(record.id,Object.freeze(record));}
  this.environment(layout,design,true);
 }
 get estate(){return this.layout;}
 get size(){return this.records.size;}
 has(id:number){return this.records.has(id);}
 values(){return this.records.values();}
 all(){return [...this.records.values()];}
 worldValues(){return this.worlds.values();}
 get(id:number){return this.worlds.get(id);}
 private index(record:FelineMess){const world=messWorld(record,this.layout),entry={...record,world:{x:world.x,z:world.z}};this.worlds.set(record.id,entry);const k=key(cell(world.x),cell(world.z));let set=this.cells.get(k);if(!set)this.cells.set(k,set=new Set());set.add(record.id);}
 environment(layout:EstateLayout,design?:OfficeDesign,force=false){const identity=layoutToken(layout);if(force||identity!==this.geometry){this.layout=layout;this.worlds.clear();this.cells.clear();for(const r of this.records.values())this.index(r);this.revision++;}if(force||identity!==this.geometry||this.design!==design){if(this.design!==design&&identity===this.geometry&&!force)this.revision++;this.reachable=undefined;this.nodes.clear();this.navigation.clear();}this.geometry=identity;this.design=design;}
 query(a:FloorPoint,b=a,radius=messRadius){const result:WorldMess[]=[];for(let x=cell(Math.min(a.x,b.x)-radius);x<=cell(Math.max(a.x,b.x)+radius);x++)for(let z=cell(Math.min(a.z,b.z)-radius);z<=cell(Math.max(a.z,b.z)+radius);z++)for(const id of this.cells.get(key(x,z))||[]){const m=this.worlds.get(id)!;if(sweptDistance(m.world,a,b)<=radius)result.push(m);}return result;}
 add(record:FelineMess){if(this.records.has(record.id)||isHallway(record.room)&&(Math.abs(record.x)>.06||Math.abs(record.z)>2.2))return false;const world=messWorld(record,this.layout);if(this.query(world,world,messRadius*2+.02).length)return false;const r=Object.freeze({...record});this.records.set(r.id,r);this.index(r);this.changes.added.push(r);this.revision++;return true;}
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
 nearestOpen(preferred:FloorPoint,avoid?:FloorPoint){const options=this.navigable().slice().sort((a,b)=>distance(a,preferred)-distance(b,preferred));for(const p of options){const room=floorRoom(p,this.layout);if(room&&(!avoid||distance(p,avoid)>.43)&&!this.query(p,p,messRadius*2+.02).length)return {room,...floorLocal(p,addresses(this.layout).placement(room)),world:p};}return undefined;}
 preferred(room:RoomId,choice:number){const sites=[{x:2.2,z:.25},{x:-2.6,z:2.05},{x:2.6,z:2.05},{x:0,z:0},{x:.53,z:-.95},{x:-2.35,z:-1.6},{x:2.35,z:-1.6},{x:0,z:1.35}],plants=(this.design?.[room].items||[]).filter(i=>i.slot==='plant').map(p=>({x:p.x-.55,z:p.z}));const options=[...sites,...plants],p=options[Math.floor(choice*options.length)%options.length];return addresses(this.layout).local(room,{...p,y:0});}
 /** The probability map uses actual furnishing positions; existing messes attract new deposits most strongly. */
 placementWeight(room:RoomId,p:FloorPoint){
  const placement=addresses(this.layout).placement(room),local=floorLocal(p,placement);
  let weight=.005;
  if(Math.abs(local.x)<1.05&&Math.abs(local.z)<.65)weight=8;
  const corner=Math.min(...[-2.65,2.65].flatMap(x=>[-2.2,2.2].map(z=>Math.hypot(local.x-x,local.z-z))));
  weight+=4*Math.exp(-corner*corner/.3);
  for(const solid of officeGolfSolids(room,placement.partition,this.design)){
   if(/wall|partition|skirting/.test(solid.name))continue;
   if(!solidClear(solid,local,.7))weight=Math.max(weight,/plant/.test(solid.name)?12:8);
  }
  for(const mess of this.query(p,p,1.1))if(mess.room===room){const d=distance(p,mess.world);weight=Math.max(weight,80*Math.exp(-Math.pow((d-.42)/.45,2)));}
  return weight;
 }
 depositSite(room:MessPlace,choice:number):MessSite|undefined{
  if(isHallway(room)){
   const options:MessSite[]=[];for(let i=0;i<25;i++){const p={room,x:0,z:-1.92+i*.16},world=messWorld(p,this.layout);if(floorClear(world,custodialPolicy.radius,this.layout,this.design)&&!this.query(world,world,messRadius*2+.02).length)options.push({...p,world});}
   return options[Math.min(options.length-1,Math.floor(Math.max(0,choice)*options.length))];
  }
  const options=this.navigable().filter(p=>floorRoom(p,this.layout)===room&&!this.query(p,p,messRadius*2+.02).length);
  const weights=options.map(p=>this.placementWeight(room,p));let ticket=Math.max(0,Math.min(.999999999,choice))*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<options.length;i++){ticket-=weights[i];if(ticket<=0){const p=options[i];return {room,...floorLocal(p,addresses(this.layout).placement(room)),world:p};}}
 }
 clear(a:FloorPoint,b=a,radius=.18){return !this.query(a,b,messRadius+radius+.015).length;}
 /** New paths and every movement segment treat piles as solid obstacles. */
 path(from:FloorPoint,to:FloorPoint,radius:number=custodialPolicy.radius,legacy:readonly FloorPoint[]=[]):FloorPoint[]{
  let navigation=this.navigation.get(radius);if(!navigation){navigation=new MessNavigation(this.layout,this.design,radius);this.navigation.set(radius,navigation);}
  return navigation.path(from,to,(a,b)=>this.clear(a,b,radius),legacy);
 }

}

/** Authoritative movement follows detours; a blocked route consumes no production time. */
export class TabletMessTravel {
 elapsed=0;blocked=false;position:FloorPoint;private version=-1;private planned:FloorPoint[]=[];private cursor=1;private distance=0;
 private floor:FelineFloor;private path:readonly FloorPoint[];private arrival:number;private duration:number;private layout:EstateLayout;
 constructor(floor:FelineFloor,path:readonly FloorPoint[],arrival:number,duration:number){this.floor=floor;this.layout=floor.estate;this.path=path;this.arrival=arrival;this.duration=duration;this.position={...(path[0]||{x:0,z:0})};this.measure();}
 private measure(){this.distance=this.path.reduce((n,p,i)=>n+(i?distance(this.path[i-1],p):0),0);}
 route(path:readonly FloorPoint[],arrival=this.arrival,duration=this.duration){if(path!==this.path){if(this.layout!==this.floor.estate){const room=floorRoom(this.position,this.layout);if(room){const local=floorLocal(this.position,addresses(this.layout).placement(room)),p=addresses(this.floor.estate).local(room,{...local,y:0});this.position={x:p.x,z:p.z};}else if(path[0]&&this.path[0])this.position={x:this.position.x+path[0].x-this.path[0].x,z:this.position.z+path[0].z-this.path[0].z};this.layout=this.floor.estate;}this.path=path;this.version=-1;this.measure();}this.arrival=arrival;this.duration=duration;}
 private refresh(){
  if(this.version===this.floor.revision)return;this.version=this.floor.revision;
  const target=this.path.at(-1)||this.position;
  let nearest=0,best=Infinity;for(let i=1;i<this.path.length;i++){const d=sweptDistance(this.position,this.path[i-1],this.path[i]);if(d<best){best=d;nearest=i-1;}}
  const remaining=[this.position,...this.path.slice(nearest+1)];
  this.planned=remaining.every((p,i)=>this.floor.clear(i?remaining[i-1]:p,p,.2))?remaining.map(p=>({...p})):this.floor.path(this.position,target,.2,remaining);
  this.cursor=1;this.blocked=this.planned.length===0;
 }
 advance(ms:number,rate:number){
  if(rate<=0||ms<=0)return this.elapsed;if(!Number.isFinite(rate))rate=12;
  if(this.elapsed>=this.arrival||!this.distance||!this.arrival){this.elapsed=Math.min(this.duration,this.elapsed+ms*rate);return this.elapsed;}
  this.refresh();if(this.blocked)return this.elapsed;
  const speed=this.distance/this.arrival;const frameStart={...this.position};let budget=ms*rate,move=budget*speed;
  while(move>0&&this.cursor<this.planned.length){const next=this.planned[this.cursor],d=distance(this.position,next);if(d<1e-8){this.cursor++;continue;}const used=Math.min(move,d);const proposed={x:this.position.x+(next.x-this.position.x)*used/d,z:this.position.z+(next.z-this.position.z)*used/d};if(!this.floor.clear(frameStart,proposed,.2))break;this.position=proposed;move-=used;budget-=used/speed;if(used>=d-1e-8)this.cursor++;}
  this.elapsed=this.cursor===this.planned.length?Math.min(this.duration,this.arrival+Math.max(0,budget)):Math.min(this.arrival-.001,this.elapsed+ms*rate);
  return this.elapsed;
 }
}
