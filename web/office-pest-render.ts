import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3,Quaternion} from '@babylonjs/core/Maths/math.vector';
import type {Scene} from '@babylonjs/core/scene';
import {pestCatalog,type CustodialPest,type PestId} from './office-custodial-model.ts';
import {pestAnatomy,legPhase,wrapAngle} from './office-pest-anatomy.ts';
import {PestGeometry} from './office-pest-geometry.ts';
import {PestPresentation,PlantedFoot} from './office-pest-motion.ts';

const v=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const color=(hex:string,factor:number)=>Color3.FromHexString(hex).scale(factor).toHexString();
type Ring={node:TransformNode;z:number;y:number;index:number};
type Leg={hip:Vector3;parent:TransformNode;upper:TransformNode;lower:TransformNode;toe:TransformNode;foot:PlantedFoot;neutral:Vector3;side:number;pair:number;reach:number;tip:Vector3};
type Feeler={nodes:TransformNode[];side:number;tail:boolean;club?:boolean};
export function createPestLibrary(scene:Scene){
 const shell=new StandardMaterial('Pest cuticle',scene);shell.diffuseColor=Color3.White();shell.specularColor=new Color3(.32,.3,.26);shell.specularPower=45;
 const eye=new StandardMaterial('Pest eye reflections',scene);eye.diffuseColor=Color3.White();eye.specularColor=new Color3(.95,.95,.9);eye.specularPower=110;
 const fine=new StandardMaterial('Pest hairs and scales',scene);fine.diffuseColor=Color3.White();fine.specularColor=new Color3(.12,.12,.12);
 const shadowMat=new StandardMaterial('Pest contact shade',scene);shadowMat.diffuseColor=new Color3(.12,.10,.07);shadowMat.alpha=.18;shadowMat.disableLighting=true;shadowMat.emissiveColor=new Color3(.12,.10,.07);shadowMat.backFaceCulling=false;
 const live=new Set<ReturnType<typeof create>>();
 function create(species:PestId,id:number){
  const type=pestCatalog.find(p=>p.id===species)!,anatomy=pestAnatomy[species],size=type.size,root=new TransformNode(type.name,scene),skeleton=new TransformNode('pest articulation',scene);
  root.scaling.setAll(size);root.metadata={pest:species,legs:anatomy.legs};
  const cuticle=new PestGeometry(type.name+' articulated cuticle',scene,root,shell),eyes=new PestGeometry(type.name+' reflective eyes',scene,root,eye),detail=new PestGeometry(type.name+' fine detail',scene,root,fine);
  const shade=MeshBuilder.CreateDisc('pest floor contact',{radius:1,tessellation:20},scene);shade.material=shadowMat;shade.rotation.x=Math.PI/2;shade.isPickable=false;shade.scaling.set(anatomy.width*size*.65,anatomy.length*size*.53,1);
  const [base,light,dark]=anatomy.palette.map(c=>color(c,.94+(id%5)*.025)),rings:Ring[]=[],legs:Leg[]=[],feelers:Feeler[]=[];
  const body=new TransformNode('pest torso',scene);body.parent=skeleton;
  const node=(name:string,parent=body)=>{const n=new TransformNode(name,scene);n.parent=parent;return n;};
  const ball=(parent:TransformNode,x:number,y:number,z:number,sx:number,sy:number,sz:number,tint=base,geometry=cuticle)=>geometry.ellipsoid(parent,v(x,y,z),v(sx,sy,sz),tint);
  const line=(parent:TransformNode,points:Vector3[],radius:number,tint=dark,geometry=cuticle,end=radius*.4)=>geometry.tube(parent,points,radius,tint,end);
  const ring=(index:number,z:number,width:number,height:number,length:number,y=anatomy.height*.65)=>{const n=node('body ring '+index);n.position.set(0,y,z);rings.push({node:n,z,y,index});ball(n,0,0,0,width,height,length,index%3===0?light:base);return n;};
  let head=body,headZ=anatomy.length*.44,headY=anatomy.height,headWidth=.26;
  if(species==='house-centipede'){
   for(let i=0;i<15;i++){const n=ring(i,anatomy.length*.45-i*anatomy.length/15,.27,.19,anatomy.length/25,.6);for(const x of [-.13,0,.13])line(n,[v(x,.16,.07),v(x,.19,0),v(x,.16,-.07)],.017,dark);}
   head=node('centipede head');head.position.set(0,.58,1.84);headZ=0;headY=0;headWidth=.25;ball(head,0,0,0,.28,.2,.23);
  }else if(species==='millipede'){
   for(let i=0;i<41;i++)ring(i,2-i*.1,.29,.29,.066,.39);
   head=node('millipede head');head.position.set(0,.35,2.14);headZ=0;headY=0;headWidth=.19;ball(head,0,0,0,.24,.25,.22,dark);
  }else if(species==='woodlouse'){
   for(let i=0;i<7;i++){const width=.61-Math.abs(i-3)*.055,n=ring(i,.84-i*.28,width,.39,.235,.23);const arc=Array.from({length:11},(_,j)=>{const a=j/10*Math.PI;return v(Math.cos(a)*width,Math.sin(a)*.39,.15);});line(n,arc,.018,light);for(let j=0;j<3;j++)ball(n,(j-1)*.21,.39,.04,.038,.009,.035,light,detail);}
   head=node('pillbug head',rings[0].node);head.position.set(0,.02,.23);headZ=0;headY=0;headWidth=.25;ball(head,0,0,0,.3,.23,.22,dark);
  }else if(species==='silverfish'){
   for(let i=0;i<10;i++){const width=.43*(1-i/11),n=ring(i,.85-i*.22,width,.16*(1-i/13),.17,.18);line(n,[v(-width*.7,.1,.06),v(0,.165,.08),v(width*.7,.1,.06)],.012,light,detail);}
   head=node('silverfish head',rings[0].node);head.position.z=.2;headZ=0;headY=0;headWidth=.25;ball(head,0,0,0,.3,.14,.22,light);
  }else if(species==='earwig'){
   for(let i=0;i<7;i++)ring(i,.15-i*.17,.31-i*.015,.17,.12,.25);
   ball(body,-.15,.4,.45,.17,.12,.31,dark);ball(body,.15,.4,.45,.17,.12,.31,base);headZ=.94;headY=.31;headWidth=.24;ball(body,0,headY,headZ,.25,.2,.28,dark);
   for(const side of [-1,1])line(rings[6].node,[v(side*.16,0,-.07),v(side*.32,.04,-.3),v(side*.3,.08,-.55),v(side*.08,.1,-.68)],.055,base,cuticle,.009);
  }else if(species==='ant'){
   ball(body,0,.56,-.68,.44,.39,.59,dark);ball(body,0,.4,-.16,.12,.12,.2);ball(body,0,.5,.24,.25,.23,.39);headZ=.91;headY=.56;headWidth=.32;ball(body,0,headY,headZ,.36,.3,.37);
  }else if(species==='house-spider'){
   ball(body,0,.69,-.46,.5,.43,.64);ball(body,0,.57,.43,.36,.23,.4,dark);headZ=.72;headY=.62;headWidth=.22;
   for(let i=0;i<5;i++){const z=-.8+i*.17;line(body,Array.from({length:7},(_,j)=>{const x=(j-3)*.07,zz=z+.06*(1-Math.abs(x)/.25);return v(x,.70+.43*Math.sqrt(Math.max(0,1-(x/.5)**2-((zz+.46)/.64)**2)),zz);}),.016,i%2?dark:light,detail);}
   for(let i=0;i<72;i++){const a=i*2.399,z=-.99+(i%17)*.065,x=Math.cos(a)*.47*Math.sqrt(Math.max(0,1-((z+.46)/.64)**2)),y=.69+.43*Math.sqrt(Math.max(0,1-(x/.5)**2-((z+.46)/.64)**2));line(body,[v(x,y,z),v(x*1.07,y+.035,z+.01),v(x*1.11,y+.065,z+.03)],.004,light,detail,.0008);}
   for(const side of [-1,1])line(body,[v(side*.17,.56,.65),v(side*.24,.37,.92),v(side*.18,.28,1.05)],.045,dark);
  }else{
   const beetle=species==='carpet-beetle',weevil=species==='weevil',cricket=species==='cricket',stink=species==='stink-bug';
   const width=anatomy.width/2,bodyZ=stink?-.12:-.24;
   for(const side of [-1,1])ball(body,side*width*.36,anatomy.height*.7,bodyZ,width*.66,anatomy.height*.5,anatomy.length*.41,side<0?base:color(base,1.07));
   line(body,[v(0,anatomy.height*1.19,bodyZ+.48),v(0,anatomy.height*1.23,bodyZ),v(0,anatomy.height*.9,bodyZ-.6)],.012,dark,detail);
   headZ=anatomy.length*.43;headY=anatomy.height*.75;headWidth=beetle?.18:.27;ball(body,0,headY,headZ,headWidth,.21,.25,dark);
   ball(body,0,anatomy.height*.8,headZ-.17,width*.8,.21,.23,base);
   if(species==='cockroach'){for(const side of [-1,1])line(body,[v(side*.16,.49,.86),v(side*.18,.54,.65),v(side*.18,.49,.47)],.035,dark);}
   if(beetle)for(let i=0;i<30;i++){const a=i*2.399,z=-.68+(i%9)*.13,x=Math.sin(a)*width*.65,y=anatomy.height*.7+anatomy.height*.5*Math.sqrt(Math.max(.05,1-(x/width)**2-((z-bodyZ)/.78)**2));ball(body,x,y+.008,z,.055+(i%3)*.014,.012,.065,[light,dark,base][i%3],detail);}
   if(weevil){line(body,[v(0,headY,.7),v(0,headY-.02,1.01),v(0,headY-.17,1.26)],.08,base,cuticle,.045);for(const side of [-1,1])for(let j=1;j<=3;j++)line(body,[v(side*j*.09,.64,.2),v(side*j*.09,.68,-.15),v(side*j*.09,.53,-.65)],.012,dark,detail);}
   if(cricket){for(const side of [-1,1])for(let j=0;j<3;j++)line(body,[v(side*(.09+j*.07),.78,.22),v(side*(.16+j*.05),.73,-.24),v(side*.12,.48,-.88)],.012,light,detail);}
   if(stink){line(body,[v(-.51,.43,.64),v(0,.64,-.38),v(.51,.43,.64),v(-.51,.43,.64)],.03,dark,detail);for(const side of [-1,1])for(let j=0;j<7;j++){const z=.44-j*.17,w=.67*(.6+.4*Math.sin((j+1)/8*Math.PI));ball(body,side*w,.35,z,.045,.04,.055,j%2?dark:light,detail);}}
  }
  // Small, glossy eyes follow the reference head; spider eyes remain a cluster, not giant pupils.
  for(let i=0;i<anatomy.eyes;i++){const side=i%2?1:-1,row=Math.floor(i/2),spider=species==='house-spider',x=side*(spider?.045+row*.045:headWidth*.85),y=headY+(spider?(row%2)*.055:.06),z=headZ+(spider?.075-row*.025:.16);ball(head,x,y,z,spider?.033:.052,spider?.033:.057,spider?.028:.045,'#111b19',eyes);}
  function feeler(parent:TransformNode,side:number,length:number,basePosition:Vector3,tail=false,club=false){
   const nodes:TransformNode[]=[];let current=parent;
   for(let i=0;i<7;i++){const n=node(tail?'tail filament':'antenna',current);n.position.copyFrom(i?v(0,0,length/7):basePosition);line(n,[v(),v(0,.012,length/14),v(0,0,length/7)],.018*(1-i/8),i%3===0&&species==='stink-bug'?light:dark,cuticle,.007);nodes.push(n);current=n;}
   if(club)ball(current,0,0,length/7,.045,.04,.09,dark);feelers.push({nodes,side,tail,club});
  }
  for(const side of [-1,1])if(anatomy.antennae){const length=species==='house-centipede'?2.4:species==='cricket'||species==='cockroach'?2.0:species==='woodlouse'?.65:species==='millipede'?.6:species==='silverfish'?1.65:species==='ant'?1:.85;feeler(head,side,length,v(side*headWidth*.55,headY+.07,headZ+(species==='weevil'?.5:.19)),false,species==='weevil'||species==='carpet-beetle');}
  if(species==='silverfish')for(const side of [-1,0,1])feeler(rings[9].node,side,side?1.2:1.5,v(side*.05,0,-.1),true);
  // Leg attachment is confined to the thorax/cephalothorax, or to the appropriate walking ring.
  for(let pair=0;pair<anatomy.legs/2;pair++)for(const side of [-1,1]){
   let parent=body,hip=v(side*.25,.42,.52-pair*.28),neutral=v(side*1.0,0,.75-pair*.7),reach=1.4;
   if(species==='house-spider'){hip=v(side*.27,.56,.73-pair*.2);neutral=v(side*(pair===0||pair===3?1.25:1.7),0,1.65-pair*.95);reach=2.2;}
   else if(species==='house-centipede'){parent=rings[pair].node;hip=v(side*.2,0,0);const spread=.75+pair*.07;neutral=v(side*spread,0,rings[pair].z-(pair/14)*.65);reach=spread+.5;if(pair===14){neutral.x=side*1.4;neutral.z-=1.5;reach=2.6;}}
   else if(species==='millipede'){const r=pair<3?pair+1:Math.floor((pair-3)/2)+4;parent=rings[r].node;hip=v(side*.23,-.1,(pair<3?0:pair%2?.027:-.027));neutral=v(side*.56,0,rings[r].z+hip.z-.06);reach=.65;}
   else if(species==='woodlouse'){parent=rings[pair].node;hip=v(side*.39,-.07,0);neutral=v(side*.73,0,rings[pair].z-.08);reach=.8;}
   else if(species==='silverfish'){parent=rings[pair].node;hip=v(side*.23,0,0);neutral=v(side*.67,0,rings[pair].z-.12);reach=.8;}
   else if(species==='cricket'&&pair===2){hip=v(side*.29,.42,-.28);neutral=v(side*1.15,0,-1.2);reach=2.2;}
   else if(species==='stink-bug'){hip.x=side*.52;neutral.x=side*1.1;}
   const upper=node('upper leg',skeleton),lower=node('lower leg',skeleton),toe=node('tarsus',skeleton),fat=species==='cricket'&&pair===2?.13:species==='millipede'?.018:species==='house-centipede'?.022:.04;
   line(upper,[v(0,-.5,0),v(0,.5,0)],fat,species==='millipede'?light:base,cuticle,fat*.65);line(lower,[v(0,-.5,0),v(0,.5,0)],fat*.55,species==='millipede'?light:dark,cuticle,fat*.3);line(toe,[v(0,-.5,0),v(0,.5,0)],fat*.3,dark,cuticle,.006);
   if(['house-spider','cockroach','cricket','house-centipede'].includes(species))for(let j=0;j<3;j++){const y=-.3+j*.22;line(upper,[v(fat,y,0),v(fat+.05,y+.035,.01),v(fat+.1,y+.08,.01)],species==='cockroach'?.012:.005,light,detail,.0015);}
   if(species==='house-centipede')for(const bone of [upper,lower])for(const y of [-.2,.15])ball(bone,0,y,0,fat*1.02,.032,fat*1.02,dark,detail);
   legs.push({parent,hip,upper,lower,toe,foot:new PlantedFoot(),neutral,side,pair,reach,tip:v()});
  }
  cuticle.seal();eyes.seal();detail.seal();
  const presentation=new PestPresentation(),temporary=v(),up=Vector3.Up(),trail:{x:number;z:number;yaw:number}[]=[];let lastAge=-1,lastX=NaN,lastZ=NaN,lastYaw=NaN,lastHop=-1,disposed=false;
  const bone=(n:TransformNode,a:Vector3,b:Vector3)=>{n.position.copyFrom(a.add(b).scale(.5));const direction=b.subtract(a),length=direction.length();direction.scaleInPlace(1/Math.max(.0001,length));n.rotationQuaternion=Quaternion.FromUnitVectorsToRef(up,direction,n.rotationQuaternion||Quaternion.Identity());n.scaling.y=length;};
  const actor={root,size,meshes:[cuticle.mesh,eyes.mesh,detail.mesh,shade],update(input:CustodialPest,now:number,reduced=false,distance=0){
   const p=presentation.sample(input,now),curl=p.motion==='curl'?(p.posePhase||0):0;
   root.position.set(p.x,.063+p.hop,p.z);root.rotation.y=p.yaw;shade.position.set(p.x,.064,p.z);shade.rotation.z=-p.yaw;shade.visibility=1-Math.min(.7,p.hop*4);shade.setEnabled(root.isEnabled());detail.mesh.setEnabled(distance<3.5);eyes.mesh.setEnabled(distance<5);
   if(p.age===lastAge&&p.x===lastX&&p.z===lastZ&&p.yaw===lastYaw&&p.hop===lastHop)return;lastAge=p.age;lastX=p.x;lastZ=p.z;lastYaw=p.yaw;lastHop=p.hop;
   if(species==='millipede'){const previous=trail[0],distance=previous?Math.hypot(p.x-previous.x,p.z-previous.z):Infinity;if(distance>1)trail.length=0;if(distance>size*.035){trail.unshift({x:p.x,z:p.z,yaw:p.yaw});if(trail.length>96)trail.pop();}}
   body.rotation.z=reduced?0:Math.sin((p.travel||0)/size*5)*(['carpet-beetle','stink-bug'].includes(species)?.025:.009);
   body.position.y=p.motion==='crouch'?-(p.posePhase||0)*.18:p.motion==='land'?-.16*Math.sin((p.posePhase||0)*Math.PI):0;
   for(const r of rings){r.node.position.set(0,r.y,r.z);r.node.rotation.setAll(0);const flex=reduced?0:Math.sin(p.age/310-r.index*.28+id)*.035*(p.moving?1:.2);
    if(species==='millipede'){const angle=curl*r.index/40*5;r.node.position.x=curl?Math.sin(angle)*1.1:flex;r.node.position.z=curl?2-(1-Math.cos(angle))*1.1:r.z;r.node.rotation.y=curl?-angle:flex;
     if(!curl&&r.z<0&&trail.length>1){let remaining=-r.z*size;for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i],length=Math.hypot(b.x-a.x,b.z-a.z);if(remaining<=length){const t=remaining/length,x=a.x+(b.x-a.x)*t-p.x,z=a.z+(b.z-a.z)*t-p.z;r.node.position.x=(x*Math.cos(p.yaw)-z*Math.sin(p.yaw))/size;r.node.position.z=(x*Math.sin(p.yaw)+z*Math.cos(p.yaw))/size;r.node.rotation.y=wrapAngle(a.yaw+wrapAngle(b.yaw-a.yaw)*t-p.yaw);break;}remaining-=length;}}
    }
    else if(species==='woodlouse'){const a=(r.index-3)*.65*curl;r.node.position.z=r.z*(1-curl)-Math.sin(a)*.72*curl;r.node.position.y=r.y+(1-Math.cos(a))*.72*curl;r.node.rotation.x=-a;}
    else if(species==='silverfish'||species==='earwig'){r.node.position.x=flex*r.index*.1;r.node.rotation.y=flex;}
   }
   for(const f of feelers)for(let i=0;i<f.nodes.length;i++){const n=f.nodes[i],t=p.age/410+id*.7+i*.3; n.rotation.y=(i===0?(f.tail?Math.PI+f.side*.45:f.side*.48):f.side*.055)+(reduced?0:Math.sin(t)*.065);n.rotation.x=(f.tail?0:-.08)+(reduced?0:Math.sin(t*.7)*.045);if(i===2&&(species==='ant'||species==='weevil'))n.rotation.y+=f.side*.5;}
   const phase=(p.travel||0)/(size*anatomy.stride);
   for(const l of legs){Vector3.TransformCoordinatesToRef(l.hip,l.parent.computeWorldMatrix(true),temporary);const hip=temporary.clone(),neutral=l.neutral.clone();
    if(species==='millipede'){neutral.x+=l.parent.position.x;neutral.z+=l.parent.position.z-rings.find(r=>r.node===l.parent)!.z;}
    neutral.z+=(p.motion==='reverse'?-1:1)*anatomy.stride*.24;
    let tip=v();if(p.motion==='airborne'||curl>.15){l.foot.reset();tip=hip.add(v(l.side*.25,-.15,-.25));}
    else{const foot=l.foot.sample(p,neutral,size,p.moving?phase+legPhase(species,l.pair,l.side):0,p.age,reduced?.12:.24,l.reach);tip.set(foot.x,foot.y,foot.z);}
    const direction=tip.subtract(hip),distance=Math.max(.001,direction.length()),upperLength=l.reach*.6,lowerLength=l.reach*.7,along=(upperLength**2-lowerLength**2+distance**2)/(2*distance);direction.scaleInPlace(1/distance);
    const bend=v(l.side,species==='cricket'&&l.pair===2?.8:species==='house-spider'?.3:-.25,species==='cricket'&&l.pair===2?1:0);bend.subtractInPlace(direction.scale(Vector3.Dot(bend,direction))).normalize();const knee=hip.add(direction.scale(along)).add(bend.scale(Math.sqrt(Math.max(0,upperLength**2-along**2))));
    const ankle=Vector3.Lerp(knee,tip,.84);bone(l.upper,hip,knee);bone(l.lower,knee,ankle);bone(l.toe,ankle,tip);l.tip.copyFrom(tip);
   }
   cuticle.update();eyes.update();if(detail.mesh.isEnabled())detail.update();
  },diagnostics(){return {species,legs:legs.length,eyes:anatomy.eyes,antennae:anatomy.antennae,rings:rings.length,vertices:cuticle.vertices+eyes.vertices+detail.vertices,meshes:4,feet:legs.map(l=>({x:l.tip.x,y:l.tip.y,z:l.tip.z})),age:lastAge};},dispose(){if(disposed)return;disposed=true;root.dispose();skeleton.dispose();shade.dispose();live.delete(actor);}};
  live.add(actor);return actor;
 }
 return {create,dispose(){for(const actor of [...live])actor.dispose();shell.dispose();eye.dispose();fine.dispose();shadowMat.dispose();}};
}
export type PestActor=ReturnType<ReturnType<typeof createPestLibrary>['create']>;
