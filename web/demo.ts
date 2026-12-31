import {FiredDesk} from './office-fired-view.ts';
import {CameraFollowDesk} from './office-camera-follow-view.ts';
import {installTractionSounds} from './sound-traction.ts';
import {installFelineSounds} from './sound-feline.ts';
import {installFelineSettings} from './office-feline-view.ts';
import {installPuttingSounds} from './sound-putting.ts';
import {initializePutting,officePutting} from './office-putting.ts';
import {PuttingDesk} from './office-putting-view.ts';
import {initializeCustodial,officeCustodial} from './office-custodial.ts';
import {CustodialDesk} from './office-custodial-view.ts';
import {initializeSound,demoSound,soundCue} from './sound';
import {installOfficeSounds} from './sound-office';
import {installCustodialSounds} from './sound-custodial.ts';
import {installControlSounds} from './sound-controls';
import {SoundRecognition} from './sound-recognition';
import {officeEstate} from './office-estate';
import {ChairRaceDesk,setRacePaused} from './office-race';
import {officeIncidents} from './office-incidents';
import {PaperAviationDesk,setFlightPaused} from './office-flight';
import {officeDesign} from './office-design';
import {attachLiveOffice,liveRunning} from './office-live-state';
import type {LiveOfficeSnapshot,LiveOfficeEvent} from './live-office-protocol';
import {scoringStorageKey,cabinetStorageKey} from './scoring-service';
import {productionSound} from './sound-office-model';
import {discoveryStore,provisionalDiscoveryPrefix} from './discovery-store';
import {presentLiveDiscoveries,type LiveDiscoveries} from './live-office-discoveries';
import {StampHeistDesk,setHeistPaused} from './office-heist';
import {OfficeTourDesk} from './office-tour';
import {officeFullscreen} from './office-fullscreen.ts';
import {OfficeSupervisionDesk} from './office-supervision';
import {ReorganizationPanel} from './office-reorganization';
import {prepareSharedEncounter} from './shared-encounter';
import {CompanionDesk} from './companions';
import {PortfolioDesk} from './portfolio';
import {highScoreDesk} from './high-scores';
import {OfficeScoringAdapter} from './scoring-office';
import {ScoreFeedbackView} from './score-feedback-view';
import {initializePointsPreference} from './points-preference';
import {scoringEvidence} from './scoring-evidence';
import {parseMandate,autocorrectMandate,addOrdinals,windowCount,chooseMagnitudeWarning,type MandateInteger} from './mandate-input';
import {trackUsage} from './telemetry';
import { request, config,proclamation,liveConnection,scope } from './runtime';
import {byId,setText} from './dom';
import {PersonnelProceedings,type PersonnelDossier} from './onboarding';
import {ExecutiveChronicle,readProclamation,type Folio,type ExecutionPacket} from './chronicle';
import {PrecedentView} from './precedent';
import {PremisesDesk} from './premises';
import {DemoWorkspace} from './demo-workspace';
import {PersonnelExperiment} from './personnel-experiment';
import {playbackIcon} from './playback-controls';
import {onDemoPage} from './site-navigation';
initializeSound();
let recognition:SoundRecognition|undefined;
const runForm = byId<HTMLFormElement>('run-form');
const limitInput = byId<HTMLInputElement>('limit');
const speedControl = byId<HTMLSelectElement>('display-speed');
const runButton = byId<HTMLButtonElement>('run-button');
let mandateSequence = 0;
const pauseButton = byId<HTMLButtonElement>('pause-reading');
const stopButton = byId<HTMLButtonElement>('stop-reading');
let streaming = false;
const followOutput = byId<HTMLInputElement>('follow-output');
let reading = false;
let productionActive=false;
let paused = false;
let wakeReading: (() => void) | undefined;
let activityMode:'mandate'|'replay'|'inspection'='mandate';
let manualStep=false;
let forecastSequence=0;
const chronicle=new ExecutiveChronicle();
const precedent=new PrecedentView();
new PrecedentView('experiment-');
new PremisesDesk();
let workspace:DemoWorkspace|undefined;
let heists:StampHeistDesk|undefined;
let aviation:PaperAviationDesk|undefined;
let races:ChairRaceDesk|undefined;
if(liveConnection)attachLiveOffice(liveConnection);
const office=new OfficeTourDesk();
const supervision=new OfficeSupervisionDesk({reading:()=>reading,paused:()=>paused,pause:setReadingPaused,wake:()=>{wakeReading?.();readingControls();},notice:text=>setText('run-status',text),worked:step=>{if(productionActive&&activityMode==='mandate')portfolio.observeWork(step.event,step.id);}});
officeEstate.subscribe(event=>{if(event.kind!=='progress'){wakeReading?.();}});
const reorganizationPanels=[new ReorganizationPanel(byId('supervision-reorganization')),new ReorganizationPanel(byId('office-reorganization'))];
const companions=new CompanionDesk({remember:discovery=>{if(productionActive&&supervision.enabled&&activityMode==='mandate')recognition?.remember(discovery);office.remember(discovery);supervision.remember(discovery);workspace?.remember(discovery);aviation?.remember(discovery);heists?.remember(discovery);},clearCompanions:()=>{office.clearCompanions();supervision.clearCompanions();workspace?.clearCompanions();heists?.clear();aviation?.clear();races?.clear();},authorityHeld:()=>officeIncidents.active||officeEstate.moving,subscribeAuthority:listener=>{officeIncidents.subscribe(listener);officeEstate.subscribe(event=>{if(event.kind!=='progress')listener();});}});
const portfolio=new PortfolioDesk(!liveConnection);
const firedDesk=new FiredDesk(invoker=>portfolio.showFinal(invoker));
document.addEventListener('tablet-fired',()=>{if(liveConnection||!productionActive)return;const run=portfolio.runId;portfolio.fire();++mandateSequence;reading=false;supervision.interrupt(true);finishProduction('failed');readingControls();if(run)firedDesk.failLocal(run);});
if(liveConnection){portfolio.presenter((category,identity)=>liveConnection!.command({kind:'inspect',category,identity}));if(liveConnection.joined)portfolio.present(liveConnection.joined.score);}
recognition=new SoundRecognition(portfolio);
if(liveConnection)highScoreDesk().publicationAuthority(()=>liveConnection!.publisher);
highScoreDesk().attach(portfolio);
if(!liveConnection)new OfficeScoringAdapter(portfolio);
initializeCustodial(portfolio);initializePutting(portfolio);
const scoreFeedback=new ScoreFeedbackView(portfolio);
const releasePointGains=portfolio.subscribePoints(event=>{recognition?.points(event);scoreFeedback.event(event);supervision.points(event);office.points(event);});
window.addEventListener('pagehide',event=>{if(!event.persisted){releasePointGains();scoreFeedback.dispose();}});
let pendingPortfolio:Promise<void>=Promise.resolve();
let currentLimit='15';
let receivedPacket:ExecutionPacket|undefined;
let lastPlayback:{kind:'mandate';folios:Folio[];limit:string;personnel?:PersonnelDossier;packet?:ExecutionPacket}|undefined;
let inspection:{folios:Folio[];index:number}|undefined;
const personnel=new PersonnelProceedings({rehearse:()=>{},replay:()=>void replayPersonnel(),step:stepPersonnel},'');
new PersonnelExperiment();
heists=new StampHeistDesk(()=>reading&&productionActive&&supervision.enabled,()=>{wakeReading?.();readingControls();});
aviation=new PaperAviationDesk(()=>reading&&productionActive&&supervision.enabled);
races=new ChairRaceDesk(()=>reading&&productionActive&&supervision.enabled);
workspace=new DemoWorkspace({placeChronicle:target=>chronicle.place(target)});
initializePointsPreference();
installFelineSettings();installFelineSounds();installOfficeSounds();installCustodialSounds();installPuttingSounds();installTractionSounds();installControlSounds();
officeIncidents.subscribe(()=>{wakeReading?.();readingControls();});
function discloseLines(start:string,lines:readonly string[]){
 if(lines.length===1&&!immediate())soundCue(lines[0]==='Fizz'?'output-fizz':lines[0]==='Buzz'?'output-buzz':lines[0]==='FizzBuzz'?'output-fizzbuzz':'output-number',portfolio.runId+':output:'+start,'output');
 const authority=companions.scoringAuthority(),mandate=currentLimit,owner=portfolio.runId;
 let finds:Awaited<ReturnType<typeof companions.scoringEvidence>>=[];
 pendingPortfolio=(supervision.enabled?portfolio.disclose(start,lines,authority,async()=>{finds=await companions.scoringEvidence(start,lines,mandate,authority!);return finds;}):Promise.resolve()).then(()=>{
  if(owner!==portfolio.runId||portfolio.partial)return;
  for(const d of finds)if(BigInt(d.assignment.ordinal)<=BigInt(portfolio.through))races?.remember(d);
 });
 companions.disclose(start,lines);const folios=chronicle.disclose(start,lines);office.disclose(currentLimit,folios);workspace?.disclosed(folios.at(-1));lastPlayback={kind:'mandate',folios:chronicle.records,limit:currentLimit,personnel:personnel.record,packet:receivedPacket};personnel.setPlaybackAvailable(true);
}
const immediate=()=>(!supervision.enabled&&Number(speedControl.value)===0);
async function observeLine(folio:Folio,sequence:number,publish:()=>void){
 let published=false;const release=()=>{if(published||sequence!==mandateSequence)return;published=true;publish();};
 while(supervision.enabled){const generation=supervision.generation;await supervision.observe(folio,()=>sequence===mandateSequence,release);if(sequence!==mandateSequence)return false;if(generation===supervision.generation||!supervision.enabled)break;}
 if(sequence!==mandateSequence)return false;
 while((officeEstate.moving||officeIncidents.active||paused&&!supervision.enabled)&&sequence===mandateSequence)await waitForPace();
 if(sequence!==mandateSequence)return false;release();await pendingPortfolio;
 if(sequence!==mandateSequence)return false;races?.boundary(folio.ordinal);
 while(officeIncidents.active&&sequence===mandateSequence)await waitForPace();
 return sequence===mandateSequence;
}
function readingControls() {
  demoSound().setPaused(reading&&paused);
  workspace?.runActivity(productionActive||reading,reading&&paused,activityMode,officeIncidents.kind==='race'?'Chair Grand Prix · proceedings held':officeIncidents.kind==='flight'?'Paperwork airborne · proceedings held':officeIncidents.active?'Approval stamp missing · proceedings held':'');
  for(const panel of reorganizationPanels)panel.setReading(reading);
  stopButton.setAttribute('aria-disabled', String(!reading));
  pauseButton.setAttribute('aria-disabled', String(!reading));
  playbackIcon(pauseButton,paused?'play':'pause',paused?'Resume run':'Pause run');
  pauseButton.setAttribute('aria-pressed',String(paused));
  supervision.syncControls();
}
function setReadingPaused(value:boolean){
  if(liveConnection&&liveRunning()){liveConnection.command({kind:'pause',value});return;}
  if (!reading) return;
  if(paused===value)return;
  paused = value;
  demoSound().setPaused(value);soundCue(value?'mandate-paused':'mandate-resumed',undefined,'ui');
  setHeistPaused(value);officeCustodial.pause(value);officePutting.pause(value);
  setRacePaused(value);
  setFlightPaused(value);
  const office=supervision.enabled?byId('supervision-current').querySelector('strong')?.textContent:undefined;
  setText('run-status', office?'Observation '+(paused?'paused':'resumed')+' · '+office:paused ? 'Ceremonial reading paused. Resume when ready.' : 'Ceremonial reading resumed.');
  readingControls();
  wakeReading?.();
}
pauseButton.addEventListener('click',()=>setReadingPaused(!paused));
speedControl.addEventListener('change', () => wakeReading?.());
function followLatest() { if (followOutput.checked) byId('output').scrollTop = byId('output').scrollHeight; }
followOutput.addEventListener('change', followLatest);
readingControls();
function finishProduction(status:'completed'|'stopped'|'interrupted'|'failed'='completed'){officePutting.pause(false);if(status!=='completed')officePutting.stop();officeCustodial.pause(false);if(status!=='completed')officeCustodial.stop();else officeCustodial.practice();const wasActive=productionActive;demoSound().stopRun();demoSound().setPaused(false);productionActive=false;if(wasActive&&supervision.enabled&&status==='completed')soundCue(currentLimit==='0'?'mandate-zero-completed':'mandate-completed',portfolio.runId+':finish','run-completion');portfolio.finish(status);companions.completeRun();heists?.complete();aviation?.complete();races?.complete();}


