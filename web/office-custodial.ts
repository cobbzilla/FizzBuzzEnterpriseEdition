import {officePutting} from './office-putting.ts';
import {CustodialCoordinator,type CustodialSnapshot} from './office-custodial-model.ts';
import {bindCustodialRewards,earnedCustodialUnlock} from './office-custodial-rewards.ts';
import {liveOffice,observeLiveOffice} from './office-live-state.ts';
import {officeHeist} from './office-heist.ts';
import {officeFlight} from './office-flight.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import type {EnterpriseScoringService} from './scoring-service.ts';
const storageKey='slopbuzz:custodial:v1';
let local:CustodialCoordinator|undefined,paused=false,score:EnterpriseScoringService|undefined;
const listeners=new Set<()=>void>(),emit=()=>{for(const listener of listeners)listener();};
observeLiveOffice(emit);
export const officeCustodial={
 get snapshot():CustodialSnapshot|undefined{return liveOffice.connection?liveOffice.snapshot?.custodial:local?.snapshot;},
 get coordinator(){return local;},
 get owner(){return liveOffice.connection?.view||'local';},
 get driving(){return this.snapshot?.drive?.owner===this.owner;},
 subscribe(listener:()=>void){listeners.add(listener);return()=>listeners.delete(listener);},
 start(){if(liveOffice.connection)liveOffice.connection.command({kind:'custodial-start'});else if(!paused&&!officeEstate.moving&&!officeDesign.editing){const ball=officePutting.snapshot?.round?.ball;if(ball&&['resting','rolling'].includes(ball.state))local?.avoidFloorBall(ball);if(local?.start('local',score?.runId)){officePutting.away();score?.startCustodial(local.snapshot.serial);}}},
 steer(forward:number,turn:number,active:boolean){const d=this.snapshot?.drive;if(!d||d.owner!==this.owner||d.phase!=='driving')return;if(liveOffice.connection)liveOffice.connection.command({kind:'custodial-input',drive:d.id,forward,turn,active});else local?.steer('local',d.id,forward,turn,active);},
 polish(){const d=this.snapshot?.drive;if(!d||d.owner!==this.owner)return;if(liveOffice.connection)liveOffice.connection.command({kind:'custodial-polish',drive:d.id,value:!d.polishing});else if(!paused&&!officeEstate.moving&&!officeDesign.editing)local?.polish('local',d.id,!d.polishing);emit();},
 end(){const d=this.snapshot?.drive;if(!d||d.owner!==this.owner)return;if(liveOffice.connection)liveOffice.connection.command({kind:'custodial-end',drive:d.id});else local?.end('local',d.id);},
 pause(value:boolean){paused=value;if(value)local?.hardStop();},stop(){if(!liveOffice.connection)local?.stop();},practice(){if(!liveOffice.connection)local?.practice();},
};
export function initializeCustodial(scoring:EnterpriseScoringService){
 score=scoring;if(liveOffice.connection)return;
 let saved:unknown;try{saved=JSON.parse(localStorage.getItem(storageKey)||'null');}catch{}
 local=new CustodialCoordinator(saved,earnedCustodialUnlock(scoring.snapshot()),officeEstate.current,(...args)=>scoring.custodialAward(...args),(...args)=>scoring.custodialCapture(...args));bindCustodialRewards(local,officeHeist,officeFlight);
 let stored='',lastSave=0;local.subscribe(()=>{emit();if(performance.now()-lastSave<1000&&local?.snapshot.drive)return;lastSave=performance.now();const value=JSON.stringify(local!.saved());if(value!==stored){stored=value;try{localStorage.setItem(storageKey,value);}catch{}}});
 const timer=setInterval(()=>{if(liveOffice.connection)return;local!.environment(officeEstate.current,officeDesign.approved,officeEstate.moving);local!.presence('local',!document.hidden&&document.hasFocus());local!.advance(performance.now(),!paused&&!officeDesign.editing,officeEstate.moving);},50);
 addEventListener('pagehide',event=>{officeCustodial.steer(0,0,false);if(!(event as PageTransitionEvent).persisted){clearInterval(timer);local?.stop();}});
}
