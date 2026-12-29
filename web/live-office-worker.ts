import {LiveDiscoveryLedger} from './live-office-discoveries.ts';
import {startRuntimeOwner} from './runtime-owner';
import {parseLayoutToken,layoutToken,foundingEstate} from './office-layout';
import {readDesign,type OfficeDesign} from './office-design-model';
/// <reference lib="webworker" />
import {BrowserRuntimeClient,ServerRuntimeClient} from './runtime-core.ts';
import {LiveOfficeEngine,type LiveRuntime} from './live-office-engine.ts';
import {EnterpriseScoringService} from './scoring-service.ts';
import {LiveOfficeStorage} from './live-office-storage.ts';
import {LiveOfficeDelivery} from './live-office-delivery.ts';
import {liveOfficeProtocol,type LiveOfficeMessage,type LiveOfficeReply} from './live-office-protocol.ts';
declare const self:SharedWorkerGlobalScope;
interface Client {id:string;port:MessagePort;delivery:LiveOfficeDelivery;visible:boolean;eligible:boolean;focused:boolean;last:number;ready:boolean;presenting?:boolean;editing?:boolean}
const clients=new Set<Client>();let engine:LiveOfficeEngine|undefined,runtime:LiveRuntime,initializing:Promise<void>|undefined,revision='',audio:Client|undefined,publisher:Client|undefined;
const instance=crypto.randomUUID();
let checkpoint=()=>{};
function post(client:Client,message:LiveOfficeReply){client.delivery.post(message);}
function election(){
 const previousAudio=audio,previousPublisher=publisher;
 const eligible=[...clients].filter(c=>c.ready&&c.visible&&c.eligible);
 audio=eligible.find(c=>c.focused)||eligible.find(c=>c===audio)||eligible[0];
 const presenters=[...clients].filter(c=>c.ready&&c.presenting);
 publisher=presenters.find(c=>c===publisher&&c.visible)||presenters.find(c=>c.visible)||presenters.find(c=>c===publisher)||presenters[0];
 if(audio!==previousAudio||publisher!==previousPublisher)for(const c of clients)post(c,{kind:'presenter',audio:c===audio,publisher:c===publisher});
}
self.onconnect=event=>{
 const port=event.ports[0];
 const delivery=new LiveOfficeDelivery(message=>{try{port.postMessage(message);}catch{clients.delete(client);}},()=>engine!.joined());
 const client:Client={id:crypto.randomUUID(),port,delivery,visible:false,eligible:false,focused:false,last:Date.now(),ready:false};clients.add(client);client.port.start();
 client.port.onmessage=async (event:MessageEvent<LiveOfficeMessage>)=>{
  const message=event.data;client.last=Date.now();
  try{
   if(message.kind==='connect'){
    if(message.protocol!==liveOfficeProtocol)throw Error('This tour uses a different office protocol. Open it from the running demo.');
    initializing??=(async()=>{
     revision=message.config.revision;
     const ownership=new AbortController();
     if(message.config.mode==='browser')void startRuntimeOwner({config:message.config,scope:message.scope},true,ownership.signal).catch(error=>{if(!ownership.signal.aborted)console.error('Shared runtime ownership failed',error);});
     runtime=message.config.mode==='server'?new ServerRuntimeClient(message.config):new BrowserRuntimeClient(message.config,message.scope,undefined,false,true);
     if(message.config.mode==='browser'){
      const owner=await(runtime as BrowserRuntimeClient).ownerIdentity();
      if(!owner.leader.startsWith('live:')||owner.revision!==message.config.revision){ownership.abort();(runtime as BrowserRuntimeClient).close();throw Error('An older page owns the audit runtime. This tab can use ordinary playback; close the older pages and reload to enable shared tours.');}
     }
     // Import legacy receipts only after this session owns the runtime. A
     // fallback beside an older tab must not leave a stale migration behind.
     const storage=await LiveOfficeStorage.open('slopbuzz:live-office:'+message.scope,message.legacy);
     const scoreStorage={getItem:(key:string)=>storage.getItem(key),setItem:(key:string,value:string)=>{storage.setItem(key,value);if(!storage.persistent)throw Error('Persistent score storage is unavailable.');}};
     const scoring=new EnterpriseScoringService(scoreStorage);scoring.checkpoint();
     let layout=foundingEstate,design:OfficeDesign|undefined,policy:unknown,puttingSaved:unknown,savedRun:unknown;try{puttingSaved=JSON.parse(storage.getItem('slopbuzz:putting:v1')||'null');}catch{}
     try{const saved=JSON.parse(storage.getItem('session')||'null');if(saved){savedRun=saved;layout=parseLayoutToken(layoutToken(saved.layout));if(saved.design)design=readDesign(saved.design);if(saved.run===scoring.snapshot().current?.id)policy=saved.policy;puttingSaved=saved.putting??puttingSaved;}}catch{}
     let custodialSaved:unknown;try{custodialSaved=JSON.parse(storage.getItem('custodial')||storage.getItem('slopbuzz:custodial:v1')||'null');}catch{}
     let felineSaved:unknown;try{felineSaved=JSON.parse(storage.getItem('feline')||storage.getItem('slopbuzz:feline:v1')||'null');}catch{}
     const felineMesses=storage.entries('feline-mess:').flatMap(([,value])=>{try{return[JSON.parse(value)];}catch{return[];}});
     let tractionSaved:unknown;try{tractionSaved=JSON.parse(storage.getItem('slopbuzz:traction:v1')||'null');}catch{}
     engine=new LiveOfficeEngine(crypto.randomUUID(),runtime,scoring,layout,new LiveDiscoveryLedger(storage),design,policy,custodialSaved,puttingSaved,savedRun,felineSaved,felineMesses,tractionSaved);
     checkpoint=()=>{storage.setItem('slopbuzz:traction:v1',JSON.stringify(engine!.traction.saved()));engine!.feline.storageAvailable(storage.persistent);storage.setItem('feline',JSON.stringify(engine!.feline.saved()));storage.setItem('session',JSON.stringify(engine!.snapshot()));storage.setItem('custodial',JSON.stringify(engine!.custodial.saved()));};
     let persistedAt=0,lastGolf='';engine.subscribe(event=>{
      if(event.kind==='feline-messes'){for(const m of event.delta.added)storage.setItem('feline-mess:'+m.id,JSON.stringify(m));for(const id of event.delta.removed)storage.removeItem('feline-mess:'+id);checkpoint();}
      // A run has one usage event even when several pages present it. Usage is
      // transient and is never included in an attachment or catch-up archive.
      if(event.kind==='usage'){if(publisher?.ready)post(publisher,event);return;}
      for(const c of clients)if(c.ready)post(c,event);
      const golf=engine!.putting.revision;
      if(event.kind==='score'||event.kind==='snapshot'&&(Date.now()-persistedAt>1000||golf!==lastGolf)){persistedAt=Date.now();lastGolf=golf;engine!.putting.storageAvailable(storage.persistent);checkpoint();}
     });
     setInterval(()=>{engine!.tick(performance.now());for(const c of clients){if(Date.now()-c.last>45000){clients.delete(c);engine!.releaseView(c.id);}else c.delivery.flush();}engine!.incidents.designEditing=[...clients].some(c=>c.editing);election();},50);
    })();
    await initializing;
    if(message.config.revision!==revision)throw Error('This live office belongs to another release. Keep its existing tabs open and open the tour from that demo.');
    const notice=message.session&&message.session!==engine!.session?'That live session has ended. Its saved score remains in this browser. This view is connected to the current office; no old mandate was restarted.':undefined;
    client.ready=true;post(client,{kind:'ready',id:message.id,session:engine!.session,view:client.id,notice});post(client,engine!.joined());election();return;
   }
   if(!client.ready||!engine)throw Error('The live office is not connected.');
   if(message.kind==='request'){
    const response=await(message.proclamation?runtime.proclamation(message.path):runtime.request(message.path,{method:message.method,headers:message.headers}));
    post(client,{kind:'reply',id:message.id,result:{status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()}});
   }else if(message.kind==='command'){
    if(message.command.action.kind==='design'){client.editing=message.command.action.editing;message.command.action.editing=[...clients].some(c=>c.editing);}
    // Explicit changes must not wait for the periodic animation checkpoint.
    if(engine.command(message.command,client.id)&&message.command.action.kind!=='custodial-input')checkpoint();
   }
   else if(message.kind==='ack'){delivery.acknowledge(message.sequence);}
   else if(message.kind==='presence'){if(!clients.has(client)){clients.add(client);delivery.synchronize();}Object.assign(client,{visible:message.visible,eligible:message.eligible,focused:message.focused,presenting:message.presenting});engine.custodial.presence(client.id,message.visible&&message.focused&&message.eligible);delivery.visible=message.visible;delivery.flush();election();}
   else if(message.kind==='detach'){clients.delete(client);engine.releaseView(client.id);checkpoint();client.port.close();engine.incidents.designEditing=[...clients].some(c=>c.editing);election();}
  }catch(error){if('id'in message)post(client,{kind:'reply',id:message.id,error:(error as Error).message});else post(client,{kind:'rejected',id:'',reason:(error as Error).message});}
 };
 // Some browsers recreate a shared worker while retaining a page's port.
 // Announce each instance so that surviving views can repeat only the handshake.
 post(client,{kind:'hello',instance});
};