const autocorrect = byId<HTMLInputElement>('numeric-autocorrect');
let warnedValue = '';
let warningIndex = -1;
function inspectMagnitude() {
 if (autocorrect.checked) {
  const before = limitInput.value;const caret = limitInput.selectionStart;
  limitInput.value = autocorrectMandate(before);
  if (caret !== null) {const position=autocorrectMandate(before.slice(0,caret)).length;limitInput.setSelectionRange(position,position);}
 }
 let limit: MandateInteger | null;
 try {limit=parseMandate(limitInput.value);} catch {limit=null;}
 const warning=byId('magnitude-warning');
 warning.hidden=typeof limit!=='bigint';
 if(typeof limit==='bigint'&&limitInput.value!==warnedValue) {
  const selected=chooseMagnitudeWarning(warningIndex);warningIndex=selected.index;
  warning.textContent=selected.text;warnedValue=limitInput.value;
 } else if(typeof limit!=='bigint') warnedValue='';
 return limit;
}
let forecastTimer:ReturnType<typeof setTimeout>|undefined;
limitInput.addEventListener('input',()=>{const limit=inspectMagnitude();limitInput.removeAttribute('aria-invalid');setText('limit-error','');clearTimeout(forecastTimer);if(limit!==null)forecastTimer=setTimeout(()=>void loadForecast(limit).catch(()=>setText('forecast-units','Unavailable')),180);});
autocorrect.addEventListener('change',()=>{inspectMagnitude();limitInput.removeAttribute('aria-invalid');setText('limit-error','');});
function validateLimit() {
 const limit=inspectMagnitude();
 if(limit===null) {
  soundCue('mandate-rejected',undefined,'ui');
  limitInput.setAttribute('aria-invalid','true');setText('limit-error','Enter a non-negative whole number using digits 0–9.');limitInput.focus();return null;
 }
 limitInput.removeAttribute('aria-invalid');setText('limit-error','');return limit;
}
stopButton.addEventListener('click',()=>{
 if(liveConnection&&liveRunning()){demoSound().stopRun();liveConnection.command({kind:'stop'});return;}
 if(!reading)return;
 heists?.cancel();aviation?.cancel();races?.cancel();
 (officeEstate.finish(),++mandateSequence);reading=false;streaming=false;paused=false;finishProduction('stopped');wakeReading?.();readingControls();
 supervision.interrupt();
 runButton.removeAttribute('aria-disabled');byId('output').removeAttribute('aria-busy');
 personnel.stopReading();
 chronicle.note('The ceremonial disclosure was adjourned. Already printed numbers and their minutes remain available; this does not reverse completed business operations.','Proceedings adjourned');
 setText('run-status','Proceedings stopped. Already disclosed lines remain visible.');
});

