import {officeTraction} from './office-traction.ts';
import {tractionPolicy,type FloorPoint} from './office-traction-model.ts';
export function drawTractionMap(ctx:CanvasRenderingContext2D,project:(p:FloorPoint)=>{x:number;y:number},scale:number){
 const surface=officeTraction.view;if(!surface)return;ctx.save();
 for(const p of surface.points){const q=project(p),size=tractionPolicy.cell*scale;if(q.x<0||q.y<0||q.x>ctx.canvas.width||q.y>ctx.canvas.height)continue;ctx.globalAlpha=.38*p.strength;ctx.fillStyle='#65d8d1';ctx.fillRect(q.x-size/2,q.y-size/2,size+.5,size+.5);ctx.globalAlpha=.65*p.strength;ctx.strokeStyle='#17665f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(q.x-size/2,q.y+size/2);ctx.lineTo(q.x+size/2,q.y-size/2);ctx.stroke();}
 ctx.restore();
}
export {tractionChevrons} from './office-traction-model.ts';
