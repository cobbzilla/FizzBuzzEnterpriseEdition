import {LiveDiscoveryLedger} from './live-office-discoveries.ts';
import {startRuntimeOwner} from './runtime-owner';
import {parseLayoutToken,layoutToken,foundingEstate} from './office-layout';
import {readDesign,type OfficeDesign} from './office-design-model';
/// <reference lib="webworker" />
import {BrowserRuntimeClient,ServerRuntimeClient} from './runtime-core.ts';
import {LiveOfficeEngine,type LiveRuntime} from './live-office-engine.ts';
import {EnterpriseScoringService} from './scoring-service.ts';
import {LiveOfficeStorage} from './live-office-storage.ts';
import {liveOfficeProtocol,type LiveOfficeMessage,type LiveOfficeReply} from './live-office-protocol.ts';
declare const self:SharedWorkerGlobalScope;
interface Client {port:MessagePort;visible:boolean;eligible:boolean;focused:boolean;last:number;ready:boolean;presenting?:boolean;awaiting?:boolean;sentSequence?:number;resync?:boolean;pendingSnapshot?:Extract<LiveOfficeReply,{kind:'snapshot'}>;sentAt?:number;editing?:boolean}
const clients=new Set<Client>();let engine:LiveOfficeEngine|undefined,runtime:LiveRuntime,initializing:Promise<void>|undefined,revision='',audio:Client|undefined,publisher:Client|undefined;
function post(client:Client,message:LiveOfficeReply){
 if(['score','packet','disclosed','discoveries'].includes(message.kind)&&(!client.visible||client.awaiting&&Date.now()-(client.sentAt||0)>250)){client.resync=true;return;}
 if(message.kind==='snapshot'){
  if(client.resync&&!client.awaiting&&client.visible){resync(client);return;}
  if(client.awaiting||!client.visible&&Date.now()-(client.sentAt||0)<1000){client.pendingSnapshot=message;return;}
 }
 if(message.kind==='snapshot'||message.kind==='joined'){client.awaiting=true;client.sentSequence=message.snapshot.sequence;client.sentAt=Date.now();client.pendingSnapshot=undefined;}
 try{client.port.postMessage(message);}catch{clients.delete(client);}
}
function resync(client:Client){client.resync=false;post(client,engine!.joined());}
function election(){
 const previousAudio=audio,previousPublisher=publisher;
 const eligible=[...clients].filter(c=>c.ready&&c.visible&&c.eligible);
 audio=eligible.find(c=>c.focused)||eligible.find(c=>c===audio)||eligible[0];
 const presenters=[...clients].filter(c=>c.ready&&c.presenting);
 publisher=presenters.find(c=>c===publisher&&c.visible)||presenters.find(c=>c.visible)||presenters.find(c=>c===publisher)||presenters[0];
 if(audio!==previousAudio||publisher!==previousPublisher)for(const c of clients)post(c,{kind:'presenter',audio:c===audio,publisher:c===publisher});
}
self.onconnect=event=>{
 const client:Client={port:event.ports[0],visible:false,eligible:false,focused:false,last:Date.now(),ready:false};clients.add(client);client.port.start();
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
     let layout=foundingEstate,design:OfficeDesign|undefined;
     try{const saved=JSON.parse(storage.getItem('session')||'null');if(saved){layout=parseLayoutToken(layoutToken(saved.layout));if(saved.design)design=readDesign(saved.design);}}catch{}
     engine=new LiveOfficeEngine(crypto.randomUUID(),runtime,scoring,layout,new LiveDiscoveryLedger(storage),design);
     let persistedAt=0;engine.subscribe(event=>{for(const c of clients)if(c.ready)post(c,event);if(event.kind==='snapshot'&&(Date.now()-persistedAt>1000||!['running','requesting'].includes(event.snapshot.status))){persistedAt=Date.now();storage.setItem('session',JSON.stringify(event.snapshot));}});
     setInterval(()=>{engine!.tick(performance.now());for(const c of clients){if(Date.now()-c.last>45000)clients.delete(c);else if(c.resync&&c.visible&&!c.awaiting)resync(c);else if(c.pendingSnapshot&&!c.awaiting)post(c,c.pendingSnapshot);}engine!.incidents.designEditing=[...clients].some(c=>c.editing);election();},50);
    })();
    await initializing;
    if(message.config.revision!==revision)throw Error('This live office belongs to another release. Keep its existing tabs open and open the tour from that demo.');
    const notice=message.session&&message.session!==engine!.session?'That live session has ended. Its saved score remains in this browser. This view is connected to the current office; no old mandate was restarted.':undefined;
    client.ready=true;post(client,{kind:'ready',id:message.id,session:engine!.session,notice});post(client,engine!.joined());election();return;
   }
   if(!client.ready||!engine)throw Error('The live office is not connected.');
   if(message.kind==='request'){
    const response=await(message.proclamation?runtime.proclamation(message.path):runtime.request(message.path,{method:message.method,headers:message.headers}));
    post(client,{kind:'reply',id:message.id,result:{status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()}});
   }else if(message.kind==='command'){
    if(message.command.action.kind==='design'){client.editing=message.command.action.editing;message.command.action.editing=[...clients].some(c=>c.editing);}
    engine.command(message.command);
   }
   else if(message.kind==='ack'){if(message.sequence!==client.sentSequence)return;client.awaiting=false;if(client.resync&&client.visible)resync(client);else if(client.pendingSnapshot)post(client,client.pendingSnapshot);}
   else if(message.kind==='presence'){if(!clients.has(client)){clients.add(client);resync(client);}Object.assign(client,{visible:message.visible,eligible:message.eligible,focused:message.focused,presenting:message.presenting});if(client.resync&&client.visible&&!client.awaiting)resync(client);election();}
   else if(message.kind==='detach'){clients.delete(client);client.port.close();engine.incidents.designEditing=[...clients].some(c=>c.editing);election();}
  }catch(error){if('id'in message)post(client,{kind:'reply',id:message.id,error:(error as Error).message});else post(client,{kind:'rejected',id:'',reason:(error as Error).message});}
 };
};
