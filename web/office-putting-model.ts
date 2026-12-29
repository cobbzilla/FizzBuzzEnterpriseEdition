import type {TractionCoordinator} from './office-traction-model.ts';
import {addresses,foundingEstate,layoutToken,type EstateLayout} from './office-layout.ts';
import {floorLocal,type CustodialSnapshot} from './office-custodial-model.ts';
import {solidCorners} from './office-putting-geometry.ts';
import {footprint,type OfficeDesign} from './office-design-model.ts';
import type {GroundActor} from './office-actor-paths.ts';
import {golfHoles,golfRadius,golfCupRadius,golfInside,golfClear,golfLocal,golfWorld,golfMaterialAt,makeGolfCourse,type GolfCourse,type GolfPoint,type GolfMaterial} from './office-putting-course.ts';

export type GolfCue='putt-soft'|'putt-firm'|'impact-wood'|'impact-metal'|'impact-rubber'|'sand-settle'|'cup-drop'|'ball-return'|'approval-stamp'|'golf-applause'|'round-complete'|'impact-chair-caster'|'impact-shoe'|'roomba-ball-ingestion'|'hole-in-none';
export interface GolfEvent {id:number;cue:GolfCue;message:string}
export interface GolfBall extends GolfPoint {vx:number;vz:number;state:'resting'|'rolling'|'holed'|'swallowed';revision:number;motionMs:number;external:boolean}
export interface GolfHoleResult {hole:number;strokes:number;par:number;assisted:boolean;prepared?:boolean;pickedUp:boolean;course:string;points?:number}
export interface GolfRound {id:string;owner?:string;status:'active'|'suspended'|'completed'|'lost'|'abandoned';hole:number;strokes:number;assisted:boolean;prepared?:boolean;polishedTravel?:number;catAssisted?:boolean;practice:boolean;course:GolfCourse;ball:GolfBall;safe:GolfPoint;lastShot?:{point:GolfPoint;strokes:number};results:GolfHoleResult[];notice:string;stamp:boolean;transitionMs?:number;loss?:{id:string;fine:0|500};scoreRun?:string;startedAt:string}
export interface GolfScoring {runId:()=>string|undefined;award:(receipt:number,hole:number,strokes:number,runId:string)=>number;catHole?:(id:string,runId?:string)=>void}
export interface GolfSummary {id:string;status:GolfRound['status'];results:GolfHoleResult[];unfinished?:{hole:number;strokes:number};practice:boolean;at:string}
export interface GolfSnapshot {version:1;round?:GolfRound;events:GolfEvent[];serial:number;notice:string;bests:Record<string,number>;history:GolfSummary[];persistent:boolean}
export type GolfAction={method:'start';practiceHole?:number}|{method:'resume'|'away'|'next'|'retry'|'pickup'|'abandon';round:string}|{method:'putt';round:string;revision:number;angle:number;power:number};
export interface GolfMotion {key:string;from:GolfPoint;to:GolfPoint;radius:number;kind:'chair'|'shoe'|'roomba'|'cat';name:string;ingest?:boolean;yaw?:number}
const stepMs=1000/120,stopSpeed=.035,maxSpeed=4.2;
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const length=(p:GolfPoint)=>Math.hypot(p.x,p.z),sub=(a:GolfPoint,b:GolfPoint)=>({x:a.x-b.x,z:a.z-b.z}),dot=(a:GolfPoint,b:GolfPoint)=>a.x*b.x+a.z*b.z;
const lerp=(a:GolfPoint,b:GolfPoint,t:number)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const safeInteger=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0;
export function circleTime(p:GolfPoint,v:GolfPoint,center:GolfPoint,radius:number,maxTime:number):number|undefined{
 const d=sub(p,center),a=dot(v,v),b=dot(d,v),c=dot(d,d)-radius*radius;
 if(c<=0)return b<-.000001?0:undefined;if(a<1e-12||b>=0)return;
 const discriminant=b*b-a*c;if(discriminant<0)return;const t=(-b-Math.sqrt(discriminant))/a;return t>=0&&t<=maxTime?t:undefined;
}
function wallHit(p:GolfPoint,v:GolfPoint,a:GolfPoint,b:GolfPoint,maxTime:number,radius=golfRadius){
 const edge=sub(b,a),size=length(edge),u={x:edge.x/size,z:edge.z/size},normal={x:-u.z,z:u.x},dist=dot(sub(p,a),normal),speed=dot(v,normal);let best:{t:number;normal:GolfPoint}|undefined;
 if(Math.abs(speed)>1e-10)for(const side of [-1,1]){const t=(side*radius-dist)/speed;if(t<0||t>maxTime||speed*side>=0)continue;const q={x:p.x+v.x*t,z:p.z+v.z*t},along=dot(sub(q,a),u);if(along>=0&&along<=size)best={t,normal:{x:normal.x*side,z:normal.z*side}};}
 for(const point of [a,b]){const t=circleTime(p,v,point,radius,maxTime);if(t===undefined||best&&t>=best.t)continue;const n=sub({x:p.x+v.x*t,z:p.z+v.z*t},point),d=length(n)||1;best={t,normal:{x:n.x/d,z:n.z/d}};}return best;
}
export function golfContact(course:GolfCourse,p:GolfPoint,v:GolfPoint,maxTime:number){
 let best:({t:number;normal:GolfPoint;material:GolfMaterial})|undefined;
 const accept=(hit:{t:number;normal:GolfPoint}|undefined,material:GolfMaterial)=>{if(hit&&(!best||hit.t<best.t))best={...hit,material};};
 for(const wall of course.walls)accept(wallHit(p,v,golfWorld(course,wall.a),golfWorld(course,wall.b),maxTime,golfRadius+(wall.thickness||.045)/2),wall.material);
 for(const solid of course.solids){
  if(solid.kind==='circle'){const center=golfWorld(course,solid),t=circleTime(p,v,center,golfRadius+solid.radius,maxTime);if(t!==undefined){const n=sub({x:p.x+v.x*t,z:p.z+v.z*t},center),size=length(n)||1;accept({t,normal:{x:n.x/size,z:n.z/size}},solid.material);}}
  else{const corners=solidCorners(solid).map(q=>golfWorld(course,q));for(let i=0;i<4;i++)accept(wallHit(p,v,corners[i],corners[(i+1)%4],maxTime),solid.material);}
 }
 return best;
}
const restitution=(material?:GolfMaterial)=>material==='rubber'?.82:material==='metal'?.7:.55;
/** Direction and first bank, not a promise of rolling distance at the eventual charge. */
export function golfAimPath(course:GolfCourse,ball:GolfPoint,angle:number){
 const v={x:Math.sin(angle),z:Math.cos(angle)},bounds=course.bounds;
 const bounded=(p:GolfPoint,d:GolfPoint,max:number)=>{const a=golfLocal(course,p),b=golfLocal(course,{x:p.x+d.x,z:p.z+d.z});for(const [origin,delta,min,end]of [[a.x,b.x-a.x,bounds.minX,bounds.maxX],[a.z,b.z-a.z,bounds.minZ,bounds.maxZ]])if(Math.abs(delta)>1e-8)max=Math.min(max,Math.max(0,((delta>0?end:min)-origin)/delta));return max;};
 const distance=bounded(ball,v,Math.hypot(bounds.maxX-bounds.minX,bounds.maxZ-bounds.minZ));
 const hit=golfContact(course,ball,v,distance),end={x:ball.x+v.x*(hit?.t??distance),z:ball.z+v.z*(hit?.t??distance)},path=[{x:ball.x,z:ball.z},end];
 if(hit){const d=(1+restitution(hit.material))*dot(v,hit.normal),bounce={x:v.x-d*hit.normal.x,z:v.z-d*hit.normal.z},speed=Math.hypot(bounce.x,bounce.z);bounce.x/=speed;bounce.z/=speed;const start={x:end.x+bounce.x*.001,z:end.z+bounce.z*.001},limit=bounded(start,bounce,1.1),next=golfContact(course,start,bounce,limit),remaining=(next?.t??limit)+.001;path.push({x:end.x+bounce.x*remaining,z:end.z+bounce.z*remaining});}
 return path;
}
export function golfAimEnd(course:GolfCourse,ball:GolfPoint,angle:number){return golfAimPath(course,ball,angle)[1];}
export function golfMotions(before:readonly GroundActor[],after:readonly GroundActor[],oldRobot?:CustodialSnapshot,newRobot?:CustodialSnapshot):GolfMotion[]{
 const previous=new Map(before.map(a=>[a.key,a]));const result:GolfMotion[]=[];
 for(const actor of after){const from=previous.get(actor.key);if(from&&length(sub(actor,from))<6)result.push({key:actor.key,from,to:actor,radius:actor.radius,kind:actor.kind,name:actor.name});}
 const a=oldRobot?.drive,b=newRobot?.drive;
 if(a&&b&&a.id===b.id&&length(sub(b.pose,a.pose))<1)result.push({key:'roomba:'+b.id,from:a.pose,to:b.pose,radius:.28,kind:'roomba',name:'Custodial Services',yaw:b.pose.yaw,ingest:b.phase==='driving'&&b.moving&&length(sub(b.pose,a.pose))>.00001});
 return result;
}
function geometryIdentity(layout:EstateLayout,design?:OfficeDesign){return layoutToken(layout)+'|'+JSON.stringify(layout.placements.map(p=>[p.room,p.partition,(design?.[p.room].items||[]).filter(i=>i.slot!=='object').map(i=>[i.id,i.x,i.z,i.rotation,footprint(i)])]));}

