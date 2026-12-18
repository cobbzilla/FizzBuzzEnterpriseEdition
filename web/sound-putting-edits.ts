import type {RecordedEdit} from './sound-recordings.ts';
import type {SoundId} from './sound-catalog.ts';
export const puttingRecordedEdits:Partial<Record<SoundId,RecordedEdit>>={
 'golf-putt-soft':{layers:[{source:'golf-hit',start:2.28,length:.23}],note:'A lighter strike from the actual golf club / ball series at natural speed.'},
 'golf-putt-firm':{layers:[{source:'golf-hit',start:.89,length:.31}],note:'A stronger golf contact from a different strike, natural speed.'},
 'golf-roll-felt-loop':{layers:[{source:'golf-roll',start:3,length:1.2,lowpassHz:650}],note:'A single rolling marble, softened for felt Foley. The source surface is wood, not felt.'},
 'golf-roll-wood-loop':{layers:[{source:'golf-roll',start:5.1,length:1.4}],note:'Actual hard ball rolling on a wooden floor; crossfaded loop, natural speed.'},
 'golf-impact-wood':{layers:[{source:'golf-hit',start:7.4,length:.2,gain:.6},{source:'drawer-open',start:.9,length:.17,at:.02,gain:.4}],note:'Recorded golf contact plus a wooden drawer stop, used as ball/wood Foley.'},
 'golf-impact-metal':{layers:[{source:'golf-hit',start:9.2,length:.14},{source:'pest-glass',start:.15,length:.3,at:.025,gain:.3}],note:'Golf contact and glass resonance used as a small metal-obstacle Foley; not a field recording of metal.'},
 'golf-impact-rubber':{layers:[{source:'golf-hit',start:2.28,length:.16,lowpassHz:1300},{source:'pest-cork',start:1.405,length:.19,at:.04,gain:.4}],note:'Softened real ball strike and cork pop for rubber contact.'},
 'golf-sand-settle':{layers:[{source:'pest-cloth',start:.72,length:.3,lowpassHz:2400}],note:'A short physical cloth scrape used as sand-settling Foley.'},
 'golf-cup-drop':{layers:[{source:'golf-cup',start:.36,length:.84}],note:'Actual golf ball dropping into a hole, recorded from one metre away.'},
 'golf-ball-return':{layers:[{source:'drawer-open',start:.8,length:.22},{source:'golf-cup',start:.48,length:.23,at:.24}],note:'Recorded wood mechanism followed by the golf ball settling in a return tray.'},
 'golf-applause':{layers:[{source:'golf-clap',start:2.3,length:1.79}],note:'A short excerpt of a real small, awkwardly polite audience; no crowd synthesis.'},
 'golf-impact-chair-caster':{layers:[{source:'rolling-chair',start:9.7,length:.28},{source:'golf-hit',start:2.28,length:.15,at:.12,gain:.7}],note:'Actual caster rattle plus golf-ball contact, layered for the collision.'},
 'golf-impact-shoe':{layers:[{source:'pest-cloth',start:4.7,length:.17,gain:.5},{source:'golf-hit',start:2.28,length:.19,at:.08}],note:'Recorded cloth scuff and light golf contact used as shoe/ball Foley.'},
 'golf-roomba-ball-ingestion':{layers:[{source:'golf-cup',start:.4,length:.62},{source:'pest-rattle',start:4.22,length:.47,at:.32,gain:.6},{source:'robot-vacuum',start:40,length:.45,at:.15,gain:.08}],note:'Golf-ball clatter, toy-bin rattle and an actual Roomba motor. A comic composite, not a real golf-ball vacuum experiment.'},
 'golf-hole-in-none':{layers:[{source:'pest-spring',start:.25,length:.42,gain:.6},{source:'golf-clap',start:4.15,length:.95,at:.28}],note:'A real spring twang followed by sheepish claps; first-time trophy only.'}
};
