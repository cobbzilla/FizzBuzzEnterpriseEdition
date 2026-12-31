import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {Color3} from '@babylonjs/core/Maths/math.color';
import {BoundingInfo} from '@babylonjs/core/Culling/boundingInfo';
import type {Material} from '@babylonjs/core/Materials/material';
import type {Scene} from '@babylonjs/core/scene';

type Part={node:TransformNode;start:number;positions:number[];normals:number[]};
/** Articulated parts share a single vertex-colored draw per surface, not a draw per leg/hair. */
export class PestGeometry {
 readonly mesh:Mesh;private parts:Part[]=[];private indices:number[]=[];private colors:number[]=[];private positions:number[]=[];private normals:number[]=[];
 private point=new Vector3();private normal=new Vector3();
 constructor(name:string,scene:Scene,root:TransformNode,material:Material){this.mesh=new Mesh(name,scene);this.mesh.parent=root;this.mesh.material=material;this.mesh.isPickable=false;}
 ellipsoid(node:TransformNode,center:Vector3,scale:Vector3,color:string,longitude=10,latitude=6){
  const positions:number[]=[],normals:number[]=[],indices:number[]=[];
  for(let j=0;j<=latitude;j++)for(let i=0;i<=longitude;i++){const a=i/longitude*Math.PI*2,b=j/latitude*Math.PI,x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a);positions.push(center.x+x*scale.x,center.y+y*scale.y,center.z+z*scale.z);const n=new Vector3(x/scale.x,y/scale.y,z/scale.z).normalize();normals.push(n.x,n.y,n.z);}
  for(let j=0;j<latitude;j++)for(let i=0;i<longitude;i++){const a=j*(longitude+1)+i,b=a+longitude+1;indices.push(a,b,a+1,a+1,b,b+1);}
  this.add(node,positions,normals,indices,color);
 }
 tube(node:TransformNode,path:Vector3[],radius:number,color:string,endRadius=radius*.35,sides=5){
  const positions:number[]=[],normals:number[]=[],indices:number[]=[];
  for(let j=0;j<path.length;j++){const direction=path[Math.min(j+1,path.length-1)].subtract(path[Math.max(0,j-1)]).normalize(),u=Vector3.Cross(direction,Math.abs(direction.y)<.9?Vector3.Up():Vector3.Right()).normalize(),v=Vector3.Cross(direction,u).normalize(),r=radius+(endRadius-radius)*j/(path.length-1);
   for(let i=0;i<sides;i++){const angle=i/sides*Math.PI*2,n=u.scale(Math.cos(angle)).add(v.scale(Math.sin(angle))),p=path[j].add(n.scale(r));positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);}
  }
  for(let j=0;j<path.length-1;j++)for(let i=0;i<sides;i++){const a=j*sides+i,b=j*sides+(i+1)%sides,c=a+sides,d=b+sides;indices.push(a,c,b,b,c,d);}
  this.add(node,positions,normals,indices,color);
 }
 private add(node:TransformNode,positions:number[],normals:number[],indices:number[],color:string){const offset=this.positions.length/3,c=Color3.FromHexString(color);this.parts.push({node,start:this.positions.length,positions,normals});this.positions.push(...positions);this.normals.push(...normals);this.indices.push(...indices.map(i=>i+offset));for(let i=0;i<positions.length;i+=3)this.colors.push(c.r,c.g,c.b,1);}
 seal(){if(!this.positions.length)return;const data=new VertexData();data.positions=this.positions;data.normals=this.normals;data.colors=this.colors;data.indices=this.indices;data.applyToMesh(this.mesh,true);this.mesh.setBoundingInfo(new BoundingInfo(new Vector3(-5,-2,-5),new Vector3(5,5,5)));}
 update(){for(const p of this.parts){const m=p.node.computeWorldMatrix(true);for(let i=0;i<p.positions.length;i+=3){this.point.set(p.positions[i],p.positions[i+1],p.positions[i+2]);Vector3.TransformCoordinatesToRef(this.point,m,this.point);this.positions[p.start+i]=this.point.x;this.positions[p.start+i+1]=this.point.y;this.positions[p.start+i+2]=this.point.z;this.normal.set(p.normals[i],p.normals[i+1],p.normals[i+2]);Vector3.TransformNormalToRef(this.normal,m,this.normal);this.normal.normalize();this.normals[p.start+i]=this.normal.x;this.normals[p.start+i+1]=this.normal.y;this.normals[p.start+i+2]=this.normal.z;}}
  this.mesh.updateVerticesData(VertexBuffer.PositionKind,this.positions,false,false);this.mesh.updateVerticesData(VertexBuffer.NormalKind,this.normals,false,false);
 }
 get vertices(){return this.positions.length/3;}
 dispose(){this.mesh.dispose();}
}
