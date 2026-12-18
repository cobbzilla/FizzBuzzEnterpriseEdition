export type GolfHoldKind='left'|'right'|'putt';
/** Time-based input is independent of keyboard repeat, rendering rate and office speed. */
export function puttingTurnDegrees(ms:number){const t=Math.max(0,ms)/1000,slow=Math.min(t,.25),ramp=Math.max(0,Math.min(1,t-.25));return 4*slow+4*ramp+35.5*ramp*ramp+75*Math.max(0,t-1.25);}
export function puttingPowerPercent(ms:number){return Math.round((Math.max(0,ms)%2000)/20);}
export class PuttingHold {
 active?:{kind:GolfHoldKind;at:number;revision:number;input:string};private degrees=0;power=0;
 start(kind:GolfHoldKind,at:number,revision:number,input:string){this.active={kind,at,revision,input};this.degrees=0;this.power=0;}
 sample(now:number){const a=this.active;if(!a)return 0;if(a.kind==='putt'){this.power=puttingPowerPercent(now-a.at);return 0;}const total=puttingTurnDegrees(now-a.at),delta=total-this.degrees;this.degrees=total;return delta*(a.kind==='left'?-1:1);}
 release(input:string){const a=this.active;if(!a||a.input!==input)return;const shot=a.kind==='putt'&&this.power>0?{revision:a.revision,power:this.power/100}:undefined;this.cancel();return shot;}
 cancel(){this.active=undefined;this.degrees=0;this.power=0;}
}
