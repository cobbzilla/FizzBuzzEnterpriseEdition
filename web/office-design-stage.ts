import {Scene} from '@babylonjs/core/scene';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {rooms,type RoomId} from './office-content.ts';
import {designItem,type DesignItem,type DecorationSlot} from './office-design-catalog.ts';
import {originalDesign,decorationHeight,type OfficeDesign,type DesignEditing,type DesignReaction} from './office-design-model.ts';

export function paintDesignTexture(c:CanvasRenderingContext2D,item:DesignItem){
 const [a,b,d=a]=item.colors;c.fillStyle=a;c.fillRect(0,0,512,512);c.strokeStyle=b;c.fillStyle=b;
 if(item.category==='carpet'){
  c.lineWidth=8;
  if(item.id==='swirl'){for(let y=0;y<5;y++)for(let x=0;x<5;x++){c.strokeStyle=(x+y)%2?b:d;c.beginPath();c.arc(x*128,y*128,35,0,Math.PI*1.7);c.stroke();c.beginPath();c.arc(x*128,y*128,55,Math.PI*.5,Math.PI*2.2);c.stroke();}}
  else if(item.id==='grid'){for(let i=0;i<512;i+=64){c.fillStyle=i%128?b:d;c.fillRect(i,0,3,512);c.fillRect(0,i,512,3);}}
  else if(item.id==='green'){for(let i=0;i<9;i++){c.strokeStyle=i%2?b:d;c.beginPath();c.ellipse(256,256,35+i*25,20+i*30,.25,0,Math.PI*2);c.stroke();}c.fillStyle='#253f36';c.beginPath();c.arc(256,170,12,0,Math.PI*2);c.fill();}
  else if(item.id==='runner'){c.fillStyle=b;c.fillRect(0,90,512,24);c.fillRect(0,398,512,24);c.fillStyle=d;for(let x=0;x<512;x+=40){c.fillRect(x,120,25,7);c.fillRect(x,385,25,7);}}
  else if(item.id==='beige'){c.lineWidth=3;for(let y=-30;y<530;y+=24)for(let x=-30;x<530;x+=48){c.beginPath();c.moveTo(x,y);c.lineTo(x+24,y+18);c.lineTo(x+48,y);c.stroke();}}
  else{c.lineWidth=2;for(let y=-70;y<600;y+=67){c.strokeStyle=y%2?b:d;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(160,y+110,280,y-80,512,y+90);c.stroke();}}
  return;
 }
 c.lineWidth=8;c.strokeRect(18,18,476,476);c.globalAlpha=.22;
 if(item.motif==='mountain'){c.beginPath();c.moveTo(50,280);c.lineTo(180,65);c.lineTo(265,190);c.lineTo(350,100);c.lineTo(470,280);c.fill();}
 else if(item.motif==='arrows'){for(let i=0;i<3;i++){c.beginPath();c.moveTo(80+i*120,90);c.lineTo(150+i*120,170);c.lineTo(80+i*120,250);c.stroke();}}
 else if(item.motif==='grid'){for(let i=0;i<4;i++){c.strokeRect(65+i*95,75,80,180);}}
 else if(item.motif==='leaf'){for(let i=0;i<5;i++){c.beginPath();c.ellipse(130+i*60,170,40,80,(i-2)*.35,0,Math.PI*2);c.fill();}}
 else if(item.motif==='frame')c.strokeRect(100,75,312,190);
 else{for(let i=0;i<3;i++){c.beginPath();c.arc(150+i*105,170,60,0,Math.PI*2);c.stroke();}}
 c.globalAlpha=1;c.font='bold 34px sans-serif';c.textAlign='center';c.textBaseline='middle';const lines:string[]=[''];for(const word of item.name.split(' ')){if((lines.at(-1)!+' '+word).length>20)lines.push(word);else lines[lines.length-1]+=(lines.at(-1)?' ':'')+word;}lines.forEach((line,i)=>c.fillText(line,256,320+i*42,440));c.font='12px sans-serif';c.fillText('DEPARTMENT OF UNNECESSARY INTERIOR DESIGN',256,476,440);
}

