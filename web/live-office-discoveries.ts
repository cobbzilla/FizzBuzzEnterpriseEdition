import {decodeDiscoveries,encodeDiscoveries,discoveryStorageKey,rarestDiscoveries,type Discovery} from './discovery-model.ts';
import type {createDiscoveryStore} from './discovery-store.ts';
export interface LiveDiscoveries {settled:readonly Discovery[];run?:string;provisional:readonly Discovery[]}
/** Settle completed finds before retiring the provisional receipt. Only actual
 * withdrawals should move their original glyphs out of the visible register. */
export function presentLiveDiscoveries(state:LiveDiscoveries,storage:Pick<Storage,'setItem'|'removeItem'>,store:Pick<ReturnType<typeof createDiscoveryStore>,'remember'|'reconcile'>,key:string,changedRun:boolean){
 store.remember(state.settled);
 if(state.run)storage.setItem(key,encodeDiscoveries(state.provisional));else storage.removeItem(key);
 store.reconcile(changedRun);
}
const key='slopbuzz:live-discoveries:v1';
export class LiveDiscoveryLedger {
 private state:LiveDiscoveries;private storage?:Pick<Storage,'getItem'|'setItem'>;
 constructor(storage?:Pick<Storage,'getItem'|'setItem'>){
  this.storage=storage;this.state={settled:decodeDiscoveries(storage?.getItem(discoveryStorageKey)||null),provisional:[]};
  try{const prior=JSON.parse(storage?.getItem(key)||'null');if(prior)this.state.settled=rarestDiscoveries(this.state.settled,decodeDiscoveries(prior.settled),decodeDiscoveries(prior.provisional));}catch{}
 }
 snapshot(){return this.state;}
 private save(){this.storage?.setItem(key,JSON.stringify({settled:encodeDiscoveries(this.state.settled),provisional:encodeDiscoveries(this.state.provisional),run:this.state.run}));}
 begin(run:string){this.state={settled:this.state.settled,run,provisional:[]};this.save();}
 remember(finds:readonly Discovery[]){if(!finds.length)return;this.state={...this.state,provisional:rarestDiscoveries(this.state.provisional,finds)};this.save();}
 finish(withdraw=false){this.state={settled:withdraw?this.state.settled:rarestDiscoveries(this.state.settled,this.state.provisional),provisional:[]};this.save();}
}
