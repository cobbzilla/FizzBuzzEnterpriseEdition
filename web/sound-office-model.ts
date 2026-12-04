import type {SoundId} from './sound-catalog.ts';
import type {FlightSnapshot} from './office-flight-model.ts';
import type {HeistSnapshot} from './office-heist-model.ts';
import type {RaceSnapshot} from './office-race-model.ts';
import type {ObservedOfficeStep} from './office-supervision-model.ts';
export function productionSound(step:Pick<ObservedOfficeStep,'action'|'event'>):SoundId {
 if(step.event.kind.endsWith('REJECTED'))return 'rejection-stamp';
 if(step.event.kind==='PREMISES_DISCOVERY')return 'premises-tenant-found';
 if(step.event.kind.startsWith('HR_'))return step.event.office.includes('Independent Audit')?'personnel-hired':'approval-stamp';
 const sounds:Record<ObservedOfficeStep['action'],SoundId>={paper:'file-arrives',wire:'file-arrives',recruit:'approval-stamp',boundary:'committee-vote',classify:'committee-vote',allocate:'file-arrives',survey:'premises-survey',evict:'premises-eviction',lease:'premises-lease',release:'audit-filed',requisition:'glyph-requisition',deliver:'glyph-delivery',glyph:'glyph-accepted',assemble:'glyph-assembled',fragment:'glyph-accepted',notarize:'notary-seal',print:'printer-line',audit:'audit-filed',queue:'file-arrives',commit:'approval-stamp',cleanup:'audit-filed',succession:'committee-vote',memory:'runtime-cache-hit'};
 return sounds[step.action];
}
export function flightSounds(previous:FlightSnapshot|undefined,current:FlightSnapshot):SoundId[]{
 if(!previous||previous.id!==current.id)return ['flight-paper-fold'];
 const result:SoundId[]=[];
 if(current.phase!==previous.phase){if(current.phase==='cruise')result.push('flight-launch');}
 if(current.fans.some((value,i)=>value!==previous.fans[i]))result.push('flight-fan-turn');
 if(current.destination!==previous.destination)result.push('flight-rerouted');
 if(current.passed>previous.passed&&current.applied.slice(previous.passed,current.passed).some(Boolean))result.push('flight-gust');
 return result;
}
export function heistSounds(previous:HeistSnapshot|undefined,current:HeistSnapshot):SoundId[]{
 if(!previous||previous.id!==current.id)return ['heist-stamp-snatch'];
 const result:SoundId[]=[];
 if(!current.returning&&current.holder!==previous.holder)result.push('heist-stamp-handoff');
 if(current.footprints&&!previous.footprints)result.push('heist-trail-revealed');
 if(current.alibis.length>previous.alibis.length)result.push('heist-wrong-suspect');
 if(current.resolution!==previous.resolution){if(current.resolution==='biscuit')result.push('heist-biscuit-offered');if(current.resolution==='intercepted')result.push('heist-caught');if(current.resolution==='automatic')result.push('heist-escaped');}
 return result;
}
export function raceSounds(previous:RaceSnapshot|undefined,current:RaceSnapshot):SoundId[]{
 if(!previous||previous.id!==current.id)return ['race-grid-assembly'];
 const result:SoundId[]=[];
 if(current.phase==='countdown'&&(previous.phase!=='countdown'||Math.floor((current.elapsed-3000)/650)!==Math.floor((previous.elapsed-3000)/650)))result.push('race-countdown-tick');
 if(current.phase==='racing'&&previous.phase!=='racing')result.push('race-start');
 if(current.phase==='podium'&&previous.phase!=='podium')result.push('race-golden-caster');
 if(current.route!==previous.route||current.supported!==previous.supported||current.handoff!==previous.handoff)result.push('race-route-selected');
 for(const racer of current.racers){const before=previous.racers[racer.index];
  if(racer.signature&&!before.signature)result.push('race-corner-squeak');
  if(racer.handoffs>before.handoffs)result.push(racer.index===current.supported&&current.handoff==='rolling'&&racer.handoffs===2?'race-handoff-rolling':'race-handoff-stamp');
  if(racer.finished&&!before.finished)result.push('race-finish');
 }
 return [...new Set(result)];
}
export const propSounds:Readonly<Record<string,SoundId>>={
 'ticket-machine':'prop-ticket-dispenser','suggestion-shredder':'prop-suggestion-shredder','orientation-chair':'prop-chair-squeak','approved-forklift':'prop-forklift-beep','supplier-phone':'prop-phone-ring','capitalization-court':'prop-gavel-tap','reuse-court':'prop-gavel-tap','forgotten-shelf':'prop-drawer-open','expiry-clock':'prop-clock-wind','celebration-budget':'prop-confetti-pop','strategy-whiteboard':'prop-whiteboard-scribble','rubber-stamp':'approval-stamp','serious-printer':'printer-line','paper-airport':'flight-paper-fold',
};
