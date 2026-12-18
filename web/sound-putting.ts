import {officePutting} from './office-putting.ts';
import {liveOffice} from './office-live-state.ts';
import {golfMaterialAt} from './office-putting-course.ts';
import {demoSound,soundCue,soundLoop} from './sound.ts';
import type {SoundId} from './sound-catalog.ts';
export function installPuttingSounds(){
 let serial=officePutting.snapshot?.serial??0,round='';
 const off=officePutting.subscribe(()=>{const s=officePutting.snapshot;if(!s)return;const r=s.round;if(r?.id!==round){round=r?.id||'';demoSound().preloadGroup('putting');}
  for(const e of s.events)if(e.id>serial&&!liveOffice.synchronizing){const id:SoundId=e.cue==='approval-stamp'?'approval-stamp':e.cue==='round-complete'?'heist-caught':e.cue==='golf-applause'?e.cue:`golf-${e.cue}`;soundCue(id,round+':golf:'+e.id,'putting-effects');}serial=s.serial;
  const rolling=r?.status==='active'&&r.ball.state==='rolling'&&!liveOffice.snapshot?.paused;
  soundLoop(rolling?golfMaterialAt(r.course,r.ball)==='wood'?'golf-roll-wood-loop':'golf-roll-felt-loop':undefined,'putting-roll');
  if(rolling)demoSound().mixScope('putting-roll',Math.min(.45,Math.hypot(r.ball.vx,r.ball.vz)*.16));
 });
 addEventListener('pagehide',e=>{if(!(e as PageTransitionEvent).persisted)off();});
}
