import {evaluate,type Facts} from './scoring-language.ts';
import {badgeRules,boostSchedule,financialRules,meritRules,rarityTables,ruleById,rulesIdentity,scoringPolicy,scoringVersion,type Category} from './scoring-rules.ts';
import {PortfolioRun,newPortfolio,decodePortfolio,portfolioStorageKey,type PortfolioReceipt,type PortfolioStatus} from './portfolio-model.ts';
import type {Discovery} from './discovery-model.ts';
import type {Rarity} from '../catalog/bestiary.ts';
import {meritPoints,PendingWorkPoints,type PointsEvent} from './scoring-feedback.ts';
import type {ExecutionEvent} from './chronicle.ts';
import type {CustodialRule} from './office-custodial-model.ts';
import {pestCatalog,type PestId} from './office-custodial-model.ts';
import {pestBadgeId} from './office-pest-achievements.ts';
import type {FelineReward} from './office-feline-model.ts';

export const scoringStorageKey='slopbuzz:enterprise-score:v2',cabinetStorageKey='slopbuzz:badge-cabinet:v2';
/** Notification cadence; the elapsed-time theft formula remains authoritative. */
export const heistDebitIntervalMs=500;
export type WorkReceipt=Readonly<Record<string,string>>;
export interface ScoringEvidence {start:string;end:string;global:WorkReceipt;cycles:Readonly<Record<string,WorkReceipt>>;closing:WorkReceipt;complete:boolean}
export interface AwardReceipt {rule:string;quantity:string;factor:string;points:string;at:string;detail:string}
export interface AwardBucket {quantity:string;points:string;awards:string}
export interface BadgeUnlock {firstEarned:string;tier:string}
export interface EquipmentFines {pending:string;assessed:string;rounds:string[];recent:{round:string;points:string;at:string;run?:string}[]}
const emptyFines=():EquipmentFines=>({pending:'0',assessed:'0',rounds:[],recent:[]});
export interface IncidentAccount {id:string;kind:'flight'|'heist'|'race';ordinal:string;rarity:Rarity;boost:number;counts:Record<string,string>;opening:string;budget:string;stolen:string;recovered:string;elapsed:number;settled:boolean;recoveryBasisPoints:string;resumed:boolean}
export interface ScoringRun {
 firingDebits?:string;publicationProtocol?:1;revision?:number;closedHeists?:IncidentAccount[];equipmentDebits?:string;equipmentBeforeDividend?:string;
 publicationInterrupted?:{revision:number;updatedAt:string;incident?:IncidentAccount;closedHeists?:IncidentAccount[]};
 rules:typeof scoringVersion;identity:string;id:string;status:PortfolioStatus;startedAt:string;updatedAt:string;
 verification:PortfolioReceipt;conditions:Record<string,string>;gross:string;stolen:string;recovered:string;dividend:string;
 categories:Partial<Record<Category,string>>;buckets:Record<string,AwardBucket>;recent:AwardReceipt[];
 counters:Record<string,string>;badges:Record<string,string>;identities:Record<string,string>;rarities:Rarity[];pilots:string[];partitions:string[];departments:string[];inspections:string[];bingo:string[];
 warrants:string;pendingResume:string;incident?:IncidentAccount;lastIncidents:Record<string,string>;partial:boolean;
}
export interface ScoringState {current?:ScoringRun;saved?:ScoringRun;legacy?:PortfolioReceipt;cabinet:Record<string,BadgeUnlock>;persistent:boolean;equipment?:EquipmentFines}
const increment=(object:Record<string,string>,key:string,amount:bigint)=>object[key]=String(BigInt(object[key]||'0')+amount);
export const netPoints=(r:ScoringRun)=>BigInt(r.gross)-BigInt(r.stolen)+BigInt(r.recovered)+BigInt(r.dividend)-BigInt(r.equipmentDebits||'0')-BigInt(r.firingDebits||'0');
export function cycleAuthority(cycle:string|bigint):{factor:number;remaining:number;milestone:string}{
 const value=BigInt(cycle);if(value<=1n)return {factor:1,remaining:0,milestone:'0'};
 // Windows do not overlap. A milestone grants only its strongest authority, beginning next cycle.
 const interval=BigInt(boostSchedule.at(-1)!.every),latest=(value-1n)/interval*interval;
 if(latest>0n){const policy=boostSchedule.find(p=>latest%BigInt(p.every)===0n)!;const offset=value-latest;if(offset<=BigInt(policy.cycles))return {factor:policy.factor,remaining:policy.cycles-Number(offset)+1,milestone:String(latest)};}
 return {factor:1,remaining:0,milestone:'0'};
}
export function heistFinancials(opening:bigint,elapsed:number,successful=false){
 const time=Math.max(0,Math.floor(elapsed)),budget=evaluate(financialRules.budget,{openingScore:opening}),stolen=evaluate(financialRules.stolen,{budget,elapsedMs:time});
 const recoveryBasisPoints=time>=scoringPolicy.chaseMs?0n:evaluate(financialRules.recoveryBasisPoints,{elapsedMs:time});
 const recovery=successful?evaluate(financialRules.recovery,{stolen,recoveryBasisPoints}):0n;
 return {budget,stolen,recoveryBasisPoints,recovery};
}
const decimal=(s:unknown):s is string=>typeof s==='string'&&/^(0|[1-9][0-9]*)$/.test(s);
export function decodeScoringRun(value:unknown):ScoringRun|undefined {
 try{
  const r=value as ScoringRun;if(!r||r.rules!==scoringVersion||!/^[a-f0-9]{8}$/.test(r.identity)||!r.id||!decodePortfolio(r.verification)||r.verification.id!==r.id||r.verification.status!==r.status||![r.startedAt,r.updatedAt].every(d=>Number.isFinite(Date.parse(d))))return;
  if(r.firingDebits!==undefined&&!decimal(r.firingDebits))return;
  if(r.equipmentDebits!==undefined&&!decimal(r.equipmentDebits))return;
  if(r.equipmentBeforeDividend!==undefined&&(!decimal(r.equipmentBeforeDividend)||BigInt(r.equipmentBeforeDividend)>BigInt(r.equipmentDebits||'0')))return;
  if(!['gross','stolen','recovered','dividend','warrants','pendingResume'].every(k=>decimal(r[k as keyof ScoringRun]))||BigInt(r.recovered)>BigInt(r.stolen)||netPoints(r)<0n)return;
  const fired=r.status==='failed',available=netPoints(r)+BigInt(r.firingDebits||'0');if(BigInt(r.firingDebits||'0')!==(fired?available/2n:0n)||fired&&(r.counters?.firings!=='1'||r.badges?.fired!=='1'||r.dividend!=='0'))return;
  if(!Array.isArray(r.recent)||r.recent.length>scoringPolicy.recentReceipts||!Array.isArray(r.inspections)||r.inspections.length>10000||Object.keys(r.identities).length>scoringPolicy.companionIdentities)return;
  for(const map of [r.counters,r.badges,r.identities,r.categories])if(!map||Object.values(map).some(v=>!decimal(v)))return;
  if(!r.buckets||Object.keys(r.buckets).length>2000||Object.entries(r.buckets).some(([id,b])=>!/^\w+\|[1-9][0-9]*$/.test(id)||![b.points,b.quantity,b.awards].every(decimal)))return;
  const total=BigInt(r.gross)+BigInt(r.dividend);
  if(Object.values(r.buckets).reduce((sum,b)=>sum+BigInt(b.points),0n)!==total||Object.values(r.categories).reduce((sum,p)=>sum+BigInt(p!),0n)!==total)return;
  if(r.recent.some(x=>!/^\w+$/.test(x.rule)||![x.points,x.quantity,x.factor].every(decimal)))return;
  if(![r.rarities,r.pilots,r.partitions,r.departments,r.bingo].every(a=>Array.isArray(a)&&a.length<=3200&&a.every(v=>typeof v==='string')))return;
  if(r.incident&&(![r.incident.opening,r.incident.budget,r.incident.stolen,r.incident.recovered].every(decimal)||!Number.isFinite(r.incident.elapsed)||r.incident.elapsed<0||BigInt(r.incident.budget)>BigInt(r.incident.opening)||BigInt(r.incident.stolen)>BigInt(r.incident.budget)||BigInt(r.incident.recovered)>BigInt(r.incident.stolen)))return;
  return structuredClone(r);
 }catch{return;}
}
/** One owner adjudicates awards, custody transfers and badges. Presenters cannot mutate its balance. */
export class EnterpriseScoringService {
 private presenting=false;private presentedPending=0n;private forwardInspection?: (kind:'biography'|'evidence'|'department'|'curiosity',identity:string)=>void;
 /** A view displays authoritative receipts and never finalizes them on navigation. */
 presenter(forward:(kind:'biography'|'evidence'|'department'|'curiosity',identity:string)=>void){this.presenting=true;this.forwardInspection=forward;this.active=undefined;}
 present(state:ScoringState,points:readonly PointsEvent[]=[],pending=0n){
  if(!this.presenting)throw Error('Only a presenter may accept session receipts.');
  this.current=structuredClone(state.current);this.saved=structuredClone(state.saved);this.legacy=structuredClone(state.legacy);this.cabinet=structuredClone(state.cabinet);this.equipment=structuredClone(state.equipment||emptyFines());this.persistent=state.persistent;this.presentedPending=pending;
  for(const event of points)for(const listener of this.pointListeners)listener(event);
  for(const listener of this.listeners)listener();
 }
 private current?:ScoringRun;private saved?:ScoringRun;private legacy?:PortfolioReceipt;private active?:ScoringRun;private verification?:PortfolioRun;private adjudicating?:ScoringRun;
 private evidence?:ScoringEvidence;private evidenceThrough='0';private lastEvidenceStart='0';private cabinet:Record<string,BadgeUnlock>={};private persistent:boolean;
 private listeners=new Set<()=>void>();private storage?:Pick<Storage,'getItem'|'setItem'>;private clock:()=>string;private id:()=>string;
 private publicationStates=new Map<string,string>();
 private pendingWork=new PendingWorkPoints();private pointListeners=new Set<(event:PointsEvent)=>void>();
 private pointActor?:number;private pointSequence=0;private pointQueue:Omit<PointsEvent,'id'>[]=[];
 private custodial?:{id:number;run:string;receipts:Set<string>;pests:Set<number>;counts:Partial<Record<CustodialRule,number>>};
 private equipment=emptyFines();
 private felineClaims=new Set<string>();
 constructor(storage?:Pick<Storage,'getItem'|'setItem'>,clock=()=>new Date().toISOString(),id=()=>crypto.randomUUID(),recover=true){
  this.storage=storage;this.clock=clock;this.id=id;this.persistent=!!storage;
  try{
   const data=JSON.parse(storage?.getItem(scoringStorageKey)||'null');this.current=decodeScoringRun(data?.current);this.saved=decodeScoringRun(data?.saved);
   const fines=data?.equipment;if(fines&&decimal(fines.pending)&&decimal(fines.assessed)&&BigInt(fines.pending)<=BigInt(fines.assessed)&&Array.isArray(fines.rounds)&&fines.rounds.length<=256&&fines.rounds.every((id:unknown)=>typeof id==='string'&&id.length<=100)&&Array.isArray(fines.recent)&&fines.recent.length<=24&&fines.recent.every((r:EquipmentFines['recent'][number])=>r&&typeof r.round==='string'&&decimal(r.points)&&Number.isFinite(Date.parse(r.at))))this.equipment=structuredClone(fines);
   const old=JSON.parse(storage?.getItem(portfolioStorageKey)||'null');this.legacy=decodePortfolio(old?.current)||decodePortfolio(old?.saved);
   this.mergeCabinet(JSON.parse(storage?.getItem(cabinetStorageKey)||'{}'),false);
   if(recover&&this.current?.status==='active'){
    // Another tab may still own this run. Local recovery is a display inference,
    // never authority to finalize that tab's public accounting.
    if(this.current.publicationProtocol===1)this.current.publicationInterrupted={revision:this.current.revision!,updatedAt:this.current.updatedAt,incident:structuredClone(this.current.incident),closedHeists:structuredClone(this.current.closedHeists)};
    this.current.status='interrupted';this.current.verification.status='interrupted';if(this.current.incident?.kind==='heist')(this.current.closedHeists??=[]).push(structuredClone(this.current.incident));this.current.incident=undefined;this.current.updatedAt=this.clock();if(this.current.publicationProtocol===1)this.current.revision=(this.current.revision||0)+1;
   }
  }catch{this.persistent=false;}
  for(const run of [this.current,this.saved])if(run?.publicationProtocol===1)this.publicationStates.set(run.id,JSON.stringify({...run,revision:undefined}));
 }
 snapshot():ScoringState{return structuredClone({current:this.current,saved:this.saved,legacy:this.legacy,cabinet:this.cabinet,persistent:this.persistent,equipment:this.equipment});}
 /** Persist a recovered owner receipt once; presenters never call this. */
 checkpoint(){if(!this.presenting)this.publish();}
 get runId(){return (this.presenting&&this.current?.status==='active'?this.current:this.active)?.id;}
 get through(){return (this.presenting?this.current:this.active)?.verification.through||'0';}
 get partial(){return (this.presenting?this.current:this.active)?.partial??true;}
 get incident(){const r=this.presenting?this.current:this.active;return r?.incident?structuredClone(r.incident):undefined;}
 /** Positive account movements only: theft must not hide a simultaneous award. */
 get positivePoints(){const r=this.current;return r?{runId:r.id,total:BigInt(r.gross)+BigInt(r.dividend)+BigInt(r.recovered)}:undefined;}
 get pendingPoints(){return this.presenting?this.presentedPending:this.pendingWork.total;}
 get creditedPoints(){return this.current?netPoints(this.current):0n;}
 subscribePoints(listener:(event:PointsEvent)=>void){this.pointListeners.add(listener);return()=>this.pointListeners.delete(listener);}
 /** Observation can preview proven work, but cannot credit it or publish a receipt. */
 observeWork(event:ExecutionEvent,id:string,runId=this.runId){
  const r=this.active,ordinal=event.ordinal;if(!r||r.id!==runId||!ordinal||BigInt(ordinal)<=BigInt(r.verification.through))return;
  const points=this.pendingWork.observe(event,id,cycleAuthority(ordinal).factor);
  if(points>0n)this.emitPoints({runId:r.id,kind:'pending',points});
 }
 private emitPoints(event:Omit<PointsEvent,'id'>){if(event.runId!==this.current?.id)return;const value={...event,id:++this.pointSequence};for(const listener of this.pointListeners)listener(value);}
 private queuePoints(kind:PointsEvent['kind'],points:bigint,runId:string){
  if(points<=0n)return;const previous=this.pointQueue.find(e=>e.kind===kind&&e.runId===runId&&e.actorIndex===this.pointActor);
  if(previous)previous.points+=points;else this.pointQueue.push({runId,kind,points,...(this.pointActor===undefined?{}:{actorIndex:this.pointActor})});
 }
 subscribe(listener:()=>void){this.listeners.add(listener);return()=>this.listeners.delete(listener);}
 mergeCabinet(value:unknown,publish=true){
  if(value&&typeof value==='object')for(const badge of badgeRules){const candidate=(value as Record<string,BadgeUnlock>)[badge.id];if(!candidate||!decimal(candidate.tier)||!Number.isFinite(Date.parse(candidate.firstEarned)))continue;const old=this.cabinet[badge.id];this.cabinet[badge.id]={tier:old&&BigInt(old.tier)>BigInt(candidate.tier)?old.tier:candidate.tier,firstEarned:old&&old.firstEarned<candidate.firstEarned?old.firstEarned:candidate.firstEarned};}
  if(publish){
   // A storage event may arrive in an idle tab with an older run snapshot.
   // Cabinet reconciliation must never write that tab's numerical account.
   try{if(this.storage){this.mergeCabinet(JSON.parse(this.storage.getItem(cabinetStorageKey)||'{}'),false);this.storage.setItem(cabinetStorageKey,JSON.stringify(this.cabinet));}}catch{this.persistent=false;}
   for(const listener of this.listeners)listener();
  }
 }
 private publish(){
  this.collectEquipmentFine();
  if(this.active)this.active.updatedAt=this.clock();
  for(const run of [this.current,this.saved])if(run?.publicationProtocol===1){const serialized=JSON.stringify({...run,revision:undefined});if(this.publicationStates.get(run.id)!==serialized){run.revision=(run.revision||0)+1;this.publicationStates.set(run.id,serialized);}}
  for(const id of this.publicationStates.keys())if(id!==this.current?.id&&id!==this.saved?.id)this.publicationStates.delete(id);
  try{if(!this.storage)throw Error('Storage unavailable');this.mergeCabinet(JSON.parse(this.storage.getItem(cabinetStorageKey)||'{}'),false);this.storage.setItem(scoringStorageKey,JSON.stringify({current:this.current,saved:this.saved,equipment:this.equipment}));this.storage.setItem(cabinetStorageKey,JSON.stringify(this.cabinet));this.persistent=true;}catch{this.persistent=false;}
  const points=this.pointQueue;this.pointQueue=[];for(const event of points)this.emitPoints(event);
  for(const listener of this.listeners)listener();
 }
 begin(mandate:string,authority:string,conditions:Record<string,string>={}){
  this.finish('replaced');this.saved=this.current||this.saved;
  const now=this.clock(),verification=newPortfolio(this.id(),mandate,authority,now);this.verification=new PortfolioRun(verification);
  this.current=this.active={publicationProtocol:1,revision:0,closedHeists:[],rules:scoringVersion,identity:rulesIdentity,id:verification.id,status:'active',startedAt:now,updatedAt:now,verification,conditions,gross:'0',stolen:'0',recovered:'0',dividend:'0',categories:{},buckets:{},recent:[],counters:{},badges:{},identities:{},rarities:[],pilots:[],partitions:[],departments:[],inspections:[],bingo:[],warrants:scoringPolicy.initialWarrants,pendingResume:'0',lastIncidents:{},partial:false};
  this.evidence=undefined;this.evidenceThrough='0';this.lastEvidenceStart='0';
  this.felineClaims.clear();this.pendingWork.clear();this.emitPoints({runId:this.current.id,kind:'reset',points:0n});
  this.award('mandate');this.award('bounds');this.award('boundDigit',{quantity:mandate.length});this.publish();
 }
 /** A loss receipt is idempotent; the cabinet can be earned outside a numerical run. */
 equipmentLoss(round:string,fine:0|500=500){
  if(this.presenting||!round||round.length>100||this.equipment.rounds.includes(round))return false;
  this.equipment.rounds.push(round);this.equipment.rounds=this.equipment.rounds.slice(-256);
  this.equipment.pending=String(BigInt(this.equipment.pending)+BigInt(fine));this.equipment.assessed=String(BigInt(this.equipment.assessed)+BigInt(fine));
  this.equipment.recent.push({round,points:String(fine),at:this.clock(),run:this.active?.id});this.equipment.recent=this.equipment.recent.slice(-24);
  const fresh=!this.cabinet.holeInNone;this.cabinet.holeInNone??={firstEarned:this.clock(),tier:'1'};
  if(this.active){this.active.badges.holeInNone='1';increment(this.active.counters,'golfBallsCollected',1n);}
  this.publish();return fresh;
 }
 private collectEquipmentFine(){
  const r=this.active;if(!r||r.status!=='active'||BigInt(this.equipment.pending)===0n)return;
  const i=r.incident,reserved=i?.kind==='heist'&&!i.settled?BigInt(i.budget)-BigInt(i.stolen):0n,available=netPoints(r)-reserved;
  if(available<=0n)return;const amount=available<BigInt(this.equipment.pending)?available:BigInt(this.equipment.pending);
  r.equipmentDebits=String(BigInt(r.equipmentDebits||'0')+amount);this.equipment.pending=String(BigInt(this.equipment.pending)-amount);this.queuePoints('penalty',amount,r.id);
 }
 golfHole(receipt:number,hole:number,strokes:number,runId?:string){
  const r=this.active;if(!r||r.id!==runId||![receipt,hole,strokes].every(Number.isSafeInteger)||receipt<=Number(r.lastIncidents.golf||0)||hole<0||hole>2||strokes<0||strokes>7)return 0;
  r.lastIncidents.golf=String(receipt);this.count('golfHoles');const under=Math.max(0,hole+2-strokes);if(under){this.count('golfStrokesUnderPar',BigInt(under));this.award('golfUnderPar',{quantity:under,hole:hole+1,strokes,par:hole+2});}this.publish();return under*10000;
 }
 markPartial(){if(this.active){this.active.partial=true;this.publish();}}
 /** Receipts are request-local, uncapped by the narrative trace, and released with their output. */
 receive(evidence:ScoringEvidence,runId=this.runId){
  const r=this.active;if(!r||runId!==r.id||BigInt(evidence.end)<BigInt(evidence.start)-1n||BigInt(evidence.start)<=BigInt(this.evidenceThrough)||evidence.start===this.lastEvidenceStart)return;
  this.evidence=evidence;this.evidenceThrough=evidence.end;this.lastEvidenceStart=evidence.start;
  this.pendingWork.receive(evidence.cycles);
  if(!evidence.complete)r.partial=true;
  this.work(evidence.global,1);if(evidence.end==='0')this.work(evidence.closing,1);
  this.publish();
 }
 private work(receipt:WorkReceipt,factor:number){const run=this.adjudicating||this.active!;for(const [id,quantity]of Object.entries(receipt)){const rule=ruleById.get(id);if(!rule||rule.category!=='Procedural work'||!decimal(quantity)){run.partial=true;continue;}if(['runtime','ownership'].includes(id)&&run.buckets[id+'|1'])continue;this.award(id,{quantity},factor);}}
 /** Capture ownership before asynchronous companion evidence; old work never enters a newer run. */
 async disclose(start:string,lines:readonly string[],authority:string|undefined,load:()=>Promise<readonly Discovery[]>){
  const run=this.active,verification=this.verification,packet=this.evidence;if(!run||!verification)return;
  let finds:readonly Discovery[]=[];let unavailable=false;
  try{finds=authority?await load():[];}catch{unavailable=true;}
  if(run!==this.active||run.status!=='active')return;
  try{if(!verification.disclose(start,lines,authority,finds,this.clock(),unavailable))return;}
  catch{unavailable=true;finds=[];if(!verification.disclose(start,lines,authority,[],this.clock(),true))return;}
  const byOrdinal=new Map(finds.map(d=>[d.assignment.ordinal,d]));this.adjudicating=run;
  try{
  for(const [index,text]of lines.entries()){
   const ordinal=BigInt(start)+BigInt(index),factor=cycleAuthority(ordinal).factor;
   const facts=packet?.cycles[String(ordinal)];if(facts)this.work(facts,factor);else if(packet?.complete!==true)run.partial=true;
   this.award('line',{},factor);this.award('character',{quantity:text.length},factor);this.award('separator',{},factor);
   const flavor=['Fizz','Buzz','FizzBuzz'].includes(text)?text.toLowerCase():'numeral';if(flavor!=='numeral')this.award(flavor,{},factor);
   for(const id of ['digitSum','zeroes','palindrome','identical','powerTen'])this.award(id,{ordinal},factor);
   if(!run.bingo.includes(flavor))run.bingo.push(flavor);if(run.bingo.length===4){run.bingo=[];this.count('bingo');}
   const discovery=byOrdinal.get(String(ordinal));if(discovery&&!unavailable){const c=discovery.companion,count=BigInt(run.identities[c.id]||'0')+1n;run.identities[c.id]=String(count);this.award('appointment',{rarity:c.rarity,paired:c.kind==='pair'?1:0,loyalty:count%BigInt(scoringPolicy.loyaltyEvery)===0n?1:0,first:count===1n?1:0},factor);this.award('entrance',{rarity:c.rarity});this.count('appointments');if(!run.rarities.includes(c.rarity)){run.rarities.push(c.rarity);this.count('rarities');}if(c.rarity==='Legendary')this.count('legendary');if(c.rarity==='Mythic')this.count('mythic');}
   this.count('lines');if(factor>1)this.count('boosted');
   if(ordinal%BigInt(scoringPolicy.reorganizationEvery)===0n)run.warrants=String(BigInt(run.warrants)+1n);
   if(/^10+$/.test(String(ordinal))){this.award('magnitude',{threshold:ordinal});this.count('magnitude');}
   if(BigInt(run.pendingResume)>0n){this.award('moveResume',{quantity:run.pendingResume});run.pendingResume='0';}
   if(packet&&String(ordinal)===packet.end)this.work(packet.closing,1);
   if(run===this.active)this.pendingWork.settle(String(ordinal));
  }
  run.verification=verification.snapshot();run.updatedAt=this.clock();if(unavailable)run.partial=true;
  }finally{this.adjudicating=undefined;}
  this.publish();
 }
 private award(id:string,facts:Facts={},factor=1){
  const r=this.adjudicating||this.active,rule=ruleById.get(id);if(!r||!rule)return;
  const quantity=BigInt(facts.quantity??1);if(quantity<0n)throw Error('Negative award quantity');
  const multiplier=rule.scope==='flat'?1:factor,points=meritPoints(id,facts,factor);if(points<=0n)return;
  this.queuePoints(this.adjudicating||rule.category==='Completion dividend'||id==='raceCompletion'?'banked':'earned',points,r.id);
  if(rule.category==='Completion dividend')r.dividend=String(BigInt(r.dividend)+points);else r.gross=String(BigInt(r.gross)+points);
  increment(r.categories as Record<string,string>,rule.category,points);
  const key=id+'|'+multiplier,bucket=r.buckets[key]??={quantity:'0',points:'0',awards:'0'};increment(bucket as unknown as Record<string,string>,'quantity',quantity);increment(bucket as unknown as Record<string,string>,'points',points);increment(bucket as unknown as Record<string,string>,'awards',1n);
  r.recent.push({rule:id,quantity:String(quantity),factor:String(multiplier),points:String(points),at:this.clock(),detail:Object.entries(facts).filter(([key])=>key!=='quantity').map(([key,value])=>key+'='+value).join('; ')});if(r.recent.length>scoringPolicy.recentReceipts)r.recent.splice(0,r.recent.length-scoringPolicy.recentReceipts);
 }
 private count(counter:string,amount=1n){
  const r=(this.adjudicating||this.active)!;increment(r.counters,counter,amount);
  for(const badge of badgeRules.filter(b=>b.counter===counter)){
   const progress=BigInt(r.counters[counter]),tier=badge.repeat?progress/BigInt(badge.target):progress>=BigInt(badge.target)?1n:0n,previous=BigInt(r.badges[badge.id]||'0');
   if(tier<=previous)continue;r.badges[badge.id]=String(tier);if(badge.award)this.award(badge.award,{quantity:tier-previous});
   const old=this.cabinet[badge.id];this.cabinet[badge.id]={firstEarned:old?.firstEarned||this.clock(),tier:old&&BigInt(old.tier)>tier?old.tier:String(tier)};
  }
 }
 tractionTrophy(id:string){
  if(this.presenting||!['frictionless-leadership','controlled-slide','streamlined-procedure'].includes(id))return false;
  let fresh=false;if(!this.cabinet[id]){this.cabinet[id]={firstEarned:this.clock(),tier:'1'};fresh=true;}
  if(this.active&&!this.active.badges[id]){this.active.badges[id]='1';this.active.counters[id]='1';fresh=true;}
  if(fresh)this.publish();return fresh;
 }
 startCustodial(id:number,runId=this.runId){
  const r=this.active;if(!r||r.id!==runId||!Number.isSafeInteger(id)||id<=Number(r.lastIncidents.custodial||0))return false;
  r.lastIncidents.custodial=String(id);this.custodial={id,run:r.id,receipts:new Set(),pests:new Set(),counts:{}};this.count('custodialDrives');this.publish();return true;
 }
 /** Physical identities are consumed by the world before this accounting callback. */
 felineAward(kind:FelineReward,id:string,runId?:string){
  if(this.presenting||!id||id.length>150)return false;
  const badge={cleanup:'felineCleanup',cleanupTen:'felineCleanupTen',dismissal:'felineDismissal',chauffeur:'felineChauffeur',caddie:'felineCaddie'}[kind];if(!badge)return false;
  const r=this.active,key=(r?.id||'practice')+':'+kind+':'+id;if(this.felineClaims.has(key))return false;
  // Only a live numerical run needs monetary receipt identities. Practice trophies are idempotent.
  if(r&&r.id===runId){this.felineClaims.add(key);if(kind==='cleanup'){this.count('felineCleanups');this.award('felineClean');}if(kind==='chauffeur'){this.count('felineDeliveries');this.award('felineDelivery');}r.badges[badge]='1';r.counters[badge]='1';}
  if(!this.cabinet[badge])this.cabinet[badge]={firstEarned:this.clock(),tier:'1'};this.publish();return true;
 }
 /** Only the authoritative intake calls this. Cabinet-only practice is intentional. */
 custodialCapture(drive:number,pest:number,species:PestId,captures:number,runId?:string){
  if(this.presenting||!Number.isSafeInteger(drive)||drive<1||!Number.isInteger(pest)||pest<1||pest>12||!Number.isInteger(captures)||captures<1||captures>12||!pestCatalog.some(p=>p.id===species))return false;
  const ids=[pestBadgeId(species),...(captures>=10?['pestTen']:[])];let fresh=false;
  for(const id of ids){if(!this.cabinet[id]){this.cabinet[id]={firstEarned:this.clock(),tier:'1'};fresh=true;}const r=this.active;if(r&&r.id===runId){r.badges[id]='1';r.counters[id==='pestTen'?id:'pest:'+species]='1';}}
  this.publish();return fresh;
 }
 custodialAward(rule:CustodialRule,drive:number,receipt:number,runId?:string){
  const r=this.active,c=this.custodial;if(!r||r.id!==runId||!c||c.id!==drive||c.run!==r.id||!Number.isSafeInteger(receipt)||receipt<0||receipt>12)return false;
  const key=rule+':'+receipt;if(c.receipts.has(key)||(c.counts[rule]||0)>=(ruleById.get(rule)?.cap||0))return false;
  const capture=['custodialStandard','custodialAgile','custodialExpert'].includes(rule);
  if(capture&&(c.pests.has(receipt)||c.pests.size>=12)||rule==='custodialEscape'&&!c.pests.has(receipt))return false;
  c.receipts.add(key);c.counts[rule]=(c.counts[rule]||0)+1;if(capture)c.pests.add(receipt);this.award(rule);this.publish();return true;
 }
 startIncident(kind:'flight'|'heist'|'race',id:string,ordinal:string,rarity:Rarity,runId=this.runId){
  const r=this.active;if(!r||runId!==r.id||r.incident||BigInt(ordinal)>BigInt(r.verification.through)||!rarityTables.rarity[rarity]||BigInt(id)<=BigInt(r.lastIncidents[kind]||'0'))return false;
  if(kind==='heist'&&BigInt(r.counters.heists||'0')>=BigInt(scoringPolicy.heistCaptureLimit))return false;
  r.lastIncidents[kind]=id;const opening=netPoints(r);r.incident={kind,id,ordinal,rarity,boost:cycleAuthority(ordinal).factor,counts:{},opening:String(opening),budget:String(kind==='heist'?heistFinancials(opening,0).budget:0),stolen:'0',recovered:'0',elapsed:0,settled:false,recoveryBasisPoints:'10000',resumed:false};this.publish();return true;
 }
 incidentWork(id:string,work:Readonly<Record<string,number>>,runId=this.runId,actorIndex?:number){
  const r=this.active,i=r?.incident;if(!r||!i||i.id!==id||r.id!==runId)return;
  if(actorIndex!==undefined&&(i.kind!=='race'||!Number.isInteger(actorIndex)||actorIndex<0||actorIndex>2))return;
  let changed=false;for(const [ruleId,quantity]of Object.entries(work)){const rule=ruleById.get(ruleId);if(!rule||!ruleId.startsWith(i.kind)||!Number.isSafeInteger(quantity)||quantity<0)continue;const key=actorIndex===undefined?ruleId:ruleId+'_'+actorIndex,total=BigInt(i.counts[ruleId]||'0'),before=BigInt(i.counts[key]||'0'),count=BigInt(Math.min(quantity,rule.cap??1)),remaining=BigInt(rule.cap??1)-total,delta=count-before<remaining?count-before:remaining;if(delta>0n){i.counts[key]=String(before+delta);i.counts[ruleId]=String(total+delta);this.pointActor=actorIndex;try{this.award(ruleId,{quantity:delta},i.boost*Number(rarityTables.rarity[i.rarity]));}finally{this.pointActor=undefined;}changed=true;}}
  if(changed)this.publish();
 }
 advanceHeist(id:string,elapsed:number,resolution?:'player'|'automatic'|'cancelled',runId=this.runId){
  const r=this.active,i=r?.incident;if(!r||!i||i.kind!=='heist'||i.id!==id||r.id!==runId||i.settled)return;
  if(!Number.isFinite(elapsed)||elapsed<i.elapsed)return;
  const f=heistFinancials(BigInt(i.opening),elapsed,resolution==='player'),delta=f.stolen-BigInt(i.stolen);
  i.elapsed=elapsed;i.stolen=String(f.stolen);i.recoveryBasisPoints=String(f.recoveryBasisPoints);r.stolen=String(BigInt(r.stolen)+delta);
  this.queuePoints('stolen',delta,r.id);
  if(resolution==='player'&&elapsed<scoringPolicy.chaseMs)this.queuePoints('recovered',f.recovery,r.id);
  if(resolution){i.settled=true;if(resolution==='player'&&elapsed<scoringPolicy.chaseMs){i.recovered=String(f.recovery);r.recovered=String(BigInt(r.recovered)+f.recovery);this.incidentWork(id,{heistCatch:1},runId);if(f.budget>0n&&f.stolen===0n)this.count('untouched');if(f.recovery>0n)this.count('reappropriation');this.count('heists');}}
  this.publish();
 }
 finishIncident(id:string,successful:boolean,personality?:string,runId=this.runId,race?:{underdog:boolean;relocated:boolean}){
  const r=this.active,i=r?.incident;if(!r||!i||i.id!==id||r.id!==runId)return;
  if(i.kind==='heist')(r.closedHeists??=[]).push(structuredClone(i));
  if(i.kind==='race'&&successful){this.count('races');if(race?.underdog)this.count('raceUnderdogs');if(race?.relocated)this.count('raceMoves');}
  if(i.kind==='flight'&&successful){if(personality&&!r.pilots.includes(personality)){r.pilots.push(personality);this.incidentWork(id,{flightFirstPilot:1},runId);this.count('pilots');}this.count('flights');}
  const earned=Object.entries(i.counts).reduce((sum,[rule,quantity])=>sum+(ruleById.has(rule)?meritPoints(rule,{quantity},i.boost*Number(rarityTables.rarity[i.rarity])):0n),0n);
  r.incident=undefined;this.publish();return earned;
 }
 reorganized(partitions:readonly string[],amenity:boolean,interrupted:boolean,runId=this.runId){
  const r=this.active;if(!r||r.id!==runId||BigInt(r.warrants)<1n)return false;
  r.warrants=String(BigInt(r.warrants)-1n);
  for(const [id,quantity]of Object.entries({moveCharter:1,movePack:8,moveRoom:8,moveUnpack:8,moveAddress:8,movePartition:8,moveRoute:56,moveAmenity:amenity?1:0,moveMinutes:1}))this.award(id,{quantity});
  for(const style of partitions)if(!r.partitions.includes(style)){r.partitions.push(style);this.count('partitions');}
  if(interrupted)r.pendingResume=String(BigInt(r.pendingResume)+1n);if(r.incident)r.incident.resumed=true;this.publish();return true;
 }
 resumedIncident(id:string,runId=this.runId){const r=this.active,i=r?.incident;if(!r||!i||i.id!==id||r.id!==runId||!i.resumed)return;i.resumed=false;this.incidentWork(id,{[i.kind+'Resume']:1},runId);if(BigInt(r.pendingResume)>0n){this.award('moveResume',{quantity:r.pendingResume});r.pendingResume='0';}this.publish();}
 inspect(kind:'biography'|'evidence'|'department'|'curiosity',identity:string){
  if(this.presenting){this.forwardInspection?.(kind,identity);return;}
  const r=this.active;if(!r||!identity||identity.length>200||kind==='biography'&&!r.identities[identity])return;
  const key=kind+'|'+identity;if(r.inspections.includes(key)||r.inspections.length>=10000)return;r.inspections.push(key);this.award(kind);
  if(kind==='department'&&!r.departments.includes(identity)){r.departments.push(identity);this.count('departments');}this.publish();
 }
 fire(){
  const r=this.active;if(this.presenting||!r||r.status!=='active')return false;
  this.collectEquipmentFine();const debit=evaluate(financialRules.firingPenalty,{availablePoints:netPoints(r)});
  r.firingDebits=String(debit);r.counters.firings='1';r.badges.fired='1';this.cabinet.fired??={firstEarned:this.clock(),tier:'1'};
  this.queuePoints('penalty',debit,r.id);this.finish('failed');return true;
 }
 finish(status:Exclude<PortfolioStatus,'active'>){
  if(this.presenting)return;
  const r=this.active;if(!r)return;
  if(status==='completed'&&(r.incident||r.verification.through!==r.verification.mandate))throw Error('Cannot bank unfinished proceedings');
  if(r.incident?.kind==='heist')(r.closedHeists??=[]).push(structuredClone(r.incident));
  this.collectEquipmentFine();
  if(status==='completed'&&BigInt(r.verification.through)>0n){r.equipmentBeforeDividend=r.equipmentDebits||'0';this.award('dividend',{completed:r.verification.through,netScore:netPoints(r)});this.count('completed');}
  r.incident=undefined;this.collectEquipmentFine();
  r.status=status;r.updatedAt=this.clock();this.verification?.close(status,this.clock());r.verification=this.verification!.snapshot();r.incident=undefined;this.active=undefined;this.verification=undefined;this.evidence=undefined;this.publish();
  this.pendingWork.clear();this.emitPoints({runId:r.id,kind:'pending',points:0n});
 }
}
export const scoreCategories=[...new Set(meritRules.map(r=>r.category))];
