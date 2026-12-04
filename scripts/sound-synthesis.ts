import type {SoundEffect} from '../web/sound-catalog.ts';
import {createFoley} from './sound-foley.ts';

type Instrument='wood'|'marimba'|'pluck'|'toy'|'reed'|'bell';
// Frequency ratio, level, decay. Each material has its own resonators.
const partials:Record<Instrument,readonly (readonly [number,number,number])[]>={
 wood:[[1,1,14],[2.76,.34,24],[4.07,.12,32]],
 marimba:[[1,1,5],[3.99,.25,15],[9.13,.055,24]],
 pluck:[[1,1,6],[2,.36,10],[3,.16,15],[4,.055,21]],
 toy:[[1,1,4],[2.01,.28,7],[3.99,.13,12],[5.43,.045,18]],
 reed:[[1,1,3],[2,.16,5],[3,.26,5],[5,.06,8]],
 bell:[[1,1,3],[2.76,.2,5],[4.07,.08,9]],
};

/** Original material-specific Foley, engines, comic effects and selective music. */
export function synthesizeSound(effect:SoundEffect,sampleRate=48000):Float32Array {
 const output=new Float32Array(Math.round(effect.duration*sampleRate));
 let seed=2166136261;for(const c of effect.id)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
 const variation=.985+random()*.03;
 const f=createFoley(output,sampleRate,random,variation);
 const mix=(start:number,duration:number,fn:(t:number,p:number)=>number)=>{
  if(duration<=0)return;
  const offset=Math.round(start*sampleRate),length=Math.round(duration*sampleRate);
  for(let i=0;i<length&&offset+i<output.length;i++)if(offset+i>=0){const t=i/sampleRate,p=i/length;output[offset+i]+=fn(t,p)*Math.min(1,t/.0025,(duration-t)/.012);}
 };
 const note=(at:number,length:number,hz:number,level=.25,instrument:Instrument='pluck',end=hz)=>{
  const modes=partials[instrument].filter(([ratio])=>ratio*Math.max(hz,end)*variation<sampleRate*.45);
  mix(at,length,(t,p)=>{
   const phase=2*Math.PI*variation*(hz*t+(end-hz)*t*t/(2*length));
   return level*modes.reduce((sum,[ratio,weight,decay])=>sum+weight*Math.sin(phase*ratio)*Math.exp(-p*decay),0);
  });
 };
 const pattern=(at:number,spacing:number,notes:readonly number[],instrument:Instrument='marimba',level=.23,length=.18)=>{
  for(const [i,hz]of notes.entries())note(at+i*spacing,length,hz,level,instrument);
 };
 const knock=(at=0,hz=260,level=.32)=>f.wood(at,level,hz);
 const stamp=(at=0)=>f.stamp(at);
 const boing=(at:number,length:number,hz=180,level=.25)=>mix(at,length,(t,p)=>{
  const phase=2*Math.PI*variation*(hz*t+2.4*(1-Math.exp(-t*8))+.65*Math.sin(t*2*Math.PI*16)*Math.exp(-t*6));
  return level*(Math.sin(phase)+.2*Math.sin(phase*2))*Math.exp(-p*4);
 });
 const whistle=(at:number,length:number,from:number,to:number,level=.2)=>mix(at,length,(t,p)=>{
  const phase=2*Math.PI*variation*(from*t+(to-from)*t*t/(2*length))+.07*Math.sin(t*2*Math.PI*7);
  return Math.sin(phase)*level*Math.sin(Math.PI*p)**.7;
 });
 const bubble=(at:number,hz=700,level=.24)=>note(at,.09,hz,level,'marimba',hz*.47);
 const paper=(at=0,length=.25)=>f.paper(at,length);
 const squeak=(at=0,length=.3)=>f.squeak(at,length);
 const chord=(at=0,length=.6,instrument:Instrument='toy')=>{for(const [i,hz]of [523.25,659.25,783.99].entries())note(at+i*.035,length-i*.035,hz,.13,instrument);};
 const flourish=(at=0,length=1)=>{
  const step=Math.min(.115,length/5);
  pattern(at,step,[392,523.25,659.25,783.99],'reed',.18,Math.min(.24,length/2));
  chord(at+step*3,Math.max(.12,length-step*3));
 };
 const steps=(length:number)=>{
  const sneaking=effect.id.includes('sneak'),spacing=sneaking?.23:.4;
  for(let t=0,index=0;t<length-.08;t+=spacing,index++){
   f.step(t+(index%2?.025:0),index%2===0,sneaking?.13:.24);
  }
 };
 const coins=(up:boolean)=>{for(let i=0;i<5;i++)f.metal(i*(up?.055:.07),.16,.14,1400+random()*900);f.wood(.3,.13,180);};
 const wind=(up:boolean)=>{
  f.ratchet(0,effect.duration*.75,.14,up);f.motor(0,effect.duration,.09,up?50:110,up?110:40);
  if(up)boing(effect.duration*.65,effect.duration*.35,180,.09);
 };
 const duration=effect.duration;
 switch(effect.recipe){
  case 'key':f.key(0,.32);break;
  case 'wood':f.wood(0,.3,270);break;
  case 'switch-up':f.click(0,.3);f.wood(.036,.2,420);break;
  case 'switch-down':f.wood(0,.24,240);f.click(.045,.16);break;
  case 'paper':paper(0,duration);break;
  case 'mail-pop':paper(0,.09);f.impact(.1,.16,.24,130);break;
  case 'flap':f.impact(0,.13,.25,145);paper(.025,.07);break;
  case 'shuffle':paper(0,duration*.45);paper(duration*.36,duration*.4);f.wood(duration*.8,.12,180);break;
  case 'stamp':stamp();break;
  case 'reject':f.stamp(0,1.2);f.stamp(.17,.65);break;
  case 'drawer':f.scrape(0,duration*.65,.17);f.impact(duration*.7,duration*.3,.45,90);break;
  case 'authorize':f.ratchet(0,.22,.17,true);stamp(.29);break;
  case 'fanfare':flourish(0,duration);break;
  case 'triangle':note(0,duration,1760,.23,'bell');break;
  case 'objection':pattern(0,.16,[294,277],'wood',.3,.18);break;
  case 'memory':f.motor(0,.3,.14,80,130);f.wood(.28,.24,230);note(.35,.35,1320,.16,'bell');break;
  case 'descending':pattern(0,duration/4,[392,330,262],'reed',.2,duration/2);break;
  case 'welcome':f.key(0,.25);pattern(.16,.15,[392,523],'marimba',.22,.35);break;
  case 'tape':f.ratchet(0,duration*.68,.13,true);f.metal(duration*.74,.09,.13,1700);break;
  case 'curious':pattern(0,duration*.42,[659,932],'toy',.24,duration*.58);break;
  case 'evict':boing(0,.28,165,.29);whistle(.2,.23,550,220,.18);break;
  case 'lease':for(let i=0;i<3;i++)f.metal(i*.065,.18,.13,1300+random()*700);paper(.27,.12);break;
  case 'typewriter':for(const at of [0,.055,.14,.22])f.key(at,.22+random()*.1);break;
  case 'crate':f.impact(0,.23,.5,62);f.wood(.055,.17,145);paper(.08,.1);break;
  case 'assembly':for(const [i,at]of [0,.06,.15,.21,.31].entries()){f.click(at,.18);f.wood(at+.008,.17,[340,210,460,280,170][i]);}break;
  case 'seal':f.wood(0,.13,190);stamp(.075);f.noise(.26,.08,.2,1800,.02);f.click(.34,.1);break;
  case 'printer':f.key(0,.12);f.motor(.025,duration*.68,.2,95,145);paper(duration*.66,duration*.3);break;
  case 'file':paper(0,.065);f.impact(.085,.14,.23,140);f.click(.235,.2);break;
  case 'fizz':bubble(0,660);bubble(.065,990,.19);f.noise(.1,.09,.07,6000,.025);bubble(.135,1320,.15);break;
  case 'buzz':note(0,duration,196,.24,'reed',220);note(.09,duration-.09,392,.08,'reed');break;
  case 'fizzbuzz':bubble(0,784,.23);f.motor(.09,.21,.16,155,185);bubble(.28,1046,.18);f.click(.36,.1);break;
  case 'double':pattern(0,duration*.3,[523,784],'marimba',.28,duration*.68);break;
  case 'sparkle':pattern(0,duration/7,[784,988,1175,1568,1976],'toy',.18,duration*.42);break;
  case 'celestial':chord(0,1.7,'bell');pattern(.18,.17,[262,392,523,659,784,1046],'toy',.19,.7);whistle(.9,.75,784,1568,.08);break;
  case 'departure':steps(.4);f.click(.41,.18);f.impact(.44,duration-.44,.3,105);break;
  case 'register':f.ratchet(0,.12,.17);f.impact(.1,.14,.23,110);note(.16,duration-.16,1760,.18,'bell');break;
  case 'coins-down':coins(false);break;
  case 'coins-up':coins(true);break;
  case 'windup':wind(true);break;
  case 'winddown':wind(false);break;
  case 'medal':note(0,.4,1175,.2,'bell');flourish(.16,duration-.16);break;
  case 'snatch':f.squeak(0,.12,.19);bubble(.14,310,.2);f.click(.3,.16);break;
  case 'steps':steps(duration);break;
  case 'swish':f.noise(0,duration*.7,.32,2300,0,0);f.wood(duration*.65,.12,260);break;
  case 'detective':pattern(0,.13,[330,349,494],'pluck',.25,.2);break;
  case 'wobble':f.motor(0,duration*.8,.17,73,52);boing(.05,duration*.6,110,.12);break;
  case 'crunch':for(let i=0;i<9;i++){const at=i*.036;f.noise(at,.023,.8,5200,.004);f.wood(at,.08,180+random()*300);}bubble(.37,340,.1);break;
  case 'catch':f.tada(0,duration);break;
  case 'fold':for(const at of [0,.21,.43])paper(at,.13);break;
  case 'launch':f.jet(0,duration,'takeoff');break;
  case 'air':f.jet(0,duration,'cruise');break;
  case 'air-hold':f.jet(0,duration,'holding');break;
  case 'fan':f.click(0,.24);f.motor(.035,duration-.035,.16,45,110);break;
  case 'reroute':f.click(0,.1);pattern(.06,.14,[880,660],'reed',.14,.15);break;
  case 'landing':f.jet(0,duration,'landing');f.impact(.14,.17,.45,65);f.squeak(.19,.15,.12);f.noise(.29,.2,.22,1300,0,23);break;
  case 'chairs':f.scrape(0,.22,.16);f.squeak(.19,.16,.1);f.impact(.4,.18,.23,100);f.metal(.47,.13,.055,850);break;
  case 'clock':f.key(0,.2);f.metal(.02,.06,.05,2100);break;
  case 'race-start':f.mix(0,duration,(t,p)=>.15*(Math.sin(t*2*Math.PI*370)+.4*Math.sin(t*2*Math.PI*554)+.18*Math.sin(t*2*Math.PI*1110))*Math.min(1,t/.025,(duration-t)/.08));break;
  case 'wheels':f.noise(0,duration,.65,280,0,31);for(let i=0;i<12;i++){f.wood(i*duration/12,.06,100+random()*100);f.click(i*duration/12+.035,.035);}break;
  case 'squeak':squeak(0,duration);break;
  case 'handoff':squeak(0,.15);stamp(.22);break;
  case 'bell':note(0,duration,1046,.28,'bell');break;
  case 'caster-award':flourish(0,1.1);boing(1.04,.43,262,.22);break;
  case 'announce':knock(0,210,.3);knock(.14,210,.25);paper(.34,.19);break;
  case 'packing':f.impact(0,.17,.2,130);f.noise(.18,.27,.6,4200,0,120);f.click(.49,.3);break;
  case 'scrape':f.scrape(0,duration*.9,.35);f.impact(duration*.75,duration*.25,.23,85);break;
  case 'door':f.key(0,.2);f.squeak(.07,.17,.065);f.impact(.29,.15,.26,100);break;
  case 'ticket':f.ratchet(0,.19,.13);paper(.24,.13);f.noise(.39,.1,.7,6200,0,95);break;
  case 'shred':f.motor(0,duration,.22,64,77);for(let i=0;i<9;i++)f.noise(.1+i*.065,.035,.25,3900,.012);break;
  case 'beep':pattern(0,.23,[784,659],'reed',.18,.16);break;
  case 'phone':for(let i=0;i<3;i++)pattern(i*.25,.065,[784,1046],'bell',.19,.18);break;
  case 'gavel':f.impact(0,.15,.3,140);f.wood(0,.4,360);f.wood(.07,.08,280);break;
  case 'confetti':f.noise(0,.035,.8,6500,.005);f.impact(0,.08,.23,120);for(let i=0;i<7;i++)paper(.08+random()*.27,.045);break;
  case 'marker':for(let i=0;i<4;i++){f.squeak(i*.15,.095,.09);f.noise(i*.15,.08,.18,4500,0,55);}break;
  case 'pour':f.noise(0,.72,.14,1800,0,17);for(let i=0;i<7;i++)bubble(i*.105,420+random()*450,.16);f.metal(.76,.14,.06,1900);break;
 }
 // Preserve the shared source headroom and quiet boundaries for loop playback.
 let peak=0;for(const sample of output)peak=Math.max(peak,Math.abs(sample));
 for(let i=0;i<output.length;i++)output[i]=output[i]/Math.max(peak,.001)*.5*Math.min(1,i/(sampleRate*.006),(output.length-1-i)/(sampleRate*.015));
 return output;
}
export function wavBytes(samples:Float32Array,rate=48000):Buffer {
 const bytes=Buffer.alloc(44+samples.length*2);bytes.write('RIFF');bytes.writeUInt32LE(bytes.length-8,4);bytes.write('WAVEfmt ',8);bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*2,28);bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);bytes.write('data',36);bytes.writeUInt32LE(samples.length*2,40);
 for(let i=0;i<samples.length;i++)bytes.writeInt16LE(Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),44+i*2);return bytes;
}
