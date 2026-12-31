import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import '@babylonjs/core/Meshes/thinInstanceMesh';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3,Matrix,Quaternion} from '@babylonjs/core/Maths/math.vector';
import type {Scene} from '@babylonjs/core/scene';
import type {OfficeSceneState} from './office-renderer.ts';
import {addresses,foundingEstate,layoutToken} from './office-layout.ts';
import {createEntranceStage} from './office-entrance-stage.ts';

/** Articulated original orange tabby; instanced floor batches retain every uncleared mess. */
export function createFelineStage(scene:Scene){
 const entrances=createEntranceStage(scene);
 const materials:StandardMaterial[]=[];const material=(name:string,hex:string)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor.set(.08,.08,.08);materials.push(m);return m;};
 const orange=material('tabby orange','#d9903a'),stripe=material('tabby dark stripes','#874d27'),cream=material('tabby muzzle and socks','#fff0cf'),pink=material('tabby nose and ears','#db8c88'),ink=material('feline pupils','#29362e'),green=material('executive collar','#2d8a73'),gold=material('feline authority medallion','#f4c866'),brown=material('feline deposit','#68472e'),hair=material('hairball fibers','#ba936b');
 const root=new TransformNode('Chief Feline Officer',scene),body=new TransformNode('tabby body',scene),head=new TransformNode('curious feline head',scene),tail=new TransformNode('tabby tail',scene);body.parent=root;head.parent=body;head.position.set(0,.29,.24);tail.parent=body;tail.position.set(0,.27,-.28);
 const sphere=(name:string,parent:TransformNode,m:StandardMaterial,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const mesh=MeshBuilder.CreateSphere(name,{diameter:1,segments:10},scene);mesh.parent=parent;mesh.material=m;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.isPickable=false;return mesh;};
 const torso=sphere('orange tabby torso',body,orange,0,.25,0,.28,.27,.58);sphere('cream bib',body,cream,0,.24,.235,.23,.22,.15);sphere('round feline head',head,orange,0,0,0,.28,.25,.25);
 for(const side of [-1,1]){sphere('muzzle cheek',head,cream,side*.055,-.055,.115,.115,.075,.075);sphere('green cat eye',head,cream,side*.077,.02,.112,.065,.07,.024);sphere('vertical pupil',head,ink,side*.077,.022,.127,.018,.055,.012);const ear=MeshBuilder.CreateCylinder('pointed cat ear',{height:.18,diameterBottom:.14,diameterTop:0,tessellation:3},scene);ear.parent=head;ear.position.set(side*.09,.15,-.015);ear.rotation.z=-side*.16;ear.material=orange;ear.isPickable=false;sphere('pink inner ear',head,pink,side*.09,.138,.035,.064,.09,.014);
  for(let n=0;n<3;n++){const whisker=MeshBuilder.CreateBox('feline whisker',{width:.13,height:.004,depth:.004},scene);whisker.parent=head;whisker.position.set(side*.14,-.045+n*.018,.137);whisker.rotation.z=side*(n-1)*.18;whisker.material=cream;whisker.isPickable=false;}}
 sphere('pink triangular nose',head,pink,0,-.033,.159,.038,.026,.022);
 const paws:TransformNode[]=[];for(const x of [-.10,.10])for(const z of [-.19,.19]){const joint=new TransformNode('tabby leg',scene);joint.parent=body;joint.position.set(x,.19,z);sphere('orange leg',joint,orange,0,-.055,0,.075,.17,.075);sphere('cream paw',joint,cream,0,-.13,.025,.092,.055,.13);paws.push(joint);}
 for(let i=0;i<4;i++)for(const side of [-1,1]){const mark=sphere('body tabby stripe',body,stripe,side*.137,.27,-.17+i*.11,.015,.16,.033);mark.rotation.x=-.25;}
 const tailJoints:TransformNode[]=[];let parent=tail;for(let i=0;i<4;i++){const joint=new TransformNode('tail segment',scene);joint.parent=parent;joint.position.set(0,i?0:.02,i?-.10:0);sphere('tail fur',joint,i%2?stripe:orange,0,0,-.06,.065,.065,.15);tailJoints.push(joint);parent=joint;}
 const collar=MeshBuilder.CreateTorus('chief collar',{diameter:.25,thickness:.025,tessellation:16},scene);collar.parent=body;collar.position.set(0,.27,.2);collar.rotation.x=Math.PI/2;collar.material=green;collar.isPickable=false;sphere('executive name tag',body,gold,0,.15,.26,.07,.07,.02);
 const shadow=MeshBuilder.CreateDisc('cat ground shadow',{radius:.34,tessellation:24},scene);shadow.parent=root;shadow.rotation.x=Math.PI/2;shadow.position.y=.065;shadow.scaling.y=.6;const shade=material('cat shadow','#473e2f');shade.alpha=.16;shadow.material=shade;shadow.isPickable=false;
 const halo=MeshBuilder.CreateTorus('feline golf warning',{diameter:.8,thickness:.025,tessellation:32},scene);halo.parent=root;halo.position.y=.074;halo.material=gold;gold.emissiveColor=Color3.FromHexString('#ad6b0e').scale(.35);halo.isPickable=false;
 const makePile=(kind:'defecation'|'hairball'|'vomit')=>{const parts:Mesh[]=[];for(let i=0;i<(kind==='defecation'?3:7);i++){const p=MeshBuilder.CreateSphere('feline '+kind,{diameter:1,segments:6},scene);p.scaling.set(kind==='defecation'?.22-i*.045:.13,kind==='defecation'?.1:.035,kind==='defecation'?.15:.07);p.position.set(kind==='defecation'?0:Math.cos(i)*.065,kind==='defecation'?.09+i*.055:.085,kind==='defecation'?0:Math.sin(i)*.065);p.computeWorldMatrix(true);parts.push(p);}const mesh=Mesh.MergeMeshes(parts,true,true)!;mesh.name='instanced '+kind;mesh.material=kind==='defecation'?brown:kind==='vomit'?material('tablet bile','#acaa50'):hair;mesh.isPickable=false;mesh.setEnabled(false);return mesh;};
 const piles={defecation:makePile('defecation'),hairball:makePile('hairball'),vomit:makePile('vomit')};let revision=-1,layoutKey='',lastVisit=0,foreground=false;const catMeshes=root.getChildMeshes().filter(mesh=>mesh!==shadow);
 return {root,update(state:OfficeSceneState,now:number){
  const s=state.feline,c=s?.cat,layout=state.layout||foundingEstate,key=layoutToken(layout);root.setEnabled(!!c&&!state.relocation);
  // Like the aircraft and racers, a selected subject stays readable across tall partitions.
  const watching=state.followTarget?.kind==='cat'&&!state.custodialDriving&&!state.puttingPlaying&&!state.designEditing;if(watching!==foreground){foreground=watching;for(const mesh of catMeshes)mesh.renderingGroupId=watching?2:0;}
  if(c){root.position.set(c.x,c.mode==='ride'?.27:0,c.z);root.rotation.y=c.yaw+(c.mode==='ride'?Math.PI:0);root.scaling.setAll(c.mode==='ride'?.62:1);body.position.set(0,0,c.mode==='ride'?.13:0);body.rotation.set(0,0,0);tail.rotation.y=c.mode==='ride'?Math.PI:0;shadow.setEnabled(c.mode!=='ride');head.rotation.set(c.mode==='sniff'?.35:c.mode==='groom'?.55:0,0,0);torso.scaling.set(.28,.27,.58);
   const animate=!state.reducedMotion&&!state.paused,walk=['enter','leave','walk','flee','crouch'].includes(c.mode)&&c.path.length>0,wave=animate?Math.sin(now/(c.mode==='flee'?75:120)):0;
   for(let i=0;i<paws.length;i++)paws[i].rotation.x=walk?wave*(i%3===0?1:-1)*.48:0;
   if(['sit','ride','board'].includes(c.mode)){torso.scaling.set(.28,.34,.4);body.rotation.x=-.12;for(let i=0;i<2;i++)paws[i].rotation.x=-.6;}
   if(c.mode==='mess'){body.position.y=-.06;head.rotation.x=c.mess==='hairball'?(animate?.25+Math.sin(now/85)*.17:.25):.05;tail.rotation.x=-.8;}
   else tail.rotation.x=c.mode==='crouch'?.1:-.5;
   if(c.mode==='paw'||c.mode==='play'){paws[3].rotation.x=-.85+(animate?Math.sin(now/90)*.4:0);head.rotation.x=.25;}
   for(let i=0;i<tailJoints.length;i++)tailJoints[i].rotation.y=animate?Math.sin(now/650+i*.4)*.15:0;
   halo.setEnabled(!!c.warning||!!c.offer);halo.scaling.setAll(animate?1+Math.sin(now/180)*.05:1);if(lastVisit!==c.visit){lastVisit=c.visit;root.computeWorldMatrix(true);}
  }
  if(revision!==s?.messRevision||layoutKey!==key){revision=s?.messRevision??0;layoutKey=key;const matrices={defecation:[] as number[],hairball:[] as number[],vomit:[] as number[]};for(const m of state.felineMesses?.()||[]){const p=addresses(layout).local(m.room,{...m,y:0}),matrix=Matrix.Compose(Vector3.One(),Quaternion.RotationYawPitchRoll(m.id*2.39996,0,0),new Vector3(p.x,0,p.z));matrices[m.kind].push(...matrix.asArray());}for(const kind of ['defecation','hairball','vomit'] as const){const mesh=piles[kind],data=new Float32Array(matrices[kind]);mesh.setEnabled(!!data.length&&!state.relocation);mesh.thinInstanceSetBuffer('matrix',data.length?data:null,16,true);if(data.length)mesh.thinInstanceRefreshBoundingInfo();}}
  for(const pile of Object.values(piles))if(pile.thinInstanceCount)pile.setEnabled(!state.relocation);
  entrances.update(layout,!!state.relocation,watching);
 },dispose(){entrances.dispose();root.dispose();for(const mesh of Object.values(piles))mesh.dispose();for(const m of materials)m.dispose();}};
}
