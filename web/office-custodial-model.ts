import type {TractionCoordinator} from './office-traction-model.ts';
import {pestBehavior,wrapAngle,type PestMotion} from './office-pest-anatomy.ts';
import {addresses,foundingEstate,type EstateLayout} from './office-layout.ts';
import type {OfficeDesign} from './office-design-model.ts';
import {officeGolfSolids,solidClear,type FloorSolid} from './office-putting-geometry.ts';
import type {RoomId} from './office-content.ts';

export const custodialPolicy={driveMs:60000,parkingMs:0,cooldownMs:20000,inputLeaseMs:350,disconnectMs:5000,radius:.28,speed:1.9,turn:2.5,maxPests:12,maxActivePests:3,spawnCutoffMs:5000} as const;
export const pestCatalog=[
 {id:'cockroach',name:'Cockroach',color:'#69412b',legs:6,size:.12,tier:'agile',motion:'wall'},
 {id:'ant',name:'Ant',color:'#8e3628',legs:6,size:.07,tier:'standard',motion:'corners'},
 {id:'house-spider',name:'House spider',color:'#49334f',legs:8,size:.11,tier:'agile',motion:'sideways'},
 {id:'house-centipede',name:'House centipede',color:'#a87938',legs:30,size:.13,tier:'expert',motion:'bursts'},
 {id:'cricket',name:'Cricket',color:'#47713c',legs:6,size:.11,tier:'expert',motion:'hops'},
 {id:'silverfish',name:'Silverfish',color:'#71939f',legs:6,size:.10,tier:'agile',motion:'curves'},
 {id:'earwig',name:'Earwig',color:'#704e35',legs:6,size:.10,tier:'standard',motion:'reverse'},
 {id:'woodlouse',name:'Woodlouse',color:'#65777e',legs:14,size:.09,tier:'standard',motion:'curl'},
 {id:'carpet-beetle',name:'Carpet beetle',color:'#ad7047',legs:6,size:.08,tier:'standard',motion:'arcs'},
 {id:'millipede',name:'Millipede',color:'#8a5341',legs:150,size:.13,tier:'standard',motion:'winding'},
 {id:'weevil',name:'Weevil',color:'#94834e',legs:6,size:.08,tier:'standard',motion:'stutter'},
 {id:'stink-bug',name:'Stink bug',color:'#678047',legs:6,size:.10,tier:'agile',motion:'shuffle'},
] as const;
export type PestId=typeof pestCatalog[number]['id'];
export type CustodialRule='custodialClean'|'custodialComplete'|'custodialStandard'|'custodialAgile'|'custodialExpert'|'custodialEscape';
export interface FloorPose {x:number;z:number;yaw:number}
export interface CustodialPest extends FloorPose {id:number;species:PestId;age:number;state:'chasing'|'captured'|'escaped'|'claimed'|'eaten';rare:boolean;hop:number;moving:boolean;decisionAt:number;pauseUntil:number;escapeAt:number;travel?:number;targetYaw?:number;motion?:PestMotion;posePhase?:number}
export interface CustodialScrap {id:number;x:number;z:number;cleaned:boolean}
export interface CustodialDrive {id:number;owner:string;run?:string;elapsed:number;phase:'driving'|'parking';pose:FloorPose;moving:boolean;carpet:boolean;polishing?:boolean;sliding?:boolean;nextCooldownMs:number;pests:CustodialPest[];scraps:CustodialScrap[];captures:number;points:number;nextSpawn:number;drivenMs:number;bump:number;pestBudget:number;speciesOrder:PestId[]}
export interface CustodialSnapshot {unlocked:boolean;cooldownMs:number;bankMs?:number;serial:number;pose:FloorPose;drive?:CustodialDrive;notice:string;event:number}
export interface CustodialSaved {version:1;unlocked:boolean;cooldownMs:number;bankMs?:number;serial:number;pose?:FloorPose}
interface IncidentBank {generation:number;remaining:number}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const positive=(n:unknown)=>finite(n)&&n>0&&n<=custodialPolicy.cooldownMs;
const distance=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
export function floorLocal(p:{x:number;z:number},room:EstateLayout['placements'][number]){const c=Math.cos(room.yaw),s=Math.sin(room.yaw),x=p.x-room.position.x,z=p.z-room.position.z;return {x:x*c-z*s,z:x*s+z*c};}
export function floorRoom(p:{x:number;z:number},layout:EstateLayout):RoomId|undefined{return layout.placements.find(room=>{const a=floorLocal(p,room);return Math.abs(a.x)<3.2&&Math.abs(a.z)<2.8;})?.room;}
const floorGeometry=new WeakMap<EstateLayout,{design?:OfficeDesign;solids:Map<RoomId,FloorSolid[]>}>();
/** Raised seats and tabletops admit the robot; their supports and low furniture do not. */
export function floorClear(p:{x:number;z:number},radius:number,layout:EstateLayout,design?:OfficeDesign):boolean {
 if(!finite(p.x)||!finite(p.z)||p.x<layout.bounds.minX+radius||p.x>layout.bounds.maxX-radius||p.z<layout.bounds.minZ+radius||p.z>layout.bounds.maxZ-radius)return false;
 let geometry=floorGeometry.get(layout);if(!geometry||geometry.design!==design){geometry={design,solids:new Map(layout.placements.map(r=>[r.room,officeGolfSolids(r.room,r.partition,design).filter(s=>s.name!=='skirting')]))};floorGeometry.set(layout,geometry);}
 for(const room of layout.placements){
  const q=floorLocal(p,room);
  if(Math.abs(q.x)>3.5+radius||Math.abs(q.z)>3+radius)continue;
  if(geometry.solids.get(room.room)!.some(s=>!solidClear(s,q,radius)))return false;
 }
 const a=layout.amenity;if(a&&Math.abs(p.x-a.position.x)<(a.kind==='atrium'?.4:.85)+radius&&Math.abs(p.z-a.position.z)<(a.kind==='atrium'?.4:.85)+radius)return false;
 return true;
}
export function sweptDistance(p:{x:number;z:number},a:{x:number;z:number},b:{x:number;z:number}){const dx=b.x-a.x,dz=b.z-a.z,d=dx*dx+dz*dz,t=d?clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/d,0,1):0;return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}
const front=(pose:FloorPose)=>({x:pose.x+Math.sin(pose.yaw)*.19,z:pose.z+Math.cos(pose.yaw)*.19});

