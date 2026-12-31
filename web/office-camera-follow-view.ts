import {officeCameraFollow} from './office-camera-follow.ts';
import {cameraSubjectLabels,type CameraSubject,type CameraSubjectKind,type CameraLock,sameCameraSubject} from './office-camera-follow-model.ts';
import {officeFeline} from './office-feline.ts';
import {officeFlight} from './office-flight.ts';
import {officeRace} from './office-race.ts';
import {officeCustodial} from './office-custodial.ts';
import {officePutting} from './office-putting.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import {playbackIcon} from './playback-controls.ts';
import {node} from './companion-story.ts';

const glyphs:Record<CameraSubjectKind,string>={tabulator:'▣',free:'',cat:'🐈',flight:'➤',race:'🪑'};
const reasons:Record<CameraLock,string>={roomba:'Roomba camera active; your choice applies after driving',decorating:'Your choice applies after decorating',relocation:'Your choice applies after the office moves',unavailable:'Your choice is saved; the 3D view is unavailable'};
interface Surface {root:HTMLElement;button:HTMLButtonElement;canvas:string;office:boolean;description:HTMLElement}
/** One popup moves with the invoking control, including into the fullscreen dialog. */
export class CameraFollowDesk {
 private surfaces:Surface[]=[];private active?:Surface;
 private popup=node('div');private choices=new Map<CameraSubjectKind,HTMLButtonElement>();private offered=new Map<CameraSubjectKind,CameraSubject>();
 private note=node('p');
 private officeHelp=document.getElementById('office-camera-help');private officeHelpDefault=this.officeHelp?.textContent||'';
 constructor(){
  this.popup.id='camera-follow-options';this.popup.className='camera-follow-options';this.popup.hidden=true;this.popup.setAttribute('popover','manual');this.popup.setAttribute('role','group');this.popup.setAttribute('aria-label','Camera view');
  for(const kind of ['tabulator','free','cat','flight','race'] as const){
   const b=node('button'),icon=node('span',glyphs[kind]);b.type='button';b.dataset.subject=kind;icon.setAttribute('aria-hidden','true');if(kind==='free'){playbackIcon(b,'eye',cameraSubjectLabels[kind]);b.classList.remove('playback-icon');}else b.append(icon);b.append(node('span',cameraSubjectLabels[kind]));b.addEventListener('click',()=>this.select(kind));this.choices.set(kind,b);this.popup.append(b);
  }
  this.note.className='camera-follow-note';this.note.hidden=true;this.popup.append(this.note);
  for(const drive of document.querySelectorAll<HTMLButtonElement>('.custodial-drive')){
   const office=drive.id==='office-drive-roomba',root=node('span'),button=node('button'),description=node('span');root.className='camera-picker';button.type='button';button.id=office?'office-camera-follow':'camera-follow';button.className='demo-activity-button camera-follow-button';playbackIcon(button,'camera','Choose camera view');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',this.popup.id);description.id=button.id+'-status';description.className='workspace-sr';button.setAttribute('aria-describedby',description.id);root.append(button,description);drive.after(root);
   const surface={root,button,description,office,canvas:office?'office-canvas':'supervision-canvas'};this.surfaces.push(surface);button.addEventListener('click',()=>this.toggle(surface));
  }
  const refresh=()=>this.refresh();for(const source of [officeFeline,officeFlight,officeRace,officeCustodial,officePutting,officeDesign])source.subscribe(refresh);officeEstate.subscribe(refresh);
  for(const event of ['office-camera-follow-change','office-fullscreen-change','demo-desk-change','demo-presentation-change','site-page-change'])document.addEventListener(event,()=>{if(event!=='office-camera-follow-change')this.close(false);refresh();});
  document.addEventListener('pointerdown',e=>{if(this.active&&!this.active.root.contains(e.target as Node))this.close(false);});
  document.addEventListener('keydown',e=>{if(!this.active)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();this.close(true);}else if(this.popup.contains(document.activeElement)&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();const choices=[...this.choices.values()].filter(b=>!b.hidden),index=choices.indexOf(document.activeElement as HTMLButtonElement);choices[e.key==='Home'?0:e.key==='End'?choices.length-1:(index+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length]?.focus();}},true);
  document.addEventListener('focusin',()=>{if(this.active&&!this.active.root.contains(document.activeElement))this.close(false);});
  const observer=new MutationObserver(refresh);for(const id of ['supervision-stage','office-stage']){const stage=document.getElementById(id);if(stage)observer.observe(stage,{subtree:true,childList:true,attributes:true,attributeFilter:['data-rendered','data-renderer']});}
  addEventListener('resize',()=>this.position());addEventListener('scroll',()=>this.position(),true);
  addEventListener('pagehide',e=>{this.close(false);if(!(e as PageTransitionEvent).persisted)observer.disconnect();});this.refresh();
 }
 private lock(s:Surface):CameraLock|undefined{
  if(officeCustodial.driving)return 'roomba';if(officeDesign.editing)return 'decorating';if(officeEstate.moving)return 'relocation';
  const canvas=document.getElementById(s.canvas);if(canvas?.dataset.rendered!=='true'||canvas.dataset.renderer==='directory'||canvas.hidden)return 'unavailable';
 }
 private refresh(){
  const model=officeCameraFollow.model;
  for(const s of this.surfaces){const lock=this.lock(s),reason=lock?reasons[lock]:officePutting.playing?'Choose a view to step away from putting':model.selected.kind==='free'?'Free view · drag to pan':cameraSubjectLabels[model.selected.kind];s.button.disabled=false;s.button.title='Choose camera view · '+reason;if(s.description.textContent!==reason)s.description.textContent=reason;s.button.dataset.following=model.selected.kind;}
  const free=model.selected.kind==='free',help=document.getElementById('supervision-camera-help'),hint=document.querySelector('.supervision-camera-controls span');
  const text=free?'Drag to pan around the office. Shift-drag or right-drag to rotate. Pinch or scroll to zoom. Arrow keys or WASD pan; Shift-arrow keys rotate. Home resets this view.':'Drag to rotate around the subject. Pinch or scroll to zoom. Arrow keys rotate; plus or minus zoom; Home resets.';
  if(help&&help.textContent!==text)help.textContent=text;const short=free?'Drag to pan · Shift-drag to rotate · Pinch to zoom':'Drag to rotate · Pinch to zoom';if(hint&&hint.textContent!==short)hint.textContent=short;
  const officeText=free?text:this.officeHelpDefault;if(this.officeHelp&&this.officeHelp.textContent!==officeText)this.officeHelp.textContent=officeText;
  if(!this.active)return;
  const lock=this.lock(this.active);this.note.hidden=!lock;const note=lock?reasons[lock]:'';if(this.note.textContent!==note)this.note.textContent=note;
  const focus=document.activeElement;this.offered=new Map(model.options.map(s=>[s.kind,s]));
  for(const [kind,b]of this.choices){b.hidden=!this.offered.has(kind);b.setAttribute('aria-pressed',String(!officePutting.playing&&sameCameraSubject(model.selected,this.offered.get(kind)||{kind})));}
  if(focus instanceof HTMLElement&&focus.hidden&&this.popup.contains(focus))this.choices.get('tabulator')!.focus();
 }
 private position(){if(!this.active)return;const b=this.active.button.getBoundingClientRect(),p=this.popup.getBoundingClientRect();this.popup.style.left=Math.max(8,Math.min(b.left,innerWidth-p.width-8))+'px';this.popup.style.top=Math.max(8,b.top>p.height+16?b.top-p.height-8:Math.min(innerHeight-p.height-8,b.bottom+8))+'px';}
 private toggle(s:Surface){if(this.active===s){this.close(true);return;}this.close(false);this.refresh();if(s.button.disabled)return;this.active=s;s.root.append(this.popup);this.popup.hidden=false;this.popup.showPopover?.();s.button.setAttribute('aria-expanded','true');this.refresh();this.position();this.choices.get(officePutting.playing?'tabulator':officeCameraFollow.selected.kind)!.focus({preventScroll:true});}
 private close(focus:boolean){const s=this.active;if(!s)return;this.active=undefined;if(this.popup.matches(':popover-open'))this.popup.hidePopover();this.popup.hidden=true;s.button.setAttribute('aria-expanded','false');if(focus){if(!s.button.disabled)s.button.focus({preventScroll:true});else document.getElementById(s.canvas)?.focus({preventScroll:true});}}
 private select(kind:CameraSubjectKind){const s=this.active,subject=this.offered.get(kind);if(!s||!subject||!officeCameraFollow.model.options.some(v=>sameCameraSubject(v,subject))){this.refresh();return;}
  // The same handoff as Step away; local held input is cancelled before ownership is released.
  document.dispatchEvent(new Event('camera-follow-select'));officePutting.away();this.close(false);officeCameraFollow.choose(subject);s.button.focus({preventScroll:true});
 }
}
