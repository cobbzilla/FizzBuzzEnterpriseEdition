import type {CameraSubjectKind} from './office-camera-follow-model.ts';
export interface CameraAngles {alpha:number;beta:number;radius:number}
export const initialOfficeOverview={alpha:-Math.PI/2+Math.PI/10,beta:Math.PI/6} as const;
interface CameraPoint {x:number;y:number;z:number}
interface CameraBounds {minX:number;maxX:number;minZ:number;maxZ:number}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));

/** Track the director's target at a stable visitor-selected distance. */
export class OfficeCameraOrbit {
 yaw=0;tilt=0;scale=1;
 private maximum=60;private readonly standardDistance=5.2;
 private subject:CameraSubjectKind='tabulator';private followDistance=5.2;private scales=new Map<CameraSubjectKind,number>();
 private freeCenter?:CameraPoint;private freeHome?:CameraPoint;private freeBounds?:CameraBounds;private freeDistance=5.2;private freeFov=.8;
 extent(estateRadius:number){if(Number.isFinite(estateRadius))this.maximum=clamp(estateRadius*1.8,30,150);}
 rotate(x:number,y:number){if(!Number.isFinite(x+y))return;this.yaw=Math.atan2(Math.sin(this.yaw-x),Math.cos(this.yaw-x));this.tilt=clamp(this.tilt-y,-1,1);}
 zoom(factor:number){if(Number.isFinite(factor)&&factor>0)this.scale=clamp(this.scale*factor,3.2/this.followDistance,this.maximum/this.followDistance);}
 reset(){this.yaw=0;this.tilt=0;this.scale=1;if(this.subject==='free'&&this.freeHome)this.freeCenter={...this.freeHome};}
 apply(base:CameraAngles,tracking=true):CameraAngles{return {alpha:base.alpha+this.yaw,beta:clamp(base.beta+this.tilt,.28,1.3),radius:clamp((tracking?this.standardDistance:base.radius)*this.scale,3.2,this.maximum)};}
 follow(kind:CameraSubjectKind,distance=5.2):CameraAngles{if(this.subject!==kind){this.scales.set(this.subject,this.scale);this.scale=this.scales.get(kind)??1;this.subject=kind;}this.followDistance=distance;return this.apply({alpha:-Math.PI/2.6,beta:.88,radius:distance},false);}
 beginFree(){this.freeCenter=undefined;}
 freeView(base:CameraAngles&{target:CameraPoint;fov?:number},bounds:CameraBounds){
  if(!this.freeCenter){if(this.subject!=='free')this.scales.set(this.subject,this.scale);this.subject='free';this.scale=1;this.freeDistance=base.radius;this.freeFov=base.fov??.8;this.freeCenter={x:base.target.x,y:base.target.y,z:base.target.z};this.freeHome={...this.freeCenter};this.yaw=base.alpha+Math.PI/2.6;this.tilt=base.beta-.88;}
  this.freeBounds=bounds;this.clampFree();return {...this.follow('free',this.freeDistance),target:{...this.freeCenter}};
 }
 private clampFree(){if(this.freeCenter&&this.freeBounds){this.freeCenter.x=clamp(this.freeCenter.x,this.freeBounds.minX,this.freeBounds.maxX);this.freeCenter.z=clamp(this.freeCenter.z,this.freeBounds.minZ,this.freeBounds.maxZ);}}
 panPixels(x:number,y:number,height:number){
  if(!this.freeCenter||this.subject!=='free'||!Number.isFinite(x+y+height)||height<=0)return;
  const {alpha,beta,radius}=this.follow('free',this.freeDistance),unit=2*radius*Math.tan(this.freeFov/2)/height,depth=y/Math.max(.2,Math.cos(beta));
  this.freeCenter.x+=(Math.sin(alpha)*x-Math.cos(alpha)*depth)*unit;this.freeCenter.z+=(-Math.cos(alpha)*x-Math.sin(alpha)*depth)*unit;this.clampFree();
 }
}

