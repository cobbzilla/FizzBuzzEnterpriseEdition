import assert from 'node:assert/strict';
import {createTabletVomitStage} from '../web/office-tablet-vomit-stage.ts';
import {tabletVomit,vomitMouth} from '../web/office-tablet-vomit.ts';
import {cueAt,planOfficeSteps} from '../web/office-supervision-model.ts';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '@babylonjs/core/scene';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import {createFelineStage} from '../web/office-feline-stage.ts';
import {FelineCoordinator,type OfficeCat} from '../web/office-feline-model.ts';
import type {FelineMess} from '../web/office-feline-floor.ts';
import {foundingEstate,nextEstate} from '../web/office-layout.ts';
import type {OfficeSceneState} from '../web/office-renderer.ts';
import {messAppearance} from '../web/office-mess-appearance.ts';
import {messWorld} from '../web/office-mess-address.ts';
import {CustodialCoordinator} from '../web/office-custodial-model.ts';
export function verifyFelineInventory(){
 const engine=new NullEngine(),scene=new Scene(engine),stage=createFelineStage(scene),base=new FelineCoordinator().snapshot;
 const cat:OfficeCat={x:0,z:0,yaw:0,visit:1,elapsed:0,duration:60000,mode:'walk',modeMs:0,path:[{x:0,z:1}],messDone:true,messAt:0,meowAt:10000,decisionAt:10000,delivered:false,boardingOffered:false};
 const inventory=()=>[scene.meshes.length,scene.materials.length,scene.transformNodes.length,scene.textures.length,scene.multiMaterials.length];const counts=inventory();
 try{for(const amount of [1,40,2000,4,0]){const messes:FelineMess[]=Array.from({length:amount},(_,i)=>({id:i+1,visit:i+1,room:'reception',x:i%40/2-10,z:Math.floor(i/40)/2-10,kind:i%2?'hairball':'defecation'}));for(const mode of ['enter','leave','walk','sniff','groom','mess','crouch','paw','sit','board','ride','play','flee'] as const){const s={room:'reception',route:[],ordinal:'',text:'',paused:false,reducedMotion:false,quality:'standard',seed:1,layout:foundingEstate,feline:{...base,cat:{...cat,mode},messRevision:amount,messCount:amount},felineMesses:()=>messes} as OfficeSceneState;stage.update(s,1000);if(mode==='ride')for(const mesh of stage.root.getChildMeshes())if(mesh.isEnabled()&&mesh.name!=='tail fur'){mesh.computeWorldMatrix(true);assert(mesh.getBoundingInfo().boundingBox.maximumWorld.z<.187,mesh.name+' must remain behind the driving camera');}stage.update({...s,layout:nextEstate(foundingEstate)},1100);assert.deepEqual(inventory(),counts,'Piles and animations must not allocate one mesh per deposit');assert.equal(stage.root.isEnabled(),true);stage.update({...s,feline:{...s.feline!,cat:undefined}},1200);assert.equal(stage.root.isEnabled(),false);}}
  const watching={room:'reception',route:[],ordinal:'',text:'',paused:true,reducedMotion:true,quality:'economy',seed:1,feline:{...base,cat},followTarget:{kind:'cat',instance:'local:1'}} as OfficeSceneState;
  stage.update(watching,1300);assert.equal(scene.getMeshByName('orange tabby torso')!.renderingGroupId,2);assert.deepEqual(inventory(),counts);
  stage.update({...watching,custodialDriving:true},1400);assert.equal(scene.getMeshByName('orange tabby torso')!.renderingGroupId,0);
  stage.update({...watching,followTarget:{kind:'tabulator'}},1500);assert.equal(scene.getMeshByName('orange tabby torso')!.renderingGroupId,0);
  const robot=new CustodialCoordinator(undefined,true);robot.advance(0);robot.start('render');const custodial=robot.snapshot,rider:OfficeCat={...cat,x:custodial.pose.x,z:custodial.pose.z-.09,mode:'ride',modeMs:800,ride:{drive:1,destination:{x:3,z:3}}};
  const riding:OfficeSceneState={...watching,paused:false,reducedMotion:false,custodial,custodialDriving:true,feline:{...base,cat:rider}};
  for(const elapsed of [0,120,300,450,899]){rider.ride!.grab={elapsed,pests:[1,2,3],target:{x:.05,z:.48}};stage.update(riding,1600+elapsed);assert(scene.getMeshByName('passenger stealing paw')!.isEnabled());assert.deepEqual(inventory(),counts);for(const mesh of stage.root.getChildMeshes()){mesh.computeWorldMatrix(true);assert(mesh.getWorldMatrix().asArray().every(Number.isFinite));}}
  stage.update({...riding,paused:true},3000);const frozen=Array.from(scene.getMeshByName('passenger curled tail')!.getVerticesData('position')!);stage.update({...riding,paused:true},9000);assert.deepEqual(Array.from(scene.getMeshByName('passenger curled tail')!.getVerticesData('position')!),frozen);
  rider.ride!.grab=undefined;stage.update({...riding,reducedMotion:true},10000);assert(!scene.getMeshByName('passenger stealing paw')!.isEnabled());assert.deepEqual(inventory(),counts);
  const records:FelineMess[]=[];for(const kind of ['defecation','hairball','vomit'] as const)for(let variant=0;variant<3;variant++){let id=1;while(messAppearance({id,kind}).variant!==variant)id++;records.push({id,visit:1,kind,room:'hallway-0',x:0,z:(variant-1)*.5});}
  const pileMeshes=scene.meshes.filter(m=>m.metadata?.messKind) as Mesh[];assert.equal(pileMeshes.length,9);
  for(const mesh of pileMeshes.filter(m=>m.metadata.messKind==='hairball')){assert(mesh.getTotalVertices()<20000,'Hair detail must retain a bounded shared template');assert(mesh.subMeshes.length<=3,'Hairs must batch by shade, not draw separately');assert(mesh.getVerticesData('position')!.every(Number.isFinite));}
  for(const layout of [foundingEstate,nextEstate(foundingEstate)]){stage.update({...watching,layout,feline:{...base,messRevision:999,messCount:9},felineMesses:()=>records},1600);for(const record of records){const variant=messAppearance(record).variant,mesh=pileMeshes.find(m=>m.metadata.messKind===record.kind&&m.metadata.messVariant===variant)!;assert.equal(mesh.thinInstanceCount,1);const p=mesh.thinInstanceGetWorldMatrices()[0].getTranslation(),expected=messWorld(record,layout);assert(Math.abs(p.x-expected.x)<1e-5&&Math.abs(p.z-expected.z)<1e-5);}}
  stage.dispose();assert.deepEqual(inventory(),[0,0,0,0,0]);
  const rejection=createTabletVomitStage(scene),rejectionCounts=inventory(),step=planOfficeSteps([{kind:'NUMERAL',office:'Reception',ordinal:'1',finding:'1',document:'1'}],{id:'vomit',ordinal:'1'})[0],event=tabletVomit({x:0,z:0},{x:.5,z:.2}),cue={...cueAt(step,0),vomit:event,vomiting:true,vomitPhase:.5};
  for(let i=0;i<100;i++)rejection.update(cue,i%2===0,true);assert.deepEqual(inventory(),rejectionCounts);assert(rejection.drops.some(d=>d.isEnabled()));assert.deepEqual(rejection.mouth.position.asArray(),Object.values(vomitMouth(event)));
  for(const ended of [{...cue,vomiting:false},undefined]){rejection.update(ended,false,true);assert(!rejection.mouth.isEnabled());assert(rejection.drops.every(d=>!d.isEnabled()));}
  rejection.dispose();assert.deepEqual(inventory(),[0,0,0,0,0]);
 }finally{scene.dispose();engine.dispose();}
}
