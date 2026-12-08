import {rooms,type RoomId} from './office-content.ts';
import {designCategories,designItem,itemsFor,designPresets,type DesignCategory,type DecorationSlot} from './office-design-catalog.ts';
export const designVersion='decor-v1';
export const decorationSlots:readonly DecorationSlot[]=['poster','plant','object'];
export interface DecorationPlacement {position:0|1;rotation:0|1|2|3}
export interface RoomDesign {finish:string;carpet:string;poster:string;plant:string;object:string;placement:Record<DecorationSlot,DecorationPlacement>}
export type OfficeDesign=Record<RoomId,RoomDesign>;
export const emptyRoom=():RoomDesign=>({finish:'',carpet:'',poster:'',plant:'',object:'',placement:{poster:{position:0,rotation:0},plant:{position:0,rotation:0},object:{position:0,rotation:0}}});
export const originalDesign=():OfficeDesign=>Object.fromEntries(rooms.map(room=>[room.id,emptyRoom()])) as OfficeDesign;
export const cloneDesign=(design:OfficeDesign):OfficeDesign=>structuredClone(design);
const record=(value:unknown):Record<string,unknown>=>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Facilities expected a design record.');return value as Record<string,unknown>;};
export function readDesign(value:unknown):OfficeDesign {
 const input=record(value),out=originalDesign();
 if(Object.keys(input).length!==rooms.length)throw Error('The design must account for all eight departments.');
 for(const {id}of rooms){const room=record(input[id]);if(Object.keys(room).length!==6)throw Error('The department has an unfamiliar design category.');
  for(const category of designCategories){const chosen=room[category];if(typeof chosen!=='string'||chosen!==''&&!designItem(category,chosen))throw Error('The design contains an unfamiliar furnishing.');out[id][category]=chosen;}
  const placement=record(room.placement);if(Object.keys(placement).length!==3)throw Error('The placement plan is incomplete.');
  for(const slot of decorationSlots){const p=record(placement[slot]);if(Object.keys(p).length!==2||![0,1].includes(p.position as number)||![0,1,2,3].includes(p.rotation as number))throw Error('Facilities cannot place that object safely.');out[id].placement[slot]={position:p.position as 0|1,rotation:p.rotation as 0|1|2|3};}
 }return out;
}
/** Fixed, small IDs: no arbitrary URLs, scene coordinates, HTML or uploaded images. */
export function designToken(design:OfficeDesign){const d=readDesign(design);return designVersion+'.'+rooms.map(({id})=>{const r=d[id];return [...designCategories.map(c=>r[c]?itemsFor(c).findIndex(i=>i.id===r[c])+1:0),...decorationSlots.flatMap(s=>[r.placement[s].position,r.placement[s].rotation])].map(n=>n.toString(36)).join('');}).join('');}
export function parseDesignToken(token:string):OfficeDesign {
 if(!/^decor-v1\.[0-9a-z]{88}$/.test(token))throw Error('This decorating charter is malformed or from an unfamiliar edition.');
 const out=originalDesign(),body=token.slice(9);
 for(const [index,{id}]of rooms.entries()){const codes=[...body.slice(index*11,index*11+11)].map(c=>parseInt(c,36));for(const [i,c]of designCategories.entries()){if(codes[i]>itemsFor(c).length)throw Error('The charter requests an unknown furnishing.');out[id][c]=codes[i]?itemsFor(c)[codes[i]-1].id:'';}
  for(const [i,s]of decorationSlots.entries())out[id].placement[s]={position:codes[5+i*2] as 0|1,rotation:codes[6+i*2] as 0|1|2|3};
 }return readDesign(out);
}
export const sameDesign=(a:OfficeDesign,b:OfficeDesign)=>designToken(a)===designToken(b);
export function presetRoom(id:string):RoomDesign{const p=designPresets.find(p=>p.id===id);if(!p)throw Error('Unknown consultant portfolio.');const r=emptyRoom();for(const [i,c]of designCategories.entries())r[c]=p.items[i];return r;}
export function consultantDesign(seed:string):OfficeDesign {
 if(!seed||seed.length>100)throw Error('The consultant requires a short reference.');let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const next=(max:number)=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h%max;},out=originalDesign();
 for(const {id}of rooms){for(const c of designCategories)out[id][c]=itemsFor(c)[next(itemsFor(c).length)].id;for(const s of decorationSlots)out[id].placement[s]={position:next(2) as 0|1,rotation:next(4) as 0|1|2|3};}return out;
}
export function appraisal(room:RoomDesign){
 const count=designCategories.filter(c=>room[c]).length;
 if(!count)return 'The original room is coping with the unsettling adequacy of its furnishings.';
 if(room.finish==='burgundy'&&['stapler','trophy'].includes(room.object))return 'Exceptional executive presence. The desk accessory now outranks its operator.';
 if(room.plant==='plastic')return 'Another quarter of zero organic growth. The evergreen forecast has been renewed.';
 if(room.poster==='wellness'&&room.object==='button')return 'Relaxation has been declared an emergency. Please remain urgently calm.';
 if(room.object==='duck')return 'The department now has an independent advisor. All decisions remain subject to quack review.';
 if(room.carpet==='green'&&room.plant)return 'Facilities has reclassified the room as a growth opportunity with carpet.';
 return `${count*3} approval forms justified ${count} aesthetic decisions. No meetings were avoided.`;
}
export interface DesignHistoryRecord {present:OfficeDesign;past:OfficeDesign[];future:OfficeDesign[]}
export class DesignHistory {
 present:OfficeDesign;past:OfficeDesign[]=[];future:OfficeDesign[]=[];
 constructor(design=originalDesign()){this.present=readDesign(design);}
 change(design:OfficeDesign){const next=readDesign(design);if(sameDesign(next,this.present))return false;this.past.push(cloneDesign(this.present));this.past=this.past.slice(-30);this.present=next;this.future=[];return true;}
 undo(){const previous=this.past.pop();if(!previous)return;this.future.push(this.present);this.present=previous;}
 redo(){const next=this.future.pop();if(!next)return;this.past.push(this.present);this.present=next;}
 serialize():DesignHistoryRecord{return {present:cloneDesign(this.present),past:this.past.map(cloneDesign),future:this.future.map(cloneDesign)};}
 static restore(value:unknown){const r=record(value);if(!Array.isArray(r.past)||!Array.isArray(r.future)||r.past.length+r.future.length>30)throw Error('The design history exceeds its filing cabinet.');const h=new DesignHistory(readDesign(r.present));h.past=r.past.map(readDesign);h.future=r.future.map(readDesign);return h;}
}
/** Anchors are relative to a department, never to its current world address. */
export const decorationPositions={poster:[{x:-.85,y:1.25,z:-2.5},{x:.85,y:1.25,z:-2.5}],plant:[{x:-2.78,y:0,z:.35},{x:2.78,y:0,z:1}],object:[{x:-.12,y:.92,z:-.23},{x:-.12,y:.92,z:.28}]} as const;
export interface DesignEditing {room:RoomId;slot:DecorationSlot|undefined}
export interface DesignReaction {room:RoomId;slot:DecorationSlot;serial:number}
