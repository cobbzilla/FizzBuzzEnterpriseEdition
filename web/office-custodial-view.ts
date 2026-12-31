import {drawTractionMap} from './office-traction-view.ts';
import {officeFeline} from './office-feline.ts';
import {felineGuideTargets,drawFelineMap} from './office-feline-view.ts';
import {officePutting} from './office-putting.ts';
import {officeCustodial} from './office-custodial.ts';
import {pestCatalog} from './office-custodial-model.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import {officeGolfSolids} from './office-putting-geometry.ts';
import {liveOffice} from './office-live-state.ts';
import {node} from './companion-story.ts';
import {walkingCodes} from './office-walking.ts';
import {playbackIcon} from './playback-controls.ts';
import {CustodialGuide,type PestGuide} from './office-custodial-guide.ts';
import {pestBadgeArt} from './office-pest-achievements.ts';

/** One reward button in each existing surface; one driving HUD and input owner. */
export class CustodialDesk {
 private buttons:HTMLButtonElement[]=[];private labels:HTMLElement[]=[];private keys=new Set<string>();private touch={forward:0,turn:0};
 private guide=new CustodialGuide();private guidance?:PestGuide;private hologram=node('div');private guideArrow?:SVGElement;private guideShape?:SVGElement;private guideName=node('span');private guideDistance=node('strong');private guideIcon=node('span');private guideSpecies='';
 private polishButton=node('button');private targetButton=node('button');private felineEvent=-1;private hud=node('section');private title=node('strong');private status=node('span');private announcement=node('p');private map=node('canvas');private overhead=node('button','⌖ Overhead');private mapMode=false;private lastEvent=-1;private driveId=0;private pending=false;
 private passenger=node('span','🐈');
 constructor(private readonly openDriving:()=>Promise<void>){
  for(const target of document.querySelectorAll('.demo-activity-controls')){
   const button=node('button'),label=node('span');button.type='button';button.className='demo-activity-button custodial-drive';button.disabled=true;button.id=this.buttons.length?'office-drive-roomba':'drive-roomba';playbackIcon(button,'roomba','Drive Roomba');label.className='custodial-reward-status workspace-sr';label.id=button.id+'-status';button.setAttribute('aria-describedby',label.id);button.addEventListener('click',()=>void this.start());target.append(button,label);this.buttons.push(button);this.labels.push(label);
  }
  this.hud.className='custodial-hud';this.hud.id='custodial-controls';this.hud.hidden=true;this.hud.setAttribute('aria-label','Roomba driving controls');
  const end=node('button','End drive');end.type='button';end.id='custodial-end';end.addEventListener('click',()=>officeCustodial.end());this.overhead.type='button';this.overhead.setAttribute('aria-pressed','false');this.overhead.addEventListener('click',()=>{this.mapMode=!this.mapMode;this.overhead.setAttribute('aria-pressed',String(this.mapMode));this.render();});
  const bar=node('div');bar.className='custodial-toolbar';this.targetButton.type='button';this.targetButton.id='custodial-target';this.targetButton.textContent='◎';this.targetButton.setAttribute('aria-label','Change guide target: pests, messes or passenger');this.targetButton.addEventListener('click',()=>officeFeline.cycleTarget());this.polishButton.type='button';this.polishButton.id='custodial-polish';this.polishButton.className='custodial-polish';this.polishButton.setAttribute('aria-label','Polish floor (B)');this.polishButton.title='Polish floor (B) · Polish a path. Putts roll farther.';this.polishButton.innerHTML='<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="15" cy="23" rx="11" ry="5"/><path d="M4 23v3c0 6 22 6 22 0v-3M15 18V7m-5 0h10m5-5 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/></svg>';this.polishButton.addEventListener('click',()=>officeCustodial.polish());bar.append(this.title,this.status,this.polishButton,this.targetButton,this.overhead,end);this.announcement.className='custodial-announcement';this.announcement.setAttribute('role','status');
  const help=node('p','WASD / arrows: drive · B: polish · Escape: end');help.className='custodial-help';help.id='custodial-help';
  this.passenger.id='custodial-passenger';this.passenger.hidden=true;this.passenger.setAttribute('role','img');this.passenger.setAttribute('aria-label','Cat riding the Roomba');this.passenger.title='Executive passenger aboard';this.title.after(this.passenger);
  const pad=node('div');pad.className='custodial-pad';pad.setAttribute('aria-label','Hold a direction to drive');
  for(const [label,symbol,forward,turn]of [['Turn left','↶',0,-1],['Forward','↑',1,0],['Reverse','↓',-1,0],['Turn right','↷',0,1]] as const){const b=node('button',symbol);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);this.touch={forward,turn};this.send();});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>{this.touch={forward:0,turn:0};this.send();});b.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();this.touch={forward,turn};}});b.addEventListener('keyup',()=>{this.touch={forward:0,turn:0};});pad.append(b);}
  this.map.width=720;this.map.height=360;this.map.tabIndex=0;this.map.setAttribute('aria-label','Overhead driving map. Use WASD or arrow keys to sweep up the visible pest.');this.map.className='custodial-map';
  this.hologram.className='custodial-guide';this.hologram.id='custodial-guide';this.hologram.hidden=true;this.hologram.setAttribute('role','img');this.hologram.innerHTML='<svg class="custodial-guide-arrow" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><g transform="translate(50 50)"><path/></g></svg>';
  this.guideArrow=this.hologram.querySelector('g')!;this.guideShape=this.hologram.querySelector('path')!;const caption=node('div');caption.append(this.guideIcon,this.guideName);this.hologram.append(caption,this.guideDistance);
  this.hud.append(bar,this.announcement,help,this.map,this.hologram,pad);document.getElementById('office-stage')!.append(this.hud);
  document.addEventListener('keydown',e=>{if(!this.eligible()||!this.ownsFocus()||e.ctrlKey||e.metaKey)return;if(e.code==='KeyB'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();officeCustodial.polish();return;}if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();officeCustodial.end();return;}if(walkingCodes.has(e.code)){e.preventDefault();e.stopImmediatePropagation();this.keys.add(e.code);this.send();}},true);
  document.addEventListener('keyup',e=>{this.keys.delete(e.code);this.send();});
  const clear=()=>{this.keys.clear();this.touch={forward:0,turn:0};officeCustodial.steer(0,0,false);};
  for(const event of ['visibilitychange','site-page-change','demo-desk-change','score-dialog-change'])document.addEventListener(event,clear);addEventListener('blur',clear);document.addEventListener('focusin',()=>{if(!this.ownsFocus())clear();});
  for(const event of ['site-page-change','demo-desk-change','demo-watch-layout','office-fullscreen-change'])document.addEventListener(event,()=>this.render());
  const timer=setInterval(()=>{this.send();if(officeCustodial.driving)this.renderMap();},100);addEventListener('pagehide',e=>{clear();if(!(e as PageTransitionEvent).persisted)clearInterval(timer);});
  officeFeline.subscribe(()=>this.render());officeCustodial.subscribe(()=>this.render());this.render();
 }
 private surface(){return document.body.dataset.desk==='observe'?'supervision':'office';}
 private canvas(){return document.getElementById(this.surface()+'-canvas') as HTMLCanvasElement;}
 private onDrivingDesk(){return document.body.dataset.sitePage==='demo'&&['observe','facilities'].includes(document.body.dataset.desk||'');}
 private ownsFocus(){const e=document.activeElement;return e===this.canvas()||!!e&&this.hud.contains(e);}
 private eligible(){return officeCustodial.driving&&!document.hidden&&document.hasFocus()&&this.onDrivingDesk()&&!document.querySelector('dialog[open]:not(#office-fullscreen):not(#office-modal)');}
 private send(){if(!officeCustodial.driving)return;const active=this.eligible()&&this.ownsFocus(),on=(a:string,b:string)=>Number(this.keys.has(a)||this.keys.has(b));if(!active){this.keys.clear();this.touch={forward:0,turn:0};}officeCustodial.steer(this.touch.forward||on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),this.touch.turn||on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'),active);}
 private async start(){if(this.pending)return;this.pending=true;this.render();try{await this.openDriving();officeCustodial.start();}finally{this.pending=false;this.render();}}
 private render(){
  const s=officeCustodial.snapshot;if(!s)return;const d=s.drive,own=officeCustodial.driving,visible=own&&this.onDrivingDesk();
  if(this.onDrivingDesk()){const stage=document.getElementById(this.surface()+'-stage')!;if(this.hud.parentElement!==stage)stage.append(this.hud);}
  for(const surface of ['office','supervision']){const driving=visible&&surface===this.surface();document.getElementById(surface+'-camera-help')!.hidden=driving;document.getElementById(surface+'-canvas')!.setAttribute('aria-describedby',driving?'custodial-help':surface+'-camera-help');}
  for(const b of this.buttons){b.disabled=this.pending||!s.unlocked||!!d||s.cooldownMs>0||!!liveOffice.snapshot?.paused;b.dataset.ready=String(!b.disabled);const caption=this.pending?'Opening office…':!s.unlocked?'Roomba locked — catch a stamp thief':d?'Roomba driving':s.cooldownMs>0?'Roomba ready in '+Math.ceil(s.cooldownMs/1000)+'s':liveOffice.snapshot?.paused?'Resume the run to drive Roomba':'Drive Roomba — earned run ready';playbackIcon(b,b.disabled?'roomba':'roomba-ready',caption);}
  for(const l of this.labels)l.textContent=!s.unlocked?'Catch a stamp thief to unlock':d?(own?'You are at the wheel':'Another view is driving'):s.bankMs?'Next cooldown: '+Math.ceil(s.bankMs/1000)+'s':'';
  const ended=this.driveId>0&&!own,restoreFocus=ended&&!!document.activeElement&&this.hud.contains(document.activeElement);this.hud.hidden=!visible;if(!d||!own){this.driveId=0;this.keys.clear();if(restoreFocus&&this.onDrivingDesk())(this.canvas().checkVisibility()?this.canvas():document.getElementById(this.surface()==='supervision'?'watch-view':'office-drive-roomba'))?.focus({preventScroll:true});return;}
  this.polishButton.setAttribute('aria-pressed',String(!!d.polishing));this.polishButton.dataset.sliding=String(!!d.sliding);this.polishButton.title=(d.polishing?'Polish on':'Polish off')+(d.sliding?' · Sliding':'')+' (B)';this.title.textContent='Roomba';const practice=!d.run||liveOffice.snapshot&&liveOffice.snapshot.status!=='running';this.status.textContent=Math.ceil((60000-d.elapsed)/1000)+'s · '+d.captures+' caught · '+d.pests.filter(p=>p.state==='chasing').length+' loose'+(practice?' · Practice':' · '+d.points+' pts');
  const feline=officeFeline.snapshot;this.passenger.hidden=feline?.cat?.ride?.drive!==d.id;this.hud.dataset.passenger=String(!this.passenger.hidden);this.hud.dataset.catSwipe=String(!!feline?.cat?.ride?.grab);this.targetButton.textContent=feline?.targetMode==='passenger'?'☀':feline?.targetMode==='mess'?'♲':'◎';this.targetButton.title='Guide: '+(feline?.targetMode||'pest')+' · click to change';if(feline&&feline.eventSerial!==this.felineEvent){this.felineEvent=feline.eventSerial;this.announcement.textContent=feline.notice;}
  if(s.event!==this.lastEvent){this.lastEvent=s.event;this.announcement.textContent=s.notice;}
  const fallback=['directory','evidence'].includes(this.canvas().dataset.renderer||'');this.map.hidden=!this.mapMode&&!fallback;
  if(this.driveId!==d.id&&visible){this.driveId=d.id;(fallback?this.map:this.canvas()).focus({preventScroll:true});}
  this.hud.dataset.phase=d.phase;this.hud.dataset.captures=String(d.captures);this.renderGuide();this.renderMap();
 }
 private renderGuide(){
  const d=officeCustodial.snapshot?.drive;if(!d)return;const g=this.guidance=this.guide.update(d,officeEstate.current,officeDesign.approved,performance.now(),felineGuideTargets(d));this.hologram.hidden=!g;if(!g)return;
  const angle=Math.atan2(g.waypoint.x-d.pose.x,g.waypoint.z-d.pose.z)-d.pose.yaw,near=1-Math.min(1,g.distance/7),length=37-near*12,width=10+near*12;
  this.guideArrow!.setAttribute('transform',`translate(50 50) rotate(${angle*180/Math.PI})`);this.guideShape!.setAttribute('d',`M0 ${-length} L${width} ${length*.35} L0 ${length*.12} L${-width} ${length*.35} Z`);
  const species=pestCatalog.find(p=>p.id===g.species),name=g.name||species?.name||'Target',identity=(g.species||g.kind||'')+':'+name;if(this.guideSpecies!==identity){this.guideSpecies=identity;this.guideName.textContent=name;this.guideIcon.innerHTML=g.species?'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">'+pestBadgeArt(g.species)+'</svg>':g.kind==='passenger'?'☀':'♲';}
  this.guideDistance.textContent=g.distance.toFixed(1)+' m';this.hologram.dataset.pest=String(g.id);this.hologram.dataset.distance=g.distance.toFixed(1);this.hologram.setAttribute('aria-label',name+', '+g.distance.toFixed(1)+' metres along the available floor route.');
 }
 private renderMap(){
  if(this.map.hidden)return;const s=officeCustodial.snapshot,d=s?.drive;if(!d)return;const ctx=this.map.getContext('2d');if(!ctx)return;
  const scale=55,px=(x:number)=>360+(x-d.pose.x)*scale,pz=(z:number)=>180+(z-d.pose.z)*scale;ctx.fillStyle='#f3e8cc';ctx.fillRect(0,0,720,360);ctx.strokeStyle='#40534e';ctx.lineWidth=5;
  for(const room of officeEstate.current.placements){ctx.save();ctx.translate(px(room.position.x),pz(room.position.z));ctx.rotate(-room.yaw);ctx.beginPath();ctx.moveTo(-3.14*scale,-2.8*scale);ctx.lineTo(-3.14*scale,2.75*scale);ctx.lineTo(-.65*scale,2.75*scale);ctx.moveTo(.65*scale,2.75*scale);ctx.lineTo(3.14*scale,2.75*scale);if(room.partition!=='classic')ctx.lineTo(3.14*scale,-2.8*scale);ctx.stroke();ctx.fillStyle='#6f625033';ctx.fillRect(-.874*scale,-.525*scale,1.748*scale,1.05*scale);ctx.fillStyle='#40534e';ctx.font='12px sans-serif';ctx.fillText(room.room,-2.8*scale,-2.4*scale);ctx.restore();}
  drawTractionMap(ctx,p=>({x:px(p.x),y:pz(p.z)}),scale);
  for(const room of officeEstate.current.placements){ctx.save();ctx.translate(px(room.position.x),pz(room.position.z));ctx.rotate(-room.yaw);ctx.fillStyle='#796650';for(const solid of officeGolfSolids(room.room,room.partition,officeDesign.approved)){if(solid.name==='skirting')continue;ctx.save();ctx.translate(solid.x*scale,solid.z*scale);if(solid.kind==='circle'){ctx.beginPath();ctx.arc(0,0,solid.radius*scale,0,Math.PI*2);ctx.fill();}else{ctx.rotate(-solid.yaw);ctx.fillRect(-solid.width*scale/2,-solid.depth*scale/2,solid.width*scale,solid.depth*scale);}ctx.restore();}ctx.restore();}
  const bounds=officeEstate.current.bounds;ctx.strokeStyle='#213d37';ctx.lineWidth=3;ctx.strokeRect(px(bounds.minX),pz(bounds.minZ),(bounds.maxX-bounds.minX)*scale,(bounds.maxZ-bounds.minZ)*scale);
  for(const p of d.pests)if(p.state==='chasing'){const type=pestCatalog.find(t=>t.id===p.species)!;ctx.fillStyle=type.color;ctx.beginPath();ctx.arc(px(p.x),pz(p.z),8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#182d28';ctx.font='bold 13px sans-serif';ctx.fillText(type.name,px(p.x)+12,pz(p.z));}
  if(this.guidance){const g=this.guidance;ctx.save();ctx.strokeStyle='#087d72';ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(360,180);ctx.lineTo(px(g.waypoint.x),pz(g.waypoint.z));ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(px(g.target.x),pz(g.target.z),13,0,Math.PI*2);ctx.stroke();ctx.restore();}
  for(const scrap of d.scraps)if(!scrap.cleaned){ctx.fillStyle='#b29b68';ctx.fillRect(px(scrap.x)-3,pz(scrap.z)-2,6,4);}
  const golf=officePutting.snapshot?.round;if(golf&&['active','suspended'].includes(golf.status)&&['resting','rolling'].includes(golf.ball.state)){ctx.fillStyle='#fffde5';ctx.strokeStyle='#243a30';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px(golf.ball.x),pz(golf.ball.z),6,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#243a30';ctx.font='bold 12px sans-serif';ctx.fillText('Golf ball',px(golf.ball.x)+9,pz(golf.ball.z)-5);}
  ctx.save();ctx.translate(360,180);ctx.rotate(-d.pose.yaw);ctx.fillStyle='#e7e7de';ctx.strokeStyle='#213d37';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#2a7957';ctx.beginPath();ctx.moveTo(0,24);ctx.lineTo(-7,10);ctx.lineTo(7,10);ctx.fill();ctx.restore();
  drawFelineMap(ctx,p=>({x:px(p.x),y:pz(p.z)}),scale);
 }
}