/** Golf keeps its own turn and round; stepping away never holds the office clock. */
export class PuttingCoordinator {
 private traction?:TractionCoordinator;
 bindTraction(surface:TractionCoordinator){this.traction=surface;}
 private scoring?:GolfScoring;
 private round?:GolfRound;private serial=0;private events:GolfEvent[]=[];private notice='Three holes. Nine strokes of recommended bureaucracy.';private bests:Record<string,number>={};private history:GolfSummary[]=[];
 private layout:EstateLayout;private design?:OfficeDesign;private geometry='';private remainder=0;private touching=new Set<string>();private pendingMotions:GolfMotion[]=[];private persistent=true;
 private readonly id:()=>string;private readonly clock:()=>string;
 constructor(saved?:unknown,layout=foundingEstate,design?:OfficeDesign,id:()=>string=()=>crypto.randomUUID(),clock=()=>new Date().toISOString()){
  this.layout=layout;this.design=design;this.id=id;this.clock=clock;this.geometry=geometryIdentity(layout,design);
  try{
   const s=saved as GolfSnapshot;if(s?.version!==1)return;
   if(safeInteger(s.serial))this.serial=s.serial;
   if(s.bests&&typeof s.bests==='object')this.bests=Object.fromEntries(Object.entries(s.bests).filter(([k,v])=>k.length<500&&safeInteger(v)).slice(-60));
   if(Array.isArray(s.history))this.history=s.history.filter(h=>h&&typeof h.id==='string'&&Array.isArray(h.results)&&h.results.length<=3).slice(-12);
   const r=s.round;if(!r||typeof r.id!=='string'||r.id.length>100||!safeInteger(r.hole)||r.hole>2||!safeInteger(r.strokes)||!Array.isArray(r.results)||r.results.length>3||!r.results.every(v=>safeInteger(v.hole)&&v.hole<3&&safeInteger(v.strokes))||!['active','suspended','completed','lost','abandoned'].includes(r.status)||![r.ball?.x,r.ball?.z,r.ball?.vx,r.ball?.vz,r.safe?.x,r.safe?.z].every(finite))return;
   const course=makeGolfCourse(r.hole,layout,design);if(!course)return;
   this.round=structuredClone(r);this.round.owner=undefined;this.round.course=course;this.round.scoreRun=undefined;
   if(['active','suspended'].includes(r.status)){this.round.status='suspended';this.round.notice='Saved round. Resume putting when ready.';if(!golfInside(course,r.ball)||!golfClear(course,r.ball)){this.resetHole(true);this.round.status='suspended';}}
   if(r.course.key!==course.key&&r.ball.state!=='holed'&&['active','suspended'].includes(r.status)){this.resetHole(true);this.round.status='suspended';}
   this.round.ball.revision++;this.round.ball.motionMs=finite(r.ball.motionMs)?r.ball.motionMs:0;if(this.round.ball.state==='holed'&&this.round.status==='suspended')this.round.transitionMs=finite(r.transitionMs)?Math.max(0,Math.min(1000,r.transitionMs)):1000;
  }catch{this.round=undefined;}
 }
 get snapshot():GolfSnapshot{return structuredClone({version:1,round:this.round,serial:this.serial,events:this.events,notice:this.notice,bests:this.bests,history:this.history,persistent:this.persistent});}
 get active(){return this.round?.status==='active';}
 get revision(){return this.serial+':'+this.round?.ball.revision+':'+this.round?.status;}
 saved(){return this.snapshot;}
 bindScoring(port:GolfScoring){this.scoring=port;}
 cancelCharge(){if(this.round)this.round.ball.revision++;}
 storageAvailable(value:boolean){this.persistent=value;}
 trophy(){this.emit('hole-in-none','Trophy earned: Hole in None. Completed the course cleanup before completing the course.');}
 private emit(cue:GolfCue,message:string){this.events.push({id:++this.serial,cue,message});this.events=this.events.slice(-24);if(this.round)this.round.notice=message;this.notice=message;}
 private archive(){const r=this.round!;this.history=this.history.filter(h=>h.id!==r.id);this.history.push({id:r.id,status:r.status,results:structuredClone(r.results),unfinished:r.results.some(h=>h.hole===r.hole)?undefined:{hole:r.hole,strokes:r.strokes},practice:r.practice,at:this.clock()});this.history=this.history.slice(-12);}
 private resetHole(changed=false){const r=this.round!,course=makeGolfCourse(r.hole,this.layout,this.design);if(!course){r.status='suspended';r.owner=undefined;r.notice='Clear some departmental floor space to resume this hole.';return false;}r.course=course;const p=golfWorld(course,course.tee);r.ball={...p,vx:0,vz:0,state:'resting',revision:(r.ball?.revision||0)+1,motionMs:0,external:false};r.safe={...p};r.strokes=0;r.scoreRun=r.practice?undefined:this.scoring?.runId();r.assisted=false;r.prepared=false;r.polishedTravel=0;r.catAssisted=false;r.lastShot=undefined;r.stamp=false;r.transitionMs=undefined;if(changed){r.practice=true;r.notice='The floor plan changed. This hole restarts without penalty; earlier holes remain recorded.';}else r.notice=course.hint;this.touching.clear();this.remainder=0;return true;}
 environment(layout:EstateLayout,design?:OfficeDesign){
  const identity=geometryIdentity(layout,design);if(identity===this.geometry)return;const old=this.layout,r=this.round,moved=layoutToken(layout)!==layoutToken(old);this.layout=layout;this.design=design;this.geometry=identity;if(!r||!['active','suspended'].includes(r.status))return;
  if(moved){const room=r.course.room,previous=addresses(old).placement(room),next=addresses(layout).placement(room),carry=(p:GolfPoint)=>addresses(layout).local(room,{...floorLocal(p,previous),y:0}),ball=carry(r.ball),safe=carry(r.safe),delta=next.yaw-previous.yaw,c=Math.cos(delta),s=Math.sin(delta),vx=r.ball.vx,vz=r.ball.vz;Object.assign(r.ball,ball,{vx:vx*c+vz*s,vz:-vx*s+vz*c,revision:r.ball.revision+1});r.safe=safe;r.course={...r.course,origin:{x:next.position.x,z:next.position.z},yaw:next.yaw};if(r.lastShot)r.lastShot.point=carry(r.lastShot.point);this.touching.clear();}
  const candidate=makeGolfCourse(r.hole,layout,design);if(!candidate||candidate.key!==r.course.key||!golfClear(candidate,r.ball))this.resetHole(true);else r.course=candidate;
 }
 command(action:GolfAction,owner:string){
  if(!owner)return false;
  if(action.method==='start'){
   if(this.round&&['active','suspended'].includes(this.round.status))return false;const hole=action.practiceHole??0;if(!Number.isInteger(hole)||hole<0||hole>2)return false;
   const course=makeGolfCourse(hole,this.layout,this.design);if(!course){this.notice='The course needs clear floor space. Open Decorate to make room.';return false;}
   this.round={id:this.id(),owner,status:'active',hole,strokes:0,assisted:false,practice:action.practiceHole!==undefined,course,ball:{} as GolfBall,safe:{x:0,z:0},results:[],notice:'',stamp:false,startedAt:this.clock()};this.resetHole();return true;
  }
  const r=this.round;if(!r||action.round!==r.id)return false;
  if(action.method==='resume'){if(!['active','suspended'].includes(r.status)||r.owner&&r.owner!==owner)return false;if(!makeGolfCourse(r.hole,this.layout,this.design)){r.notice='Clear floor space before resuming.';return false;}r.owner=owner;r.status='active';r.ball.revision++;return true;}
  if(action.method==='away'){if(r.owner!==owner)return false;r.owner=undefined;r.ball.revision++;return true;}
  if(r.owner!==owner||r.status!=='active')return false;
  switch(action.method){
   case 'putt':{
    if(r.ball.state!=='resting'||action.revision!==r.ball.revision||![action.angle,action.power].every(finite)||action.power<=0||action.power>1||r.strokes>=7)return false;
    if(r.strokes===0)r.scoreRun=r.practice?undefined:this.scoring?.runId();
    r.lastShot={point:{x:r.ball.x,z:r.ball.z},strokes:r.strokes};r.safe={...r.lastShot.point};r.strokes++;const speed=action.power*3.7;Object.assign(r.ball,{vx:Math.sin(action.angle)*speed,vz:Math.cos(action.angle)*speed,state:'rolling',revision:r.ball.revision+1,motionMs:0,external:false});this.emit(action.power<.5?'putt-soft':'putt-firm','Stroke '+r.strokes+'. Proceedings are rolling.');return true;
   }
   case 'retry':if(!r.lastShot||r.ball.state==='rolling')return false;r.practice=true;r.results=r.results.filter(h=>h.hole!==r.hole);r.strokes=r.lastShot.strokes;r.transitionMs=undefined;Object.assign(r.ball,r.lastShot.point,{vx:0,vz:0,state:'resting',revision:r.ball.revision+1,motionMs:0,external:false});r.safe={...r.lastShot.point};this.emit('ball-return','Practice retry. The original stroke remains outside personal-best eligibility.');return true;
   case 'pickup':return false;
   case 'next':return false;
   case 'abandon':r.status='abandoned';r.owner=undefined;this.archive();return true;
  }
 }
 away(owner?:string){if(this.round?.owner&&(!owner||this.round.owner===owner)){this.round.owner=undefined;this.round.ball.revision++;}}
 suspend(){if(this.round?.status==='active'){this.away();this.round.status='suspended';this.round.notice='Round saved. Resume putting to continue.';}}
 private nextHole(){
  const r=this.round!;r.transitionMs=undefined;
  if(r.hole<2){r.hole++;this.resetHole();return;}
  r.status='completed';r.owner=undefined;
  const key=r.results.map(h=>h.course).join('|')+'|'+(r.results.some(h=>h.assisted)?'assisted':'clean')+(r.results.some(h=>h.prepared)?':prepared':''),total=r.results.reduce((sum,h)=>sum+h.strokes,0);
  if(!r.practice&&r.results.length===3){this.bests[key]=Math.min(this.bests[key]??Infinity,total);this.bests=Object.fromEntries(Object.entries(this.bests).slice(-60));}
  this.archive();this.emit('golf-applause','Round complete. '+total+' strokes.');
 }
 private finishHole(pickedUp=false){
  const r=this.round!;if(r.results.some(h=>h.hole===r.hole))return;
  if(r.catAssisted&&r.strokes===0){this.resetHole();r.catAssisted=false;r.notice='The cat holed an untouched ball. Free tee reset; your first stroke is still yours.';return;}
  r.strokes=Math.min(7,r.strokes);Object.assign(r.ball,{vx:0,vz:0,state:'holed',revision:r.ball.revision+1});r.transitionMs=1000;
  r.results.push({hole:r.hole,strokes:r.strokes,par:r.course.par,assisted:r.assisted,prepared:r.prepared,pickedUp,course:r.course.key});
  this.emit(pickedUp?'ball-return':'cup-drop',pickedUp?'7 · Consultation complete.':r.assisted?'Holed with office assistance!':r.strokes===1?'Hole in one!':'Holed in '+r.strokes+'.');
  const points=!r.practice&&r.scoreRun?this.scoring?.award(this.serial,r.hole,r.strokes,r.scoreRun)||0:0;r.results.at(-1)!.points=points;if(points)r.notice+=' +'+points.toLocaleString('en-US')+' Enterprise Points.';
  if(!pickedUp&&r.strokes<r.course.par&&(r.polishedTravel||0)>=.56)this.traction?.award('streamlined-procedure');
  if(r.catAssisted&&r.strokes>0)this.scoring?.catHole?.(r.id+':'+r.hole,r.practice?undefined:r.scoreRun);r.catAssisted=false;
 }
 private swallow(){const r=this.round!;r.ball.state='swallowed';r.ball.vx=r.ball.vz=0;r.ball.revision++;r.status='lost';r.owner=undefined;r.loss={id:r.id,fine:500};this.archive();this.emit('roomba-ball-ingestion','Ball collected by Custodial Services. Round terminated. Roomba equipment-loss fine: 500 points.');}
 private drop(technical=false){const r=this.round!,b=r.ball;if(!technical&&!b.external)r.strokes=Math.min(7,r.strokes+1);Object.assign(b,r.safe,{vx:0,vz:0,state:'resting',revision:b.revision+1,motionMs:0});this.emit('ball-return',technical?'Technical reset. No penalty.':b.external?'External interference. Free safe drop.':'Out of bounds. One penalty stroke.');b.external=false;this.touching.clear();if(r.strokes>=7)this.finishHole(true);}
 /** Call with matching before/after actor poses for this interval. No renderer acknowledgement. */
 advance(ms:number,motions:readonly GolfMotion[]=[],allow=true){
  if(!finite(ms)||ms<0)return;if(!allow||!this.active){this.remainder=0;this.pendingMotions=[];return;}
  const duration=Math.min(ms,60000),count=Math.max(1,Math.ceil(duration/stepMs));
  for(let i=0;i<count&&this.active;i++){
   const r=this.round!,dt=duration/count;
   if(r.ball.state==='swallowed')break;
   if(r.ball.state==='holed'){r.transitionMs=(r.transitionMs??1000)-dt;if(r.transitionMs<=0)this.nextHole();continue;}
   if(r.strokes>=7&&r.ball.state==='resting'){this.finishHole(true);continue;}
   this.step(dt/1000,motions,i/count,(i+1)/count,duration/1000);
  }
 }
 private step(dt:number,motions:readonly GolfMotion[],fromFraction:number,toFraction:number,totalSeconds:number){
  if(dt<=0)return;const r=this.round!,b=r.ball,c=r.course;
  if(![b.x,b.z,b.vx,b.vz].every(finite)){this.drop(true);return;}
  const material=golfMaterialAt(c,b),multiplier=this.traction?.golfMultiplier(b,material)??1,friction=(material==='sand'?2.5:material==='wood'?.36:.72)*multiplier;
  let remaining=dt,spent=0;
  for(let iteration=0;iteration<8&&remaining>1e-7;iteration++){
   let hit:{t:number;kind:'cup'|'wall'|'actor'|'ingest';normal?:GolfPoint;velocity?:GolfPoint;actor?:GolfMotion;material?:GolfMaterial}|undefined;
   const v={x:b.vx,z:b.vz},cup=golfWorld(c,c.cup),cupTime=length(v)<=1.15?circleTime(b,v,cup,golfCupRadius,remaining):undefined;
   if(cupTime!==undefined)hit={t:cupTime,kind:'cup'};
   const contact=golfContact(c,b,v,remaining);if(contact&&(!hit||contact.t<hit.t-1e-8))hit={...contact,kind:'wall'};
   for(const actor of motions){
    const velocity=totalSeconds>0?{x:(actor.to.x-actor.from.x)/totalSeconds,z:(actor.to.z-actor.from.z)/totalSeconds}:{x:0,z:0},center=lerp(actor.from,actor.to,fromFraction+(toFraction-fromFraction)*(spent/dt)),relative=sub(v,velocity),offset=sub(b,center);
    const intake=actor.ingest&&Math.abs(offset.x*Math.cos(actor.yaw||0)-offset.z*Math.sin(actor.yaw||0))<.18;
    const radius=(intake?.18:actor.radius)+golfRadius,t=circleTime(b,relative,center,radius,remaining);
    if(t===undefined||hit&&t>=hit.t-1e-8)continue;
    const normal={x:offset.x+relative.x*t,z:offset.z+relative.z*t},size=length(normal)||1;hit={t,kind:intake?'ingest':'actor',actor,velocity,normal:{x:normal.x/size,z:normal.z/size}};
   }
   const t=hit?.t??remaining;if(multiplier<.999&&b.state==='rolling'&&r.strokes>0&&Math.hypot(b.vx,b.vz)*t>0){r.prepared=true;r.polishedTravel=(r.polishedTravel||0)+Math.hypot(b.vx,b.vz)*t;this.traction?.cue('golf-slick-roll',2000);}b.x+=b.vx*t;b.z+=b.vz*t;remaining-=t;spent+=t;
   if(!hit)break;if(hit.kind==='cup'){Object.assign(b,cup);this.finishHole();return;}if(hit.kind==='ingest'){this.swallow();return;}
   const n=hit.normal!,other=hit.velocity||{x:0,z:0},relative=sub({x:b.vx,z:b.vz},other),toward=dot(relative,n),bounce=restitution(hit.material);
   if(toward<0){b.vx-=(1+bounce)*toward*n.x;b.vz-=(1+bounce)*toward*n.z;const speed=Math.hypot(b.vx,b.vz);if(speed>maxSpeed){b.vx*=maxSpeed/speed;b.vz*=maxSpeed/speed;}}
   b.x+=n.x*.0005;b.z+=n.z*.0005;
   if(hit.actor){const a=hit.actor;if(!this.touching.has(a.key)){b.revision++;b.external=true;r.assisted=true;if(a.kind==='cat')r.catAssisted=true;b.motionMs=0;this.emit(a.kind==='chair'?'impact-chair-caster':a.kind==='shoe'?'impact-shoe':'impact-rubber','Nudged by '+a.name+'. Office-assisted.');}this.touching.add(a.key);}else if(Math.abs(toward)>.15)this.emit(hit.material==='rubber'?'impact-rubber':hit.material==='metal'?'impact-metal':'impact-wood',hit.material==='wood'?'Separate bank-shot obligation acknowledged.':'Material contact recorded.');
   b.state='rolling';if(t<1e-8){remaining=Math.max(0,remaining-.00001);spent+=.00001;}
  }
  for(const key of this.touching){const a=motions.find(m=>m.key===key);if(!a||length(sub(b,lerp(a.from,a.to,toFraction)))>a.radius+golfRadius+.04)this.touching.delete(key);}
  if(!golfInside(c,b)){this.drop();return;}
  if(!golfClear(c,b,golfRadius-.002)){this.drop(true);return;}
  if(c.arch&&!r.stamp&&length(sub(b,golfWorld(c,c.arch)))<.23){r.stamp=true;this.emit('approval-stamp','VISITOR. The ball has been processed.');}
  if(material!=='sand'&&golfMaterialAt(c,b)==='sand')this.emit('sand-settle','Pending Review. The ball is under active consideration.');
  const speed=Math.hypot(b.vx,b.vz),next=Math.max(0,speed-friction*dt);if(speed>0){b.vx*=next/speed;b.vz*=next/speed;}
  if(b.state==='rolling'){b.motionMs+=dt*1000;if(next<stopSpeed||b.motionMs>15000){b.vx=b.vz=0;b.state='resting';b.revision++;b.motionMs=0;r.safe={x:b.x,z:b.z};if(r.strokes>=7)this.finishHole(true);}}
 }
}
