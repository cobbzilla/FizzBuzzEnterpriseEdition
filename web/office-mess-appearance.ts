import type {MessKind} from './office-feline-floor.ts';
import {hairballShape} from './office-hairball.ts';

export interface MessLobe {x:number;y:number;z:number;width:number;height:number;depth:number}
export interface MessPoint {x:number;y:number;z:number}
export interface HairCurve {start:MessPoint;first:MessPoint;second:MessPoint;end:MessPoint}
export interface MessFiber {curves:readonly HairCurve[];radius:number;dark:boolean}
export interface MessShape {lobes:readonly MessLobe[];fibers:readonly MessFiber[];outline?:readonly {x:number;z:number}[];color:string;accent:string;fiberShadow?:string}
const palettes={defecation:['#70432b','#8b5731','#553925'],hairball:['#94897b','#aa9b86','#7c766c'],vomit:['#b7a64b','#93a451','#c0ad62']};
export const messVariants=3;
/** Appearance depends only on persistent identity, never a frame, room, or random stream. */
export function messAppearance(m:{id:number;kind:MessKind}){
 let n=Math.imul(m.id,0x45d9f3b)^(m.kind==='hairball'?0x9271:m.kind==='vomit'?0x48ad:0x13bc);n=Math.imul(n^(n>>>16),0x45d9f3b);n=(n^(n>>>16))>>>0;
 return {variant:n%messVariants,rotation:(n>>>8)%360*Math.PI/180,scale:(.85+(n>>>20)%16/100)*(m.kind==='hairball'?.55:1)};
}
const shapes=new Map<string,MessShape>();
export function messShape(kind:MessKind,variant:number):MessShape{
 const key=kind+':'+variant,cached=shapes.get(key);if(cached)return cached;
 const lobes:MessLobe[]=[],fibers:MessFiber[]=[];let outline:{x:number;z:number}[]|undefined;
 const lobe=(x:number,y:number,z:number,width:number,height:number,depth:number)=>lobes.push({x,y:y+.065,z,width,height,depth});
 if(kind==='defecation'){
  if(variant===0)for(let i=0;i<14;i++){const t=i/13,r=.085*(1-t);lobe(Math.sin(t*Math.PI*4)*r,.038+t*.13,Math.cos(t*Math.PI*4)*r,.085-t*.025,.07-t*.02,.085-t*.025);}
  else if(variant===1){lobe(-.052,.045,-.04,.13,.09,.12);lobe(.052,.043,.025,.12,.086,.14);lobe(0,.105,-.005,.105,.11,.095);}
  else for(let i=0;i<7;i++){const t=i/6;lobe(Math.sin(t*Math.PI)*.035,.039, -.095+t*.19,.082,.078,.085);}
 }else if(kind==='hairball'){
  const ball=hairballShape(variant);lobes.push(...ball.lobes);fibers.push(...ball.fibers);
 }else{
  outline=Array.from({length:28},(_,i)=>{const a=i*Math.PI/14,r=.115+.017*Math.sin(a*(variant+3)+variant)+.01*Math.cos(a*7);return {x:Math.cos(a)*r,z:Math.sin(a)*r*(variant===1?.72:.94)};});
 }
 const shape={lobes,fibers,outline,color:palettes[kind][variant],accent:kind==='hairball'?'#c3b5a0':kind==='vomit'?'#d9c782':'#a77243',...(kind==='hairball'?{fiberShadow:'#61594f'}:{})};shapes.set(key,shape);return shape;
}
