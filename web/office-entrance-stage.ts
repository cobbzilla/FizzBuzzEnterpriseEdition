import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import type {Scene} from '@babylonjs/core/scene';
import {foundingEstate,type EstateLayout} from './office-layout.ts';
import {officeEntrances} from './office-entrances.ts';

/** Covered exterior passages conceal arrival/departure beyond the threshold. */
export function createEntranceStage(scene:Scene){
 const frame=new StandardMaterial('exterior entrance green',scene),inside=new StandardMaterial('exterior passage shade',scene),mark=new StandardMaterial('exit arrow ivory',scene);
 frame.diffuseColor=Color3.FromHexString('#2d665b');inside.diffuseColor=Color3.FromHexString('#283a34');mark.diffuseColor=Color3.FromHexString('#fff0cf');
 const roots=officeEntrances(foundingEstate).map(gate=>{
  const root=new TransformNode('exterior entrance '+gate.id,scene);
  const box=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,material=frame)=>{const m=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);m.parent=root;m.position.set(x,y,z);m.material=material;m.isPickable=false;return m;};
  box('entrance walkway',1.38,.08,1.95,0,-.015,-.55,inside);
  for(const x of [-.65,.65])box('entrance side',.1,1.1,1.3,x,.55,-.6);
  box('covered exterior passage',1.4,.12,1.4,0,1.12,-.6);
  box('outside passage backdrop',1.3,1.1,.08,0,.55,-1.24,inside);
  box('exit sign',1.3,.25,.08,0,.99,.1);
  box('exit arrow stem',.48,.035,.015,-.04,.99,.148,mark);
  for(const sign of [-1,1])box('exit arrow head',.2,.035,.015,.19,.99+sign*.06,.148,mark).rotation.z=-sign*Math.PI/4;
  return root;
 });
 return {roots,update(layout:EstateLayout,hidden:boolean,foreground:boolean){for(const [i,gate]of officeEntrances(layout).entries()){const root=roots[i];root.position.set(gate.x,0,gate.z);root.rotation.y=gate.yaw;root.setEnabled(!hidden);for(const mesh of root.getChildMeshes())mesh.renderingGroupId=foreground?2:0;}},dispose(){for(const root of roots)root.dispose();for(const m of [frame,inside,mark])m.dispose();}};
}
