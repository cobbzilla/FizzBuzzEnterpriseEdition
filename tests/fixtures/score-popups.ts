import {OfficeScorePopups} from '../../web/office-score-popups';
import {initializePointsPreference} from '../../web/points-preference';
import type {PointsKind} from '../../web/scoring-feedback';
export interface ScorePopupFixture {
 award(points:string,now:number,runId?:string,kind?:PointsKind):void;
 frame(now:number,reduced?:boolean,x?:number,y?:number):void;
 clear():void;dispose():void;
}
declare global {interface Window {scorePopupFixture:ScorePopupFixture}}
const effect=new OfficeScorePopups(document.querySelector('canvas')!);
const control=document.createElement('input');control.type='checkbox';control.dataset.pointsEnabled='';control.id='points-animations';document.body.append(control);initializePointsPreference();
window.scorePopupFixture={
 award:(points,now,runId='fixture',kind='earned')=>effect.award({points:BigInt(points),runId,kind},now),
 frame:(now,reduced=false,x=160,y=180)=>effect.frame(now,{x,y},reduced),
 clear:()=>effect.clear(),dispose:()=>effect.dispose(),
};
