import type {CustodialPest,FloorPose} from './office-custodial-model.ts';
import {wrapAngle} from './office-pest-anatomy.ts';

/** Interpolate already accepted positions; never predict a capture or advance a paused clock. */
export class PestPresentation {
 private target?:CustodialPest;private from?:CustodialPest;private received=0;private duration=50;
 sample(p:CustodialPest,now:number):CustodialPest{
  if(!this.target){this.target={...p};this.from={...p};this.received=now;}
  if(p.age!==this.target.age||p.state!==this.target.state||p.x!==this.target.x||p.z!==this.target.z){
   const current=this.at(now);this.duration=Math.max(1,Math.min(100,p.age-this.target.age||50));
   const snap=p.state!=='chasing'||Math.hypot(p.x-current.x,p.z-current.z)>1;
   this.from=snap?{...p}:current;this.target={...p};this.received=now;
  }
  return this.at(now);
 }
 private at(now:number){const a=this.from!,b=this.target!,t=Math.max(0,Math.min(1,(now-this.received)/this.duration)),lerp=(a:number,b:number)=>a+(b-a)*t;return {...b,x:lerp(a.x,b.x),z:lerp(a.z,b.z),yaw:a.yaw+wrapAngle(b.yaw-a.yaw)*t,age:lerp(a.age,b.age),hop:lerp(a.hop,b.hop),travel:lerp(a.travel||0,b.travel||0)};}
}
export interface FootPoint {x:number;y:number;z:number}
const world=(p:FootPoint,pose:FloorPose,scale:number):FootPoint=>({x:pose.x+(p.x*Math.cos(pose.yaw)+p.z*Math.sin(pose.yaw))*scale,y:p.y*scale,z:pose.z+(-p.x*Math.sin(pose.yaw)+p.z*Math.cos(pose.yaw))*scale});
const local=(p:FootPoint,pose:FloorPose,scale:number):FootPoint=>({x:((p.x-pose.x)*Math.cos(pose.yaw)-(p.z-pose.z)*Math.sin(pose.yaw))/scale,y:p.y/scale,z:((p.x-pose.x)*Math.sin(pose.yaw)+(p.z-pose.z)*Math.cos(pose.yaw))/scale});
/** A supporting foot remains at its world-space contact until the next swing. */
export class PlantedFoot {
 private anchor?:FootPoint;private lift?:FootPoint;private landing?:FootPoint;private swinging=false;private previous?:FloorPose;private forcedAt?:number;
 sample(pose:FloorPose,neutral:FootPoint,scale:number,cycle:number,age:number,liftHeight:number,reach:number):FootPoint{
  const phase=((cycle%1)+1)%1,want=phase>.61,target=world(neutral,pose,scale),moved=this.previous?Math.hypot(pose.x-this.previous.x,pose.z-this.previous.z):0;
  if(!this.anchor||moved>scale*5){this.anchor=target;this.swinging=false;this.forcedAt=undefined;}
  if(!want&&!this.swinging&&Math.hypot(this.anchor.x-target.x,this.anchor.z-target.z)>reach*scale*.65){this.forcedAt=age;}
  const forced=this.forcedAt!==undefined,swing=want||forced;
  if(swing&&!this.swinging){this.lift={...this.anchor};this.landing={...target};this.swinging=true;}
  let foot=this.anchor;
  if(swing){const t=Math.min(1,forced?(age-this.forcedAt!)/85:(phase-.61)/.39);this.landing=target;foot={x:this.lift!.x+(target.x-this.lift!.x)*t,y:Math.sin(t*Math.PI)*liftHeight*scale,z:this.lift!.z+(target.z-this.lift!.z)*t};if(forced&&t>=1){this.anchor=target;this.forcedAt=undefined;this.swinging=false;}}
  else if(this.swinging){this.anchor=this.landing||target;foot=this.anchor;this.swinging=false;}
  this.previous={...pose};return local(foot,pose,scale);
 }
 reset(){this.anchor=undefined;this.previous=undefined;this.forcedAt=undefined;this.swinging=false;}
}
