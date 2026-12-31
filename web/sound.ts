import {audioPolicy,soundById,soundEffects,type SoundId,type SoundGroup} from './sound-catalog.ts';
import {SoundAdmission,readSoundPreference,soundPreferenceKey,type SoundPreference} from './sound-policy.ts';
import {releaseAsset} from './release-assets.ts';

interface Voice {source:AudioBufferSourceNode;gain:GainNode;panner?:StereoPannerNode;loop:boolean;id:SoundId;scope:string}
interface QueuedCue {id:SoundId;scope:string;count:number;buffer?:AudioBuffer}
const audioSymbol=Symbol.for('slopbuzz.audio.v1');
type AudioHost=Window&{[audioSymbol]?:DemoSound};
export function soundCue(id:SoundId,key?:string,scope='demo'){if(typeof window!=='undefined')void (window as AudioHost)[audioSymbol]?.play(id,key,scope);}
export function soundLoop(id:SoundId|undefined,scope:string){if(typeof window!=='undefined')(window as AudioHost)[audioSymbol]?.loop(id,scope);}
export function stopSoundScope(scope:string){if(typeof window!=='undefined')(window as AudioHost)[audioSymbol]?.stopScope(scope);}
export function finishSoundScope(scope:string){if(typeof window!=='undefined')(window as AudioHost)[audioSymbol]?.finishScope(scope);}
export function demoSound(){return (window as AudioHost)[audioSymbol]!;}

