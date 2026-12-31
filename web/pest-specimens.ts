import {pestCatalog,type PestId} from './office-custodial-model.ts';
import {pestAnatomy} from './office-pest-anatomy.ts';
import {pestBadgeArt} from './office-pest-achievements.ts';
import {releaseAsset} from './release-assets.ts';
import type {PestSpecimen} from './office-pest-specimen.ts';
const byId=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
let canvas=byId<HTMLCanvasElement>('pest-canvas'),renderer:PestSpecimen|undefined,selected:PestId='house-spider',playing=true,loading=false;
canvas.dataset.module=import.meta.url;
const visible=()=>!document.hidden&&document.body.dataset.sitePage==='pest-specimens';
function description(){const a=pestAnatomy[selected];byId('pest-description').textContent=a.body+'. '+a.gait+'.';byId('pest-reference').textContent=a.reference+' · '+a.legs+' legs';for(const b of byId('pest-species').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.species===selected));}
for(const p of pestCatalog){const button=document.createElement('button');button.type='button';button.dataset.species=p.id;button.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">'+pestBadgeArt(p.id)+'</svg><span>'+p.name+'</span>';button.addEventListener('click',()=>{selected=p.id;renderer?.species(selected);description();});byId('pest-species').append(button);}
function options(){renderer?.species(selected);renderer?.play(playing);renderer?.speed(Number(byId<HTMLSelectElement>('pest-speed').value));renderer?.camera(byId<HTMLSelectElement>('pest-camera').value as 'close'|'roomba');renderer?.motion(byId<HTMLSelectElement>('pest-motion').value as 'walk'|'turn'|'rest'|'startle');}
async function open(){if(loading||renderer||!visible())return;loading=true;byId('pest-loading').hidden=false;byId('pest-retry').hidden=true;
 try{const pack=await import(releaseAsset('office-world.js').href) as typeof import('./office-world.ts');if(!visible())return;renderer=pack.createPestSpecimen(canvas,()=>{byId('pest-loading').hidden=true;});options();}
 catch{renderer?.dispose();renderer=undefined;byId('pest-loading').textContent='The graphics display is unavailable. Select a specimen to read its anatomy and movement description.';byId('pest-retry').hidden=false;}
 finally{loading=false;}
}
byId('pest-play').addEventListener('click',()=>{playing=!playing;byId('pest-play').textContent=playing?'Pause':'Play';byId('pest-play').setAttribute('aria-pressed',String(!playing));renderer?.play(playing);});
for(const id of ['pest-speed','pest-camera','pest-motion'])byId(id).addEventListener('change',()=>{if(id==='pest-speed')renderer?.speed(Number(byId<HTMLSelectElement>(id).value));else if(id==='pest-camera')renderer?.camera(byId<HTMLSelectElement>(id).value as 'close'|'roomba');else renderer?.motion(byId<HTMLSelectElement>(id).value as 'walk'|'turn'|'rest'|'startle');});
byId('pest-retry').addEventListener('click',()=>{const fresh=canvas.cloneNode(false) as HTMLCanvasElement;canvas.replaceWith(fresh);canvas=fresh;void open();});
const activity=()=>{if(!visible()){renderer?.dispose();renderer=undefined;const fresh=canvas.cloneNode(false) as HTMLCanvasElement;fresh.removeAttribute('data-rendered');canvas.replaceWith(fresh);canvas=fresh;}else void open();};
for(const event of ['visibilitychange','site-page-change','site-page-ready'])document.addEventListener(event,activity);
new ResizeObserver(()=>renderer?.resize()).observe(byId('pest-species'));addEventListener('resize',()=>renderer?.resize());addEventListener('pagehide',()=>{renderer?.dispose();renderer=undefined;});
// Read-only diagnostics support the same model, lifecycle and performance checks as the office.
export const inspectSpecimen=()=>renderer?.inspect();
description();void open();
