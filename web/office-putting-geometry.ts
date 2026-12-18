import {rooms,type RoomId} from './office-content.ts';
import {partitionStrategies} from './office-partition-model.ts';
import type {PartitionId} from './office-layout.ts';
import type {OfficeDesign} from './office-design-model.ts';

export interface FloorPoint {x:number;z:number}
export type FloorMaterial='wood'|'metal'|'rubber';
export type FloorSolid=({kind:'box';width:number;depth:number;yaw:number}|{kind:'circle';radius:number})&FloorPoint&{material:FloorMaterial;name:string};
export const deskLegPositions=[-.95,.95].flatMap(x=>[-.38,.38].map(z=>({x:x*.76,z})));
export const deskLegSize={width:.076,depth:.1};
/** Ball-height footprints of the office's rendered furniture, not its walking hit boxes. */
export function officeGolfSolids(room:RoomId,partition:PartitionId,design?:OfficeDesign):FloorSolid[]{
 const result:FloorSolid[]=[];
 const box=(name:string,x:number,z:number,width:number,depth:number,material:FloorMaterial='wood',yaw=0)=>result.push({kind:'box',name,x,z,width,depth,material,yaw});
 const circle=(name:string,x:number,z:number,radius:number,material:FloorMaterial='wood')=>result.push({kind:'circle',name,x,z,radius,material});
 for(const p of deskLegPositions)box('desk leg',p.x,p.z,deskLegSize.width,deskLegSize.depth,'metal');
 circle('chair stem',.7*.76,-.95,.06,'metal');
 for(const x of [-.25,.25])for(const z of [-.25,.25])circle('chair caster',(.7+x)*.76,-.95+z,.065,'rubber');
 circle('office plant pot',2.7,.25,.52*.72/2);
 box('skirting',0,2.63,6.2,.1);
 const panels=[{x:-1.925,z:2.75,width:2.55,yaw:0},{x:1.925,z:2.75,width:2.55,yaw:0},{x:-3.14,z:0,width:5.6,yaw:-Math.PI/2},...(partition==='classic'?[]:[{x:3.14,z:0,width:5.6,yaw:Math.PI/2}])];
 for(const panel of panels){
  if(partition==='classic'){box('room wall',panel.x,panel.z,panel.width,.16,'wood',panel.yaw);continue;}
  for(const part of partitionStrategies[partition].parts(panel.width)){
   // Ball occupies y=.091 ... .241. Elevated lintels, ropes and decorations are clear.
   const [w,h,d]=part.size,[x,y,z]=part.position;if(y-h/2>.241||y+h/2<.091)continue;
   const c=Math.cos(panel.yaw),s=Math.sin(panel.yaw),px=panel.x+x*c+z*s,pz=panel.z-x*s+z*c;
   const material=['steel','brass','black'].includes(part.color)?'metal':'wood';
   if(part.shape==='cylinder')circle('partition post',px,pz,w/2,material);
   else box('partition base',px,pz,w,d,material,panel.yaw);
  }
 }
 const tableKinds=['papers','phone','badge','portrait','cake','frame','stamp','lens','trophy','confetti','chart','clock'];
 for(const [i,prop]of rooms.find(r=>r.id===room)!.props.entries()){
  const x=i%2===0?-2.35:2.35,z=i<2?-1.6:2.15,k=prop.object;
  if(tableKinds.includes(k)){for(const dx of [-.6,.6])box('display table leg',x+dx,z,.1,.8);continue;}
  if(k==='plant')circle('plant pot',x,z,.52*1.1/2);
  else if(k==='stairs'&&prop.id==='memory-ladder'){for(const dx of [-.4,.4])box('ladder rail',x+dx,z+.1,.08,.12);box('ladder rung',x,z-.1,.85,.09);}
  else if(k==='stairs')for(let j=0;j<4;j++)box('step',x,z+.4-j*.3,1.25,.3);
  else if(k==='shelves'){box('shelf base',x,z,1.5,.6);}
  else if(k==='door'){box('door',x,z+.05,1.1,.09);for(const dx of [-.62,.62])box('door post',x+dx,z,.12,.18);}
  else if(k==='room')box('miniature room base',x,z,1.5,1.2);
  else if(k==='shredder')box('filing cabinet',x,z,1.2,.8,'metal');
  else if(k==='kiosk')box('ticket pedestal',x,z,.6,.6);
  else if(k==='crate'){box('crate',x,z,1.1,.9);box('second crate',x+.55,z+.65,.65,.65);}
  else if(k==='forklift'){for(const dx of [-.57,.57])for(const dz of [-.32,.32])box('forklift wheel',x+dx,z+dz,.14,.35,'rubber');for(const dx of [-.3,.3])box('fork',x+dx,z-.75,.12,.9,'metal');}
  else if(k==='printer')box('printer cabinet',x,z,1.55,1.2,'metal');
  else if(k==='conveyor')for(const dx of [-.7,.7])box('conveyor leg',x+dx,z,.12,.9);
  else if(k==='chair')circle('chair support',x,z,.05,'metal');
 }
 for(const item of design?.[room].items||[]){
  if(item.slot==='plant')circle('decorated plant pot',item.x,item.z,.24);
  if(item.slot==='poster'){const yaw=item.rotation*Math.PI/12;box('poster upright',item.x+Math.sin(yaw)*.06,item.z+Math.cos(yaw)*.06,.06,.06,'wood',yaw);}
 }
 return result;
}
export function solidLocal(s:FloorSolid,p:FloorPoint){const yaw=s.kind==='box'?s.yaw:0,c=Math.cos(yaw),n=Math.sin(yaw),x=p.x-s.x,z=p.z-s.z;return{x:x*c-z*n,z:x*n+z*c};}
export function solidClear(s:FloorSolid,p:FloorPoint,radius:number){const q=solidLocal(s,p);return s.kind==='circle'?Math.hypot(q.x,q.z)>=radius+s.radius:Math.hypot(Math.max(0,Math.abs(q.x)-s.width/2),Math.max(0,Math.abs(q.z)-s.depth/2))>=radius;}
export function solidCorners(s:FloorSolid):FloorPoint[]{if(s.kind!=='box')return[];const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>({x:s.x+a*s.width/2*c+b*s.depth/2*n,z:s.z-a*s.width/2*n+b*s.depth/2*c}));}
/** Ear clipping for the small authored, simple polygons (also handles reflected layouts). */
export function greenTriangles(points:readonly FloorPoint[]){
 const cross=(a:FloorPoint,b:FloorPoint,c:FloorPoint)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x),area=points.reduce((n,p,i)=>n+p.x*points[(i+1)%points.length].z-p.z*points[(i+1)%points.length].x,0),sign=Math.sign(area),remaining=points.map((_,i)=>i),indices:number[]=[];
 for(let guard=0;remaining.length>2&&guard<points.length*points.length;guard++){
  let found=false;for(let j=0;j<remaining.length;j++){const a=remaining[(j+remaining.length-1)%remaining.length],b=remaining[j],c=remaining[(j+1)%remaining.length];if(cross(points[a],points[b],points[c])*sign<=1e-9)continue;
   const inside=remaining.some(k=>k!==a&&k!==b&&k!==c&&cross(points[a],points[b],points[k])*sign>=0&&cross(points[b],points[c],points[k])*sign>=0&&cross(points[c],points[a],points[k])*sign>=0);if(inside)continue;
   indices.push(...(sign>0?[a,c,b]:[a,b,c]));remaining.splice(j,1);found=true;break;
  }if(!found)throw Error('Invalid putting green polygon');
 }return indices;
}