function showForecast(forecast: Forecast) {
  setText('forecast-numerals', forecast.numeralLines);
  setText('forecast-fizz', forecast.fizzLines);
  setText('forecast-buzz', forecast.buzzLines);
  setText('forecast-joint', forecast.fizzBuzzLines);
  setText('forecast-units', forecast.workloadUnits);
}

async function loadForecast(limit: MandateInteger, _sequence = mandateSequence) {
  const sequence=++forecastSequence;
  const desk=typeof limit==='number'&&limit<=1000?'/capacity/forecast':'/capacity/forecast/extended';
  const reply = await request(`${desk}?limit=${limit}`);
  if (!reply.ok) throw new Error(`Forecast desk returned ${reply.status}.`);
  const forecast = await reply.json();
  if (sequence === forecastSequence) showForecast(forecast);
}

function waitForPace(milliseconds?: number) {
  return new Promise<void>((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      clearTimeout(timer);
      if (wakeReading === finish) wakeReading = undefined;
      resolve();
    };
    wakeReading = finish;
    if (milliseconds !== undefined) timer = setTimeout(finish, milliseconds);
  });
}

async function revealOutput(text: string, sequence: number, serviceMillis: number) {
  readingControls();
  const lines = text ? text.trimEnd().split(/\r?\n/) : [];
  const output = byId('output');
  output.textContent = lines.length ? '' : 'The zero-number mandate produces no lines.';
  setText('output-count', `0 of ${lines.length} lines`);
  setText('run-status', supervision.enabled?`Java answered in ${serviceMillis} ms. Executive observation now controls disclosure.`:`Service answered in ${serviceMillis} milliseconds. The ceremonial reading is in progress.`);
  if(supervision.enabled)await supervision.prelude(()=>sequence===mandateSequence);
  for (let index = 0; index < lines.length; index++) {
    if (sequence !== mandateSequence) return;
    while ((officeEstate.moving || officeIncidents.active || paused && !supervision.enabled) && sequence === mandateSequence) await waitForPace();
    if (sequence !== mandateSequence) return;
    if (immediate()) {
      discloseLines(String(index+1),lines.slice(index));
      output.append(document.createTextNode(`${lines.slice(index).join('\n')}\n`));
      followLatest();
      setText('output-count', `${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`);
      await pendingPortfolio;
      if(sequence!==mandateSequence)return;
      break;
    }
    const ordinal=String(index+1);
    if(!await observeLine(chronicle.folio(ordinal,lines[index]),sequence,()=>{
     output.append(document.createTextNode(`${lines[index]}\n`));discloseLines(ordinal,[lines[index]]);followLatest();setText('output-count',`${index+1} of ${lines.length} lines`);
    }))return;
    if (index < lines.length - 1 && !supervision.enabled) await waitForPace(Number(speedControl.value));
  }
  if(supervision.enabled)await supervision.finishPacket(()=>sequence===mandateSequence);
  while(officeIncidents.active&&sequence===mandateSequence)await waitForPace();
  if (sequence === mandateSequence) {
    setText('output-count', `${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`);
    reading = false; finishProduction();readingControls();
    chronicle.finish(lines.length===0);office.complete(lines.length===0);
    supervision.complete();
    setText('run-status', `Mandate complete. The service answered in ${serviceMillis} milliseconds; ${serviceMillis < 1000 ? 'under' : 'above'} the one-second target. All ${lines.length} lines are visible.`);
  }
}

