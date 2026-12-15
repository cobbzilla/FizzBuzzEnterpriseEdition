import {officeCustodial} from './office-custodial.ts';
import {demoSound,soundCue,soundLoop} from './sound.ts';
import {liveOffice} from './office-live-state.ts';
import type {SoundId} from './sound-catalog.ts';
export function installCustodialSounds(){
 let previous=officeCustodial.snapshot?.drive,duckUntil=0,lastTurn=0;
 const emit=(id:SoundId,key:string)=>{if(!liveOffice.synchronizing)soundCue(id,key,'custodial-effects');};
 const off=officeCustodial.subscribe(()=>{
  const next=officeCustodial.snapshot?.drive,now=performance.now();
  if(next){
   const same=previous?.id===next.id,key='custodial:'+next.id;
   if(!same){demoSound().preloadGroup('custodial');emit('robot-start',key+':start');}
   if(next.phase==='parking'&&previous?.phase==='driving')emit('robot-wind-down',key+':wind-down');
   if(next.bump&&next.bump!==previous?.bump)emit('robot-bumper',key+':bump:'+next.bump);
   if(same&&Math.abs(next.pose.yaw-previous!.pose.yaw)>.05&&now-lastTurn>1500){lastTurn=now;emit('robot-turn',key+':turn:'+Math.floor(now));}
   for(const scrap of next.scraps)if(scrap.cleaned&&!previous?.scraps.find(s=>s.id===scrap.id)?.cleaned)emit('robot-debris-pickup',key+':scrap:'+scrap.id);
   for(const p of next.pests){const before=same?previous?.pests.find(v=>v.id===p.id):undefined;
    if(!before){emit(`pest-${p.species}-spawn`,key+':spawn:'+p.id);duckUntil=now+650;}
    if(p.state==='captured'&&before?.state!=='captured'){emit(`pest-${p.species}-capture`,key+':capture:'+p.id);duckUntil=now+650;}
   }
   const pest=next.pests.find(p=>p.state==='chasing'&&p.moving);
   soundLoop(next.phase==='driving'?(next.moving?(next.carpet?'robot-carpet-loop':'robot-hardfloor-loop'):'robot-idle-loop'):undefined,'custodial-motor');
   soundLoop(next.phase==='driving'&&pest?`pest-${pest.species}-move-loop`:undefined,'custodial-pest');
   demoSound().mixScope('custodial-motor',now<duckUntil?.22:1);
   if(pest){const dx=pest.x-next.pose.x,dz=pest.z-next.pose.z,side=dx*Math.cos(next.pose.yaw)-dz*Math.sin(next.pose.yaw);demoSound().mixScope('custodial-pest',Math.min(1,2/Math.max(1,Math.hypot(dx,dz))),side/2);}
  }else {soundLoop(undefined,'custodial-motor');soundLoop(undefined,'custodial-pest');if(previous)emit(previous.phase==='parking'?'robot-dock':'robot-stop','custodial:'+previous.id+':stop');}
  previous=next;
 });
 addEventListener('pagehide',event=>{if(!(event as PageTransitionEvent).persisted)off();});
}
