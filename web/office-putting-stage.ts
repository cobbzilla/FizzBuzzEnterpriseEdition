import {Scene} from '@babylonjs/core/scene';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import type {LinesMesh} from '@babylonjs/core/Meshes/linesMesh';
import {golfAimEnd,type GolfSnapshot} from './office-putting-model.ts';
import {golfWorld,golfRadius,golfCupRadius,type GolfCourse} from './office-putting-course.ts';

export function createPuttingStage(scene:Scene){
 const root=new TransformNode('Bureau of Mandatory Putting',scene),materials:StandardMaterial[]=[];
 const mat=(name:string,color:string)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=new Color3(.05,.05,.05);materials.push(m);return m;};
 const green=mat('Putting felt','#2b8055'),white=mat('Golf ball','#fffde5'),black=mat('Cup opening','#112a22'),wood=mat('Separate bank obligation','#ae7045'),metal=mat('Metal obligation','#889c9b'),rubber=mat('Rubber compliance','#e9b93e'),sand=mat('Pending Review sand','#dfc58c'),flag=mat('Golf flag','#ff7659');
 const ball=MeshBuilder.CreateSphere('Live golf ball',{diameter:golfRadius*2,segments:12},scene);ball.parent=root;ball.material=white;ball.metadata={puttingBall:true};ball.isPickable=true;
 const ring=MeshBuilder.CreateTorus('Ball selection ring',{diameter:.36,thickness:.018,tessellation:24},scene);ring.parent=root;ring.material=white;ring.isPickable=false;
 const putter=MeshBuilder.CreateBox('Putter head',{width:.24,height:.065,depth:.065},scene);putter.parent=root;putter.material=metal;putter.isPickable=false;
 let courseRoot:TransformNode|undefined,key='',aim:LinesMesh|undefined,lastSerial=0,struckAt=0,angle=0,aimKey='';
 const build=(c:GolfCourse)=>{
  courseRoot?.dispose();courseRoot=new TransformNode('Approved golf course',scene);courseRoot.parent=root;
  const plane=(name:string,x:number,z:number,width:number,depth:number,m:StandardMaterial,y=.075)=>{const mesh=MeshBuilder.CreateBox(name,{width,height:.012,depth},scene);mesh.parent=courseRoot!;mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;return mesh;};
  const b=c.bounds;plane('Departmental putting green',(b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,b.maxX-b.minX,b.maxZ-b.minZ,green);
  for(const p of c.patches)plane(p.material==='sand'?'PENDING REVIEW':'Hard rolling surface',p.x,p.z,p.width,p.depth,p.material==='sand'?sand:wood,.084);
  for(const wall of c.walls){const dx=wall.b.x-wall.a.x,dz=wall.b.z-wall.a.z,w=MeshBuilder.CreateBox('Golf '+wall.material+' bumper',{width:.045,height:.11,depth:Math.hypot(dx,dz)},scene);w.parent=courseRoot;w.position.set((wall.a.x+wall.b.x)/2,.11,(wall.a.z+wall.b.z)/2);w.rotation.y=Math.atan2(dx,dz);w.material=wall.material==='wood'?wood:wall.material==='metal'?metal:rubber;w.isPickable=false;}
  const cup=MeshBuilder.CreateCylinder('Golf cup',{diameter:golfCupRadius*2,height:.015,tessellation:32},scene);cup.parent=courseRoot;cup.position.set(c.cup.x,.087,c.cup.z);cup.material=black;cup.isPickable=false;
  const pole=MeshBuilder.CreateCylinder('Flagpole',{diameter:.016,height:.52,tessellation:6},scene);pole.parent=courseRoot;pole.position.set(c.cup.x,.33,c.cup.z);pole.material=white;pole.isPickable=false;
  const pennant=plane('Hole '+(c.hole+1)+' flag',c.cup.x+.095,c.cup.z,.19,.018,flag,.52);pennant.scaling.y=12;
  if(c.arch){for(const side of [-1,1]){const post=MeshBuilder.CreateBox('Visitor arch post',{width:.035,height:.22,depth:.035},scene);post.parent=courseRoot;post.position.set(c.arch.x,.17,c.arch.z+side*.19);post.material=metal;post.isPickable=false;}const lintel=plane('VISITOR badge arch',c.arch.x,c.arch.z,.05,.42,flag,.29);lintel.scaling.y=5;}
  if(c.duck){const body=MeshBuilder.CreateSphere('Authorized rubber duck',{diameter:.15,segments:8},scene);body.parent=courseRoot;body.position.set(c.duck.x,.21,c.duck.z);body.material=rubber;body.isPickable=false;}
  courseRoot.position.set(c.origin.x,0,c.origin.z);courseRoot.rotation.y=c.yaw;
 };
 return {
  ball,
  update(s:GolfSnapshot|undefined,focused:boolean,now:number){
   const r=s?.round,visible=!!r&&['active','suspended'].includes(r.status);root.setEnabled(visible);if(!visible){aim?.setEnabled(false);return;}
   const c=r!.course,identity=c.key+'|'+c.origin.x+'|'+c.origin.z+'|'+c.yaw;if(identity!==key){key=identity;build(c);}
   ball.setEnabled(r!.ball.state!=='holed'&&r!.ball.state!=='swallowed');ball.position.set(r!.ball.x,.091+golfRadius,r!.ball.z);ring.position.set(r!.ball.x,.1,r!.ball.z);ring.setEnabled(focused&&r!.ball.state==='resting');
   if(s!.serial!==lastSerial){if(s!.events.some(e=>e.id>lastSerial&&(e.cue==='putt-soft'||e.cue==='putt-firm')))struckAt=now;lastSerial=s!.serial;}
   putter.setEnabled(focused&&(r!.ball.state==='resting'||now-struckAt<170));const swing=now-struckAt<170?.18*(1-(now-struckAt)/170):0;putter.position.set(r!.ball.x-Math.sin(angle)*(.23-swing),.14,r!.ball.z-Math.cos(angle)*(.23-swing));putter.rotation.y=angle;
   if(!focused||r!.ball.state!=='resting')aim?.setEnabled(false);
  },
  aim(s:GolfSnapshot|undefined,value?:{angle:number;power:number}){
   const next=value&&s?.round?JSON.stringify([value,s.round.ball.x,s.round.ball.z,s.round.ball.state]):'';if(next===aimKey)return;aimKey=next;aim?.dispose();aim=undefined;if(!value||!s?.round||s.round.ball.state!=='resting')return;angle=value.angle;const b=s.round.ball,end=golfAimEnd(s.round.course,b,angle,value.power);
   aim=MeshBuilder.CreateLines('Initial putting direction',{points:[new Vector3(b.x,.105,b.z),new Vector3(end.x,.105,end.z)],colors:[new Color4(1,.9,.6,1),new Color4(1,.9,.6,1)]},scene);aim.isPickable=false;
  },
  dispose(){aim?.dispose();root.dispose();for(const m of materials)m.dispose();}
 };
}
