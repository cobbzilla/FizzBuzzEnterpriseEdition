import type {FelineMess} from './office-feline-floor.ts';
import {messAppearance,messShape} from './office-mess-appearance.ts';

/** Use the same identity, shape family and colors in the overhead fallback. */
export function drawMess(ctx:CanvasRenderingContext2D,m:FelineMess,p:{x:number;y:number},scale:number,yaw=0){
 const look=messAppearance(m),shape=messShape(m.kind,look.variant),pixels=Math.max(34,scale)*look.scale;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-look.rotation-yaw);ctx.scale(pixels,pixels);ctx.fillStyle=shape.color;ctx.strokeStyle=m.kind==='hairball'?shape.accent:'#fff0cb';ctx.lineWidth=1/pixels;
 if(shape.outline){ctx.beginPath();shape.outline.forEach((v,i)=>{if(i)ctx.lineTo(v.x,-v.z);else ctx.moveTo(v.x,-v.z);});ctx.closePath();ctx.fill();ctx.stroke();}
 for(const l of shape.lobes){ctx.beginPath();ctx.ellipse(l.x,-l.z-l.y*.2,l.width/2,l.depth/2,0,0,Math.PI*2);ctx.fill();if(m.kind!=='vomit')ctx.stroke();}
 ctx.strokeStyle=shape.accent;ctx.lineWidth=.9/pixels;for(const fiber of shape.fibers){ctx.beginPath();fiber.forEach((v,i)=>{if(i)ctx.lineTo(v.x,-v.z);else ctx.moveTo(v.x,-v.z);});ctx.stroke();}ctx.restore();
}
