import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {soundEffects,soundSequences,audioPolicy} from '../web/sound-catalog.ts';
import {wavBytes} from './sound-synthesis.ts';
import {readRecording,renderSound,sourceManifest} from './sound-recordings.ts';
import {recordedEdits,recordingSources} from '../web/sound-recordings.ts';
import {SoundAdmission,readSoundPreference} from '../web/sound-policy.ts';
import {soundById} from '../web/sound-catalog.ts';
import {flightSounds,heistSounds,raceSounds,productionSound,propSounds} from '../web/sound-office-model.ts';
import {FlightCoordinator,planFlight,foldMs,cruiseMs} from '../web/office-flight-model.ts';
import {HeistCoordinator,planHeist} from '../web/office-heist-model.ts';
import {RaceCoordinator,planRace} from '../web/office-race-model.ts';
import {metadata} from './b2-support.ts';

test('all 100 WAVs match the manifest, decode as PCM, have signal and obey the pack budget',async()=>{
 const manifest=JSON.parse(await readFile('sound-effects/manifest.json','utf8'));
 assert.equal(soundEffects.length,100);assert.equal(new Set(soundEffects.map(s=>s.id)).size,100);
 let total=0;const hashes=new Set<string>();
 for(const effect of soundEffects){
  const bytes=await readFile('sound-effects/'+effect.file),entry=manifest.effects.find((e:{id:string})=>e.id===effect.id);
  assert.equal(bytes.toString('ascii',0,4),'RIFF',effect.id);assert.equal(bytes.readUInt32LE(4),bytes.length-8);
  assert.equal(bytes.toString('ascii',8,16),'WAVEfmt ');assert.equal(bytes.readUInt16LE(20),1);assert.equal(bytes.readUInt16LE(22),1);assert.equal(bytes.readUInt32LE(24),48000);assert.equal(bytes.readUInt16LE(34),16);
  assert.equal(bytes.readUInt32LE(40),bytes.length-44);assert.equal((bytes.length-44)/96000,effect.duration);
  assert(bytes.length<=512*1024,effect.id+' must fit the runtime download limit');
  let peak=0,energy=0;for(let i=44;i<bytes.length;i+=2){const value=bytes.readInt16LE(i)/32768;peak=Math.max(peak,Math.abs(value));energy+=value*value;}
  assert(peak>.1&&peak<=.501,effect.id+' headroom');assert(Math.sqrt(energy/((bytes.length-44)/2))>.008,effect.id+' audible signal');
  assert.equal(bytes.readInt16LE(44),0);assert.equal(bytes.readInt16LE(bytes.length-2),0);
  assert.equal(bytes.readUInt32LE(28),96000);assert.equal(bytes.length,entry.bytes);
  const hash=createHash('sha256').update(bytes).digest('hex');assert.equal(hash,entry.sha256);assert(!hashes.has(hash),effect.id+' must have its own recording');hashes.add(hash);total+=bytes.length;
 }
 assert.equal(total,manifest.totalBytes);assert(total<=audioPolicy.maxPackBytes);
});
test('every recorded edit and synthesis recipe reproduces the shipped WAV, and preview sequences reference real files',async()=>{
 for(const effect of soundEffects){const rendered=wavBytes(renderSound(effect));assert.deepEqual(rendered,wavBytes(renderSound(effect)),effect.id);assert.deepEqual(rendered,await readFile('sound-effects/'+effect.file),effect.id+' shipped waveform');}
 const ids=new Set(soundEffects.map(s=>s.id));for(const sequence of Object.values(soundSequences))for(const id of sequence)assert(ids.has(id));
});
test('all recorded edits have pinned, verified CC0 source waveforms and published provenance',async()=>{
 const manifest=JSON.parse(await readFile('sound-effects/manifest.json','utf8'));
 const published=JSON.parse(await readFile('sound-effects/sources.json','utf8'));
 assert.equal(manifest.designRevision,4);assert.equal(Object.keys(recordedEdits).length,26);
 assert.deepEqual(published.sources,sourceManifest.sources);assert.deepEqual(published.edits,recordedEdits);
 const used=new Set();
 for(const effect of soundEffects){
  const edit=recordedEdits[effect.id],entry=manifest.effects.find((entry:{id:string})=>entry.id===effect.id);
  assert.equal(entry.rendering,edit?'recorded':'synthesized');assert.deepEqual(entry.recordingEdit,edit);
  if(edit)for(const layer of edit.layers){used.add(layer.source);assert(readRecording(layer.source).length>0);}
 }
 assert.equal(used.size,10);
 for(const source of sourceManifest.sources){assert.equal(source.license,'CC0-1.0');assert.equal(source.url,recordingSources[source.id].url);assert.match(source.downloadSha256,/^[a-f0-9]{64}$/);assert.equal(readRecording(source.id).length/48000,source.sourceExcerpt.duration);}
});
test('wheel and aircraft audio preserve the actual recording waveforms at their original speed',()=>{
 for(const id of ['race-casters-loop','flight-launch','flight-glide-loop','flight-holding-loop','flight-land'] as const){
  const effect=soundById.get(id)!,edit=recordedEdits[id]!,layer=edit.layers[0],source=readRecording(layer.source),rendered=renderSound(effect);
  let product=0,sourceEnergy=0,renderedEnergy=0;
  // Compare half a second clear of trim fades and the loop seam. Gain may differ.
  for(let i=4800;i<28800;i++){const a=source[Math.round(layer.start*48000)+i],b=rendered[i];product+=a*b;sourceEnergy+=a*a;renderedEnergy+=b*b;}
  assert(product/Math.sqrt(sourceEnergy*renderedEnergy)>.99999,id+' must use the source waveform, not a synthesized approximation');
 }
});

