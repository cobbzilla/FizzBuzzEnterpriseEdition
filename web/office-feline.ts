import {FelineCoordinator,type FelineSnapshot} from './office-feline-model.ts';
import {liveOffice,liveFelineMesses,observeLiveOffice} from './office-live-state.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import {officeCustodial} from './office-custodial.ts';
import type {PuttingCoordinator,GolfMotion} from './office-putting-model.ts';
import type {EnterpriseScoringService} from './scoring-service.ts';
import type {GroundActor} from './office-actor-paths.ts';
import type {FelineMess} from './office-feline-floor.ts';
const key='slopbuzz:feline:v1',prefix=key+':mess:',listeners=new Set<()=>void>();
let local:FelineCoordinator|undefined,putting:PuttingCoordinator|undefined,scoring:EnterpriseScoringService|undefined,lastSave=0;
const pendingMesses=new Map<number,FelineMess|null>();
const emit=()=>{for(const listener of listeners)listener();};observeLiveOffice(emit);
export const officeFeline={
 get snapshot():FelineSnapshot|undefined{return liveOffice.connection?liveOffice.snapshot?.feline:local?.snapshot;},
 get coordinator(){return local;},
 get floor(){return local?.floor;},
 vomit(point:{x:number;z:number}){if(!liveOffice.connection){const event=local?.tabletVomit(point);save();for(const listener of listeners)listener();return event;}},
 messes():IterableIterator<FelineMess>{return liveOffice.connection?liveFelineMesses.values():local?.floor.values()||new Map<number,FelineMess>().values();},
 subscribe(listener:()=>void){listeners.add(listener);return()=>listeners.delete(listener);},
 configure(enabled:boolean){if(liveOffice.connection)liveOffice.connection.command({kind:'policy',policy:{cat:enabled}});else{local?.configure(enabled,officeCustodial.coordinator);save();emit();}},
 spray(round:string){if(liveOffice.connection)liveOffice.connection.command({kind:'feline-spray',round});else if(local&&putting){local.spray(round,'local',putting,scoring?.runId);save();emit();}},
 cycleTarget(){if(liveOffice.connection)liveOffice.connection.command({kind:'feline-target'});else{local?.cycleTarget();emit();}},
};
function save(){if(!local)return;const delta=local.floor.drain();for(const m of delta.added)pendingMesses.set(m.id,m);for(const id of delta.removed)pendingMesses.set(id,null);try{localStorage.setItem(key,JSON.stringify(local.saved()));for(const [id,m] of pendingMesses){if(m)localStorage.setItem(prefix+id,JSON.stringify(m));else localStorage.removeItem(prefix+id);pendingMesses.delete(id);}local.storageAvailable(true);}catch{local.storageAvailable(false);}}
export function initializeFeline(model:PuttingCoordinator,score:EnterpriseScoringService){
 if(liveOffice.connection)return;putting=model;scoring=score;let saved:unknown,messes:unknown[]=[];try{saved=JSON.parse(localStorage.getItem(key)||'null');for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)!;if(k.startsWith(prefix))try{messes.push(JSON.parse(localStorage.getItem(k)!));}catch{}}}catch{}
 local=new FelineCoordinator(saved,messes,officeEstate.current,officeDesign.approved,(...args)=>score.felineAward(...args));local.bindCustodial(officeCustodial.coordinator!);addEventListener('pagehide',save);
}
/** Reuses the existing golf simulation ticker; no independent feline timer. */
export function advanceLocalFeline(ms:number,allow:boolean,actors:readonly GroundActor[]):GolfMotion[]{
 const robot=officeCustodial.coordinator;if(!local||!putting||!robot||liveOffice.connection)return[];local.environment(officeEstate.current,officeDesign.approved);const prior=local.floor.revision,motions=local.advance(ms,{active:!!scoring?.runId||putting.active||!!robot.snapshot.drive,allow,unlocked:robot.snapshot.unlocked,run:scoring?.runId,robot,putting,actors});
 if(performance.now()-lastSave>1000||prior!==local.floor.revision){lastSave=performance.now();save();}emit();return motions;
}
