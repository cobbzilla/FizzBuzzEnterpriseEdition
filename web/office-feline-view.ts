import {officeFeline} from './office-feline.ts';
import {officeEstate} from './office-estate.ts';
import {officeDesign} from './office-design.ts';
import {FelineFloor} from './office-feline-floor.ts';
import {officeEntrances} from './office-entrances.ts';
import {layoutToken} from './office-layout.ts';
import type {CustodialDrive} from './office-custodial-model.ts';
import type {GuideTarget} from './office-custodial-guide.ts';
let floor:FelineFloor|undefined,revision=-1,layout='';
export function felineFloorView(){const s=officeFeline.snapshot,key=layoutToken(officeEstate.current);if(!floor||revision!==s?.messRevision||layout!==key){floor=new FelineFloor([...officeFeline.messes()],officeEstate.current,officeDesign.approved);revision=s?.messRevision??0;layout=key;}return floor;}
/** Target choices are presentation only. No pile is removed because it is distant or obstructed. */
export function felineGuideTargets(d:CustodialDrive):GuideTarget[]|undefined {
 const s=officeFeline.snapshot,ride=s?.cat?.ride;if(s?.targetMode==='passenger'&&ride?.drive===d.id)return[{id:-1e9,kind:'passenger',name:'Sunny resting spot',...ride.destination}];
 if(s?.targetMode!=='mess'&&d.pests.some(p=>p.state==='chasing'))return;
 const floor=felineFloorView();let nearby:ReturnType<FelineFloor['query']>=[];for(const radius of [3,6,12,24,64]){nearby=floor.query(d.pose,d.pose,radius);if(nearby.length>=12||nearby.length===floor.size)break;}
 return nearby.sort((a,b)=>Math.hypot(a.world.x-d.pose.x,a.world.z-d.pose.z)-Math.hypot(b.world.x-d.pose.x,b.world.z-d.pose.z)).map(m=>({id:-m.id,kind:'mess' as const,name:m.kind==='vomit'?'Tablet vomit':m.kind==='hairball'?'Hairball':'Unscheduled deposit',...m.world}));
}
export const sprayBottleSvg='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 12h11l2 15H8l2-15Zm2-1V6h8v6M12 6V3h12l3 4h-7m0 1 4 5M5 6H2m3-3L3 1m2 8-2 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** Shared overhead representation for both golf and floor-level driving. */
export function drawFelineMap(ctx:CanvasRenderingContext2D,project:(p:{x:number;z:number})=>{x:number;y:number},scale:number){
 const s=officeFeline.snapshot;ctx.save();for(const gate of officeEntrances(officeEstate.current)){const p=project(gate);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-gate.yaw);ctx.fillStyle='#2d665b';ctx.fillRect(-9,-6,18,12);ctx.strokeStyle='#fff0cf';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(0,-4);ctx.moveTo(-3,0);ctx.lineTo(0,-4);ctx.lineTo(3,0);ctx.stroke();ctx.restore();}for(const m of felineFloorView().worldValues()){const p=project(m.world);if(p.x<-20||p.y<-20||p.x>ctx.canvas.width+20||p.y>ctx.canvas.height+20)continue;ctx.fillStyle=m.kind==='defecation'?'#68472e':m.kind==='vomit'?'#acaa50':'#ba936b';ctx.strokeStyle='#fff0cb';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(4,.16*scale),Math.max(3,.11*scale),0,0,Math.PI*2);ctx.fill();ctx.stroke();if(m.kind==='defecation'){ctx.beginPath();ctx.arc(p.x,p.y-3,3,0,Math.PI*2);ctx.fill();}}
 const c=s?.cat;if(c){const p=project(c);ctx.translate(p.x,p.y);ctx.rotate(-c.yaw);ctx.fillStyle='#dc8b30';ctx.strokeStyle='#674325';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,9,14,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(-10,21);ctx.lineTo(-2,16);ctx.lineTo(7,21);ctx.lineTo(8,8);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(14,-26,6,-31);ctx.stroke();if(c.warning){ctx.strokeStyle='#a03c24';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,25,0,Math.PI*2);ctx.stroke();}ctx.setTransform(1,0,0,1,0,0);ctx.font='bold 12px sans-serif';ctx.fillStyle='#57381e';ctx.fillText(c.ride?'Executive passenger':'Chief Feline Officer',p.x+15,p.y-14);}
 if(c?.ride){const p=project(c.ride.destination);ctx.fillStyle='#8c6313';ctx.font='24px sans-serif';ctx.fillText('☀',p.x-12,p.y+8);}ctx.restore();
}
export function installFelineSettings(){const inputs=[...document.querySelectorAll<HTMLInputElement>('[data-cat-enabled]')];for(const input of inputs)input.addEventListener('change',()=>{for(const other of inputs)other.checked=input.checked;officeFeline.configure(input.checked);});officeFeline.subscribe(()=>{const s=officeFeline.snapshot;if(!s)return;for(const input of inputs)input.checked=s.enabled;const status=document.getElementById('feline-status');if(status)status.textContent=s.notice+(s.messCount?' · '+s.messCount+' uncleared mess'+(s.messCount===1?'':'es'):'')+(s.persistent?'':' · Progress could not be saved.');});}
