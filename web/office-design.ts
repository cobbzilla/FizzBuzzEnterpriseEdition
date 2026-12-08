import {OfficeDesignStore,designStorageKey} from './office-design-store.ts';
import {officeEstate} from './office-estate.ts';
import {officeIncidents} from './office-incidents.ts';
import {designToken} from './office-design-model.ts';
import {soundCue} from './sound.ts';
const storage=(kind:'localStorage'|'sessionStorage')=>({getItem:(key:string)=>window[kind].getItem(key),setItem:(key:string,value:string)=>window[kind].setItem(key,value),removeItem:(key:string)=>window[kind].removeItem(key)});
export const officeDesign=new OfficeDesignStore(storage('localStorage'),storage('sessionStorage'),()=>crypto.randomUUID(),new URL(location.href).searchParams.get('decor'));
officeDesign.subscribe(()=>{
 officeIncidents.designEditing=officeDesign.editing;
 document.body.dataset.designEditing=String(officeDesign.editing);
 document.dispatchEvent(new Event('office-design-change'));
});
officeEstate.subscribe(event=>{if(event.kind==='committed'||event.kind==='cancelled'){const pending=!!officeDesign.pending;officeDesign.settle();if(pending&&!officeDesign.pending&&!officeDesign.conflict){soundCue('relocation-wall-click',undefined,'tour');updateDesignAddress();}}});
export function updateDesignAddress(){const url=new URL(location.href);if(url.searchParams.has('decor')){url.searchParams.set('decor',designToken(officeDesign.approved));history.replaceState(history.state,'',url);}}
window.addEventListener('storage',event=>{if(event.key===designStorageKey||event.key===null)officeDesign.receiveExternal(event.key===null?null:event.newValue);});
for(const name of ['site-page-change','demo-desk-change'])document.addEventListener(name,()=>{if(officeDesign.editing&&(document.body.dataset.sitePage!=='demo'||document.body.dataset.desk!=='facilities'))officeDesign.close();});
