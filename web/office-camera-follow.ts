import {CameraFollowModel,type CameraSubject} from './office-camera-follow-model.ts';
import {OfficeCameraOrbit} from './office-camera-controls.ts';
import {officeFeline} from './office-feline.ts';
import {officeFlight} from './office-flight.ts';
import {officeRace} from './office-race.ts';
import {liveOffice} from './office-live-state.ts';

const model=new CameraFollowModel();
export const officeCameraFollow={
 orbit:new OfficeCameraOrbit(),
 get model(){model.update({session:liveOffice.snapshot?.session,cat:officeFeline.snapshot?.cat?.visit,flight:officeFlight.snapshot?.id,race:officeRace.snapshot?.id});return model;},
 get selected(){return this.model.selected;},
 choose(subject:CameraSubject){if(!this.model.choose(subject))return false;document.dispatchEvent(new Event('office-camera-follow-change'));return true;}
};
