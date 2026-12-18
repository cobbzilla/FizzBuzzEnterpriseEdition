import {evaluate,type Facts} from './scoring-language.ts';
import {rarityTables,ruleById} from './scoring-rules.ts';
import type {ExecutionEvent} from './chronicle.ts';
import type {WorkReceipt} from './scoring-service.ts';

export type PointsKind='earned'|'pending'|'banked'|'stolen'|'recovered'|'penalty';
export interface PointsEvent {runId:string;id:number;kind:PointsKind|'reset';points:bigint;actorIndex?:number}

/** Both the ledger and its pending presentation evaluate this exact formula. */
export function meritPoints(id:string,facts:Facts={},factor=1):bigint {
 const rule=ruleById.get(id);if(!rule)return 0n;
 const quantity=BigInt(facts.quantity??1);if(quantity<0n)throw Error('Negative award quantity');
 return evaluate(rule.formula,{quantity,...facts},rarityTables)*BigInt(rule.scope==='flat'?1:factor);
}

// These are semantic record kinds, not matches against the narrated finding.
// Counts are always bounded by the independent, immutable Java work receipt.
const workByKind:Readonly<Record<string,WorkReceipt>>={
 ASSEMBLY:{context:'3',visitor:'1'},CONTINUATION:{ballot:'2',continuation:'1'},
 CLASSIFICATION:{classification:'3',witness:'1'},EXTENDED_CLASSIFICATION:{classification:'2'},
 VISITOR:{printer:'1'},PREMISES_CERTIFICATE:{vacancyCertificate:'1'},PREMISES_RELEASE:{release:'1'},
 TRANSACTION_BEGIN:{transaction:'1'},REQUISITION:{requisition:'1'},DELIVERY:{delivery:'1'},
 GLYPH_ACCEPTED:{acceptedGlyph:'1'},GLYPH_ASSEMBLED:{assembly:'1'},FRAGMENT:{fragment:'1'},
 NOTARY:{notary:'1'},EXTENDED_NOTARY:{notary:'1'},PUBLICATION:{payload:'1'},
 AUDIT_APPEND:{audit:'1'},QUEUE_ENQUEUED:{enqueue:'1'},QUEUE_ACK:{acknowledge:'1'},
 TRANSACTION_COMMIT:{commit:'1'},TRANSACTION_CLEANUP:{cleanup:'1'},SUCCESSION:{successionPetition:'1',successor:'1'},
 HR_REJECTED:{rejection:'1'},
};
const premises:Readonly<Record<string,string>>={
 'Premises Allocation Office':'premises','Character-by-Character Vacancy Inspector':'vacancy',
 'Hidden Occupant Eviction Authority':'evictionDecision','Vacancy Reinspection Office':'reinspection',
 'Single-Use Occupancy Lease Authority':'lease','Independent Premises Auditor':'premisesAudit',
};
const personnel:Readonly<Record<string,string>>={'Headcount Planning':'hrPlanning','Recruitment':'hrRecruitment','Identity Office':'hrIdentity','Offer Authority':'hrOffer','Induction':'hrInduction','Probation Review':'hrProbation','Independent Audit':'hrAudit'};
export function observedWork(event:ExecutionEvent):WorkReceipt {
 if(event.kind==='NUMERAL')return {numeral:'1',digit:String(event.ordinal?.length||0)};
 if(event.kind==='HR_APPROVED'&&personnel[event.office])return {[personnel[event.office]]:'1'};
 if(event.kind.startsWith('PREMISES_')&&premises[event.office])return {[event.kind==='PREMISES_REJECTED'?'rejection':premises[event.office]]:'1'};
 return workByKind[event.kind]||{};
}

/** Ephemeral previews only. Never serialized, never added to public score totals. */
export class PendingWorkPoints {
 private receipts:Readonly<Record<string,WorkReceipt>>={};
 private cycles=new Map<string,{seen:Set<string>;used:Record<string,bigint>;points:bigint}>();
 get total(){let total=0n;for(const cycle of this.cycles.values())total+=cycle.points;return total;}
 receive(receipts:Readonly<Record<string,WorkReceipt>>){this.clear();this.receipts=receipts;}
 observe(event:ExecutionEvent,id:string,factor:number):bigint {
  const ordinal=event.ordinal;if(!ordinal)return 0n;
  const receipt=this.receipts[ordinal];if(!receipt)return 0n;
  const cycle=this.cycles.get(ordinal)||{seen:new Set<string>(),used:{},points:0n};
  if(cycle.seen.has(id))return 0n;
  cycle.seen.add(id);this.cycles.set(ordinal,cycle);let points=0n;
  for(const [rule,requested]of Object.entries(observedWork(event))){
   const remaining=BigInt(receipt[rule]||'0')-(cycle.used[rule]||0n),quantity=BigInt(requested)<remaining?BigInt(requested):remaining;
   if(quantity<=0n)continue;
   cycle.used[rule]=(cycle.used[rule]||0n)+quantity;points+=meritPoints(rule,{quantity},factor);
  }
  cycle.points+=points;return points;
 }
 settle(ordinal:string){this.cycles.delete(ordinal);}
 clear(){this.cycles.clear();this.receipts={};}
}