/** One context and one bounded mixer for all retained demo surfaces. */
export class DemoSound {
 preference:SoundPreference;private context?:AudioContext;private master?:GainNode;private mix?:DynamicsCompressorNode;
 private admission=new SoundAdmission();private voices=new Set<Voice>();private buffers=new Map<SoundId,AudioBuffer>();private pending=new Map<SoundId,Promise<AudioBuffer|undefined>>();
 private loaders=0;private waiting:{id:SoundId;resume:()=>void}[]=[];private bytes=0;private epoch=0;private scopes=new Map<string,number>();private paused=false;private disposed=false;private unavailable=false;
 // Count repeated cues instead of allocating a node or closure for each queued award.
 private queued=new Map<string,QueuedCue>();private lastStart=new Map<SoundId,number>();private drainTimer?:ReturnType<typeof setTimeout>;
 private downloads=new Set<AbortController>();private downloadGeneration=0;private leaving=false;
 private loops=new Map<string,SoundId>();private loopStarting=new Set<string>();private listeners:(()=>void)[]=[];
 private scopeMix=new Map<string,{level:number;pan:number}>();
 private run?:{id:string;scored:boolean;active:boolean};
 private readonly runScopes=new Set(['production','output','companions','recognition','ui','flight','heist','race','office-completion']);
 constructor(){
  let stored:string|null=null;try{stored=localStorage.getItem(soundPreferenceKey);}catch{}this.preference=readSoundPreference(stored);
  const listen=(target:EventTarget,name:string,fn:EventListener)=>{target.addEventListener(name,fn);this.listeners.push(()=>target.removeEventListener(name,fn));};
  const activate=(event:Event)=>{if(event.isTrusted&&this.visible()&&this.preference.enabled)void this.unlock();};
  listen(document,'pointerdown',activate);listen(document,'keydown',activate);
  const activity=(event?:Event)=>{const away=!this.eligible();if(away||event&&['site-page-change','demo-desk-change','score-dialog-change'].includes(event.type)){this.epoch++;this.stopAll();}if(away)void this.context?.suspend().catch(()=>{});else if(this.context?.state==='suspended')void this.context.resume().then(()=>{this.drain();this.refreshLoops();}).catch(()=>{});else this.refreshLoops();this.sync();};
  for(const name of ['visibilitychange','site-page-change','demo-desk-change','score-dialog-change','live-audio-change'])listen(document,name,activity);
  for(const name of ['blur','focus'])listen(window,name,activity);
  listen(window,'pageshow',()=>{this.leaving=false;activity();});
  // WebKit may tear down fetch access before pagehide reaches this document.
  listen(window,'beforeunload',()=>{this.leaving=true;this.cancelDownloads();this.epoch++;this.stopAll();});
  listen(window,'storage',event=>{if((event as StorageEvent).key===soundPreferenceKey){this.preference=readSoundPreference((event as StorageEvent).newValue);this.applyPreference(false);}});
  listen(window,'pagehide',event=>{this.cancelDownloads();if((event as PageTransitionEvent).persisted){this.epoch++;this.stopAll();void this.context?.suspend().catch(()=>{});}else this.dispose();});
  this.controls();this.sync();
 }
 private visible(){return !document.hidden&&document.hasFocus()&&document.body.dataset.sitePage==='demo';}
 private eligible(){return document.body.dataset.liveAudio!=='false'&&!this.disposed&&!this.leaving&&this.visible()&&this.preference.enabled&&this.preference.volume>0;}
 private sceneEligible(scope:string){
  if(scope==='firing')return !!document.querySelector('#tablet-fired[open]');
  if(this.runScopes.has(scope)&&this.run&&(!this.run.scored||!this.run.active))return false;
  if(scope==='run-completion')return !!this.run?.scored&&['observe','facilities'].includes(document.body.dataset.desk||'')&&!document.querySelector('dialog[open]:not(#office-fullscreen):not(#office-modal)');
  if(scope==='ui')return true;
  if(scope.startsWith('feline')&&!['observe','facilities'].includes(document.body.dataset.desk||''))return false;
  if(scope.startsWith('putting')&&!['observe','facilities'].includes(document.body.dataset.desk||''))return false;
  if(scope.startsWith('custodial')&&!['observe','facilities'].includes(document.body.dataset.desk||''))return false;
  if([...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].some(dialog=>!['office-fullscreen','office-modal'].includes(dialog.id)))return false;
  if(['production','output','companions'].includes(scope)&&document.body.dataset.desk!=='observe'&&!(document.body.dataset.desk==='facilities'&&document.querySelector('#office-experience[data-tour-mode="live"]:not([hidden])')))return false;
  if(scope==='office-completion'&&!['observe','facilities'].includes(document.body.dataset.desk||''))return false;
  if(['flight','heist','race'].includes(scope))return [...document.querySelectorAll<HTMLElement>('.'+(scope==='flight'?'flight':scope==='heist'?'heist':'race')+'-panel')].some(panel=>!panel.hidden&&panel.getClientRects().length>0);
  return true;
 }
 private async unlock(){
  if(!this.eligible())return;
  try{
   if(!this.context){this.context=new AudioContext({latencyHint:'interactive'});this.master=this.context.createGain();this.mix=this.context.createDynamicsCompressor();this.mix.threshold.value=-12;this.mix.knee.value=12;this.mix.ratio.value=8;this.mix.attack.value=.003;this.mix.release.value=.12;this.master.gain.value=this.preference.volume;this.mix.connect(this.master);this.master.connect(this.context.destination);}
   // Fetch during the interaction; resume may settle after navigation has begun.
   this.preload(['mandate-authorized','mandate-paused','mandate-resumed','mandate-stopped','mandate-completed','output-number','output-fizz','output-buzz','output-fizzbuzz']);
   this.preloadGroup('recognition');
   await this.context.resume();this.unavailable=false;this.sync();this.drain();this.refreshLoops();
  }catch{this.unavailable=true;this.sync();}
 }
 private async buffer(id:SoundId,priority=false):Promise<AudioBuffer|undefined>{
  const cached=this.buffers.get(id);if(cached){this.buffers.delete(id);this.buffers.set(id,cached);return cached;}
  if(this.pending.has(id)){if(priority){const index=this.waiting.findIndex(item=>item.id===id);if(index>0)this.waiting.unshift(this.waiting.splice(index,1)[0]);}return this.pending.get(id);}
  if(!this.context||this.disposed)return;
  const generation=this.downloadGeneration;
  const task=(async()=>{
   if(this.loaders>=3)await new Promise<void>(resume=>{const item={id,resume};if(priority)this.waiting.unshift(item);else this.waiting.push(item);});this.loaders++;
   const controller=new AbortController();let timeout:ReturnType<typeof setTimeout>|undefined;
   try{
    if(this.disposed||this.leaving||generation!==this.downloadGeneration)return;
    // A cold public download can outlast eight seconds even after headers arrive.
    this.downloads.add(controller);timeout=setTimeout(()=>controller.abort(),30000);
    const response=await fetch(releaseAsset('sounds/'+soundById.get(id)!.file),{signal:controller.signal});if(!response.ok)return;
    const bytes=await response.arrayBuffer();if(bytes.byteLength>(id==='tablet-fired-loop'?1024:512)*1024)return;
    const buffer=await this.context!.decodeAudioData(bytes);if(this.disposed||generation!==this.downloadGeneration)return;
    const size=buffer.length*buffer.numberOfChannels*4;
    while(this.bytes+size>audioPolicy.maxBufferBytes&&this.buffers.size){const oldest=this.buffers.keys().next().value!;const old=this.buffers.get(oldest)!;this.bytes-=old.length*old.numberOfChannels*4;this.buffers.delete(oldest);}
    if(size<=audioPolicy.maxBufferBytes){this.buffers.set(id,buffer);this.bytes+=size;}return buffer;
   }catch{
    // WebKit can cancel navigation requests before pagehide. Retire their queued
    // preloads too, rather than fetching again against the departing document.
    // Our own per-file deadline must not retire unrelated queued sounds.
    if(!controller.signal.aborted&&generation===this.downloadGeneration)this.cancelDownloads();return undefined;
   }finally{clearTimeout(timeout);this.downloads.delete(controller);this.loaders--;this.waiting.shift()?.resume();}
  })();this.pending.set(id,task);try{return await task;}finally{this.pending.delete(id);}
 }
 private cancelDownloads(){this.downloadGeneration++;for(const controller of this.downloads)controller.abort();}
 preload(ids:readonly SoundId[]){if(!this.eligible()||!this.context)return;for(const id of ids)void this.buffer(id);}
 preloadGroup(group:SoundGroup){this.preload(soundEffects.filter(s=>s.group===group).map(s=>s.id));}
 async play(id:SoundId,key?:string,scope='demo',loop=false){
  const effect=soundById.get(id)!;const at=performance.now(),epoch=this.epoch,generation=this.scopes.get(scope)||0;
  const eligible=this.eligible()&&this.sceneEligible(scope)&&this.context?.state==='running'&&(!this.paused||scope==='ui');
  if(!this.admission.admit(effect,at,key,!!eligible))return;
  if(!loop){
   const queueKey=scope+'\0'+id,queued=this.queued.get(queueKey);
   if(queued){queued.count++;this.drain();return;}
   const cue:QueuedCue={id,scope,count:1};this.queued.set(queueKey,cue);this.syncDiagnostics();
   const buffer=await this.buffer(id,true);
   if(this.queued.get(queueKey)!==cue)return;
   if(!buffer){this.queued.delete(queueKey);this.syncDiagnostics();return;}
   cue.buffer=buffer;this.drain();return;
  }
  const buffer=await this.buffer(id,true);
  if(!buffer||epoch!==this.epoch||generation!==(this.scopes.get(scope)||0)||!this.eligible()||!this.sceneEligible(scope)||this.paused||this.context?.state!=='running'||this.loops.get(scope)!==id)return;
  for(const voice of [...this.voices])if(voice.loop&&voice.scope===scope)this.stopVoice(voice);
  const loops=[...this.voices].filter(v=>v.loop);if(loops.length>=audioPolicy.maxLoops)this.stopVoice(loops[0]);
  this.startVoice(id,scope,buffer,true,this.context.currentTime);
 }
 private drain(){
  clearTimeout(this.drainTimer);this.drainTimer=undefined;
  if(!this.eligible()||this.context?.state!=='running')return;
  const now=this.context.currentTime;let next=Infinity;
  for(const [key,cue]of [...this.queued]){
   if(!this.sceneEligible(cue.scope)){this.queued.delete(key);continue;}
   // Reserve bounded space for the office bed, robot motor and pest movement.
   if([...this.voices].filter(voice=>!voice.loop).length>=audioPolicy.maxVoices-audioPolicy.maxLoops)break;
   if(!cue.buffer||this.paused&&cue.scope!=='ui')continue;
   const when=Math.max(now,(this.lastStart.get(cue.id)??-Infinity)+audioPolicy.retriggerGapMs/1000);
   if(when>now+.02){next=Math.min(next,when);continue;}
   this.queued.delete(key);if(--cue.count)this.queued.set(key,cue);
   this.lastStart.set(cue.id,when);this.startVoice(cue.id,cue.scope,cue.buffer,false,when);
   if(cue.count)next=Math.min(next,when+audioPolicy.retriggerGapMs/1000);
  }
  if(Number.isFinite(next)&&[...this.voices].filter(voice=>!voice.loop).length<audioPolicy.maxVoices-audioPolicy.maxLoops)this.drainTimer=setTimeout(()=>this.drain(),Math.max(1,(next-now-.02)*1000));
  this.syncDiagnostics();
 }
 private startVoice(id:SoundId,scope:string,buffer:AudioBuffer,loop:boolean,when:number){
  const effect=soundById.get(id)!;
  let started:Voice|undefined;
  try{
  const source=this.context!.createBufferSource(),gain=this.context!.createGain(),mix=this.scopeMix.get(scope),panner=this.context!.createStereoPanner?.();source.buffer=buffer;source.loop=loop;gain.gain.value=effect.gain*(mix?.level??1);
  source.connect(gain);if(panner){panner.pan.value=mix?.pan??0;gain.connect(panner);panner.connect(this.mix!);}else gain.connect(this.mix!);
  const voice:Voice={source,gain,panner,loop,id,scope};started=voice;this.voices.add(voice);
  source.onended=()=>{source.disconnect();gain.disconnect();panner?.disconnect();this.voices.delete(voice);document.dispatchEvent(new CustomEvent('sound-ended',{detail:{id,scope,loop,interrupted:false}}));this.drain();this.syncDiagnostics();};
  source.start(when);this.syncDiagnostics();document.dispatchEvent(new CustomEvent('sound-played',{detail:{id,scope,loop,when}}));
  }catch{if(started)this.stopVoice(started);}
 }
 loop(id:SoundId|undefined,scope:string){
  if(this.loops.get(scope)===id)return;
  for(const voice of [...this.voices])if(voice.loop&&voice.scope===scope)this.stopVoice(voice);
  if(id)this.loops.set(scope,id);else this.loops.delete(scope);this.refreshLoops();
 }
 private refreshLoops(){
  if(!this.eligible()||this.paused||this.context?.state!=='running')return;
  for(const [scope,id]of [...this.loops].filter(([scope])=>this.sceneEligible(scope)).slice(-audioPolicy.maxLoops)){
   if(this.loopStarting.has(scope)||[...this.voices].some(v=>v.loop&&v.id===id&&v.scope===scope))continue;
   const epoch=this.epoch;this.loopStarting.add(scope);void this.play(id,undefined,scope,true).finally(()=>{this.loopStarting.delete(scope);if(epoch!==this.epoch||this.loops.get(scope)!==id)this.refreshLoops();});
  }
 }
 mixScope(scope:string,level:number,pan=0){const mix={level:Math.max(0,Math.min(1,level)),pan:Math.max(-1,Math.min(1,pan))};this.scopeMix.set(scope,mix);for(const v of this.voices)if(v.scope===scope){v.gain.gain.setValueAtTime(soundById.get(v.id)!.gain*mix.level,this.context!.currentTime);v.panner?.pan.setValueAtTime(mix.pan,this.context!.currentTime);}}
 finishScope(scope:string){this.loop(undefined,scope);}
 stopScope(scope:string){this.scopes.set(scope,(this.scopes.get(scope)||0)+1);this.loops.delete(scope);for(const [key,cue]of this.queued)if(cue.scope===scope)this.queued.delete(key);for(const voice of [...this.voices])if(voice.scope===scope)this.stopVoice(voice);this.drain();}
 private stopVoice(voice:Voice){voice.source.onended=null;try{voice.source.stop();}catch{}voice.source.disconnect();voice.gain.disconnect();voice.panner?.disconnect();this.voices.delete(voice);document.dispatchEvent(new CustomEvent('sound-ended',{detail:{id:voice.id,scope:voice.scope,loop:voice.loop,interrupted:true}}));this.syncDiagnostics();}
 private stopAll(){clearTimeout(this.drainTimer);this.drainTimer=undefined;this.queued.clear();this.lastStart.clear();for(const voice of [...this.voices])this.stopVoice(voice);this.syncDiagnostics();}
 setPaused(value:boolean){if(this.paused===value)return;this.paused=value;this.epoch++;this.stopAll();if(!value)this.refreshLoops();}
 stop(){this.epoch++;this.stopAll();this.loops.clear();}
 /** A terminated run cannot be revived by a late snapshot or decoded sound. */
 setRun(id:string,scored:boolean,active:boolean){
  if(this.run?.id!==id){this.stopRun();this.run={id,scored,active:scored&&active};return;}
  const ending=this.run.active&&(!scored||!active);this.run.scored=scored;
  if(ending)this.stopRun();
 }
 stopRun(){if(this.run)this.run.active=false;for(const scope of this.runScopes)this.stopScope(scope);this.stopScope('run-completion');}
 begin(){this.stop();this.scopes.clear();this.admission.reset();this.paused=false;}
 setEnabled(enabled:boolean){this.preference.enabled=enabled;this.applyPreference();if(enabled)void this.unlock();}
 private applyPreference(save=true){
  if(save)try{localStorage.setItem(soundPreferenceKey,JSON.stringify(this.preference));}catch{}
  if(this.master&&this.context)this.master.gain.setValueAtTime(this.preference.volume,this.context.currentTime);
  if(!this.preference.enabled||!this.preference.volume){this.epoch++;this.stopAll();void this.context?.suspend().catch(()=>{});}else if(this.context&&this.eligible())void this.context.resume().then(()=>{this.drain();this.refreshLoops();}).catch(()=>{});this.sync();
 }
 private controls(){
  const createButton=(host:Element)=>{const button=document.createElement('button');button.type='button';button.className='sound-toggle';button.dataset.soundToggle='';button.addEventListener('click',()=>this.setEnabled(!this.preference.enabled));host.append(button);};
  const nav=document.querySelector('.demo-departments')||document.querySelector('[aria-label="Demo departments"]')||document.querySelector('.demo-workspace');if(nav)createButton(nav);
  for(const host of [document.querySelector('.watch-transport'),document.querySelector('.office-toolbar')])if(host){const group=document.createElement('span');group.className='demo-activity-controls';group.setAttribute('role','group');group.setAttribute('aria-label','Sound and office activities');host.append(group);createButton(group);}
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
 private syncDiagnostics(){document.documentElement.dataset.soundState=this.disposed?'closed':!this.preference.enabled?'muted':this.unavailable?'unavailable':this.context?.state==='running'?'running':'waiting';document.documentElement.dataset.soundVoices=String(this.voices.size);document.documentElement.dataset.soundQueued=String([...this.queued.values()].reduce((count,cue)=>count+cue.count,0));}
 dispose(){this.disposed=true;this.cancelDownloads();this.epoch++;this.stopAll();this.loops.clear();this.buffers.clear();this.bytes=0;for(const remove of this.listeners)remove();this.listeners=[];void this.context?.close().catch(()=>{});this.sync();}
}
export function initializeSound(){const host=window as AudioHost;return host[audioSymbol]??=new DemoSound();}
