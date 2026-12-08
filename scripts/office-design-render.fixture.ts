import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {createDesignStage} from '../web/office-design-stage';
import {rooms} from '../web/office-content';
import {designCatalog} from '../web/office-design-catalog';
import {originalDesign,consultantDesign,decorationPositions,decorationSlots} from '../web/office-design-model';
import {estate,addresses} from '../web/office-layout';
export function verifyDesignInventory(){
 const engine=new NullEngine(),scene=new Scene(engine),parents=new Map(rooms.map(r=>[r.id,new TransformNode(r.id,scene)])),floors=rooms.map(r=>new StandardMaterial(r.id,scene));
 const stage=createDesignStage(scene,parents,floors,item=>new StandardMaterial(item.id,scene)),inventories=new Map<string,number>();let ceiling=0,serial=0;
 try{
  for(let cycle=0;cycle<3;cycle++)for(const item of designCatalog){
   const design=consultantDesign('inventory-'+item.id);for(const room of rooms)design[room.id][item.category]=item.id;
   stage.update(design,{room:'publication',slot:'plant'});assert.equal(stage.diagnostics().objects,24);assert.equal(stage.markers().length,2);assert(stage.markers().every(m=>m.position.y>.06),'Placement targets must be above the floor surface.');
   if(cycle===0){inventories.set(item.category+item.id,scene.meshes.length);ceiling=scene.materials.length;}else{assert.equal(scene.meshes.length,inventories.get(item.category+item.id));assert.equal(scene.materials.length,ceiling);}
   const layout=estate('0123456789abcdef0123456789abcdef',cycle),book=addresses(layout);
   for(const room of rooms){const frame=parents.get(room.id)!,p=book.placement(room.id);frame.position.set(p.position.x,0,p.position.z);frame.rotation.y=p.yaw;frame.computeWorldMatrix(true);
    for(const slot of decorationSlots){const node=scene.getTransformNodeByName('design '+room.id+' '+slot)!;node.computeWorldMatrix(true);const actual=node.getAbsolutePosition(),expected=book.local(room.id,decorationPositions[slot][design[room.id].placement[slot].position]);assert(Math.hypot(actual.x-expected.x,actual.y-expected.y,actual.z-expected.z)<.00001);assert(node.getChildMeshes().every(m=>m.metadata.room===room.id&&m.metadata.designSlot===slot&&m.isPickable));}
   }
   for(const slot of decorationSlots)for(const reduced of [false,true]){stage.update(design,undefined,{room:'publication',slot,serial:++serial});const root=scene.getTransformNodeByName('design publication '+slot)!;stage.tick(1000,reduced);stage.tick(1450,reduced);if(reduced)assert.equal(root.scaling.y,1);stage.tick(2000,reduced);assert.equal(root.scaling.y,1);assert.equal(root.rotation.z,0);assert.equal(root.rotation.y,design.publication.placement[slot].rotation*Math.PI/2);}
   stage.update(design);assert.equal(stage.markers().length,0);assert(scene.meshes.length<500);assert(scene.materials.length<120);
  }
  stage.update(originalDesign());assert.equal(stage.diagnostics().objects,0);assert.equal(stage.diagnostics().meshes,0);assert(floors.every(m=>m.diffuseTexture===null));stage.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,8);assert.equal(scene.transformNodes.length,8);
 }finally{scene.dispose();engine.dispose();}
}
