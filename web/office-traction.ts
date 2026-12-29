import {tractionMask} from './office-traction-mask.ts';
import {felineFloorView} from './office-feline-view.ts';
import {TractionCoordinator,type FloorPoint} from './office-traction-model.ts';
import {liveOffice,liveTraction} from './office-live-state.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import {officeCustodial} from './office-custodial.ts';
import {officeHeist} from './office-heist.ts';
import {officeFeline} from './office-feline.ts';
import type {PuttingCoordinator} from './office-putting-model.ts';
import type {EnterpriseScoringService} from './scoring-service.ts';
export interface TractionView {points:readonly {x:number;z:number;strength:number}[];revision:string;strength:(p:FloorPoint)=>number}
let local:TractionCoordinator|undefined,remote:TractionCoordinator|undefined,revision=-1,lastSave=0,view:TractionView|undefined,stamp='';
const storageKey='slopbuzz:traction:v1';
export const officeTraction={
 get coordinator(){return local;},
 get cues(){return liveOffice.connection?liveOffice.snapshot?.tractionEvents||[]:local?.cues||[];},
 get view():TractionView|undefined{
  const layout=officeEstate.current,design=officeDesign.approved;
  if(liveOffice.connection&&revision!==liveTraction.revision){revision=liveTraction.revision;remote=new TractionCoordinator(liveTraction.saved,layout,design);remote.bindMask(tractionMask(()=>officeEstate.current,()=>officeDesign.approved,p=>!!felineFloorView().query(p).length));}
  const model=liveOffice.connection?remote:local;if(!model)return;model.environment(layout,design);
  const key=revision+':'+Math.floor(Date.now()/250)+':'+layout.seed+':'+layout.edition;
  if(stamp!==key){stamp=key;view={revision:key,points:model.saved().cells.flatMap(([k])=>{const p=model.point(k),strength=p?model.strength(p):0;return p&&strength?[{x:p.x,z:p.z,strength}]:[];}),strength:p=>model.strength(p)};}
  return view;
 }
};
export function initializeTraction(putting:PuttingCoordinator,score:EnterpriseScoringService){
 if(liveOffice.connection)return;let saved:unknown;try{saved=JSON.parse(localStorage.getItem(storageKey)||'null');}catch{}
 local=new TractionCoordinator(saved,officeEstate.current,officeDesign.approved,Date.now,id=>score.tractionTrophy(id));
 putting.bindTraction(local);officeCustodial.coordinator?.bindTraction(local);officeFeline.coordinator?.bindTraction(local);officeHeist.bindTraction(local,()=>officeEstate.current);
 local.bindMask(tractionMask(()=>officeEstate.current,()=>officeDesign.approved,p=>!!officeFeline.floor?.query(p).length));
 addEventListener('pagehide',save);
}
function save(){if(local)try{localStorage.setItem(storageKey,JSON.stringify(local.saved()));}catch{}}
/** Called after vacuum cleanup by the existing local golf ticker. */
export function advanceLocalTraction(allow:boolean){if(!local||liveOffice.connection)return;local.environment(officeEstate.current,officeDesign.approved);local.follow(officeCustodial.snapshot,allow);if(Date.now()-lastSave>1000){lastSave=Date.now();save();}}
