import {scorePopupStyle as style} from './score-popups-config';
import {pointPopupPose,type PointGain} from './score-popups-model';
import {pointsFormatter} from './scoring-format';
import type {PointsKind} from './scoring-feedback';
import {pointsAnimationsEnabled,onPointsPreference} from './points-preference';

export interface ScoreAnchor {x:number;y:number}
interface Popup {node:HTMLSpanElement;born:number;text:string;kind:PointsKind;lane:number}
const captions:Partial<Record<PointsKind,string>>={banked:'Banked',stolen:'Stolen',recovered:'Recovered',penalty:'Equipment fine'};
const palette=(kind:PointsKind)=>kind==='banked'?[style.bankedColor,style.bankedGlowColor]:(kind==='stolen'||kind==='penalty')?[style.stolenColor,style.stolenGlowColor]:kind==='recovered'?[style.recoveredColor,style.recoveredGlowColor]:[style.color,style.glowColor];

/** A small recycled DOM layer, driven by the existing office render loop. */
export class OfficeScorePopups {
 private readonly canvas:HTMLCanvasElement;
 private readonly layer=document.createElement('div');
 private readonly formatter=pointsFormatter([...navigator.languages]);
 private active:Popup[]=[];private spare:HTMLSpanElement[]=[];
 private pending=new Map<PointsKind,{points:bigint;at:number}>();
 private lastSpawn=-Infinity;private runId='';private serial=0;
 private releasePreference:()=>void;
 constructor(canvas:HTMLCanvasElement){
  this.canvas=canvas;
  this.layer.className='office-points-layer';this.layer.setAttribute('aria-hidden','true');
  Object.assign(this.layer.style,{position:'absolute',pointerEvents:'none',overflow:'hidden',zIndex:'4',fontFamily:style.fontFamily,fontWeight:String(style.fontWeight)});
  canvas.parentElement!.append(this.layer);
  this.releasePreference=onPointsPreference(()=>this.clear());
 }
 get busy(){return this.pending.size>0||this.active.length>0;}
 award(gain:PointGain,now:number){
  if(gain.runId!==this.runId||gain.kind==='reset'){this.clear();this.runId=gain.runId;}
  if(!pointsAnimationsEnabled()||gain.kind==='reset'||gain.points<=0n)return;
  const kind=gain.kind||'earned',pending=this.pending.get(kind);
  if(pending)pending.points+=gain.points;else this.pending.set(kind,{points:gain.points,at:now});
 }
 frame(now:number,anchor:ScoreAnchor|undefined,reducedMotion:boolean){
  for(let i=this.active.length-1;i>=0;i--)if(now-this.active[i].born>=style.durationMs){const [popup]=this.active.splice(i,1);popup.node.hidden=true;this.spare.push(popup.node);}
  // Hidden/off-camera work is never replayed as a burst when the visitor returns.
  for(const [kind,pending]of this.pending)if(now-pending.at>style.durationMs)this.pending.delete(kind);
  if(!this.busy)return;
  this.layer.hidden=!anchor;
  if(!anchor)return;
  const width=this.canvas.clientWidth,height=this.canvas.clientHeight;
  Object.assign(this.layer.style,{left:this.canvas.offsetLeft+'px',top:this.canvas.offsetTop+'px',width:width+'px',height:height+'px'});
  const capacity=Math.max(1,Math.min(style.maxVisible,Math.floor((anchor.y-style.headroomPx)/(style.fontSizePx*style.entryScale+style.captionSizePx+style.stackGapPx))));
  if(this.pending.size&&now-this.lastSpawn>=style.spawnIntervalMs&&this.active.length<capacity){
   const kind=(['penalty','stolen','recovered','banked','pending','earned'] as const).find(k=>this.pending.has(k))!;
   const pending=this.pending.get(kind)!,node=this.spare.pop()||this.newLabel(),text=(kind==='stolen'||kind==='penalty'?'−':'+')+this.formatter.format(pending.points);
   const [color,glow]=palette(kind);
   node.firstElementChild!.textContent=text;node.dataset.points=String(pending.points);node.dataset.kind=kind;node.hidden=false;
   const caption=node.children[1] as HTMLElement;caption.textContent=captions[kind]||'';caption.hidden=!captions[kind];
   Object.assign(node.style,{color,textShadow:`0 2px ${style.shadowBlurPx}px ${style.shadowColor}, 0 0 ${style.glowPx}px ${glow}`});
   this.active.push({node,born:now,text,kind,lane:this.serial++%3-1});this.pending.delete(kind);this.lastSpawn=now;
  }
  const occupied:{left:number;right:number;top:number;bottom:number}[]=[];
  // Keep the newest notice nearest the character; older notices yield upward.
  for(let index=this.active.length-1;index>=0;index--){
   const popup=this.active[index];
   const pose=pointPopupPose(now-popup.born,reducedMotion),t=Math.max(0,(now-popup.born)/style.durationMs);
   const size=Math.min(style.fontSizePx,Math.max(1,(width-style.edgeInsetPx*2)/(popup.text.length*.72*style.entryScale)));
   const half=Math.min(width/2,popup.text.length*size*.36*style.entryScale);
   const x=Math.max(half+style.edgeInsetPx,Math.min(width-half-style.edgeInsetPx,anchor.x+pose.x+(reducedMotion?0:popup.lane*style.staggerPx)));
   const captionHeight=captions[popup.kind]?style.captionSizePx*style.entryScale:0;
   let y=Math.max(size*style.entryScale,anchor.y-style.headroomPx+pose.y);
   for(const box of occupied)if(x+half>box.left&&x-half<box.right&&y+captionHeight+style.stackGapPx>box.top&&y-size*style.entryScale<box.bottom)y=box.top-captionHeight-style.stackGapPx;
   occupied.push({left:x-half,right:x+half,top:y-size*style.entryScale,bottom:y+captionHeight});
   Object.assign(popup.node.style,{left:x+'px',top:y+'px',fontSize:size+'px',opacity:String(pose.opacity),transform:`translate(-50%, -100%) scale(${pose.scale})`});
   for(let i=0;i<style.sparkleCount;i++){
    const sparkle=popup.node.children[i+2] as HTMLElement;sparkle.hidden=popup.kind!=='banked';
    if(sparkle.hidden)continue;
    const angle=i/style.sparkleCount*Math.PI*2,radius=style.sparkleRadiusPx*(reducedMotion?.6:.3+.7*t);
    sparkle.style.transform=`translate(-50%, -50%) translate(${Math.cos(angle)*radius}px, ${Math.sin(angle)*radius}px) scale(${reducedMotion?1:1-.6*t})`;
   }
  }
 }
 private newLabel(){
  const node=document.createElement('span');node.className='office-points-popup';
  Object.assign(node.style,{position:'absolute',whiteSpace:'nowrap',lineHeight:'1.1',fontVariantNumeric:'tabular-nums',webkitTextStroke:`${style.outlinePx}px ${style.outlineColor}`,paintOrder:'stroke fill',transformOrigin:'50% 100%',willChange:'transform, opacity',userSelect:'none'});
  node.append(document.createElement('span'));
  const caption=document.createElement('small');caption.className='office-points-caption';
  Object.assign(caption.style,{position:'absolute',left:'50%',top:'100%',transform:'translateX(-50%)',fontSize:style.captionSizePx+'px',letterSpacing:'.04em'});node.append(caption);
  for(let i=0;i<style.sparkleCount;i++){
   const sparkle=document.createElement('i');sparkle.className='office-points-sparkle';sparkle.textContent='✦';sparkle.hidden=true;
   Object.assign(sparkle.style,{position:'absolute',left:'50%',top:'50%',color:style.sparkleColor,fontSize:style.sparkleSizePx+'px',fontStyle:'normal',webkitTextStroke:'0',textShadow:`0 0 ${style.glowPx}px ${style.bankedGlowColor}`});node.append(sparkle);
  }
  this.layer.append(node);return node;
 }
 clear(){for(const popup of this.active){popup.node.hidden=true;this.spare.push(popup.node);}this.active=[];this.pending.clear();this.lastSpawn=-Infinity;this.layer.hidden=true;}
 dispose(){this.clear();this.releasePreference();this.spare=[];this.layer.remove();}
}
