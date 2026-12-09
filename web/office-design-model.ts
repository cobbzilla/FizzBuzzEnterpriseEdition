import {rooms,type RoomId} from './office-content.ts';
import {designItem,itemsFor,designPresets,type DecorationSlot} from './office-design-catalog.ts';
export const designVersion='decor-v2',maxFurnishings=8;
export const decorationSlots:readonly DecorationSlot[]=['poster','plant','object'];
export interface DecorationPose {x:number;z:number;rotation:number}
export interface DecorationInstance extends DecorationPose {id:number;slot:DecorationSlot;item:string}
export interface RoomDesign {finish:string;carpet:string;items:DecorationInstance[]}
export type OfficeDesign=Record<RoomId,RoomDesign>;
export const emptyRoom=():RoomDesign=>({finish:'',carpet:'',items:[]});
export const originalDesign=():OfficeDesign=>Object.fromEntries(rooms.map(room=>[room.id,emptyRoom()])) as OfficeDesign;
export const cloneDesign=(design:OfficeDesign):OfficeDesign=>structuredClone(design);
/** Retained to translate the first edition without changing its appearance. */
export const decorationPositions={poster:[{x:-.85,y:1.25,z:-2.5},{x:.85,y:1.25,z:-2.5}],plant:[{x:-2.78,y:0,z:.35},{x:2.78,y:0,z:1}],object:[{x:-.12,y:.92,z:-.23},{x:-.12,y:.92,z:.28}]} as const;
export const decorationHeight=(slot:DecorationSlot)=>slot==='object'?.92:slot==='poster'?1.25:0;
const record=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Expected an office design.');return v as Record<string,unknown>;};
const catalogue=(slot:string,id:unknown)=>{if(typeof id!=='string'||id!==''&&!designItem(slot as DecorationSlot,id))throw Error('Unknown furnishing.');return id;};
export const quantize=(n:number)=>Math.round(n*100)/100;
export function readDesign(value:unknown):OfficeDesign {
 const input=record(value),out=originalDesign();if(Object.keys(input).length!==rooms.length)throw Error('Expected all eight departments.');
 for(const {id}of rooms){
  const r=record(input[id]),next=out[id];next.finish=catalogue('finish',r.finish);next.carpet=catalogue('carpet',r.carpet);
  if(!('items'in r)){
   if(Object.keys(r).length!==6)throw Error('Unfamiliar legacy design.');const placements=record(r.placement);if(Object.keys(placements).length!==3)throw Error('Incomplete placement.');
   for(const [index,slot]of decorationSlots.entries()){const item=catalogue(slot,r[slot]),p=record(placements[slot]);if(Object.keys(p).length!==2||![0,1].includes(p.position as number)||![0,1,2,3].includes(p.rotation as number))throw Error('Invalid legacy position.');if(item){const anchor=decorationPositions[slot][p.position as 0|1];next.items.push({id:index+1,slot,item,x:anchor.x,z:anchor.z,rotation:Number(p.rotation)*6});}}
  }else{
   if(Object.keys(r).length!==3||!Array.isArray(r.items)||r.items.length>maxFurnishings)throw Error('The room contains too many furnishings.');const ids=new Set<number>();
   for(const raw of r.items){const i=record(raw);if(Object.keys(i).length!==6||!Number.isInteger(i.id)||Number(i.id)<1||Number(i.id)>46655||ids.has(Number(i.id))||!decorationSlots.includes(i.slot as DecorationSlot))throw Error('Invalid furnishing identity.');
    if(typeof i.x!=='number'||typeof i.z!=='number'||!Number.isFinite(i.x)||!Number.isFinite(i.z)||Math.abs(i.x)>3.2||Math.abs(i.z)>3||!Number.isInteger(i.rotation)||Number(i.rotation)<0||Number(i.rotation)>23)throw Error('Invalid furnishing placement.');
    const item=catalogue(String(i.slot),i.item);if(!item)throw Error('Empty furnishing.');ids.add(Number(i.id));next.items.push({id:Number(i.id),slot:i.slot as DecorationSlot,item,x:quantize(i.x),z:quantize(i.z),rotation:Number(i.rotation)});
   }
  }
 }return out;
}
const code=(n:number,width=1)=>n.toString(36).padStart(width,'0');
export function designToken(design:OfficeDesign){const d=readDesign(design);return designVersion+'.'+rooms.map(({id})=>{
 const r=d[id];return code(r.finish?itemsFor('finish').findIndex(i=>i.id===r.finish)+1:0)+code(r.carpet?itemsFor('carpet').findIndex(i=>i.id===r.carpet)+1:0)+code(r.items.length)+r.items.map(i=>code(i.id,3)+code(decorationSlots.indexOf(i.slot))+code(itemsFor(i.slot).findIndex(v=>v.id===i.item))+code(Math.round(i.x*100)+320,2)+code(Math.round(i.z*100)+300,2)+code(i.rotation)).join('');
 }).join('');}
