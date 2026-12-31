import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import type {Scene} from '@babylonjs/core/scene';
import type {OfficeCue} from './office-supervision-model.ts';
import {vomitMouth,vomitPoint} from './office-tablet-vomit.ts';

export function createTabletVomitStage(scene:Scene){
 const bile=new StandardMaterial('tablet rejection',scene);bile.diffuseColor=Color3.FromHexString('#b7a64b');bile.emissiveColor=bile.diffuseColor.scale(.18);
 const ink=new StandardMaterial('tablet mouth',scene);ink.diffuseColor=Color3.FromHexString('#243e40');
 const mouth=MeshBuilder.CreateSphere('tablet open mouth',{diameter:1,segments:8},scene);mouth.scaling.set(.16,.095,.025);mouth.material=ink;
 const drops=Array.from({length:14},(_,i)=>{const mesh=MeshBuilder.CreateSphere('tablet vomit drop '+i,{diameter:.046+(i%3)*.009,segments:6},scene);mesh.material=bile;return mesh;});
 for(const mesh of [mouth,...drops]){mesh.isPickable=false;mesh.renderingGroupId=2;mesh.setEnabled(false);}
 return {mouth,drops,update(cue:OfficeCue|undefined,reduced:boolean,visible:boolean){
  const event=cue?.vomit,active=visible&&!!cue?.vomiting&&!!event;mouth.setEnabled(active);
  if(active){const p=vomitMouth(event!);mouth.position.set(p.x,p.y,p.z);mouth.rotation.y=event!.yaw;}
  for(const [i,drop]of drops.entries()){const t=((reduced?.48:cue?.vomitPhase||0)-.1-i*.028)/.5,show=active&&t>=0&&t<=1;drop.setEnabled(show);if(show){const p=vomitPoint(event!,t);drop.position.set(p.x,p.y,p.z);}}
 },dispose(){for(const mesh of [mouth,...drops])mesh.dispose();bile.dispose();ink.dispose();}};
}
