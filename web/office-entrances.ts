import type {EstateLayout} from './office-layout.ts';

export type EntranceId='west'|'east'|'north'|'south';
export interface OfficeEntrance {id:EntranceId;x:number;z:number;yaw:number;inside:{x:number;z:number};outside:{x:number;z:number}}
/** Exterior corridor mouths, independent of department positions and rotations. */
export function officeEntrances(layout:EstateLayout):OfficeEntrance[]{
 const b=layout.bounds,x=b.minX+(b.maxX-b.minX)/layout.columns,z=b.minZ+(b.maxZ-b.minZ)/layout.rows;
 return ([['west',b.minX,z,Math.PI/2],['east',b.maxX,z,-Math.PI/2],['north',x,b.minZ,0],['south',x,b.maxZ,Math.PI]] as const).map(([id,x,z,yaw])=>({id,x,z,yaw,inside:{x:x+Math.sin(yaw)*.24,z:z+Math.cos(yaw)*.24},outside:{x:x-Math.sin(yaw)*.8,z:z-Math.cos(yaw)*.8}}));
}
