import {parseDossier} from './onboarding-model.ts';
import {parsePrecedent,type PrecedentDossier} from './precedent-model.ts';
import {parseStructuredWork,type StructuredWork} from './scoring-evidence.ts';
export interface ExecutionEvent {ordinal:string|null;kind:string;office:string;finding:string;document:string|null}
export interface ExecutionPacket {text:string;events:ExecutionEvent[];omitted:number;cache:string;runtime:Record<string,unknown>;recorded:boolean;precedent?:PrecedentDossier;work?:StructuredWork}
export interface Folio {ordinal:string;text:string;events:readonly ExecutionEvent[];cache:string;recorded:boolean;runtime:Record<string,unknown>;narrative?:readonly string[];packet?:ExecutionPacket;packetContext?:{start:string;count:number}}
export async function readProclamation(response:Response):Promise<ExecutionPacket>{
 const runtime=JSON.parse(response.headers.get('X-SlopBuzz-Execution-Runtime')||'{}');
 const packet:ExecutionPacket={text:'',events:[] as ExecutionEvent[],omitted:0,cache:response.headers.get('X-SlopBuzz-Cache')||'UNKNOWN',runtime,recorded:false};
 const precedent=response.headers.get('X-SlopBuzz-Precedent-Trace');
 if(precedent&&precedent.length<=8192)try{const data=parsePrecedent(JSON.parse(precedent));if(data.purpose==='MANDATE')packet.precedent=data;}catch{/* Optional court papers must not prevent disclosure of correct numerical output. */}
 if(!response.headers.get('Content-Type')?.includes('application/json')){
  const raw=response.headers.get('X-SlopBuzz-Onboarding-Trace');
  if(raw&&raw.length<=8192)try{const personnel=parseDossier(JSON.parse(raw));if(personnel.purpose==='MANDATE')packet.events=personnel.steps.map(step=>({ordinal:'1',kind:'HR_'+step.state,office:step.office,finding:step.finding,document:step.document}));}catch{/* A missing optional dossier must not erase the observed output. */}
  return {...packet,text:await response.text()};
 }
 const data=await response.json();
 if(data?.schema!=='slopbuzz-execution/v1'||typeof data.text!=='string'||!Array.isArray(data.trace?.events)||data.trace.events.length>50000||!Number.isSafeInteger(data.trace.omitted)||data.trace.omitted<0||data.trace.events.some((e:ExecutionEvent)=>!e||(e.ordinal!==null&&(typeof e.ordinal!=='string'||!/^\d+$/.test(e.ordinal)))||['kind','office','finding'].some(k=>typeof(e as unknown as Record<string,unknown>)[k]!=='string')||(e.document!==null&&typeof e.document!=='string')))throw new Error('The execution dossier could not be read. No second mandate was submitted.');
 return {...packet,text:data.text,events:data.trace.events,omitted:data.trace.omitted,recorded:true,work:parseStructuredWork(data.trace.work)};
}
