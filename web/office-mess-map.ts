import type {FelineMess} from './office-feline-floor.ts';
import {messAppearance,messShape} from './office-mess-appearance.ts';

/** Use the same identity, shape family and colors in the overhead fallback. */
export function drawMess(ctx:CanvasRenderingContext2D,m:FelineMess,p:{x:number;y:number},scale:number,yaw=0){
 const look=messAppearance(m),shape=messShape(m.kind,look.variant),pixels=Math.max(34,scale)*look.scale;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-look.rotation-yaw);ctx.scale(pixels,pixels);ctx.fillStyle=shape.color;ctx.strokeStyle=m.kind==='hairball'?shape.accent:'#fff0cb';ctx.lineWidth=1/pixels;
 if(shape.outline){ctx.beginPath();shape.outline.forEach((v,i)=>{if(i)ctx.lineTo(v.x,-v.z);else ctx.moveTo(v.x,-v.z);});ctx.closePath();ctx.fill();ctx.stroke();}
 for(const l of shape.lobes){ctx.beginPath();ctx.ellipse(l.x,-l.z-l.y*.2,l.width/2,l.depth/2,0,0,Math.PI*2);ctx.fill();if(m.kind==='defecation')ctx.stroke();}
 ctx.lineCap='round';for(const fiber of shape.fibers){ctx.strokeStyle=fiber.dark?shape.fiberShadow!:shape.accent;ctx.lineWidth=Math.max(fiber.radius*2,.22/pixels);ctx.beginPath();const start=fiber.curves[0].start;ctx.moveTo(start.x,-start.z-start.y*.2);for(const c of fiber.curves)ctx.bezierCurveTo(c.first.x,-c.first.z-c.first.y*.2,c.second.x,-c.second.z-c.second.y*.2,c.end.x,-c.end.z-c.end.y*.2);ctx.stroke();}ctx.restore();
}
