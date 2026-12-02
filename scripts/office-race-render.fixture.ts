import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {createRaceStage} from '../web/office-race-stage';
import {RaceCoordinator,planRace,racePersonalities} from '../web/office-race-model';
import {foundingEstate,nextEstate} from '../web/office-layout';

export function verifyRenderInventory(){
 const engine=new NullEngine(),scene=new Scene(engine);
 try{
  const stage=createRaceStage(scene,g=>new StandardMaterial(g,scene),name=>new StandardMaterial(name,scene));let inventory:{meshes:number;materials:number}|undefined;
  for(let cycle=0;cycle<4;cycle++)for(const personality of racePersonalities){
   const actors=[{id:personality.id,name:personality.name,emoji:personality.glyphs[0]||'📋',rarity:'Common' as const,kind:'pair' as const},{id:'colleague',name:'Colleague',emoji:'🐢',rarity:'Mythic' as const}];
   const race=new RaceCoordinator();race.start(planRace('1000','60',actors));race.chooseRoute('smooth');race.chooseHandoff('rolling');race.advance(0,true);
   for(const time of [0,3100,5100,10000,15000,20000,29999]){
    race.advance(time,true);const snapshot=race.snapshot||race.records.at(-1)!.snapshot;
    for(const layout of [foundingEstate,nextEstate(foundingEstate)])for(const reduced of [false,true]){
     const shot=stage.update(snapshot,layout,reduced);assert.ok([shot.target.x,shot.target.y,shot.target.z,shot.spread].every(Number.isFinite));
     assert.equal(stage.sprites.filter(s=>s.isEnabled()).length,2);
     for(const mesh of scene.meshes)assert.ok([mesh.position.x,mesh.position.y,mesh.position.z].every(Number.isFinite),mesh.name);
    }
   }
   const current={meshes:scene.meshes.length,materials:scene.materials.length};if(inventory)assert.deepEqual(current,inventory);else inventory=current;
   stage.hide();assert.equal(scene.getTransformNodeByName('Seated Mobility Bureau')!.isEnabled(),false);
  }
  assert.ok(inventory!.meshes<100);
 }finally{scene.dispose();engine.dispose();}
}
