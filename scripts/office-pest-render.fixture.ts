import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {PestGeometry} from '../web/office-pest-geometry.ts';
import {createPestLibrary} from '../web/office-pest-render.ts';
import {pestAnatomy} from '../web/office-pest-anatomy.ts';
import {pestCatalog,type CustodialPest} from '../web/office-custodial-model.ts';
export function verifyPests(){
 const engine=new NullEngine(),scene=new Scene(engine),library=createPestLibrary(scene),materials=scene.materials.length;
 try{for(const species of pestCatalog){const actor=library.create(species.id,1),p:CustodialPest={id:1,species:species.id,x:0,z:0,yaw:0,age:0,travel:0,state:'chasing',hop:0,moving:true,rare:false,decisionAt:0,pauseUntil:0,escapeAt:0};
  for(let frame=0;frame<12;frame++){p.age=frame*25;p.z=frame*.015;p.yaw=frame*.01;p.travel=frame*.015;actor.update(p,p.age);}
  const details=actor.diagnostics();assert.equal(details.legs,pestAnatomy[species.id].legs);assert.equal(scene.meshes.length,4);assert.equal(scene.materials.length,materials);assert(details.vertices<16000,`${species.id}: ${details.vertices}`);
  for(const mesh of actor.meshes){const data=mesh.getVerticesData(VertexBuffer.PositionKind)||[];assert(data.every(Number.isFinite));}
  const pose=actor.meshes[0].getVerticesData(VertexBuffer.PositionKind)!.slice();actor.update(p,10000);const settled=actor.meshes[0].getVerticesData(VertexBuffer.PositionKind)!.slice();actor.update(p,20000);assert.deepEqual(actor.meshes[0].getVerticesData(VertexBuffer.PositionKind),settled);assert(pose.length===settled.length);
  actor.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.transformNodes.length,0);
 }
 const actors=Array.from({length:3},(_,i)=>library.create('millipede',i));assert.equal(scene.meshes.length,12);assert.equal(scene.materials.length,materials);for(const a of actors)a.dispose();library.dispose();assert.equal(scene.materials.length,0);assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);
 // Babylon's left-handed front faces must agree with outward lighting normals.
 const root=new TransformNode('winding check',scene),mat=new StandardMaterial('winding',scene),geometry=new PestGeometry('winding',scene,root,mat);geometry.ellipsoid(root,Vector3.Zero(),Vector3.One(),'#ffffff');geometry.tube(root,[new Vector3(2,0,0),new Vector3(2,1,0)],.1,'#ffffff');geometry.seal();geometry.update();const positions=geometry.mesh.getVerticesData(VertexBuffer.PositionKind)!,normals=geometry.mesh.getVerticesData(VertexBuffer.NormalKind)!,indices=geometry.mesh.getIndices()!;
 for(let i=0;i<indices.length;i+=3){const a=indices[i],b=indices[i+1],c=indices[i+2],u=Vector3.FromArray(positions,b*3).subtract(Vector3.FromArray(positions,a*3)),v=Vector3.FromArray(positions,c*3).subtract(Vector3.FromArray(positions,a*3));assert(Vector3.Dot(Vector3.Cross(u,v),Vector3.FromArray(normals,a*3))<1e-8);}
 root.dispose();mat.dispose();
 }finally{library.dispose();scene.dispose();engine.dispose();}
}
