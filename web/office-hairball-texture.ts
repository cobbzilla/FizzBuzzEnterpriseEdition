/** Fine, matted underfur beneath the separate spline hairs. No image assets or per-frame work. */
export function hairballUndercoat(variant:number){
 const size=256,color=new Float32Array(size*size),height=new Float32Array(size*size);
 let seed=(0x7a11b411+variant*7919)>>>0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
 const at=(x:number,y:number)=>((y+size)%size)*size+(x+size)%size;
 for(let i=0;i<color.length;i++){color[i]=.78+random()*.14;height[i]=.38+random()*.045;}
 // Short curved fibers cross in every direction; wrapping keeps the sphere seam continuous.
 for(let strand=0;strand<2400;strand++){
  const x=random()*size,y=random()*size,a=random()*Math.PI*2,length=5+random()*15,curl=(random()-.5)*10,tone=.38+random()*.6;
  const dx=Math.cos(a)*length,dy=Math.sin(a)*length,px=-Math.sin(a)*curl,py=Math.cos(a)*curl;
  for(let i=0;i<=24;i++){
   const t=i/24,u=1-t,b=3*u*u*t,c=3*u*t*t,d=t*t*t;
   const sx=x+b*(dx/3+px)+c*(dx*2/3-px*.6)+d*dx,sy=y+b*(dy/3+py)+c*(dy*2/3-py*.6)+d*dy;
   for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    const ix=Math.floor(sx)+ox,iy=Math.floor(sy)+oy,alpha=Math.max(0,1-Math.hypot(ix+.5-sx,iy+.5-sy)/.8)*.65;
    if(!alpha)continue;const index=at(ix,iy);color[index]=color[index]*(1-alpha)+tone*alpha;height[index]=Math.max(height[index],.4+alpha*.38);
   }
  }
 }
 const diffuse=new Uint8Array(size*size*4),normal=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=at(x,y),p=i*4,tone=Math.round(color[i]*255),nx=(height[at(x-1,y)]-height[at(x+1,y)])*2,ny=(height[at(x,y-1)]-height[at(x,y+1)])*2,length=Math.hypot(nx,ny,1);
  diffuse.set([tone,tone,tone,255],p);normal.set([Math.round((nx/length*.5+.5)*255),Math.round((ny/length*.5+.5)*255),Math.round((1/length*.5+.5)*255),255],p);
 }
 return {size,diffuse,normal};
}
