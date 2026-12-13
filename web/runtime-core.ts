import type {RuntimeClient,RuntimeConfig,WorkerReply} from './contracts.ts';
import {isTransientOperation,runtimeProtocol} from './runtime-protocol.ts';
export class BrowserRuntimeClient implements RuntimeClient {
  private channel: BroadcastChannel;
  private worker?: Worker;
  private pending = new Map<string, (reply: WorkerReply) => void>();
  private compatibleOwners = new Map<string, Promise<void>>();
  private transientClient?: BrowserRuntimeClient;
  private narrativeCapabilities=new Map<string,Promise<Record<string,unknown>>>();
  private closed=false;private readonly onHide=()=>this.close();
  constructor(private configuration:RuntimeConfig, private readonly scope:string, isolated?: string, transient = false, externalOwner=false) {
    if (!navigator.locks || !globalThis.crypto?.subtle) throw new Error('This browser requires a secure context, Web Locks, IndexedDB and Web Crypto.');
    this.channel = new BroadcastChannel(`slopbuzz:${scope}${isolated ? `:rehearsal:${isolated}` : ''}`);
    this.channel.onmessage = (event: MessageEvent<WorkerReply>) => this.pending.get(event.data.id)?.(event.data);
    if(!externalOwner){this.worker = new Worker(new URL(`${configuration.assets}runtime-worker.js`, scope));this.worker.postMessage({config: configuration, scope, isolated, transient});}
    addEventListener('pagehide', this.onHide, {once: true});
  }
  close() {if(this.closed)return;this.closed=true;removeEventListener('pagehide',this.onHide);this.transientClient?.close();this.worker?.terminate();this.channel.close();}
  private async owner(): Promise<WorkerReply> {
    if(this.closed)throw Error('This runtime client has been closed.');
    const id = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const send = () => this.channel.postMessage({kind: 'hello', id, revision: this.configuration.revision});
      const retry = setInterval(send, 150);
      const timeout = setTimeout(() => { clearInterval(retry); this.pending.delete(id); reject(new Error('Runtime initialization timed out. No request was submitted.')); }, 60_000);
      this.pending.set(id, reply => {clearInterval(retry); clearTimeout(timeout); this.pending.delete(id); resolve(reply);});
      send();
    });
  }
  ownerIdentity(){return this.owner();}
  async request(path: string, options: RequestInit = {}): Promise<Response> {
    const owner = await this.owner();
    if (owner.error) throw new Error(owner.error);
    if (owner.revision !== this.configuration.revision) {
      // Already-open releases cannot understand a new takeover message. Keep their one
      // durable writer, after a read-only protocol probe; never steal its Web Lock.
      if (!this.compatibleOwners.has(owner.leader)) {
        this.compatibleOwners.set(owner.leader, this.verifyCompatibility(owner));
      }
      await this.compatibleOwners.get(owner.leader);
      if (isTransientOperation(path, options.method)) {
        this.transientClient ||= new BrowserRuntimeClient(this.configuration, this.scope, crypto.randomUUID(), true);
        return this.transientClient.request(path, options);
      }
    }
    return this.dispatch(owner, path, options);
  }
  async proclamation(path:string):Promise<Response>{
    const owner=await this.owner();if(owner.error)throw new Error(owner.error);
    if(owner.revision!==this.configuration.revision){
      if(!this.compatibleOwners.has(owner.leader))this.compatibleOwners.set(owner.leader,this.verifyCompatibility(owner));
      await this.compatibleOwners.get(owner.leader);
      if(isTransientOperation(path)){
        this.transientClient ||=new BrowserRuntimeClient(this.configuration,this.scope,crypto.randomUUID(),true);
        return this.transientClient.proclamation(path);
      }
    }
    if(!this.narrativeCapabilities.has(owner.leader))this.narrativeCapabilities.set(owner.leader,this.dispatch(owner,'/operations/runtime').then(async response=>response.ok?response.json():{}));
    const info=await this.narrativeCapabilities.get(owner.leader)!;
    // Choose before execution. Never retry a business request to obtain evidence.
    return annotate(await this.dispatch(owner,info.narrative===1?explainedPath(path):path),info);
  }
  private async verifyCompatibility(owner: WorkerReply): Promise<void> {
    const response = await this.dispatch(owner, '/operations/runtime');
    const runtime = response.ok ? await response.json() : {};
    if (runtime.protocol !== runtimeProtocol || runtime.mode !== 'browser' || runtime.revision !== owner.revision || runtime.storage !== 'IndexedDB') {
      throw new Error('The open audit runtime uses an unsupported protocol. Close other site tabs, then reload. No mandate was submitted.');
    }
  }
  private dispatch(owner: WorkerReply, path: string, options: RequestInit = {}): Promise<Response> {
    const id = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {this.pending.delete(id); reject(new Error('The runtime stopped responding. The outcome is unknown; inspect the audit before resubmitting.'));}, 120_000);
      this.pending.set(id, reply => {
        if (reply.kind !== 'reply' || reply.leader !== owner.leader || reply.revision !== owner.revision) return;
        clearTimeout(timeout); this.pending.delete(id);
        if (reply.error) reject(new Error(reply.error));
        else {
          const headers = new Headers(reply.result!.headers);
          headers.set('X-SlopBuzz-Executing-Revision', reply.revision);
          resolve(new Response(reply.result!.body, {status: reply.result!.status, headers}));
        }
      });
      this.channel.postMessage({kind: 'request', id, leader: owner.leader, revision: owner.revision, path, method: options.method || 'GET', traceparent: new Headers(options.headers).get('traceparent') || ''});
    });
  }
}
export class ServerRuntimeClient implements RuntimeClient {
  constructor(private readonly config:RuntimeConfig){}
  private capabilities?:Promise<Record<string,unknown>>;
  request(path: string, options: RequestInit = {}) {
    return fetch(`${(this.config.apiBaseUrl || '').replace(/\/$/, '')}${path}`, {...options, cache: 'no-store'});
  }
  async proclamation(path:string){
    this.capabilities ||=this.request('/operations/runtime').then(async response=>response.ok?response.json():{});
    const info=await this.capabilities;
    return annotate(await this.request(info.narrative===1?explainedPath(path):path),info);
  }
}
function explainedPath(path:string){const split=path.indexOf('?');return (split<0?path:path.slice(0,split))+'/explained'+(split<0?'':path.slice(split));}
function annotate(response:Response,info:Record<string,unknown>){const headers=new Headers(response.headers);const safe=Object.fromEntries(['mode','engine','storage','cache','revision','protocol','narrative'].filter(key=>info[key]!==undefined).map(key=>[key,info[key]]));headers.set('X-SlopBuzz-Execution-Runtime',JSON.stringify(safe).replace(/[^\x20-\x7e]/g,char=>'\\u'+char.charCodeAt(0).toString(16).padStart(4,'0')));return new Response(response.body,{status:response.status,headers});}
