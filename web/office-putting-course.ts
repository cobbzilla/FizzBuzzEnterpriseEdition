import {addresses,type EstateLayout} from './office-layout.ts';
import {floorClear,floorLocal} from './office-custodial-model.ts';
import type {OfficeDesign} from './office-design-model.ts';
import type {RoomId} from './office-content.ts';

export interface GolfPoint {x:number;z:number}
export type GolfMaterial='felt'|'wood'|'metal'|'rubber'|'sand';
export interface GolfWall {a:GolfPoint;b:GolfPoint;material:GolfMaterial}
export interface GolfPatch {x:number;z:number;width:number;depth:number;material:GolfMaterial}
export interface GolfCourse {key:string;hole:number;room:RoomId;name:string;par:number;variant:string;origin:GolfPoint;yaw:number;tee:GolfPoint;cup:GolfPoint;bounds:{minX:number;maxX:number;minZ:number;maxZ:number};walls:GolfWall[];patches:GolfPatch[];arch?:GolfPoint;duck?:GolfPoint;hint:string}
export const golfHoles=[
 {room:'reception',name:'Please Play Through the Appropriate Channels',par:2,hint:'Pull back from the ball, then release. The visitor arch stamps automatically.'},
 {room:'procurement',name:'The Second Bank Shot Is a Separate Obligation',par:3,hint:'Bank off the wooden obligation. Pending Review sand is slow, but escapable.'},
 {room:'executive',name:'The Authorized Shortcut',par:4,hint:'Try the narrow duck-bank shortcut, or take the Streamlined Procedure around it.'}
] as const;
export const golfRadius=.075,golfCupRadius=.13;
export function golfWorld(course:Pick<GolfCourse,'origin'|'yaw'>,p:GolfPoint):GolfPoint{const c=Math.cos(course.yaw),s=Math.sin(course.yaw);return {x:course.origin.x+p.x*c+p.z*s,z:course.origin.z-p.x*s+p.z*c};}
export function golfLocal(course:Pick<GolfCourse,'origin'|'yaw'>,p:GolfPoint):GolfPoint{return floorLocal(p,{position:{...course.origin,y:0},yaw:course.yaw} as EstateLayout['placements'][number]);}
export function golfInside(c:GolfCourse,p:GolfPoint,margin=0){const q=golfLocal(c,p),b=c.bounds;return q.x>=b.minX+margin&&q.x<=b.maxX-margin&&q.z>=b.minZ+margin&&q.z<=b.maxZ-margin;}
export function golfMaterialAt(c:GolfCourse,p:GolfPoint):GolfMaterial{const q=golfLocal(c,p);return c.patches.find(a=>Math.abs(q.x-a.x)<=a.width/2&&Math.abs(q.z-a.z)<=a.depth/2)?.material||'felt';}
/** Open edges meet the office's real traffic; bumpers stay outside its central walking lane. */
export function makeGolfCourse(hole:number,layout:EstateLayout,design?:OfficeDesign):GolfCourse|undefined{
 const spec=golfHoles[hole];if(!spec)return;
 for(const room of [spec.room,...(['reception','procurement','executive'] as const).filter(r=>r!==spec.room)])for(const mirror of [1,-1]){
  const book=addresses(layout),origin=book.local(room,{x:0,y:0,z:0}),yaw=book.placement(room).yaw;
  const pt=(x:number,z:number)=>({x:x*mirror,z});
  const c:GolfCourse={key:`putting-v1:${hole}:${room}:${mirror}`,hole,room,name:spec.name,par:spec.par,variant:(room===spec.room?'Departmental':'Visiting '+room)+(mirror===1?'':' · mirrored'),origin,yaw,tee:pt(-1.15,1.12),cup:pt(1.13,hole===0?1.4:2.25),bounds:{minX:-1.49,maxX:1.49,minZ:.76,maxZ:2.52},walls:[],patches:[],hint:spec.hint};
  const wall=(a:GolfPoint,b:GolfPoint,material:GolfMaterial)=>c.walls.push({a,b,material});
  wall(pt(-1.43,.82),pt(1.43,.82),'wood');
  if(hole===0){c.arch=pt(0,1.35);wall(pt(1.43,1.0),pt(1.43,1.67),'rubber');}
  if(hole===1){wall(pt(.78,1.02),pt(.78,2.17),'wood');wall(pt(1.43,1.83),pt(1.43,2.48),'metal');c.patches.push({x:-.65*mirror,z:2.23,width:.76,depth:.43,material:'sand'},{x:1.1*mirror,z:1.27,width:.55,depth:.85,material:'wood'});}
  if(hole===2){wall(pt(.76,1.01),pt(.76,2.04),'wood');wall(pt(1.43,1.82),pt(.94,1.49),'rubber');c.duck=pt(1.29,1.69);c.patches.push({x:-1.17*mirror,z:2.15,width:.45,depth:.5,material:'sand'});}
  // Fit the full playable floor, not just its endpoints. Decorations are never moved.
  let valid=true;for(let x=-1.4;x<=1.4;x+=.2)for(let z=.86;z<=2.43;z+=.15)if(!floorClear(golfWorld(c,{x,z}),golfRadius,layout,design))valid=false;
  if(valid)return c;
 }
}
