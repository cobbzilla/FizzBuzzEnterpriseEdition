import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {UniversalCamera} from '@babylonjs/core/Cameras/universalCamera';
import type {Camera} from '@babylonjs/core/Cameras/camera';
import type {Scene} from '@babylonjs/core/scene';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import type {OfficeSceneState} from './office-renderer.ts';
import {createPestLibrary,type PestActor} from './office-pest-render.ts';

/** Original 500-series-inspired meshes. All dimensions are in office world units. */
export function createCustodialStage(scene:Scene){
 const root=new TransformNode('certified Roomba',scene),brush=new TransformNode('Roomba side brush',scene);brush.parent=root;brush.position.set(.23,.073,.15);
 const material=(name:string,color:string)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=new Color3(.16,.16,.16);return m;};
 const black=material('Roomba black rubber','#242827'),silver=material('Roomba silver lid','#c8ccca'),ivory=material('Roomba ivory casing','#eeede2'),green=material('Roomba CLEAN green','#73ad50'),gold=material('Roomba bristles','#b39451');
 const put=(mesh:Mesh,parent:TransformNode,m:StandardMaterial,x:number,y:number,z:number)=>{mesh.parent=parent;mesh.material=m;mesh.position.set(x,y,z);mesh.isPickable=false;return mesh;};
 const disc=(name:string,diameter:number,height:number,m:StandardMaterial,x=0,y=.15,z=0,parent=root)=>put(MeshBuilder.CreateCylinder(name,{diameter,height,tessellation:40},scene),parent,m,x,y,z);
 const box=(name:string,w:number,h:number,d:number,m:StandardMaterial,x:number,y:number,z:number,parent=root)=>put(MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),parent,m,x,y,z);
 disc('Roomba full black bumper',.56,.14,black,0,.145);disc('Roomba rounded ivory rim',.535,.07,ivory,0,.212);disc('Roomba brushed silver lid',.455,.018,silver,0,.252);
 disc('Roomba CLEAN bezel',.13,.012,black,0,.267);disc('Roomba CLEAN button',.105,.015,green,0,.277);
 const label=new DynamicTexture('Roomba CLEAN lettering',{width:128,height:128},scene,false),ctx=label.getContext() as CanvasRenderingContext2D;ctx.fillStyle='#73ad50';ctx.fillRect(0,0,128,128);ctx.fillStyle='#183622';ctx.font='bold 25px sans-serif';ctx.textAlign='center';ctx.fillText('CLEAN',64,73);label.update();const buttonMaterial=material('CLEAN label','#ffffff');buttonMaterial.diffuseTexture=label;const face=MeshBuilder.CreateDisc('CLEAN inscription',{radius:.049,tessellation:24},scene);put(face,root,buttonMaterial,0,.286,0);face.rotation.x=Math.PI/2;
 box('recessed handle pocket',.18,.008,.055,black,0,.264,-.13);box('silver carry handle',.14,.01,.023,silver,0,.269,-.13);box('rear dustbin seam',.25,.012,.012,black,0,.207,-.235);box('dustbin release',.055,.02,.03,ivory,0,.222,-.248);
 const pad=disc('Retractable rear buffing pad',.45,.025,gold,0,.11,-.24);
 const sensor=disc('front infrared sensor',.055,.035,black,0,.27,.22);
 for(const x of [-.235,.235]){const wheel=disc('Roomba drive wheel',.095,.05,black,x,.104,-.03);wheel.rotation.z=Math.PI/2;}
 disc('side brush hub',.055,.018,gold,0,0,0,brush);for(let i=0;i<3;i++){const arm=box('side brush bristles',.025,.007,.14,gold,0,0,.07,brush);const joint=new TransformNode('brush arm',scene);joint.parent=brush;arm.parent=joint;joint.rotation.y=i*Math.PI*2/3;}
 const camera=new UniversalCamera('Roomba top-mounted driving camera',new Vector3(0,.28,0),scene);camera.minZ=.015;camera.fov=75*Math.PI/180;camera.fovMode=1;camera.inputs.clear();camera.inertia=0;
 let prior:Camera|null=null,driving=false;
 const library=createPestLibrary(scene),actors=new Map<number,PestActor>(),scraps=new Map<number,Mesh>(),finished=new Set<number>(),capturing=new Map<number,number>();let driveId=0;
 const clear=()=>{for(const a of actors.values())a.dispose();actors.clear();finished.clear();capturing.clear();for(const s of scraps.values())s.dispose();scraps.clear();};
 return {root,camera,inspectPests:()=>[...actors.values()].map(a=>a.diagnostics()),update(state:OfficeSceneState,now:number){
  const s=state.custodial,d=s?.drive;root.setEnabled(!!s?.unlocked&&!state.relocation);if(s){root.position.set(s.pose.x,0,s.pose.z);root.rotation.y=s.pose.yaw;}pad.position.y=d?.polishing&&!state.paused?.067:.11;if(d?.moving&&d.polishing&&!state.reducedMotion)pad.rotation.y=now/90;
  if(d?.moving&&!state.reducedMotion)brush.rotation.y=now/45;
  if(driveId!==(d?.id||0)){clear();driveId=d?.id||0;}
  if(d){for(const p of d.pests){
    if(finished.has(p.id))continue;
    if(p.state==='escaped'||p.state==='eaten'){actors.get(p.id)?.dispose();actors.delete(p.id);finished.add(p.id);continue;}
    let a=actors.get(p.id);if(!a){a=library.create(p.species,p.id+d.id*13);actors.set(p.id,a);}a.root.setEnabled(!state.relocation);
    const camera=scene.activeCamera,range=camera?Math.hypot(camera.position.x-p.x,camera.position.z-p.z):0;a.update(p,now,state.reducedMotion,range);
    if(p.state==='captured'){if(!capturing.has(p.id))capturing.set(p.id,d.elapsed);const t=Math.min(1,(d.elapsed-capturing.get(p.id)!)/250);a.root.position.x+=(d.pose.x-p.x)*t;a.root.position.z+=(d.pose.z-p.z)*t;a.root.scaling.setAll(a.size*(1-t));a.meshes[3].setEnabled(false);if(t>=1){a.dispose();actors.delete(p.id);finished.add(p.id);}}
   }
   for(const s of d.scraps){let mesh=scraps.get(s.id);if(!mesh){mesh=box('protected historical paper scrap',.12,.006,.08,ivory,s.x,.065,s.z,root);mesh.parent=null;scraps.set(s.id,mesh);}mesh.setEnabled(!s.cleaned&&!state.relocation);mesh.position.set(s.x,.065,s.z);}
  }
  const own=!!d&&!!state.custodialDriving;
  // The camera is just behind this small sensor; its near-field projection
  // otherwise obscures half the floor. Other views retain the complete robot.
  sensor.isVisible=!own;
  if(own){if(!driving){prior=scene.activeCamera;prior?.detachControl();driving=true;}camera.position.set(d.pose.x+Math.sin(d.pose.yaw)*.187,.30,d.pose.z+Math.cos(d.pose.yaw)*.187);camera.rotation.set(.10,d.pose.yaw,0);scene.activeCamera=camera;}
  else if(driving){driving=false;if(prior){scene.activeCamera=prior;prior.attachControl(true);}prior=null;}
 },dispose(){clear();library.dispose();root.dispose();camera.dispose();for(const m of [black,silver,ivory,green,gold,buttonMaterial,])m.dispose();label.dispose();}};
}
