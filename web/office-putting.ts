import {initializeTraction,advanceLocalTraction} from './office-traction.ts';
import {initializeFeline,advanceLocalFeline} from './office-feline.ts';
import {PuttingCoordinator,golfMotions,type GolfAction,type GolfSnapshot} from './office-putting-model.ts';
import {incidentGroundActors} from './office-actor-paths.ts';
import {liveOffice,observeLiveOffice} from './office-live-state.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import {officeHeist} from './office-heist.ts';
import {officeRace} from './office-race.ts';
import {officeCustodial} from './office-custodial.ts';
import type {EnterpriseScoringService} from './scoring-service.ts';

const storageKey='slopbuzz:putting:v1',listeners=new Set<()=>void>();let local:PuttingCoordinator|undefined,paused=false;
const emit=()=>{for(const listener of listeners)listener();};observeLiveOffice(emit);
export const officePutting={
 get snapshot():GolfSnapshot|undefined{return liveOffice.snapshot?.putting||local?.snapshot;},
 get owner(){return liveOffice.connection?.view||'local';},
 get playing(){const r=this.snapshot?.round;return r?.status==='active'&&r.owner===this.owner;},
 subscribe(listener:()=>void){listeners.add(listener);return()=>listeners.delete(listener);},
 command(action:GolfAction){if(liveOffice.connection)liveOffice.connection.command({kind:'putting',action});else{if(action.method!=='away'&&(paused||officeEstate.moving||officeDesign.editing||officeCustodial.snapshot?.drive))return;local?.command(action,'local');emit();}},
 away(){const r=this.snapshot?.round;if(r&&r.owner===this.owner)this.command({method:'away',round:r.id});},
 pause(value:boolean){paused=value;},stop(){if(!liveOffice.connection){local?.suspend();emit();}}
};
export function initializePutting(scoring:EnterpriseScoringService){
 if(liveOffice.connection)return;let saved:unknown;try{saved=JSON.parse(localStorage.getItem(storageKey)||'null');}catch{}
 local=new PuttingCoordinator(saved,officeEstate.current,officeDesign.approved);
 initializeFeline(local,scoring);initializeTraction(local,scoring);
 local.bindScoring({catHole:(id,run)=>scoring.felineAward('caddie',id,run),runId:()=>scoring.runId,award:(...args)=>scoring.golfHole(...args)});
 const recovered=local.snapshot.round?.loss;if(recovered)scoring.equipmentLoss(recovered.id,recovered.fine);
 let before=incidentGroundActors(officeEstate.current,officeHeist.snapshot,officeRace.snapshot),robot=officeCustodial.snapshot,last=performance.now(),stored='',lastSave=0,lastRevision='';
 const save=()=>{const state=JSON.stringify(local!.saved());if(state!==stored){try{localStorage.setItem(storageKey,state);stored=state;local!.storageAvailable(true);}catch{local!.storageAvailable(false);}}};
 const tick=()=>{if(liveOffice.connection)return;const now=performance.now(),after=incidentGroundActors(officeEstate.current,officeHeist.snapshot,officeRace.snapshot),nextRobot=officeCustodial.snapshot;
  local!.environment(officeEstate.current,officeDesign.approved);const felineMotions=advanceLocalFeline(now-last,!paused&&!officeEstate.moving&&!officeDesign.editing,after);advanceLocalTraction(!paused&&!officeEstate.moving&&!officeDesign.editing);local!.advance(now-last,[...golfMotions(before,after,robot,nextRobot),...felineMotions],!paused&&!officeEstate.moving&&!officeDesign.editing);last=now;before=after;robot=nextRobot;
  const loss=local!.snapshot.round?.loss;if(loss&&scoring.equipmentLoss(loss.id,loss.fine))local!.trophy();emit();
  if(now-lastSave>1000||lastRevision!==local!.revision){lastSave=now;lastRevision=local!.revision;save();}
 };
 const timer=setInterval(tick,25);addEventListener('pagehide',e=>{officePutting.away();save();if(!(e as PageTransitionEvent).persisted)clearInterval(timer);});
 document.addEventListener('putting-yield',()=>officePutting.away());
}
