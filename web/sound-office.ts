import {demoSound,soundCue,soundLoop,stopSoundScope,finishSoundScope} from './sound.ts';
import {officeFlight} from './office-flight.ts';
import {officeHeist} from './office-heist.ts';
import {officeRace} from './office-race.ts';
import {officeEstate} from './office-estate.ts';
import {flightSounds,heistSounds,raceSounds} from './sound-office-model.ts';
import type {SoundId} from './sound-catalog.ts';
import {liveOffice} from './office-live-state';
/** Subscribe once to the logical owners, never to both renderers or animation frames. */
export function installOfficeSounds(){
 let flight=officeFlight.snapshot,heist=officeHeist.snapshot,race=officeRace.snapshot,relocationPhase='',sequence=0;
 const emit=(ids:readonly SoundId[],scope:string)=>{if(liveOffice.synchronizing)return;for(const id of ids)soundCue(id,`${scope}:${++sequence}`,scope);};
 const flightUpdate=()=>{const next=officeFlight.snapshot;
  if(next){if(!flight||flight.id!==next.id)demoSound().preloadGroup('aviation');emit(flightSounds(flight,next),'flight');}
  else if(flight){const record=officeFlight.records.at(-1);if(record&&['landed','redirected','expedited'].includes(record.resolution)){finishSoundScope('flight');emit(['flight-land'],'office-completion');}else stopSoundScope('flight');}
  flight=next;soundLoop(next&&!officeEstate.moving?(next.phase==='cruise'?'flight-glide-loop':next.phase==='holding'?'flight-holding-loop':undefined):undefined,'flight');
 };
 const heistUpdate=()=>{const next=officeHeist.snapshot;
  if(next){if(!heist||heist.id!==next.id)demoSound().preloadGroup('heists');emit(heistSounds(heist,next),'heist');}
  else if(heist){const record=officeHeist.records.at(-1);if(record&&['biscuit','intercepted','automatic'].includes(record.resolution)){finishSoundScope('heist');emit(['heist-stamp-returned'],'office-completion');}else stopSoundScope('heist');}
  heist=next;soundLoop(next&&!next.returning&&!officeEstate.moving?'heist-sneak-loop':undefined,'heist');
 };
 const raceUpdate=()=>{const next=officeRace.snapshot;
  if(next){if(!race||race.id!==next.id)demoSound().preloadGroup('racing');emit(raceSounds(race,next),'race');}
  else if(race){if(officeRace.records.at(-1)?.resolution==='finished')finishSoundScope('race');else stopSoundScope('race');}
  race=next;soundLoop(next?.phase==='racing'&&!officeEstate.moving?'race-casters-loop':undefined,'race');
 };
 const remove=[officeFlight.subscribe(flightUpdate),officeHeist.subscribe(heistUpdate),officeRace.subscribe(raceUpdate),officeEstate.subscribe(event=>{
  if(event.kind==='staged'){demoSound().preloadGroup('facilities');emit(['relocation-announced'],'relocation');relocationPhase='';}
  if(event.kind==='progress'&&relocationPhase!==event.relocation.phase){relocationPhase=event.relocation.phase;emit([{packing:'relocation-box-tape',moving:'relocation-furniture-slide',unpacking:'relocation-unpack',returning:'relocation-wall-click'}[relocationPhase] as SoundId],'relocation');}
  if(event.kind==='committed'){finishSoundScope('relocation');emit(['relocation-complete'],'relocation');}
  else if(event.kind==='cancelled')stopSoundScope('relocation');
  if(event.kind!=='progress'){flightUpdate();heistUpdate();raceUpdate();}
 })];
 addEventListener('pagehide',event=>{if(!(event as PageTransitionEvent).persisted)for(const unsubscribe of remove)unsubscribe();});
}
