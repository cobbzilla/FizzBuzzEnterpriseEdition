import type {EstateLayout} from './office-layout.ts';
import type {OfficeDesign} from './office-design-model.ts';
import {golfMaterialAt,golfInside,golfClear,golfWorld,makeGolfCourse} from './office-putting-course.ts';
import type {FloorPoint} from './office-traction-model.ts';
/** Course sand, cups, bumpers and low obstacles never receive polish. */
export function tractionMask(layout:()=>EstateLayout,design:()=>OfficeDesign|undefined,mess:(p:FloorPoint)=>boolean){
 let priorLayout:unknown,priorDesign:unknown,courses:ReturnType<typeof makeGolfCourse>[]=[];
 return (p:FloorPoint)=>{
  const l=layout(),d=design();if(l!==priorLayout||d!==priorDesign){priorLayout=l;priorDesign=d;courses=[0,1,2].map(h=>makeGolfCourse(h,l,d));}
  return mess(p)||courses.some(c=>{if(!c||!golfInside(c,p))return false;const cup=golfWorld(c,c.cup);return golfMaterialAt(c,p)==='sand'||!golfClear(c,p,.04)||Math.hypot(p.x-cup.x,p.z-cup.z)<.17;});
 };
}
