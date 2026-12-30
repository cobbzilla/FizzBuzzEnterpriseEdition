import type {CameraSubject} from './office-camera-follow-model.ts';
import type {TractionView} from './office-traction.ts';
import type {FelineSnapshot} from './office-feline-model.ts';
import type {FelineMess} from './office-feline-floor.ts';
import type {GolfSnapshot} from './office-putting-model.ts';
import type {CustodialSnapshot} from './office-custodial-model.ts';
import type {OfficeDesign,DesignEditing,DesignReaction} from './office-design-model.ts';
import type {DecorationSlot} from './office-design-catalog.ts';
import type {RoomId} from './office-content.ts';
import type {RouteStep} from './office-model.ts';
import type {OfficeCue} from './office-supervision-model';
import type {EstateLayout} from './office-layout.ts';
import type {RelocationSnapshot} from './office-relocation-model.ts';
import type {FlightSnapshot} from './office-flight-model.ts';
import type {HeistSnapshot} from './office-heist-model.ts';
import type {PointGain} from './score-popups-model';
import type {RaceSnapshot} from './office-race-model';
import type {OfficeCameraOrbit} from './office-camera-controls.ts';
export interface OfficeSceneState {followTarget?:CameraSubject;traction?:TractionView;feline?:FelineSnapshot;felineMesses?:()=>Iterable<FelineMess>;putting?:GolfSnapshot;puttingPlaying?:boolean;custodial?:CustodialSnapshot;custodialDriving?:boolean;cameraMode?:'free'|'follow';design?:OfficeDesign;designEditing?:DesignEditing;designReaction?:DesignReaction;room:RoomId;route:readonly RouteStep[];ordinal:string;text:string;emoji?:string;companionName?:string;paused:boolean;followRoute?:boolean;reducedMotion:boolean;quality:'standard'|'economy';seed:number;layout?:EstateLayout;relocation?:RelocationSnapshot;flight?:FlightSnapshot;heist?:HeistSnapshot;race?:RaceSnapshot}
export interface OfficeRenderer {puttingGesture?(active:boolean):void;puttingPoint?(x:number,y:number):{x:number;z:number}|undefined;puttingAim?(value?:{angle:number;power:number}):void;puttingZoom?(factor:number):void;puttingOverview?():void;update(state:OfficeSceneState):void;designPoint?(x:number,y:number,slot:DecorationSlot):{x:number;z:number}|undefined;designHit?(x:number,y:number):{id:number;rotate:boolean}|undefined;direct(cue:OfficeCue|null):void;points?(gain:PointGain):void;selectRoom(room:RoomId):void;overview():void;walk(room:RoomId):void;move(direction:'forward'|'back'|'left'|'right'|'strafe-left'|'strafe-right'):void;zoom(direction:number):void;react(prop:string,action:number):void;seek(index:number):void;active(value:boolean):void;resize():void;dispose(releaseContext?:boolean):void}
export interface OfficeRenderFrame {now:number;intervalMs:number;renderMs:number;cue?:OfficeCue}
export interface OfficeRendererOptions {canvas:HTMLCanvasElement;state:OfficeSceneState;interactive?:boolean;cameraOrbit?:OfficeCameraOrbit;onWalking?:(moving:boolean)=>void;onDecoration?:(room:RoomId,instance:number)=>void;onRoom:(room:RoomId)=>void;onAmenity?:()=>void;onFlightFan?:(index:number,id:number)=>void;onFlightRunway?:(room:RoomId,id:number)=>void;onHeistSuspect?:(index:number,id:number)=>void;onHeistFootprint?:()=>void;onRaceRacer?:(index:number,id:number)=>void;onRaceChoice?:(index:number,id:number)=>void;onProp:(room:RoomId,prop:string)=>void;onStep:(index:number)=>void;onView:(view:'overview'|'walk')=>void;onReady:()=>void;onFrame?:(frame:OfficeRenderFrame)=>void;onProblem:(message:string)=>void}
