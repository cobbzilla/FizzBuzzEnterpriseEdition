import {liveOffice,observeLiveOffice} from './office-live-state.ts';
import {demoSound,soundLoop,stopSoundScope} from './sound.ts';
import {node} from './companion-story.ts';
import {playbackIcon} from './playback-controls.ts';

/** Acknowledgment ends the dismissal presentation; it can never restart the failed run. */
export class FiredDesk {
 private dialog=document.createElement('dialog');private button=node('button','You’ve been FIRED!');private mute=node('button');
 private run?:string;private acknowledged=false;private local=false;private status=node('p');private restore?:HTMLElement;
 private finalScore:(invoker:HTMLElement)=>void;
 constructor(finalScore:(invoker:HTMLElement)=>void){this.finalScore=finalScore;
  this.dialog.id='tablet-fired';this.dialog.className='tablet-fired';this.dialog.setAttribute('aria-labelledby','tablet-fired-title');
  const title=node('h2','GAME OVER');title.id='tablet-fired-title';const message=node('p','The office is impassable. Management has blamed the tablet.');
  this.button.id='tablet-fired-confirm';this.button.type=this.mute.type='button';this.mute.dataset.soundToggle='';this.mute.className='sound-toggle';playbackIcon(this.mute,'options','Mute sound');
  this.dialog.append(title,message,this.button,node('p','50% of this run’s net points lost · Involuntary Separation earned'),this.mute);document.body.append(this.dialog);
  this.status.id='tablet-obstruction-status';this.status.hidden=true;document.querySelector('#supervision-pane')?.append(this.status);
  this.dialog.addEventListener('cancel',event=>event.preventDefault());
  this.mute.addEventListener('click',()=>demoSound().setEnabled(!demoSound().preference.enabled));
  this.button.addEventListener('click',()=>{stopSoundScope('firing');if(this.local)this.dismiss();else{this.button.disabled=true;liveOffice.connection?.command({kind:'acknowledge-fired'});}});
  observeLiveOffice(()=>this.refresh());this.refresh();
  addEventListener('pagehide',()=>stopSoundScope('firing'));
 }
 failLocal(run:string){this.local=true;this.open(run);}
 private open(run:string){
  if(this.run!==run){this.run=run;this.acknowledged=false;this.button.disabled=false;}
  if(this.acknowledged)return;
  if(!this.dialog.open){this.restore=document.activeElement instanceof HTMLElement?document.activeElement:undefined;this.dialog.showModal();this.button.focus();demoSound().setEnabled(demoSound().preference.enabled);}
  soundLoop('tablet-fired-loop','firing');
 }
 private dismiss(){if(this.acknowledged)return;this.acknowledged=true;stopSoundScope('firing');this.dialog.close();this.finalScore(this.restore||document.getElementById('portfolio-open')!);}
 private refresh(){
  const s=liveOffice.snapshot;if(!s)return;
  this.status.hidden=!s.cue?.blocked||s.status==='failed';this.status.textContent=s.cue?.blocked?(s.custodial?.cooldownMs?'Route blocked. Roomba cooling down…':'Route blocked. Drive the Roomba to clear a path.') :'';
  if(s.status==='failed'&&s.run){this.local=false;if(!s.fired?.acknowledged)this.open(s.run);else if(this.run===s.run)this.dismiss();}
  else {stopSoundScope('firing');if(this.dialog.open)this.dialog.close();this.run=undefined;}
 }
}
