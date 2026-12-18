import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {createPuttingStage} from '../web/office-putting-stage.ts';
import {PuttingCoordinator} from '../web/office-putting-model.ts';
export function verifyPuttingInventory(){
 const engine=new NullEngine(),scene=new Scene(engine),stage=createPuttingStage(scene),counts=new Map<number,number[]>();
 try{
  for(let cycle=0;cycle<8;cycle++)for(let hole=0;hole<3;hole++){
   const model=new PuttingCoordinator();model.command({method:'start',practiceHole:hole},'golfer');const s=model.snapshot;stage.update(s,true,cycle*1000);
   for(let i=0;i<40;i++)stage.aim(s,{angle:i/10,power:.5});
   const before=stage.aimDiagnostics();assert(before.visible&&before.overlay);stage.aim(s,{angle:4.4,power:0});assert.notDeepEqual(stage.aimDiagnostics().points,before.points,'Turning changes the visible guide even before charging');
   stage.update(s,false,cycle*1000+50);assert.equal(stage.aimDiagnostics().visible,false);stage.update(s,true,cycle*1000+60);stage.aim(s,{angle:4.4,power:0});assert(stage.aimDiagnostics().visible,'The same aim becomes visible again after returning');
   const inventory=[scene.meshes.length,scene.materials.length,scene.transformNodes.length,scene.textures.length];if(cycle)assert.deepEqual(inventory,counts.get(hole));else counts.set(hole,inventory);
   assert(scene.getMeshByName('Departmental putting green')!.position.y>.06,'Green is above the office floor');stage.update(s,false,cycle*1000+500);stage.update(undefined,false,cycle*1000+600);
  }
  stage.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.transformNodes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
 }finally{scene.dispose();engine.dispose();}
}
