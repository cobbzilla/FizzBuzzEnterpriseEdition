import type {HairCurve,MessFiber,MessLobe,MessPoint} from './office-mess-appearance.ts';

/** Catmull–Rom knots expressed as cubic Béziers, shared by the mesh and canvas map. */
function spline(knots:readonly MessPoint[]):HairCurve[]{
 return knots.slice(0,-1).map((start,i)=>{
  const before=knots[Math.max(0,i-1)],end=knots[i+1],after=knots[Math.min(knots.length-1,i+2)];
  return {start,end,first:{x:start.x+(end.x-before.x)/6,y:start.y+(end.y-before.y)/6,z:start.z+(end.z-before.z)/6},second:{x:end.x-(after.x-start.x)/6,y:end.y-(after.y-start.y)/6,z:end.z-(after.z-start.z)/6}};
 });
}
export function sampleHairFiber(fiber:MessFiber,steps=4):MessPoint[]{
 const points=[fiber.curves[0].start];
 for(const {start,first,second,end} of fiber.curves)for(let i=1;i<=steps;i++){
  const t=i/steps,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;
  points.push({x:a*start.x+b*first.x+c*second.x+d*end.x,y:a*start.y+b*first.y+c*second.y+d*end.y,z:a*start.z+b*first.z+c*second.z+d*end.z});
 }
 return points;
}
/** One compact clump and 120 fine, irregularly wrapped hairs; generated once per variant. */
export function hairballShape(variant:number):{lobes:MessLobe[];fibers:MessFiber[]}{
 let seed=(0x51f07a9+variant*0x19e3779)>>>0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
 const [rx,ry,rz]=[[.087,.079,.092],[.095,.084,.086],[.088,.087,.09]][variant],cy=.065+ry;
 const lobes:MessLobe[]=[{x:0,y:cy,z:0,width:rx*2,height:ry*2,depth:rz*2}];
 // Small overlapping knots soften the silhouette without creating an articulated body.
 for(let i=0;i<3;i++){
  const a=random()*Math.PI*2,r=.026+random()*.01,size=.105+random()*.012;
  lobes.push({x:Math.cos(a)*r,y:cy+(random()-.5)*.028,z:Math.sin(a)*r,width:size,height:size*.92,depth:size});
 }
 const fibers:MessFiber[]=[];
 for(let i=0;i<120;i++){
  const az=random()*Math.PI*2,ny=random()*1.9-.9,h=Math.sqrt(1-ny*ny),roll=random()*Math.PI*2;
  const normal={x:h*Math.cos(az),y:ny,z:h*Math.sin(az)},u={x:-Math.sin(az),y:0,z:Math.cos(az)},v={x:ny*Math.cos(az),y:-h,z:ny*Math.sin(az)};
  const tangent={x:u.x*Math.cos(roll)+v.x*Math.sin(roll),y:v.y*Math.sin(roll),z:u.z*Math.cos(roll)+v.z*Math.sin(roll)};
  const across={x:-u.x*Math.sin(roll)+v.x*Math.cos(roll),y:v.y*Math.cos(roll),z:-u.z*Math.sin(roll)+v.z*Math.cos(roll)};
  const span=.45+random()*1.25,phase=random()*Math.PI*2,curl=.04+random()*.12,loose=random()<.2,lift=loose?.08+random()*.1:.014+random()*.022;
  const knots=Array.from({length:6},(_,j)=>{
   const t=j/5,a=(t-.5)*span,bend=Math.sin(phase+t*Math.PI*1.6)*curl;
   const x=normal.x*Math.cos(a)+tangent.x*Math.sin(a)+across.x*bend,y=normal.y*Math.cos(a)+tangent.y*Math.sin(a)+across.y*bend,z=normal.z*Math.cos(a)+tangent.z*Math.sin(a)+across.z*bend;
   const length=Math.hypot(x,y,z),r=1.016+lift*Math.sin(Math.PI*t);
   return {x:rx*x/length*r,y:Math.max(.068,cy+ry*y/length*r),z:rz*z/length*r};
  });
  fibers.push({curves:spline(knots),radius:.00045+random()*.0004,dark:random()<.38});
 }
 return {lobes,fibers};
}
