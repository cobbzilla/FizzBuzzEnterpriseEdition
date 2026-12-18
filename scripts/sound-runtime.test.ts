import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DemoSound,initializeSound} from '../web/sound.ts';
import {soundById,soundEffects,audioPolicy,type SoundId} from '../web/sound-catalog.ts';

/** Exercise lifecycle/cancellation against an instrumented audio device, without launching a browser. */
async function harness(run:(h:{audio:DemoSound;document:EventTarget&{hidden:boolean;body:{dataset:Record<string,string>};documentElement:{dataset:Record<string,string>}};contexts:Device[];played:string[];requests:{id:string;signal:AbortSignal}[];advance(ms:number):void;hold(id:SoundId):()=>void;fail(id:SoundId):()=>void;settle():Promise<void>})=>Promise<void>){
 const originals=new Map<string,PropertyDescriptor|undefined>();let time=0;
 let timerId=0;const timers=new Map<number,{at:number;run:()=>void}>();
 const set=(name:string,value:unknown)=>{originals.set(name,Object.getOwnPropertyDescriptor(globalThis,name));Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});};
 const doc=Object.assign(new EventTarget(),{hidden:false,body:{dataset:{sitePage:'demo',desk:'observe'} as Record<string,string>},documentElement:{dataset:{} as Record<string,string>},hasFocus:()=>true,querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null});
 const host=new EventTarget(),stored=new Map<string,string>(),contexts:Device[]=[],played:string[]=[],holds=new Map<string,Promise<void>>();
 const requests:{id:string;signal:AbortSignal}[]=[];
 class Context extends Device {constructor(){super();contexts.push(this);}}
 set('window',host);set('document',doc);set('localStorage',{getItem:(key:string)=>stored.get(key)||null,setItem:(key:string,value:string)=>stored.set(key,value)});set('performance',{now:()=>time});set('AudioContext',Context);
 set('setTimeout',(run:()=>void,delay=0)=>{timers.set(++timerId,{at:time+delay,run});return timerId;});set('clearTimeout',(id:number)=>timers.delete(id));
 const advance=(ms:number)=>{
  const end=time+ms;let turns=0;
  for(;;){
   const next=Math.min(...[...timers.values()].map(timer=>timer.at),...contexts.flatMap(context=>context.sources.map(source=>source.endAt*1000)));
   if(next>end)break;if(++turns>10000)throw Error('Instrumented audio clock failed to advance');
   time=Math.max(time,next);for(const context of contexts)context.currentTime=time/1000;
   for(const [id,timer]of [...timers])if(timer.at<=time){timers.delete(id);timer.run();}
   for(const context of contexts)for(const source of [...context.sources])if(source.endAt<=time/1000+1e-9)source.finish();
  }
  time=end;for(const context of contexts)context.currentTime=time/1000;
 };
 set('fetch',async(input:URL,{signal}:{signal:AbortSignal})=>{
  const id=soundEffects.find(effect=>input.pathname.endsWith('/'+effect.file))!.id;requests.push({id,signal});signal.throwIfAborted();
  let abort:()=>void=()=>{};
  try{await Promise.race([holds.get(id),new Promise<never>((_,reject)=>{abort=()=>reject(signal.reason);signal.addEventListener('abort',abort,{once:true});})]);}finally{signal.removeEventListener('abort',abort);}
  const body=new ArrayBuffer(4);new DataView(body).setFloat32(0,soundById.get(id as SoundId)!.duration);return new Response(body);
 });
 doc.addEventListener('sound-played',event=>played.push((event as CustomEvent).detail.id));
 const audio=initializeSound();const settle=async()=>{for(let i=0;i<4;i++)await new Promise<void>(resolve=>setImmediate(resolve));};
 try{audio.setEnabled(true);await settle();await run({audio,document:doc,contexts,played,requests,advance,hold(id){let release!:()=>void;holds.set(id,new Promise<void>(resolve=>{release=resolve;}));return release;},fail(id){let reject!:(reason:Error)=>void;holds.set(id,new Promise<void>((_,fail)=>{reject=fail;}));return ()=>{holds.delete(id);reject(new TypeError('Load failed'));};},settle});}
 finally{audio.dispose();await settle();for(const [name,descriptor]of originals){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else Reflect.deleteProperty(globalThis,name);}}
}
class Device {
 state='suspended';currentTime=0;destination={};sources:Source[]=[];
 resume(){this.state='running';return Promise.resolve();}suspend(){this.state='suspended';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}
 createGain(){return {gain:{value:1,setValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}};}
 createDynamicsCompressor(){return {threshold:{value:0},knee:{value:0},ratio:{value:0},attack:{value:0},release:{value:0},connect(){}};}
 createBufferSource(){const source=new Source();this.sources.push(source);return source;}
 decodeAudioData(bytes:ArrayBuffer){const duration=new DataView(bytes).getFloat32(0);return Promise.resolve({length:Math.round(duration*48000),numberOfChannels:1,duration});}
}
class Source {buffer?:{duration:number};loop=false;onended:(()=>void)|null=null;started=false;stopped=false;ended=false;startTime=0;connect(){}disconnect(){}start(when=0){this.started=true;this.startTime=when;}get endAt(){return this.started&&!this.ended&&!this.loop?this.startTime+this.buffer!.duration:Infinity;}finish(){this.ended=true;this.onended?.();}stop(){this.stopped=true;this.finish();}}

