import {tractionMask} from './office-traction-mask.ts';
import {TractionCoordinator} from './office-traction-model.ts';
import {LiveDiscoveryLedger} from './live-office-discoveries.ts';
import {readDesign} from './office-design-model.ts';
import type {RuntimeClient} from './contracts.ts';
import {readProclamation,type ExecutionPacket,type Folio} from './execution-packet.ts';
import {EnterpriseScoringService} from './scoring-service.ts';
import {scoringEvidence} from './scoring-evidence.ts';
import {OfficeScoringCore} from './scoring-office-core.ts';
import {OfficeIncidentCoordinator} from './office-incident-model.ts';
import {HeistCoordinator,heistEligible,planHeist} from './office-heist-model.ts';
import {FlightCoordinator,flightEligible,planFlight} from './office-flight-model.ts';
import {RaceCoordinator,planRace,racePolicy,raceInterval,type RaceActor} from './office-race-model.ts';
import {RelocationCoordinator} from './office-relocation-model.ts';
import {foundingEstate,layoutToken,type EstateLayout} from './office-layout.ts';
import {observationEnvelope,planOfficeSteps,planFolio,cueAt,stepDuration,type OfficeCue,type ObservedOfficeStep} from './office-supervision-model.ts';
import {officeCadenceRate} from './office-cadence.ts';
import {LiveCompanionEvidence} from './live-office-evidence.ts';
import type {Discovery} from './discovery-model.ts';
import type {OfficeDesign} from './office-design-model.ts';
import type {LiveOfficeCommand,LiveOfficeEvent,LiveOfficePolicy,LiveOfficeSnapshot} from './live-office-protocol.ts';
import type {PointsEvent} from './scoring-feedback.ts';
import type {Usage} from './telemetry.ts';
import {CustodialCoordinator} from './office-custodial-model.ts';
import {PuttingCoordinator,golfMotions} from './office-putting-model.ts';
import {incidentGroundActors} from './office-actor-paths.ts';
import {bindCustodialRewards,earnedCustodialUnlock} from './office-custodial-rewards.ts';

import {FelineCoordinator} from './office-feline-model.ts';
import {TabletMessTravel} from './office-feline-floor.ts';
import {OfficeShotDirector} from './office-direction.ts';

