export const pointsPreferenceKey='slopbuzz:points-animation:v1';
// The lazy 3D renderer is a separate bundle. DOM state and events cross that boundary.
export const pointsAnimationsEnabled=()=>document.querySelector<HTMLInputElement>('#points-animations,[data-points-enabled]')?.checked??true;
export function onPointsPreference(listener:(value:boolean)=>void){const changed=()=>listener(pointsAnimationsEnabled());document.addEventListener('points-preference-change',changed);return()=>document.removeEventListener('points-preference-change',changed);}
export function initializePointsPreference(){
 let enabled=true;
 try{enabled=sessionStorage.getItem(pointsPreferenceKey)!=='off';}catch{/* Session-only default remains usable without storage. */}
 const controls=[...document.querySelectorAll<HTMLInputElement>('[data-points-enabled]')];
 for(const input of controls){
  input.checked=enabled;
  input.addEventListener('change',()=>{
   enabled=input.checked;for(const control of controls)control.checked=enabled;
   try{sessionStorage.setItem(pointsPreferenceKey,enabled?'on':'off');}catch{}
   document.dispatchEvent(new Event('points-preference-change'));
  });
 }
 document.dispatchEvent(new Event('points-preference-change'));
}
