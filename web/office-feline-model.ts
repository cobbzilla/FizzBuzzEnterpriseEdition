import {tabletVomit} from './office-tablet-vomit.ts';
import {isHallway,messHallways,type MessPlace} from './office-mess-address.ts';
import {officeEntrances,type EntranceId,type OfficeEntrance} from './office-entrances.ts';
import type {TractionCoordinator} from './office-traction-model.ts';
import {addresses,foundingEstate,layoutToken,type EstateLayout} from './office-layout.ts';
import type {OfficeDesign} from './office-design-model.ts';
import {floorClear,floorLocal,floorRoom,sweptDistance,custodialPolicy,type CustodialCoordinator,type CustodialSnapshot,type FloorPose} from './office-custodial-model.ts';
import {golfWorld} from './office-putting-course.ts';
import type {PuttingCoordinator,GolfMotion} from './office-putting-model.ts';
import type {GroundActor} from './office-actor-paths.ts';
import {FelineFloor,messRadius,type FelineMess,type MessKind,type FloorPoint,type MessSite} from './office-feline-floor.ts';

export const felinePolicy={firstVisitMinMs:30000,firstVisitMaxMs:60000,visitMinMs:45000,visitMaxMs:90000,gapMinMs:180000,gapMaxMs:300000,messChance:.6,defecationChance:.66,hallwayChance:.2,warningMs:3000,boardingMs:1000,boardingRemainingMs:20000} as const;
export type FelineSound='gentle'|'aggressive'|'defecate'|'hairball'|'paw-ball'|'hop'|'scamper'|'pest-play'|'pest-eat'|'spray-trigger'|'spray-water'|'defecation-clean'|'hairball-clean';
export interface FelineEvent {id:number;sound:FelineSound;variant:number;x:number;z:number;message:string}
export interface CatPassage {kind:'enter'|'exit';entrance:EntranceId;crossing:boolean;urgent?:boolean}
export interface PassengerGrab {elapsed:number;pests:number[];target:FloorPoint}
export type CatMode='enter'|'leave'|'walk'|'sniff'|'groom'|'mess'|'crouch'|'paw'|'sit'|'flee'|'board'|'ride'|'play';
export interface OfficeCat extends FloorPose {passage?:CatPassage;visit:number;elapsed:number;duration:number;mode:CatMode;modeMs:number;target?:FloorPoint;path:FloorPoint[];mess?:MessKind;messRoom?:MessPlace;deposit?:MessSite;messDone:boolean;messAt:number;meowAt:number;decisionAt:number;warning?:{round:string;hole:number;remaining:number};paw?:{from:FloorPoint;to:FloorPoint;elapsed:number;taps:number};claim?:{drive:number;pest:number;remaining:number;eat:boolean};offer?:{drive:number;destination:FloorPoint;still:number};ride?:{drive:number;destination:FloorPoint;grab?:PassengerGrab};delivered:boolean;boardingOffered:boolean;fleeMs?:number}
export interface FelineSnapshot {version:1;enabled:boolean;cat?:OfficeCat;serial:number;eventSerial:number;events:FelineEvent[];nextVisitMs:number;messRevision:number;messCount:number;protectedRound?:string;notice:string;cleaned:number;targetMode:'pest'|'mess'|'passenger';persistent:boolean}
export interface FelineSaved {version:1;enabled:boolean;cat?:OfficeCat;serial:number;messSerial:number;eventSerial:number;nextVisitMs:number;protectedRound?:string;golfEpisodes:string[];cleaned:number;randomState:number;variants:Partial<Record<FelineSound,number>>;targetMode:'pest'|'mess'|'passenger'}
export type FelineReward='cleanup'|'cleanupTen'|'dismissal'|'chauffeur'|'caddie';
export interface FelineContext {active:boolean;allow:boolean;unlocked:boolean;run?:string;robot:CustodialCoordinator;putting:PuttingCoordinator;actors?:readonly GroundActor[];plane?:boolean}
const distance=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z),finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n),integer=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0;
const front=(p:FloorPose)=>({x:p.x+Math.sin(p.yaw)*.19,z:p.z+Math.cos(p.yaw)*.19});
const pathLength=(path:readonly FloorPoint[])=>path.reduce((n,p,i)=>i?n+distance(path[i-1],p):0,0);