export interface LiveRuntime extends RuntimeClient {proclamation(path:string):Promise<Response>}
export const defaultLivePolicy:LiveOfficePolicy={cadence:'800',companions:true,authority:'factor-resonance-v1',roll:false,hovering:true,heists:true,flights:true,races:true,cat:true,runtime:'browser',engine:'auto'};
/** Recover presentation preferences only; saved policy never restarts execution. */
export function readLivePolicy(value:unknown):LiveOfficePolicy{
 const policy={...defaultLivePolicy};if(!value||typeof value!=='object')return policy;const saved=value as Record<string,unknown>;
 for(const key of ['companions','roll','hovering','heists','flights','races','cat','pointsAnimations'] as const)if(typeof saved[key]==='boolean')policy[key]=saved[key];
 if(typeof saved.cadence==='string'&&['1800','800','225','0'].includes(saved.cadence))policy.cadence=saved.cadence;
 if(typeof saved.authority==='string'&&/^[a-z][a-z0-9-]{0,99}$/.test(saved.authority))policy.authority=saved.authority;
 if(saved.runtime==='browser'||saved.runtime==='server')policy.runtime=saved.runtime;
 if(saved.engine==='auto'||saved.engine==='js')policy.engine=saved.engine;
 return policy;
}
/** Logical time and business ownership have no dependency on DOM, focus or rendering. */
export class LiveOfficeEngine {
 readonly incidents=new OfficeIncidentCoordinator();
 readonly heist=new HeistCoordinator(this.incidents);
 readonly flight=new FlightCoordinator(this.incidents);
 readonly race=new RaceCoordinator(this.incidents);
 readonly estate:RelocationCoordinator;
 readonly traction:TractionCoordinator;private tractionPublishedAt=0;
 readonly custodial:CustodialCoordinator;
 readonly putting:PuttingCoordinator;
 readonly feline:FelineCoordinator;private director=new OfficeShotDirector();
 private simulationRemainder=0;private fired?:{acknowledged:boolean};
 private evidence:LiveCompanionEvidence;
 private sequence=0;private generation=0;private status:LiveOfficeSnapshot['status']='idle';private paused=false;private stepCredit=false;
 private policy={...defaultLivePolicy};private mandate='15';private cue?:OfficeCue;private previous?:ObservedOfficeStep;private stepIndex=0;private stepCount=0;private observed=0;private error?:string;private design?:OfficeDesign;
 private packet?:ExecutionPacket;private headers:Record<string,string>={};private folios:Folio[]=[];private finds:Discovery[]=[];private points:PointsEvent[]=[];
 private recent:Discovery[]=[];private appointments=0n;private nextRace=BigInt(racePolicy.firstAppointments);private raceSequence=0n;private pendingRace?:readonly RaceActor[];
 private waiters=new Set<()=>void>();private now=0;private lastNow?:number;private advanceMs=0;
 private commands=new Map<string,string>();private listeners=new Set<(event:LiveOfficeEvent)=>void>();
 private runId?:string;private through='0';
 readonly session:string;private readonly runtime:LiveRuntime;readonly scoring:EnterpriseScoringService;readonly discoveries:LiveDiscoveryLedger;
 constructor(session:string,runtime:LiveRuntime,scoring:EnterpriseScoringService,layout:EstateLayout=foundingEstate,discoveries=new LiveDiscoveryLedger(),design?:OfficeDesign,policy?:unknown,custodialSaved?:unknown,puttingSaved?:unknown,savedRun?:unknown,felineSaved?:unknown,felineMesses?:unknown,tractionSaved?:unknown,wallClock:()=>number=Date.now){
  this.discoveries=discoveries;this.session=session;this.runtime=runtime;this.scoring=scoring;
  const initial=scoring.snapshot();this.runId=initial.current?.id;this.through=initial.current?.verification.through||'0';this.mandate=initial.current?.verification.mandate||'15';this.design=design;
  this.policy=readLivePolicy(policy);
  if(initial.current){const status=initial.current.status;if(status==='failed')this.fired={acknowledged:false};this.status=status==='active'?'interrupted':status==='replaced'?'stopped':status;if(this.status==='interrupted')this.error='The browser ended the live session. Saved evidence is retained; no numerical operation was resubmitted.';}
  // Numerical execution has its own checkpoint, including silent, unscored runs.
  const saved=savedRun as LiveOfficeSnapshot|undefined;
  if(saved&&typeof saved.run==='string'&&saved.run.length<=100&&typeof saved.mandate==='string'&&typeof saved.through==='string'&&/^(0|[1-9][0-9]*)$/.test(saved.mandate)&&/^(0|[1-9][0-9]*)$/.test(saved.through)&&saved.mandate.length<=10000&&saved.through.length<=10000&&BigInt(saved.through)<=BigInt(saved.mandate)){
   this.runId=saved.run;this.mandate=saved.mandate;this.through=saved.through;this.policy=readLivePolicy(saved.policy);
   if(saved.status==='failed'){this.fired={acknowledged:saved.fired?.acknowledged===true};if(saved.cue?.fired)this.cue=structuredClone(saved.cue);}
   this.status=['completed','stopped','interrupted','failed'].includes(saved.status)?saved.status:'interrupted';
   if(this.status==='interrupted')this.error='The browser ended the live session. Saved progress is retained; no numerical operation was resubmitted.';
  }
  this.estate=new RelocationCoordinator(layout);this.evidence=new LiveCompanionEvidence(runtime);
  this.custodial=new CustodialCoordinator(custodialSaved,earnedCustodialUnlock(initial),layout,(rule,drive,receipt,run)=>scoring.custodialAward(rule,drive,receipt,run),(...args)=>scoring.custodialCapture(...args));
  this.putting=new PuttingCoordinator(puttingSaved,layout,design);
  this.feline=new FelineCoordinator(felineSaved,felineMesses,layout,design,(...args)=>scoring.felineAward(...args));
  this.traction=new TractionCoordinator(tractionSaved,layout,design,wallClock,id=>scoring.tractionTrophy(id));
  this.custodial.bindTraction(this.traction);this.putting.bindTraction(this.traction);this.feline.bindTraction(this.traction);this.feline.bindCustodial(this.custodial);this.heist.bindTraction(this.traction,()=>this.estate.current);
  this.traction.bindMask(tractionMask(()=>this.estate.current,()=>this.design,p=>!!this.feline.floor.query(p).length));
  if((felineSaved as {version?:number}|undefined)?.version===1)this.policy.cat=this.feline.snapshot.enabled;
  else if(this.policy.cat===false)this.feline.configure(false,this.custodial);
  this.putting.bindScoring({catHole:(id,run)=>scoring.felineAward('caddie',id,run),runId:()=>this.policy.hovering?scoring.runId:undefined,award:(...args)=>scoring.golfHole(...args)});
  const loss=this.putting.snapshot.round?.loss;if(loss)scoring.equipmentLoss(loss.id,loss.fine);
  bindCustodialRewards(this.custodial,this.heist,this.flight);
  this.estate.subscribe(event=>{if(event.kind==='committed')this.race.relocated();});
  new OfficeScoringCore(scoring,this.flight,this.heist,this.race,this.estate);
  const publishScore=()=>{const points=this.points;this.points=[];const state=scoring.snapshot();this.emit({kind:'score',state,points,pending:String(scoring.pendingPoints)});};
  scoring.subscribePoints(event=>{this.points.push(event);if(event.kind==='pending')queueMicrotask(()=>{if(this.points.length)publishScore();});});
  scoring.subscribe(publishScore);
 }
 subscribe(listener:(event:LiveOfficeEvent)=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 releaseView(view:string){this.custodial.presence(view,false);this.putting.away(view);this.publish();}
 private emit(event:LiveOfficeEvent){for(const listener of this.listeners)listener(event);}
 private usage(detail:Usage){try{this.emit({kind:'usage',detail});}catch{/* Usage delivery cannot interrupt numerical work. */}}
 snapshot():LiveOfficeSnapshot{return {fired:this.fired,tractionEvents:this.traction.cues,protocol:1,session:this.session,sequence:this.sequence,run:this.runId,mandate:this.mandate,through:this.through,status:this.status,paused:this.paused,policy:this.policy,cue:this.cue,stepIndex:this.stepIndex,stepCount:this.stepCount,observed:this.observed,error:this.error,heist:this.heist.snapshot,flight:this.flight.snapshot,race:this.race.snapshot,custodial:this.custodial.snapshot,putting:this.putting.snapshot,feline:this.feline.snapshot,heistRecords:this.heist.records,flightRecords:this.flight.records,raceRecords:this.race.records,layout:this.estate.current,relocation:this.estate.relocation,design:this.design};}
 joined():Extract<LiveOfficeEvent,{kind:'joined'}>{return {kind:'joined',traction:this.traction.saved(),messes:this.feline.floor.all(),snapshot:this.snapshot(),score:this.scoring.snapshot(),pending:String(this.scoring.pendingPoints),discoveries:this.discoveries.snapshot(),folios:this.folios,finds:this.finds,packet:this.packet,headers:this.headers};}
 private publish(){if(this.now-this.tractionPublishedAt>=250){this.tractionPublishedAt=this.now;const delta=this.traction.drain();if(delta.set.length||delta.removed.length)this.emit({kind:'traction',delta});}const delta=this.feline.floor.drain();if(delta.added.length||delta.removed.length)this.emit({kind:'feline-messes',delta});this.sequence++;this.emit({kind:'snapshot',snapshot:this.snapshot()});}
 /** A late callback reconciles the same active incident once, without synthesizing old scenes. */
 tick(now:number){
  this.advanceMs=this.lastNow===undefined?0:Math.max(0,now-this.lastNow);this.lastNow=now;this.now=now;
  this.traction.expire();const tractionWasActive=this.traction.active;
  const allow=!this.paused;
  const custodialWasActive=this.custodial.active;
  const puttingWasActive=this.putting.active;const catWasActive=this.feline.active;
  const catActive=this.policy.hovering&&['running','requesting'].includes(this.status)||!!this.custodial.snapshot.drive||this.putting.active;
  this.simulationRemainder+=Math.min(this.advanceMs,65000);
  const slices=Math.floor(this.simulationRemainder/25);this.simulationRemainder-=slices*25;
  // Physical contacts use one shared clock, including when all renderers are hidden.
  for(let i=0;i<Math.max(1,slices);i++){
   const at=slices?now-this.simulationRemainder-(slices-1-i)*25:now-this.simulationRemainder;
   const before=incidentGroundActors(this.estate.current,this.heist.snapshot,this.race.snapshot),robot=this.custodial.snapshot,oldLayout=layoutToken(this.estate.current),moving=this.estate.moving;
   this.estate.advance(at,allow);
   this.traction.environment(this.estate.current,this.design);
   this.custodial.environment(this.estate.current,this.design,this.estate.moving);this.custodial.advance(at,allow&&!this.incidents.designEditing,this.estate.moving);
   this.heist.advance(at,allow&&!this.estate.moving);this.flight.advance(at,allow&&!this.estate.moving);this.race.advance(at,allow&&!this.estate.moving);
   this.putting.environment(this.estate.current,this.design);
   const sameFloor=oldLayout===layoutToken(this.estate.current)&&!moving&&!this.estate.moving;
   this.feline.environment(this.estate.current,this.design);
   const catMotions=this.feline.advance(slices?25:0,{active:catActive,allow:allow&&sameFloor&&!this.incidents.designEditing,unlocked:this.custodial.snapshot.unlocked,run:this.policy.hovering?this.scoring.runId:undefined,robot:this.custodial,putting:this.putting,actors:before,plane:!!this.flight.snapshot});
   this.traction.follow(this.custodial.snapshot,allow&&sameFloor&&!this.incidents.designEditing);
   this.putting.advance(slices?25:0,sameFloor?[...golfMotions(before,incidentGroundActors(this.estate.current,this.heist.snapshot,this.race.snapshot),robot,this.custodial.snapshot),...catMotions]:[],allow&&sameFloor&&!this.incidents.designEditing);
  }
  const loss=this.putting.snapshot.round?.loss;if(loss&&this.scoring.equipmentLoss(loss.id,loss.fine))this.putting.trophy();
  for(const resolve of this.waiters)resolve();this.waiters.clear();
  if(tractionWasActive||this.now-this.tractionPublishedAt>=1000||this.status==='running'||this.status==='requesting'||this.incidents.active||this.estate.moving||this.custodial.active||custodialWasActive||this.putting.active||puttingWasActive||catWasActive||this.feline.active)this.publish();
 }
 private wait(){return new Promise<void>(resolve=>this.waiters.add(resolve));}
 private current(generation:number){return generation===this.generation;}
 private async unheld(generation:number,manual=false){while(this.current(generation)&&(this.incidents.active||this.estate.moving||this.paused&&!this.stepCredit&&!manual))await this.wait();return this.current(generation);}
 command(command:LiveOfficeCommand,view='local'):boolean{
  if(command.session!==this.session)return this.reject(command,'This command belongs to another office session.');
  const prior=this.commands.get(command.id);if(prior!==undefined)return prior==='accepted';
  const run=this.runId;
  if(command.run!==run)return this.reject(command,'The run changed before this action arrived.');
  const action=command.action;
  if(this.status==='failed'&&action.kind!=='acknowledge-fired'&&action.kind!=='inspect'&&!(this.fired?.acknowledged&&action.kind==='start'))return this.reject(command,'You’ve been fired. This run is over.');
  this.commands.set(command.id,'accepted');while(this.commands.size>2048)this.commands.delete(this.commands.keys().next().value!);
  try{
   switch(action.kind){
    case 'acknowledge-fired':if(this.status!=='failed'||!this.fired)throw Error('No dismissal is awaiting acknowledgment.');this.fired.acknowledged=true;break;
    case 'feline-spray':if(this.paused||!this.feline.spray(action.round,view,this.putting,this.policy.hovering?this.scoring.runId:undefined))throw Error('No feline golf approach is available to dismiss.');break;
    case 'feline-target':if(this.custodial.snapshot.drive?.owner!==view)throw Error('Only the driver may choose the guide target.');this.feline.cycleTarget();break;
    case 'putting':if(action.action.method!=='away'&&(this.paused||this.incidents.designEditing||this.estate.moving||this.custodial.snapshot.drive))throw Error('Finish driving or editing, or resume the office before putting.');if(!this.putting.command(action.action,view))throw Error(this.putting.snapshot.notice||'That golf turn is no longer available.');break;
    case 'custodial-start':{const ball=this.putting.snapshot.round?.ball;if(ball&&['resting','rolling'].includes(ball.state))this.custodial.avoidFloorBall(ball);}if(this.paused||this.incidents.designEditing||this.estate.moving||!this.custodial.start(view,this.scoring.runId))throw Error('Roomba driving is not ready.');this.putting.away();this.scoring.startCustodial(this.custodial.snapshot.serial);break;
    case 'custodial-polish':if(this.paused||this.incidents.designEditing||this.estate.moving||!this.custodial.polish(view,action.drive,action.value))throw Error('This view does not own an active drive.');break;
    case 'custodial-input':if(!this.custodial.steer(view,action.drive,action.forward,action.turn,action.active))throw Error('This view does not own that drive.');break;
    case 'custodial-end':if(!this.custodial.end(view,action.drive))throw Error('This view does not own that drive.');break;
    case 'start':
     if(!/^(0|[1-9][0-9]*)$/.test(action.mandate)||action.mandate.length>10000)throw Error('A mandate must be a non-negative decimal integer.');
     this.estate.finish();if(!this.runId)this.estate.restore(action.layout);this.start(action.mandate,action.policy,readDesign(action.design));break;
    case 'pause':this.tick(this.now);this.paused=action.value;if(this.paused)this.custodial.hardStop();this.heist.advance(this.now,false);this.flight.advance(this.now,false);this.race.advance(this.now,false);this.estate.advance(this.now,false);break;
    case 'stop':this.stop('stopped');break;
    case 'reveal':throw Error('Reveal and waive-disclosure controls have been retired. Use the playback speed or Stop.');
    case 'step':if(this.paused&&!this.incidents.active&&!this.estate.moving)this.stepCredit=true;break;
    case 'policy':if(action.policy.hovering!==undefined&&action.policy.hovering!==this.policy.hovering)throw Error('Choose 3D or text-only on Authorize for the next run. This run’s mode is fixed.');this.policy={...this.policy,...action.policy};if(action.policy.cat!==undefined)this.feline.configure(action.policy.cat,this.custodial);if(!this.policy.flights)this.flight.finish('disabled');if(!this.policy.heists)this.heist.finish('disabled');if(!this.policy.races)this.race.finish('disabled');break;
    case 'heist-rehearsal':{
     if(!['running','requesting'].includes(this.status))throw Error('The run ended before the security rehearsal arrived.');
     if(this.incidents.active||this.estate.moving)throw Error('Finish the current incident or room move before rehearsing.');
     const actors=action.actors;
     if(!Array.isArray(actors)||actors.length!==3||new Set(actors.map(a=>a?.emoji)).size!==3||new Set(actors.map(a=>a?.id)).size!==3||actors.some(a=>!a||!['🐌','👻','🐙'].includes(a.emoji)||typeof a.id!=='string'||!a.id||a.id.length>100||typeof a.name!=='string'||!a.name||a.name.length>200))throw Error('The security rehearsal requires its three named stand-ins.');
     // The owner creates an explicitly unscored plan; a presenter cannot turn
     // rehearsal input into a scored encounter or change the current mandate.
     const plan=planHeist('111','33','security-rehearsal-v1',actors.map(({id,name,emoji})=>({id,name,emoji})),'rehearsal');
     if(!this.heist.start(plan))throw Error('The office cannot begin a security rehearsal while decorating.');
     this.putting.away(view);
     break;
    }
    case 'incident':{
     const model=this[action.model];if(model.snapshot?.id!==action.incident)throw Error('That incident has already ended.');
     const allowed={heist:['intercept','follow','recover','finish'],flight:['turn','destination','land','finish'],race:['support','chooseRoute','chooseHandoff','finish']};
     if(!allowed[action.model].includes(action.method)||this.estate.moving)throw Error('This incident action is unavailable.');
     this.putting.away(view);
     const method=(model as unknown as Record<string,(...args:unknown[])=>unknown>)[action.method],accepted=method.apply(model,action.args);
     // Land now is an explicit resolution even while the global clock is held.
     // Finish its receipt without advancing production or other incident time.
     if(action.model==='flight'&&action.method==='land'&&accepted&&this.paused)this.flight.finish('expedited');
     break;
    }
    case 'estate':this.estate[action.method]();break;
    case 'design':this.design=readDesign(action.design);this.incidents.designEditing=action.editing;if(action.editing)this.putting.away(view);this.putting.environment(this.estate.current,this.design);break;
    case 'inspect':if(this.policy.hovering)this.scoring.inspect(action.category,action.identity);break;
   }
   this.publish();return true;
  }catch(error){return this.reject(command,(error as Error).message);}
 }
 private reject(command:LiveOfficeCommand,reason:string){this.commands.set(command.id,reason);while(this.commands.size>2048)this.commands.delete(this.commands.keys().next().value!);this.emit({kind:'rejected',id:command.id,reason});return false;}
 private stop(status:'stopped'|'interrupted'|'replaced'){
  if(status!=='replaced')this.putting.suspend();
  ++this.generation;this.custodial.stop();this.incidents.finish('cancelled');this.estate.finish();this.scoring.finish(status);this.status=status==='replaced'?'stopped':status;this.paused=false;this.discoveries.finish(status==='replaced');this.emit({kind:'discoveries',state:this.discoveries.snapshot()});
  for(const resolve of this.waiters)resolve();this.waiters.clear();this.publish();
 }
 private fire(){
  if(this.status==='failed')return;
  ++this.generation;this.putting.suspend();this.custodial.stop();this.incidents.finish('cancelled');this.estate.finish();this.scoring.fire();this.status='failed';this.fired={acknowledged:false};if(this.cue)this.cue={...this.cue,fired:true,vomiting:false,vomitPhase:1};this.paused=false;this.discoveries.finish();this.emit({kind:'discoveries',state:this.discoveries.snapshot()});this.publish();
 }
 private start(mandate:string,policy:LiveOfficePolicy,design:OfficeDesign){
  this.stop('replaced');this.fired=undefined;const generation=++this.generation;this.mandate=mandate;this.policy={...policy};if(this.feline.snapshot.enabled!==(policy.cat!==false))this.feline.configure(policy.cat!==false,this.custodial);this.design=design;this.paused=false;this.stepCredit=false;this.cue=undefined;this.previous=undefined;this.error=undefined;this.packet=undefined;this.folios=[];this.finds=[];this.recent=[];this.observed=0;this.appointments=0n;this.nextRace=BigInt(racePolicy.firstAppointments);this.pendingRace=undefined;this.raceSequence=0n;
  this.incidents.begin(mandate);this.through='0';if(policy.hovering){this.scoring.begin(mandate,policy.authority,{runtime:policy.runtime,engine:policy.engine,companions:String(policy.companions),flights:String(policy.flights),heists:String(policy.heists),races:String(policy.races)});this.runId=this.scoring.runId;}else this.runId=crypto.randomUUID();this.discoveries.begin(this.runId!);this.status='requesting';this.publish();
  void this.produce(generation).catch(error=>{if(!this.current(generation))return;this.error=(error as Error).message;this.stop('interrupted');});
 }
 private async produce(generation:number){
  let start=1n;const limit=BigInt(this.mandate),stream=limit>1000n;
  do{
   if(!await this.unheld(generation))return;
   const count=stream?Number(limit-start+1n<100n?limit-start+1n:100n):Number(limit),began=performance.now();
   const runtime_mode=this.policy.runtime==='server'?'server':'browser';let answer:Response,packet:ExecutionPacket,lines:string[];
   try{
    answer=await this.runtime.proclamation(stream?`/fizzbuzz/window?start=${start}&count=${count}`:`/fizzbuzz?limit=${limit}`);
    packet=await readProclamation(answer);
    if(!answer.ok)throw Error(`Proclamation desk returned ${answer.status}. No second request was submitted.`);
    lines=packet.text?packet.text.trimEnd().split(/\r?\n/):[];if(lines.length!==count)throw Error('The response did not contain the authorized number of lines.');
   }catch(error){if(start===1n)this.usage({event:'slopbuzz_demo_run',outcome:'failure',runtime_mode,duration_ms:performance.now()-began});throw error;}
   if(start===1n)this.usage({event:'slopbuzz_demo_run',outcome:'success',runtime_mode,duration_ms:performance.now()-began,cache_outcome:stream?'BYPASS':packet.cache});
   if(!this.current(generation))return;
   if(!await this.unheld(generation))return;
   this.packet=packet;this.headers=Object.fromEntries(answer.headers);this.status='running';
   if(this.policy.hovering)this.scoring.receive(scoringEvidence(packet.work,String(start),lines.length,this.mandate));
   this.emit({kind:'packet',run:this.runId!,packet,headers:this.headers,latency:performance.now()-began});this.publish();
   const packetContext={start:String(start),count:lines.length},envelope=observationEnvelope(packet,packetContext.start,packetContext.count);
   if(!await this.play(planOfficeSteps(envelope.prefix,{id:`${this.runId}:${start}:prefix`,previous:this.previous}),generation))return;
   const fast=!this.policy.hovering&&Number(this.policy.cadence)===0;
   if(fast&&lines.length){
    const folios=lines.map((text,i):Folio=>({ordinal:String(start+BigInt(i)),text,events:envelope.groups.get(String(start+BigInt(i)))||[],cache:packet.cache,runtime:packet.runtime,recorded:packet.recorded,packet,packetContext}));
    const finds=await this.commitDisclosures(String(start),lines,generation);if(!finds)return;
    this.folios=[...this.folios,...folios].slice(-1000);this.finds=[...this.finds,...finds].slice(-100);this.discoveries.remember(finds);this.emit({kind:'discoveries',state:this.discoveries.snapshot()});this.emitFolios(folios,finds);this.publish();
   }
   for(let i=0;!fast&&i<lines.length;i++){
    if(!await this.unheld(generation))return;
    const ordinal=String(start+BigInt(i)),folio:Folio={ordinal,text:lines[i],events:envelope.groups.get(ordinal)||[],cache:packet.cache,runtime:packet.runtime,recorded:packet.recorded,packet,packetContext};
    let disclosed=false;const disclose=async(manual=false)=>{if(disclosed||!this.current(generation))return;disclosed=true;await this.discloseFolio(folio,generation,manual);};
    if(!await this.play(planFolio(folio,this.runId+':'+ordinal,this.previous),generation,disclose))return;
    await disclose();if(!this.current(generation))return;
    if(i+1<lines.length){if(!await this.unheld(generation))return;}else{while(this.current(generation)&&(this.incidents.active||this.estate.moving))await this.wait();if(!this.current(generation))return;}
    if(i+1<lines.length&&!this.policy.hovering&&Number(this.policy.cadence)>0){let elapsed=0;while(elapsed<Number(this.policy.cadence)){await this.wait();if(!this.current(generation))return;if(!this.paused)elapsed+=this.advanceMs;}}
   }
   if(!await this.play(planOfficeSteps(envelope.suffix,{id:`${this.runId}:${start}:suffix`,previous:this.previous}),generation))return;
   start+=BigInt(lines.length);if(fast&&stream&&start<=limit){await this.wait();if(!this.current(generation))return;}
  }while(stream&&start<=limit&&this.current(generation));
  while(this.current(generation)&&(this.incidents.active||this.estate.moving))await this.wait();if(!this.current(generation))return;
  this.status='completed';this.scoring.finish('completed');this.custodial.practice();this.discoveries.finish();this.emit({kind:'discoveries',state:this.discoveries.snapshot()});this.publish();
 }
 private emitFolios(folios:Folio[],finds:Discovery[]){
  // Regular viewers already received this packet. Catch-up archives retain the
  // shared packet references so a newly attached view can replay earlier windows.
  this.emit({kind:'disclosed',run:this.runId!,folios:folios.map(({packet,...folio})=>folio),finds});
 }
 private async commitDisclosures(start:string,lines:readonly string[],generation:number,manual=false):Promise<Discovery[]|undefined>{
  const authority=this.policy.companions?this.policy.authority:undefined;let finds:Discovery[]=[];
  let unavailable=false;
  if(authority)try{finds=await this.evidence.load(start,lines,this.mandate,authority);}catch{unavailable=true;}
  // Acquisition may finish after Pause, Stop or replacement. Recheck ownership
  // and disclosure permission before either accounting or visible output changes.
  if(!await this.unheld(generation,manual))return;
  if(this.paused&&!manual)this.stepCredit=false;
  if(this.policy.hovering)await this.scoring.disclose(start,lines,authority,async()=>{if(unavailable)throw Error('Companion evidence unavailable.');return finds;});
  if(this.current(generation))this.through=String(BigInt(start)+BigInt(lines.length)-1n);
  return this.current(generation)?finds:undefined;
 }
 private async discloseFolio(folio:Folio,generation:number,manual=false){
  const finds=await this.commitDisclosures(folio.ordinal,[folio.text],generation,manual);if(!finds)return;
  this.folios.push(folio);if(this.folios.length>1000)this.folios.shift();this.finds.push(...finds);this.finds=this.finds.slice(-100);
  this.discoveries.remember(finds);this.emit({kind:'discoveries',state:this.discoveries.snapshot()});
  this.emitFolios([folio],finds);
  for(const d of finds)this.appoint(d);this.raceBoundary(folio.ordinal);this.publish();
 }
 private async play(steps:ObservedOfficeStep[],generation:number,disclose?:(manual?:boolean)=>Promise<void>){
  if(!this.policy.hovering)return this.current(generation);
  this.stepCount=steps.length;
  for(const [index,step]of steps.entries()){
   if(!this.current(generation))return false;
   if(!await this.unheld(generation))return false;
   this.stepIndex=index;let elapsed=0,manual=false,blockedMs=0,vomited=false;let vomit:OfficeCue['vomit'];const travel=new TabletMessTravel(this.feline.floor,this.director.route(step,this.estate.current),step.arriveMs,stepDuration(step));this.cue=cueAt(step,0);this.publish();
   while(elapsed<stepDuration(step)){
    await this.wait();if(!this.current(generation))return false;
    if(this.incidents.active||this.estate.moving||this.paused&&!this.stepCredit)continue;
    const rate=officeCadenceRate(this.policy.cadence);
    manual||=this.stepCredit;
    // Fast mode remains legible, independent of the renderer's frame acknowledgements.
    travel.route(this.director.route(step,this.estate.current));elapsed=travel.advance(this.advanceMs,this.stepCredit?1e6:rate===Infinity?12:rate);
    if(travel.blocked){blockedMs+=this.advanceMs;if(!vomited){vomit=this.feline.tabletVomit(travel.position);vomited=true;}this.cue={...cueAt(step,elapsed),file:{...travel.position},blocked:true,vomit,vomiting:blockedMs<1800,vomitPhase:Math.min(1,blockedMs/1800)};if(blockedMs>=1800&&!this.custodial.snapshot.unlocked){this.fire();return false;}}
    else {blockedMs=0;vomited=false;vomit=undefined;this.cue={...cueAt(step,elapsed),file:{...travel.position}};}
   }
   this.stepCredit=false;this.cue=cueAt(step,stepDuration(step));this.previous=step;
   if(step.source==='recorded')this.scoring.observeWork(step.event,step.id);
   if(step.publication)await disclose?.(manual);if(!this.current(generation))return false;
   this.observed++;this.publish();
  }
  return this.current(generation);
 }
 private appoint(d:Discovery){
  this.recent.push(d);this.recent=this.recent.slice(-100);this.appointments++;
  if(!this.policy.hovering)return;
  const ordinal=d.assignment.ordinal,cast=[d,...this.recent.slice().reverse()].filter((p,i,all)=>p.strategy===d.strategy&&all.findIndex(a=>a.companion.id===p.companion.id)===i).slice(0,3).map(p=>p.companion);
  this.incidents.flightsAvailable=this.policy.flights;
  if(this.policy.heists&&heistEligible(ordinal)&&this.incidents.admits('heist',ordinal)&&this.heist.start(planHeist(this.mandate,ordinal,d.strategy,cast)))this.incidents.record('heist',ordinal);
  if(this.policy.flights&&flightEligible(ordinal)&&this.incidents.admits('flight',ordinal)&&this.flight.start(planFlight(this.mandate,ordinal,d.assignment.flavor,d.strategy,cast)))this.incidents.record('flight',ordinal);
  if(this.policy.races&&!this.pendingRace&&this.appointments>=this.nextRace&&cast.length>=2){this.pendingRace=cast;this.incidents.requestRace();}
 }
 private raceBoundary(ordinal:string){
  if(!this.pendingRace||!this.policy.races||!this.policy.hovering||!this.incidents.admits('race',ordinal))return;
  if(this.race.start(planRace(this.mandate,ordinal,this.pendingRace))){this.incidents.record('race',ordinal);this.pendingRace=undefined;this.nextRace=this.appointments+raceInterval(this.mandate,++this.raceSequence);}
 }
}