async function streamMandate(limit: MandateInteger, sequence: number, started: number) {
 let next: MandateInteger=typeof limit==='bigint'?1n:1;
 let disclosed: MandateInteger=typeof limit==='bigint'?0n:0;
 let first=true;
 streaming=true;reading=true;paused=false;readingControls();
 const output=byId('output');output.textContent='';
 function append(lines:string[]) {
  discloseLines(String(addOrdinals(disclosed,1)),lines);
  const top=output.scrollTop;const height=parseFloat(getComputedStyle(output).lineHeight)||20;
  const fragment=document.createDocumentFragment();for(const line of lines)fragment.append(document.createTextNode(line+'\n'));output.append(fragment);
  let removed=0;while(output.childNodes.length>1000){output.firstChild!.remove();removed++;}
  if(followOutput.checked)followLatest();else output.scrollTop=Math.max(0,top-removed*height);
  disclosed=addOrdinals(disclosed,lines.length);
  const bound=supervision.enabled&&String(limit).length>24?String(limit).slice(0,8)+'… ('+String(limit).length+' digits)':String(limit);
  setText('output-count',`${disclosed} of ${bound} lines · latest ${Math.min(1000,output.childNodes.length)} retained`);
 }
 while(sequence===mandateSequence) {
  while((officeIncidents.active||officeEstate.moving||paused&&(!supervision.enabled||!supervision.hasStepCredit))&&sequence===mandateSequence)await waitForPace();
  if(sequence!==mandateSequence)return;
  const count=windowCount(next,limit);
  const answer=await proclamation(`/fizzbuzz/window?start=${next}&count=${count}`);
  const packet=await readProclamation(answer);const text=packet.text;
  const lines=answer.ok?text.trimEnd().split('\n'):[];
  if(answer.ok&&lines.length!==count)throw new Error('The response did not contain the authorized number of lines.');
  if(sequence!==mandateSequence)return;
  receivedPacket=packet;if(supervision.enabled)portfolio.receive(scoringEvidence(packet.work,String(next),lines.length,currentLimit));chronicle.receive(packet);office.receive(packet);supervision.receive(packet,String(next),lines.length);
  setText('trace-result',answer.headers.get('X-SlopBuzz-Trace-Id')||'UNAVAILABLE');
  if(first) {
   first=false;const elapsed=Math.round(performance.now()-started);
   setText('latency',`${elapsed} ms · first batch`);setText('cache-result','BYPASS');runButton.removeAttribute('aria-disabled');output.removeAttribute('aria-busy');
   if(answer.ok)trackUsage({event:'slopbuzz_demo_run',outcome:'success',runtime_mode:config.mode,duration_ms:elapsed,cache_outcome:'BYPASS'});
   const record=personnel.responseRecord(answer);
   if(record){personnel.prepare(record);personnel.disclose(7);}
   if(sequence!==mandateSequence)return;
  }
  if(!answer.ok)throw new Error(`Extended proclamation desk returned ${answer.status}.`);
  for(let i=0;i<lines.length;) {
   while((officeIncidents.active||officeEstate.moving||paused&&!supervision.enabled)&&sequence===mandateSequence)await waitForPace();
   if(sequence!==mandateSequence)return;
   if(immediate()) {append(lines.slice(i));i=lines.length;await pendingPortfolio;if(sequence!==mandateSequence)return;}
   else {
    const ordinal=String(addOrdinals(disclosed,1)),line=lines[i];
    if(!await observeLine(chronicle.folio(ordinal,line),sequence,()=>append([line])))return;i++;
    if(disclosed!==limit&&!supervision.enabled)await waitForPace(Number(speedControl.value));
   }
  }
  if(supervision.enabled)await supervision.finishPacket(()=>sequence===mandateSequence);
  while(officeIncidents.active&&sequence===mandateSequence)await waitForPace();
  if(sequence!==mandateSequence)return;
  if(disclosed===limit)break;
  next=addOrdinals(next,count);
  setText('run-status',`Extended proceedings in progress. ${disclosed} lines disclosed; use Stop proceedings to adjourn.`);
  // Even Executive Fiat must return the floor to the browser between finite batches.
  await new Promise(resolve=>setTimeout(resolve,0));
 }
 if(sequence===mandateSequence) {
  reading=false;streaming=false;finishProduction();readingControls();
  chronicle.finish();
  supervision.complete();
  setText('run-status',`Mandate complete. ${disclosed} lines disclosed; the latest ${output.childNodes.length} remain visible. Extended proceedings are transient.`);
 }
}

