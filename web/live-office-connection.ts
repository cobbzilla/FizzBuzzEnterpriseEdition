import type {RuntimeConfig} from './contracts.ts';
import {liveOfficeProtocol,type LiveOfficeAction,type LiveOfficeEvent,type LiveOfficeMessage,type LiveOfficeReply,type LiveOfficeSnapshot} from './live-office-protocol.ts';
import {liveLegacyKeys} from './live-office-storage.ts';

/** One connection per page, also used by independently bundled page controllers. */
export class LiveOfficeConnection {
 private pending=new Map<string,{resolve:(message:LiveOfficeReply)=>void;reject:(error:Error)=>void;timer:ReturnType<typeof setTimeout>}>();
 private listeners=new Set<(event:LiveOfficeEvent)=>void>();
 private heartbeat?:ReturnType<typeof setInterval>;private closed=false;private presenting=false;
 private instance?:string;private opening?:Promise<void>;private configuration?:Extract<LiveOfficeMessage,{kind:'connect'}>;
 snapshot?:LiveOfficeSnapshot;joined?:Extract<LiveOfficeEvent,{kind:'joined'}>;audio=false;publisher=false;session='';view='';notice='';
 private readonly worker:SharedWorker;
 constructor(worker:SharedWorker){this.worker=worker;worker.port.onmessage=event=>this.receive(event.data);worker.port.start();}
 private receive(message:LiveOfficeReply){
  if(message.kind==='hello'){
   const restarted=this.instance!==undefined&&this.instance!==message.instance;this.instance=message.instance;
   if(restarted&&!this.closed){
    this.failPending('The browser restarted the shared runtime. Pending operations were not resubmitted; inspect the audit before trying again.');
    this.receive({kind:'presenter',audio:false,publisher:false});
    void this.handshake().catch(error=>this.receive({kind:'rejected',id:'',reason:(error as Error).message}));
   }
   return;
  }
  if('id'in message){const waiter=this.pending.get(message.id);if(waiter){clearTimeout(waiter.timer);this.pending.delete(message.id);if(message.kind==='reply'&&message.error)waiter.reject(Error(message.error));else waiter.resolve(message);}}
  if(message.kind==='reply'||message.kind==='ready')return;
  if((message.kind==='snapshot'||message.kind==='joined')&&this.snapshot&&message.snapshot.session===this.snapshot.session&&message.snapshot.sequence<this.snapshot.sequence){if(!this.closed)this.send({kind:'ack',sequence:message.snapshot.sequence});return;}
  if(message.kind==='snapshot')this.snapshot=message.snapshot;
  if(message.kind==='joined'){this.joined=message;this.snapshot=message.snapshot;}
  if(this.joined){
   if(message.kind==='traction'&&this.joined.traction){const cells=new Map(this.joined.traction.cells);for(const [key,at]of message.delta.set)cells.set(key,at);for(const key of message.delta.removed)cells.delete(key);this.joined.traction={...this.joined.traction,cells:[...cells],estate:message.delta.estate??this.joined.traction.estate,floors:message.delta.floors??this.joined.traction.floors};}
   if(message.kind==='feline-messes'){const records=new Map((this.joined.messes||[]).map(m=>[m.id,m]));for(const m of message.delta.added)records.set(m.id,m);for(const id of message.delta.removed)records.delete(id);this.joined.messes=[...records.values()];}
   if(message.kind==='snapshot'){if(this.joined.snapshot.run!==message.snapshot.run){this.joined.folios=[];this.joined.finds=[];this.joined.packet=undefined;this.joined.headers={};}this.joined.snapshot=message.snapshot;}
   if(message.kind==='score'){this.joined.score=message.state;this.joined.pending=message.pending;}
   if(message.kind==='discoveries')this.joined.discoveries=message.state;
   if(message.kind==='packet'){this.joined.packet=message.packet;this.joined.headers=message.headers;}
   if(message.kind==='disclosed'){this.joined.folios=[...this.joined.folios,...message.folios].slice(-1000);this.joined.finds=[...this.joined.finds,...message.finds].slice(-100);}
  }
  if(message.kind==='presenter'){this.audio=message.audio;this.publisher=message.publisher;}
  try{for(const listener of this.listeners)listener(message);}
  finally{if((message.kind==='snapshot'||message.kind==='joined')&&!this.closed)this.send({kind:'ack',sequence:message.snapshot.sequence});}
 }
 private send(message:LiveOfficeMessage){if(this.closed)throw Error('The live office connection has closed.');this.worker.port.postMessage(message);}
 private rpc(message:Extract<LiveOfficeMessage,{id:string}>,timeout=120000){return new Promise<LiveOfficeReply>((resolve,reject)=>{const timer=setTimeout(()=>{this.pending.delete(message.id);reject(Error('The shared runtime stopped responding. The outcome is unknown; inspect the audit before resubmitting.'));},timeout);this.pending.set(message.id,{resolve,reject,timer});try{this.send(message);}catch(error){clearTimeout(timer);this.pending.delete(message.id);reject(error);}});}
 private failPending(reason:string){for(const p of this.pending.values()){clearTimeout(p.timer);p.reject(Error(reason));}this.pending.clear();}
 private handshake(){
  const opening=(async()=>{const reply=await this.rpc({...this.configuration!,id:crypto.randomUUID(),session:this.session||this.configuration!.session},15000);
   if(reply.kind!=='ready')throw Error('The shared office could not be opened.');this.session=reply.session;this.view=reply.view||'';this.notice=reply.notice||'';
  })();
  this.opening=opening;void opening.then(()=>{if(this.opening===opening){this.opening=undefined;this.presence();}},()=>{});return opening;
 }
 async connect(config:RuntimeConfig,scope:string){
  const legacy:Record<string,string>={};try{const keys=[...liveLegacyKeys];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&/^slopbuzz:feline:v1:mess:[1-9][0-9]*$/.test(key))keys.push(key);}for(const key of keys){const value=localStorage.getItem(key);if(value)legacy[key]=value;}}catch{}
  this.configuration={kind:'connect',id:'',protocol:liveOfficeProtocol,config,scope,session:new URL(location.href).searchParams.get('session')||undefined,legacy};await this.handshake();
  const presence=()=>this.presence();for(const event of ['visibilitychange','site-page-change','demo-desk-change'])document.addEventListener(event,presence);
  let beat=0;addEventListener('focus',presence);addEventListener('blur',presence);this.heartbeat=setInterval(()=>{if(++beat%5===0||this.snapshot?.custodial?.drive?.owner===this.view)presence();},1000);this.presence();
  addEventListener('pagehide',event=>{if((event as PageTransitionEvent).persisted)this.send({kind:'presence',visible:false,eligible:false,focused:false,presenting:this.presenting});else this.close();});addEventListener('pageshow',()=>this.presence());return this;
 }
 presenterReady(){this.presenting=true;this.presence();}
 presence(){if(this.closed||this.opening)return;this.send({kind:'presence',visible:!document.hidden,eligible:this.presenting&&document.body?.dataset.sitePage==='demo',focused:document.hasFocus(),presenting:this.presenting});}
 subscribe(listener:(event:LiveOfficeEvent)=>void){this.listeners.add(listener);if(this.joined)listener({...this.joined,snapshot:this.snapshot||this.joined.snapshot});return()=>this.listeners.delete(listener);}
 command(action:LiveOfficeAction){
  if(!this.snapshot)return;const run=this.snapshot.run;
  const send=()=>{if(run!==this.snapshot?.run){this.receive({kind:'rejected',id:'',reason:'The run changed before this action could be sent.'});return;}this.send({kind:'command',command:{id:crypto.randomUUID(),session:this.session,run,action}});};
  if(this.opening)void this.opening.then(send).catch(error=>this.receive({kind:'rejected',id:'',reason:(error as Error).message}));else send();
 }
 async request(path:string,options:RequestInit={},proclamation=false){if(this.opening)await this.opening;const reply=await this.rpc({kind:'request',id:crypto.randomUUID(),path,method:options.method,headers:Object.fromEntries(new Headers(options.headers)),proclamation});if(reply.kind!=='reply'||!reply.result)throw Error('Unrecognized runtime reply.');return new Response(reply.result.body,{status:reply.result.status,headers:reply.result.headers});}
 proclamation(path:string){return this.request(path,{},true);}
 close(){if(this.closed)return;this.send({kind:'detach'});this.closed=true;clearInterval(this.heartbeat);this.worker.port.close();this.failPending('The view closed; the shared run may still be active.');}
}
const connectionKey=Symbol.for('slopbuzz:live-office-connection:v1');
type Host=typeof globalThis&{[connectionKey]?:Promise<LiveOfficeConnection|undefined>};
export async function connectLiveOffice(config:RuntimeConfig,scope:string):Promise<LiveOfficeConnection|undefined>{
 const host=globalThis as Host;
 return host[connectionKey]??=(async()=>{
  if(typeof SharedWorker==='undefined'){document.documentElement.dataset.liveOfficeUnavailable='This browser does not support shared office sessions. The demo and live tour run together in this tab.';return;}
  let connection:LiveOfficeConnection|undefined;
  try{connection=new LiveOfficeConnection(new SharedWorker(new URL(config.assets+'live-office-worker.js',scope),{name:'slopbuzz-live-v1:'+scope+':'+config.revision}));return await connection.connect(config,scope);}
  catch(error){connection?.close();document.documentElement.dataset.liveOfficeUnavailable=(error as Error).message;console.info('Separate-tab tours unavailable:',(error as Error).message);return;}
 })();
}
