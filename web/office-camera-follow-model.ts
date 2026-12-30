export type CameraSubjectKind='tabulator'|'cat'|'flight'|'race';
export interface CameraSubject {kind:CameraSubjectKind;instance?:string}
export interface CameraSubjects {session?:string;cat?:number;flight?:number;race?:number}
export type CameraLock='roomba'|'decorating'|'relocation'|'unavailable';
export const cameraSubjectLabels:Record<CameraSubjectKind,string>={tabulator:'Tabulator',cat:'Cat',flight:'Paper airplane',race:'Chair race'};
export function cameraSubjects(source:CameraSubjects):CameraSubject[]{
 const result:CameraSubject[]=[{kind:'tabulator'}];
 for(const kind of ['cat','flight','race'] as const)if(source[kind]!==undefined)result.push({kind,instance:(source.session||'local')+':'+source[kind]});
 return result;
}
export const sameCameraSubject=(a:CameraSubject,b:CameraSubject)=>a.kind===b.kind&&a.instance===b.instance;
/** View-local selection, never a simulation lease. Expiry also applies during camera locks. */
export class CameraFollowModel {
 selected:CameraSubject={kind:'tabulator'};
 options:CameraSubject[]=[this.selected];
 lock?:CameraLock;
 update(source:CameraSubjects,lock?:CameraLock){
  this.options=cameraSubjects(source);this.lock=lock;
  if(!this.options.some(s=>sameCameraSubject(s,this.selected)))this.selected={kind:'tabulator'};
 }
 get enabled(){return !this.lock&&this.options.length>1;}
 choose(subject:CameraSubject){if(!this.enabled||!this.options.some(s=>sameCameraSubject(s,subject)))return false;this.selected={...subject};return true;}
}
