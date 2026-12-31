export type CameraSubjectKind='tabulator'|'free'|'cat'|'flight'|'race';
export interface CameraSubject {kind:CameraSubjectKind;instance?:string}
export interface CameraSubjects {session?:string;cat?:number;flight?:number;race?:number}
export type CameraLock='roomba'|'decorating'|'relocation'|'unavailable';
export const cameraSubjectLabels:Record<CameraSubjectKind,string>={tabulator:'Follow tablet',free:'Follow nothing',cat:'Cat',flight:'Paper airplane',race:'Chair race'};
export function cameraSubjects(source:CameraSubjects):CameraSubject[]{
 const result:CameraSubject[]=[{kind:'tabulator'},{kind:'free'}];
 for(const kind of ['cat','flight','race'] as const)if(source[kind]!==undefined)result.push({kind,instance:(source.session||'local')+':'+source[kind]});
 return result;
}
export const sameCameraSubject=(a:CameraSubject,b:CameraSubject)=>a.kind===b.kind&&a.instance===b.instance;
/** View-local selection, never a simulation lease. Expiry also applies during camera locks. */
export class CameraFollowModel {
 selected:CameraSubject={kind:'tabulator'};
 options:CameraSubject[]=cameraSubjects({});
 lock?:CameraLock;
 update(source:CameraSubjects,lock?:CameraLock,allowAutomatic=true){
  const options=cameraSubjects(source),arrivals=options.filter(s=>s.instance!==undefined&&!this.options.some(old=>sameCameraSubject(old,s)));
  this.options=options;this.lock=lock;
  if(!this.options.some(s=>sameCameraSubject(s,this.selected)))this.selected={kind:'tabulator'};
  // Consume arrivals even during a game/lock: finishing it must not trigger a delayed cutaway.
  // If a snapshot introduces several subjects together, the last in stable order wins.
  const arrival=arrivals.at(-1);
  if(arrival&&!lock&&allowAutomatic&&this.selected.kind!=='free'){this.selected={...arrival};return true;}
  return false;
 }
 get enabled(){return true;}
 choose(subject:CameraSubject){if(!this.options.some(s=>sameCameraSubject(s,subject)))return false;this.selected={...subject};return true;}
}
