import {rooms,roomById,type RoomId} from './office-content.ts';
import {designCategories,designItem,itemsFor,designPresets,type DesignCategory,type DecorationSlot} from './office-design-catalog.ts';
import {cloneDesign,emptyRoom,presetRoom,consultantDesign,designToken,appraisal,newInstance,placementIssue,quantize,maxFurnishings,type DecorationInstance,type DesignReaction} from './office-design-model.ts';
import {officeDesign} from './office-design.ts';
import {officeEstate} from './office-estate.ts';
import {officeIncidents} from './office-incidents.ts';
import {officeShare} from './office-model.ts';
import {layoutToken} from './office-layout.ts';
import {scope} from './release-assets.ts';
import {soundCue} from './sound.ts';
import {node} from './companion-story.ts';
import {designThumbnail} from './office-design-thumbnails.ts';
import {designIcon} from './office-design-icons.ts';
const button=(label:string,click:()=>void,icon?:string)=>{const b=node('button');b.type='button';b.setAttribute('aria-label',label);b.title=label;if(icon)b.innerHTML=designIcon(icon);else b.textContent=label;b.addEventListener('click',click);return b;};
const svg=(name:string)=>document.createElementNS('http://www.w3.org/2000/svg',name);
interface Drag {startX:number;startY:number;original:DecorationInstance;rotate:boolean;moved:boolean;adding:boolean;pointer:number}
export interface DesignScenePort {resize():void;select(room:RoomId):void;zoom(direction:number):void;point(x:number,y:number,slot:DecorationSlot):{x:number;z:number}|undefined;hit(x:number,y:number):{id:number;rotate:boolean}|undefined}
export class OfficeDesignEditor {
 private restoreFocus=true;private host=node('section');private studio=node('dialog');private top=node('header');private viewport=node('div');private dock=node('section');private grid=node('div');private tabs=node('div');private context=node('div');private popover=node('section');private notice=node('p');private status=node('span');private hint=node('p');private name=node('span');private map=svg('svg');
 private category:DesignCategory='finish';private room:RoomId='reception';private selected?:number;private candidate?:DecorationInstance;private adding=false;private issue?:string;private serial=0;private replacing=false;private expanded=false;private flat=false;private renderedCategory='';private layout='';private drag?:Drag;private restore?:()=>void;private cardDrag?:{item:string;x:number;y:number;pointer:number;started:boolean};private suppressClick=false;private nudgeStart?:DecorationInstance;
 private opener=button('Decorate this department',()=>this.open());private back=button('Back to office',()=>this.close(),'back');private roomButton=button('Choose department',()=>this.rooms(),'chevron');private undo=button('Undo',()=>{this.cancel();officeDesign.undo();},'undo');private redo=button('Redo',()=>{this.cancel();officeDesign.redo();},'redo');
 private selectedTitle=node('span');private toolbarButtons:HTMLButtonElement[]=[];private slot=document.createComment('Decorating canvas home');private canvas=document.getElementById('office-canvas') as HTMLCanvasElement;private stage=document.getElementById('office-stage')!;
 constructor(private onEditing:(open:boolean)=>void,private onReaction:(reaction:DesignReaction)=>void,private mandate:()=>string,private scene:DesignScenePort){
  this.host.id='office-design-host';this.host.append(this.opener);document.querySelector('.office-room-heading')!.after(this.host);
  this.studio.id='design-studio';this.studio.className='design-studio';this.studio.setAttribute('aria-label','Decorate your office');this.studio.addEventListener('cancel',e=>{e.preventDefault();this.escape();});this.studio.addEventListener('close',()=>{if(officeDesign.editing)this.close();});
  this.roomButton.className='design-room-button';this.status.id='design-save-status';this.status.setAttribute('role','status');this.status.setAttribute('aria-live','polite');this.name.className='design-studio-brand';this.name.textContent='Unnecessary Interior Design';
  const extras=node('div');extras.className='design-top-extras';extras.append(button('Styles',()=>this.styles(),'styles'),button('Share office',()=>this.share(),'share'));this.top.append(this.back,this.roomButton,this.name,this.undo,this.redo,this.status,extras,button('More decorating tools',()=>this.more(),'more'));
  this.viewport.className='design-viewport';this.viewport.id='design-viewport';this.context.className='design-object-tools';this.context.setAttribute('role','group');this.context.setAttribute('aria-label','Selected furnishing');this.selectedTitle.id='design-selected-name';
  const actions:[string,string,()=>void][]=[['Move furnishing','move',()=>{this.canvas.focus();this.hint.textContent='Drag the furnishing, or use the arrow keys to nudge it.';}],['Rotate left','rotate',()=>this.rotate(-1)],['Rotate right','rotate',()=>this.rotate(1)],['Replace furnishing','replace',()=>this.replace()],['Duplicate furnishing','duplicate',()=>this.duplicate()],['Remove furnishing','remove',()=>this.remove()],['Inspect furnishing','info',()=>this.inspectInfo()]];
  this.toolbarButtons=actions.map(([label,icon,fn])=>button(label,fn,icon));this.toolbarButtons[1].classList.add('design-flip-icon');this.context.append(this.selectedTitle,...this.toolbarButtons);this.context.hidden=true;
  this.hint.id='design-placement-hint';this.hint.setAttribute('role','status');this.notice.id='design-status';this.notice.setAttribute('role','status');this.notice.setAttribute('aria-live','polite');
  this.map.setAttribute('viewBox','0 0 640 600');this.map.setAttribute('role','img');this.map.setAttribute('aria-label','Room floorplan. Select furnishings from the placed-item list or move them on this plan.');this.map.classList.add('design-floorplan');this.map.tabIndex=0;
  const viewTools=node('div');viewTools.className='design-view-tools';viewTools.append(button('Zoom in',()=>this.scene.zoom(-1),'zoomIn'),button('Zoom out',()=>this.scene.zoom(1),'zoomOut'),button('Placed furnishings',()=>this.placed(),'list'));
  this.viewport.append(this.map,this.context,viewTools,this.hint);this.popover.className='design-popover';this.popover.hidden=true;this.popover.setAttribute('aria-label','Decorating tools');
  this.tabs.className='design-categories';this.tabs.setAttribute('role','group');this.tabs.setAttribute('aria-label','Decoration categories');const labels={finish:'Finishes',carpet:'Carpets',poster:'Posters',plant:'Plants',object:'Desk objects'};
  for(const c of designCategories){const b=button(labels[c],()=>{this.cancel();this.category=c;this.replacing=false;this.popover.hidden=true;this.render();},c);b.dataset.designCategory=c;b.append(node('span',labels[c]));this.tabs.append(b);}
  const tray=node('div');tray.className='design-tray';this.grid.className='design-catalog';this.grid.setAttribute('role','group');this.grid.setAttribute('aria-label','Furnishing catalogue');
  tray.append(button('Previous catalogue items',()=>this.grid.scrollBy({left:-this.grid.clientWidth*.75,behavior:'instant'}),'left'),this.grid,button('Next catalogue items',()=>this.grid.scrollBy({left:this.grid.clientWidth*.75,behavior:'instant'}),'right'));
  const dockHead=node('div');dockHead.className='design-dock-heading';const expand=button('Expand catalogue',()=>{this.expanded=!this.expanded;expand.setAttribute('aria-expanded',String(this.expanded));this.studio.classList.toggle('design-expanded',this.expanded);this.scene.resize();},'expand');expand.setAttribute('aria-expanded','false');dockHead.append(this.tabs,expand);this.dock.className='design-dock';this.dock.append(dockHead,tray);this.studio.append(this.top,this.notice,this.viewport,this.dock,this.popover);document.body.append(this.studio);
  this.studio.addEventListener('keydown',e=>this.key(e));this.studio.addEventListener('keyup',()=>this.commitNudge());
  this.canvas.addEventListener('pointerdown',e=>this.pointerDown(e),true);this.map.addEventListener('pointerdown',e=>this.pointerDown(e as PointerEvent));
  window.addEventListener('pointermove',e=>this.pointerMove(e),{passive:false});window.addEventListener('pointerup',e=>this.pointerUp(e));window.addEventListener('pointercancel',()=>this.cancel());window.addEventListener('blur',()=>this.cancel());
  this.canvas.addEventListener('blur',()=>{this.commitNudge();if(this.drag)this.cancel();});
  const observer=new MutationObserver(()=>{if(officeDesign.editing)this.render();});observer.observe(this.canvas,{attributes:true,attributeFilter:['data-renderer','data-rendered']});
  new ResizeObserver(()=>{if(officeDesign.editing)this.scene.resize();}).observe(this.viewport);
  const textProbe=node('span');textProbe.className='design-text-probe';textProbe.setAttribute('aria-hidden','true');this.studio.append(textProbe);new ResizeObserver(()=>{this.studio.classList.toggle('design-large-text',textProbe.getBoundingClientRect().height>=24);}).observe(textProbe);
  officeDesign.subscribe(()=>{if(!officeDesign.editing&&this.studio.open)this.finishClose();this.render();this.onEditing(officeDesign.editing);});officeIncidents.subscribe(()=>this.render());
  officeEstate.subscribe(()=>{const next=layoutToken(officeEstate.displayed);if(officeEstate.moving||next!==this.layout){this.layout=next;this.cancel();}this.render();});this.render();
 }
 get editing(){return officeDesign.editing;}
 get editingState(){return officeDesign.editing?{room:this.room,selected:this.selected,candidate:this.candidate,valid:!this.issue}:undefined;}
 setRoom(room:RoomId){if(this.room!==room){this.cancel();this.selected=undefined;this.room=room;}this.render();}
 open(){
  if(officeIncidents.active||officeEstate.moving)return;
  if(!this.studio.open){this.stage.before(this.slot);this.viewport.prepend(this.stage);const full=document.fullscreenElement;((full instanceof HTMLElement?full:document.body)).append(this.studio);this.studio.showModal();document.documentElement.classList.add('design-is-open');this.restore=()=>{this.slot.replaceWith(this.stage);};}
  officeDesign.open();this.back.focus({preventScroll:true});this.scene.resize();
 }
 close(restoreFocus=true){this.restoreFocus=restoreFocus;this.cancel();officeDesign.close();}
 private finishClose(){this.popover.hidden=true;this.studio.close();this.restore?.();this.restore=undefined;document.documentElement.classList.remove('design-is-open');this.scene.resize();if(this.restoreFocus&&this.opener.getClientRects().length)this.opener.focus({preventScroll:true});this.restoreFocus=true;}
 inspect(id:number){this.selected=id;const i=this.current.items.find(i=>i.id===id);if(i)this.category=i.slot;this.open();this.render();}
 private get current(){return officeDesign.history.present[this.room];}
 private get selection(){return this.candidate||this.current.items.find(i=>i.id===this.selected);}
 private changed(){this.render();this.onEditing(true);}
 private edit(change:(room:ReturnType<typeof emptyRoom>)=>void){const next=cloneDesign(officeDesign.history.present);change(next[this.room]);officeDesign.change(next);}
 private begin(item:string,slot=this.category as DecorationSlot,copy?:DecorationInstance){
  if(this.current.items.length>=maxFurnishings){this.hint.textContent='Eight furnishings fit this department’s remit. Remove one to add another.';return;}
  const fresh=newInstance(this.current,slot,item);if(!fresh){this.hint.textContent='There is no clear space for that furnishing. Move or remove something first.';return;}
  if(copy)fresh.rotation=copy.rotation;this.candidate=fresh;this.adding=true;this.selected=undefined;officeDesign.gesture=true;this.issue=placementIssue(this.current,fresh);this.hint.textContent='Place in the room. Enter places here; Escape cancels.';this.popover.hidden=true;this.changed();
 }
 private choose(item:string){
  if(this.suppressClick){this.suppressClick=false;return;}this.cancel();
  if(this.category==='finish'||this.category==='carpet'){const category=this.category;this.edit(r=>{r[category]=item;});return;}
  if(this.replacing&&this.selected!==undefined){const id=this.selected;this.edit(r=>{const i=r.items.find(i=>i.id===id);if(i)i.item=item;});this.replacing=false;this.changed();return;}
  this.begin(item);this.focusCanvas();
 }
 private commit(){
  const candidate=this.candidate;if(!candidate)return;if(this.issue){this.hint.textContent=this.issue;return;}const wasNew=this.adding;this.candidate=undefined;this.adding=false;this.drag=undefined;this.nudgeStart=undefined;officeDesign.gesture=false;this.selected=candidate.id;
  this.edit(r=>{if(wasNew)r.items.push(candidate);else{const index=r.items.findIndex(i=>i.id===candidate.id);if(index>=0)r.items[index]=candidate;}});this.hint.textContent='';this.changed();
 }
 private cancel(){this.candidate=undefined;this.adding=false;this.issue=undefined;this.drag=undefined;this.nudgeStart=undefined;this.cardDrag=undefined;officeDesign.gesture=false;this.hint.textContent='';if(officeDesign.editing)this.changed();}
 private remove(){const id=this.selected;if(id===undefined)return;this.cancel();this.selected=undefined;this.edit(r=>{r.items=r.items.filter(i=>i.id!==id);});}
 private duplicate(){const item=this.selection;if(item){this.cancel();this.category=item.slot;this.begin(item.item,item.slot,item);this.focusCanvas();}}
 private replace(){const item=this.selection;if(item){this.category=item.slot;this.replacing=true;this.render();this.hint.textContent='Choose a replacement from the catalogue.';this.grid.querySelector<HTMLButtonElement>('button')?.focus();}}
 private rotate(direction:number){const i=this.selection;if(!i)return;const next={...i,rotation:(i.rotation+direction+24)%24},issue=placementIssue(this.current,next);if(issue){this.hint.textContent=issue;return;}if(this.candidate){this.candidate=next;this.changed();}else this.edit(r=>{r.items[r.items.findIndex(v=>v.id===i.id)]=next;});}
 private focusCanvas(){(this.mapShown?this.map:this.canvas).focus({preventScroll:true});}
 private get mapShown(){return this.flat||this.canvas.dataset.renderer==='directory';}
 private point(x:number,y:number,slot:DecorationSlot){if(!this.mapShown)return this.scene.point(x,y,slot);const r=this.map.getBoundingClientRect(),scale=Math.min(r.width/640,r.height/600),left=r.left+(r.width-640*scale)/2,top=r.top+(r.height-600*scale)/2;return {x:quantize(((x-left)/scale-320)/100),z:quantize(((y-top)/scale-300)/100)};}
 private overRoom(x:number,y:number){const r=(this.mapShown?this.map:this.canvas).getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
 private preview(x:number,y:number,rotate=false){const i=this.candidate;if(!i)return;const p=this.point(x,y,i.slot);if(!p)return;this.candidate=rotate?{...i,rotation:(Math.round(Math.atan2(p.z-i.z,p.x-i.x)*12/Math.PI)+24)%24}:{...i,x:Math.round(p.x*20)/20,z:Math.round(p.z*20)/20};this.issue=placementIssue(this.current,this.candidate);this.hint.textContent=this.issue||'Release to place. Escape cancels.';this.changed();}
 private pointerDown(e:PointerEvent){
  if(!officeDesign.editing||officeEstate.moving||e.button!==0)return;
  const hit=this.mapShown?(e.target instanceof Element?e.target.closest<SVGElement>('[data-instance]'):null):undefined;
  const pick=this.mapShown?(hit?{id:Number(hit.dataset.instance),rotate:false}:undefined):this.scene.hit(e.clientX,e.clientY);
  const i=this.candidate||this.current.items.find(i=>i.id===pick?.id);if(!i){this.selected=undefined;this.changed();return;}
  e.preventDefault();e.stopImmediatePropagation();this.popover.hidden=true;this.selected=this.adding?undefined:i.id;this.category=i.slot;officeDesign.gesture=true;
  this.drag={startX:e.clientX,startY:e.clientY,original:{...i},rotate:!!pick?.rotate,moved:false,adding:this.adding,pointer:e.pointerId};(e.currentTarget as Element).setPointerCapture(e.pointerId);this.focusCanvas();this.changed();
 }
 private pointerMove(e:PointerEvent){
  if(!officeDesign.editing)return;
  if(this.cardDrag){const d=this.cardDrag;if(!d.started&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>10&&(e.pointerType!=='touch'||Math.abs(e.clientY-d.y)>12)){d.started=true;this.begin(d.item);this.cardDrag=d;}
   if(d.started){e.preventDefault();if(this.overRoom(e.clientX,e.clientY))this.preview(e.clientX,e.clientY);}return;}
  if(this.drag){if(e.pointerId!==this.drag.pointer)return;if(Math.hypot(e.clientX-this.drag.startX,e.clientY-this.drag.startY)>5)this.drag.moved=true;if(this.drag.moved){this.candidate??={...this.drag.original};e.preventDefault();this.preview(e.clientX,e.clientY,this.drag.rotate);}return;}
  if(this.adding&&this.overRoom(e.clientX,e.clientY))this.preview(e.clientX,e.clientY);
 }
 private pointerUp(e:PointerEvent){
  if(this.cardDrag){const d=this.cardDrag;this.cardDrag=undefined;if(d.started){this.suppressClick=true;setTimeout(()=>{this.suppressClick=false;},0);if(this.overRoom(e.clientX,e.clientY)&&!this.issue)this.commit();else this.cancel();}return;}
  if(!this.drag||e.pointerId!==this.drag.pointer)return;const d=this.drag;this.drag=undefined;if(d.moved||d.adding){if(!this.issue&&this.overRoom(e.clientX,e.clientY))this.commit();else{const problem=this.issue;this.cancel();this.hint.textContent=problem||'Placement cancelled.';}}else{this.candidate=undefined;officeDesign.gesture=false;this.changed();}
 }
 private key(e:KeyboardEvent){
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.escape();return;}
  const editable=e.target instanceof Element&&!!e.target.closest('input,select,textarea,[contenteditable=true]');if(editable)return;
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();this.cancel();e.shiftKey?officeDesign.redo():officeDesign.undo();return;}
  if(e.target!==this.canvas&&e.target!==this.map)return;
  if(e.key==='Enter'&&this.candidate){e.preventDefault();this.commit();return;}
  if((e.key==='Delete'||e.key==='Backspace')&&this.selected!==undefined){e.preventDefault();this.remove();return;}
  const delta:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};const d=delta[e.key],i=this.selection;if(!d||!i)return;
  e.preventDefault();e.stopPropagation();if(!this.candidate){this.nudgeStart={...i};this.candidate={...i};officeDesign.gesture=true;}const next={...this.candidate!,x:quantize(this.candidate!.x+d[0]*(e.shiftKey?.2:.05)),z:quantize(this.candidate!.z+d[1]*(e.shiftKey?.2:.05))};const issue=placementIssue(this.current,next);if(!issue){this.candidate=next;this.issue=undefined;this.changed();}this.hint.textContent=issue||'Arrow keys move; Shift takes larger steps.';
 }
 private commitNudge(){if(this.nudgeStart)this.commit();}
 private escape(){if(!this.popover.hidden){this.popover.hidden=true;this.back.focus();}else if(this.candidate)this.cancel();else if(this.selected!==undefined){this.selected=undefined;this.changed();}else this.close();}
 private sheet(title:string){this.popover.replaceChildren();const h=node('h2',title);h.tabIndex=-1;const header=node('div');header.append(h,button('Close tools',()=>{this.popover.hidden=true;this.back.focus();},'close'));this.popover.append(header);this.popover.hidden=false;h.focus({preventScroll:true});return this.popover;}
 private rooms(){const sheet=this.sheet('Choose a department'),grid=node('div');grid.className='design-room-grid';for(const room of rooms)grid.append(button(room.short,()=>{this.cancel();this.popover.hidden=true;this.scene.select(room.id);this.focusCanvas();}));sheet.append(grid);}
 private styles(){const sheet=this.sheet('Choose a style'),grid=node('div');grid.className='design-style-grid';for(const p of designPresets){const b=button(p.name,()=>{this.cancel();this.edit(r=>Object.assign(r,presetRoom(p.id)));this.popover.hidden=true;});const illustration=node('div');illustration.className='design-style-art';for(const [index,c]of designCategories.entries())illustration.innerHTML+=designThumbnail(designItem(c,p.items[index])!);b.prepend(illustration);grid.append(b);}sheet.append(grid);}
 private share(){const sheet=this.sheet('Share this office'),input=node('input'),label=node('label','Office link');input.type='url';input.readOnly=true;input.id='design-share-link';label.htmlFor=input.id;const authority=(document.getElementById('companion-strategy') as HTMLSelectElement)?.value||'factor-resonance-v1',url=new URL(officeShare(scope,this.mandate(),this.room,undefined,authority,undefined,layoutToken(officeEstate.current)));url.searchParams.set('decor',designToken(officeDesign.history.present));input.value=url.href;sheet.append(label,input,button('Copy office link',()=>{void Promise.resolve().then(()=>navigator.clipboard.writeText(input.value)).then(()=>{this.hint.textContent='Office link copied.';}).catch(()=>{input.focus();input.select();});}),node('p','Visitors can explore and edit their own copy. Your office stays yours.'));}
 private more(){const sheet=this.sheet('More decorating tools');sheet.append(button('Styles',()=>this.styles()),button('Share office',()=>this.share()),button(this.flat?'Use 3D view':'Use 2D placement view',()=>{this.flat=!this.flat;this.popover.hidden=true;this.render();this.scene.resize();}),button('Placed furnishings',()=>this.placed()),button('Restore original room',()=>{this.cancel();this.edit(r=>Object.assign(r,emptyRoom()));this.popover.hidden=true;}));
  const copy=node('select'),copyLabel=node('label','Copy another room');copy.id='design-copy-source';copyLabel.htmlFor=copy.id;for(const r of rooms){const o=node('option',r.short);o.value=r.id;copy.append(o);}sheet.append(copyLabel,copy,button('Copy room design',()=>{const from=structuredClone(officeDesign.history.present[copy.value as RoomId]);this.cancel();this.edit(r=>Object.assign(r,from));this.popover.hidden=true;}));
  const seed=node('input'),seedLabel=node('label','Consultant reference');seed.id='design-consultant-reference';seed.maxLength=100;seed.value='consultant-1';seedLabel.htmlFor=seed.id;sheet.append(seedLabel,seed,button('Ask a consultant',()=>{if(!seed.value.trim()){seed.focus();return;}const proposal=consultantDesign(seed.value.trim());this.cancel();this.edit(r=>Object.assign(r,proposal[this.room]));this.popover.hidden=true;}));
  sheet.append(button('Apply this room’s style to all eight departments',()=>{this.cancel();const next=cloneDesign(officeDesign.history.present);for(const r of rooms)next[r.id]=structuredClone(this.current);officeDesign.change(next);this.popover.hidden=true;}),button('Restore all eight original rooms',()=>{this.cancel();const next=cloneDesign(officeDesign.history.present);for(const r of rooms)next[r.id]=emptyRoom();officeDesign.change(next);this.popover.hidden=true;}));
 }
 private placed(){const sheet=this.sheet('Furnishings in this room'),list=node('div');list.className='design-placed-list';for(const i of this.current.items){const b=button(designItem(i.slot,i.item)!.name,()=>{this.cancel();this.selected=i.id;this.category=i.slot;this.popover.hidden=true;this.changed();this.focusCanvas();});b.dataset.selectInstance=String(i.id);list.append(b);}sheet.append(list,node('p',this.current.items.length+' of '+maxFurnishings+' furnishings. Arrow keys nudge the selected item; Delete removes it.'));}
 private inspectInfo(){const i=this.selection;if(!i)return;const item=designItem(i.slot,i.item)!;const sheet=this.sheet(item.name);sheet.append(node('p',item.description),button(item.action||'Inspect',()=>{this.onReaction({room:this.room,instance:i.id,serial:++this.serial});if(item.sound)soundCue(item.sound,undefined,'tour');answer.textContent=item.answer||'';}));const answer=node('p');answer.id='design-answer';answer.setAttribute('role','status');sheet.append(answer,node('p',appraisal(this.current)));}
 private render(){
  const s=officeDesign;this.opener.disabled=officeIncidents.active||officeEstate.moving;this.opener.textContent=this.opener.disabled?'Decorate after the current activity':'Decorate this department';if(!s.editing)return;
  this.roomButton.innerHTML=designIcon('chevron');this.roomButton.append(node('span',roomById(this.room)!.short));this.roomButton.dataset.designRoom=this.room;
  this.status.textContent=s.status==='saved'?'Saved':s.status==='saving'?'Saving…':s.status==='visit'?'Shared copy':'Not saved';this.status.dataset.state=s.status;this.undo.disabled=!s.history.past.length;this.redo.disabled=!s.history.future.length;
  const noticeKey=[s.shared,s.conflict,s.recovered,s.status==='unsaved',s.notice].join('|');if(this.notice.dataset.state!==noticeKey){this.notice.dataset.state=noticeKey;this.notice.replaceChildren();if(s.notice)this.notice.append(node('span',s.notice));if(s.shared)this.notice.append(button('Make this my office',()=>{this.cancel();void s.save(s.conflict,true);}));if(s.conflict||s.recovered){this.notice.append(button('Use latest',()=>{this.cancel();s.loadSaved();}),button(s.conflict?'Keep mine':'Restore changes',()=>{this.cancel();void s.save(s.conflict,s.shared);}));}else if(s.status==='unsaved')this.notice.append(button('Try saving again',()=>{void s.save();}));}this.notice.hidden=!this.notice.childNodes.length;
  for(const b of this.tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.designCategory===this.category));
  if(this.renderedCategory!==this.category){this.renderedCategory=this.category;this.grid.replaceChildren();const surface=this.category==='finish'||this.category==='carpet';if(surface){const none=button('Original',()=>this.choose(''));none.dataset.designItem='';none.innerHTML=designIcon('undo');none.append(node('span','Original'));this.grid.append(none);}
   for(const item of itemsFor(this.category)){const b=button(item.name,()=>this.choose(item.id));b.dataset.designItem=item.id;b.innerHTML=designThumbnail(item);b.append(node('span',item.name));b.title=item.name+' — '+item.description;if(!surface)b.addEventListener('pointerdown',e=>{if(e.button===0)this.cardDrag={item:item.id,x:e.clientX,y:e.clientY,pointer:e.pointerId,started:false};});this.grid.append(b);}this.grid.scrollLeft=0;
  }
  for(const b of this.grid.querySelectorAll<HTMLButtonElement>('button')){const chosen=this.category==='finish'||this.category==='carpet'?this.current[this.category]:this.selection?.item;b.setAttribute('aria-pressed',String(b.dataset.designItem===chosen));}
  const selected=this.selection;this.context.hidden=!selected;this.studio.classList.toggle('design-placing',this.adding);if(selected){this.selectedTitle.textContent=designItem(selected.slot,selected.item)?.name||'';this.toolbarButtons[3].disabled=this.adding;this.toolbarButtons[4].disabled=this.adding||this.current.items.length>=maxFurnishings;this.toolbarButtons[5].disabled=this.adding;}
  this.map.toggleAttribute('hidden',!this.mapShown);this.stage.hidden=this.mapShown;if(this.mapShown)this.drawMap();
 }
 private drawMap(){
  this.map.replaceChildren();const rect=(x:number,z:number,w:number,d:number,color:string)=>{const r=svg('rect');for(const [key,value]of Object.entries({x:x*100+320,y:z*100+300,width:w*100,height:d*100,fill:color}))r.setAttribute(key,String(value));this.map.append(r);};rect(-3.2,-2.8,6.4,5.6,'#eee3cc');rect(-.874,-.525,1.748,1.05,'#b18c68');rect(-.62,.6,1.24,2.1,'#e4dac8');
  const items=this.current.items.filter(i=>i.id!==this.candidate?.id);if(this.candidate)items.push(this.candidate);
  for(const i of items){const g=svg('g');g.dataset.instance=String(i.id);g.setAttribute('transform',`translate(${320+i.x*100} ${300+i.z*100}) rotate(${i.rotation*15})`);const c=svg('circle');c.setAttribute('r',i.slot==='object'?'20':'34');c.setAttribute('fill',this.candidate?.id===i.id&&this.issue?'#d9897a':'#fdf9ef');c.setAttribute('stroke',i.id===this.selected||i.id===this.candidate?.id?'#28605b':'#8c806b');c.setAttribute('stroke-width','4');const label=svg('text');label.textContent=i.slot==='plant'?'♧':i.slot==='poster'?'▣':'◆';label.setAttribute('text-anchor','middle');label.setAttribute('dy','.35em');label.setAttribute('font-size','25');g.append(c,label);this.map.append(g);}
 }
}