/** One cat, one clock, atomic pest claims; no view owns a visit or reward. */
export class FelineCoordinator {
 private traction?:TractionCoordinator;private slip={x:0,z:0,ms:0};private lastSlip=-10000;private protectedBall?:FloorPoint;
 bindTraction(surface:TractionCoordinator){this.traction=surface;}
 private robot?:CustodialCoordinator;
 bindCustodial(robot:CustodialCoordinator){this.robot=robot;robot.interceptIntake((drive,pest,pose)=>{
  const c=this.cat,ride=c?.ride;if(!c||!ride||ride.drive!==drive||!this.enabled||c.passage||c.elapsed>=c.duration||!robot.claimPest(drive,pest.id))return;
  const dx=pest.x-pose.x,dz=pest.z-pose.z,prior=ride.grab;
  if(prior&&prior.elapsed>=300){this.finishGrab(robot);ride.grab=undefined;}
  ride.grab={elapsed:0,pests:[...(ride.grab?.pests||[]),pest.id],target:{x:dx*Math.cos(pose.yaw)-dz*Math.sin(pose.yaw),z:dx*Math.sin(pose.yaw)+dz*Math.cos(pose.yaw)}};
  this.sound('pest-play','The passenger stole '+pest.species+' from the intake. No Roomba credit.',pose);
 });}
 private finishGrab(robot:CustodialCoordinator){const ride=this.cat?.ride;if(!ride?.grab)return;let eaten=false;for(const id of ride.grab.pests)eaten=robot.releasePest(ride.drive,id,true)||eaten;if(eaten)this.sound('pest-eat','Executive snack acquired. No Roomba credit.');}
 readonly floor:FelineFloor;private layout:EstateLayout;private design?:OfficeDesign;private enabled=true;private cat?:OfficeCat;private serial=0;private messSerial=0;private eventSerial=0;private events:FelineEvent[]=[];private randomState=0x43F311;private variants:Partial<Record<FelineSound,number>>={};private nextVisitMs=45000;private protectedRound?:string;private golfEpisodes=new Set<string>();private cleaned=0;private notice='Chief Feline Officer: attendance optional.';private persistent=true;private targetMode:FelineSnapshot['targetMode']='pest';private contact=new Set<string>();private previousRobot?:CustodialSnapshot;
 private pathRevision=-1;
 private reward:(kind:FelineReward,id:string,run?:string)=>void;private randomOverride?:()=>number;
 constructor(saved?:unknown,messes?:unknown,layout=foundingEstate,design?:OfficeDesign,reward:(kind:FelineReward,id:string,run?:string)=>void=()=>{},randomOverride?:()=>number){
  this.reward=reward;this.randomOverride=randomOverride;this.layout=layout;this.design=design;this.floor=new FelineFloor(messes,layout,design);this.nextVisitMs=this.range(30000,60000);
  const s=saved as FelineSaved|undefined;if(s?.version===1){this.enabled=s.enabled!==false;for(const field of ['serial','messSerial','eventSerial','cleaned','randomState'] as const)if(integer(s[field]))this[field]=s[field];if(finite(s.nextVisitMs))this.nextVisitMs=Math.max(0,Math.min(300000,s.nextVisitMs));if(typeof s.protectedRound==='string'&&s.protectedRound.length<=100)this.protectedRound=s.protectedRound;if(Array.isArray(s.golfEpisodes))this.golfEpisodes=new Set(s.golfEpisodes.filter(v=>typeof v==='string'&&v.length<120).slice(-3));if(s.variants&&typeof s.variants==='object')this.variants={...s.variants};if(['pest','mess','passenger'].includes(s.targetMode))this.targetMode=s.targetMode;
   const c=s.cat;if(c&&integer(c.visit)&&[c.x,c.z,c.yaw,c.elapsed,c.duration,c.meowAt,c.decisionAt,c.messAt].every(finite)&&c.duration<=90000&&c.elapsed<=c.duration&&c.elapsed>=0){this.cat=structuredClone(c);this.cat.path=[];this.cat.claim=undefined;this.cat.ride=undefined;this.cat.offer=undefined;this.cat.warning=undefined;this.cat.paw=undefined;const passage=c.passage;this.cat.passage=passage&&['enter','exit'].includes(passage.kind)&&officeEntrances(layout).some(e=>e.id===passage.entrance)?{kind:passage.kind,entrance:passage.entrance,crossing:passage.crossing===true,urgent:passage.urgent===true}:undefined;this.cat.mode=this.cat.passage?(this.cat.passage.kind==='enter'?'enter':this.cat.passage.urgent?'flee':'leave'):c.mode==='flee'?'flee':'walk';this.cat.modeMs=0;this.cat.target=undefined;this.cat.deposit=undefined;}
  }
  for(const m of this.floor.values())this.messSerial=Math.max(this.messSerial,m.id);
 }
 private random(){if(this.randomOverride)return Math.max(0,Math.min(.999999999,this.randomOverride()));let t=this.randomState=(this.randomState+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}
 private range(min:number,max:number){return min+(max-min)*this.random();}
 get snapshot():FelineSnapshot{return {version:1,enabled:this.enabled,cat:this.cat?structuredClone(this.cat):undefined,serial:this.serial,eventSerial:this.eventSerial,events:this.events,nextVisitMs:this.nextVisitMs,messRevision:this.floor.revision,messCount:this.floor.size,protectedRound:this.protectedRound,notice:this.notice,cleaned:this.cleaned,targetMode:this.targetMode,persistent:this.persistent};}
 saved():FelineSaved{return {version:1,enabled:this.enabled,cat:this.cat?structuredClone(this.cat):undefined,serial:this.serial,messSerial:this.messSerial,eventSerial:this.eventSerial,nextVisitMs:this.nextVisitMs,protectedRound:this.protectedRound,golfEpisodes:[...this.golfEpisodes],cleaned:this.cleaned,randomState:this.randomState,variants:{...this.variants},targetMode:this.targetMode};}
 get active(){return !!this.cat;}
 storageAvailable(value:boolean){this.persistent=value;}
 configure(enabled:boolean,robot?:CustodialCoordinator){this.enabled=enabled;if(!enabled)this.beginExit(robot);}
 cycleTarget(){const modes=['pest',...(this.floor.size?['mess']:[]),...(this.cat?.ride?['passenger']:[])] as FelineSnapshot['targetMode'][];this.targetMode=modes[(modes.indexOf(this.targetMode)+1)%modes.length];}
 private sound(sound:FelineSound,message:string,p:FloorPoint=this.cat||{x:0,z:0}){const count=sound==='gentle'?4:sound==='aggressive'?5:sound==='defecate'||sound==='hairball'?4:1,previous=this.variants[sound];let variant=1+Math.floor(this.random()*(previous&&count>1?count-1:count));if(previous&&count>1&&variant>=previous)variant++;this.variants[sound]=variant;this.notice=message;this.events=[...this.events,{id:++this.eventSerial,sound,variant,x:p.x,z:p.z,message}].slice(-24);}
 environment(layout:EstateLayout,design?:OfficeDesign){if(layoutToken(layout)!==layoutToken(this.layout)&&this.cat){const c=this.cat;if(c.passage?.crossing){const old=officeEntrances(this.layout).find(e=>e.id===c.passage!.entrance)!,next=officeEntrances(layout).find(e=>e.id===c.passage!.entrance)!;c.x+=next.x-old.x;c.z+=next.z-old.z;}else{const room=floorRoom(c,this.layout);if(room){const old=addresses(this.layout).placement(room),next=addresses(layout).placement(room),p=addresses(layout).local(room,{...floorLocal(c,old),y:0});c.x=p.x;c.z=p.z;c.yaw+=next.yaw-old.yaw;}else{c.x=Math.max(layout.bounds.minX+.24,Math.min(layout.bounds.maxX-.24,c.x));c.z=Math.max(layout.bounds.minZ+.24,Math.min(layout.bounds.maxZ-.24,c.z));}}this.pathRevision=-1;c.path=[];c.target=undefined;c.deposit=undefined;c.offer=undefined;if(c.ride){if(this.robot)this.finishGrab(this.robot);c.ride=undefined;c.mode='walk';}c.warning=undefined;c.paw=undefined;}this.layout=layout;this.design=design;this.floor.environment(layout,design);}
 private go(target:FloorPoint,mode:CatMode='walk'){const c=this.cat!;c.path=this.floor.path(c,target,.18);this.pathRevision=this.floor.revision;c.target=target;c.mode=mode;}
 private arrive(){const mess=this.random()<felinePolicy.messChance?(this.random()<felinePolicy.defecationChance?'defecation':'hairball'):undefined;const gates=officeEntrances(this.layout).filter(e=>floorClear(e.inside,.18,this.layout,this.design)&&this.floor.clear(e.outside,e.inside));if(!gates.length){this.nextVisitMs=1000;return;}const gate=gates[Math.floor(this.random()*gates.length)];this.cat={passage:{kind:'enter',entrance:gate.id,crossing:true},x:gate.outside.x,z:gate.outside.z,yaw:gate.yaw,visit:++this.serial,elapsed:0,duration:this.range(45000,90000),mode:'enter',modeMs:0,path:[],mess,messDone:!mess,messAt:this.range(9000,18000),meowAt:this.range(15000,30000),decisionAt:0,delivered:false,boardingOffered:false};this.replan();this.sound('gentle','The Chief Feline Officer is entering through the '+gate.id+' entrance.');}
 private depart(robot?:CustodialCoordinator){const c=this.cat;if(c?.claim)robot?.releasePest(c.claim.drive,c.claim.pest,false);this.notice='The Chief Feline Officer has left through the '+c?.passage?.entrance+' exit.';this.cat=undefined;this.nextVisitMs=this.range(180000,300000);this.contact.clear();if(this.targetMode==='passenger')this.targetMode='pest';}
 spray(round:string,owner:string,putting:PuttingCoordinator,run?:string){const c=this.cat,r=putting.snapshot.round;if(!c||!r||r.id!==round||r.owner!==owner||r.status!=='active'||this.protectedRound===round||!c.warning&&c.mode!=='paw')return false;this.protectedRound=round;c.warning=undefined;c.paw=undefined;this.beginExit(undefined,true);putting.cancelCharge();this.sound('spray-trigger','Motion to dismiss: approved.');this.sound('spray-water','This golf round is protected from feline interference.');this.sound('aggressive','The Chief Feline Officer objects.');this.sound('scamper','Feline management has left the meeting.');this.reward('dismissal',r.id,run);return true;}
 private gate(){return officeEntrances(this.layout).find(e=>e.id===this.cat!.passage!.entrance)!;}
 private crossingPath(gate:OfficeEntrance,enter:boolean){const c=this.cat!,target=enter?gate.inside:gate.outside;return this.floor.clear(c,target)?[{x:c.x,z:c.z},target]:[];}
 private replan(){
  const c=this.cat!;this.pathRevision=this.floor.revision;
  if(c.passage?.crossing){c.target=c.passage.kind==='enter'?this.gate().inside:this.gate().outside;c.path=this.crossingPath(this.gate(),c.passage.kind==='enter');return;}
  if(c.passage?.kind==='exit'){
   const gates=officeEntrances(this.layout),preferred=this.gate(),others=gates.filter(e=>e.id!==preferred.id),offset=Math.floor(this.random()*others.length);
   for(const gate of [preferred,...others.slice(offset),...others.slice(0,offset)]){if(!this.floor.clear(gate.inside,gate.outside))continue;const path=this.floor.path(c,gate.inside,.18);if(path.length){c.passage.entrance=gate.id;c.target=gate.inside;c.path=path;return;}}
   c.path=[];c.target=preferred.inside;this.notice='The Chief Feline Officer is waiting for a clear exit.';return;
  }
  if(c.target)c.path=this.floor.path(c,c.target,.18);
 }
 private beginExit(robot?:CustodialCoordinator,urgent=false){
  const c=this.cat;if(!c||c.passage?.kind==='exit')return;
  if(c.claim)robot?.releasePest(c.claim.drive,c.claim.pest,false);if(robot)this.finishGrab(robot);
  if(c.ride){const landing=this.floor.nearestOpen({x:c.x+Math.cos(c.yaw)*.65,z:c.z-Math.sin(c.yaw)*.65});if(landing){c.x=landing.world.x;c.z=landing.world.z;}}
  const crossing=c.passage?.kind==='enter'&&c.passage.crossing,gates=officeEntrances(this.layout),gate=crossing?this.gate():gates[Math.floor(this.random()*gates.length)];
  c.claim=undefined;c.ride=undefined;c.offer=undefined;c.warning=undefined;c.paw=undefined;c.deposit=undefined;c.path=[];c.mode=urgent?'flee':'leave';c.modeMs=0;c.passage={kind:'exit',entrance:gate.id,crossing:!!crossing,urgent};this.slip.ms=0;
  if(this.targetMode==='passenger')this.targetMode='pest';this.notice='The Chief Feline Officer is heading for an exit.';this.replan();
 }
 private advancePassage(ms:number,robot:CustodialCoordinator){
  const c=this.cat!,p=c.passage!;if(this.pathRevision!==this.floor.revision)this.replan();this.move(ms,p.urgent?2.4:1.15);
  if(c.path.length||!c.target||distance(c,c.target)>.001)return;
  if(p.kind==='enter'){c.passage=undefined;c.mode='walk';c.target=undefined;c.decisionAt=c.elapsed;this.notice='The Chief Feline Officer has entered the office.';}
  else if(p.crossing)this.depart(robot);
  else {p.crossing=true;this.replan();}
 }
 private move(ms:number,speed=1.15){
  const c=this.cat!,before={x:c.x,z:c.z},yaw=c.yaw;if(this.pathRevision!==this.floor.revision)this.replan();let remaining=ms/1000*speed;
  while(remaining>0&&c.path.length){const target=c.path[0],d=distance(c,target);if(d<.001){c.path.shift();continue;}c.yaw=Math.atan2(target.x-c.x,target.z-c.z);const amount=Math.min(remaining,d),next={x:c.x+(target.x-c.x)/d*amount,z:c.z+(target.z-c.z)/d*amount};if(!this.floor.clear(c,next)){c.path=[];break;}if(!this.floor.clear(before,next))break;c.x+=(target.x-c.x)/d*amount;c.z+=(target.z-c.z)/d*amount;remaining-=amount;if(amount>=d-.00001)c.path.shift();}
  if(c.mode==='walk'&&!c.offer&&!c.claim){
   const strength=this.traction?.strength(before)||0,turn=Math.abs(Math.atan2(Math.sin(c.yaw-yaw),Math.cos(c.yaw-yaw)));
   if(strength&&turn>.5&&c.elapsed-this.lastSlip>3000&&distance(c,before)>.0001){this.lastSlip=c.elapsed;this.slip={x:Math.sin(yaw)*.6*strength,z:Math.cos(yaw)*.6*strength,ms:250};this.traction?.cue('cat-paw-scrabble',2500);}
   if(this.slip.ms>0){const dt=Math.min(ms,this.slip.ms)/1000,next={x:c.x+this.slip.x*dt,z:c.z+this.slip.z*dt};this.slip.ms-=ms;if(floorClear(next,.18,this.layout,this.design)&&this.floor.clear(c,next)&&(!this.protectedBall||sweptDistance(this.protectedBall,before,next)>.4)){c.x=next.x;c.z=next.z;}else this.slip.ms=0;}
  }else this.slip.ms=0;
  return !c.path.length;
 }
 tabletVomit(point:FloorPoint){const spot=this.floor.nearestOpen({x:point.x,z:point.z+.5},point);if(!spot)return;const added=this.floor.add({id:++this.messSerial,visit:0,kind:'vomit',room:spot.room,x:spot.x,z:spot.z});if(added){this.sound('hairball','The tabulator has rejected its working conditions.',point);return tabletVomit(point,spot.world);}}
 private bump(key:string,touching:boolean,message:string){if(touching){if(!this.contact.has(key))this.sound('aggressive',message);this.contact.add(key);}else this.contact.delete(key);}
 /** Return body/paw motion for the same physical slice used by golf. */
 advance(ms:number,context:FelineContext):GolfMotion[]{
  if(!finite(ms)||ms<0)return[];const dt=Math.min(250,ms),robot=context.robot.snapshot,r=context.putting.snapshot.round;
  // Ending practice can freeze the visit immediately. Release transient drive
  // ownership before that clock gate so passengers and claims cannot linger.
  const passenger=this.cat;
  if(passenger?.ride&&robot.drive?.id!==passenger.ride.drive){const landing=this.floor.nearestOpen({x:passenger.x+Math.cos(passenger.yaw)*.65,z:passenger.z-Math.sin(passenger.yaw)*.65});if(landing){passenger.x=landing.world.x;passenger.z=landing.world.z;}passenger.ride=undefined;passenger.mode='sit';passenger.path=[];passenger.target=undefined;this.targetMode='pest';}
  if(passenger?.claim&&robot.drive?.id!==passenger.claim.drive){passenger.claim=undefined;passenger.mode='groom';}
  if(passenger?.offer&&robot.drive?.id!==passenger.offer.drive){passenger.offer=undefined;passenger.mode='sit';}
  if(this.protectedRound&&(!r||r.id!==this.protectedRound||!['active','suspended'].includes(r.status)))this.protectedRound=undefined;
  this.protectedBall=r&&r.id===this.protectedRound?r.ball:undefined;
  if(!context.allow){this.previousRobot=robot;return[];}
  // Cleanup remains available even with visits switched off, and never happens without movement.
  const a=this.previousRobot?.drive,b=robot.drive;this.previousRobot=robot;
  if(a&&b&&a.id===b.id&&b.moving){for(const m of this.floor.query(front(a.pose),front(b.pose),.35+messRadius)){if(this.floor.remove(m.id)){this.cleaned++;this.sound(m.kind==='defecation'?'defecation-clean':'hairball-clean','Mess removed. '+(context.run?'+5,000 points.':'Practice cleanup.'),m.world);this.reward('cleanup',String(m.id),context.run);if(this.cleaned===10)this.reward('cleanupTen','10',context.run);}}}
  if(!context.active)return[];
  if(!this.cat){if(!this.enabled)return[];this.nextVisitMs-=dt;if(this.nextVisitMs<=0)this.arrive();return[];}
  const c=this.cat,before={x:c.x,z:c.z};c.elapsed=Math.min(c.duration,c.elapsed+dt);c.modeMs+=dt;
  if(c.mode!=='walk'||c.offer||c.claim)this.slip.ms=0;
  if((c.elapsed>=c.duration||!this.enabled||c.mode==='flee')&&c.passage?.kind!=='exit')this.beginExit(context.robot,c.mode==='flee');
  if(c.passage){const sprayed=c.passage.urgent;this.advancePassage(dt,context.robot);return sprayed?[]:[{key:'cat-body',kind:'cat',name:'the Chief Feline Officer',radius:.18,from:before,to:{x:c.x,z:c.z}}];}
  if(c.ride){if(!b||b.id!==c.ride.drive){c.ride=undefined;c.mode='walk';c.path=[];this.targetMode='pest';}else{c.x=b.pose.x-Math.sin(b.pose.yaw)*.09;c.z=b.pose.z-Math.cos(b.pose.yaw)*.09;c.yaw=b.pose.yaw;
   if(c.elapsed>=c.meowAt){this.sound('gentle','Your executive passenger has a comment.');c.meowAt=c.elapsed+this.range(4000,7000);}
   if(c.ride.grab){c.ride.grab.elapsed+=dt;if(c.ride.grab.elapsed>=300)this.finishGrab(context.robot);if(c.ride.grab.elapsed>=900)c.ride.grab=undefined;}
   if(distance(c,c.ride.destination)<.6){this.finishGrab(context.robot);c.delivered=true;c.ride=undefined;const landing=this.floor.nearestOpen({x:c.x+Math.cos(c.yaw)*.65,z:c.z-Math.sin(c.yaw)*.65});if(landing){c.x=landing.world.x;c.z=landing.world.z;}c.mode='sit';c.modeMs=0;this.sound('hop','Executive passenger delivered. '+(context.run?'+2,500 points.':'Practice delivery.'));this.reward('chauffeur',String(c.visit),context.run);this.targetMode='pest';}return[];}}
  if(b&&!c.offer){const touch=b.moving&&distance(c,b.pose)<.46;this.bump('roomba',touch,'The Chief Feline Officer objects to being rear-ended.');if(touch){c.path=[];const next={x:c.x+Math.sin(b.pose.yaw)*.06,z:c.z+Math.cos(b.pose.yaw)*.06};if(this.floor.clear(c,next)&&floorClear(next,.18,this.layout,this.design))Object.assign(c,next);}}
  if(r&&c.mode!=='paw')this.bump('ball',r.ball.state==='rolling'&&distance(c,r.ball)<.26,'The Chief Feline Officer objects to golf-ball contact.');
  // A seated cat never seals the cup. Moving golf balls retain their ordinary collision path.
  if(r&&distance(c,golfWorld(r.course,r.course.cup))<.4&&r.ball.state==='rolling'&&distance(c,r.ball)<1){const point=this.floor.nearestOpen({x:c.x+.8,z:c.z});if(point){c.x=point.world.x;c.z=point.world.z;c.path=[];c.target=undefined;c.mode='walk';this.sound('hop','The cup has been vacated.');return[];}}
  if(c.claim){const p=b?.id===c.claim.drive?b.pests.find(p=>p.id===c.claim!.pest):undefined;if(!p||p.state!=='claimed'){c.claim=undefined;c.mode='walk';}else{c.claim.remaining-=dt;c.mode='play';c.yaw=Math.atan2(p.x-c.x,p.z-c.z);if(c.claim.remaining<=0){const eat=c.claim.eat;context.robot.releasePest(c.claim.drive,c.claim.pest,eat);this.sound(eat?'pest-eat':'pest-play',eat?'Feline catering collected a pest. No Roomba credit.':'The pest escaped the meeting. No Roomba credit.');c.claim=undefined;c.mode='groom';c.modeMs=0;c.decisionAt=c.elapsed+2500;}return[];}}
  if(c.offer){if(!b||b.id!==c.offer.drive||custodialPolicy.driveMs-b.elapsed<20000){c.offer=undefined;c.mode='walk';}else{c.offer.still=!b.moving&&distance(c,b.pose)<.85?c.offer.still+dt:0;c.mode='board';if(c.offer.still>=1000){c.ride={drive:b.id,destination:c.offer.destination};c.offer=undefined;c.mode='ride';c.modeMs=0;c.meowAt=c.elapsed+this.range(4000,7000);this.targetMode='passenger';this.sound('hop','Executive passenger aboard. Follow the sun.');this.sound('gentle','Your executive passenger is aboard.');return[];}}}
  if(c.elapsed>=c.meowAt){this.sound('gentle','A routine feline status report.');c.meowAt=c.elapsed+this.range(15000,30000);}
  // A deliberate paw sweep is physical motion. It cannot collect a pest or count as a second body hit.
  if(c.paw){const p=c.paw,start=p.elapsed;p.elapsed+=dt;const at=(t:number)=>({x:p.from.x+(p.to.x-p.from.x)*Math.min(1,t/250),z:p.from.z+(p.to.z-p.from.z)*Math.min(1,t/250)}),motion:GolfMotion={key:'cat-paw:'+c.visit,kind:'cat',name:'the Chief Feline Officer',radius:.08,from:at(start),to:at(p.elapsed)};if(p.elapsed>=250){if(p.taps>1){p.elapsed=0;p.taps--;this.sound('paw-ball','Supplemental feline golf advice.');}else{c.paw=undefined;c.warning=undefined;c.mode='groom';c.modeMs=0;c.decisionAt=c.elapsed+3000;}}return[motion];}
  if(c.warning){if(!r||r.id!==c.warning.round||r.hole!==c.warning.hole||r.ball.state!=='resting'||this.protectedRound===r.id){c.warning=undefined;c.path=[];c.mode='walk';}else{c.warning.remaining-=dt;c.mode='crouch';if(distance(c,r.ball)>.48){if(!c.path.length)this.go(r.ball,'crouch');this.move(dt,.9);}if(c.warning.remaining<=0&&distance(c,r.ball)<.5){const angle=Math.atan2(r.ball.x-c.x,r.ball.z-c.z);c.yaw=angle;c.paw={from:{x:r.ball.x-Math.sin(angle)*.16,z:r.ball.z-Math.cos(angle)*.16},to:{x:r.ball.x+Math.sin(angle)*.16,z:r.ball.z+Math.cos(angle)*.16},elapsed:0,taps:this.random()<.5?1:2};c.mode='paw';this.sound('aggressive','The Chief Feline Officer attacks the ball.');this.sound('paw-ball','Unauthorized caddie intervention.');}return[];}}
  if(c.mode==='mess'){if(c.modeMs>=1800&&c.deposit){const spot=c.deposit;if(distance(spot.world,c)<.6&&this.floor.add({id:++this.messSerial,visit:c.visit,kind:c.mess!,room:spot.room,x:spot.x,z:spot.z})){c.messDone=true;c.deposit=undefined;c.target=undefined;c.mode='groom';c.modeMs=0;c.decisionAt=c.elapsed+2000;}else{c.mode='walk';c.path=[];c.target=undefined;c.deposit=undefined;}}return[];}
  if(!c.messDone&&c.elapsed>=c.messAt){
   if(!c.deposit){if(!c.messRoom)c.messRoom=this.random()<felinePolicy.hallwayChance?messHallways(this.layout)[Math.floor(this.random()*10)].id:this.layout.placements[Math.floor(this.random()*this.layout.placements.length)].room;
    const spot=this.floor.depositSite(c.messRoom,this.random());if(spot){const approaches=Array.from({length:12},(_,i)=>({x:spot.world.x+Math.sin(i*Math.PI/6)*.43,z:spot.world.z+Math.cos(i*Math.PI/6)*.43})).filter(p=>floorClear(p,.18,this.layout,this.design)&&this.floor.clear(p)).sort((a,b)=>distance(a,c)-distance(b,c));for(const approach of approaches){const path=this.floor.path(c,approach,.18);if(path.length){c.deposit=spot;c.path=path;c.target=approach;c.mode='walk';this.pathRevision=this.floor.revision;break;}}}
    if(!c.deposit){c.messAt=c.elapsed+1000;return[];}
   }
   if(this.move(dt)&&c.target&&distance(c,c.target)<.05){c.yaw=Math.atan2(c.deposit.world.x-c.x,c.deposit.world.z-c.z)+(c.mess==='defecation'?Math.PI:0);c.mode='mess';c.modeMs=0;this.sound(c.mess==='defecation'?'defecate':'hairball',isHallway(c.deposit.room)?'A statement of authority is being deposited in the hallway.':c.mess==='defecation'?'An unscheduled deposit is being processed.':'A hairball has failed its exit interview.');}
   if(!c.path.length&&c.mode==='walk'&&c.target&&distance(c,c.target)>=.05){c.deposit=undefined;c.target=undefined;c.messAt=c.elapsed+1000;}
   return[{key:'cat-body',kind:'cat',name:'the Chief Feline Officer',radius:.18,from:before,to:c}];
  }
  const episode=r?r.id+':'+r.hole:'';
  if(r&&r.status==='active'&&r.ball.state==='resting'&&this.protectedRound!==r.id&&!this.golfEpisodes.has(episode)&&c.elapsed>5000&&distance(c,r.ball)<4){this.golfEpisodes=new Set([...this.golfEpisodes].filter(k=>k.startsWith(r.id+':')));this.golfEpisodes.add(episode);c.warning={round:r.id,hole:r.hole,remaining:3000};this.go(r.ball,'crouch');this.notice='Feline golf inspection approaching. Spray to protect this round.';return[];}
  if(b&&c.elapsed>=c.decisionAt&&!c.offer){const pest=b.pests.filter(p=>p.state==='chasing').sort((a,b)=>distance(a,c)-distance(b,c))[0];if(pest&&distance(pest,c)<1.5){if(distance(pest,c)<.42&&context.robot.claimPest(b.id,pest.id)){c.claim={drive:b.id,pest:pest.id,remaining:this.range(1500,3500),eat:this.random()<.7};c.mode='play';this.sound('pest-play','Feline management has claimed '+pest.species+'.');return[];}this.go(pest);c.decisionAt=c.elapsed+500;}
   if(!c.boardingOffered&&!c.delivered&&custodialPolicy.driveMs-b.elapsed>=20000&&distance(c,b.pose)<1.3&&this.random()<.02){c.boardingOffered=true;const room=floorRoom(c,this.layout)||'reception',spot=this.floor.nearestOpen(addresses(this.layout).local(room,{x:2.3,y:0,z:1.4}));if(spot){const path=this.floor.path(b.pose,spot.world);if(path.length&&pathLength(path)/custodialPolicy.speed*1000+7000<custodialPolicy.driveMs-b.elapsed){c.offer={drive:b.id,destination:spot.world,still:0};c.mode='board';c.path=[];this.notice='Executive passenger request. Stop beside the cat to accept.';}}}
  }
  if(context.actors?.some(a=>distance(a,c)<.8)||context.plane&&c.mode!=='board'){if(c.elapsed>=c.decisionAt){const away=this.floor.nearestOpen({x:c.x+1,z:c.z+1});if(away)this.go(away.world);c.decisionAt=c.elapsed+1500;}}
  if(!c.offer&&c.elapsed>=c.decisionAt&&!c.path.length){const room=this.layout.placements[Math.floor(this.random()*this.layout.placements.length)].room,target=this.floor.nearestOpen(this.floor.preferred(room,this.random()));if(target)this.go(target.world);c.decisionAt=c.elapsed+this.range(3000,7000);}
  if(c.path.length&&!c.offer){this.move(dt);if(!c.path.length){c.mode=this.random()<.5?'sniff':'sit';c.modeMs=0;}}
  return[{key:'cat-body',kind:'cat',name:'the Chief Feline Officer',radius:.18,from:before,to:{x:c.x,z:c.z}}];
 }
}