export function createDesignStage(scene:Scene,parents:Map<RoomId,TransformNode>,floors:StandardMaterial[],textureFactory?:(item:DesignItem)=>StandardMaterial){
 const puttingFades=new Map<Mesh,number>();
 const materials=new Map<string,StandardMaterial>(),roots=new Map<RoomId,TransformNode>(),signatures=new Map<RoomId,string>(),objects=new Map<string,TransformNode>();const multis=new Set<import('@babylonjs/core/Materials/multiMaterial').MultiMaterial>();const templates=new Map<string,TransformNode>(),identities=new Map<string,string>();let markers:TransformNode|undefined,markerKey='',reactionSerial=0,reaction:{root:TransformNode;at:number;slot:DecorationSlot;angle:number;id:string}|undefined;
 const material=(hex:string)=>{let m=materials.get(hex);if(!m){m=new StandardMaterial('design '+hex,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.12,.12,.12);materials.set(hex,m);}return m;};
 const texture=(item:DesignItem)=>{const key=item.category+':'+item.id;let m=materials.get(key);if(m)return m;m=textureFactory?.(item);if(!m){m=new StandardMaterial('design '+key,scene);const t=new DynamicTexture('design '+key,{width:512,height:512},scene,false);paintDesignTexture(t.getContext() as CanvasRenderingContext2D,item);t.update();m.diffuseTexture=t;if(item.category==='poster'){m.emissiveTexture=t;m.disableLighting=true;}}materials.set(key,m);return m;};
 const mesh=(m:Mesh,parent:TransformNode,mat:StandardMaterial,x:number,y:number,z:number)=>{m.parent=parent;m.position.set(x,y,z);m.material=mat;m.isPickable=false;return m;};
 const box=(parent:TransformNode,w:number,h:number,d:number,x:number,y:number,z:number,color:string)=>mesh(MeshBuilder.CreateBox('decor component',{width:w,height:h,depth:d},scene),parent,material(color),x,y,z);
 const ball=(parent:TransformNode,size:number,x:number,y:number,z:number,color:string)=>mesh(MeshBuilder.CreateSphere('decor sphere',{diameter:size,segments:6},scene),parent,material(color),x,y,z);
 const cylinder=(parent:TransformNode,h:number,d:number,x:number,y:number,z:number,color:string,top=d)=>mesh(MeshBuilder.CreateCylinder('decor cylinder',{height:h,diameter:d,diameterTop:top,diameterBottom:d,tessellation:10},scene),parent,material(color),x,y,z);
 function furnishing(parent:TransformNode,item:DesignItem){const [a,b,d=a]=item.colors;
  if(item.category==='poster'){box(parent,1.12,1.18,.07,0,0,.03,b);const p=mesh(MeshBuilder.CreatePlane('design poster',{width:1.04,height:1.1,sideOrientation:Mesh.DOUBLESIDE},scene),parent,texture(item),0,0,-.02);p.metadata={designArtwork:item.id};box(parent,.06,1.25,.06,0,-.7,.06,b);box(parent,.65,.04,.3,0,-1.18,.06,b);return;}
  if(item.category==='plant'){
   cylinder(parent,.32,.4,0,.16,0,d,.48);cylinder(parent,.03,.38,0,.33,0,'#65513d');
   if(item.id==='cactus'){cylinder(parent,.75,.18,0,.7,0,a);for(const side of [-1,1]){box(parent,.3,.09,.09,side*.16,.65+side*.12,0,a);cylinder(parent,.28,.1,side*.3,.77+side*.12,0,a);}}
   else if(item.id==='bonsai'){const trunk=cylinder(parent,.5,.09,0,.58,0,'#76604b');trunk.rotation.z=.25;for(let i=0;i<3;i++){const crown=ball(parent,.4,(i-1)*.18,.82+(i%2)*.15,0,a);crown.scaling.y=.45;}}
   else if(item.id==='vine'){box(parent,.04,1.08,.04,0,.8,0,b);for(let i=0;i<8;i++){const t=i*.8,leaf=ball(parent,.18,Math.cos(t)*.15,.4+i*.1,Math.sin(t)*.15,a);leaf.scaling.set(1.4,.6,.7);}}
   else if(item.id==='flowers'){for(let i=0;i<4;i++){const x=Math.cos(i*1.8)*.17,z=Math.sin(i*1.8)*.17,y=.65+(i%2)*.2;cylinder(parent,y-.3,.025,x,(y+.3)/2,z,'#4b7550');for(let p=0;p<5;p++)ball(parent,.12,x+Math.cos(p*1.26)*.09,y,z+Math.sin(p*1.26)*.09,a);ball(parent,.09,x,y+.03,z,b);}}
   else{cylinder(parent,.6,.04,0,.62,0,a);for(let i=0;i<6;i++){const angle=i*Math.PI/3,leaf=ball(parent,.32,Math.cos(angle)*.16,.65+(i%2)*.2,Math.sin(angle)*.16,i%2?a:b);leaf.scaling.set(.5,1.2,.6);leaf.rotation.z=Math.cos(angle)*.6;}if(item.id==='plastic')box(parent,.24,.08,.02,0,.4,-.24,'#ded8c5');}return;
  }
  if(item.id==='duck'){const body=ball(parent,.24,0,.12,0,a);body.scaling.z=1.3;ball(parent,.16,.07,.28,-.02,a);box(parent,.1,.04,.09,.17,.26,-.02,b);for(const z of [-.08,.04])ball(parent,.025,.12,.31,z,'#243e40');}
  else if(item.id==='stapler'){box(parent,.34,.035,.16,0,.02,0,d);const arm=box(parent,.32,.07,.13,0,.1,0,a);arm.rotation.z=-.2;box(parent,.24,.014,.1,-.05,.045,0,'#f5efdc');}
  else if(item.id==='boardroom'){box(parent,.34,.06,.18,0,.13,0,a);box(parent,.04,.13,.04,0,.06,0,d);for(const x of [-.12,0,.12])for(const z of [-.16,.16]){box(parent,.08,.035,.07,x,.08,z,b);box(parent,.08,.11,.02,x,.14,z+(z>0?.04:-.04),b);}}
  else if(item.id==='button'){box(parent,.3,.09,.26,0,.045,0,d);cylinder(parent,.09,.2,0,.13,0,a);box(parent,.14,.008,.1,0,.1,-.18,'#f3e8ce');}
  else if(item.id==='garden'){box(parent,.4,.055,.28,0,.027,0,b);box(parent,.35,.012,.23,0,.06,0,a);for(let i=0;i<5;i++)box(parent,.29,.003,.006,0,.07,-.09+i*.04,b);const rock=ball(parent,.09,.08,.09,.03,d);rock.scaling.y=.6;}
  else if(item.id==='trophy'){box(parent,.2,.045,.18,0,.025,0,d);cylinder(parent,.18,.04,0,.13,0,a);cylinder(parent,.15,.08,0,.28,0,a,.23);for(const x of [-.13,.13]){const handle=mesh(MeshBuilder.CreateTorus('modest handle',{diameter:.12,thickness:.025,tessellation:10},scene),parent,material(b),x,.27,0);handle.rotation.x=Math.PI/2;}}
  else if(item.id==='cradle'){box(parent,.38,.04,.2,0,.02,0,d);for(const x of [-.18,.18])box(parent,.02,.3,.02,x,.18,0,a);box(parent,.38,.02,.02,0,.33,0,a);for(let i=0;i<4;i++){const x=-.105+i*.07;box(parent,.005,.18,.005,x,.23,0,d);ball(parent,.07,x,.1,0,b);}}
  else if(item.id==='inbox'){for(let i=0;i<3;i++){box(parent,.32,.025,.24,0,.03+i*.08,0,a);box(parent,.025,.06,.24,-.16,.06+i*.08,0,a);box(parent,.025,.06,.24,.16,.06+i*.08,0,a);box(parent,.26,.014,.2,0,.055+i*.08,0,b);}}
  else if(item.id==='globe'){cylinder(parent,.03,.22,0,.02,0,d);cylinder(parent,.12,.025,0,.09,0,d);ball(parent,.26,0,.27,0,a);for(let i=0;i<3;i++){const land=ball(parent,.12,Math.cos(i*2.1)*.1,.27,Math.sin(i*2.1)*.1,b);land.scaling.y=1.2;}}
  else{for(const y of [.025,.36])cylinder(parent,.03,.25,0,y,0,b);for(const x of [-.1,.1])box(parent,.018,.33,.018,x,.19,0,b);cylinder(parent,.15,.18,0,.11,0,a,.025);cylinder(parent,.15,.025,0,.27,0,a,.18);}
 }
 function resetReaction(){if(reaction){reaction.root.scaling.setAll(1);reaction.root.rotation.y=reaction.angle;reaction.root.rotation.z=0;reaction=undefined;}}
 function instance(parent:TransformNode,item:DesignItem,name:string){
  const key=item.category+':'+item.id;let template=templates.get(key);
  if(!template){template=new TransformNode('catalogue '+key,scene);furnishing(template,item);const parts=template.getChildMeshes() as Mesh[];
   if(parts.length>1){const merged=Mesh.MergeMeshes(parts,true,true,undefined,false,true);if(merged){merged.parent=template;if(merged.material)multis.add(merged.material as import('@babylonjs/core/Materials/multiMaterial').MultiMaterial);}}
   template.setEnabled(false);templates.set(key,template);
  }
  const root=template.clone(name,parent)!;root.setEnabled(true);return root;
 }
 function update(design=originalDesign(),editing?:DesignEditing,reactionRequest?:DesignReaction){
  const live=new Set<string>();
  for(const [index,{id,color}]of rooms.entries()){
   const r=design[id],signature=r.finish+':'+r.carpet;
   if(signatures.get(id)!==signature){signatures.set(id,signature);roots.get(id)?.dispose(false,false);const root=new TransformNode('design department '+id,scene);root.parent=parents.get(id)!;roots.set(id,root);
    const finish=designItem('finish',r.finish),carpet=designItem('carpet',r.carpet);floors[index].diffuseColor=Color3.FromHexString(finish?.colors[1]||color);floors[index].diffuseTexture=carpet?texture(carpet).diffuseTexture:null;
    if(finish){for(const x of [-3.1,3.1])box(root,.06,.1,5.1,x,.13,0,finish.colors[0]);box(root,1.7,.055,.07,0,.85,-.51,finish.colors[2]);}
   }
   const candidate=editing?.room===id?editing.candidate:undefined,items=r.items.filter(i=>i.id!==candidate?.id);if(candidate)items.push(candidate);
   for(const i of items){const key=id+':'+i.id,identity=i.slot+':'+i.item,item=designItem(i.slot,i.item)!;live.add(key);let group=objects.get(key);
    if(!group||identities.get(key)!==identity){if(reaction?.root===group)resetReaction();group?.dispose(false,false);group=instance(parents.get(id)!,item,'design '+id+' '+i.id);objects.set(key,group);identities.set(key,identity);}
    if(candidate?.id===i.id&&reaction?.root===group)resetReaction();
    if(reaction?.root!==group){group.position.set(i.x,decorationHeight(i.slot),i.z);group.rotation.y=i.rotation*Math.PI/12;}
    for(const mesh of group.getChildMeshes()){mesh.isPickable=true;mesh.checkCollisions=i.slot!=='object'&&candidate?.id!==i.id;mesh.visibility=candidate?.id===i.id?(editing?.valid===false?.35:.75):1;mesh.metadata={designSlot:i.slot,designItem:i.item,designInstance:i.id,room:id};}
   }
  }
  for(const [key,root]of objects)if(!live.has(key)){if(reaction?.root===root)resetReaction();root.dispose(false,false);objects.delete(key);identities.delete(key);}
  const selected=editing&&(editing.candidate||design[editing.room].items.find(i=>i.id===editing.selected));
  const nextMarker=selected?editing!.room+':'+selected.id+':'+selected.slot+':'+String(editing?.valid):'';
  if(nextMarker!==markerKey){markerKey=nextMarker;markers?.dispose(false,false);markers=undefined;
   if(editing&&selected){markers=new TransformNode('selected furnishing',scene);markers.parent=parents.get(editing.room)!;const size=selected.slot==='poster'?1.4:selected.slot==='plant'?.95:.65;
    mesh(MeshBuilder.CreateTorus('selection ring',{diameter:size,thickness:.025,tessellation:32},scene),markers,material(editing.valid===false?'#b13c34':'#28605b'),0,.02,0);
    const handle=ball(markers,.13,size*.7,.06,0,'#28605b');handle.isPickable=true;handle.metadata={designRotate:true,designInstance:selected.id,designSlot:selected.slot,room:editing.room};
   }
  }
  if(markers&&selected)markers.position.set(selected.x,selected.slot==='object'?.96:.09,selected.z);
  if(reactionRequest&&reactionRequest.serial!==reactionSerial){reactionSerial=reactionRequest.serial;resetReaction();const root=objects.get(reactionRequest.room+':'+reactionRequest.instance),i=design[reactionRequest.room].items.find(i=>i.id===reactionRequest.instance);if(root&&i)reaction={root,at:-1,slot:i.slot,angle:root.rotation.y,id:i.item};}
 }
 return {update,tick(now:number,reduced:boolean){if(!reaction)return;if(reaction.at<0)reaction.at=now;const t=Math.min(1,(now-reaction.at)/900),wave=Math.sin(t*Math.PI);if(reduced||t>=1){resetReaction();return;}if(reaction.slot==='plant')reaction.root.scaling.y=1+wave*.18;else if(reaction.id==='globe'||reaction.id==='boardroom')reaction.root.rotation.y=reaction.angle+wave*.7;else if(reaction.id==='hourglass')reaction.root.rotation.z=wave*Math.PI;else if(reaction.id==='button'||reaction.id==='stapler')reaction.root.scaling.y=1-wave*.45;else reaction.root.rotation.z=Math.sin(t*Math.PI*4)*.15*(1-t);},
  putting(room?:RoomId){for(const [mesh,visibility]of puttingFades)if(!mesh.isDisposed()&&mesh.visibility===.12)mesh.visibility=visibility;puttingFades.clear();if(room)for(const root of objects.values())for(const child of root.getChildMeshes()){const mesh=child as Mesh;if(mesh.metadata?.designSlot==='object'&&mesh.metadata.room===room){puttingFades.set(mesh,mesh.visibility);mesh.visibility=.12;}}},
  targets:()=>[...objects.values()].flatMap(root=>root.getChildMeshes()) as Mesh[],markers:()=>markers?.getChildMeshes() as Mesh[]||[],
  diagnostics:()=>({rooms:roots.size,objects:objects.size,materials:materials.size,meshes:[...roots.values(),...objects.values()].reduce((n,r)=>n+r.getChildMeshes().length,0),textures:[...materials.values()].filter(m=>m.diffuseTexture).length}),
  dispose(){puttingFades.clear();resetReaction();markers?.dispose(false,false);for(const root of [...roots.values(),...objects.values(),...templates.values()])root.dispose(false,false);for(const multi of multis)multi.dispose(false,false,false);multis.clear();for(const material of materials.values())material.dispose(false,true);roots.clear();objects.clear();templates.clear();materials.clear();}
 };
}
