import {soundEffects,soundById,soundSequences,type SoundId} from './sound-catalog.ts';
import {recordedEdits,recordingSources,recordingLicense} from './sound-recordings.ts';
const query=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const asset=(path:string)=>new URL(path,new URL(document.documentElement.dataset.soundBase||'./',document.baseURI)).href;
const search=query<HTMLInputElement>('search'),group=query<HTMLSelectElement>('group'),mode=query<HTMLSelectElement>('mode'),volume=query<HTMLInputElement>('volume'),status=query('status');
for(const name of new Set(soundEffects.map(s=>s.group))){const option=document.createElement('option');option.textContent=name;group.append(option);}
for(const sound of soundEffects){
 const row=document.createElement('tr');row.dataset.sound=sound.id;row.dataset.group=sound.group;
 const file=row.insertCell(),link=document.createElement('a'),small=document.createElement('small');link.href=asset(sound.file);link.download='';link.textContent=sound.id+'.wav';small.textContent=sound.group+(sound.loop?' · loops in the demo':'');file.append(link,small);
 const description=row.insertCell();description.textContent=sound.description;
 const edit=recordedEdits[sound.id],provenance=document.createElement('small');
 if(edit){
  provenance.append('Recording: ');
  for(const [index,id]of [...new Set(edit.layers.map(layer=>layer.source))].entries()){
   if(index)provenance.append(' + ');const source=recordingSources[id],credit=document.createElement('a');credit.href=source.url;credit.textContent=source.title+' — '+source.author;provenance.append(credit);
  }
  const license=document.createElement('a');license.href=recordingLicense.url;license.textContent=recordingLicense.name;provenance.append(' · ',license);
  const note=document.createElement('small');note.textContent=edit.note;description.append(note);
 }else provenance.textContent='Original synthesized effect';
 description.append(provenance);row.insertCell().textContent=sound.duration.toFixed(2)+'s';
 const button=document.createElement('button');button.type='button';button.dataset.play=sound.id;button.textContent='Play';button.setAttribute('aria-label','Play '+sound.id);row.insertCell().append(button);query('effects').append(row);
}
const player=new Audio();player.preload='none';let serial=0,timer:ReturnType<typeof setTimeout>|undefined,finish:(()=>void)|undefined;
let mix:AudioContext|undefined,mixVolume:GainNode|undefined;
let current:SoundId|undefined;
function level(){player.volume=Number(volume.value)/100*(mode.value==='demo'&&current?soundById.get(current)!.gain:1);if(mixVolume)mixVolume.gain.value=Number(volume.value)/100;}
function stop(){++serial;clearTimeout(timer);finish?.();finish=undefined;player.pause();player.removeAttribute('src');player.load();current=undefined;if(mix)void mix.close();mix=undefined;mixVolume=undefined;for(const row of document.querySelectorAll('[data-playing]'))row.removeAttribute('data-playing');}
function matching(){const text=search.value.trim().toLowerCase();return soundEffects.filter(s=>(!group.value||s.group===group.value)&&(!text||(s.id+' '+s.description).toLowerCase().includes(text)));}
function filter(){const matches=new Set(matching().map(s=>s.id));for(const row of document.querySelectorAll<HTMLTableRowElement>('[data-sound]'))row.hidden=!matches.has(row.dataset.sound as SoundId);query('count').textContent=`${matches.size} of ${soundEffects.length} effects`;}
async function play(ids:readonly SoundId[]){
 stop();const ticket=serial;
 for(const id of ids){
  if(ticket!==serial)break;current=id;const sound=soundById.get(id)!;level();player.src=asset(sound.file);
  const row=document.querySelector<HTMLElement>(`[data-sound="${id}"]`)!;row.dataset.playing='true';status.textContent=`Playing ${id}.wav · ${sound.description}`;
  try{await new Promise<void>((resolve,reject)=>{finish=resolve;player.onended=()=>resolve();player.onerror=()=>reject(Error('This WAV could not be played.'));void player.play().catch(reject);});}
  catch(error){if(ticket===serial){stop();status.textContent=(error as Error).message;}break;}
  finally{row.removeAttribute('data-playing');}
  if(ticket!==serial)break;
  await new Promise<void>(resolve=>{finish=resolve;timer=setTimeout(resolve,450);});
 }
 if(ticket===serial){stop();status.textContent='Listening complete. Choose another sound or sequence.';}
}
document.addEventListener('click',event=>{const button=(event.target as Element).closest<HTMLElement>('[data-play]');if(button)void play([button.dataset.play as SoundId]);});
query('stop').addEventListener('click',()=>{stop();status.textContent='Listening stopped.';});query('play-group').addEventListener('click',()=>void play(matching().map(s=>s.id)));
search.addEventListener('input',filter);group.addEventListener('change',filter);volume.addEventListener('input',level);mode.addEventListener('change',level);
for(const [name,ids]of Object.entries(soundSequences)){const button=document.createElement('button');button.type='button';button.textContent=name;button.addEventListener('click',()=>void play(ids));query('sequences').append(button);}
const chase=document.createElement('button');chase.type='button';chase.textContent='Roomba + cricket: full chase mix';query('sequences').prepend(chase);
chase.addEventListener('click',()=>void (async()=>{
 stop();const ticket=serial,context=new AudioContext();mix=context;mixVolume=context.createGain();mixVolume.connect(context.destination);level();await context.resume();status.textContent='Loading the eight-second chase mix…';
 const events:[SoundId,number,number?][]=[['robot-start',0],['robot-hardfloor-loop',.7,6],['pest-cricket-spawn',2],['pest-cricket-move-loop',2.5,2.7],['pest-cricket-capture',5.2],['robot-wind-down',6.6]];
 try{
  const buffers=await Promise.all(events.map(async([id])=>context.decodeAudioData(await(await fetch(asset(soundById.get(id)!.file))).arrayBuffer())));if(ticket!==serial)return;
  const start=context.currentTime+.1;
  events.forEach(([id,at,duration],index)=>{const sound=soundById.get(id)!,source=context.createBufferSource(),gain=context.createGain();source.buffer=buffers[index];source.loop=!!duration;gain.gain.value=sound.gain;source.connect(gain);gain.connect(mixVolume!);
   if(id==='robot-hardfloor-loop')for(const cue of [2,5.2]){gain.gain.setValueAtTime(sound.gain*.22,start+cue);gain.gain.linearRampToValueAtTime(sound.gain,start+cue+.65);}
   source.start(start+at);if(duration)source.stop(start+at+duration);
  });status.textContent='Full chase mix: recorded vacuum, cricket arrival and movement, capture, then parking. Demo balance; volume remains adjustable.';
  timer=setTimeout(()=>{if(ticket===serial){stop();status.textContent='Chase mix complete.';}},8500);
 }catch(error){if(ticket===serial){stop();status.textContent='Chase preview failed: '+(error as Error).message;}}
})());
query<HTMLAnchorElement>('source-credits').href=asset('SOURCES.md');
const requestedGroup=new URL(location.href).searchParams.get('group');if(requestedGroup&&[...group.options].some(o=>o.value===requestedGroup))group.value=requestedGroup;
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();status.textContent='Listening stopped while the gallery is hidden.';}});addEventListener('pagehide',stop);filter();
