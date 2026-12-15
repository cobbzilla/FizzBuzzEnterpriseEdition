import type {RecordedEdit,RecordedLayer,RecordingId} from './sound-recordings.ts';
import type {SoundId} from './sound-catalog.ts';
import type {PestId} from './office-custodial-model.ts';
const cut=(source:RecordingId,start:number,length:number,at=0,gain=1,lowpassHz?:number):RecordedLayer=>({source,start,length,at,gain,...(lowpassHz?{lowpassHz}:{})});
const taps=(source:RecordingId,start:number,length:number,times:number[],gain=1)=>times.map((at,i)=>cut(source,start+i*.007,length,at,gain*(i%2?.7:1)));
const designs:readonly [PestId,RecordedLayer[],RecordedLayer[],RecordedLayer[],string][]=[
 ['cockroach',[cut('pest-ratchet',3.08,.13),cut('drawer-close',.96,.09,.13,.5)],[cut('pest-paper',.62,.17),cut('pest-paper',1.02,.16,.25),cut('pest-paper',1.48,.12,.54),cut('pest-paper',.88,.1,.8)],[cut('drawer-close',.92,.18,0,1,1600),cut('pest-rattle',4.22,.23,.22,.65)],'Dry mechanism clack, irregular paper scuttle, wooden intake thud and bin rattle.'],
 ['ant',[cut('typewriter-key',.16,.05),cut('typewriter-key',.19,.04,.12,.4)],[...taps('typewriter-key',.17,.025,[0,.09,.2,.32,.46,.6,.73,.88],.45)],[cut('pest-mouth',.25,.22),cut('pest-cork',1.41,.10,.27,.15)],'Tiny mechanical ticks in an eight-footfall rhythm, ending with recorded mouth Foley.'],
 ['house-spider',[cut('pest-spring',.25,.4,0,.7)],[...taps('pest-mouth',.88,.045,[0,.17,.25,.55,.65],.6),cut('pest-cloth',.51,.08,.83,.5)],[cut('pest-mouth',1.81,.25),cut('pest-spring',7.55,.22,.23,.35)],'Real spring twang, uneven mouth/cloth taps and a springy suction-like mouth sound.'],
 ['house-centipede',[cut('pest-ratchet',.88,.4)],[cut('pest-ratchet',2.7,.93,0,.8)],[cut('pest-zipper',.01,.53)],'Recorded ratchet flourish and many-legged rattle, with a real zipper capture.'],
 ['cricket',[cut('pest-cricket',1.55,.43)],[cut('typewriter-key',.15,.09),cut('typewriter-key',.18,.06,.4,.65),cut('pest-cricket',4.25,.18,.69,.2)],[cut('pest-cricket',5.2,.25),cut('pest-mouth',.9,.18,.28)],'Actual field-cricket chirps, separated takeoff/landing taps, then chirp and mouth pop.'],
 ['silverfish',[cut('pest-foil',1.86,.25)],[cut('pest-foil',5.23,.2),cut('pest-foil',6.08,.18,.33),cut('pest-foil',6.3,.16,.72)],[cut('pest-zipper',.31,.24),cut('pest-foil',3.5,.18,.3,.4)],'Recorded foil flicks and skitters, ending with a short zipper and foil slide.'],
 ['earwig',[cut('pest-comb',.04,.08),cut('pest-comb',.21,.08,.17)],[...taps('pest-ratchet',1.01,.06,[0,.24,.49,.8]),cut('pest-cloth',4.7,.12,.59,.3)],[cut('typewriter-key',.16,.09),cut('typewriter-key',.2,.08,.15,.7),cut('drawer-close',1.01,.13,.3,.55)],'Paired comb snaps, ratchet feet with cloth contact, and a double click-clunk.'],
 ['woodlouse',[cut('drawer-open',.87,.2,0,.8,1800)],[cut('pest-rattle',.54,.3,0,.7,1300),cut('pest-rattle',.92,.3,.5,.5,1300)],[cut('pest-glass',.15,.3,0,1,2200),cut('drawer-close',1.04,.09,.33,.15)],'Wooden contact, a soft rolling rattle, and a rounded glass tock.'],
 ['carpet-beetle',[cut('pest-cork',.005,.17,0,.6,2200)],[cut('pest-cloth',.72,.28),cut('pest-cloth',4.72,.24,.43),cut('pest-cloth',6.77,.18,.75)],[cut('pest-mouth',1.33,.22,0,1,1500),cut('pest-paper',1.2,.13,.29,.2)],'A cork click, actual cloth scrabbling, and a hollow mouth-Foley bop.'],
 ['millipede',[cut('pest-comb',.01,.43)],[cut('pest-comb',.13,.8,0,.8,1900)],[cut('pest-rattle',4.26,.5,0,1,2600)],'A real comb flutter and rolling teeth, followed by a tumbling toy rattle.'],
 ['weevil',[cut('drawer-close',.94,.13,0,1,2500),cut('pest-glass',3.19,.05,.22,.12)],[...taps('drawer-open',.91,.04,[0,.13,.39,.7,.83],.7)],[cut('pest-cork',1.405,.21,0,1,1800),cut('pest-mouth',1.4,.15,.29,.35)],'A wooden knock, five stuttering clops, and a real cork plop with mouth resonance.'],
 ['stink-bug',[cut('pest-paper',1.02,.27),cut('pest-rattle',.1,.12,.28,.4)],[cut('pest-paper',1.52,.19),cut('pest-paper',.7,.22,.36),cut('pest-comb',.6,.14,.75,.45)],[cut('pest-mouth',3.06,.48,0,1,1800)],'Dry paper-and-rattle wings, papery shuffle, and a comic recorded mouth gulp.'],
];
export const custodialRecordedEdits:Partial<Record<SoundId,RecordedEdit>>={
 'robot-start':{layers:[cut('robot-vacuum',5.3,2.4)],note:'Actual Roomba i7 motor engaging at natural speed; mechanical source for the classic-looking robot.'},
 'robot-idle-loop':{layers:[cut('robot-vacuum',30,2,0,1,1800)],note:'Subdued real vacuum bed; crossfaded loop.'},
 'robot-hardfloor-loop':{layers:[cut('robot-vacuum',73,3)],note:'Recorded running Roomba motor and brush at natural speed.'},
 'robot-carpet-loop':{layers:[cut('robot-vacuum',105,3,0,1,1400)],note:'A separate recorded pass, softened for carpet; the source does not identify its floor surface.'},
 'robot-turn':{layers:[cut('pest-ratchet',4.23,.28,0,.4),cut('robot-vacuum',40,.3,.03,.7)],note:'Recorded short mechanism adjustment layered with real Roomba motor.'},
 'robot-bumper':{layers:[cut('drawer-close',.95,.22,0,1,1000)],note:'A soft wooden impact used as bumper Foley, not a recorded Roomba collision.'},
 'robot-debris-pickup':{layers:[cut('pest-paper',.96,.28)],note:'A recorded paper crackle used for the brush collecting a scrap.'},
 'robot-wind-down':{layers:[cut('robot-vacuum',156,2)],note:'The actual end of the vacuum run and motor spin-down.'},
 'robot-dock':{layers:[cut('drawer-open',.9,.18,0,.8,1700),cut('typewriter-key',.18,.13,.23,.3)],note:'Gentle mechanical seating Foley assembled from two recorded contacts.'},
 'robot-stop':{layers:[cut('robot-vacuum',156.65,.65)],note:'The final recorded release of the Roomba motor.'},
};
for(const [id,spawn,move,capture,note]of designs){custodialRecordedEdits[`pest-${id}-spawn`]={layers:spawn,note};custodialRecordedEdits[`pest-${id}-move-loop`]={layers:move,note};custodialRecordedEdits[`pest-${id}-capture`]={layers:capture,note};}
