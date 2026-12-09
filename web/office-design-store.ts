import {DesignHistory,readDesign,originalDesign,cloneDesign,sameDesign,designToken,parseDesignToken,type OfficeDesign} from './office-design-model.ts';
export const designStorageKey='slopbuzz:office-design:v2',designDraftKey='slopbuzz:office-design-draft:v2',sharedDesignDraftKey='slopbuzz:office-design-visit-draft:v2';
export interface DesignStorage {getItem(key:string):string|null;setItem(key:string,value:string):void;removeItem(key:string):void}
interface SavedDesign {schema:'office-design/v2';revision:string;design:OfficeDesign}
export function readSavedDesign(raw:string):SavedDesign {if(raw.length>24000)throw Error('Oversized design.');const v=JSON.parse(raw);if(!['office-design/v1','office-design/v2'].includes(v?.schema)||typeof v.revision!=='string'||v.revision.length>100)throw Error('Unfamiliar saved design.');return {schema:'office-design/v2',revision:v.revision,design:readDesign(v.design)};}
const initial=():SavedDesign=>({schema:'office-design/v2',revision:'',design:originalDesign()});
export type DesignWriteLock=(write:()=>void)=>Promise<void>;
export class OfficeDesignStore {
 approved:OfficeDesign;history:DesignHistory;editing=false;shared=false;conflict=false;recovered=false;gesture=false;notice='';status:'saved'|'saving'|'unsaved'|'visit'='saved';
 private saved:SavedDesign;private baseRevision='';private listeners=new Set<()=>void>();private queue=Promise.resolve();private generation=0;private outstanding=0;
 private local:DesignStorage;private session:DesignStorage;private revision:()=>string;private lock:DesignWriteLock;private visitToken?:string;
 constructor(local:DesignStorage,session:DesignStorage,revision:()=>string,sharedToken?:string|null,lock:DesignWriteLock=async write=>write()){
  this.local=local;this.session=session;this.revision=revision;this.lock=lock;this.saved=initial();
  try{this.saved=this.readSaved();}catch{this.notice='Saved designs are unavailable. Changes will stay in this visit.';this.status='unsaved';}
  this.baseRevision=this.saved.revision;this.approved=cloneDesign(this.saved.design);this.history=new DesignHistory(this.approved);
  if(sharedToken!=null){try{this.approved=parseDesignToken(sharedToken);this.visitToken=sharedToken;this.history=new DesignHistory(this.approved);this.shared=true;this.status='visit';this.notice='Shared office. Make it yours to save changes to your personal office.';}catch{this.notice='This decorating link is unfamiliar. Your saved office is available.';}}
  try{const raw=session.getItem(this.draftKey)||session.getItem(this.draftKey.replace(':v2',':v1'));if(raw){if(raw.length>600000)throw Error('Oversized history.');const d=JSON.parse(raw);if(!['office-design-draft/v1','office-design-draft/v2'].includes(d?.schema)||typeof d.baseRevision!=='string')throw Error('Unfamiliar history.');if(d.visitToken!==this.visitToken)return;this.history=DesignHistory.restore(d.history);if(this.shared)this.approved=cloneDesign(this.history.present);this.baseRevision=d.baseRevision;this.conflict=this.baseRevision!==this.saved.revision;this.recovered=!this.shared&&!sameDesign(this.history.present,this.approved);if(this.recovered){this.status='unsaved';this.notice='Recovered changes. Restore them or use your saved office.';}}}catch{this.history=new DesignHistory(this.approved);this.baseRevision=this.saved.revision;this.notice='The saved office is available; its previous editing history could not be restored.';}
 }
 private readSaved(){const raw=this.local.getItem(designStorageKey)||this.local.getItem(designStorageKey.replace(':v2',':v1'));return raw?readSavedDesign(raw):initial();}
 get dirty(){return !sameDesign(this.history.present,this.approved);}
 get displayed(){return this.editing?this.history.present:this.approved;}
 get whenSaved(){return this.queue;}
 subscribe(listener:()=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 private notify(){for(const listener of this.listeners)listener();}
 private get draftKey(){return this.visitToken?sharedDesignDraftKey:designDraftKey;}
 private saveDraft(){try{this.session.setItem(this.draftKey,JSON.stringify({schema:'office-design-draft/v2',visitToken:this.visitToken,baseRevision:this.baseRevision,history:this.history.serialize()}));}catch{this.notice='Session recovery is unavailable. Copy a design link to keep this office.';}}
 open(){this.editing=true;this.notify();}
 close(){this.editing=false;this.gesture=false;this.saveDraft();this.notify();}
 change(design:OfficeDesign){if(this.history.change(design)){this.recovered=false;this.afterEdit();}}
 undo(){if(this.history.past.length){this.history.undo();this.recovered=false;this.afterEdit();}}
 redo(){if(this.history.future.length){this.history.redo();this.recovered=false;this.afterEdit();}}
 private afterEdit(){this.saveDraft();if(this.shared){this.approved=cloneDesign(this.history.present);this.status='visit';this.notify();}else if(this.conflict){this.status='unsaved';this.notify();}else void this.save();}
 receiveExternal(_raw:string|null){try{const latest=this.readSaved();if(latest.revision===this.saved.revision)return;this.saved=latest;
  if(this.gesture||this.outstanding||this.dirty||this.shared||this.recovered){this.conflict=true;this.status='unsaved';this.notice='Another tab changed this office. Use latest or keep your version.';}
  else{this.approved=cloneDesign(latest.design);this.history=new DesignHistory(this.approved);this.baseRevision=latest.revision;this.notice='Updated from another tab.';this.status='saved';this.saveDraft();}this.notify();
 }catch{this.notice='Another tab supplied an unreadable design. Your work is retained.';this.notify();}}
 loadSaved(){try{this.saved=this.readSaved();}catch{this.status='unsaved';this.notice='Saved designs cannot be read right now.';this.notify();return;}
  this.generation++;this.approved=cloneDesign(this.saved.design);this.history=new DesignHistory(this.approved);this.baseRevision=this.saved.revision;this.shared=false;this.conflict=false;this.recovered=false;this.status='saved';this.notice='Saved office restored.';this.leaveVisit();this.saveDraft();this.notify();
 }
 private leaveVisit(){if(this.visitToken){try{this.session.removeItem(sharedDesignDraftKey);this.session.removeItem(designDraftKey);this.session.removeItem(designDraftKey.replace(':v2',':v1'));}catch{}this.visitToken=undefined;}}
 save(overwrite=false,adopt=false):Promise<void>{
  if(this.shared&&!adopt)return Promise.resolve();const snapshot=cloneDesign(this.history.present),generation=this.generation,reviewed=this.saved.revision;this.outstanding++;this.status='saving';this.notify();
  this.queue=this.queue.then(()=>this.lock(()=>{
   if(generation!==this.generation)return;
   try{
    const latest=this.readSaved();if(latest.revision!==this.baseRevision&&!(overwrite&&latest.revision===reviewed)){this.saved=latest;this.conflict=true;this.status='unsaved';this.notice='Another tab changed this office. Use latest or keep your version.';return;}
    if(this.conflict&&!overwrite){this.status='unsaved';return;}
    const next:SavedDesign={schema:'office-design/v2',revision:this.revision(),design:snapshot};this.local.setItem(designStorageKey,JSON.stringify(next));this.saved=next;this.baseRevision=next.revision;this.approved=cloneDesign(snapshot);this.conflict=false;this.recovered=false;this.shared=false;this.leaveVisit();this.status='saved';this.notice='';
   }catch{this.approved=cloneDesign(snapshot);this.status='unsaved';this.notice='Not saved. Browser storage is unavailable; copy a design link to keep this office.';}
  })).catch(()=>{this.status='unsaved';this.notice='Not saved. Your changes are still here; try again or copy a design link.';}).finally(()=>{this.outstanding--;this.saveDraft();if(this.outstanding&&this.status==='saved')this.status='saving';this.notify();});return this.queue;
 }
}
