import {addresses,type EstateLayout} from './office-layout.ts';
import type {RoomId} from './office-content.ts';

export type HallwayId=`hallway-${number}`;
export type MessPlace=RoomId|HallwayId;
export interface MessAddress {room:MessPlace;x:number;z:number}
export interface HallwayFrame {id:HallwayId;x:number;z:number;yaw:number}
export const isHallway=(value:unknown):value is HallwayId=>typeof value==='string'&&/^hallway-[0-9]$/.test(value);
const frames=new WeakMap<EstateLayout,HallwayFrame[]>();
/** Ten persistent hallway patches fit either estate. A cluster is never split or scaled. */
export function messHallways(layout:EstateLayout):readonly HallwayFrame[]{
 const cached=frames.get(layout);if(cached)return cached;
 const b=layout.bounds,w=(b.maxX-b.minX)/layout.columns,d=(b.maxZ-b.minZ)/layout.rows,vertical:Omit<HallwayFrame,'id'>[]=[],horizontal:Omit<HallwayFrame,'id'>[]=[];
 for(let col=1;col<layout.columns;col++)for(let row=0;row<layout.rows;row++)vertical.push({x:b.minX+col*w,z:b.minZ+(row+.5)*d,yaw:0});
 for(let row=1;row<layout.rows;row++)for(let col=0;col<layout.columns;col++)horizontal.push({x:b.minX+(col+.5)*w,z:b.minZ+row*d,yaw:Math.PI/2});
 const seed=Number.parseInt(layout.seed.slice(-6),16),shift=(list:typeof vertical,n:number)=>list.slice(n%list.length).concat(list.slice(0,n%list.length));
 const mapped=[...shift(vertical,seed+layout.edition),...shift(horizontal,seed+layout.edition*3).slice(0,4)].map((p,i)=>({...p,id:`hallway-${i}` as HallwayId}));frames.set(layout,mapped);return mapped;
}
export function messFrameYaw(place:MessPlace,layout:EstateLayout){return isHallway(place)?messHallways(layout).find(h=>h.id===place)!.yaw:addresses(layout).placement(place).yaw;}
/** The legacy room field is an area key; old room-relative records need no migration. */
export function messWorld(address:MessAddress,layout:EstateLayout):{x:number;z:number}{
 if(!isHallway(address.room)){const p=addresses(layout).local(address.room,{x:address.x,y:0,z:address.z});return {x:p.x,z:p.z};}
 const h=messHallways(layout).find(h=>h.id===address.room)!,c=Math.cos(h.yaw),s=Math.sin(h.yaw);return {x:h.x+address.x*c+address.z*s,z:h.z-address.x*s+address.z*c};
}
