import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData';
import '@babylonjs/core/Meshes/thinInstanceMesh';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture';
import {Texture} from '@babylonjs/core/Materials/Textures/texture';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3,Matrix,Quaternion} from '@babylonjs/core/Maths/math.vector';
import type {Scene} from '@babylonjs/core/scene';
import type {OfficeSceneState} from './office-renderer.ts';
import {foundingEstate,layoutToken} from './office-layout.ts';
import {messWorld,messFrameYaw} from './office-mess-address.ts';
import {messAppearance,messShape,messVariants} from './office-mess-appearance.ts';
import {sampleHairFiber} from './office-hairball.ts';
import {hairballUndercoat} from './office-hairball-texture.ts';

/** Nine reusable shape batches, regardless of the number of persistent deposits. */
export function createMessStage(scene:Scene){
 const materials:StandardMaterial[]=[],textures:RawTexture[]=[],batches=new Map<string,Mesh>();
 for(const kind of ['defecation','hairball','vomit'] as const)for(let variant=0;variant<messVariants;variant++){
  const shape=messShape(kind,variant),main=new StandardMaterial(kind+' '+variant,scene),accent=new StandardMaterial(kind+' detail '+variant,scene);main.diffuseColor=Color3.FromHexString(shape.color);accent.diffuseColor=Color3.FromHexString(shape.accent);main.specularColor.setAll(kind==='vomit'?.18:.035);accent.specularColor.setAll(.02);materials.push(main,accent);
  main.backFaceCulling=kind!=='vomit';
  let shadow=accent;if(shape.fiberShadow){shadow=new StandardMaterial('hairball dark fibers '+variant,scene);shadow.diffuseColor=Color3.FromHexString(shape.fiberShadow);shadow.specularColor.setAll(.01);main.specularColor.setAll(.015);materials.push(shadow);}
  if(kind==='hairball'){
   const felt=hairballUndercoat(variant),diffuse=RawTexture.CreateRGBATexture(felt.diffuse,felt.size,felt.size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE),normal=RawTexture.CreateRGBATexture(felt.normal,felt.size,felt.size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
   diffuse.name='matted hairball underfur '+variant;normal.name='fine hairball fiber normals '+variant;normal.gammaSpace=false;normal.level=.6;main.diffuseTexture=diffuse;main.bumpTexture=normal;textures.push(diffuse,normal);
  }
  const parts:Mesh[]=[];for(const l of shape.lobes){const p=MeshBuilder.CreateSphere(kind+' lobe',{diameter:1,segments:kind==='hairball'?16:8},scene);p.position.set(l.x,l.y,l.z);p.scaling.set(l.width,l.height,l.depth);p.material=main;p.computeWorldMatrix(true);parts.push(p);}
  if(shape.outline){const p=new Mesh('flat irregular puddle',scene),data=new VertexData(),n=shape.outline.length;data.positions=[0,.074,0,...shape.outline.flatMap(v=>[v.x,.073,v.z])];data.normals=Array.from({length:n+1},()=>[0,1,0]).flat();data.indices=Array.from({length:n},(_,i)=>[0,(i+1)%n+1,i+1]).flat();data.applyToMesh(p);p.material=main;parts.push(p);}
  for(const fiber of shape.fibers){const path=sampleHairFiber(fiber).map(p=>new Vector3(p.x,p.y,p.z)),p=MeshBuilder.CreateTube('hairball spline strand',{path,radiusFunction:i=>fiber.radius*(.15+.85*Math.sin(Math.PI*i/(path.length-1))**.35),tessellation:4},scene);p.material=fiber.dark?shadow:accent;parts.push(p);}
  // Adjacent equal materials merge into three draw groups, not one draw per hair.
  parts.sort((a,b)=>a.material!.uniqueId-b.material!.uniqueId);
  const mesh=Mesh.MergeMeshes(parts,true,true,undefined,false,true)!;mesh.name=`instanced ${kind} variant ${variant}`;mesh.metadata={messKind:kind,messVariant:variant};mesh.isPickable=false;mesh.setEnabled(false);batches.set(kind+':'+variant,mesh);
 }
 let revision=-1,layoutKey='';
 return {batches,update(state:OfficeSceneState){
  const layout=state.layout||foundingEstate,key=layoutToken(layout),s=state.feline;
  if(revision!==s?.messRevision||layoutKey!==key){revision=s?.messRevision??0;layoutKey=key;const matrices=new Map([...batches.keys()].map(k=>[k,[] as number[]]));
   for(const m of state.felineMesses?.()||[]){const p=messWorld(m,layout),look=messAppearance(m),matrix=Matrix.Compose(Vector3.One().scale(look.scale),Quaternion.RotationYawPitchRoll(look.rotation+messFrameYaw(m.room,layout),0,0),new Vector3(p.x,.065*(1-look.scale),p.z));matrices.get(m.kind+':'+look.variant)!.push(...matrix.asArray());}
   for(const [id,mesh]of batches){const data=new Float32Array(matrices.get(id)!);mesh.setEnabled(!!data.length&&!state.relocation);mesh.thinInstanceSetBuffer('matrix',data.length?data:null,16,true);if(data.length)mesh.thinInstanceRefreshBoundingInfo();}
  }
  for(const mesh of batches.values())mesh.setEnabled(mesh.thinInstanceCount>0&&!state.relocation);
 },dispose(){for(const mesh of batches.values()){const multi=mesh.material;mesh.dispose();multi?.dispose(false,false);}for(const material of materials)material.dispose();for(const texture of textures)texture.dispose();}};
}
