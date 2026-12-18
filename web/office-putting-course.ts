import {addresses,type EstateLayout} from './office-layout.ts';
import {floorLocal} from './office-custodial-model.ts';
import type {OfficeDesign} from './office-design-model.ts';
import type {RoomId} from './office-content.ts';
import {officeGolfSolids,solidClear,type FloorSolid} from './office-putting-geometry.ts';
export interface GolfPoint {x:number;z:number}
export type GolfMaterial='felt'|'wood'|'metal'|'rubber'|'sand';
export interface GolfWall {a:GolfPoint;b:GolfPoint;material:GolfMaterial;thickness?:number}
export interface GolfPatch {x:number;z:number;width:number;depth:number;material:GolfMaterial}
export interface GolfCourse {key:string;hole:number;room:RoomId;name:string;par:number;variant:string;origin:GolfPoint;yaw:number;tee:GolfPoint;cup:GolfPoint;bounds:{minX:number;maxX:number;minZ:number;maxZ:number};walls:GolfWall[];patches:GolfPatch[];greens:GolfPoint[][];solids:FloorSolid[];obstacles:FloorSolid[];route:GolfPoint[];arch?:GolfPoint;duck?:GolfPoint;hint:string}
export const golfHoles=[
 {room:'reception',name:'Take a Number',par:2,hint:'The direct-service opening is accepting applications.'},
 {room:'procurement',name:'Three Quotes Required',par:3,hint:'Every bank shot is a separate obligation.'},
 {room:'executive',name:'The Executive Shortcut',par:4,hint:'The shortest reporting line passes under the table.'}
] as const;
export const golfRadius=.075,golfCupRadius=.13;
export function golfWorld(course:Pick<GolfCourse,'origin'|'yaw'>,p:GolfPoint):GolfPoint{const c=Math.cos(course.yaw),s=Math.sin(course.yaw);return {x:course.origin.x+p.x*c+p.z*s,z:course.origin.z-p.x*s+p.z*c};}
export function golfLocal(course:Pick<GolfCourse,'origin'|'yaw'>,p:GolfPoint):GolfPoint{return floorLocal(p,{position:{...course.origin,y:0},yaw:course.yaw} as EstateLayout['placements'][number]);}
export function golfInside(c:GolfCourse,p:GolfPoint,margin=0){const q=golfLocal(c,p),b=c.bounds;return q.x>=b.minX+margin&&q.x<=b.maxX-margin&&q.z>=b.minZ+margin&&q.z<=b.maxZ-margin;}
export function golfClear(c:GolfCourse,p:GolfPoint,radius=golfRadius){const q=golfLocal(c,p);return c.solids.every(s=>solidClear(s,q,radius));}
export function golfMaterialAt(c:GolfCourse,p:GolfPoint):GolfMaterial{const q=golfLocal(c,p);return c.patches.find(a=>Math.abs(q.x-a.x)<=a.width/2&&Math.abs(q.z-a.z)<=a.depth/2)?.material||'felt';}
/** Authored routes fit actual furniture instead of requiring an empty rectangle. */
export function makeGolfCourse(hole:number,layout:EstateLayout,design?:OfficeDesign):GolfCourse|undefined{
 const spec=golfHoles[hole];if(!spec)return;
 for(const room of [spec.room,...(['reception','procurement','executive'] as const).filter(r=>r!==spec.room)])for(const mirror of [1,-1]){
  const book=addresses(layout),origin=book.local(room,{x:0,y:0,z:0}),yaw=book.placement(room).yaw,pt=(x:number,z:number)=>({x:x*mirror,z});
  const c:GolfCourse={key:`putting-v2:${hole}:${room}:${mirror}`,hole,room,name:spec.name,par:spec.par,variant:mirror===1?'Original':'Reflected',origin,yaw,tee:pt(-1.15,1),cup:pt(-1.15,2.2),bounds:{minX:-3.35,maxX:3.35,minZ:-2.9,maxZ:2.9},walls:[],patches:[],greens:[],solids:officeGolfSolids(room,book.placement(room).partition,design),obstacles:[],route:[],hint:spec.hint};
  const wall=(ax:number,az:number,bx:number,bz:number,material:GolfMaterial='wood')=>c.walls.push({a:pt(ax,az),b:pt(bx,bz),material,thickness:.06});
  const polygon=(points:number[][])=>c.greens.push(points.map(([x,z])=>pt(x,z)));
  const box=(name:string,x:number,z:number,width:number,depth:number,material:'wood'|'metal'|'rubber')=>c.obstacles.push({kind:'box',name,...pt(x,z),width,depth,yaw:0,material});
  if(hole===0){
   polygon([[-1.5,.72],[1.5,.72],[1.5,2.48],[-1.5,2.48],[-1.5,1.84],[.62,1.84],[.62,1.34],[-1.5,1.34]]);
   polygon([[-1.34,1.3],[-.96,1.3],[-.96,1.88],[-1.34,1.88]]);
   c.arch=pt(-1.15,1.6);c.obstacles.push({kind:'circle',name:'Queue planter',...pt(.1,1.58),radius:.23,material:'wood'});
   wall(-.8,1.56,-.25,1.56);wall(.4,1.56,.65,1.56);wall(1.45,.78,1.45,2.42,'rubber');wall(-1.47,.78,1.45,.78);wall(-1.47,2.45,1.45,2.45);c.route=[c.cup];
  }else if(hole===1){
   c.tee=pt(-1.24,.92);c.cup=pt(1.27,2.35);
   polygon([[-1.55,.65],[-.92,.65],[-.92,1.7],[.2,1.7],[.2,2.05],[1.5,2.05],[1.5,2.55],[-.4,2.55],[-.4,2.18],[-1.55,2.18]]);
   polygon([[-.9,.7],[1.5,.7],[1.5,2.15],[.96,2.15],[.96,1.2],[-.9,1.2]]);
   box('Quotation cabinet',-.45,1.26,.5,.7,'metal');box('Counteroffer cabinet',.62,1.78,.42,.72,'wood');wall(-1.52,.68,1.48,.68);wall(1.48,.68,1.48,2.5,'metal');wall(-.35,2.52,1.48,2.52);
   c.patches.push({x:.55*mirror,z:.95,width:.7,depth:.35,material:'sand'});c.route=[pt(-1.24,2.35),c.cup];
  }else{
   c.tee=pt(-1.3,1.45);c.cup=pt(1.25,-.65);
   polygon([[-1.7,1.8],[-1.7,-1.9],[1.7,-1.9],[1.7,-.25],[1.05,-.25],[1.05,-1.25],[-1.05,-1.25],[-1.05,1.1],[.25,1.1],[.25,1.8]]);
   polygon([[-1.45,1.6],[-1.65,1.15],[1.15,-.95],[1.55,-.4]]);
   c.duck=pt(1.02,-.13);c.obstacles.push({kind:'circle',name:'Rubber duck',...c.duck,radius:.16,material:'rubber'});wall(1.65,-1.8,1.65,-.28,'rubber');wall(.95,-.98,1.3,-.98,'metal');wall(-1.65,-1.85,1.65,-1.85);
   c.route=[pt(-1.35,-1.5),pt(1.53,-1.5),pt(1.53,-.65),c.cup];
  }
  c.solids.push(...c.obstacles);
  if(c.arch)for(const side of [-1,1])c.solids.push({kind:'box',name:'Visitor arch post',x:c.arch.x+side*.19,z:c.arch.z,width:.035,depth:.035,yaw:0,material:'metal'});
  const route=[c.tee,...c.route];let valid=true;
  for(let i=0;i<route.length;i++){const a=route[Math.max(0,i-1)],b=route[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.06));for(let n=0;n<=steps;n++){const p={x:a.x+(b.x-a.x)*n/steps,z:a.z+(b.z-a.z)*n/steps};if(!c.solids.every(s=>solidClear(s,p,golfRadius+.02)))valid=false;}}
  if(valid)return c;
 }
}
