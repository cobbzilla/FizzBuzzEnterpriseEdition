import {soundCue} from './sound.ts';
/** Quiet user feedback. Disabled controls and the mute button never make their own noise. */
export function installControlSounds(){
 document.addEventListener('click',event=>{
  if(!event.isTrusted||document.body.dataset.sitePage!=='demo')return;
  const target=event.target instanceof Element?event.target.closest<HTMLElement>('button,a,summary'):null;
  if(!target||target.matches('[data-sound-toggle],:disabled,[aria-disabled="true"]'))return;
  if(target.matches('[data-desk-link]'))soundCue('ui-department-change',undefined,'ui');
  else if(target.matches('[data-score-open],[data-high-scores-open],#watch-settings-toggle'))soundCue('ui-panel-open',undefined,'ui');
  else if(target.matches('[id$="-close"],#office-fullscreen-exit'))soundCue('ui-panel-close',undefined,'ui');
  else if(target.matches('summary,[data-evidence],#personnel-documents'))soundCue('ui-paper-inspect',undefined,'ui');
  else if(!target.matches('#run-button,#pause-reading,#supervision-pause,#stop-reading,[data-limit],a'))soundCue('ui-button-click',undefined,'ui');
 });
 document.addEventListener('change',event=>{
  const input=event.target;if(event.isTrusted&&input instanceof HTMLInputElement&&input.type==='checkbox'&&input.id!=='office-sound'&&document.body.dataset.sitePage==='demo')soundCue(input.checked?'ui-toggle-on':'ui-toggle-off',undefined,'ui');
 });
 document.addEventListener('leaderboard-sound',event=>{const detail=(event as CustomEvent<{kind:'qualified'|'submitted';run:string}>).detail;soundCue(detail.kind==='qualified'?'leaderboard-qualified':'leaderboard-submitted',detail.run+':leaderboard:'+detail.kind,'recognition');});
}
