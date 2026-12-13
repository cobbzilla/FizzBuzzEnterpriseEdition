export interface PrecedentDecision {office:string;state:'APPROVED'|'REJECTED'|'NOT_REACHED';rule:string;received:string;finding:string;document:string}
export interface PrecedentDossier {schema:'slopbuzz-precedent/v1';caseId:string;purpose:'MANDATE'|'REHEARSAL';limit:number;repositoryLimit:number;bodyCharacters:number;certifiedLines:number|null;status:'APPROVED'|'REJECTED';steps:PrecedentDecision[]}
export function parsePrecedent(value:unknown):PrecedentDossier {
 const d=value as PrecedentDossier;
 if(!d||d.schema!=='slopbuzz-precedent/v1'||!['MANDATE','REHEARSAL'].includes(d.purpose)||typeof d.caseId!=='string'||!['APPROVED','REJECTED'].includes(d.status)||!Number.isSafeInteger(d.limit)||d.limit<0||d.limit>1000||!Number.isSafeInteger(d.repositoryLimit)||!Number.isSafeInteger(d.bodyCharacters)||d.bodyCharacters<0||!Array.isArray(d.steps)||d.steps.length!==5||d.steps.some(s=>!s||!['APPROVED','REJECTED','NOT_REACHED'].includes(s.state)||['office','rule','received','finding','document'].some(k=>typeof (s as unknown as Record<string,unknown>)[k]!=='string')))throw new Error('The court returned an unrecognized case file.');
 const rejected=d.steps.findIndex(s=>s.state==='REJECTED');
 if(d.status==='APPROVED'?(d.certifiedLines!==d.limit||d.steps.some(s=>s.state!=='APPROVED')):(d.certifiedLines!==null||rejected<0||d.steps.some((s,i)=>s.state!==(i<rejected?'APPROVED':i===rejected?'REJECTED':'NOT_REACHED'))))throw new Error('The court returned inconsistent decisions.');
 return d;
}
