import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import type {Scene} from '@babylonjs/core/scene';
import type {OfficeSceneState} from './office-renderer.ts';
import {tractionPolicy} from './office-traction-model.ts';
/** One reusable floor overlay, independent of the number of polishing passes. */
export function createTractionStage(scene:Scene){
 const mesh=MeshBuilder.CreateGround('Temporary satin floor polish',{width:1,height:1},scene),material=new StandardMaterial('Floor polish satin',scene);
 const texture=new DynamicTexture('Bounded polish coverage',{width:1024,height:1024},scene,false);texture.hasAlpha=true;material.diffuseTexture=texture;material.useAlphaFromDiffuseTexture=true;material.specularColor=new Color3(.65,.72,.72);material.specularPower=40;material.backFaceCulling=false;material.zOffset=-1;mesh.material=material;mesh.isPickable=false;mesh.position.y=.094;let key='';
 return {update(state:OfficeSceneState){const s=state.traction,b=state.layout?.bounds;mesh.setEnabled(!!s?.points.length&&!!b&&!state.relocation);if(!s||!b||key===s.revision)return;key=s.revision;
  const w=b.maxX-b.minX,h=b.maxZ-b.minZ;mesh.scaling.set(w,1,h);mesh.position.x=(b.minX+b.maxX)/2;mesh.position.z=(b.minZ+b.maxZ)/2;
  const ctx=texture.getContext() as CanvasRenderingContext2D;ctx.clearRect(0,0,1024,1024);
  for(const p of s.points){const x=(p.x-b.minX)/w*1024,y=(b.maxZ-p.z)/h*1024,cw=tractionPolicy.cell/w*1024,ch=tractionPolicy.cell/h*1024;ctx.fillStyle='rgba(152,235,226,'+(.32*p.strength)+')';ctx.fillRect(x-cw/2,y-ch/2,cw+.2,ch+.2);ctx.strokeStyle='rgba(227,255,248,'+(.48*p.strength)+')';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x-cw*.35,y+ch*.25);ctx.lineTo(x+cw*.35,y-ch*.25);ctx.stroke();}texture.update();
 },dispose(){mesh.dispose();material.dispose();texture.dispose();}};
}
