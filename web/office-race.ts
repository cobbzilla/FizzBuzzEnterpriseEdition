import {RaceCoordinator,planRace,racePersonality,racePolicy,raceInterval,type RaceActor,type RaceRoute,type RaceHandoff} from './office-race-model.ts';
import {liveIncident,liveRunning} from './office-live-state';
import {officeIncidents} from './office-incidents';
import {officeEstate} from './office-estate';
import {PresentationScheduler} from './presentation-scheduler';
import {node} from './companion-story';
import type {Discovery} from './discovery-model';
export const officeRace=liveIncident('race',new RaceCoordinator(officeIncidents));
let paused=false;
const visible=()=>!document.hidden&&document.body.dataset.sitePage==='demo'&&!document.querySelector('dialog[open]:not(#office-fullscreen)')&&[...document.querySelectorAll<HTMLElement>('.race-panel[data-active]')].some(p=>{const r=p.getBoundingClientRect();return !p.closest('[inert]')&&r.width>0&&r.bottom>0&&r.top<innerHeight;});
const scheduler=new PresentationScheduler(visible);
export function setRacePaused(value:boolean){officeRace.advance(performance.now(),false);paused=value;scheduler.refresh();}
export function actOnRace(action:()=>void){if(!officeEstate.moving&&visible())action();}
function tick(now:number){if(liveRunning())return;officeRace.advance(now,!paused&&!officeEstate.moving);if(officeRace.active)scheduler.request(tick);}
officeRace.subscribe(()=>{if(officeRace.active)scheduler.request(tick);else scheduler.cancel();});
officeEstate.subscribe(event=>{if(event.kind==='staged')officeRace.advance(performance.now(),false);if(event.kind==='committed')officeRace.relocated();});
for(const event of ['visibilitychange','site-page-change','demo-desk-change','office-fullscreen-change','score-dialog-change'])document.addEventListener(event,()=>{officeRace.advance(performance.now(),false);scheduler.refresh();});
addEventListener('pagehide',()=>{scheduler.cancel();if(!liveRunning())officeRace.finish('cancelled');},{once:true});

/** Only ordered, scored appointments enter this desk; presentation replays never do. */
export class ChairRaceDesk {
 private mandate='';private active=false;private enabled=true;private latest=0n;private appointments=0n;private next=BigInt(racePolicy.firstAppointments);private sequence=0n;
 private recent:Discovery[]=[];private pending?:readonly RaceActor[];
 constructor(private readonly mayInterrupt:()=>boolean){
  try{this.enabled=sessionStorage.getItem('slopbuzz:chair-races:v1')!=='off';}catch{}
  for(const input of document.querySelectorAll<HTMLInputElement>('[data-race-enabled]')){input.checked=this.enabled;input.addEventListener('change',()=>{this.enabled=input.checked;for(const other of document.querySelectorAll<HTMLInputElement>('[data-race-enabled]'))other.checked=this.enabled;try{sessionStorage.setItem('slopbuzz:chair-races:v1',this.enabled?'on':'off');}catch{}if(!this.enabled){this.pending=undefined;officeIncidents.cancelRace();officeRace.finish('disabled');}});}
  for(const prefix of ['office','supervision'])new RacePanel(prefix);
  let key='';officeRace.subscribe(()=>{const signature=officeRace.records.map(r=>r.id+':'+r.resolution+':'+r.points).join('|');if(signature===key)return;key=signature;document.getElementById('race-records')?.replaceChildren(...officeRace.records.slice().reverse().map(r=>node('li',`Heat at ${r.plan.ordinal}: ${r.finding}${r.points===undefined?'':' '+BigInt(r.points).toLocaleString()+' points earned.'}`)));});
 }
 begin(mandate:string){this.cancel();this.mandate=mandate;this.active=true;this.latest=0n;this.appointments=0n;this.next=BigInt(racePolicy.firstAppointments);this.sequence=0n;this.recent=[];}
 complete(){this.active=false;this.pending=undefined;officeIncidents.cancelRace();}
 cancel(){this.complete();officeRace.finish('cancelled');}
 clear(){this.recent=[];this.pending=undefined;officeIncidents.cancelRace();officeRace.finish('cancelled');}
 remember(d:Discovery){
  if(!this.active||d.mandate!==this.mandate||BigInt(d.assignment.ordinal)<=this.latest)return;
  this.latest=BigInt(d.assignment.ordinal);this.appointments++;this.recent.push(d);if(this.recent.length>racePolicy.recentAppointments)this.recent.shift();
  if(this.pending||!this.enabled||!this.mayInterrupt()||this.appointments<this.next)return;
  const cast=[d,...this.recent.slice().reverse()].filter((p,i,all)=>p.strategy===d.strategy&&all.findIndex(a=>a.companion.id===p.companion.id)===i).slice(0,3).map(p=>p.companion);
  if(cast.length<2)return;this.pending=cast;officeIncidents.requestRace();
 }
 boundary(ordinal:string){
  if(!this.active||!this.enabled||!this.pending||!this.mayInterrupt()||officeEstate.moving||!officeIncidents.admits('race',ordinal))return;
  if(officeRace.start(planRace(this.mandate,ordinal,this.pending))){officeIncidents.record('race',ordinal);this.pending=undefined;this.sequence++;this.next=this.appointments+raceInterval(this.mandate,this.sequence);}
 }
}

