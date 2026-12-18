import {officeFeline} from './office-feline.ts';
import {officeCustodial} from './office-custodial.ts';
import {officePutting} from './office-putting.ts';
import {liveOffice} from './office-live-state.ts';
import {demoSound,soundCue,soundLoop} from './sound.ts';
import {soundById,type SoundId} from './sound-catalog.ts';
import type {FelineEvent} from './office-feline-model.ts';
export function felineSoundId(e:FelineEvent):SoundId {const base=e.sound==='defecation-clean'||e.sound==='hairball-clean'?'roomba-'+e.sound:e.sound.startsWith('spray')?e.sound:'cat-'+e.sound;const id=['gentle','aggressive','defecate','hairball'].includes(e.sound)?base+'-'+String(e.variant).padStart(2,'0'):base;if(!soundById.has(id as SoundId))throw Error('Unknown feline recording: '+id);return id as SoundId;}
export function installFelineSounds(){
 let serial=officeFeline.snapshot?.eventSerial??0,visit=0;
 const off=officeFeline.subscribe(()=>{const s=officeFeline.snapshot;if(!s)return;const cat=s.cat;if(cat&&cat.visit!==visit){visit=cat.visit;demoSound().preloadGroup('feline');}
  const point=officeCustodial.driving?officeCustodial.snapshot?.pose:officePutting.playing?officePutting.snapshot?.round?.ball:liveOffice.snapshot?.cue?.step.shot.target;
  for(const e of s.events)if(e.id>serial&&!liveOffice.synchronizing){const dx=point?e.x-point.x:0,dz=point?e.z-point.z:0,level=point?Math.max(.15,1/(1+Math.hypot(dx,dz)/6)):.6;demoSound().mixScope('feline-effects',level,Math.max(-.7,Math.min(.7,dx/8)));soundCue(felineSoundId(e),'feline:'+e.id,'feline-effects');}serial=s.eventSerial;
  const purring=cat&&['sit','ride','groom'].includes(cat.mode)&&!liveOffice.snapshot?.paused&&(!!officeCustodial.snapshot?.drive||officePutting.snapshot?.round?.status==='active'||!!liveOffice.snapshot&&['running','requesting'].includes(liveOffice.snapshot.status));soundLoop(purring?'cat-purr-loop':undefined,'feline-purr');if(purring)demoSound().mixScope('feline-purr',.2);
 });addEventListener('pagehide',e=>{if(!(e as PageTransitionEvent).persisted){off();demoSound().stopScope('feline-purr');}});
}
