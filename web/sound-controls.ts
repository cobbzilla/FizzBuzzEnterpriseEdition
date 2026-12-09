import {soundCue} from './sound.ts';
/** Application chrome is silent. Only an actual achievement emits a cue. */
export function installControlSounds(){
 document.addEventListener('leaderboard-sound',event=>{const detail=(event as CustomEvent<{kind:'qualified'|'submitted';run:string}>).detail;soundCue(detail.kind==='qualified'?'leaderboard-qualified':'leaderboard-submitted',detail.run+':leaderboard:'+detail.kind,'recognition');});
}
