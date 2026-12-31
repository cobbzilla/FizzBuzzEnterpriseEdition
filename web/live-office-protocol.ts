import type {TractionSaved,TractionDelta,TractionEvent} from './office-traction-model.ts';
import type {LiveDiscoveries} from './live-office-discoveries.ts';
import type {RuntimeConfig,RuntimeReply} from './contracts.ts';
import type {ExecutionPacket,Folio} from './execution-packet.ts';
import type {OfficeCue} from './office-supervision-model.ts';
import type {HeistSnapshot,HeistRecord,HeistCompanion} from './office-heist-model.ts';
import type {FlightSnapshot,FlightRecord} from './office-flight-model.ts';
import type {RaceSnapshot,RaceRecord} from './office-race-model.ts';
import type {EstateLayout} from './office-layout.ts';
import type {RelocationSnapshot} from './office-relocation-model.ts';
import type {OfficeDesign} from './office-design-model.ts';
import type {ScoringState} from './scoring-service.ts';
import type {PointsEvent} from './scoring-feedback.ts';
import type {Discovery} from './discovery-model.ts';
import type {PresentationPolicy} from './demo-workspace-model.ts';
import type {Usage} from './telemetry.ts';
import type {CustodialSnapshot} from './office-custodial-model.ts';
import type {GolfAction,GolfSnapshot} from './office-putting-model.ts';

import type {FelineSnapshot} from './office-feline-model.ts';
import type {FelineMess,MessDelta} from './office-feline-floor.ts';

export const liveOfficeProtocol=1;
export interface LiveOfficePolicy extends PresentationPolicy {runtime:string;engine:string}
export interface LiveOfficeSnapshot {
 protocol:1;session:string;sequence:number;run?:string;mandate:string;through:string;
 status:'idle'|'requesting'|'running'|'completed'|'stopped'|'interrupted'|'failed';paused:boolean;policy:LiveOfficePolicy;
 fired?:{acknowledged:boolean};cue?:OfficeCue;stepIndex:number;stepCount:number;observed:number;error?:string;
 tractionEvents?:readonly TractionEvent[];heist?:HeistSnapshot;flight?:FlightSnapshot;race?:RaceSnapshot;custodial?:CustodialSnapshot;putting?:GolfSnapshot;feline?:FelineSnapshot;
 heistRecords:readonly HeistRecord[];flightRecords:readonly FlightRecord[];raceRecords:readonly RaceRecord[];
 layout:EstateLayout;relocation?:RelocationSnapshot;design?:OfficeDesign;
}
export type LiveOfficeAction=
 |{kind:'putting';action:GolfAction}
 |{kind:'feline-spray';round:string}|{kind:'feline-target'}
 |{kind:'start';mandate:string;policy:LiveOfficePolicy;layout:EstateLayout;design:OfficeDesign}
 |{kind:'acknowledge-fired'}
 |{kind:'pause';value:boolean}|{kind:'stop'}|{kind:'reveal'}|{kind:'step'}
 |{kind:'custodial-polish';drive:number;value:boolean}
 |{kind:'custodial-start'}|{kind:'custodial-end';drive:number}
 |{kind:'custodial-input';drive:number;forward:number;turn:number;active:boolean}
 |{kind:'policy';policy:Partial<LiveOfficePolicy>}
 |{kind:'heist-rehearsal';actors:readonly HeistCompanion[]}
 |{kind:'incident';model:'heist'|'flight'|'race';incident:number;method:string;args:unknown[]}
 |{kind:'estate';method:'request'|'finish'|'cancel'|'reorganize'}
 |{kind:'design';design:OfficeDesign;editing:boolean}
 |{kind:'inspect';category:'biography'|'evidence'|'department'|'curiosity';identity:string};
export interface LiveOfficeCommand {id:string;session:string;run?:string;action:LiveOfficeAction}
export type LiveOfficeEvent=
 |{kind:'traction';delta:TractionDelta}
 |{kind:'feline-messes';delta:MessDelta}
 |{kind:'usage';detail:Usage}
 |{kind:'discoveries';state:LiveDiscoveries}
 |{kind:'snapshot';snapshot:LiveOfficeSnapshot}
 |{kind:'score';state:ScoringState;points:PointsEvent[];pending:string}
 |{kind:'packet';run:string;packet:ExecutionPacket;headers:Record<string,string>;latency:number}
 |{kind:'disclosed';run:string;folios:Folio[];finds:Discovery[]}
 |{kind:'joined';traction?:TractionSaved;messes?:FelineMess[];snapshot:LiveOfficeSnapshot;score:ScoringState;pending:string;discoveries:LiveDiscoveries;folios:Folio[];finds:Discovery[];packet?:ExecutionPacket;headers:Record<string,string>}
 |{kind:'presenter';audio:boolean;publisher:boolean}
 |{kind:'rejected';id:string;reason:string};
export type LiveOfficeMessage=
 |{kind:'connect';id:string;protocol:number;config:RuntimeConfig;scope:string;session?:string;legacy:Record<string,string>}
 |{kind:'request';id:string;path:string;method?:string;headers?:Record<string,string>;proclamation?:boolean}
 |{kind:'command';command:LiveOfficeCommand}
 |{kind:'presence';visible:boolean;eligible:boolean;focused:boolean;presenting:boolean}
 |{kind:'ack';sequence:number}
 |{kind:'detach'};
export type LiveOfficeReply=LiveOfficeEvent|{kind:'hello';instance:string}|{kind:'ready';id:string;session:string;view?:string;notice?:string}|{kind:'reply';id:string;result?:RuntimeReply;error?:string};
