import {audioPolicy,soundById,soundEffects,type SoundId,type SoundGroup} from './sound-catalog.ts';
import {SoundAdmission,readSoundPreference,soundPreferenceKey,type SoundPreference} from './sound-policy.ts';
import {releaseAsset} from './release-assets.ts';

interface Voice {source:AudioBufferSourceNode;gain:GainNode;priority:number;loop:boolean;id:SoundId;scope:string}
const audioSymbol=Symbol.for('slopbuzz.audio.v1');
type AudioHost=Window&{[audioSymbol]?:DemoSound};
export function soundCue(id:SoundId,key?:string,scope='demo'){if(typeof window!=='undefined')void (window as AudioHost)[audioSymbol]?.play(id,key,scope);}
export function soundLoop(id:SoundId|undefined,scope:string){if(typeof window!=='undefined')(window as AudioHost)[audioSymbol]?.loop(id,scope);}
export function stopSoundScope(scope:string){if(typeof window!=='undefined')(window as AudioHost)[audioSymbol]?.stopScope(scope);}
export function demoSound(){return (window as AudioHost)[audioSymbol]!;}

/** One context and one bounded mixer for all retained demo surfaces. */
export class DemoSound {
 preference:SoundPreference;private context?:AudioContext;private master?:GainNode;private routine?:GainNode;
 private admission=new SoundAdmission();private voices=new Set<Voice>();private buffers=new Map<SoundId,AudioBuffer>();private pending=new Map<SoundId,Promise<AudioBuffer|undefined>>();
 private loaders=0;private waiting:(()=>void)[]=[];private bytes=0;private epoch=0;private scopes=new Map<string,number>();private paused=false;private disposed=false;private unavailable=false;private bulk=false;
 private downloads=new Set<AbortController>();private downloadGeneration=0;private leaving=false;
 private loops=new Map<string,SoundId>();private loopStarting=new Set<string>();private listeners:(()=>void)[]=[];
 constructor(){
  let stored:string|null=null;try{stored=localStorage.getItem(soundPreferenceKey);}catch{}this.preference=readSoundPreference(stored);
  const listen=(target:EventTarget,name:string,fn:EventListener)=>{target.addEventListener(name,fn);this.listeners.push(()=>target.removeEventListener(name,fn));};
  const activate=(event:Event)=>{if(event.isTrusted&&this.visible()&&this.preference.enabled)void this.unlock();};
  listen(document,'pointerdown',activate);listen(document,'keydown',activate);
  const activity=()=>{this.epoch++;this.stopAll();if(!this.eligible())void this.context?.suspend().catch(()=>{});else if(this.context?.state==='suspended')void this.context.resume().then(()=>this.refreshLoops()).catch(()=>{});else this.refreshLoops();this.sync();};
  for(const name of ['visibilitychange','site-page-change','demo-desk-change','office-fullscreen-change','score-dialog-change'])listen(document,name,activity);
  for(const name of ['blur','focus'])listen(window,name,activity);
  listen(window,'pageshow',()=>{this.leaving=false;activity();});
  // WebKit may tear down fetch access before pagehide reaches this document.
  listen(window,'beforeunload',()=>{this.leaving=true;this.cancelDownloads();this.epoch++;this.stopAll();});
  listen(window,'storage',event=>{if((event as StorageEvent).key===soundPreferenceKey){this.preference=readSoundPreference((event as StorageEvent).newValue);this.applyPreference(false);}});
  listen(window,'pagehide',event=>{this.cancelDownloads();if((event as PageTransitionEvent).persisted){this.epoch++;this.stopAll();void this.context?.suspend().catch(()=>{});}else this.dispose();});
  this.controls();this.sync();
 }
 private visible(){return !document.hidden&&document.hasFocus()&&document.body.dataset.sitePage==='demo';}
 private eligible(){return !this.disposed&&!this.leaving&&this.visible()&&this.preference.enabled&&this.preference.volume>0;}
 private sceneEligible(scope:string){
  if(scope==='ui')return true;
  if([...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].some(dialog=>!['office-fullscreen','office-modal'].includes(dialog.id)))return false;
  if(['production','output','companions'].includes(scope)&&document.body.dataset.desk!=='observe')return false;
  if(scope==='office-completion'&&!['observe','facilities'].includes(document.body.dataset.desk||''))return false;
  if(['flight','heist','race'].includes(scope))return [...document.querySelectorAll<HTMLElement>('.'+(scope==='flight'?'flight':scope==='heist'?'heist':'race')+'-panel')].some(panel=>!panel.hidden&&panel.getClientRects().length>0);
  return true;
 }
 private async unlock(){
  if(!this.eligible())return;
  try{
   if(!this.context){this.context=new AudioContext({latencyHint:'interactive'});this.master=this.context.createGain();this.routine=this.context.createGain();this.master.gain.value=this.preference.volume;this.routine.connect(this.master);this.master.connect(this.context.destination);}
   // Fetch during the interaction; resume may settle after navigation has begun.
   this.preload(['ui-button-click','ui-toggle-on','ui-toggle-off','mandate-authorized','mandate-paused','mandate-resumed','mandate-stopped','mandate-completed','output-number','output-fizz','output-buzz','output-fizzbuzz']);
   await this.context.resume();this.unavailable=false;this.sync();this.refreshLoops();
  }catch{this.unavailable=true;this.sync();}
 }
 private async buffer(id:SoundId):Promise<AudioBuffer|undefined>{
  const cached=this.buffers.get(id);if(cached){this.buffers.delete(id);this.buffers.set(id,cached);return cached;}
  if(this.pending.has(id))return this.pending.get(id);
  if(!this.context||this.disposed)return;
  const generation=this.downloadGeneration;
  const task=(async()=>{
   if(this.loaders>=3)await new Promise<void>(resolve=>this.waiting.push(resolve));this.loaders++;
   const controller=new AbortController();let timeout:ReturnType<typeof setTimeout>|undefined;
   try{
    if(this.disposed||this.leaving||generation!==this.downloadGeneration)return;
    this.downloads.add(controller);timeout=setTimeout(()=>controller.abort(),8000);
    const response=await fetch(releaseAsset('sounds/'+soundById.get(id)!.file),{signal:controller.signal});if(!response.ok)return;
    const bytes=await response.arrayBuffer();if(bytes.byteLength>512*1024)return;
    const buffer=await this.context!.decodeAudioData(bytes);if(this.disposed||generation!==this.downloadGeneration)return;
    const size=buffer.length*buffer.numberOfChannels*4;
    while(this.bytes+size>audioPolicy.maxBufferBytes&&this.buffers.size){const oldest=this.buffers.keys().next().value!;const old=this.buffers.get(oldest)!;this.bytes-=old.length*old.numberOfChannels*4;this.buffers.delete(oldest);}
    if(size<=audioPolicy.maxBufferBytes){this.buffers.set(id,buffer);this.bytes+=size;}return buffer;
   }catch{
    // WebKit can cancel navigation requests before pagehide. Retire their queued
    // preloads too, rather than fetching again against the departing document.
    if(generation===this.downloadGeneration)this.cancelDownloads();return undefined;
   }finally{clearTimeout(timeout);this.downloads.delete(controller);this.loaders--;this.waiting.shift()?.();}
  })();this.pending.set(id,task);try{return await task;}finally{this.pending.delete(id);}
 }
 private cancelDownloads(){this.downloadGeneration++;for(const controller of this.downloads)controller.abort();}
 preload(ids:readonly SoundId[]){if(!this.eligible()||!this.context)return;for(const id of ids)void this.buffer(id);}
 preloadGroup(group:SoundGroup){this.preload(soundEffects.filter(s=>s.group===group).map(s=>s.id));}
 async play(id:SoundId,key?:string,scope='demo',loop=false){
  const effect=soundById.get(id)!;const at=performance.now(),epoch=this.epoch,generation=this.scopes.get(scope)||0;
  const eligible=this.eligible()&&this.sceneEligible(scope)&&this.context?.state==='running'&&(!this.paused||scope==='ui')&&(!this.bulk||effect.priority>1);
  if(!this.admission.admit(effect,at,key,!!eligible))return;
  const buffer=await this.buffer(id);
  if(!buffer||epoch!==this.epoch||generation!==(this.scopes.get(scope)||0)||!this.eligible()||!this.sceneEligible(scope)||this.paused&&scope!=='ui'||this.context?.state!=='running'||!loop&&performance.now()-at>audioPolicy.staleMs)return;
  if(loop&&this.loops.get(scope)!==id)return;
  if(this.voices.size>=audioPolicy.maxVoices){const lowest=[...this.voices].sort((a,b)=>a.priority-b.priority)[0];if(lowest.priority>=effect.priority)return;this.stopVoice(lowest);}
  if(loop)for(const voice of this.voices)if(voice.loop)this.stopVoice(voice);
  let started:Voice|undefined;
  try{
  const source=this.context.createBufferSource(),gain=this.context.createGain();source.buffer=buffer;source.loop=loop;gain.gain.value=effect.gain;
  source.connect(gain);gain.connect(effect.priority<=1||loop?this.routine!:this.master!);
  const voice:Voice={source,gain,priority:effect.priority,loop,id,scope};started=voice;this.voices.add(voice);
  source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);this.syncDiagnostics();};
  if(effect.priority>=4){const now=this.context.currentTime;this.routine!.gain.cancelScheduledValues(now);this.routine!.gain.setValueAtTime(.25,now);this.routine!.gain.setTargetAtTime(1,now+effect.duration,.1);}
  source.start();this.syncDiagnostics();document.dispatchEvent(new CustomEvent('sound-played',{detail:{id,scope,loop}}));
  }catch{if(started)this.stopVoice(started);}
 }
 loop(id:SoundId|undefined,scope:string){
  if(this.loops.get(scope)===id)return;
  for(const voice of [...this.voices])if(voice.loop&&voice.scope===scope)this.stopVoice(voice);
  if(id)this.loops.set(scope,id);else this.loops.delete(scope);this.refreshLoops();
 }
 private refreshLoops(){
  if(!this.eligible()||this.paused||this.context?.state!=='running')return;
  const entry=[...this.loops].at(-1);if(!entry)return;const [scope,id]=entry;
  if(!this.sceneEligible(scope)||this.loopStarting.has(scope)||[...this.voices].some(v=>v.loop&&v.id===id&&v.scope===scope))return;
  const epoch=this.epoch;this.loopStarting.add(scope);void this.play(id,undefined,scope,true).finally(()=>{this.loopStarting.delete(scope);if(epoch!==this.epoch||this.loops.get(scope)!==id)this.refreshLoops();});
 }
 stopScope(scope:string){this.scopes.set(scope,(this.scopes.get(scope)||0)+1);this.loops.delete(scope);for(const voice of [...this.voices])if(voice.scope===scope)this.stopVoice(voice);}
 private stopVoice(voice:Voice){try{voice.source.stop();}catch{}voice.source.disconnect();voice.gain.disconnect();this.voices.delete(voice);this.syncDiagnostics();}
 private stopAll(){for(const voice of [...this.voices])this.stopVoice(voice);}
 setPaused(value:boolean){if(this.paused===value)return;this.paused=value;this.epoch++;this.stopAll();if(!value)this.refreshLoops();}
 setBulk(value:boolean){this.bulk=value;}
 begin(){this.epoch++;this.stopAll();this.loops.clear();this.scopes.clear();this.admission.reset();this.paused=false;this.bulk=false;}
 setEnabled(enabled:boolean){this.preference.enabled=enabled;this.applyPreference();if(enabled)void this.unlock();}
 private applyPreference(save=true){
  if(save)try{localStorage.setItem(soundPreferenceKey,JSON.stringify(this.preference));}catch{}
  this.epoch++;this.stopAll();if(this.master&&this.context)this.master.gain.setValueAtTime(this.preference.volume,this.context.currentTime);
  if(!this.preference.enabled||!this.preference.volume)void this.context?.suspend().catch(()=>{});else if(this.context&&this.eligible())void this.context.resume().then(()=>this.refreshLoops()).catch(()=>{});this.sync();
 }
 private controls(){
  const createButton=(host:Element)=>{const button=document.createElement('button');button.type='button';button.className='sound-toggle';button.dataset.soundToggle='';button.addEventListener('click',()=>this.setEnabled(!this.preference.enabled));host.append(button);};
  const nav=document.querySelector('.demo-departments')||document.querySelector('[aria-label="Demo departments"]')||document.querySelector('.demo-workspace');if(nav)createButton(nav);
  for(const host of [document.querySelector('.watch-transport'),document.querySelector('.office-toolbar')])if(host)createButton(host);
  const settings=document.getElementById('watch-settings');if(settings){const label=document.createElement('label');label.className='sound-volume';label.textContent='Sound volume ';const input=document.createElement('input');input.type='range';input.min='0';input.max='100';input.value=String(this.preference.volume*100);input.dataset.soundVolume='';input.addEventListener('input',()=>{this.preference.volume=Number(input.value)/100;this.applyPreference();});label.append(input);settings.append(label);}
  const old=document.getElementById('office-sound') as HTMLInputElement|null;if(old)old.addEventListener('change',()=>this.setEnabled(old.checked));
 }
 private sync(){
  for(const button of document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]')){
   if(button.dataset.enabled!==String(this.preference.enabled)){button.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4 6 8H3v8h3l5 4V4Z"/>'+ (this.preference.enabled?'<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';}
   button.setAttribute('aria-label',this.preference.enabled?'Mute sound':'Unmute sound');button.title=this.preference.enabled?(this.unavailable?'Sound unavailable in this browser. Mute sound.':this.context?.state==='running'?'Mute sound':'Sound on · starts with your next interaction'):'Unmute sound';button.dataset.enabled=String(this.preference.enabled);
  }
  const old=document.getElementById('office-sound') as HTMLInputElement|null;if(old)old.checked=this.preference.enabled;
  for(const input of document.querySelectorAll<HTMLInputElement>('[data-sound-volume]'))input.value=String(this.preference.volume*100);this.syncDiagnostics();
 }
 private syncDiagnostics(){document.documentElement.dataset.soundState=this.disposed?'closed':!this.preference.enabled?'muted':this.unavailable?'unavailable':this.context?.state==='running'?'running':'waiting';document.documentElement.dataset.soundVoices=String(this.voices.size);}
 dispose(){this.disposed=true;this.cancelDownloads();this.epoch++;this.stopAll();this.loops.clear();this.buffers.clear();this.bytes=0;for(const remove of this.listeners)remove();this.listeners=[];void this.context?.close().catch(()=>{});this.sync();}
}
export function initializeSound(){const host=window as AudioHost;return host[audioSymbol]??=new DemoSound();}
