/** One physical-key map, including Option-modified letters on macOS. */
export const walkingCodes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
export class WalkingInput {
 private keys=new Set<string>();shift=false;alt=false;
 update(code:string,down:boolean,shift:boolean,alt:boolean){this.shift=shift;this.alt=alt;if(walkingCodes.has(code)){if(down)this.keys.add(code);else this.keys.delete(code);}return walkingCodes.has(code);}
 clear(){this.keys.clear();this.shift=false;this.alt=false;}
 sample(seconds:number){
  const on=(a:string,b:string)=>Number(this.keys.has(a)||this.keys.has(b));
  const forward=on('KeyW','ArrowUp')-on('KeyS','ArrowDown'),side=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft');
  const strafe=this.alt?side:0,length=Math.max(1,Math.hypot(forward,strafe)),distance=3*(this.shift?2:1)*Math.max(0,Math.min(seconds,.08));
  return {forward:forward/length*distance,strafe:strafe/length*distance,turn:this.alt?0:side*110*Math.PI/180*Math.max(0,Math.min(seconds,.08))};
 }
}
