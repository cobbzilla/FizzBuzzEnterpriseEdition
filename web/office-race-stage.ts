import {Scene} from '@babylonjs/core/scene';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {routes,pointAlong,addresses,layoutToken,type EstateLayout} from './office-layout';
import {racePolicy,type RaceSnapshot} from './office-race-model';
import {raceStyle as style} from './office-race-config';
import type {RoomId} from './office-content';

/** Fixed inventory: three chairs and riders, two signs and one prize. No physics world. */
export function createRaceStage(scene:Scene,emojiMaterial:(glyph:string)=>StandardMaterial,textMaterial:(name:string,lines:string[])=>StandardMaterial){
 const root=new TransformNode('Seated Mobility Bureau',scene);
 const material=(name:string,color:string)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);return m;};
 const metal=material('Caster metal','#374c55'),gold=material('Golden Caster',style.gold);gold.emissiveColor=Color3.FromHexString(style.gold).scale(.3);
 const box=(name:string,w:number,h:number,d:number,parent:TransformNode,m:StandardMaterial)=>{const b=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);b.parent=parent;b.material=m;b.isPickable=false;return b;};
 const chairs=style.chairColors.map((color,i)=>{const group=new TransformNode('Provisional chair '+i,scene);group.parent=root;const upholstery=material('Chair upholstery '+i,color);const seat=box('Seat',.65,.15,.6,group,upholstery);seat.position.y=style.seatHeight;const back=box('Backrest',.65,.65,.12,group,upholstery);back.position.set(0,.85,-.3);const stem=box('Seat license',.1,.4,.1,group,metal);stem.position.y=.3;
  for(let j=0;j<4;j++){const wheel=MeshBuilder.CreateSphere('Certified caster',{diameter:.16,segments:6},scene);wheel.parent=group;wheel.material=metal;wheel.position.set(j%2?.32:-.32,.1,j<2?.28:-.28);wheel.isPickable=false;}
  const sprite=MeshBuilder.CreatePlane('Racer '+i,{size:style.actorSize,sideOrientation:Mesh.DOUBLESIDE},scene);sprite.parent=root;sprite.billboardMode=Mesh.BILLBOARDMODE_ALL;sprite.isPickable=true;
  const paper=box('Authorization to Arrive',.25,.34,.025,group,gold);paper.position.set(.32,1,.15);
  const tandem=box('Tandem appointment seat',.65,.15,.6,group,upholstery);tandem.position.set(0,style.seatHeight,-.9);
  const props=new TransformNode('Personality apparatus '+i,scene);props.parent=root;
  const arms=Array.from({length:8},(_,j)=>{const arm=box('Dissenting steering arm',.08,.08,.65,props,gold);arm.rotation.y=j*Math.PI/4;arm.position.set(Math.sin(j*Math.PI/4)*.5,1,Math.cos(j*Math.PI/4)*.5);return arm;});
  const tray=box('Shell document tray',.75,.08,.6,props,metal);tray.position.y=.9;
  const citation=MeshBuilder.CreatePlane('Finish-line citation',{width:1.2,height:.6,sideOrientation:Mesh.DOUBLESIDE},scene);citation.parent=props;citation.billboardMode=Mesh.BILLBOARDMODE_ALL;citation.material=textMaterial('Peer-reviewed finish',['FINISH [1]']);citation.position.y=2.6;citation.isPickable=false;
  const ring=MeshBuilder.CreateTorus('Supported entrant',{diameter:1.4,thickness:.09,tessellation:16},scene);ring.parent=group;ring.material=gold;ring.position.y=.12;ring.isPickable=false;
  return {group,sprite,paper,tandem,props,arms,tray,citation,ring};});
 const sprites=chairs.map(c=>c.sprite);
 const signs=['Route instruction','Handoff instruction'].map((name,i)=>{const m=MeshBuilder.CreatePlane(name,{width:1.8,height:.85,sideOrientation:Mesh.DOUBLESIDE},scene);m.parent=root;m.billboardMode=Mesh.BILLBOARDMODE_ALL;m.material=textMaterial(name,i?['STOP / ROLL','Handoff']:['DIRECT / SMOOTH','Route']);m.isPickable=true;return m;});
 const prize=MeshBuilder.CreateTorus('Golden Caster trophy',{diameter:.75,thickness:.16,tessellation:16},scene);prize.parent=root;prize.material=gold;prize.isPickable=false;
 const cardboard=box('Discretionary cat headquarters',.9,.5,.7,root,material('Temporary permanent cardboard','#ba955e'));
 const banner=MeshBuilder.CreatePlane('Regrettable racing approval',{width:3.2,height:.6,sideOrientation:Mesh.DOUBLESIDE},scene);banner.parent=root;banner.billboardMode=Mesh.BILLBOARDMODE_ALL;banner.material=textMaterial('Race permit',['SEATED MOBILITY','REGRETTABLY APPROVED']);banner.isPickable=false;
 // Incident actors stay readable through the estate's tall decorative partitions.
 for(const mesh of root.getChildMeshes())mesh.renderingGroupId=2;
 let identity='',pathKey='';let paths:ReturnType<ReturnType<typeof routes>['route']>[][]=[];
 return {sprites,signs,hide(){root.setEnabled(false);},update(s:RaceSnapshot,layout:EstateLayout,reduced:boolean){
  root.setEnabled(true);const book=addresses(layout),planner=routes(layout),key=layoutToken(layout)+'|'+s.route+'|'+s.supported;
  if(key!==pathKey){pathKey=key;const rooms:RoomId[]=['personnel','procurement','notary','publication'];paths=s.plan.actors.map((_,i)=>rooms.slice(1).map((to,leg)=>{const from=rooms[leg];if(leg===1&&i===s.supported&&s.route==='smooth')return [...planner.route({room:from,station:'entrance'},{room:'premises',station:'entrance'}),...planner.route({room:'premises',station:'entrance'},{room:to,station:'entrance'})];return planner.route({room:from,station:'entrance'},{room:to,station:'entrance'});}));}
  if(identity!==s.plan.key){identity=s.plan.key;for(const [i,c]of chairs.entries()){c.sprite.material?.dispose(true,true);c.sprite.material=emojiMaterial(s.plan.actors[i]?.emoji||'');}}
  const positions:Vector3[]=[];
  for(const [i,c]of chairs.entries()){const r=s.racers[i];c.group.setEnabled(!!r);c.sprite.setEnabled(!!r);c.props.setEnabled(!!r);if(!r)continue;const path=paths[i][r.leg],progress=reduced?(r.stage==='handoff'||r.finished?1:0):r.progress,p=pointAlong(path,progress),ahead=pointAlong(path,Math.min(1,progress+.01));
   const offset=(i-(s.racers.length-1)/2)*style.laneOffset;c.group.position.set(p.x+offset*.82,0,p.z+offset*.57);c.group.rotation.y=Math.atan2(ahead.x-p.x,ahead.z-p.z)+(r.personality==='crab'?Math.PI/2:0);const motion=reduced?0:s.elapsed/1000;
   c.group.rotation.z=r.stage==='rolling'?Math.sin(motion*(r.personality==='octopus'?7:3))*style.lean:0;
   c.sprite.position.copyFrom(c.group.position);c.sprite.position.y=style.actorHeight+(r.personality==='penguin'?-.35:Math.sin(motion*4)*style.bob);c.sprite.rotation.z=reduced?0:r.personality==='penguin'?.6:r.personality==='bee'?Math.sin(motion*6)*.15:0;
   c.sprite.scaling.setAll(r.personality==='snail'?.8:1);c.sprite.metadata={raceRacer:i,raceId:s.id};c.paper.rotation.z=r.stage==='handoff'&&!reduced?Math.sin(motion*8)*.3:0;positions.push(c.sprite.position.clone());
   c.tandem.setEnabled(r.actor.kind==='pair');c.ring.setEnabled(i===s.supported);c.props.position.copyFrom(c.group.position);
   for(const [j,arm]of c.arms.entries()){arm.setEnabled(r.personality==='octopus');arm.rotation.z=reduced?0:Math.sin(motion*4+j)*.3;}
   c.tray.setEnabled(r.personality==='turtle');c.citation.setEnabled(r.personality==='owl'&&r.signature);
   c.paper.position.x=.32+(r.personality==='dog'&&r.stage==='handoff'&&!reduced?Math.sin(motion*5)*.7:0);
   if(r.personality==='fox'&&r.stage==='handoff')c.paper.rotation.y=reduced?0:Math.sin(motion*4)*.8;else c.paper.rotation.y=0;
   if(r.personality==='bee'&&!reduced&&r.stage==='rolling'){const side=Math.floor(motion*3)%6;c.sprite.position.x+=Math.cos(side*Math.PI/3)*.16;c.sprite.position.z+=Math.sin(side*Math.PI/3)*.16;}
  }
  const supported=positions[s.supported],finish=book.resolve({room:'publication',station:'entrance'});prize.setEnabled(s.phase==='podium');prize.position.set(finish.x,2.4,finish.z);prize.rotation.x=reduced?Math.PI/2:s.elapsed/1000;
  signs[0].setEnabled(s.elapsed<racePolicy.routeLockMs);signs[1].setEnabled(s.elapsed<racePolicy.handoffLockMs);for(const [i,sign]of signs.entries()){sign.position.copyFrom(supported.add(new Vector3(i?1.5:-1.5,2,0)));sign.metadata={raceChoice:i,raceId:s.id};}
  const cat=s.racers.find(r=>r.personality==='cat'&&r.signature&&!r.finished);cardboard.setEnabled(!!cat);if(cat)cardboard.position.copyFrom(chairs[cat.index].group.position.add(new Vector3(0,.75,0)));
  const target=positions.reduce((a,b)=>a.add(b),Vector3.Zero()).scale(1/positions.length);banner.setEnabled(s.phase==='assembly'||s.phase==='countdown');banner.position.copyFrom(target.add(new Vector3(0,3.1,0)));
  return {target,spread:Math.max(...positions.map(p=>Vector3.Distance(p,target))),positions};
 }};
}