test('text-only execution admits no production, output, score or mandate sounds',()=>harness(async h=>{
 h.audio.setRun('text',false,true);for(const [id,scope]of [['output-fizz','output'],['points-banked','recognition'],['mandate-authorized','ui'],['approval-stamp','production']] as const)await h.audio.play(id as SoundId,'text:'+id,scope);
 h.advance(10000);assert.deepEqual(h.played,[]);assert.equal(h.document.documentElement.dataset.soundQueued,'0');
}));
test('Stop cancels overlapping voices, queue and late decoding; an old snapshot cannot restart them',()=>harness(async h=>{
 h.audio.setRun('office',true,true);for(let i=0;i<20;i++)await h.audio.play('points-banked','point:'+i,'recognition');const release=h.hold('heist-caught'),late=h.audio.play('heist-caught','late-catch','recognition');await h.settle();
 h.audio.stopRun();assert.equal(h.document.documentElement.dataset.soundQueued,'0');assert.equal(h.document.documentElement.dataset.soundVoices,'0');const count=h.played.length;
 h.audio.setRun('office',true,true);release();await late;await h.audio.play('points-banked','late-point','recognition');h.advance(10000);assert.equal(h.played.length,count);
 h.audio.setRun('next-office',true,true);await h.audio.play('points-banked','new-point','recognition');assert.equal(h.played.length,count+1);
}));
test('run completion clears stale awards while an explicit practice sound remains usable',()=>harness(async h=>{
 h.audio.setRun('office',true,true);for(let i=0;i<20;i++)await h.audio.play('points-banked','point:'+i,'recognition');h.audio.setRun('office',true,false);const count=h.played.length;h.advance(10000);assert.equal(h.played.length,count);
 await h.audio.play('mandate-completed','finish','run-completion');await h.audio.play('robot-start','practice','custodial-effects');assert.deepEqual(h.played.slice(-2),['mandate-completed','robot-start']);
 h.audio.setRun('office',true,false);h.audio.setRun('office',true,false);h.advance(5000);assert(h.contexts[0].sources.slice(-2).every(s=>s.ended&&!s.stopped));
}));

