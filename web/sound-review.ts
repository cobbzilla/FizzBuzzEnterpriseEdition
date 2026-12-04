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
let current:SoundId|undefined;
function level(){player.volume=Number(volume.value)/100*(mode.value==='demo'&&current?soundById.get(current)!.gain:1);}
function stop(){++serial;clearTimeout(timer);finish?.();finish=undefined;player.pause();player.removeAttribute('src');player.load();current=undefined;for(const row of document.querySelectorAll('[data-playing]'))row.removeAttribute('data-playing');}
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
query<HTMLAnchorElement>('source-credits').href=asset('SOURCES.md');
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();status.textContent='Listening stopped while the gallery is hidden.';}});addEventListener('pagehide',stop);filter();
