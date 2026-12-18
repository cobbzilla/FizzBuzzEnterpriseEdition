import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {createDesignStage} from '../web/office-design-stage';
import {rooms} from '../web/office-content';
import {designCatalog} from '../web/office-design-catalog';
import {originalDesign,consultantDesign,decorationHeight} from '../web/office-design-model';
import {estate,addresses} from '../web/office-layout';
export function verifyDesignInventory(){
 const engine=new NullEngine(),scene=new Scene(engine),parents=new Map(rooms.map(r=>[r.id,new TransformNode(r.id,scene)])),floors=rooms.map(r=>new StandardMaterial(r.id,scene));
 const stage=createDesignStage(scene,parents,floors,item=>new StandardMaterial(item.id,scene)),inventories=new Map<string,number>();let ceiling=0,serial=0;
 try{
  // Warm the finite template/material cache before checking repeated rebuilds.
  for(let cycle=0;cycle<4;cycle++)for(const item of designCatalog){
   const design=consultantDesign('inventory-'+item.id);for(const room of rooms){const r=design[room.id];if(item.category==='finish'||item.category==='carpet')r[item.category]=item.id;else r.items.find(i=>i.slot===item.category)!.item=item.id;}
   stage.update(design,{room:'publication',selected:design.publication.items[0].id});assert.equal(stage.diagnostics().objects,24);assert.equal(stage.markers().length,2);
   if(cycle===1){inventories.set(item.category+item.id,scene.meshes.length);ceiling=scene.materials.length+scene.multiMaterials.length;}else if(cycle>1){assert.equal(scene.meshes.length,inventories.get(item.category+item.id));assert.equal(scene.materials.length+scene.multiMaterials.length,ceiling);}
   const layout=estate('0123456789abcdef0123456789abcdef',cycle),book=addresses(layout);
   for(const room of rooms){const frame=parents.get(room.id)!,p=book.placement(room.id);frame.position.set(p.position.x,0,p.position.z);frame.rotation.y=p.yaw;frame.computeWorldMatrix(true);
    for(const i of design[room.id].items){const root=scene.getTransformNodeByName('design '+room.id+' '+i.id)!;root.computeWorldMatrix(true);const actual=root.getAbsolutePosition(),expected=book.local(room.id,{x:i.x,y:decorationHeight(i.slot),z:i.z});assert(Math.hypot(actual.x-expected.x,actual.y-expected.y,actual.z-expected.z)<.00001);assert(root.getChildMeshes().every(m=>m.metadata.room===room.id&&m.metadata.designInstance===i.id&&m.isPickable));}
   }
   for(const i of design.publication.items)for(const reduced of [false,true]){stage.update(design,undefined,{room:'publication',instance:i.id,serial:++serial});const root=scene.getTransformNodeByName('design publication '+i.id)!;stage.tick(1000,reduced);stage.tick(1450,reduced);if(reduced)assert.equal(root.scaling.y,1);stage.tick(2000,reduced);assert.equal(root.scaling.y,1);assert.equal(root.rotation.z,0);assert.equal(root.rotation.y,i.rotation*Math.PI/12);}
   const i=design.publication.items[0],root=scene.getTransformNodeByName('design publication '+i.id),mesh=stage.targets().find(m=>m.metadata.room==='publication'&&m.metadata.designInstance===i.id)!;const before={meshes:scene.meshes.length,materials:scene.materials.length+scene.multiMaterials.length};
   for(let frame=0;frame<120;frame++)stage.update(design,{room:'publication',selected:i.id,candidate:{...i,x:i.x+frame/1000},valid:true});
   assert.equal(scene.getTransformNodeByName('design publication '+i.id),root);assert.equal(stage.targets().find(m=>m.metadata.room==='publication'&&m.metadata.designInstance===i.id),mesh);assert.equal(scene.meshes.length,before.meshes+2);assert(scene.materials.length+scene.multiMaterials.length<=before.materials+1);
   stage.update(design);assert.equal(stage.markers().length,0);assert(scene.meshes.length<160);assert(scene.materials.length+scene.multiMaterials.length<160);
   stage.putting('publication');assert(stage.targets().filter(m=>m.metadata.room==='publication'&&m.metadata.designSlot==='object').every(m=>m.visibility===.12));assert(stage.targets().filter(m=>m.metadata.room!=='publication').every(m=>m.visibility===1));stage.putting();assert(stage.targets().every(m=>m.visibility===1));
   const object=design.publication.items.find(i=>i.slot==='object')!;stage.update(design,{room:'publication',candidate:object,valid:true});stage.putting();assert(stage.targets().filter(m=>m.metadata.room==='publication'&&m.metadata.designInstance===object.id).every(m=>m.visibility===.75),'Inactive golf must preserve decoration placement opacity');
  }
  stage.update(originalDesign());assert.equal(stage.diagnostics().objects,0);assert.equal(stage.diagnostics().meshes,0);assert(floors.every(m=>m.diffuseTexture===null));stage.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,8);assert.equal(scene.multiMaterials.length,0);assert.equal(scene.transformNodes.length,8);
 }finally{scene.dispose();engine.dispose();}
}
