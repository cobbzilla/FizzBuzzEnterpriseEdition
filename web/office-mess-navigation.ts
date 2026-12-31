import {floorClear} from './office-custodial-model.ts';
import type {EstateLayout} from './office-layout.ts';
import type {OfficeDesign} from './office-design-model.ts';

export interface GroundPoint {x:number;z:number}
const spacing=.16, distance=(a:GroundPoint,b:GroundPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const key=(x:number,z:number)=>x+':'+z;
/** Static clearance is cached; dynamic mess clearance is checked for every traversed edge. */
export class MessNavigation {
 private nodes=new Map<string,GroundPoint>();
 private layout:EstateLayout;private design:OfficeDesign|undefined;private radius:number;
 constructor(layout:EstateLayout,design:OfficeDesign|undefined,radius:number){this.layout=layout;this.design=design;this.radius=radius;
  const b=layout.bounds;
  for(let x=Math.ceil(b.minX/spacing);x<=Math.floor(b.maxX/spacing);x++)for(let z=Math.ceil(b.minZ/spacing);z<=Math.floor(b.maxZ/spacing);z++){
   const p={x:x*spacing,z:z*spacing};if(floorClear(p,radius,layout,design))this.nodes.set(key(x,z),p);
  }
 }
 private staticClear(a:GroundPoint,b:GroundPoint){const n=Math.max(1,Math.ceil(distance(a,b)/.08));for(let i=0;i<=n;i++)if(!floorClear({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n},this.radius,this.layout,this.design))return false;return true;}
 path(from:GroundPoint,to:GroundPoint,clear:(a:GroundPoint,b:GroundPoint)=>boolean,legacy:readonly GroundPoint[]=[]):GroundPoint[]{
  if(distance(from,to)<1e-7)return clear(from,to)?[{...from}]:[];
  if(clear(from,to)&&this.staticClear(from,to))return [{...from},{...to}];
  // The tablet's existing approved station approaches can end over furniture.
  // Preserve those approaches without permitting new shortcuts through furnishings.
  const nodes=new Map(this.nodes),extra=new Map<string,string[]>();
  const connect=(a:string,b:string)=>{extra.set(a,[...(extra.get(a)||[]),b]);extra.set(b,[...(extra.get(b)||[]),a]);};
  const attach=(id:string,p:GroundPoint)=>{nodes.set(id,p);const x=Math.round(p.x/spacing),z=Math.round(p.z/spacing);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const k=key(x+dx,z+dz),q=this.nodes.get(k);if(q&&this.staticClear(p,q))connect(id,k);}};
  attach('start',from);attach('end',to);
  if(legacy.length){let previous='start',serial=0;for(let i=1;i<legacy.length;i++){const a=legacy[i-1],b=legacy[i],n=Math.max(1,Math.ceil(distance(a,b)/spacing));for(let j=1;j<=n;j++){const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n},id='route'+serial++;attach(id,p);connect(previous,id);previous=id;}}connect(previous,'end');}
  const heap:{id:string;cost:number;rank:number}[]=[],cost=new Map([['start',0]]),parents=new Map<string,string>();
  const push=(item:typeof heap[number])=>{heap.push(item);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].rank<=item.rank)break;heap[i]=heap[p];i=p;}heap[i]=item;};
  const pop=()=>{const first=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].rank<heap[child].rank)child++;if(heap[child].rank>=last.rank)break;heap[i]=heap[child];i=child;}heap[i]=last;}return first;};
  push({id:'start',cost:0,rank:distance(from,to)});
  while(heap.length){const current=pop();if(current.cost!==cost.get(current.id))continue;if(current.id==='end'){const result:GroundPoint[]=[];for(let id:string|undefined='end';id;id=parents.get(id))result.push(nodes.get(id)!);result.reverse();const compact:GroundPoint[]=[];for(const p of result){while(compact.length>=2){const a=compact.at(-2)!,b=compact.at(-1)!;if(Math.abs((b.x-a.x)*(p.z-b.z)-(b.z-a.z)*(p.x-b.x))>1e-8)break;compact.pop();}compact.push(p);}return compact;}
   const p=nodes.get(current.id)!,neighbors=[...(extra.get(current.id)||[])];
   if(this.nodes.has(current.id)){const [x,z]=current.id.split(':').map(Number);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(dx||dz){const id=key(x+dx,z+dz),q=this.nodes.get(id);if(q&&this.staticClear(p,q))neighbors.push(id);}}
   for(const id of neighbors){const q=nodes.get(id)!;if(!clear(p,q))continue;const next=current.cost+distance(p,q);if(next>=(cost.get(id)??Infinity))continue;cost.set(id,next);parents.set(id,current.id);push({id,cost:next,rank:next+distance(q,to)});}
  }
  return [];
 }
}
