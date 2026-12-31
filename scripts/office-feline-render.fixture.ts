import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import {createFelineStage} from '../web/office-feline-stage.ts';
import {FelineCoordinator,type OfficeCat} from '../web/office-feline-model.ts';
import type {FelineMess} from '../web/office-feline-floor.ts';
import {foundingEstate,nextEstate} from '../web/office-layout.ts';
import type {OfficeSceneState} from '../web/office-renderer.ts';
export function verifyFelineInventory(){
 const engine=new NullEngine(),scene=new Scene(engine),stage=createFelineStage(scene),base=new FelineCoordinator().snapshot;
 const cat:OfficeCat={x:0,z:0,yaw:0,visit:1,elapsed:0,duration:60000,mode:'walk',modeMs:0,path:[{x:0,z:1}],messDone:true,messAt:0,meowAt:10000,decisionAt:10000,delivered:false,boardingOffered:false};
 const inventory=()=>[scene.meshes.length,scene.materials.length,scene.transformNodes.length,scene.textures.length];const counts=inventory();
 try{for(const amount of [1,40,2000,4,0]){const messes:FelineMess[]=Array.from({length:amount},(_,i)=>({id:i+1,visit:i+1,room:'reception',x:i%40/2-10,z:Math.floor(i/40)/2-10,kind:i%2?'hairball':'defecation'}));for(const mode of ['enter','leave','walk','sniff','groom','mess','crouch','paw','sit','board','ride','play','flee'] as const){const s={room:'reception',route:[],ordinal:'',text:'',paused:false,reducedMotion:false,quality:'standard',seed:1,layout:foundingEstate,feline:{...base,cat:{...cat,mode},messRevision:amount,messCount:amount},felineMesses:()=>messes} as OfficeSceneState;stage.update(s,1000);if(mode==='ride')for(const mesh of stage.root.getChildMeshes())if(mesh.isEnabled()){mesh.computeWorldMatrix(true);assert(mesh.getBoundingInfo().boundingBox.maximumWorld.z<.187,mesh.name+' must remain behind the driving camera');}stage.update({...s,layout:nextEstate(foundingEstate)},1100);assert.deepEqual(inventory(),counts,'Piles and animations must not allocate one mesh per deposit');assert.equal(stage.root.isEnabled(),true);stage.update({...s,feline:{...s.feline!,cat:undefined}},1200);assert.equal(stage.root.isEnabled(),false);}}
  const watching={room:'reception',route:[],ordinal:'',text:'',paused:true,reducedMotion:true,quality:'economy',seed:1,feline:{...base,cat},followTarget:{kind:'cat',instance:'local:1'}} as OfficeSceneState;
  stage.update(watching,1300);assert.equal(scene.getMeshByName('orange tabby torso')!.renderingGroupId,2);assert.deepEqual(inventory(),counts);
  stage.update({...watching,custodialDriving:true},1400);assert.equal(scene.getMeshByName('orange tabby torso')!.renderingGroupId,0);
  stage.update({...watching,followTarget:{kind:'tabulator'}},1500);assert.equal(scene.getMeshByName('orange tabby torso')!.renderingGroupId,0);
  stage.dispose();assert.deepEqual(inventory(),[0,0,0,0]);
 }finally{scene.dispose();engine.dispose();}
}
