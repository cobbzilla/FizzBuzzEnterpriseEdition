import {DesignHistory,readDesign,originalDesign,cloneDesign,sameDesign,designToken,parseDesignToken,type OfficeDesign} from './office-design-model.ts';
export const designStorageKey='slopbuzz:office-design:v1',designDraftKey='slopbuzz:office-design-draft:v1',sharedDesignDraftKey='slopbuzz:office-design-visit-draft:v1';
export interface DesignStorage {getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void}
interface SavedDesign {schema:'office-design/v1';revision:string;design:OfficeDesign}
export function readSavedDesign(raw:string):SavedDesign {if(raw.length>16000)throw Error('The design exceeds its filing cabinet.');const v=JSON.parse(raw);if(v?.schema!=='office-design/v1'||typeof v.revision!=='string'||v.revision.length>100)throw Error('The saved design belongs to an unfamiliar edition.');return {schema:v.schema,revision:v.revision,design:readDesign(v.design)};}
const initial=():SavedDesign=>({schema:'office-design/v1',revision:'',design:originalDesign()});
/** Storage ports keep all lifecycle and conflict decisions testable without a browser. */
export class OfficeDesignStore {
 approved:OfficeDesign;history:DesignHistory;editing=false;shared=false;conflict=false;notice='';pending?:OfficeDesign;
 private saved:SavedDesign;private baseRevision='';private listeners=new Set<()=>void>();
 private local:DesignStorage;private session:DesignStorage;private revision:()=>string;private visitToken?:string;
 constructor(local:DesignStorage,session:DesignStorage,revision:()=>string,sharedToken?:string|null){
  this.local=local;this.session=session;this.revision=revision;
  this.saved=initial();try{const raw=local.getItem(designStorageKey);if(raw)this.saved=readSavedDesign(raw);}catch{this.notice='Facilities could not read the saved design. Original furnishings remain available.';}
  this.baseRevision=this.saved.revision;this.approved=cloneDesign(this.saved.design);this.history=new DesignHistory(this.approved);
  if(sharedToken!=null){try{this.approved=parseDesignToken(sharedToken);this.visitToken=sharedToken;this.history=new DesignHistory(this.approved);this.shared=!sameDesign(this.approved,this.saved.design);this.notice=this.shared?'Visiting a shared design. Keep this design to save your own copy.':'Your saved design matches this visit.';}catch{this.notice='This decorating link is unfamiliar. Your saved design is still available.';}}
  try{const raw=session.getItem(this.draftKey);if(raw){if(raw.length>400000)throw Error('Oversized draft.');const d=JSON.parse(raw);if(d?.schema!=='office-design-draft/v1'||typeof d.baseRevision!=='string')throw Error('Unfamiliar draft.');if(d.visitToken!==this.visitToken)return;this.history=DesignHistory.restore(d.history);this.baseRevision=d.baseRevision;this.conflict=this.baseRevision!==this.saved.revision;if(d.pending)this.notice='An unfinished installation was restored as a draft. Ratify it when ready.';else if(this.dirty)this.notice=this.conflict?'Draft restored. A different approved design is also available.':'Your unratified design draft was restored.';}}
  catch{this.notice='Facilities could not restore the draft. The approved design is available.';this.history=new DesignHistory(this.approved);this.baseRevision=this.saved.revision;}
 }
 get dirty(){return !sameDesign(this.history.present,this.approved);}
 get displayed(){return this.editing?this.history.present:this.approved;}
 subscribe(listener:()=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 private notify(){for(const listener of this.listeners)listener();}
 private get draftKey(){return this.visitToken?sharedDesignDraftKey:designDraftKey;}
 private saveDraft(){try{if(!this.dirty&&!this.pending&&!this.history.past.length&&!this.history.future.length)this.session.removeItem(this.draftKey);else this.session.setItem(this.draftKey,JSON.stringify({schema:'office-design-draft/v1',visitToken:this.visitToken,baseRevision:this.baseRevision,history:this.history.serialize(),pending:!!this.pending}));}catch{this.notice='Draft recovery is unavailable. Your current changes remain usable in this visit.';}}
 open(){this.editing=true;this.notify();}
 close(){this.editing=false;this.saveDraft();this.notify();}
 change(design:OfficeDesign){if(this.history.change(design)){if(this.pending)this.pending=cloneDesign(this.history.present);this.saveDraft();this.notify();}}
 undo(){this.history.undo();if(this.pending)this.pending=cloneDesign(this.history.present);this.saveDraft();this.notify();}
 redo(){this.history.redo();if(this.pending)this.pending=cloneDesign(this.history.present);this.saveDraft();this.notify();}
 cancelPending(){this.pending=undefined;this.notice='Installation cancelled. The draft remains available.';this.saveDraft();this.notify();}
 receiveExternal(raw:string|null){try{const latest=raw?readSavedDesign(raw):initial();if(latest.revision===this.saved.revision)return;this.saved=latest;if(this.editing||this.dirty||this.pending||this.shared){this.conflict=true;this.notice='Another tab approved a design. Your draft is retained; load that design or ratify yours.';}else{this.approved=cloneDesign(latest.design);this.history=new DesignHistory(this.approved);this.baseRevision=latest.revision;this.notice='The approved design was updated in another tab.';this.saveDraft();}this.notify();}catch{this.notice='Another tab supplied an unfamiliar design. Your current design is retained.';this.notify();}}
 loadSaved(){try{const raw=this.local.getItem(designStorageKey);this.saved=raw?readSavedDesign(raw):initial();}catch{this.notice='Facilities cannot read saved designs right now.';this.notify();return;}this.approved=cloneDesign(this.saved.design);this.history=new DesignHistory(this.approved);this.baseRevision=this.saved.revision;this.shared=false;this.conflict=false;this.pending=undefined;this.notice='The saved design is open.';if(this.visitToken){this.visitToken=designToken(this.approved);try{this.session.removeItem(designDraftKey);}catch{}}this.saveDraft();this.notify();}
 ratify(moving:boolean,overwrite=false):'saved'|'queued'|'conflict' {
  let writable=true;try{const raw=this.local.getItem(designStorageKey),latest=raw?readSavedDesign(raw):initial();if(latest.revision!==this.baseRevision&&!overwrite){this.saved=latest;this.conflict=true;this.pending=undefined;this.notice='Another tab changed the approved design. Load it or choose Ratify my draft instead.';this.saveDraft();this.notify();return 'conflict';}this.saved=latest;}catch{writable=false;}
  if(moving){this.pending=cloneDesign(this.history.present);if(overwrite)this.baseRevision=this.saved.revision;this.notice='Facilities will install this design when the moving boxes land.';this.saveDraft();this.notify();return 'queued';}
  const design=cloneDesign(this.pending||this.history.present),next:SavedDesign={schema:'office-design/v1',revision:this.revision(),design};
  try{if(!writable)throw Error('Saved revision unavailable.');this.local.setItem(designStorageKey,JSON.stringify(next));this.notice='Design ratified and saved. Facilities accepts responsibility for the colour choices.';}catch{;this.notice='Design ratified for this visit. Browser storage is unavailable; copy a design link to keep it.';}
  if(this.visitToken){this.visitToken=designToken(design);try{this.session.removeItem(designDraftKey);}catch{}}this.saved=next;this.baseRevision=next.revision;this.approved=cloneDesign(design);this.shared=false;this.conflict=false;this.pending=undefined;this.saveDraft();this.notify();return 'saved';
 }
 settle(){if(this.pending)this.ratify(false);}
}