export function parseDesignToken(token:string):OfficeDesign {
 if(/^decor-v1\.[0-9a-z]{88}$/.test(token)){
  const legacy:Record<string,unknown>={};for(const [index,{id}]of rooms.entries()){const codes=[...token.slice(9+index*11,20+index*11)].map(c=>parseInt(c,36)),r:Record<string,unknown>={},categories=['finish','carpet',...decorationSlots] as const;
   categories.forEach((c,i)=>{if(codes[i]>itemsFor(c).length)throw Error('Unknown legacy item.');r[c]=codes[i]?itemsFor(c)[codes[i]-1].id:'';});r.placement=Object.fromEntries(decorationSlots.map((s,i)=>[s,{position:codes[5+i*2],rotation:codes[6+i*2]}]));legacy[id]=r;
  }return readDesign(legacy);
 }
 if(!/^decor-v2\.[0-9a-z]{24,664}$/.test(token))throw Error('This decorating link is unfamiliar.');const out=originalDesign();let offset=9;
 const take=(width=1)=>{const s=token.slice(offset,offset+width);offset+=width;if(s.length!==width)throw Error('Incomplete decorating link.');return parseInt(s,36);};
 for(const {id}of rooms){const r=out[id];for(const c of ['finish','carpet'] as const){const n=take();if(n>itemsFor(c).length)throw Error('Unknown finish.');r[c]=n?itemsFor(c)[n-1].id:'';}const count=take();if(count>maxFurnishings)throw Error('Too many furnishings.');
  for(let n=0;n<count;n++){const instanceId=take(3),slot=decorationSlots[take()];if(!slot)throw Error('Unknown furnishing category.');const item=itemsFor(slot)[take()];if(!item)throw Error('Unknown furnishing.');r.items.push({id:instanceId,slot,item:item.id,x:(take(2)-320)/100,z:(take(2)-300)/100,rotation:take()});}
 }if(offset!==token.length)throw Error('Extra decorating data.');return readDesign(out);
}
export const sameDesign=(a:OfficeDesign,b:OfficeDesign)=>designToken(a)===designToken(b);
export function presetRoom(id:string):RoomDesign{const p=designPresets.find(p=>p.id===id);if(!p)throw Error('Unknown style.');return {finish:p.items[0],carpet:p.items[1],items:decorationSlots.map((slot,i)=>({id:i+1,slot,item:p.items[i+2],x:decorationPositions[slot][0].x,z:decorationPositions[slot][0].z,rotation:0}))};}
export function consultantDesign(seed:string):OfficeDesign {
 if(!seed||seed.length>100)throw Error('Enter a short consultant reference.');let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const next=(max:number)=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h%max;},out=originalDesign();
 for(const {id}of rooms){const r=out[id];for(const c of ['finish','carpet'] as const)r[c]=itemsFor(c)[next(itemsFor(c).length)].id;for(const [i,slot]of decorationSlots.entries()){const item=itemsFor(slot)[next(itemsFor(slot).length)].id,p=decorationPositions[slot][next(2)];const proposed={id:i+1,slot,item,x:p.x,z:p.z,rotation:next(4)*6};if(placementIssue(r,proposed))proposed.rotation=0;if(placementIssue(r,proposed)){const valid=newInstance(r,slot,item);if(valid)r.items.push(valid);}else r.items.push(proposed);}}return out;
}
export function appraisal(r:RoomDesign){
 if(r.items.some(i=>i.item==='plastic'))return 'Another quarter of zero organic growth. The evergreen forecast has been renewed.';
 if(r.items.some(i=>i.item==='duck'))return 'All decisions remain subject to quack review.';
 if(r.finish==='burgundy'&&r.items.some(i=>['stapler','trophy'].includes(i.item)))return 'The desk accessory now outranks its operator.';
 return r.items.length?`${r.items.length} furnishings. An unprecedented concentration of taste.`:'The original room is coping with its unsettling adequacy.';
}
export function footprint(i:DecorationInstance){const a=i.slot==='poster'?.58:i.slot==='plant'?.35:.23,b=i.slot==='poster'?.18:i.slot==='plant'?.35:.17,t=i.rotation*Math.PI/12;return {x:Math.abs(Math.cos(t))*a+Math.abs(Math.sin(t))*b,z:Math.abs(Math.sin(t))*a+Math.abs(Math.cos(t))*b};}
/** Shared by the 3D manipulator and the keyboard/2D placement controls. */
export function placementIssue(room:RoomDesign,i:DecorationInstance):string|undefined {
 const f=footprint(i),overlaps=(x:number,z:number,w:number,d:number)=>Math.abs(i.x-x)<f.x+w&&Math.abs(i.z-z)<f.z+d;
 if(i.slot==='object'){
  if(Math.abs(i.x)+f.x>.83||Math.abs(i.z)+f.z>.5)return 'Keep desk objects on the desk.';
  if(overlaps(.48,.1,.15,.35)||overlaps(-.55,0,.12,.18))return 'Leave the monitor and paperwork clear.';
 }else{
  if(Math.abs(i.x)+f.x>3.16||Math.abs(i.z)+f.z>2.77)return 'Keep furnishings inside this room.';
  if(overlaps(0,0,.94,.6)||overlaps(0,1.68,.62,1.12)||overlaps(.53,-.95,.35,.42))return 'Keep the desk and walking route clear.';
  for(const x of [-2.35,2.35])for(const z of [-1.6,2.15])if(overlaps(x,z,.8,.56))return 'Leave the existing office furniture clear.';
  if(overlaps(2.7,.25,.3,.3))return 'The office plant already occupies this space.';
 }
 for(const other of room.items){if(other.id===i.id||(other.slot==='object')!==(i.slot==='object'))continue;const o=footprint(other);if(overlaps(other.x,other.z,o.x+.04,o.z+.04))return 'Give each furnishing a little space.';}
 return undefined;
}
export function newInstance(room:RoomDesign,slot:DecorationSlot,item:string):DecorationInstance|undefined {
 if(room.items.length>=maxFurnishings)return;let id=1;while(room.items.some(i=>i.id===id))id++;
 const instance:DecorationInstance={id,slot,item,x:0,z:0,rotation:0};
 for(const p of decorationPositions[slot]){Object.assign(instance,{x:p.x,z:p.z});if(!placementIssue(room,instance))return instance;}
 const step=slot==='object'?.12:.2;for(let z=slot==='object'?-.3:-2.5;z<=(slot==='object'?.3:2.5);z+=step)for(let x=slot==='object'?-.6:-2.8;x<=(slot==='object'?.6:2.8);x+=step){Object.assign(instance,{x:quantize(x),z:quantize(z)});if(!placementIssue(room,instance))return instance;}
 return undefined;
}
export interface DesignHistoryRecord {present:OfficeDesign;past:OfficeDesign[];future:OfficeDesign[]}
export class DesignHistory {
 present:OfficeDesign;past:OfficeDesign[]=[];future:OfficeDesign[]=[];
 constructor(design=originalDesign()){this.present=readDesign(design);}
 change(design:OfficeDesign){const next=readDesign(design);if(sameDesign(next,this.present))return false;this.past.push(cloneDesign(this.present));this.past=this.past.slice(-30);this.present=next;this.future=[];return true;}
 undo(){const p=this.past.pop();if(p){this.future.push(this.present);this.present=p;}}
 redo(){const n=this.future.pop();if(n){this.past.push(this.present);this.present=n;}}
 serialize():DesignHistoryRecord{return {present:cloneDesign(this.present),past:this.past.map(cloneDesign),future:this.future.map(cloneDesign)};}
 static restore(value:unknown){const r=record(value);if(!Array.isArray(r.past)||!Array.isArray(r.future)||r.past.length+r.future.length>30)throw Error('Too much design history.');const h=new DesignHistory(readDesign(r.present));h.past=r.past.map(readDesign);h.future=r.future.map(readDesign);return h;}
}
export interface DesignEditing {room:RoomId;selected?:number;candidate?:DecorationInstance;valid?:boolean}
export interface DesignReaction {room:RoomId;instance:number;serial:number}
