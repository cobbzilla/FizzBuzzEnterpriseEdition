import {officeTraction} from './office-traction.ts';
import {officePutting} from './office-putting.ts';
import {liveOffice} from './office-live-state.ts';
import {soundCue} from './sound.ts';
import type {SoundId} from './sound-catalog.ts';
/** Events are consumed even when muted or hidden; only the elected presenter sounds them. */
export function installTractionSounds(){
 let session=liveOffice.snapshot?.session,serial=officeTraction.cues.at(-1)?.id??0;const variants=new Map<string,number>();
 const off=officePutting.subscribe(()=>{if(session!==liveOffice.snapshot?.session){session=liveOffice.snapshot?.session;serial=officeTraction.cues.at(-1)?.id??0;return;}for(const e of officeTraction.cues){if(e.id<=serial)continue;serial=e.id;if(liveOffice.synchronizing)continue;let id='traction-'+e.cue;if(['wheel-glide','shoe-skid','cat-paw-scrabble'].includes(e.cue)){const next=variants.has(e.cue)?3-variants.get(e.cue)!:1+Math.floor(Math.random()*2);variants.set(e.cue,next);id+='-0'+next;}soundCue(id as SoundId,'traction:'+liveOffice.snapshot?.session+':'+e.id,'custodial-traction');}});
 addEventListener('pagehide',e=>{if(!(e as PageTransitionEvent).persisted)off();});
}
