import {officeRace} from './office-race';
import {byId} from './dom';
import {desks,deskURL,readDesk,watchView,initialWatchView,type DemoDesk,type PresentationPolicy,type WatchView} from './demo-workspace-model';
import type {Discovery} from './discovery-model';
import {RecentAppointments} from './recent-appointments';
import type {Folio} from './chronicle';
import {officeEstate} from './office-estate';
import {requestReorganization,finishReorganization} from './office-relocation';
import {officeFullscreen} from './office-fullscreen';
import {playbackIcon} from './playback-controls';
import {onDemoPage,openSitePage} from './site-navigation';
import {scope} from './release-assets';
import {officeFlight} from './office-flight';
import {officeHeist} from './office-heist';

export interface RunPresentation {
 placeChronicle(target:HTMLElement):void;
}
/** One mounted workspace owns navigation; it never submits or remounts a run. */
export class DemoWorkspace {
 private desk:DemoDesk='authorize';
 private readonly watch=byId<HTMLSelectElement>('watch-view');
 private readonly mainLinks=document.querySelectorAll<HTMLAnchorElement>('[data-site-main-link]');
 private readonly stage=byId('mandate-output');
 private readonly policyIds=['display-speed','emoji-companions','companion-strategy','require-companion-roll-call','executive-hovering','stamp-heists','paper-flights','chair-races','office-cat','points-animations'];
 private activeMandate='';private readonly recent=new RecentAppointments();
 private committed=false;private applying=false;private manualView=false;
 private running=false;private held=false;private activity='mandate';private interruption='';private latestValue?:{ordinal:string;text:string};private bannerAnnouncement='';
 private preferredAuthority=new URL(location.href).searchParams.get('authority')||'';
 private scroll=new Map<DemoDesk,number>();
 private flightView?:{id:number;kind:'flight'|'heist'|'race';desk:DemoDesk;watch:string;manual:boolean;settings:boolean;x:number;y:number;focus:Element|null;positions:{node:HTMLElement;top:number;left:number}[]};
 private arrivalTimer?:ReturnType<typeof setTimeout>;
 constructor(private readonly run:RunPresentation){
  const immersive=officeFullscreen();immersive.placeChronicle=target=>this.run.placeChronicle(target);
  const arrival=document.createElement('p');arrival.id='flight-arrival-notice';arrival.className='flight-arrival-notice';arrival.hidden=true;arrival.setAttribute('role','status');byId('desk-observe').append(arrival);
  officeFlight.subscribe(()=>this.flightSpotlight());
  officeHeist.subscribe(()=>this.flightSpotlight());officeRace.subscribe(()=>this.flightSpotlight());
  byId('supervision-fullscreen').addEventListener('click',()=>immersive.open('observe',byId('supervision-fullscreen')));
  document.querySelectorAll<HTMLAnchorElement>('[data-desk-link]').forEach(link=>link.addEventListener('click',event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();this.navigate(link.dataset.deskLink as DemoDesk);
  }));
  document.querySelectorAll<HTMLElement>('[data-go-desk]').forEach(button=>button.addEventListener('click',()=>this.navigate(button.dataset.goDesk as DemoDesk)));
  document.querySelectorAll<HTMLElement>('[data-evidence]').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.evidence!=='portfolio')this.evidence(button.dataset.evidence!);}));
  this.watch.addEventListener('change',()=>{this.manualView=true;this.layout();});
  document.addEventListener('demo-presentation-change',()=>this.layout());
  // A draft describes a future presentation; it does not control live regions yet.
  byId('authorize-require-companion-roll-call').removeAttribute('aria-controls');
  byId('authorize-executive-hovering').removeAttribute('aria-controls');
  byId<HTMLSelectElement>('experiment-view').addEventListener('change',()=>this.sections('experiment'));
  byId<HTMLSelectElement>('evidence-view').addEventListener('change',()=>this.sections('evidence'));
  byId('resume-current').addEventListener('click',()=>this.navigate('observe'));
  byId('active-run-return').addEventListener('click',()=>{if(onDemoPage())this.navigate('observe');else void openSitePage(new URL('demo/?desk=observe',scope));});
  byId('office-choose-mandate').addEventListener('click',()=>{this.navigate('authorize');byId('limit').focus();});
  byId('watch-settings-toggle').addEventListener('click',()=>this.settings(byId('watch-settings').hidden===true));
  byId('watch-settings-close').addEventListener('click',()=>{this.settings(false);byId('watch-settings-toggle').focus();});
  byId('watch-settings').addEventListener('keydown',event=>{if(event.key==='Escape'){event.stopPropagation();this.settings(false);byId('watch-settings-toggle').focus();}});
  byId('watch-reorganize').addEventListener('click',()=>{this.settings(false);requestReorganization();byId('watch-waive').focus({preventScroll:true});});
  byId('watch-waive').addEventListener('click',()=>{finishReorganization();byId('watch-settings-toggle').focus({preventScroll:true});});
  byId('watch-settings-toggle').before(byId('watch-waive'));
  byId('watch-settings').append(byId('follow-output').closest('label')!);
  byId('evidence-chronicle-slot').prepend(byId('personnel-replay').closest('.personnel-actions')!);
  const ticker=document.createElement('span');ticker.id='watch-latest';byId('observed-mandate').after(ticker);
  playbackIcon(byId<HTMLButtonElement>('watch-waive'),'waive','Waive the Moving Ceremony');
  playbackIcon(byId<HTMLButtonElement>('supervision-next'),'next','Next recorded decision');
  playbackIcon(byId<HTMLButtonElement>('stop-reading'),'stop','Stop proceedings');
  playbackIcon(byId<HTMLButtonElement>('watch-settings-toggle'),'options','Options');
  playbackIcon(document.querySelector<HTMLButtonElement>('.watch-transport [data-evidence]')!,'evidence','Evidence');
  byId('companion-spotlight').tabIndex=0;byId('companion-spotlight').setAttribute('role','region');
  byId('run-status').tabIndex=0;
  byId('supervision-current').removeAttribute('role');byId('supervision-current').setAttribute('aria-live','off');
  byId('company-menu').addEventListener('click',()=>this.companyMenu(document.body.dataset.companyMenu!=='open'));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.dataset.companyMenu==='open'){this.companyMenu(false);byId('company-menu').focus();}});
  officeEstate.subscribe(()=>{byId('watch-waive').hidden=!officeEstate.moving;});
  for(const id of this.policyIds){
   byId('authorize-'+id).addEventListener('change',()=>{this.draftSummary();this.saveDraft();});
   byId(id).addEventListener('change',()=>{if(!this.committed&&!this.applying)this.copyLiveToDraft();this.layout();});
  }
  byId('limit').addEventListener('input',()=>this.draftSummary());
  const registry=byId<HTMLSelectElement>('companion-strategy');
  new MutationObserver(()=>{
   const draft=byId<HTMLSelectElement>('authorize-companion-strategy'),selected=draft.value;
   draft.replaceChildren(...[...registry.options].map(option=>option.cloneNode(true)));
   const wanted=this.preferredAuthority||selected;if([...draft.options].some(option=>option.value===wanted)){draft.value=wanted;this.preferredAuthority='';}
   draft.disabled=registry.dataset.registryReady!=='true';this.draftSummary();
  }).observe(registry,{childList:true,attributes:true,attributeFilter:['data-registry-ready']});
  document.querySelectorAll<HTMLElement>('[data-open-personnel]').forEach(button=>button.addEventListener('click',()=>{
   // The actual opener is visible again before the native dialog restores focus.
   const trigger=byId('personnel-documents');trigger.dispatchEvent(new MouseEvent('click')); 
  }));
  new MutationObserver(()=>{byId('personnel-record-summary').textContent=byId('personnel-origin').textContent;}).observe(byId('personnel-origin'),{childList:true,characterData:true,subtree:true});
  addEventListener('popstate',()=>{if(document.documentElement.dataset.siteShell==='ready'||!onDemoPage())return;const desk=readDesk(new URL(location.href));if(desk!==this.desk)this.show(desk,false);else this.retainDesk(desk);});
  document.addEventListener('site-page-leaving',event=>{if((event as CustomEvent<{page:string}>).detail.page==='demo'){officeFullscreen().close(false);this.settings(false);this.companyMenu(false);}});
  const sitePageChanged=()=>{
   if(onDemoPage()){const url=new URL(location.href),explicit=url.searchParams.has('desk')||url.searchParams.has('limit')||url.searchParams.has('tour')||!!url.hash,desk=explicit?readDesk(url):this.running?'observe':this.desk;this.show(desk,false,false);}
   else{this.updateRunBanner();document.dispatchEvent(new Event('demo-watch-layout'));}
   this.flightSpotlight();
  };
  document.addEventListener('site-page-change',sitePageChanged);document.addEventListener('site-page-ready',sitePageChanged);
  const resize=new ResizeObserver(()=>this.fit());resize.observe(document.querySelector('.site-header')!);resize.observe(byId('discovery-register'));
  resize.observe(document.querySelector('.authorization-actions')!);
  addEventListener('resize',()=>{if(!this.manualView&&this.committed){this.watch.value=initialWatchView(matchMedia('(max-width: 700px), (max-height: 500px)').matches,this.live().hovering);this.layout();}else this.fit();});
  visualViewport?.addEventListener('resize',()=>this.fit());
  const hash=location.hash;if(hash.startsWith('#precedent'))this.select('evidence-view').value='precedent';if(hash.startsWith('#personnel'))this.select('evidence-view').value='personnel';if(hash.startsWith('#premises'))this.select('experiment-view').value='premises';
  for(const id of ['stamp-heists','paper-flights','chair-races','office-cat'])this.input('authorize-'+id).checked=this.input(id).checked;
  this.restoreDraft();this.draftSummary();this.sections('experiment');this.sections('evidence');
  this.show(readDesk(new URL(location.href)),false,false);
 }
 get observing(){return onDemoPage()&&this.desk==='observe';}
 private seenIncident='';
 private flightSpotlight(){
  const flight=officeFlight.snapshot||officeHeist.snapshot||officeRace.snapshot,kind=officeFlight.snapshot?'flight':officeHeist.snapshot?'heist':'race';
  if(flight){
   const identity=kind+':'+flight.id;if(this.seenIncident===identity)return;this.seenIncident=identity;
   if(this.flightView||!this.committed||!onDemoPage()||document.hidden||this.desk!=='observe'||document.querySelector('dialog[open]:not(#office-fullscreen)'))return;
   this.flightView={id:flight.id,kind,desk:this.desk,watch:this.watch.value,manual:this.manualView,settings:!byId('watch-settings').hidden,x:scrollX,y:scrollY,focus:document.activeElement,positions:['output','chronicle-scroll','companion-scroll','watch-prose'].map(id=>{const node=byId(id);return {node,top:node.scrollTop,left:node.scrollLeft};})};
   document.body.dataset.flightSpotlight=String(kind==='flight');document.body.dataset.incidentSpotlight=kind;clearTimeout(this.arrivalTimer);byId('flight-arrival-notice').hidden=true;
   this.watch.disabled=true;this.settings(false);officeFullscreen().inspection(false);
   const facilities=officeFullscreen().mode==='facilities';
   if(!facilities){this.watch.value='office';if(!officeFullscreen().mode)this.show('observe',false,false);else this.layout();}
   if(!officeFullscreen().mode)byId(facilities?'office-stage':'supervision-stage').scrollIntoView({block:'nearest',behavior:'instant'});
   const panel=byId((facilities?'office-':'supervision-')+kind);panel.tabIndex=-1;panel.focus({preventScroll:true});
   return;
  }
  const saved=this.flightView;if(!saved)return;this.flightView=undefined;
  delete document.body.dataset.flightSpotlight;delete document.body.dataset.incidentSpotlight;this.watch.disabled=false;this.watch.value=saved.watch;this.manualView=saved.manual;
  if(onDemoPage()&&this.desk===saved.desk&&!document.querySelector('dialog[open]:not(#office-fullscreen)')){
   if(!officeFullscreen().mode)this.show(saved.desk,false,false);else this.layout();
   this.settings(saved.settings);
   for(const position of saved.positions){position.node.scrollTop=position.top;position.node.scrollLeft=position.left;}
   if(!document.querySelector('dialog[open]:not(#office-fullscreen)')&&saved.focus instanceof HTMLElement&&saved.focus.getClientRects().length)saved.focus.focus({preventScroll:true});
   if(!officeFullscreen().mode)window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});
   const result=saved.kind==='flight'?officeFlight.records.find(r=>r.id===saved.id):undefined;
   if(result&&['landed','redirected','expedited'].includes(result.resolution)){
    const notice=byId('flight-arrival-notice');notice.textContent=result.plan.actors[0].emoji+' Flight '+result.plan.ordinal+' arrived. '+result.finding;notice.hidden=false;
    this.arrivalTimer=setTimeout(()=>{notice.hidden=true;},4500);
   }
   const heat=saved.kind==='race'?officeRace.records.find(r=>r.id===saved.id):undefined;
   if(heat){const notice=byId('flight-arrival-notice');notice.textContent=heat.finding+(heat.points===undefined?'':' '+BigInt(heat.points).toLocaleString()+' points earned.');notice.hidden=false;this.arrivalTimer=setTimeout(()=>{notice.hidden=true;},6500);}
  }
 }
 runActivity(active:boolean,paused=false,mode='mandate',interruption=''){
  const changed=this.running!==active,ending=this.running&&!active;this.running=active;this.held=paused;this.activity=mode;this.interruption=interruption;
  const settings=byId('watch-settings'),transport=byId('watch-settings-toggle');
  const focused=ending&&(settings.contains(document.activeElement)||transport===document.activeElement||byId('resume-current')===document.activeElement);
  byId('resume-current').hidden=!active;transport.hidden=!active;
  for(const id of ['pause-reading','stop-reading','supervision-pause','supervision-next'])byId(id).hidden=!active;
  if(!active)this.settings(false);if(changed)document.dispatchEvent(new Event('demo-run-state'));
  if(focused){const target=byId('desk-'+this.desk).querySelector<HTMLElement>('h1')||byId('run-status');target.tabIndex=-1;target.focus({preventScroll:true});}
  const warning=byId('mandate-collision-warning');
  if(warning.hidden!==!active){warning.hidden=!active;byId('run-button').setAttribute('aria-describedby',active?'mandate-collision-copy':'authorization-summary');}
  this.updateRunBanner();
 }
 beginDisclosure(){this.latestValue=undefined;this.updateRunBanner();}
 private updateRunBanner(){
  const banner=byId<HTMLButtonElement>('active-run-banner'),visible=this.running&&!this.observing,focused=banner.contains(document.activeElement);
  const state=this.held?'Executive hold remains in force':this.interruption|| (this.activity==='replay'?'Retained proceedings under review':'Authorized production continues');
  const value=this.latestValue?this.latestValue.text+' · certified ordinal '+this.latestValue.ordinal:'Awaiting the first certified value';
  for(const [id,text]of [['active-run-state',state],['active-run-value',value]])if(byId(id).textContent!==text)byId(id).textContent=text;
  byId('active-run-value').title=value;banner.dataset.latestOrdinal=this.latestValue?.ordinal||'';banner.hidden=!visible;
  const announcement=visible?state+'. Use the running mandate bar to return to Observe.':'';
  if(announcement!==this.bannerAnnouncement){this.bannerAnnouncement=announcement;byId('active-run-announcement').textContent=announcement;}
  if(!visible&&focused){const target=!onDemoPage()?byId('main'):byId<HTMLDialogElement>('office-fullscreen').open?byId('office-fullscreen-exit'):byId('desk-'+this.desk).querySelector<HTMLElement>('h1');target?.focus({preventScroll:true});}
 }
 private input(id:string){return byId<HTMLInputElement>(id);}
 private select(id:string){return byId<HTMLSelectElement>(id);}
 private policy(prefix=''):PresentationPolicy{return {cadence:this.select(prefix+'display-speed').value,companions:this.input(prefix+'emoji-companions').checked,authority:this.select(prefix+'companion-strategy').value,roll:this.input(prefix+'require-companion-roll-call').checked,hovering:this.input(prefix+'executive-hovering').checked,heists:this.input(prefix+'stamp-heists').checked,flights:this.input(prefix+'paper-flights').checked,races:this.input(prefix+'chair-races').checked,cat:this.input(prefix+'office-cat').checked,pointsAnimations:this.input(prefix+'points-animations').checked};}
 live(){return this.policy();}
 presentRun(mandate:string,policy:PresentationPolicy){
  this.activeMandate=mandate;this.committed=true;this.applying=true;document.body.dataset.runMode=policy.hovering?'3d':'text';document.dispatchEvent(new Event('demo-run-mode'));
  this.select('display-speed').value=policy.cadence;this.select('companion-strategy').value=policy.authority;
  for(const [id,value]of [['emoji-companions',policy.companions],['require-companion-roll-call',policy.roll],['executive-hovering',policy.hovering],['stamp-heists',policy.heists],['paper-flights',policy.flights],['chair-races',policy.races??true],['office-cat',policy.cat??true]] as const){const input=this.input(id);if(input.checked!==value){input.checked=value;input.dispatchEvent(new Event('change'));}}
  this.applying=false;byId('observed-mandate').textContent='Mandate '+(mandate.length>28?mandate.slice(0,12)+'…':mandate)+(policy.hovering?'':' · Text-only · unscored');byId('observe-empty').hidden=true;this.stage.hidden=false;byId('resume-current').hidden=!this.running;this.layout();
 }
 private copyLiveToDraft(){for(const id of this.policyIds){const source=byId<HTMLInputElement|HTMLSelectElement>(id),draft=byId<HTMLInputElement|HTMLSelectElement>('authorize-'+id);if(source instanceof HTMLInputElement)(draft as HTMLInputElement).checked=source.checked;else draft.value=source.value;}this.draftSummary();}
 commitDraft(mandate:string){
  const policy=this.policy('authorize-');this.applying=true;document.body.dataset.runMode=policy.hovering?'3d':'text';document.dispatchEvent(new Event('demo-run-mode'));
  const hover=this.input('executive-hovering');
  this.select('display-speed').value=policy.cadence;this.select('display-speed').dispatchEvent(new Event('change'));
  for(const [id,value]of [['emoji-companions',policy.companions],['require-companion-roll-call',policy.roll],['stamp-heists',policy.heists],['paper-flights',policy.flights],['chair-races',policy.races??true],['office-cat',policy.cat??true],['points-animations',policy.pointsAnimations??true]] as const){const input=this.input(id);if(input.checked!==value){input.checked=value;input.dispatchEvent(new Event('change'));}}
  const authority=this.select('companion-strategy');if(authority.value!==policy.authority){authority.value=policy.authority;authority.dispatchEvent(new Event('change'));}
  if(hover.checked!==policy.hovering){hover.checked=policy.hovering;hover.dispatchEvent(new Event('change'));}this.applying=false;
  this.activeMandate=mandate;this.recent.clear();this.committed=true;this.manualView=false;
  byId('watch-latest').textContent='';
  this.beginDisclosure();
  this.watch.value=initialWatchView(matchMedia('(max-width: 700px), (max-height: 500px)').matches,policy.hovering);
  byId('observed-mandate').textContent=mandate.length>28?mandate.slice(0,12)+'… · '+mandate.length+'-digit mandate':'Mandate '+mandate;
  byId('observe-empty').hidden=true;this.stage.hidden=false;byId('resume-current').hidden=false;
  this.clearCompanions();this.saveDraft();this.navigate('observe');this.layout();
 }
 navigate(desk:DemoDesk){this.show(desk,true);}
 private retainDesk(desk:DemoDesk){
  if(!onDemoPage())return;
  // Legacy fragments also arrive within an already mounted document. Keep the
  // selected desk when a native skip link replaces that fragment with #main.
  const entry=new URL(location.href);
  if(desk!=='authorize'&&entry.searchParams.get('desk')!==desk){entry.searchParams.set('desk',desk);history.replaceState(history.state,'',entry);}
  // Bind native fragment links to the actual history URL, including its desk,
  // so cached navigation cannot resolve them against an earlier document URL.
  entry.hash='main';for(const link of this.mainLinks)link.href=entry.href;
 }
 private show(desk:DemoDesk,push:boolean,focus=true){
  if(!onDemoPage())return;
  if(officeFullscreen().mode)officeFullscreen().close(false);
  const before=this.desk;
  if(before!==desk)this.scroll.set(before,scrollY);
  if(before==='observe'&&desk!=='observe')this.placeChronicle(false);
  this.desk=desk;document.body.dataset.desk=desk;this.companyMenu(false);byId('company-menu').hidden=desk!=='observe';this.settings(false);
  for(const key of desks)byId('desk-'+key).hidden=key!==desk;
  this.updateRunBanner();
  const url=deskURL(new URL(location.href),desk);
  if(push&&readDesk(new URL(location.href))!==desk)history.pushState({...history.state},'',url);
  this.retainDesk(desk);
  document.querySelectorAll<HTMLAnchorElement>('[data-desk-link]').forEach(link=>{const key=link.dataset.deskLink as DemoDesk;link.href=deskURL(new URL(location.href),key).href;if(key===desk)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  this.layout();
  if(focus){
   const heading=byId('desk-'+desk).querySelector<HTMLElement>('h1')!;heading.focus({preventScroll:true});
   const collision=desk==='authorize'&&!byId('mandate-collision-warning').hidden;
   const warningTop=collision&&matchMedia('(max-width:700px), (max-height:600px)').matches?Math.max(0,(heading.closest('.desk-heading')||heading).getBoundingClientRect().top+scrollY-byId('active-run-banner').getBoundingClientRect().height-12):0;
   window.scrollTo({top:collision?warningTop:desk==='observe'?0:this.scroll.get(desk)||0,behavior:'instant'});
  }
  document.dispatchEvent(new CustomEvent('demo-desk-change',{detail:{desk}}));
  requestAnimationFrame(()=>this.fit());
 }
 evidence(record:string){this.select('evidence-view').value=record;this.sections('evidence');this.navigate('evidence');}
 private sections(kind:'experiment'|'evidence'){
  const value=this.select(kind+'-view').value,attribute=kind==='experiment'?'experiment':'record';
  document.querySelectorAll<HTMLElement>('[data-'+attribute+']').forEach(section=>section.hidden=section.dataset[attribute]!==value);
  if(kind==='evidence'&&this.desk==='evidence')this.placeChronicle(false);
 }
 private settings(open:boolean){open&&=this.running;byId('watch-settings').hidden=!open;byId('watch-settings-toggle').setAttribute('aria-expanded',String(open));}
 private placeChronicle(watch:boolean){
  this.run.placeChronicle(byId(officeFullscreen().mode==='observe'?'office-fullscreen-log-slot':watch?'watch-chronicle-slot':'evidence-chronicle-slot'));
 }
 private layout(){
  const policy=this.live(),view=watchView(this.flightView?'office':this.watch.value,policy.hovering,policy.companions&&policy.roll);
  this.watch.value=view;this.stage.dataset.watchView=view;this.stage.dataset.companions=String(policy.companions);this.stage.dataset.office=String(policy.hovering);
  const officeOption=this.watch.querySelector<HTMLOptionElement>('[value="office"]')!,companionOption=this.watch.querySelector<HTMLOptionElement>('[value="companions"]')!;
  officeOption.disabled=!policy.hovering;officeOption.textContent=policy.hovering?'Office':'Office — enable Executive Hovering';
  companionOption.disabled=!policy.companions||!policy.roll;companionOption.textContent=!policy.companions?'Companions — commission appointments':!policy.roll?'Companions — enable Roll Call':'Companions';
  this.placeChronicle(this.observing&&view==='commentary');this.fit();
  document.dispatchEvent(new Event('demo-watch-layout'));
 }
 private companyMenu(open:boolean){document.body.dataset.companyMenu=open?'open':'closed';byId('company-menu').setAttribute('aria-expanded',String(open));}
 private fit(){
  if(!onDemoPage())return;
  document.body.dataset.expandedText=String(parseFloat(getComputedStyle(document.documentElement).fontSize)>20);
  const style=document.documentElement.style;
  style.setProperty('--authorization-height',Math.ceil(document.querySelector('.authorization-actions')!.getBoundingClientRect().height)+'px');
  // The footer changes density with the desk. Reserve its new height before paint.
  const bottom=Math.ceil(byId('discovery-register').getBoundingClientRect().height);
  style.setProperty('--discovery-height',bottom+'px');
  if(!this.observing)return;
  const top=Math.max(0,byId('desk-observe').getBoundingClientRect().top+scrollY),viewport=visualViewport?.height||innerHeight;
  byId('desk-observe').style.setProperty('--observe-height',Math.max(120,viewport-top-bottom-8)+'px');
 }
 disclosed(folio:Folio|undefined){
  if(!folio)return;this.latestValue={ordinal:folio.ordinal,text:folio.text};this.updateRunBanner();const host=byId('watch-prose'),text=folio.narrative?.slice(0,2)||folio.events.slice(0,2).map(event=>event.office+': '+event.finding);
  byId('watch-latest').textContent=' · '+folio.ordinal+': '+folio.text;
  // Preserve a reader's selected commentary; the complete chronicle has its own follow contract.
  if(host.contains(document.activeElement)||host.scrollTop>8)return;
  const title=document.createElement('strong');title.textContent='Ordinal '+folio.ordinal+' · '+folio.text;
  host.replaceChildren(title,...text.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
 }
 clearCompanions(){this.recent.clear();}
 remember(discovery:Discovery){
  if(discovery.mandate===this.activeMandate)this.recent.remember(discovery);
 }
 private draftSummary(){const p=this.policy('authorize-');byId('authorization-summary').textContent=(this.input('limit').value||'Unspecified')+' numbers · '+(p.companions?'companions commissioned':'no companion appointments')+' · '+(p.hovering?'executive supervision authorized':'ordinary disclosure');this.select('authorize-display-speed').disabled=false;byId('authorize-pace-help').textContent=p.hovering?'Full Board Ratification doubles each deliberation. Interdepartmental Sign-Off preserves established ceremony; Emergency Delegated Authority halves it. Executive Fiat uses the fastest pace the office can present smoothly.':'Choose the ceremonial reading pace. Executive Fiat introduces no delay.';}
 private saveDraft(){try{sessionStorage.setItem('slopbuzz:authorization-draft:v3',JSON.stringify(this.policy('authorize-')));}catch{/* A configuration remains usable without storage. */}}
 private restoreDraft(){
  try{
   const current=sessionStorage.getItem('slopbuzz:authorization-draft:v3')||sessionStorage.getItem('slopbuzz:authorization-draft:v2');
   const p=JSON.parse(current||sessionStorage.getItem('slopbuzz:authorization-draft:v1')||'null') as PresentationPolicy|null;if(!p)return;
   for(const [id,value]of [['emoji-companions',p.companions],['require-companion-roll-call',p.roll],['executive-hovering',current?p.hovering:true],['stamp-heists',p.heists],['paper-flights',p.flights],['chair-races',p.races??true],['office-cat',p.cat??true],['points-animations',p.pointsAnimations??true]] as const)if(typeof value==='boolean')this.input('authorize-'+id).checked=value;
   if(['1800','800','225','0'].includes(p.cadence))this.select('authorize-display-speed').value=p.cadence;
   if(!this.preferredAuthority&&typeof p.authority==='string')this.preferredAuthority=p.authority;
  }catch{/* Invalid preferences are discarded, never executed. */}
 }
}