for(const invalid of [null,'','invalid','{}','null','{"enabled":true,"volume":-1}','{"enabled":false,"volume":2}','{"enabled":"false","volume":0.5}'])test('missing or damaged preference defaults on: '+invalid,()=>assert.deepEqual(readSoundPreference(invalid),{enabled:true,volume:.35}));
test('saved mute and zero volume survive independently',()=>{assert.deepEqual(readSoundPreference('{"enabled":false,"volume":0.6}'),{enabled:false,volume:.6});assert.deepEqual(readSoundPreference('{"enabled":true,"volume":0}'),{enabled:true,volume:0});});
test('muted or hidden events are consumed and cannot play upon unmute',()=>{const policy=new SoundAdmission(),effect=soundById.get('badge-unlocked')!;assert.equal(policy.admit(effect,0,'earned',false),false);assert.equal(policy.admit(effect,1000,'earned',true),false);assert.equal(policy.admit(effect,1000,'new',true),true);});
test('routine sounds share a four-per-second limit across departments',()=>{const policy=new SoundAdmission();for(let i=0;i<4;i++)assert(policy.admit(soundById.get(i%2?'output-fizz':'approval-stamp')!,i*220,'event'+i));assert.equal(policy.admit(soundById.get('output-buzz')!,950,'fifth'),false);assert(policy.admit(soundById.get('badge-unlocked')!,950,'badge'));assert(policy.admit(soundById.get('output-number')!,1001,'sixth'));});
test('adjacent production kinds share cooldown and a new run resets admission',()=>{const policy=new SoundAdmission();assert(policy.admit(soundById.get('glyph-delivery')!,0,'delivery'));assert.equal(policy.admit(soundById.get('glyph-accepted')!,50,'accepted'),false);policy.reset();assert(policy.admit(soundById.get('glyph-accepted')!,50,'accepted'));});
test('deduplication remains bounded even when millions of events are inaudible',()=>{const policy=new SoundAdmission();for(let i=0;i<100000;i++)policy.admit(soundById.get('output-number')!,i,String(i),false);assert.equal(policy.retainedIdentities,1024);});
test('loop resume is allowed immediately while ordinary duplicate notices are refused',()=>{const policy=new SoundAdmission(),loop=soundById.get('race-casters-loop')!;assert(policy.admit(loop,0));assert(policy.admit(loop,1));const bell=soundById.get('race-finish')!;assert(policy.admit(bell,0,'winner'));assert.equal(policy.admit(bell,1000,'winner'),false);});