/** Pure authoritative simulation. No renderer, event panel or tab owns elapsed time. */
export class CustodialCoordinator {
 private intakeInterceptor?:(drive:number,pest:CustodialPest,pose:FloorPose)=>void;
 /** Resolve another actor's claim before capture accounting, in the same movement slice. */
 interceptIntake(listener:(drive:number,pest:CustodialPest,pose:FloorPose)=>void){this.intakeInterceptor=listener;}
 private traction?:TractionCoordinator;private velocity={x:0,z:0};private slide={angle:0,distance:0};private polishTip=false;
 bindTraction(surface:TractionCoordinator){this.traction=surface;}
 polish(owner:string,id:number,value:boolean){if(this.drive?.owner!==owner||this.drive.id!==id||typeof value!=='boolean')return false;this.drive.polishing=value;if(value&&!this.polishTip){this.polishTip=true;this.announce('Polish a path. Putts roll farther.');}this.changed();return true;}
 hardStop(){this.input.active=false;this.velocity={x:0,z:0};if(this.drive){this.drive.moving=false;this.drive.sliding=false;}}
 private unlocked=false;private cooldownMs=0;private bankMs?:number;private serial=0;private generation=0;private pose:FloorPose;
 private drive?:CustodialDrive;private candidates=new Map<string,IncidentBank>();private resolved=new Set<string>();private lastNow?:number;private clock=0;
 private input={forward:0,turn:0,active:false,at:-Infinity};private driverLastSeen=0;private randomState=1;private notice='Catch a stamp thief to unlock the Roomba.';private event=0;
 private layout:EstateLayout;private design?:OfficeDesign;private listeners=new Set<()=>void>();
 private readonly award:(rule:CustodialRule,drive:number,receipt:number,run?:string)=>void;
 private readonly capture:(drive:number,pest:number,species:PestId,captures:number,run?:string)=>void;
 constructor(saved?:unknown,unlocked=false,layout=foundingEstate,award:(rule:CustodialRule,drive:number,receipt:number,run?:string)=>void=()=>{},capture:(drive:number,pest:number,species:PestId,captures:number,run?:string)=>void=()=>{}){
  this.award=award;this.capture=capture;this.layout=layout;const p=addresses(layout).local('reception',{x:0,y:0,z:1.6});this.pose={x:p.x,z:p.z,yaw:0};this.unlocked=unlocked;
  if(saved&&typeof saved==='object'){
   const s=saved as CustodialSaved;if(s.version===1){this.unlocked||=s.unlocked===true;this.cooldownMs=positive(s.cooldownMs)?s.cooldownMs:0;this.bankMs=positive(s.bankMs)?s.bankMs:undefined;this.serial=Number.isSafeInteger(s.serial)&&s.serial>=0?s.serial:0;if(s.pose&&finite(s.pose.yaw)&&floorClear(s.pose,custodialPolicy.radius,layout))this.pose={...s.pose};}
  }
  if(this.unlocked)this.notice='Custodial driving privileges approved.';
 }
 subscribe(listener:()=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 private changed(){for(const listener of this.listeners)listener();}
 private announce(message:string){this.notice=message;this.event++;}
 get snapshot():CustodialSnapshot{return structuredClone({unlocked:this.unlocked,cooldownMs:this.cooldownMs,bankMs:this.bankMs,serial:this.serial,pose:this.pose,drive:this.drive,notice:this.notice,event:this.event});}
 get active(){return !!this.drive||this.cooldownMs>0;}
 /** Shared authority decides the first claimant. A claimed pest still occupies its spawn slot. */
 claimPest(drive:number,pest:number){const d=this.drive,p=d?.pests.find(p=>p.id===pest);if(!d||d.id!==drive||p?.state!=='chasing')return false;p.state='claimed';p.moving=false;return true;}
 releasePest(drive:number,pest:number,eaten:boolean){const d=this.drive,p=d?.pests.find(p=>p.id===pest);if(!d||d.id!==drive||p?.state!=='claimed')return false;p.state=eaten?'eaten':'escaped';p.moving=false;return true;}
 saved():CustodialSaved{return {version:1,unlocked:this.unlocked,cooldownMs:this.drive?.nextCooldownMs??this.cooldownMs,bankMs:this.drive?undefined:this.bankMs,serial:this.serial,pose:{...this.pose}};}
 unlock(){if(this.unlocked)return;this.unlocked=true;this.announce('Thief captured. Roomba driving privileges approved!');this.changed();}
 incidentStarted(kind:'heist'|'flight',id:number){const key=kind+':'+id;if(this.candidates.has(key)||this.resolved.has(key))return;this.candidates.set(key,{generation:this.generation,remaining:this.cooldownMs});while(this.candidates.size>16)this.candidates.delete(this.candidates.keys().next().value!);}
 incidentFinished(kind:'heist'|'flight',id:number,success:boolean){
  const key=kind+':'+id;if(this.resolved.has(key))return;this.resolved.add(key);while(this.resolved.size>128)this.resolved.delete(this.resolved.values().next().value!);
  const candidate=this.candidates.get(key);this.candidates.delete(key);
  if(!success)return;if(kind==='heist')this.unlock();if(!this.unlocked||this.drive)return;
  const bank=candidate?.generation===this.generation&&candidate.remaining>0?candidate.remaining:undefined;
  if(bank!==undefined)this.bankMs=this.bankMs===undefined?bank:Math.min(bank,this.bankMs);
  this.cooldownMs=0;this.announce('Roomba ready. Press Drive whenever you like.');this.changed();
 }
 environment(layout:EstateLayout,design?:OfficeDesign,moving=false){
  if(layout.seed!==this.layout.seed||layout.edition!==this.layout.edition){
   const oldRoom=floorRoom(this.pose,this.layout)||'reception',local=floorLocal(this.pose,addresses(this.layout).placement(oldRoom)),oldYaw=addresses(this.layout).placement(oldRoom).yaw,p=addresses(layout).local(oldRoom,{...local,y:0});
   this.pose={x:p.x,z:p.z,yaw:this.pose.yaw+addresses(layout).placement(oldRoom).yaw-oldYaw};this.input.active=false;
   if(this.drive){this.drive.pose=this.pose;for(const pest of this.drive.pests){const room=floorRoom(pest,this.layout)||oldRoom,q=floorLocal(pest,addresses(this.layout).placement(room)),next=addresses(layout).local(room,{...q,y:0});const turn=addresses(layout).placement(room).yaw-addresses(this.layout).placement(room).yaw;Object.assign(pest,{x:next.x,z:next.z,yaw:pest.yaw+turn,targetYaw:(pest.targetYaw??pest.yaw)+turn});}for(const scrap of this.drive.scraps){const room=floorRoom(scrap,this.layout)||oldRoom,q=floorLocal(scrap,addresses(this.layout).placement(room)),next=addresses(layout).local(room,{...q,y:0});Object.assign(scrap,{x:next.x,z:next.z});}}
  }
  this.layout=layout;this.design=design;if(moving)this.input.active=false;
  if(!floorClear(this.pose,custodialPolicy.radius,layout,design)){const room=floorRoom(this.pose,layout)||'reception',p=addresses(layout).local(room,{x:0,y:0,z:1.6});this.pose={x:p.x,z:p.z,yaw:addresses(layout).placement(room).yaw};if(this.drive)this.drive.pose=this.pose;}
 }
 start(owner:string,run?:string){
  if(!owner||!this.unlocked||this.drive||this.cooldownMs>0)return false;
  this.hardStop();this.slide={angle:0,distance:0};this.serial++;this.generation++;this.candidates.clear();this.randomState=(this.serial*2654435761)>>>0;this.input={forward:0,turn:0,active:false,at:this.clock};this.driverLastSeen=this.clock;
  const pestBudget=1+Math.floor(this.random()*custodialPolicy.maxPests),speciesOrder:PestId[]=pestCatalog.map(p=>p.id);
  for(let i=speciesOrder.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[speciesOrder[i],speciesOrder[j]]=[speciesOrder[j],speciesOrder[i]];}
  this.drive={id:this.serial,owner,run,elapsed:0,phase:'driving',pose:this.pose,moving:false,carpet:false,nextCooldownMs:this.bankMs??custodialPolicy.cooldownMs,pests:[],scraps:[],captures:0,points:0,nextSpawn:1000+this.random()*1000,drivenMs:0,bump:0,pestBudget,speciesOrder};this.bankMs=undefined;
  for(let i=0;i<10;i++){const yaw=this.random()*Math.PI*2,r=.7+this.random()*2.5,p={x:this.pose.x+Math.sin(yaw)*r,z:this.pose.z+Math.cos(yaw)*r};if(floorClear(p,.08,this.layout,this.design))this.drive.scraps.push({id:i,...p,cleaned:false});}
  this.announce('Floor-level authority granted. WASD or arrows to drive.');this.changed();return true;
 }
 /** A newly activated robot must not materialize over a live golf ball. */
 avoidFloorBall(ball:{x:number;z:number}){
  if(this.drive||distance(this.pose,ball)>.4)return;
  for(const radius of [.5,.8,1.2])for(let i=0;i<12;i++){const yaw=i*Math.PI/6,p={x:this.pose.x+Math.sin(yaw)*radius,z:this.pose.z+Math.cos(yaw)*radius};if(distance(p,ball)>.4&&floorClear(p,custodialPolicy.radius,this.layout,this.design)){this.pose={...p,yaw:this.pose.yaw};return;}}
 }
 steer(owner:string,id:number,forward:number,turn:number,active:boolean){
  const d=this.drive;if(!d||d.id!==id||d.owner!==owner||d.phase!=='driving'||![forward,turn].every(finite))return false;
  this.input={forward:clamp(forward,-1,1),turn:clamp(turn,-1,1),active:active===true,at:this.clock};if(!active)this.hardStop();this.driverLastSeen=this.clock;return true;
 }
 presence(owner:string,active:boolean){if(this.drive?.owner!==owner)return;this.driverLastSeen=this.clock;if(!active)this.hardStop();}
 end(owner:string,id:number){if(this.drive?.owner!==owner||this.drive.id!==id)return false;this.finish(false);this.changed();return true;}
 stop(){if(!this.drive)return;this.finish(false);this.changed();}
 practice(){if(this.drive?.run){this.drive.run=undefined;this.changed();}}
 private finish(completed:boolean){const d=this.drive;if(!d)return;if(completed&&d.drivenMs>=5000)this.pay('custodialComplete',0,500);this.cooldownMs=d.nextCooldownMs;this.hardStop();this.drive=undefined;this.announce('Cleanliness certified. '+d.captures+' pests collected.');}
 private pay(rule:CustodialRule,receipt:number,points:number){const d=this.drive!;if(d.run)d.points+=points;this.award(rule,d.id,receipt,d.run);}
 private random(){let t=this.randomState+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}
 advance(now:number,allow=true,moving=false){
  if(!finite(now))return;let dt=this.lastNow===undefined?0:Math.max(0,now-this.lastNow);this.lastNow=now;if(!allow){this.hardStop();return;}this.clock+=dt;
  if(!this.drive){if(this.cooldownMs>0){this.cooldownMs=Math.max(0,this.cooldownMs-dt);this.changed();}return;}
  // At most one minute of simulation is ever retained. A suspended tab cannot accumulate work.
  dt=Math.min(dt,custodialPolicy.driveMs+custodialPolicy.cooldownMs);
  const fresh=this.clock-this.input.at<=custodialPolicy.inputLeaseMs;
  if(moving||!fresh)this.hardStop();
  if(this.clock-this.driverLastSeen>custodialPolicy.disconnectMs){this.end(this.drive.owner,this.drive.id);return;}
  while(dt>0){const step=Math.min(25,dt);dt-=step;const d=this.drive;if(!d){this.cooldownMs=Math.max(0,this.cooldownMs-step);continue;}d.elapsed+=step;
   if(d.elapsed>=custodialPolicy.driveMs){this.finish(true);continue;}
   this.step(step,moving);
  }
  this.changed();
 }
 private step(ms:number,moving:boolean){
  const d=this.drive!,origin={x:d.pose.x,z:d.pose.z},before={...front(d.pose)},input=this.input,seconds=ms/1000;d.moving=false;
  const slick=this.traction?.strength(d.pose)||0,wasSliding=d.sliding;
  if(input.active&&!moving){
   const turn=input.turn*custodialPolicy.turn*seconds;d.pose.yaw+=turn;
   const target={x:Math.sin(d.pose.yaw)*input.forward*custodialPolicy.speed,z:Math.cos(d.pose.yaw)*input.forward*custodialPolicy.speed};
   const reversing=this.velocity.x*target.x+this.velocity.z*target.z<0;
   const blend=slick?1-Math.exp(-seconds/(input.forward&&!reversing?.115:.045)):1;
   this.velocity.x+=(target.x-this.velocity.x)*blend;this.velocity.z+=(target.z-this.velocity.z)*blend;
   if(Math.hypot(this.velocity.x,this.velocity.z)<.015)this.velocity={x:0,z:0};
   const dx=this.velocity.x*seconds,dz=this.velocity.z*seconds;
   let blocked=false;const pieces=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.02));
   for(let i=0;i<pieces;i++){
    const x=d.pose.x+dx/pieces,z=d.pose.z+dz/pieces;
    if(floorClear({x,z},custodialPolicy.radius,this.layout,this.design)){d.pose.x=x;d.pose.z=z;}
    else{blocked=true;if(floorClear({x,z:d.pose.z},custodialPolicy.radius,this.layout,this.design))d.pose.x=x;else this.velocity.x=0;if(floorClear({x:d.pose.x,z},custodialPolicy.radius,this.layout,this.design))d.pose.z=z;else this.velocity.z=0;}
   }
   const distance=Math.hypot(d.pose.x-origin.x,d.pose.z-origin.z);
   d.moving=!!(dx||dz)&&distance>.000001;if(d.moving)d.drivenMs+=ms;
   d.sliding=!!slick&&Math.hypot(this.velocity.x-target.x,this.velocity.z-target.z)>.16&&d.moving;
   if(blocked){if(d.elapsed-d.bump>500)d.bump=d.elapsed;this.slide={angle:0,distance:0};}
   else if(slick&&d.moving){this.slide.angle+=turn;this.slide.distance+=Math.hypot(dx,dz);if(Math.abs(this.slide.angle)>=Math.PI/2&&this.slide.distance>=1)this.traction?.award('controlled-slide');}
   else this.slide={angle:0,distance:0};
  }else this.hardStop();
  if(d.sliding&&!wasSliding)this.traction?.cue('wheel-glide',1800);
  if(wasSliding&&!d.sliding&&d.moving)this.traction?.cue('wheel-grip-return',1800);
  const room=floorRoom(d.pose,this.layout);d.carpet=!!room&&!!this.design?.[room].carpet&&this.design[room].carpet!=='marble';
  if(d.moving)for(const scrap of d.scraps)if(!scrap.cleaned&&sweptDistance(scrap,before,front(d.pose))<.35){scrap.cleaned=true;this.pay('custodialClean',scrap.id,50);}
  if(!moving)for(const pest of d.pests)if(pest.state==='chasing')this.movePest(pest,ms,before);
  if(!moving&&d.elapsed>=d.nextSpawn&&d.pests.length<d.pestBudget&&d.pests.filter(p=>p.state==='chasing'||p.state==='claimed').length<custodialPolicy.maxActivePests&&custodialPolicy.driveMs-d.elapsed>custodialPolicy.spawnCutoffMs)this.spawn();
 }
 private spawn(){
  const d=this.drive!,type=pestCatalog.find(p=>p.id===d.speciesOrder[d.pests.length])!;
  for(let i=0;i<40;i++){const yaw=d.pose.yaw+(this.random()-.5)*(i<12?Math.PI:Math.PI*2),r=.85+this.random()*1.25,p={x:d.pose.x+Math.sin(yaw)*r,z:d.pose.z+Math.cos(yaw)*r};
   if(d.pests.some(other=>other.state==='chasing'&&distance(other,p)<.5))continue;
   if(!floorClear(p,.16,this.layout,this.design))continue;
   let clear=true;for(let t=0;t<=1;t+=.1)if(!floorClear({x:d.pose.x+(p.x-d.pose.x)*t,z:d.pose.z+(p.z-d.pose.z)*t},custodialPolicy.radius,this.layout,this.design)){clear=false;break;}if(!clear)continue;
   d.pests.push({id:d.pests.length+1,species:type.id,...p,yaw,age:0,state:'chasing',rare:this.random()<.05,hop:0,moving:false,decisionAt:0,pauseUntil:0,escapeAt:6500+this.random()*2500});d.nextSpawn=d.elapsed+1800+this.random()*1800;this.announce(type.name+'! Sweep it up'+(d.run?' for a bonus.':'.'));return;
  }
  d.nextSpawn=d.elapsed+500;
 }
 private movePest(p:CustodialPest,ms:number,previousFront:{x:number;z:number}){
  const d=this.drive!,type=pestCatalog.find(v=>v.id===p.species)!;p.age+=ms;
  p.targetYaw??=p.yaw;
  if(p.age>=p.decisionAt){p.decisionAt=p.age+500+this.random()*600;p.targetYaw+=(this.random()-.5)*(type.motion==='corners'?2.2:1.3);if(this.random()<.45)p.pauseUntil=p.age+250+this.random()*450;}
  const behavior=pestBehavior(p.species,p.age,p.id,distance(p,d.pose)<1.4);p.motion=behavior.motion;p.posePhase=behavior.phase;p.hop=behavior.hop;
  const wave=Math.sin(p.age/320),turn=clamp(wrapAngle(p.targetYaw-p.yaw),-ms*.007,ms*.007);p.yaw+=turn;
  let speed=type.tier==='expert'?1.48:type.tier==='agile'?1.4:1.28;if(p.age%2000<300)speed=2.35;if(p.age<p.pauseUntil)speed=0;
  if(['curves','winding','arcs'].includes(type.motion))p.targetYaw+=wave*ms/900;
  if(type.motion==='stutter'&&p.age%500<180)speed=0;
  speed=(behavior.motion==='airborne'?1.65:speed)*behavior.speed;
  const next={x:p.x+Math.sin(p.yaw)*speed*ms/1000,z:p.z+Math.cos(p.yaw)*speed*ms/1000};p.moving=speed!==0;
  // Ordinary chases stay in robot-reachable space; only rare escape artists
  // may use their smaller body to slip into a narrow refuge.
  if(floorClear(next,p.rare?type.size:custodialPolicy.radius,this.layout,this.design)){p.travel=(p.travel||0)+Math.hypot(next.x-p.x,next.z-p.z)+(speed?Math.abs(turn)*type.size*.3:0);p.x=next.x;p.z=next.z;}else{p.targetYaw=p.yaw+Math.PI*.65;p.pauseUntil=p.age+180;p.moving=false;}
  if(p.hop<.04&&d.moving&&sweptDistance(p,previousFront,front(d.pose))<.35+type.size){
   this.intakeInterceptor?.(d.id,p,d.pose);if(p.state!=='chasing')return;
   p.state='captured';p.moving=false;d.captures++;const rule=type.tier==='expert'?'custodialExpert':type.tier==='agile'?'custodialAgile':'custodialStandard',points=type.tier==='expert'?2000:type.tier==='agile'?1500:1000;this.pay(rule,p.id,points);if(p.rare)this.pay('custodialEscape',p.id,1000);this.capture(d.id,p.id,p.species,d.captures,d.run);this.announce(type.name+' collected!'+(d.run?' +'+(points+(p.rare?1000:0))+' points.':' Practice capture.'));return;
  }
  // A small pest can enter a visible narrow refuge that the robot cannot reach.
  if(p.rare&&p.age>p.escapeAt&&!floorClear(p,custodialPolicy.radius,this.layout,this.design)){p.state='escaped';p.moving=false;this.announce(type.name+' slipped into a narrow refuge.');}
 }
}