async function runMandate(event: Event) {
  event.preventDefault();
  const limit = validateLimit();
  if (limit === null) return;
  if(liveConnection){
   // Settle any idle, local ceremony before handing its layout to the owner.
   // Once a run exists, the owner settles its own move when replacing a mandate.
   if(!liveConnection.snapshot?.run)officeEstate.finish();
   workspace!.commitDraft(String(limit));demoSound().setRun('pending:'+crypto.randomUUID(),supervision.enabled,true);demoSound().begin();liveConnection.command({kind:'start',mandate:String(limit),policy:{...workspace!.live(),runtime:config.mode,engine:config.engine||'auto'},layout:officeEstate.current,design:officeDesign.approved});return;
  }
  const sequence = ++mandateSequence;
  demoSound().begin();
  heists?.cancel();aviation?.cancel();races?.cancel();officeEstate.finish();
  if(productionActive)companions.withdrawRun();
  workspace!.commitDraft(String(limit));demoSound().setRun('pending:'+crypto.randomUUID(),supervision.enabled,true);
  officeCustodial.stop();officeCustodial.pause(false);portfolio.finish('replaced');if(supervision.enabled)portfolio.begin(String(limit),byId<HTMLSelectElement>('companion-strategy').value||'factor-resonance-v1',{runtime:config.mode,engine:config.engine||'auto',companions:String(byId<HTMLInputElement>('emoji-companions').checked),flights:String(byId<HTMLInputElement>('paper-flights').checked),heists:String(byId<HTMLInputElement>('stamp-heists').checked),races:String(byId<HTMLInputElement>('chair-races').checked)});pendingPortfolio=Promise.resolve();setHeistPaused(false);setRacePaused(false);
  companions.beginRun(String(limit));productionActive=true;
  officeIncidents.begin(String(limit));heists?.begin(String(limit));aviation?.begin(String(limit));races?.begin(String(limit));
  wakeReading?.(); reading = false; streaming=false;activityMode='mandate';manualStep=false;inspection=undefined;lastPlayback=undefined;receivedPacket=undefined;currentLimit=String(limit);supervision.begin(currentLimit);readingControls();personnel.setPlaybackAvailable(false);personnel.loading();chronicle.begin(currentLimit);office.begin(currentLimit);
  soundCue('mandate-authorized',portfolio.runId+':start','ui');
  demoSound().preloadGroup('production');demoSound().preloadGroup('companions');demoSound().preloadGroup('recognition');
  precedent.waiting(typeof limit==='bigint'||limit>1000);
  byId('output').setAttribute('aria-busy', 'true');
  setText('run-status', supervision.enabled&&String(limit).length>24?`The committee is considering a ${String(limit).length}-digit mandate…`:`The committee is considering ${limit} numbers…`);
  setText('trace-result', 'Awaiting a receipt');
  byId('output').textContent = 'Awaiting a duly authorized number.';
  setText('output-count', '0 lines');
  void loadForecast(limit, sequence).catch(() => {
    if (sequence === mandateSequence) setText('forecast-units', 'Unavailable');
  });
  const started = performance.now();
  try {
    if(typeof limit==='bigint'||limit>1000) {await streamMandate(limit,sequence,started);return;}
    const answer = await proclamation(`/fizzbuzz?limit=${limit}`);
    const elapsed = performance.now() - started;
    const packet=await readProclamation(answer);const text=packet.text;
    if(answer.ok)trackUsage({event:'slopbuzz_demo_run',outcome:'success',runtime_mode:config.mode,duration_ms:elapsed,cache_outcome:answer.headers.get('X-SlopBuzz-Cache')||'UNKNOWN'});
    if (sequence !== mandateSequence) return;
    receivedPacket=packet;if(supervision.enabled)portfolio.receive(scoringEvidence(packet.work,'1',text?text.trimEnd().split(/\r?\n/).length:0,currentLimit));chronicle.receive(packet);office.receive(packet);supervision.receive(packet,'1',text?text.trimEnd().split(/\r?\n/).length:0);
    precedent.mandate(packet.precedent,packet.cache);
    if(packet.cache==='HIT')soundCue('runtime-cache-hit',portfolio.runId+':cache','production');
    setText('latency', `${Math.round(elapsed)} ms`);
    setText('cache-result', answer.headers.get('X-SlopBuzz-Cache') || 'UNKNOWN');
    setText('trace-result', answer.headers.get('X-SlopBuzz-Trace-Id') || 'UNAVAILABLE');
    runButton.removeAttribute('aria-disabled');
    byId('output').removeAttribute('aria-busy');
    reading=true;paused=false;readingControls();
    const record=personnel.responseRecord(answer);
    if(record){personnel.prepare(record);personnel.disclose(7);}
    lastPlayback={kind:'mandate',folios:[],limit:currentLimit,personnel:record,packet};personnel.setPlaybackAvailable(true);
    if(sequence!==mandateSequence)return;
    if (!answer.ok) throw new Error(`Proclamation desk returned ${answer.status}.`);
    await revealOutput(text, sequence, Math.round(elapsed));
  } catch (error) {
    trackUsage({event:'slopbuzz_demo_run',outcome:'failure',runtime_mode:config.mode,duration_ms:performance.now()-started});
    if (sequence === mandateSequence) {
      reading=false;streaming=false;finishProduction('interrupted');readingControls();
      supervision.interrupt();
      personnel.setBusy(false);
      if(!personnel.record)personnel.clear('The request failed before any personnel record could be inspected.','Evidence unavailable');
      chronicle.note(`The operation could not complete: ${error.message}. No automatic second mandate was submitted.`,'Exception management');
      setText('run-status', error.name === 'AbortError'
        ? 'The desk did not answer within eight seconds. Please try again.'
        : `The mandate could not be completed: ${error.message}`);
    }
  } finally {
    if (sequence === mandateSequence) {
      runButton.removeAttribute('aria-disabled');
      byId('output').removeAttribute('aria-busy');
    }
  }
}

