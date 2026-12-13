import {decodeDiscoveries,encodeDiscoveries,discoveryStorageKey,rarestDiscoveries,type Discovery} from './discovery-model.ts';
export interface LiveDiscoveries {settled:readonly Discovery[];run?:string;provisional:readonly Discovery[]}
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
