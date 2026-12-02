import {scorePopupStyle} from './score-popups-config.ts';
import type {PointsKind} from './scoring-feedback.ts';

export interface PositivePoints {runId:string;total:bigint}
export interface PointGain {runId:string;points:bigint;kind?:PointsKind|'reset';actorIndex?:number}

/** Baseline restored accounts; only new positive movements become effects. */
export class PointGainTracker {
 private previous?:PositivePoints;
 constructor(previous?:PositivePoints){this.previous=previous;}
 observe(current:PositivePoints|undefined):PointGain|undefined {
  if(!current){this.previous=undefined;return;}
  const prior=this.previous?.runId===current.runId?this.previous.total:0n;
  this.previous=current;
  const points=current.total-prior;
  return points>0n?{runId:current.runId,points}:undefined;
 }
}

export function pointPopupPose(elapsedMs:number,reducedMotion=false) {
 const s=scorePopupStyle,t=Math.min(1,Math.max(0,elapsedMs/s.durationMs));
 return {
  x:reducedMotion?0:Math.sin(t*Math.PI*2*s.waveCycles)*s.wavePx*(1-.4*t),
  y:reducedMotion?0:-s.risePx*(1-(1-t)**2),
  scale:reducedMotion?1:1+(s.entryScale-1)*Math.max(0,1-t/.25),
  opacity:t<s.fadeStart?1:Math.max(0,1-(t-s.fadeStart)/(1-s.fadeStart)),
  complete:t>=1,
 };
}
