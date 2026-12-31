import {CameraFollowModel,type CameraSubject} from './office-camera-follow-model.ts';
import {OfficeCameraOrbit} from './office-camera-controls.ts';
import {officeFeline} from './office-feline.ts';
import {officeFlight} from './office-flight.ts';
import {officeRace} from './office-race.ts';
import {officeCustodial} from './office-custodial.ts';
import {officePutting} from './office-putting.ts';
import {officeDesign} from './office-design.ts';
import {officeEstate} from './office-estate.ts';
import {liveOffice} from './office-live-state.ts';

const model=new CameraFollowModel();
function refresh(){
 const lock=officeCustodial.driving?'roomba':officeDesign.editing?'decorating':officeEstate.moving?'relocation':undefined;
 if(model.update({session:liveOffice.snapshot?.session,cat:officeFeline.snapshot?.cat?.visit,flight:officeFlight.snapshot?.id,race:officeRace.snapshot?.id},lock,!officePutting.playing))document.dispatchEvent(new CustomEvent('office-camera-follow-change',{detail:{automatic:true}}));
 return model;
}
export const officeCameraFollow={
 orbit:new OfficeCameraOrbit(),
 get model(){return refresh();},
 get selected(){return this.model.selected;},
 choose(subject:CameraSubject){if(!this.model.choose(subject))return false;if(subject.kind==='free')this.orbit.beginFree();document.dispatchEvent(new Event('office-camera-follow-change'));return true;}
};
for(const source of [officeFeline,officeFlight,officeRace])source.subscribe(refresh);
