import type { RuntimeClient, RuntimeConfig, WorkerReply } from './contracts';
import {isTransientOperation, runtimeProtocol} from './runtime-protocol';
import {scope,releaseFile} from './release-assets';
export {scope} from './release-assets';
const configurationKey=Symbol.for('slopbuzz:runtime-configuration:v1'),configurationURL=releaseFile('runtime-config.json').href;
const configurations=globalThis as typeof globalThis&{[configurationKey]?:{url:string;load:Promise<RuntimeConfig>}};
if(configurations[configurationKey]&&configurations[configurationKey]!.url!==configurationURL)throw Error('A different release configuration already owns this page.');
configurations[configurationKey] ||= {url:configurationURL,load:fetch(configurationURL,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Deployment configuration is unavailable');return r.json();})};
export const config:RuntimeConfig=await configurations[configurationKey]!.load;
import {BrowserRuntimeClient as BrowserRuntimeCore,ServerRuntimeClient} from './runtime-core';
import {connectLiveOffice,type LiveOfficeConnection} from './live-office-connection';
export class BrowserRuntimeClient extends BrowserRuntimeCore {constructor(configuration=config,isolated?:string,transient=false){super(configuration,scope,isolated,transient);}}
if (!['browser', 'server'].includes(config.mode)) throw new Error('Unrecognized runtime mode');
// Separately bundled page controllers share one owner for the lifetime of the shell.
const ownerKey=Symbol.for('slopbuzz:runtime-owner:v1');
const owners=globalThis as typeof globalThis&{[ownerKey]?:{edition:string;client:BrowserRuntimeClient|ServerRuntimeClient|LiveOfficeConnection;linksBound?:boolean}};
const edition=[scope,config.mode,config.revision,config.engine].join('|');
if(owners[ownerKey]&&owners[ownerKey]!.edition!==edition)throw Error('A different release already owns this page. Finish the current mandate before refreshing.');
export const liveConnection=await connectLiveOffice(config,scope);
owners[ownerKey] ||= {edition,client:liveConnection||(config.mode==='server'?new ServerRuntimeClient(config):new BrowserRuntimeClient(config))};
export const runtime:RuntimeClient=owners[ownerKey]!.client;
export const proclamation=(path:string)=>(runtime as BrowserRuntimeClient|ServerRuntimeClient).proclamation(path);
export const request = (path: string, options?: RequestInit) => path === '/openapi.json' && (!options?.method || options.method === 'GET') ? fetch(releaseFile('openapi.json')) : runtime.request(path, options);
// Offline installation is an infrastructure concern, not a site-wide announcement.
if ('serviceWorker' in navigator && config.mode === 'browser') {
  void (async()=>{
    const script=new URL('sw.js',scope),registration=await navigator.serviceWorker.getRegistration(scope);
    // Recovery has already installed this release under a unique URL. Keep that
    // URL for ordinary update checks instead of immediately downloading the
    // same pack again and making a subsequent reset wait behind its install.
    const current=registration?.scope===scope&&(registration.installing||registration.waiting||registration.active);
    if(current){
      const installed=new URL(current.scriptURL),recovery=installed.searchParams.get('recovery');
      if(installed.origin===script.origin&&installed.pathname===script.pathname&&installed.searchParams.size===1&&recovery&&/^[0-9a-f-]{36}$/.test(recovery))script.search=installed.search;
    }
    await navigator.serviceWorker.register(script,{scope:new URL(scope).pathname});
  })().catch(error=>console.warn('Offline installation unavailable',error));
}
// Raw operational links remain useful on a static host, without pretending to be HTTP endpoints.
const desks = /^\/(?:companions\/|fizzbuzz|onboarding\/rehearsal|precedent\/rehearsal|procurement\/dossier|capacity\/forecast|healthz|readyz|cache\/status|operations\/|audit\/)/;
function mapOperationalLinks(){if (config.mode === 'browser') document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
  const url = new URL(link.href);
  const base = new URL(scope).pathname.replace(/\/$/, '');
  const path = url.pathname.slice(base.length) + url.search;
  if (url.origin !== location.origin || !desks.test(path)) return;
  link.href = new URL(`response/?path=${encodeURIComponent(path)}`, scope).href;
});}
if(!owners[ownerKey]!.linksBound){owners[ownerKey]!.linksBound=true;document.addEventListener('site-page-change',mapOperationalLinks);}
mapOperationalLinks();
