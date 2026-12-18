import {soundCue} from './sound.ts';
import {discoveryStore} from './discovery-store.ts';
import type {Discovery} from './discovery-model.ts';
import {cycleAuthority,type EnterpriseScoringService} from './scoring-service.ts';
import type {PointsEvent} from './scoring-feedback.ts';
import type {SoundId} from './sound-catalog.ts';

export class SoundRecognition {
 private known=new Set(discoveryStore().snapshot().map(d=>d.companion.id));private run='';private through=new Map<string,bigint>();
 private badges=new Set<string>();private boost=1;
 constructor(private readonly score:EnterpriseScoringService){
  this.badges=new Set(Object.keys(score.snapshot().cabinet));
  const release=score.subscribe(()=>{const state=score.snapshot(),run=state.current;if(!run)return;
   if(this.run!==run.id){this.run=run.id;this.through.clear();this.boost=1;}
   for(const badge of Object.keys(state.cabinet))if(!this.badges.has(badge)){this.badges.add(badge);soundCue('badge-unlocked',run.id+':badge:'+badge,'recognition');}
   const boost=run.status==='active'?cycleAuthority(BigInt(run.verification.through)+1n).factor:1;
   if(boost!==this.boost){soundCue(boost>1?'score-boost-start':'score-boost-end',run.id+':boost:'+run.verification.through,'recognition');this.boost=boost;}
  });
  const discoveries=discoveryStore().subscribe(change=>{if(change.departed.length)soundCue('companion-departure',undefined,'companions');});
  addEventListener('pagehide',event=>{if(!(event as PageTransitionEvent).persisted){release();discoveries();}});
 }
 remember(discovery:Discovery){
  const ordinal=BigInt(discovery.assignment.ordinal),last=this.through.get(discovery.strategy)||0n;if(ordinal<=last)return;this.through.set(discovery.strategy,ordinal);
  const id=discovery.companion.id,newFind=!this.known.has(id);this.known.add(id);
  const rarity:Record<string,SoundId>={Common:'companion-common',Uncommon:'companion-uncommon',Rare:'companion-rare',Legendary:'companion-legendary',Mythic:'companion-mythic'};
  soundCue(newFind&&['Common','Uncommon'].includes(discovery.companion.rarity)?'companion-new-discovery':rarity[discovery.companion.rarity],this.run+':companion:'+discovery.strategy+':'+ordinal,'companions');
 }
 points(event:PointsEvent){
  if(event.kind==='reset'||event.points===0n)return;
  const cue:Record<Exclude<PointsEvent['kind'],'reset'>,SoundId>={earned:'points-banked',pending:'points-pending',banked:'points-banked',stolen:'points-stolen',recovered:'points-recovered',penalty:'points-stolen'};
  soundCue(cue[event.kind],event.runId+':points:'+event.id,'recognition');
 }
}