/** Scope gestures to the canvas, and keep drags/pinches out of incident picking. */
export function bindOfficeCameraControls(canvas:HTMLCanvasElement,orbit:OfficeCameraOrbit,enabled:()=>boolean,free:()=>boolean=()=>false){
 const pointers=new Map<number,{x:number;y:number}>();
 let origin:{x:number;y:number}|undefined,dragged=false,gestureScale=1,safariGesture=false;
 const cancel=()=>{const ids=[...pointers.keys()];pointers.clear();origin=undefined;safariGesture=false;for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);};
 const down=(e:PointerEvent)=>{
  if(!enabled()||e.pointerType==='mouse'&&e.button!==0&&!(free()&&e.button===2))return;
  if(!pointers.size){origin={x:e.clientX,y:e.clientY};dragged=false;}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>1)dragged=true;
  canvas.focus({preventScroll:true});try{canvas.setPointerCapture(e.pointerId);}catch{/* Synthetic/retired pointer. */}
 };
 const move=(e:PointerEvent)=>{
  const previous=pointers.get(e.pointerId);if(!previous)return;
  if(!enabled()){cancel();return;}
  const before=[...pointers.values()];pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(origin&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>9)dragged=true;
  if(safariGesture)return;
  if(pointers.size===1){if(free()&&!e.shiftKey&&e.buttons!==2)orbit.panPixels(e.clientX-previous.x,e.clientY-previous.y,canvas.clientHeight);else orbit.rotate((e.clientX-previous.x)/230,(e.clientY-previous.y)/230);}
  else if(pointers.size===2){
   const after=[...pointers.values()],distance=(p:typeof before)=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),a=distance(before),b=distance(after);
   if(a>8&&b>8)orbit.zoom(a/b);
   if(free()){
    orbit.panPixels((e.clientX-previous.x)/2,(e.clientY-previous.y)/2,canvas.clientHeight);
    const angle=(p:typeof before)=>Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x),delta=angle(after)-angle(before);orbit.rotate(-Math.atan2(Math.sin(delta),Math.cos(delta)),0);
   }else orbit.rotate((e.clientX-previous.x)/460,(e.clientY-previous.y)/460);
  }
  e.preventDefault();
 };
 const up=(e:PointerEvent)=>{pointers.delete(e.pointerId);if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);};
 const wheel=(e:WheelEvent)=>{if(!enabled())return;e.preventDefault();if(safariGesture)return;const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);orbit.zoom(Math.exp(clamp(pixels,-200,200)*.002));};
 const key=(e:KeyboardEvent)=>{
  if(!enabled()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(free()&&!e.shiftKey){const direction:Record<string,[number,number]>={ArrowLeft:[40,0],a:[40,0],ArrowRight:[-40,0],d:[-40,0],ArrowUp:[0,40],w:[0,40],ArrowDown:[0,-40],s:[0,-40]},pan=direction[e.key]||direction[e.key.toLowerCase()];if(pan){orbit.panPixels(...pan,canvas.clientHeight);e.preventDefault();return;}}
  switch(e.key){case 'ArrowLeft':orbit.rotate(-.12,0);break;case 'ArrowRight':orbit.rotate(.12,0);break;case 'ArrowUp':orbit.rotate(0,.1);break;case 'ArrowDown':orbit.rotate(0,-.1);break;case '+':case '=':orbit.zoom(.85);break;case '-':case '_':orbit.zoom(1/.85);break;case 'Home':orbit.reset();break;default:return;}e.preventDefault();
 };
 // Safari trackpads expose GestureEvent; Chromium/Firefox expose ctrl-wheel.
 const gestureStart=(e:Event)=>{if(!enabled())return;e.preventDefault();safariGesture=true;gestureScale=1;dragged=true;};
 const gestureChange=(e:Event)=>{if(!enabled()||!safariGesture)return;e.preventDefault();const scale=(e as Event&{scale:number}).scale;if(scale>0&&Number.isFinite(scale)){orbit.zoom(gestureScale/scale);gestureScale=scale;}};
 const gestureEnd=(e:Event)=>{if(safariGesture)e.preventDefault();safariGesture=false;};
 const visibility=()=>{if(document.hidden)cancel();};
 const contextMenu=(e:Event)=>{if(enabled()&&free())e.preventDefault();};
 const listeners:[EventTarget,string,EventListener,AddEventListenerOptions?][]=[
  [canvas,'pointerdown',down as EventListener],[canvas,'pointermove',move as EventListener],
  [canvas,'pointerup',up as EventListener],[canvas,'pointercancel',cancel],[canvas,'lostpointercapture',up as EventListener],
  [canvas,'wheel',wheel as EventListener,{passive:false}],[canvas,'keydown',key as EventListener],
  [canvas,'contextmenu',contextMenu],
  [canvas,'gesturestart',gestureStart,{passive:false}],[canvas,'gesturechange',gestureChange,{passive:false}],[canvas,'gestureend',gestureEnd,{passive:false}],
  [canvas,'blur',cancel],[window,'blur',cancel],[document,'visibilitychange',visibility]
 ];
 for(const [target,name,listener,options]of listeners)target.addEventListener(name,listener,options);
 return {get suppressSelection(){return dragged||pointers.size>1;},cancel,dispose(){cancel();for(const [target,name,listener,options]of listeners)target.removeEventListener(name,listener,options);}};
}
