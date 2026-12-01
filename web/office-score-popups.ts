import {scorePopupStyle as style} from './score-popups-config';
import {pointPopupPose,type PointGain} from './score-popups-model';
import {pointsFormatter} from './scoring-format';

export interface ScoreAnchor {x:number;y:number}
interface Popup {node:HTMLSpanElement;born:number;text:string}

/** A small recycled DOM layer, driven by the existing office render loop. */
export class OfficeScorePopups {
 private readonly canvas:HTMLCanvasElement;
 private readonly layer=document.createElement('div');
 private readonly formatter=pointsFormatter([...navigator.languages]);
 private active:Popup[]=[];private spare:HTMLSpanElement[]=[];
 private pending=0n;private pendingAt=0;private lastSpawn=-Infinity;private runId='';
 constructor(canvas:HTMLCanvasElement){
  this.canvas=canvas;
  this.layer.className='office-points-layer';this.layer.setAttribute('aria-hidden','true');
  Object.assign(this.layer.style,{position:'absolute',pointerEvents:'none',overflow:'hidden',zIndex:'4',fontFamily:style.fontFamily,fontWeight:String(style.fontWeight),color:style.color});
  canvas.parentElement!.append(this.layer);
 }
 get busy(){return this.pending>0n||this.active.length>0;}
 award(gain:PointGain,now:number){
  if(gain.runId!==this.runId){this.clear();this.runId=gain.runId;}
  if(gain.points<=0n)return;
  if(this.pending===0n)this.pendingAt=now;
  this.pending+=gain.points;
 }
 frame(now:number,anchor:ScoreAnchor|undefined,reducedMotion:boolean){
  for(let i=this.active.length-1;i>=0;i--)if(now-this.active[i].born>=style.durationMs){const [popup]=this.active.splice(i,1);popup.node.hidden=true;this.spare.push(popup.node);}
  // Hidden/off-camera work is never replayed as a burst when the visitor returns.
  if(this.pending>0n&&now-this.pendingAt>style.durationMs)this.pending=0n;
  if(!this.busy)return;
  this.layer.hidden=!anchor;
  if(!anchor)return;
  const width=this.canvas.clientWidth,height=this.canvas.clientHeight;
  Object.assign(this.layer.style,{left:this.canvas.offsetLeft+'px',top:this.canvas.offsetTop+'px',width:width+'px',height:height+'px'});
  if(this.pending>0n&&now-this.lastSpawn>=style.spawnIntervalMs&&this.active.length<style.maxVisible){
   const node=this.spare.pop()||this.newLabel(),text='+'+this.formatter.format(this.pending);
   node.textContent=text;node.dataset.points=String(this.pending);node.hidden=false;
   this.active.push({node,born:now,text});this.pending=0n;this.lastSpawn=now;
  }
  for(const popup of this.active){
   const pose=pointPopupPose(now-popup.born,reducedMotion);
   const size=Math.min(style.fontSizePx,Math.max(1,(width-style.edgeInsetPx*2)/(popup.text.length*.72*style.entryScale)));
   const half=Math.min(width/2,popup.text.length*size*.36*style.entryScale);
   const x=Math.max(half+style.edgeInsetPx,Math.min(width-half-style.edgeInsetPx,anchor.x+pose.x));
   const y=Math.max(size*style.entryScale,anchor.y-style.headroomPx+pose.y);
   Object.assign(popup.node.style,{left:x+'px',top:y+'px',fontSize:size+'px',opacity:String(pose.opacity),transform:`translate(-50%, -100%) scale(${pose.scale})`});
  }
 }
 private newLabel(){
  const node=document.createElement('span');node.className='office-points-popup';
  Object.assign(node.style,{position:'absolute',whiteSpace:'nowrap',lineHeight:'1.1',fontVariantNumeric:'tabular-nums',webkitTextStroke:`${style.outlinePx}px ${style.outlineColor}`,paintOrder:'stroke fill',textShadow:`0 2px ${style.shadowBlurPx}px ${style.shadowColor}, 0 0 ${style.glowPx}px ${style.glowColor}`,transformOrigin:'50% 100%',willChange:'transform, opacity',userSelect:'none'});
  this.layer.append(node);return node;
 }
 clear(){for(const popup of this.active){popup.node.hidden=true;this.spare.push(popup.node);}this.active=[];this.pending=0n;this.lastSpawn=-Infinity;this.layer.hidden=true;}
 dispose(){this.clear();this.spare=[];this.layer.remove();}
}
