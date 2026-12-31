import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {UniversalCamera} from '@babylonjs/core/Cameras/universalCamera';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {createCustodialStage} from '../web/office-custodial-render';
import {CustodialCoordinator,pestCatalog} from '../web/office-custodial-model';
import type {OfficeSceneState} from '../web/office-renderer';
export function verifyCustodialInventory(){
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'OffscreenCanvas');
 class Canvas {width:number;height:number;constructor(w:number,h:number){this.width=w;this.height=h;}getContext(){return {fillRect(){},fillText(){}};}}
 Object.defineProperty(globalThis,'OffscreenCanvas',{value:Canvas,configurable:true});
 const engine=new NullEngine(),scene=new Scene(engine),prior=new UniversalCamera('prior',new Vector3(0,5,0),scene);scene.activeCamera=prior;
 const stage=createCustodialStage(scene),base={meshes:scene.meshes.length,nodes:scene.transformNodes.length,materials:scene.materials.length,textures:scene.textures.length},inventory=new Map<string,number>();
 try{
  for(let cycle=0;cycle<3;cycle++)for(const type of pestCatalog){
   const robot=new CustodialCoordinator(undefined,true);robot.start('driver');const s=robot.snapshot,d=s.drive!;d.id=cycle*12+pestCatalog.indexOf(type)+1;d.moving=true;
   d.pests=[{id:1,species:type.id,x:d.pose.x+1,z:d.pose.z+1,yaw:0,age:0,state:'chasing',rare:false,hop:0,moving:true,decisionAt:1,pauseUntil:0,escapeAt:7000}];
   const state:OfficeSceneState={custodial:s,custodialDriving:true,room:'reception',route:[],ordinal:'',text:'',paused:false,reducedMotion:false,quality:'standard',seed:0};stage.update(state,1000);
   assert.equal(scene.activeCamera,stage.camera);assert.equal(stage.camera.position.y,.30);assert.equal(stage.root.position.x,s.pose.x);assert.equal(scene.getMeshByName('front infrared sensor')!.isVisible,false);
   const count=scene.meshes.length;if(cycle)assert.equal(count,inventory.get(type.id));else inventory.set(type.id,count);assert(count<110);assert.equal(scene.materials.length,base.materials);
   state.reducedMotion=true;stage.update(state,1100);d.pests[0].state='captured';d.elapsed=1200;stage.update(state,1200);d.elapsed=1600;stage.update(state,1600);assert.equal(stage.inspectPests().length,0);
   state.custodialDriving=false;state.custodial={...s,drive:undefined};stage.update(state,1700);assert.equal(scene.activeCamera,prior);assert.equal(scene.getMeshByName('front infrared sensor')!.isVisible,true);assert.equal(scene.meshes.length,base.meshes);assert.equal(scene.transformNodes.length,base.nodes);assert.equal(scene.textures.length,base.textures);
  }
  stage.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.transformNodes.length,0);assert.equal(scene.textures.length,0);assert.equal(scene.materials.length,0);
 }finally{scene.dispose();engine.dispose();if(descriptor)Object.defineProperty(globalThis,'OffscreenCanvas',descriptor);else Reflect.deleteProperty(globalThis,'OffscreenCanvas');}
}
