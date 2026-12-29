import type {TractionView} from './office-traction.ts';
import {tractionChevrons} from './office-traction-model.ts';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {greenTriangles} from './office-putting-geometry.ts';
import {Scene} from '@babylonjs/core/scene';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {golfAimPath,type GolfSnapshot} from './office-putting-model.ts';
import {golfWorld,golfRadius,golfCupRadius,type GolfCourse} from './office-putting-course.ts';

export function createPuttingStage(scene:Scene){
 const root=new TransformNode('Bureau of Mandatory Putting',scene),materials:StandardMaterial[]=[];
 const mat=(name:string,color:string)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=new Color3(.05,.05,.05);materials.push(m);return m;};
 const green=mat('Putting felt','#2b8055'),white=mat('Golf ball','#fffde5'),black=mat('Cup opening','#112a22'),wood=mat('Separate bank obligation','#ae7045'),metal=mat('Metal obligation','#889c9b'),rubber=mat('Rubber compliance','#e9b93e'),sand=mat('Pending Review sand','#dfc58c'),flag=mat('Golf flag','#ff7659');
 green.backFaceCulling=false;
 const ball=MeshBuilder.CreateSphere('Live golf ball',{diameter:golfRadius*2,segments:12},scene);ball.parent=root;ball.material=white;ball.metadata={puttingBall:true};ball.isPickable=true;
 const ring=MeshBuilder.CreateTorus('Ball selection ring',{diameter:.36,thickness:.018,tessellation:24},scene);ring.parent=root;ring.material=white;ring.isPickable=false;ring.renderingGroupId=3;scene.setRenderingAutoClearDepthStencil(3,true,true,false);
 const putter=MeshBuilder.CreateBox('Putter head',{width:.24,height:.065,depth:.065},scene);putter.parent=root;putter.material=metal;putter.isPickable=false;
 const guide=new TransformNode('Putting aim guide',scene);guide.parent=root;guide.setEnabled(false);
 const aimGold=mat('Aim direction','#ffe19a'),aimTeal=mat('Aim rebound','#58efd5'),aimOutline=mat('Aim outline','#183c32');for(const m of [aimGold,aimTeal,aimOutline]){m.disableLighting=true;m.emissiveColor=m.diffuseColor;}
 const guideMesh=(mesh:Mesh,material:StandardMaterial)=>{mesh.parent=guide;mesh.material=material;mesh.isPickable=false;mesh.renderingGroupId=3;return mesh;};
 const segments=[aimGold,aimTeal].map(material=>({outline:guideMesh(MeshBuilder.CreateBox('Aim contrast',{width:1,height:.002,depth:1},scene),aimOutline),line:guideMesh(MeshBuilder.CreateBox('Aim path',{width:1,height:.002,depth:1},scene),material)}));
 const arrow=(name:string,material:StandardMaterial)=>{const mesh=new Mesh(name,scene),data=new VertexData();data.positions=[-.1,0,-.18,0,0,0,.1,0,-.18];data.indices=[0,1,2,2,1,0];data.normals=[0,1,0,0,1,0,0,1,0];data.applyToMesh(mesh);return guideMesh(mesh,material);};
 const arrowBorder=arrow('Aim arrow outline',aimOutline),arrowHead=arrow('Aim arrow',aimGold),bank=guideMesh(MeshBuilder.CreateTorus('First bank marker',{diameter:.17,thickness:.025,tessellation:16},scene),aimTeal);
 let courseRoot:TransformNode|undefined,key='',lastSerial=0,struckAt=0,angle=0,aimKey='',aimCourse:GolfCourse|undefined,aimPath:{x:number;z:number}[]=[];const signs:StandardMaterial[]=[];
 const build=(c:GolfCourse)=>{
  courseRoot?.dispose();for(const m of signs)m.dispose(true,true);signs.length=0;courseRoot=new TransformNode('Approved golf course',scene);courseRoot.parent=root;
  const plane=(name:string,x:number,z:number,width:number,depth:number,m:StandardMaterial,y=.075)=>{const mesh=MeshBuilder.CreateBox(name,{width,height:.012,depth},scene);mesh.parent=courseRoot!;mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;return mesh;};
  const b=c.bounds;for(const [i,polygon]of c.greens.entries()){const mesh=new Mesh(i?'Putting green '+i:'Departmental putting green',scene),data=new VertexData();data.positions=polygon.flatMap(p=>[p.x,0,p.z]);data.indices=greenTriangles(polygon);data.normals=polygon.flatMap(()=>[0,1,0]);data.applyToMesh(mesh);mesh.position.y=.077+i*.0002;mesh.material=green;mesh.parent=courseRoot;mesh.isPickable=false;}
  for(const s of c.obstacles){const material=s.material==='rubber'?rubber:s.material==='metal'?metal:wood;if(s.kind==='box'){const mesh=MeshBuilder.CreateBox(s.name,{width:s.width,depth:s.depth,height:.38},scene);mesh.parent=courseRoot;mesh.position.set(s.x,.27,s.z);mesh.rotation.y=s.yaw;mesh.material=material;const handle=plane('Quotation drawer handle',s.x,s.z-s.depth/2-.012,.18,.025,metal,.32);handle.scaling.y=2;}
   else if(s.name==='Rubber duck'){const body=MeshBuilder.CreateSphere(s.name,{diameter:s.radius*2,segments:12},scene);body.parent=courseRoot;body.position.set(s.x,.2,s.z);body.material=rubber;const head=MeshBuilder.CreateSphere('Duck head',{diameter:.16,segments:12},scene);head.parent=courseRoot;head.position.set(s.x+.08,.39,s.z);head.material=rubber;plane('Duck beak',s.x+.18,s.z,.12,.08,flag,.38);}
   else{const pot=MeshBuilder.CreateCylinder(s.name,{diameter:s.radius*2,height:.36,tessellation:16},scene);pot.parent=courseRoot;pot.position.set(s.x,.25,s.z);pot.material=wood;for(let i=0;i<3;i++){const leaf=MeshBuilder.CreateSphere('Queue greenery',{diameter:.24,segments:8},scene);leaf.parent=courseRoot;leaf.position.set(s.x+Math.sin(i*2.1)*.12,.54,s.z+Math.cos(i*2.1)*.12);leaf.material=green;}}
  }
  const sign=(text:string,x:number,z:number)=>{if(typeof document==='undefined')return;const texture=new DynamicTexture('Golf sign',{width:512,height:128},scene,false),ctx=texture.getContext() as CanvasRenderingContext2D;ctx.fillStyle='#fff7df';ctx.fillRect(0,0,512,128);ctx.fillStyle='#244239';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,76,490);texture.update();const material=new StandardMaterial('Golf sign',scene);material.diffuseTexture=texture;material.emissiveTexture=texture;material.disableLighting=true;signs.push(material);const mesh=MeshBuilder.CreateGround(text,{width:1.4,height:.35},scene);mesh.parent=courseRoot!;mesh.position.set(x,.088,z);mesh.rotation.y=Math.PI;mesh.material=material;};
  sign(c.hole===0?'TAKE A NUMBER':c.hole===1?'THREE QUOTES REQUIRED':'EXECUTIVE SHORTCUT',0,c.hole===2?1.6:.5);
  for(const z of [b.minZ,b.maxZ])for(let x=b.minX;x<b.maxX;x+=.3)plane('Marked return line',x,z,.15,.035,flag,.08);for(const x of [b.minX,b.maxX])for(let z=b.minZ;z<b.maxZ;z+=.3)plane('Marked return line',x,z,.035,.15,flag,.08);sign('RETURN LINE',0,b.minZ+.18);
  for(const p of c.patches)plane(p.material==='sand'?'PENDING REVIEW':'Hard rolling surface',p.x,p.z,p.width,p.depth,p.material==='sand'?sand:wood,.084);
  for(const wall of c.walls){const dx=wall.b.x-wall.a.x,dz=wall.b.z-wall.a.z,w=MeshBuilder.CreateBox('Golf '+wall.material+' bumper',{width:wall.thickness||.045,height:.16,depth:Math.hypot(dx,dz)},scene);w.parent=courseRoot;w.position.set((wall.a.x+wall.b.x)/2,.155,(wall.a.z+wall.b.z)/2);w.rotation.y=Math.atan2(dx,dz);w.material=wall.material==='wood'?wood:wall.material==='metal'?metal:rubber;w.isPickable=false;}
  const cup=MeshBuilder.CreateCylinder('Golf cup',{diameter:golfCupRadius*2,height:.015,tessellation:32},scene);cup.parent=courseRoot;cup.position.set(c.cup.x,.087,c.cup.z);cup.material=black;cup.isPickable=false;
  const pole=MeshBuilder.CreateCylinder('Flagpole',{diameter:.016,height:.52,tessellation:6},scene);pole.parent=courseRoot;pole.position.set(c.cup.x,.33,c.cup.z);pole.material=white;pole.isPickable=false;
  const pennant=plane('Hole '+(c.hole+1)+' flag',c.cup.x+.095,c.cup.z,.19,.018,flag,.52);pennant.scaling.y=12;
  if(c.arch){for(const side of [-1,1]){const post=MeshBuilder.CreateBox('Visitor arch post',{width:.035,height:.22,depth:.035},scene);post.parent=courseRoot;post.position.set(c.arch.x+side*.19,.17,c.arch.z);post.material=metal;post.isPickable=false;}const lintel=plane('VISITOR badge arch',c.arch.x,c.arch.z,.42,.05,flag,.29);lintel.scaling.y=5;}

  courseRoot.position.set(c.origin.x,0,c.origin.z);courseRoot.rotation.y=c.yaw;
 };
 const slickMarks=Array.from({length:96},()=>{const m=MeshBuilder.CreateBox('Polished aim chevron',{width:.024,height:.006,depth:.11},scene);m.parent=guide;m.material=aimTeal;m.isPickable=false;m.renderingGroupId=3;m.setEnabled(false);return m;});
 return {
  ball,
  update(s:GolfSnapshot|undefined,focused:boolean,now:number){
   const r=s?.round,visible=!!r&&['active','suspended'].includes(r.status);root.setEnabled(visible);if(!visible){guide.setEnabled(false);return;}
   const c=r!.course,identity=c.key+'|'+c.origin.x+'|'+c.origin.z+'|'+c.yaw;if(identity!==key){key=identity;build(c);}
   ball.setEnabled(r!.ball.state!=='holed'&&r!.ball.state!=='swallowed');ball.position.set(r!.ball.x,.091+golfRadius,r!.ball.z);ring.position.set(r!.ball.x,.1,r!.ball.z);ring.setEnabled(focused&&r!.ball.state==='resting');
   if(s!.serial!==lastSerial){if(s!.events.some(e=>e.id>lastSerial&&(e.cue==='putt-soft'||e.cue==='putt-firm')))struckAt=now;lastSerial=s!.serial;}
   putter.setEnabled(focused&&(r!.ball.state==='resting'||now-struckAt<170));const swing=now-struckAt<170?.18*(1-(now-struckAt)/170):0;putter.position.set(r!.ball.x-Math.sin(angle)*(.23-swing),.14,r!.ball.z-Math.cos(angle)*(.23-swing));putter.rotation.y=angle;
   if(!focused||r!.ball.state!=='resting')guide.setEnabled(false);
  },
  aim(s:GolfSnapshot|undefined,value?:{angle:number;power:number},surface?:TractionView){
   const r=s?.round,visible=!!value&&!!r&&r.ball.state==='resting'&&['active','suspended'].includes(r.status);guide.setEnabled(visible);if(!visible)return;
   const next=JSON.stringify([value!.angle,r!.ball.x,r!.ball.z,surface?.revision]);if(next===aimKey&&aimCourse===r!.course)return;aimKey=next;aimCourse=r!.course;angle=value!.angle;const path=golfAimPath(r!.course,r!.ball,angle);aimPath=path;
   const marks=tractionChevrons(path,surface);for(let i=0;i<slickMarks.length;i++){const m=slickMarks[i],p=marks[Math.floor(i/4)];m.setEnabled(!!p);if(!p)continue;const side=i%2?1:-1,offset=(Math.floor(i/2)%2)*.095;m.position.set(p.x-Math.sin(p.yaw)*offset+Math.cos(p.yaw)*side*.035,.14,p.z-Math.cos(p.yaw)*offset-Math.sin(p.yaw)*side*.035);m.rotation.y=p.yaw+side*.65;}
   for(const [i,part]of segments.entries()){const a=path[i],b=path[i+1];for(const [j,mesh]of [part.outline,part.line].entries()){mesh.setEnabled(!!b);if(!b)continue;mesh.position.set((a.x+b.x)/2,.112+j*.004,(a.z+b.z)/2);mesh.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);mesh.scaling.set(j?.034:.075,1,Math.hypot(b.x-a.x,b.z-a.z));}}
   const end=path.at(-1)!,before=path.at(-2)!;for(const [i,mesh]of [arrowBorder,arrowHead].entries()){mesh.position.set(end.x,.12+i*.004,end.z);mesh.rotation.y=Math.atan2(end.x-before.x,end.z-before.z);mesh.scaling.setAll(i?1:1.35);}arrowHead.material=path.length===3?aimTeal:aimGold;
   bank.setEnabled(path.length===3);bank.position.set(path[1].x,.13,path[1].z);
  },
  aimDiagnostics:()=>({visible:guide.isEnabled(),points:aimPath.map(p=>({...p})),overlay:segments.every(p=>p.line.renderingGroupId===3)}),
  dispose(){root.dispose();for(const m of signs)m.dispose(true,true);for(const m of materials)m.dispose();}
 };
}