const actors=[{id:'snail',name:'Snail',emoji:'🐌',rarity:'Common' as const},{id:'cat',name:'Cat',emoji:'🐈',rarity:'Rare' as const}];
test('flight cues follow actual accepted fan and runway changes, never repeated snapshots',()=>{
 const flight=new FlightCoordinator();flight.start(planFlight('1000','100','Buzz','authority',actors));let prior=flight.snapshot!;
 assert.deepEqual(flightSounds(undefined,prior),['flight-paper-fold']);assert.deepEqual(flightSounds(prior,flight.snapshot!),[]);
 flight.turn(0);assert.deepEqual(flightSounds(prior,flight.snapshot!),['flight-fan-turn']);prior=flight.snapshot!;
 flight.destination('publication');assert.deepEqual(flightSounds(prior,flight.snapshot!),['flight-rerouted']);prior=flight.snapshot!;
 flight.advance(0,true);flight.advance(foldMs,true);assert.deepEqual(flightSounds(prior,flight.snapshot!),['flight-launch']);prior=flight.snapshot!;
 flight.advance(foldMs+cruiseMs/4,true);assert.deepEqual(flightSounds(prior,flight.snapshot!),['flight-gust']);prior=flight.snapshot!;
 flight.turn(100);assert.deepEqual(flightSounds(prior,flight.snapshot!),[]);flight.land();prior=flight.snapshot!;flight.turn(0);assert.deepEqual(flightSounds(prior,flight.snapshot!),[]);
});
test('heist cues distinguish innocent suspects, trail, biscuit and interception',()=>{
 const heist=new HeistCoordinator();heist.start(planHeist('1000','33','authority',actors));let prior=heist.snapshot!;
 assert.deepEqual(heistSounds(undefined,prior),['heist-stamp-snatch']);assert.deepEqual(heistSounds(prior,heist.snapshot!),[]);
 heist.intercept(1);assert.deepEqual(heistSounds(prior,heist.snapshot!),['heist-wrong-suspect']);prior=heist.snapshot!;heist.intercept(1);assert.deepEqual(heistSounds(prior,heist.snapshot!),[]);
 heist.follow();assert.deepEqual(heistSounds(prior,heist.snapshot!),['heist-trail-revealed']);prior=heist.snapshot!;heist.recover('biscuit');assert.deepEqual(heistSounds(prior,heist.snapshot!),['heist-biscuit-offered']);prior=heist.snapshot!;heist.recover('intercepted');assert.deepEqual(heistSounds(prior,heist.snapshot!),[]);
 const caught=new HeistCoordinator();caught.start(planHeist('1000','33','authority',actors));prior=caught.snapshot!;caught.intercept(0);assert.deepEqual(heistSounds(prior,caught.snapshot!),['heist-caught']);
});
test('race cues admit each finish and trophy once and reject stale instructions',()=>{
 const race=new RaceCoordinator();race.start(planRace('1000','60',actors));let prior=race.snapshot!;const cues:string[]=[];
 assert.deepEqual(raceSounds(undefined,prior),['race-grid-assembly']);race.chooseRoute('smooth');assert.deepEqual(raceSounds(prior,race.snapshot!),['race-route-selected']);prior=race.snapshot!;
 race.chooseHandoff('rolling');prior=race.snapshot!;race.advance(0,true);
 for(let time=50;race.active;time+=50){race.advance(time,true);if(race.snapshot){const next=race.snapshot;const delta=raceSounds(prior,next);cues.push(...delta);assert.deepEqual(raceSounds(next,next),[]);prior=next;}}
 assert.equal(cues.filter(c=>c==='race-start').length,1);assert.equal(cues.filter(c=>c==='race-golden-caster').length,1);assert.equal(cues.filter(c=>c==='race-finish').length,2);assert(cues.includes('race-handoff-rolling'));
 race.start(planRace('1000','120',actors));prior=race.snapshot!;race.chooseRoute('smooth',1);assert.deepEqual(raceSounds(prior,race.snapshot!),[]);
});
test('each production action has a real sound, objections take precedence, and BEL stays visual',()=>{
 const actions=['paper','wire','recruit','boundary','classify','allocate','survey','evict','lease','release','requisition','deliver','glyph','assemble','fragment','notarize','print','audit','queue','commit','cleanup','succession','memory'] as const;
 for(const action of actions)assert(soundById.has(productionSound({action,event:{ordinal:'1',kind:'RECORDED',office:'Office',finding:'Real work',document:''}})));
 assert.equal(productionSound({action:'recruit',event:{ordinal:'1',kind:'HR_REJECTED',office:'Recruitment',finding:'Rejected',document:''}}),'rejection-stamp');assert.equal(propSounds['bel-doorbell'],undefined);
});
test('public sound files have audio MIME and immutable release caching',()=>assert.deepEqual(metadata('assets/1234567890abcdef/sounds/output/output-fizz.wav'),{contentType:'audio/wav',cache:'public, max-age=31536000, immutable',stage:0}));
