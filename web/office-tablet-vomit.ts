export interface TabletVomit {origin:{x:number;z:number};landing:{x:number;z:number};yaw:number}
/** The printed face is local -Z. Lock it toward the real deposit for this event. */
export function tabletVomit(origin:{x:number;z:number},landing:{x:number;z:number}):TabletVomit {
 return {origin:{...origin},landing:{...landing},yaw:Math.atan2(origin.x-landing.x,origin.z-landing.z)};
}
export function vomitMouth(event:TabletVomit){return {x:event.origin.x-Math.sin(event.yaw)*.055,y:.65,z:event.origin.z-Math.cos(event.yaw)*.055};}
export function vomitPoint(event:TabletVomit,t:number){const a=vomitMouth(event);return {x:a.x+(event.landing.x-a.x)*t,y:a.y+(.074-a.y)*t+.3*t*(1-t),z:a.z+(event.landing.z-a.z)*t};}
export function vomitShot(event:TabletVomit,aspect:number){return {alpha:Math.atan2(event.landing.z-event.origin.z,event.landing.x-event.origin.x),beta:1.08,radius:3.4/Math.min(1,Math.max(.6,aspect)),target:{x:event.origin.x-Math.sin(event.yaw)*.14,y:.68,z:event.origin.z-Math.cos(event.yaw)*.14}};}
