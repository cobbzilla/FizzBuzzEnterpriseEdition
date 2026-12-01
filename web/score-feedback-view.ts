import type {EnterpriseScoringService} from './scoring-service';
import type {PointsEvent} from './scoring-feedback';
import {pointsFormatter} from './scoring-format';
import {scorePopupStyle as style} from './score-popups-config';
import {pointsAnimationsEnabled,onPointsPreference} from './points-preference';

/** A quiet pending subtotal; only banking briefly emphasizes the persistent score. */
export class ScoreFeedbackView {
 private service:EnterpriseScoringService;
 private formatter=pointsFormatter([...navigator.languages]);
 private animations=new Map<HTMLElement,Animation>();
 private releasePreference:()=>void;
 private subtotals:HTMLElement[]=[];
 constructor(service:EnterpriseScoringService){
  this.service=service;
  for(const total of document.querySelectorAll<HTMLElement>('[data-portfolio-points]')){
   const subtotal=document.createElement('small');subtotal.dataset.scorePending='';subtotal.hidden=true;total.after(subtotal);this.subtotals.push(subtotal);
  }
  this.releasePreference=onPointsPreference(()=>{this.clear();this.render();});
 }
 render(){
  const points=this.service.pendingPoints;
  for(const subtotal of this.subtotals){if(this.animations.has(subtotal))continue;subtotal.dataset.points=String(points);subtotal.textContent='+'+this.formatter.format(points)+' pending';subtotal.hidden=points===0n;}
 }
 event(event:PointsEvent){
  if(event.kind==='reset')this.clear();this.render();
  if(event.kind!=='pending')for(const total of document.querySelectorAll<HTMLElement>('[data-portfolio-points]')){total.textContent=this.formatter.format(this.service.creditedPoints);total.dataset.exact=String(this.service.creditedPoints);}
  if(event.kind!=='banked'||!pointsAnimationsEnabled()||document.hidden)return;
  for(const total of document.querySelectorAll<HTMLElement>('[data-portfolio-points]'))if(total.getClientRects().length)this.highlight(total);
  for(const subtotal of this.subtotals){
   if(!subtotal.parentElement?.getClientRects().length)continue;
   subtotal.hidden=false;subtotal.textContent='+'+this.formatter.format(event.points)+' Banked';this.highlight(subtotal);
  }
 }
 private highlight(element:HTMLElement){
  this.animations.get(element)?.cancel();
  const animation=element.animate([{color:style.bankedCounterColor,backgroundColor:style.bankedCounterBackground},{color:'inherit',backgroundColor:'transparent'}],{duration:style.durationMs,easing:'ease-out'});
  this.animations.set(element,animation);
  void animation.finished.then(()=>{if(this.animations.get(element)===animation){this.animations.delete(element);this.render();}},()=>{});
 }
 private clear(){for(const animation of this.animations.values())animation.cancel();this.animations.clear();}
 dispose(){this.clear();this.releasePreference();for(const node of this.subtotals)node.remove();}
}
