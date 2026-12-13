import {test,type TestContext} from 'node:test';
import assert from 'node:assert/strict';
import {LiveOfficeConnection} from '../web/live-office-connection.ts';
import {LiveOfficeEngine} from '../web/live-office-engine.ts';
import {EnterpriseScoringService} from '../web/scoring-service.ts';
import type {LiveOfficeMessage,LiveOfficeReply} from '../web/live-office-protocol.ts';

const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
async function connectionFixture(t:TestContext){
 const document=Object.assign(new EventTarget(),{hidden:false,body:{dataset:{sitePage:'demo'}},hasFocus:()=>true}),window=new EventTarget();
 const globals={document,location:{href:'https://office.test/demo/'},localStorage:{getItem:()=>null},addEventListener:window.addEventListener.bind(window)};
 for(const [key,value] of Object.entries(globals)){const original=Object.getOwnPropertyDescriptor(globalThis,key);Object.defineProperty(globalThis,key,{configurable:true,value});t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else Reflect.deleteProperty(globalThis,key);});}
 const sent:LiveOfficeMessage[]=[];
 const port={onmessage:null as null|((event:{data:LiveOfficeReply})=>void),start(){},close(){},postMessage(message:LiveOfficeMessage){sent.push(message);}};
 const connection=new LiveOfficeConnection({port} as unknown as SharedWorker);t.after(()=>connection.close());
 const receive=(data:LiveOfficeReply)=>port.onmessage!({data});
 const joined=new LiveOfficeEngine('first',{request:async()=>new Response(),proclamation:async()=>new Response()},new EnterpriseScoringService()).joined();
 joined.snapshot.run='retained-run';joined.snapshot.status='completed';joined.snapshot.sequence=100;
 const ready=async(session='first',sequence=100)=>{const request=sent.filter(m=>m.kind==='connect').at(-1)!;receive({kind:'ready',id:request.id,session});await flush();receive({...joined,snapshot:{...joined.snapshot,session,sequence}});await flush();};
 receive({kind:'hello',instance:'one'});const opening=connection.connect({mode:'browser',revision:'test',assets:'assets/'},'https://office.test/');await ready();await opening;connection.presenterReady();
 return {connection,sent,receive,ready,joined};
}
test('a replaced worker handshakes once and accepts its fresh sequence without replaying commands',async t=>{
 const f=await connectionFixture(t);f.connection.command({kind:'pause',value:true});f.receive({kind:'presenter',audio:true,publisher:true});
 f.receive({kind:'hello',instance:'one'});assert.equal(f.sent.filter(m=>m.kind==='connect').length,1);
 f.receive({kind:'hello',instance:'two'});f.receive({kind:'hello',instance:'two'});assert.equal(f.sent.filter(m=>m.kind==='connect').length,2);assert.equal(f.connection.audio,false);assert.equal(f.connection.publisher,false);
 f.connection.command({kind:'pause',value:false});assert.equal(f.sent.filter(m=>m.kind==='command').length,1);
 await f.ready('second',0);assert.equal(f.connection.snapshot!.sequence,0);assert.equal(f.connection.session,'second');
 const commands=f.sent.filter(m=>m.kind==='command');assert.equal(commands.length,2);assert.equal(commands[1].command.session,'second');assert.deepEqual(commands[1].command.action,{kind:'pause',value:false});
 f.receive({...f.joined,snapshot:{...f.joined.snapshot,session:'second',sequence:5}});f.receive({...f.joined,snapshot:{...f.joined.snapshot,session:'second',sequence:4}});assert.equal(f.connection.snapshot!.sequence,5);
});
test('worker replacement rejects an unknown numerical outcome and sends only new requests after reconnection',async t=>{
 const f=await connectionFixture(t),request=f.connection.proclamation('/fizzbuzz?limit=3');
 const rejected=assert.rejects(request,/not resubmitted; inspect the audit/);f.receive({kind:'hello',instance:'two'});await rejected;
 const next=f.connection.request('/health');assert.equal(f.sent.filter(m=>m.kind==='request').length,1);await f.ready('second',0);
 const requests=f.sent.filter(m=>m.kind==='request');assert.deepEqual(requests.map(m=>m.path),['/fizzbuzz?limit=3','/health']);
 f.receive({kind:'reply',id:requests[1].id,result:{status:200,headers:{},body:'healthy'}});assert.equal(await(await next).text(),'healthy');
});
test('closing a reconnecting view rejects unsent work and never submits it later',async t=>{
 const f=await connectionFixture(t);f.receive({kind:'hello',instance:'two'});const next=f.connection.proclamation('/fizzbuzz?limit=15');const rejected=assert.rejects(next,/view closed/);
 f.connection.close();await rejected;await flush();assert.equal(f.sent.filter(m=>m.kind==='request').length,0);
});
test('a refused replacement handshake reports the failure without replaying work',async t=>{
 const f=await connectionFixture(t),notices:string[]=[];f.connection.subscribe(event=>{if(event.kind==='rejected')notices.push(event.reason);});
 f.receive({kind:'hello',instance:'two'});const next=f.connection.request('/health'),rejected=assert.rejects(next,/older page owns/);const connect=f.sent.filter(m=>m.kind==='connect').at(-1)!;
 f.receive({kind:'reply',id:connect.id,error:'An older page owns the audit runtime.'});await rejected;await flush();assert.equal(f.sent.filter(m=>m.kind==='request').length,0);assert.ok(notices.some(n=>n.includes('older page owns')));
});