test('one shared context starts a loop, mute stops it immediately and unmute resumes only the current loop',()=>harness(async h=>{
 assert.equal(initializeSound(),h.audio);assert.equal(h.contexts.length,1);
 h.audio.loop('office-footsteps-loop','walking');await h.settle();assert.deepEqual(h.played,['office-footsteps-loop']);
 h.audio.setEnabled(false);assert.equal(h.document.documentElement.dataset.soundVoices,'0');assert(h.contexts[0].sources.every(s=>s.stopped));
 h.audio.setEnabled(true);await h.settle();assert.deepEqual(h.played,['office-footsteps-loop','office-footsteps-loop']);
 h.audio.stopScope('walking');assert.equal(h.document.documentElement.dataset.soundVoices,'0');
}));
test('muting or replacing an activity invalidates its in-flight download',()=>harness(async h=>{
 const release=h.hold('prop-coffee-pour');const playing=h.audio.play('prop-coffee-pour','late','tour');await h.settle();h.audio.setEnabled(false);release();await playing;assert.deepEqual(h.played,[]);
 h.audio.setEnabled(true);await h.settle();const nextRelease=h.hold('prop-whiteboard-scribble'),next=h.audio.play('prop-whiteboard-scribble','replacement','tour');await h.settle();h.audio.begin();nextRelease();await next;assert.deepEqual(h.played,[]);
}));
test('an uncached recording still plays in full when its download takes more than 350 ms',()=>harness(async h=>{
 const release=h.hold('prop-coffee-pour'),pending=h.audio.play('prop-coffee-pour','delayed','tour');await h.settle();h.advance(700);release();await pending;assert.deepEqual(h.played,['prop-coffee-pour']);
 h.advance(1000);assert(h.contexts[0].sources[0].ended);assert.equal(h.contexts[0].sources[0].stopped,false);
}));
test('a slow cold download survives the former eight-second deadline and completes naturally',()=>harness(async h=>{
 const release=h.hold('prop-coffee-pour'),pending=h.audio.play('prop-coffee-pour','cold','tour');await h.settle();h.advance(9000);await h.settle();
 assert.equal(h.document.documentElement.dataset.soundQueued,'1');assert.equal(h.requests.at(-1)!.signal.aborted,false);release();await pending;h.advance(2000);
 assert.deepEqual(h.played,['prop-coffee-pour']);assert(h.contexts[0].sources.every(s=>s.ended&&!s.stopped));
}));
test('expired preload deadlines release their slots without discarding unrelated waiting sounds',()=>harness(async h=>{
 const ids:SoundId[]=['prop-coffee-pour','prop-whiteboard-scribble','prop-gavel-tap','heist-caught','flight-land'];
 for(const id of ids.slice(0,3))h.hold(id);h.requests.length=0;h.audio.preload(ids);await h.settle();
 const pending=h.audio.play('flight-land','after-timeouts','office-completion');h.advance(30000);await h.settle();await pending;h.advance(5000);
 assert.equal(h.requests.length,5);assert(h.requests.slice(0,3).every(r=>r.signal.aborted));assert(h.requests.slice(3).every(r=>!r.signal.aborted));
 assert.deepEqual(h.played,['flight-land']);assert(h.contexts[0].sources.every(s=>s.ended&&!s.stopped));
}));
test('requested playback moves ahead of speculative preloads without increasing download concurrency',()=>harness(async h=>{
 const ids:SoundId[]=['prop-coffee-pour','prop-whiteboard-scribble','prop-gavel-tap','heist-caught','flight-land'];
 const releases=ids.slice(0,3).map(id=>h.hold(id));h.requests.length=0;h.audio.preload(ids);await h.settle();
 const pending=h.audio.play('flight-land','priority','office-completion');await h.settle();assert.equal(h.requests.length,3);
 releases[0]();await h.settle();await pending;assert.equal(h.requests[3].id,'flight-land');assert.deepEqual(h.played,['flight-land']);
 releases[1]();releases[2]();await h.settle();
}));
test('pause and hidden-page transitions stop all scene voices without replaying missed events',()=>harness(async h=>{
 await h.audio.play('output-fizz','first','output');h.audio.setPaused(true);assert.equal(h.document.documentElement.dataset.soundVoices,'0');
 await h.audio.play('output-buzz','paused','output');h.audio.setPaused(false);h.advance(1000);await h.audio.play('output-buzz','paused','output');assert.deepEqual(h.played,['output-fizz']);
 h.document.hidden=true;h.document.dispatchEvent(new Event('visibilitychange'));await h.audio.play('badge-unlocked','hidden','recognition');
 h.document.hidden=false;h.document.dispatchEvent(new Event('visibilitychange'));await h.settle();await h.audio.play('badge-unlocked','hidden','recognition');assert.deepEqual(h.played,['output-fizz']);
}));
test('rapid awards overlap with distinct attacks and every clip reaches its natural end',()=>harness(async h=>{
 for(let i=0;i<20;i++)await h.audio.play('points-banked','award:'+i,'recognition');
 assert.equal(h.played.length,1);assert.equal(h.document.documentElement.dataset.soundQueued,'19');
 h.advance(300);assert(h.contexts[0].sources.filter(source=>!source.ended).length>1);
 h.advance(2000);assert.equal(h.played.length,20);assert.equal(h.document.documentElement.dataset.soundQueued,'0');assert.equal(h.document.documentElement.dataset.soundVoices,'0');
 const sources=h.contexts[0].sources;assert(sources.every(source=>source.ended&&!source.stopped));
 for(let i=1;i<sources.length;i++)assert(sources[i].startTime-sources[i-1].startTime>=audioPolicy.retriggerGapMs/1000-1e-9);
}));
test('voice saturation queues all kinds and never steals a playing clip for an award',()=>harness(async h=>{
 const ids=soundEffects.filter(effect=>!effect.loop).slice(0,audioPolicy.maxVoices+8).map(effect=>effect.id);
 for(const id of ids)await h.audio.play(id,id,'ui');await h.audio.play('badge-unlocked','badge','ui');
 assert.equal(Number(h.document.documentElement.dataset.soundVoices),audioPolicy.maxVoices-audioPolicy.maxLoops);assert.equal(Number(h.document.documentElement.dataset.soundQueued),ids.length+1-(audioPolicy.maxVoices-audioPolicy.maxLoops));
 assert(h.contexts[0].sources.every(source=>!source.stopped));h.advance(10000);
 assert.deepEqual([...h.played].sort(),[...ids,'badge-unlocked'].sort());assert(h.contexts[0].sources.every(source=>source.ended&&!source.stopped));assert.equal(h.document.documentElement.dataset.soundVoices,'0');assert.equal(h.document.documentElement.dataset.soundQueued,'0');
}));
test('reading another department suppresses production but retains direct user feedback',()=>harness(async h=>{
 h.document.body.dataset.desk='evidence';await h.audio.play('printer-line','print','production');await h.audio.play('ui-paper-inspect','inspect','ui');assert.deepEqual(h.played,['ui-paper-inspect']);
}));
test('office, vacuum and pest loops coexist while captures finish naturally',()=>harness(async h=>{
 h.audio.loop('office-footsteps-loop','walking');h.audio.loop('robot-hardfloor-loop','custodial-motor');h.audio.loop('pest-cricket-move-loop','custodial-pest');await h.settle();
 assert.equal(h.contexts[0].sources.filter(s=>s.loop&&!s.stopped).length,3);
 await h.audio.play('pest-cricket-capture','capture:1','custodial');h.audio.loop(undefined,'custodial-pest');
 assert.equal(h.contexts[0].sources.filter(s=>s.loop&&!s.stopped).length,2);
 h.advance(2000);const capture=h.contexts[0].sources.find(s=>!s.loop)!;assert(capture.ended&&!capture.stopped);
 h.audio.setEnabled(false);assert(h.contexts[0].sources.every(s=>s.ended));
}));
test('three independently mixed pests coexist with the motor and office footsteps',()=>harness(async h=>{
 h.audio.loop('office-footsteps-loop','walking');h.audio.loop('robot-hardfloor-loop','custodial-motor');
 for(const [i,species]of ['ant','cricket','silverfish'].entries()){h.audio.loop(`pest-${species}-move-loop` as SoundId,'custodial-pest:'+i);h.audio.mixScope('custodial-pest:'+i,.5,(i-1)/2);}await h.settle();assert.equal(h.contexts[0].sources.filter(s=>s.loop&&!s.stopped).length,5);
 h.audio.stopScope('custodial-pest:1');await h.audio.play('pest-cricket-capture','intake','custodial-effects');h.advance(2000);assert.equal(h.contexts[0].sources.filter(s=>s.loop&&!s.stopped).length,4);assert(h.contexts[0].sources.find(s=>!s.loop)!.ended);
}));
for(const action of ['mute','pause','replacement','scope','stop','hidden'] as const)test(action+' cancels both overlapping voices and queued awards',()=>harness(async h=>{
 for(let i=0;i<20;i++)await h.audio.play('points-banked','cancel:'+i,'recognition');h.advance(100);const played=h.played.length;
 if(action==='mute')h.audio.setEnabled(false);else if(action==='pause')h.audio.setPaused(true);else if(action==='replacement')h.audio.begin();else if(action==='scope')h.audio.stopScope('recognition');else if(action==='stop')h.audio.stop();else{h.document.hidden=true;h.document.dispatchEvent(new Event('visibilitychange'));}
 assert.equal(h.document.documentElement.dataset.soundVoices,'0');assert.equal(h.document.documentElement.dataset.soundQueued,'0');
 h.document.hidden=false;h.audio.setEnabled(true);h.audio.setPaused(false);h.document.dispatchEvent(new Event('visibilitychange'));await h.settle();h.advance(5000);assert.equal(h.played.length,played);
}));
test('normal activity completion stops its loop but preserves every queued and playing celebration',()=>harness(async h=>{
 h.audio.loop('office-footsteps-loop','walking');await h.settle();for(let i=0;i<5;i++)await h.audio.play('points-banked','finish:'+i,'walking');
 const release=h.hold('heist-caught'),pending=h.audio.play('heist-caught','caught','walking');await h.settle();h.audio.finishScope('walking');release();await pending;h.advance(2000);
 assert.equal(h.played.filter(id=>id==='points-banked').length,5);assert(h.played.includes('heist-caught'));assert(h.contexts[0].sources.filter(source=>!source.loop).every(source=>source.ended&&!source.stopped));assert(h.contexts[0].sources.find(source=>source.loop)!.stopped);
}));
test('volume adjustment and fullscreen changes leave sounding clips intact',()=>harness(async h=>{
 await h.audio.play('points-banked','volume','recognition');h.audio.preference.volume=.5;h.audio.setEnabled(true);h.document.dispatchEvent(new Event('office-fullscreen-change'));await h.settle();assert.equal(h.contexts[0].sources[0].stopped,false);h.advance(1000);assert(h.contexts[0].sources[0].ended);
}));
test('resuming an interrupted device drains a cue that finished loading while suspended',()=>harness(async h=>{
 const release=h.hold('prop-coffee-pour'),pending=h.audio.play('prop-coffee-pour','interrupted-device','tour');await h.settle();h.contexts[0].state='suspended';release();await pending;assert.equal(h.document.documentElement.dataset.soundQueued,'1');
 h.audio.setEnabled(true);await h.settle();assert.deepEqual(h.played,['prop-coffee-pour']);h.advance(1000);assert(h.contexts[0].sources[0].ended&&!h.contexts[0].sources[0].stopped);
}));
test('dispose stops sources, closes the device and prevents future playback',()=>harness(async h=>{
 await h.audio.play('output-fizz','fizz','output');h.audio.dispose();assert.equal(h.contexts[0].state,'closed');assert.equal(h.document.documentElement.dataset.soundVoices,'0');h.advance(1000);await h.audio.play('output-buzz','buzz','output');assert.deepEqual(h.played,['output-fizz']);
}));
test('a cancelled navigation request retires queued preloads and a later interaction can fetch again',()=>harness(async h=>{
 const ids:SoundId[]=['prop-coffee-pour','prop-whiteboard-scribble','prop-gavel-tap','heist-caught','flight-land'];
 const fail=h.fail(ids[0]),releaseSecond=h.hold(ids[1]),releaseThird=h.hold(ids[2]);h.requests.length=0;
 h.audio.preload(ids);await h.settle();assert.equal(h.requests.length,3);fail();await h.settle();
 assert.equal(h.requests.length,3,'Cancelled batches must not start more requests against a departing document');assert(h.requests.every(request=>request.signal.aborted));
 releaseSecond();releaseThird();h.audio.preload(ids);await h.settle();assert.equal(h.requests.length,8);await h.audio.play('flight-land','arrival','office-completion');assert.deepEqual(h.played,['flight-land']);
}));
test('navigation aborts active downloads before pagehide and restored pages can load again',()=>harness(async h=>{
 const ids:SoundId[]=['prop-coffee-pour','prop-whiteboard-scribble','prop-gavel-tap','heist-caught'];for(const id of ids.slice(0,3))h.hold(id);h.requests.length=0;
 h.audio.preload(ids);await h.settle();window.dispatchEvent(new Event('beforeunload'));h.audio.preload(['flight-land']);await h.settle();
 assert.equal(h.requests.length,3);assert(h.requests.every(request=>request.signal.aborted));assert.deepEqual(h.played,[]);
 window.dispatchEvent(new Event('pageshow'));await h.settle();await h.audio.play('flight-land','restored','office-completion');assert.deepEqual(h.played,['flight-land']);
 window.dispatchEvent(new Event('pagehide'));assert.equal(h.contexts[0].state,'closed');
}));
test('incident completion remains audible after its panel closes, only in office departments',()=>harness(async h=>{
 await h.audio.play('flight-land','arrival','office-completion');assert.deepEqual(h.played,['flight-land']);
 h.document.body.dataset.desk='evidence';h.advance(1000);await h.audio.play('heist-stamp-returned','return','office-completion');assert.deepEqual(h.played,['flight-land']);
}));
test('a device failure cannot reject business playback or leave a voice behind',()=>harness(async h=>{
 h.contexts[0].createBufferSource=()=>{throw new Error('Audio device disconnected');};
 await assert.doesNotReject(h.audio.play('output-fizz','device-failure','output'));assert.deepEqual(h.played,[]);assert.equal(h.document.documentElement.dataset.soundVoices,'0');
}));