function beginPersonnelActivity(mode:'replay'|'inspection'){
 heists?.cancel();aviation?.cancel();races?.cancel();
 finishProduction('stopped');
 workspace?.beginDisclosure();
 const sequence=++mandateSequence;wakeReading?.();supervision.interrupt();activityMode=mode;manualStep=mode==='inspection';reading=mode!=='inspection';streaming=false;paused=false;
 runButton.removeAttribute('aria-disabled');byId('output').removeAttribute('aria-busy');readingControls();
 if(supervision.enabled&&mode!=='inspection'){byId('supervision-title').focus({preventScroll:true});byId('mandate-output').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 return sequence;
}
async function replayPersonnel(){
 const saved=lastPlayback;if(!saved)return;
 workspace!.navigate('observe');
 const sequence=beginPersonnelActivity('replay');
 workspace!.clearCompanions();companions.reset(saved.limit);chronicle.begin(saved.limit,'replay');office.begin(saved.limit,'replay');supervision.begin(saved.limit,'replay');setText('run-status','Replaying the retained numerical output and its corporate minutes. No mandate was submitted.');
 const output=byId('output');output.textContent='';
 if(!saved.folios.length&&saved.packet){supervision.receive(saved.packet,'1',0);if(supervision.enabled)await supervision.prelude(()=>sequence===mandateSequence);}
 for(let i=0;i<saved.folios.length;){
  while((officeIncidents.active||officeEstate.moving||paused&&!supervision.enabled)&&sequence===mandateSequence)await waitForPace();if(sequence!==mandateSequence)return;
  const batch=immediate()?saved.folios.slice(i):saved.folios.slice(i,i+1),shown=i+batch.length;
  const publish=()=>{for(const folio of batch)companions.disclose(folio.ordinal,[folio.text]);chronicle.discloseFolios(batch);workspace!.disclosed(batch.at(-1));office.disclose(saved.limit,batch);output.append(document.createTextNode(batch.map(f=>f.text+'\n').join('')));followLatest();setText('output-count',shown+' of '+saved.folios.length+' retained lines');};
  if(batch.length===1){if(!await observeLine(batch[0],sequence,publish))return;}else publish();i+=batch.length;
  if(i<saved.folios.length&&!supervision.enabled&&Number(speedControl.value)>0)await waitForPace(Number(speedControl.value));
 }
 if(supervision.enabled)await supervision.finishPacket(()=>sequence===mandateSequence);
 if(sequence===mandateSequence){if(!saved.folios.length)output.textContent='The zero-number mandate produces no lines.';chronicle.finish(saved.limit==='0');office.complete(saved.limit==='0');reading=false;readingControls();supervision.complete();setText('run-status','Execution replay complete. No business operation was executed again.');}
}
function stepPersonnel(){
 const saved=lastPlayback;if(!saved)return;
 if(!manualStep||!inspection||inspection.index>=inspection.folios.length){beginPersonnelActivity('inspection');inspection={folios:saved.folios,index:0};chronicle.begin(saved.limit,'replay');}
 const folio=inspection.folios[inspection.index++];if(folio){chronicle.discloseFolios([folio]);office.inspect(folio);}else chronicle.finish(saved.limit==='0');
 setText('personnel-step',inspection.index<inspection.folios.length?'Next ordinal':'Step through');
 setText('run-status','Inspecting completed execution: '+Math.min(inspection.index,inspection.folios.length)+' of '+inspection.folios.length+' retained ordinals. Numerical output is retained.');
}

let applyingLive=false;
function installLiveView(){
 const connection=liveConnection;if(!connection)return;
 let run:string|undefined,policyKey='',lastState='',lastSound='',lastPaused:boolean|undefined,lastSnapshot:LiveOfficeSnapshot|undefined;
 const showPacket=(packet:ExecutionPacket,headers:Record<string,string>,latency?:number)=>{
  receivedPacket=packet;chronicle.receive(packet);office.receive(packet);precedent.mandate(packet.precedent,packet.cache);setText('cache-result',packet.cache);setText('trace-result',headers['x-slopbuzz-trace-id']||'UNAVAILABLE');if(latency!==undefined)setText('latency',Math.round(latency)+' ms');
  const record=personnel.responseRecord(new Response(packet.text,{headers}));if(record){personnel.prepare(record);personnel.disclose(7);}
 };
 const showFolios=(folios:readonly Folio[],finds:Parameters<CompanionDesk['present']>[1],resynchronize=false)=>{
  if(!folios.length)return;
  folios=folios.map(folio=>folio.packet?folio:{...folio,packet:receivedPacket});
  const output=byId('output');if(output.dataset.liveRun!==run){output.dataset.liveRun=run;output.textContent='';}
  for(const f of folios)output.append(document.createTextNode(f.text+'\n'));while(output.childNodes.length>1000)output.firstChild!.remove();
  if(resynchronize){chronicle.resynchronize(folios);office.resynchronize(folios,finds);}else{chronicle.discloseFolios(folios);office.disclose(currentLimit,folios);}companions.present(folios,finds);workspace!.disclosed(folios.at(-1));followLatest();
  const through=folios.at(-1)!.ordinal;setText('output-count',through+' of '+currentLimit+' lines');lastPlayback={kind:'mandate',folios:chronicle.records,limit:currentLimit,packet:receivedPacket,personnel:personnel.record};personnel.setPlaybackAvailable(true);
 };
 const showSnapshot=(s:LiveOfficeSnapshot,announceAudio=true,hydrate?:()=>void)=>{
  lastSnapshot=s;document.body.dataset.liveSession=s.session;document.body.dataset.liveRun=s.run||'';document.body.dataset.liveSequence=String(s.sequence);document.body.dataset.liveThrough=s.through;document.body.dataset.liveStatus=s.status;
  if(!s.run)return;
  applyingLive=true;
  try{
   if(run!==s.run){run=s.run;++mandateSequence;wakeReading?.();currentLimit=s.mandate;activityMode='mandate';lastPlayback=undefined;receivedPacket=undefined;chronicle.begin(currentLimit);office.begin(currentLimit);supervision.begin(currentLimit);companions.reset(currentLimit);byId('output').textContent='';byId('output').dataset.liveRun=run;policyKey='';lastState='';lastSound='';lastPaused=undefined;demoSound().setRun(run,s.policy.hovering,['running','requesting'].includes(s.status));if(announceAudio){demoSound().begin();soundCue('mandate-authorized',run+':start','ui');}}
   const nextPolicy=JSON.stringify(s.policy);if(nextPolicy!==policyKey){policyKey=nextPolicy;workspace!.presentRun(s.mandate,s.policy);}
   // A catch-up may introduce an already completed run. Install its evidence
   // after initializing that run and before writing its completion narrative.
   hydrate?.();
   reading=productionActive=['running','requesting'].includes(s.status);demoSound().setRun(s.run,s.policy.hovering,reading);paused=s.paused;demoSound().setPaused(s.paused);streaming=BigInt(s.mandate)>1000n;
   if(announceAudio&&lastState!==s.status&&s.status==='completed'&&s.policy.hovering)soundCue(s.mandate==='0'?'mandate-zero-completed':'mandate-completed',s.run+':finish','run-completion');
   const stateChanged=lastState!==s.status,pauseChanged=lastPaused!==s.paused;
   if(stateChanged){lastState=s.status;if(s.status==='completed'){chronicle.finish(s.mandate==='0');office.complete(s.mandate==='0');setText('run-status','Mandate complete. '+(streaming?s.through+' lines disclosed.':'All '+s.through+' lines are visible.'));if(s.mandate==='0')byId('output').textContent='The zero-number mandate produces no lines.';}if(s.status==='failed')setText('run-status','GAME OVER · You’ve been fired.');if(s.status==='stopped')setText('run-status','Proceedings stopped. Already disclosed lines remain visible.');if(s.status==='interrupted')setText('run-status',s.error?'The mandate could not be completed: '+s.error:'The live run was interrupted. Its saved evidence is retained.');}
   if(s.status==='completed'&&s.mandate==='0')byId('output').textContent='The zero-number mandate produces no lines.';
   office.presentLive(s);supervision.presentLive(s);readingControls();
   // Announce acknowledged transitions once, not every shared clock snapshot.
   // Present this after the office cue so a simultaneous step cannot hide Pause.
   if(reading&&(stateChanged||pauseChanged)){
    const notice=s.paused?'Proceedings paused. Resume when ready.':lastPaused===true?'Proceedings resumed.':s.status==='requesting'?'The company is considering your mandate.':'Mandate in progress.';
    const observation=s.policy.hovering&&s.cue?' · '+(s.stepIndex+1)+' / '+s.stepCount+' · '+s.cue.step.event.office:'';
    setText('run-status',notice+observation);
   }
   lastPaused=s.paused;
   playbackIcon(pauseButton,s.paused?'play':'pause',s.paused?'Resume run':'Pause run');playbackIcon(stopButton,'stop','Stop run');
   if(s.status!=='requesting'){runButton.removeAttribute('aria-disabled');byId('output').removeAttribute('aria-busy');}
   const cue=s.cue;if(reading&&s.policy.hovering&&cue&&cue.work===1&&lastSound!==cue.step.id){lastSound=cue.step.id;if(announceAudio)soundCue(productionSound(cue.step),s.run+':'+cue.step.id,'production');}
  }finally{applyingLive=false;}
 };
 let latestDiscoveries:LiveDiscoveries|undefined,presentedDiscoveryRun:string|undefined;
 const discoveryKey=provisionalDiscoveryPrefix+'live:'+encodeURIComponent(scope);
 const showDiscoveries=(state:LiveDiscoveries)=>{latestDiscoveries=state;if(!connection.publisher)return;try{presentLiveDiscoveries(state,localStorage,discoveryStore(),discoveryKey,state.run!==presentedDiscoveryRun);presentedDiscoveryRun=state.run;}catch{}};
 const mirrorScore=()=>{if(connection.publisher)try{const state=portfolio.snapshot();localStorage.setItem(scoringStorageKey,JSON.stringify({current:state.current,saved:state.saved,equipment:state.equipment}));localStorage.setItem(cabinetStorageKey,JSON.stringify(state.cabinet));}catch{}};
 const publisher=()=>{document.body.dataset.liveAudio=String(connection.audio);document.body.dataset.livePublisher=String(connection.publisher);highScoreDesk().publicationAuthority(()=>connection.publisher);mirrorScore();if(latestDiscoveries)showDiscoveries(latestDiscoveries);document.dispatchEvent(new Event('live-audio-change'));};
 publisher();
 connection.subscribe(event=>{
  if(event.kind==='usage'){trackUsage(event.detail);return;}
  if(event.kind==='presenter'){publisher();return;}
  if(event.kind==='joined'){
   // Rebuild the output window on same-run catch-up, while preserving each
   // reader's selected papers, inspected prose and follow preferences.
   const sameRun=!!run&&run===event.snapshot.run;
   if(sameRun)byId('output').textContent='';
   const hydrate=()=>{portfolio.present(event.score,[],BigInt(event.pending));showDiscoveries(event.discoveries);if(event.packet)showPacket(event.packet,event.headers);showFolios(event.folios,event.finds,sameRun);};
   if(event.snapshot.run)showSnapshot(event.snapshot,false,hydrate);else{showSnapshot(event.snapshot,false);hydrate();}mirrorScore();return;
  }
  if(event.kind==='discoveries'){showDiscoveries(event.state);return;}
  if(event.kind==='snapshot'){showSnapshot(event.snapshot);return;}
  if(event.kind==='score'){
   portfolio.present(event.state,lastSnapshot?.policy.hovering&&['running','requesting'].includes(lastSnapshot.status)?event.points:[],BigInt(event.pending));
   mirrorScore();
  }else if(event.kind==='packet'&&event.run===run){showPacket(event.packet,event.headers,event.latency);if(event.packet.cache==='HIT')soundCue('runtime-cache-hit',run+':cache','production');}
  else if(event.kind==='disclosed'&&event.run===run){showFolios(event.folios,event.finds);const last=event.folios.at(-1);if(last&&event.folios.length===1&&lastSnapshot?.policy.hovering)soundCue(last.text==='Fizz'?'output-fizz':last.text==='Buzz'?'output-buzz':last.text==='FizzBuzz'?'output-fizzbuzz':'output-number',run+':output:'+last.ordinal,'output');}
  else if(event.kind==='rejected')setText('run-status',event.reason);
 });
 const updatePolicy=()=>{if(!applyingLive&&liveRunning())connection.command({kind:'policy',policy:workspace!.live()});};
 for(const id of ['display-speed','emoji-companions','companion-strategy','stamp-heists','paper-flights','chair-races','office-cat'])byId(id).addEventListener('change',updatePolicy);
 byId('supervision-next').addEventListener('click',()=>{if(liveRunning())connection.command({kind:'step'});});
 let designKey='';officeDesign.subscribe(()=>{if(applyingLive||!connection.snapshot?.run)return;const key=JSON.stringify([officeDesign.approved,officeDesign.editing]);if(key===designKey)return;designKey=key;connection.command({kind:'design',design:officeDesign.approved,editing:officeDesign.editing});});
 connection.presenterReady();
}
installLiveView();
function liveTourControls(){
 const controls=document.createElement('div');controls.className='live-tour-controls';
 const tour=document.createElement('button');tour.type='button';tour.id='tour-live-office';tour.addEventListener('click',()=>{workspace!.navigate('facilities');office.openLive();});
 const link=document.createElement('a');link.id='tour-live-new-tab';link.target='_blank';link.rel='noopener';
 for(const [control,icon,label] of [[tour,'tour','Tour live office'],[link,'external','Open tour in new tab']] as const){playbackIcon(control,icon,label);const text=document.createElement('span');text.className='live-tour-label';text.textContent=label;control.append(text);}
 if(liveConnection){const connection=liveConnection;const updateLink=()=>{const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('desk','facilities');url.searchParams.set('tour','live');url.searchParams.set('session',connection.snapshot?.session||connection.session);link.href=url.href;};updateLink();connection.subscribe(event=>{if(event.kind==='joined')updateLink();});}else{link.setAttribute('aria-disabled','true');link.title='This browser does not allow a shared office session. Tour in this tab.';}
 controls.append(tour,link);byId('watch-view').parentElement!.after(controls);
 const openActivity=async()=>{const fullscreen=officeFullscreen(),immersive=!!fullscreen.mode;if(fullscreen.mode==='observe')await fullscreen.close(false);if(document.body.dataset.desk!=='facilities')workspace!.navigate('facilities');await office.openDriving();if(immersive&&!fullscreen.mode)fullscreen.open('facilities',byId('office-fullscreen-enter'));};
 new CustodialDesk(async()=>{
  const returnToObserve=document.body.dataset.desk==='observe';await openActivity();
  if(returnToObserve)return async()=>{
   if(document.body.dataset.sitePage!=='demo'||document.body.dataset.desk!=='facilities'||officePutting.playing)return;
   const fullscreen=officeFullscreen(),immersive=!!fullscreen.mode;await fullscreen.close(false);
   if(document.body.dataset.sitePage!=='demo'||document.body.dataset.desk!=='facilities')return;
   workspace!.navigate('observe');if(immersive)fullscreen.open('observe',byId('supervision-fullscreen'));
  };
 });
 new CameraFollowDesk();
 new PuttingDesk({open:openActivity,point:(x,y)=>office.puttingPoint(x,y),aim:value=>office.puttingAim(value),zoom:factor=>office.puttingZoom(factor),overview:()=>office.puttingOverview(),gesture:active=>office.puttingGesture(active)});
 const notice=liveConnection?.notice||document.documentElement.dataset.liveOfficeUnavailable;if(notice){const message=document.createElement('p');message.className='field-help';message.textContent=notice;controls.append(message);}
 if(new URL(location.href).searchParams.get('tour')==='live'){workspace!.navigate('facilities');office.openLive();}
}
liveTourControls();
runForm.addEventListener('submit',runMandate);
document.querySelectorAll<HTMLButtonElement>('[data-limit]').forEach((button) => {
  button.addEventListener('click', () => {
    limitInput.value = button.dataset.limit || '15';
    limitInput.dispatchEvent(new Event('input'));
    runForm.requestSubmit();
  });
});

void loadForecast(15).catch(()=>setText('forecast-units','Unavailable'));
void request('/healthz').then(reply=>setText('health-value',reply.ok?'LIVE':'UNAVAILABLE')).catch(()=>setText('health-value','UNAVAILABLE'));

interface Forecast {numeralLines: number|string;fizzLines: number|string;buzzLines: number|string;fizzBuzzLines: number|string;workloadUnits: number|string}

prepareSharedEncounter(limitInput);
for(const event of ['site-page-change','site-page-ready'])document.addEventListener(event,()=>{if(onDemoPage())prepareSharedEncounter(limitInput);});
