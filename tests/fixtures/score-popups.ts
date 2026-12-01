import {OfficeScorePopups} from '../../web/office-score-popups';
export interface ScorePopupFixture {
 award(points:string,now:number,runId?:string):void;
 frame(now:number,reduced?:boolean,x?:number,y?:number):void;
 clear():void;dispose():void;
}
declare global {interface Window {scorePopupFixture:ScorePopupFixture}}
const effect=new OfficeScorePopups(document.querySelector('canvas')!);
window.scorePopupFixture={
 award:(points,now,runId='fixture')=>effect.award({points:BigInt(points),runId},now),
 frame:(now,reduced=false,x=160,y=180)=>effect.frame(now,{x,y},reduced),
 clear:()=>effect.clear(),dispose:()=>effect.dispose(),
};