class RacePanel {
 private root=node('section');private title=node('strong','Office Chair Grand Prix');private notice=node('p');private cast=node('div');private standings=node('p');private hint=node('p');private route=node('select');private handoff=node('select');private skip=node('button','Skip ceremony');private signature=0;
 constructor(private readonly prefix:string){
  this.root.id=prefix+'-race';this.root.className='flight-panel race-panel';this.root.hidden=true;this.root.setAttribute('aria-label','Office Chair Grand Prix');this.notice.setAttribute('role','status');this.notice.setAttribute('aria-live','polite');
  this.cast.className='race-cast';this.cast.setAttribute('role','group');this.cast.setAttribute('aria-label','Support a racer');this.hint.className='race-hint';this.standings.className='race-standings';
  const controls=node('div');controls.className='race-controls';
  for(const [select,id,label,values]of [[this.route,'route','Route',[['direct','Direct · tight turns'],['smooth','Smooth · polished detour']]], [this.handoff,'handoff','Handoff',[['stop','Stop and stamp'],['rolling','Rolling exchange']]]] as const){select.id=prefix+'-race-'+id;const caption=node('label',label);caption.htmlFor=select.id;for(const [value,text]of values){const option=node('option',text);option.value=value;select.append(option);}controls.append(caption,select);}
  this.route.addEventListener('change',()=>actOnRace(()=>officeRace.chooseRoute(this.route.value as RaceRoute)));
  this.handoff.addEventListener('change',()=>actOnRace(()=>officeRace.chooseHandoff(this.handoff.value as RaceHandoff)));
  this.skip.type='button';this.skip.addEventListener('click',()=>actOnRace(()=>officeRace.finish('skipped')));
  this.root.append(this.title,this.notice,this.cast,this.hint,this.standings,controls,this.skip);document.getElementById(prefix+'-stage')!.append(this.root);
  officeRace.subscribe(()=>this.render());officeEstate.subscribe(e=>{if(e.kind!=='progress')this.render();});
 }
 private render(){const s=officeRace.snapshot;if(!s){if(this.root.contains(document.activeElement))document.getElementById((document.getElementById('office-fullscreen') as HTMLDialogElement).open?'office-fullscreen-exit':this.prefix==='office'?'office-close':'supervision-pause')?.focus({preventScroll:true});this.root.hidden=true;delete this.root.dataset.active;return;}
  this.root.hidden=false;this.root.dataset.active='true';this.root.dataset.raceId=String(s.id);this.root.dataset.phase=s.phase;this.root.dataset.elapsed=String(Math.floor(s.elapsed));this.root.dataset.order=s.order.join(',');
  this.title.textContent='Office Chair Grand Prix · '+s.plan.ordinal;
  const notice=officeEstate.moving?'Chairs secured. Facilities is moving the course.':s.announcement;if(this.notice.textContent!==notice)this.notice.textContent=notice;
  if(this.signature!==s.id){this.signature=s.id;this.cast.replaceChildren(...s.plan.actors.map((a,i)=>{const b=node('button',a.emoji);b.type='button';b.title=a.name;b.setAttribute('aria-label','Support '+a.name);b.dataset.racer=String(i);b.addEventListener('click',()=>actOnRace(()=>officeRace.support(i,s.id)));return b;}));}
  for(const [i,b]of [...this.cast.querySelectorAll('button')].entries()){b.setAttribute('aria-pressed',String(i===s.supported));b.setAttribute('aria-disabled',String(s.elapsed>=racePolicy.startMs||officeEstate.moving));}
  const p=racePersonality(s.plan.actors[s.supported]);this.hint.textContent=p.name+' · '+p.hint;
  const standings=s.order.map((i,place)=>`${place+1}. ${s.plan.actors[i].emoji} ${s.racers[i].finished?'Finished':s.racers[i].stage==='handoff'?'Stamping':'Leg '+(s.racers[i].leg+1)}`).join(' · ');if(this.standings.textContent!==standings)this.standings.textContent=standings;
  this.route.value=s.route;this.handoff.value=s.handoff;this.route.disabled=s.elapsed>=racePolicy.routeLockMs||officeEstate.moving;this.handoff.disabled=s.elapsed>=racePolicy.handoffLockMs||officeEstate.moving;
  this.skip.disabled=officeEstate.moving;
 }
}
