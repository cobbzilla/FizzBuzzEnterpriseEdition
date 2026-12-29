import type {RecordedEdit} from './sound-recordings.ts';
import type {SoundId} from './sound-catalog.ts';
/** All source waveforms are pinned CC0 recordings. These are explicit Foley substitutions. */
export const tractionRecordedEdits:Partial<Record<SoundId,RecordedEdit>>={
 'traction-pad-lower':{layers:[{source:'typewriter-key',start:.15,length:.1,gain:.4},{source:'pest-cloth',start:.72,length:.24,at:.11}],note:'Recorded mechanical key and cloth contact represent a buffing-pad latch lowering. Not a field recording of that attachment.'},
 'traction-pad-lift':{layers:[{source:'typewriter-key',start:.2,length:.07},{source:'drawer-open',start:.86,length:.17,at:.1,gain:.4}],note:'A different key contact and wooden mechanism, used for attachment release.'},
 'traction-polisher-loop':{layers:[{source:'robot-vacuum',start:63,length:2,gain:.32,lowpassHz:1700},{source:'pest-cloth',start:4.65,length:.32,at:.08,gain:.11},{source:'pest-cloth',start:.62,length:.4,at:.85,gain:.1},{source:'pest-cloth',start:6.7,length:.25,at:1.55,gain:.1}],note:'Real Roomba motor with low cloth-contact detail; a crossfaded Foley composite, replacing the motor loop while buffing rather than adding an audio voice.'},
 'traction-wheel-glide-01':{layers:[{source:'chair-on-tile',start:.66,length:.38,lowpassHz:2400}],note:'Short actual furniture friction on tile used as controlled wheel-slip Foley, natural speed.'},
 'traction-wheel-glide-02':{layers:[{source:'chair-on-tile',start:7.91,length:.44,lowpassHz:2100}],note:'Separate friction contact from the tile recording; not a pitch-shifted duplicate.'},
 'traction-wheel-grip-return':{layers:[{source:'rolling-chair',start:10.02,length:.21,lowpassHz:1400}],note:'Recorded caster contact used as a subdued grip-return cue.'},
 'traction-shoe-skid-01':{layers:[{source:'pest-cloth',start:.71,length:.25},{source:'drawer-close',start:1.01,length:.11,at:.25,gain:.25,lowpassHz:1200}],note:'Physical cloth scuff followed by a low wooden foot-like contact; shoe-skid Foley.'},
 'traction-shoe-skid-02':{layers:[{source:'pest-cloth',start:4.71,length:.28},{source:'drawer-open',start:.92,length:.1,at:.29,gain:.3,lowpassHz:1300}],note:'Separate cloth movement and wood contact; second shoe-skid Foley performance.'},
 'traction-cat-paw-scrabble-01':{layers:[{source:'pest-comb',start:.04,length:.07},{source:'typewriter-key',start:.17,length:.04,at:.08,gain:.2},{source:'pest-comb',start:.22,length:.08,at:.17,gain:.65},{source:'pest-cloth',start:.72,length:.1,at:.28,gain:.3}],note:'Irregular comb, key and cloth contacts represent small claws scrabbling for grip. No animal distress recording.'},
 'traction-cat-paw-scrabble-02':{layers:[{source:'pest-comb',start:.31,length:.08},{source:'pest-cloth',start:4.74,length:.09,at:.13,gain:.3},{source:'typewriter-key',start:.2,length:.05,at:.22,gain:.3},{source:'pest-comb',start:.51,length:.08,at:.33,gain:.7}],note:'A distinct four-contact comb/cloth/key rhythm, used as paw-scrabble Foley.'},
 'traction-golf-slick-roll':{layers:[{source:'golf-roll',start:6.02,length:.6}],note:'Actual marble rolling on wood at natural speed, used as a brief ball-on-polish contact cue.'}
};
