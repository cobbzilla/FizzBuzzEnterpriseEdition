/** Physical sound models: impacts, friction, mechanisms and engines have separate
 * excitations and envelopes. These are designed effects, not field recordings. */
export function createFoley(output:Float32Array,rate:number,random:()=>number,variation:number){
 const mix=(at:number,length:number,fn:(t:number,p:number)=>number,attack=.001)=>{
  const start=Math.round(at*rate),count=Math.round(length*rate);
  for(let i=0;i<count&&start+i<output.length;i++)if(start+i>=0){const t=i/rate;output[start+i]+=fn(t,i/count)*Math.min(1,t/attack,(length-t)/.005);}
 };
 const noise=(at:number,length:number,level:number,lowpass:number,decay=0,pulse=0)=>{
  let low=0,slow=0;const coefficient=1-Math.exp(-2*Math.PI*lowpass/rate);
  mix(at,length,(t,p)=>{
   low+=coefficient*(random()*2-1-low);slow+=.003*(random()*2-1-slow);
   const envelope=decay?Math.exp(-t/decay):Math.sin(Math.PI*p)**.7;
   return low*level*envelope*(pulse?.72+.28*Math.sin(t*2*Math.PI*pulse):1)*(1+slow*.5);
  });
 };
 const click=(at=0,level=.2)=>noise(at,.014,level,7000,.0028);
 const impact=(at=0,length=.17,level=.5,hz=85)=>{
  // Broad low-mid impact body plus very short, inharmonic surface resonances.
  noise(at,length,level*3,420,.025);noise(at,.025,level*.3,4800,.004);
  mix(at,length,t=>level*(.65*Math.sin(t*2*Math.PI*hz*variation)*Math.exp(-t/.029)+.2*Math.sin(t*2*Math.PI*hz*1.73)*Math.exp(-t/.013)));
 };
 const wood=(at=0,level=.25,hz=230)=>{
  click(at,level*.8);noise(at,.06,level*1.5,1700,.009);
  mix(at,.09,t=>level*(Math.sin(t*2*Math.PI*hz)*Math.exp(-t/.012)+.25*Math.sin(t*2*Math.PI*hz*2.83)*Math.exp(-t/.006)));
 };
 const metal=(at=0,length=.16,level=.15,hz=1250)=>{
  click(at,level*.5);
  mix(at,length,t=>level*[1,1.43,2.31,3.87,5.2].reduce((sum,ratio,i)=>sum+Math.sin(t*2*Math.PI*hz*ratio*variation)*Math.exp(-t/(.035+i*.008))/(i+1),0));
 };
 const paper=(at=0,length=.18,level=.5)=>{
  // Uneven folds and fibers, with a short page movement rather than a noise bed.
  noise(at,length*.65,level,5500,0,43);
  for(let i=0;i<5;i++)noise(at+length*(.15+i*.14),.008+random()*.012,level*(.3+random()*.4),8500,.003);
  wood(at+length*.72,level*.13,420);
 };
 const stamp=(at=0,level=1)=>{
  click(at,.09*level);impact(at+.008,.16,.48*level,76);
  noise(at+.01,.04,.6*level,1900,.009);wood(at+.135,.07*level,180);
 };
 const key=(at=0,level=.3)=>{wood(at,level,350);click(at+.028,level*.6);metal(at+.013,.055,level*.065,1860);};
 const ratchet=(at:number,length:number,level=.3,accelerate=false)=>{
  for(let t=0,i=0;t<length;t+=accelerate?Math.max(.012,.045-i*.003):.024,i++)key(at+t,level*(i%3===0?1:.55));
 };
 const motor=(at:number,length:number,level=.2,from=85,to=from)=>{
  noise(at,length,level*.9,1200,0,35);
  let phase=0;mix(at,length,(t,p)=>{
   phase+=2*Math.PI*(from+(to-from)*p)*(1+.009*Math.sin(t*37))/rate;
   const buzz=Math.sin(phase)+.34*Math.sin(phase*7)+.17*Math.sin(phase*11);
   return level*buzz*(.8+.2*Math.sin(t*2*Math.PI*23))*Math.sin(Math.PI*p)**.3;
  });
 };
 const scrape=(at:number,length:number,level=.4)=>{
  noise(at,length,level*2.5,500,0,19);noise(at,length,level*.25,4600,0,71);
  for(let i=0;i<5;i++)wood(at+i*length/5,level*.13,160+random()*90);
 };
 const squeak=(at=0,length=.3,level=.16)=>{
  // Stick-slip friction: unstable harmonics and interruptions, not a clean flute.
  let phase=0;mix(at,length,(t,p)=>{
   phase+=2*Math.PI*(560+180*Math.sin(p*5)+55*Math.sin(t*91)+random()*30)/rate;
   const sticking=.6+.4*Math.sin(t*2*Math.PI*34)**2;
   return level*(Math.sin(phase)+.25*Math.sin(phase*3)+.09*Math.sin(phase*5))*sticking*Math.sin(Math.PI*p);
  });noise(at,length,level*.35,3500,0,29);
 };
 const step=(at:number,heel=true,level=.25)=>{impact(at,.11,level,heel?115:155);noise(at+.035,.065,level*.3,2400,.025);};
 const jet=(at:number,length:number,mode:'takeoff'|'cruise'|'holding'|'landing')=>{
  let bass=0,body=0,air=0,phase=0,turbine=0;
  const lp=(hz:number)=>1-Math.exp(-2*Math.PI*hz/rate),a=lp(110),b=lp(650),c=lp(3400);
  mix(at,length,(t,p)=>{
   const throttle=mode==='takeoff'?.3+.7*p:mode==='landing'?1-.8*p:mode==='holding'?.52+.025*Math.sin(t*2*Math.PI/length):.82+.025*Math.sin(t*2*Math.PI/length);
   const n=random()*2-1;bass+=a*(n-bass);body+=b*(n-body);air+=c*(n-air);
   phase+=2*Math.PI*(42+35*throttle)/rate;turbine+=2*Math.PI*(490+940*throttle)/rate;
   const vibration=.06*Math.sin(phase)+.035*Math.sin(phase*2.017);
   const whine=.035*Math.sin(turbine)+.018*Math.sin(turbine*1.013)+.01*Math.sin(turbine*2.1);
   const roar=bass*4+body*1.8+air*.28;
   return (roar+vibration+whine)*(.4+.6*throttle)*(1+.035*Math.sin(t*2*Math.PI*13));
  },.025);
 };
 const tada=(at=0,length=.95)=>{
  // Two brass chord attacks: a short "ta", then a held, brighter "DA!".
  const brass=(start:number,span:number,hz:number,level:number)=>mix(start,span,(t,p)=>{
   const envelope=Math.min(1,t/.018,(span-t)/.085)*(.82+.18*Math.exp(-t*18));
   const phase=2*Math.PI*hz*variation*t+.025*Math.sin(t*2*Math.PI*5);
   const wave=Math.sin(phase)+.42*Math.sin(phase*2)+.22*Math.sin(phase*3)+.12*Math.sin(phase*4)+.06*Math.sin(phase*5);
   return level*wave*envelope;
  });
  for(const hz of [293.66,392,493.88])brass(at,length*.22,hz,.13);
  for(const hz of [261.63,329.63,392,523.25])brass(at+length*.3,length*.7,hz,.14);
 };
 return {mix,noise,click,impact,wood,metal,paper,stamp,key,ratchet,motor,scrape,squeak,step,jet,tada};
}
