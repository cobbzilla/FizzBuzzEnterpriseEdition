import {Engine} from '@babylonjs/core/Engines/engine';
import {Scene} from '@babylonjs/core/scene';
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight';
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {createPestLibrary} from './office-pest-render.ts';
import {pestCatalog,type PestId,type CustodialPest} from './office-custodial-model.ts';
import {pestAnatomy,pestBehavior} from './office-pest-anatomy.ts';

export interface PestSpecimen {species(id:PestId):void;speed(value:number):void;play(value:boolean):void;camera(value:'close'|'roomba'):void;motion(value:'walk'|'turn'|'rest'|'startle'):void;active(value:boolean):void;resize():void;inspect():unknown;dispose():void;}
export function createPestSpecimen(canvas:HTMLCanvasElement,onFrame:()=>void):PestSpecimen{
 const engine=new Engine(canvas,true,{preserveDrawingBuffer:true,stencil:false});try{const scene=new Scene(engine);scene.clearColor=new Color4(.89,.87,.79,1);
 engine.setHardwareScalingLevel(Math.max(1,devicePixelRatio/1.5));const camera=new ArcRotateCamera('Specimen orbit',.9,1.12,1.1,new Vector3(0,.1,0),scene);camera.minZ=.005;camera.lowerRadiusLimit=.24;camera.upperRadiusLimit=4;camera.wheelDeltaPercentage=.01;camera.pinchDeltaPercentage=.003;camera.lowerBetaLimit=.15;camera.upperBetaLimit=Math.PI/2-.015;camera.attachControl(canvas,true);
 const sky=new HemisphericLight('office fill',new Vector3(0,1,0),scene);sky.intensity=.65;sky.groundColor=new Color3(.4,.36,.28);const key=new DirectionalLight('office window',new Vector3(-.7,-1,-.4),scene);key.intensity=.55;
 const floor=MeshBuilder.CreateGround('inspection floor',{width:20,height:20},scene),mat=new StandardMaterial('inspection floor',scene);mat.diffuseColor=new Color3(.69,.67,.57);mat.specularColor=Color3.Black();floor.material=mat;floor.position.y=.06;
 const tiles=new TransformNode('inspection tiles',scene);floor.parent=tiles;const seam=new StandardMaterial('tile joints',scene);seam.diffuseColor=new Color3(.56,.54,.47);for(let i=-8;i<=8;i++)for(const vertical of [false,true]){const m=MeshBuilder.CreateBox('floor seam',{width:vertical?.004:8,height:.001,depth:vertical?8:.004},scene);m.parent=tiles;m.position.set(vertical?i*.5:0,.061,vertical?0:i*.5);m.material=seam;}
 const library=createPestLibrary(scene);let selected:PestId='house-spider',actor=library.create(selected,1),playing=true,rate=1,running=true,last=performance.now(),clock=0,mode:'walk'|'turn'|'rest'|'startle'='walk',view:'close'|'roomba'='close';
 const makePest=():CustodialPest=>({id:1,species:selected,x:0,z:0,yaw:0,age:0,travel:0,hop:0,moving:false,state:'chasing',rare:false,decisionAt:Infinity,pauseUntil:0,escapeAt:Infinity});let pest=makePest();
 const fit=()=>{const size=pestCatalog.find(p=>p.id===selected)!.size,extent=pestAnatomy[selected].length*size;camera.radius=view==='roomba'?1.35:Math.max(.65,extent*2.9);camera.beta=view==='roomba'?Math.acos(.20/camera.radius):1.12;camera.alpha=.9;};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const render=()=>{const now=performance.now(),dt=Math.min(50,Math.max(0,now-last));last=now;if(playing){clock+=dt*rate;pest.age+=dt*rate;const behavior=pestBehavior(selected,pest.age,pest.id,mode==='startle');pest.motion=mode==='rest'?'walk':behavior.motion;pest.posePhase=mode==='rest'?0:behavior.phase;pest.hop=mode==='rest'?0:behavior.hop;const speed=mode==='rest'?0:.38*behavior.speed;if(mode==='turn')pest.yaw+=dt*rate*.0018;pest.x+=Math.sin(pest.yaw)*speed*dt*rate/1000;pest.z+=Math.cos(pest.yaw)*speed*dt*rate/1000;pest.travel=(pest.travel||0)+Math.abs(speed)*dt*rate/1000;pest.moving=!!speed;}
  actor.update(pest,clock,reduced.matches,0);camera.target.set(actor.root.position.x,.13,actor.root.position.z);tiles.position.set(Math.round(pest.x*2)/2,0,Math.round(pest.z*2)/2);scene.render();canvas.dataset.rendered='true';canvas.dataset.species=selected;canvas.dataset.motion=pest.motion||'walk';onFrame();};
 fit();engine.runRenderLoop(render);
 return {species(id){actor.dispose();selected=id;actor=library.create(id,1);pest=makePest();clock=0;fit();},speed(value){rate=value;},play(value){playing=value;},camera(value){view=value;fit();},motion(value){mode=value;if(value==='startle')pest.age=2400-137;},active(value){if(value===running)return;running=value;last=performance.now();if(value)engine.runRenderLoop(render);else engine.stopRenderLoop(render);},resize(){engine.resize();},inspect(){return {...actor.diagnostics(),playing,rate,mode,clock,pose:{x:pest.x,z:pest.z,yaw:pest.yaw},camera:{height:camera.position.y,radius:camera.radius},meshes:scene.meshes.length,materials:scene.materials.length};},dispose(){engine.stopRenderLoop(render);library.dispose();scene.dispose();engine.dispose();}};
 }catch(error){engine.dispose();throw error;}
}
