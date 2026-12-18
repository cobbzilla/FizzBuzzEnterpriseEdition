import {floorClear,custodialPolicy,type CustodialDrive,type PestId} from './office-custodial-model.ts';
import {layoutToken,type EstateLayout} from './office-layout.ts';
import {designToken,type OfficeDesign} from './office-design-model.ts';
type Point={x:number;z:number};
export interface GuideTarget extends Point {id:number;species?:PestId;kind?:'pest'|'mess'|'passenger';name?:string}
export interface PestGuide {id:number;species?:PestId;kind?:GuideTarget['kind'];name?:string;distance:number;target:Point;waypoint:Point}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);

/** A bounded floor grid is reused between guide updates, never part of the frame loop. */
export class CustodialGuide {
 private key='';private width=0;private height=0;private cell=.32;private minX=0;private minZ=0;private cells=new Int8Array();
 private latest?:PestGuide;private next=0;private roster='';
 update(d:CustodialDrive,layout:EstateLayout,design:OfficeDesign|undefined,now:number,targets?:readonly GuideTarget[]):PestGuide|undefined{
  const pests:readonly GuideTarget[]=targets??d.pests.filter(p=>p.state==='chasing'),roster=d.id+':'+pests.map(p=>(p.kind||'pest')+':'+p.id).join(',');
  if(now<this.next&&roster===this.roster)return this.latest;
  this.next=now+250;this.roster=roster;
  if(!pests.length)return this.latest=undefined;
  const key=layoutToken(layout)+'|'+(design?designToken(design):'');
  if(key!==this.key){this.key=key;const b=layout.bounds;this.cell=Math.max(.32,Math.sqrt((b.maxX-b.minX)*(b.maxZ-b.minZ)/6000));this.minX=b.minX;this.minZ=b.minZ;this.width=Math.ceil((b.maxX-b.minX)/this.cell);this.height=Math.ceil((b.maxZ-b.minZ)/this.cell);this.cells=new Int8Array(this.width*this.height);}
  const clear=(p:Point)=>floorClear(p,custodialPolicy.radius,layout,design);
  const segment=(a:Point,b:Point)=>{const n=Math.ceil(distance(a,b)/.14);for(let i=0;i<=n;i++)if(!clear({x:a.x+(b.x-a.x)*i/Math.max(1,n),z:a.z+(b.z-a.z)*i/Math.max(1,n)}))return false;return true;};
  const point=(index:number)=>({x:this.minX+(index%this.width+.5)*this.cell,z:this.minZ+(Math.floor(index/this.width)+.5)*this.cell});
  const walkable=(index:number)=>{if(!this.cells[index])this.cells[index]=clear(point(index))?1:-1;return this.cells[index]===1;};
  const neighbors=(p:Point)=>{const x=Math.floor((p.x-this.minX)/this.cell),z=Math.floor((p.z-this.minZ)/this.cell),found:number[]=[];for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const nx=x+dx,nz=z+dz,index=nz*this.width+nx;if(nx>=0&&nx<this.width&&nz>=0&&nz<this.height&&walkable(index)&&segment(p,point(index)))found.push(index);}return found.sort((a,b)=>distance(p,point(a))-distance(p,point(b)));};
  let parents:Int32Array|undefined,steps:Int32Array|undefined;
  const search=()=>{parents=new Int32Array(this.cells.length);parents.fill(-1);steps=new Int32Array(this.cells.length);steps.fill(-1);const queue=new Int32Array(this.cells.length),start=neighbors(d.pose)[0];if(start===undefined)return;let head=0,tail=0;queue[tail++]=start;parents[start]=start;steps[start]=0;
   while(head<tail){const at=queue[head++],x=at%this.width,z=Math.floor(at/this.width);for(const [dx,dz]of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,nz=z+dz,n=nz*this.width+nx;if(nx<0||nx>=this.width||nz<0||nz>=this.height||steps[n]>=0||!walkable(n))continue;parents[n]=at;steps[n]=steps[at]+1;queue[tail++]=n;}}
  };
  const candidates:PestGuide[]=[];
  for(const pest of pests){
   if(segment(d.pose,pest)){candidates.push({id:pest.id,species:pest.species,kind:pest.kind,name:pest.name,distance:distance(d.pose,pest),target:pest,waypoint:pest});continue;}
   if(!parents)search();const ends=neighbors(pest).filter(n=>steps![n]>=0).sort((a,b)=>steps![a]-steps![b]);let end=ends[0];if(end===undefined)continue;
   const path:Point[]=[{x:pest.x,z:pest.z}];while(parents![end]!==end){path.push(point(end));end=parents![end];}path.push(point(end));path.reverse();
   let total=0,prior:Point=d.pose;for(const p of path){total+=distance(prior,p);prior=p;}
   let waypoint=path[0];for(const p of path){if(!segment(d.pose,p))break;waypoint=p;}
   candidates.push({id:pest.id,species:pest.species,kind:pest.kind,name:pest.name,distance:total,target:pest,waypoint});
  }
  candidates.sort((a,b)=>a.distance-b.distance);const closest=candidates[0],previous=candidates.find(p=>p.id===this.latest?.id);
  return this.latest=closest&&previous&&previous.distance<=closest.distance*1.12?previous:closest;
 }
}
