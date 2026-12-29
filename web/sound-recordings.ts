import {tractionRecordedEdits} from './sound-traction-edits.ts';
import {felineRecordingSources} from './sound-feline-sources.ts';
import {felineRecordedEdits} from './sound-feline-edits.ts';
import {puttingRecordingSources} from './sound-putting-sources.ts';
import {puttingRecordedEdits} from './sound-putting-edits.ts';
import type {SoundId} from './sound-catalog.ts';
import {custodialRecordingSources} from './sound-custodial-sources.ts';
import {custodialRecordedEdits} from './sound-custodial-edits.ts';

/** Real recordings, dedicated to the public domain by their creators. */
export const recordingSources = {
 ...custodialRecordingSources,...puttingRecordingSources,...felineRecordingSources,
 'rolling-chair': {title:'ROLLING CHAIR.wav',author:'slugore',url:'https://freesound.org/people/slugore/sounds/94640/'},
 'airliner-approach': {title:'airliner_approach_1.aif',author:'Heigh-hoo',url:'https://freesound.org/people/Heigh-hoo/sounds/51490/'},
 'airliner-takeoff': {title:'Embraer 175: Take off and climb (more engine)',author:'flood-mix',url:'https://freesound.org/people/flood-mix/sounds/504723/'},
 'electric-fan': {title:'Electric fan #1',author:'Joseph SARDIN',url:'https://bigsoundbank.com/electric-fan-1-s0078.html'},
 'laser-printer': {title:'Laser printer start',author:'Joseph SARDIN',url:'https://bigsoundbank.com/laser-printer-start-s0394.html'},
 'chair-on-tile': {title:'Chair',author:'Joseph SARDIN',url:'https://bigsoundbank.com/chair-s0666.html'},
 'typewriter-typing': {title:'Typewriter #1',author:'Joseph SARDIN',url:'https://bigsoundbank.com/typewriter-s1065.html'},
 'drawer-open': {title:'Wooden drawer, opening',author:'Joseph SARDIN',url:'https://bigsoundbank.com/wooden-drawer-opening-s1499.html'},
 'drawer-close': {title:'Wooden drawer, closing',author:'Joseph SARDIN',url:'https://bigsoundbank.com/wooden-drawer-closing-s1500.html'},
 'typewriter-key': {title:'Typewriter, Key',author:'Joseph SARDIN',url:'https://bigsoundbank.com/typewriter-key-s2842.html'},
} as const;
export type RecordingId = keyof typeof recordingSources;
export const recordingLicense={name:'CC0 1.0',url:'https://creativecommons.org/publicdomain/zero/1.0/'} as const;
export interface RecordedLayer {
 source:RecordingId;
 /** Seconds relative to the pinned source excerpt, not the full online recording. */
 start:number; length:number; at?:number; rate?:number; gain?:number; lowpassHz?:number;
}
export interface RecordedEdit {layers:readonly RecordedLayer[];note:string}

/** Edits preserve the recorded motion and timbre. No generated noise or oscillators. */
export const recordedEdits:Partial<Record<SoundId,RecordedEdit>>={
 ...tractionRecordedEdits,...custodialRecordedEdits,...puttingRecordedEdits,...felineRecordedEdits,
 'flight-launch':{layers:[{source:'airliner-takeoff',start:1.1,length:2.8}],note:'Actual Embraer engine accelerating; natural pitch and speed.'},
 'flight-glide-loop':{layers:[{source:'airliner-approach',start:4,length:4}],note:'Exterior airliner engine; crossfaded loop at natural speed.'},
 'flight-holding-loop':{layers:[{source:'airliner-takeoff',start:7.5,length:4.8}],note:'Steady cabin engine from the climb; crossfaded loop at natural speed.'},
 'flight-land':{layers:[{source:'airliner-approach',start:9.7,length:2.2}],note:'Receding aircraft pass-by, used for arrival; this is not a recorded touchdown.'},
 'flight-fan-turn':{layers:[{source:'typewriter-key',start:.14,length:.11,gain:.15},{source:'electric-fan',start:.2,length:.6,at:.04,gain:12}],note:'Recorded switch-like key click followed by a real fan motor.'},
 'flight-gust':{layers:[{source:'electric-fan',start:1.4,length:.65}],note:'Short excerpt of a real electric fan at natural pitch.'},
 'race-grid-assembly':{layers:[{source:'rolling-chair',start:4.2,length:1}],note:'Caster movement and floor knocks from the rolling-chair recording.'},
 'race-casters-loop':{layers:[{source:'rolling-chair',start:3,length:4}],note:'Actual plastic casters over concrete grit; crossfaded loop, natural speed.'},
 'race-corner-squeak':{layers:[{source:'chair-on-tile',start:.5,length:.7}],note:'Recorded chair friction on tile, used for the corner scrape.'},
 'race-handoff-rolling':{layers:[{source:'rolling-chair',start:9.7,length:.55}],note:'A short caster rattle and floor-joint knock.'},
 'race-handoff-stamp':{layers:[{source:'rolling-chair',start:9.8,length:.2,gain:.4},{source:'drawer-close',start:.92,length:.19,at:.22,rate:.82,lowpassHz:1400}],note:'Recorded wheel stop and a wooden closure impact used as stamp Foley.'},
 'relocation-furniture-slide':{layers:[{source:'chair-on-tile',start:5.8,length:1.2}],note:'Real chair dragged across a tiled floor.'},
 'prop-chair-squeak':{layers:[{source:'chair-on-tile',start:7.8,length:.8}],note:'A different movement in the chair-on-tile recording.'},
 'printer-line':{layers:[{source:'laser-printer',start:7.1,length:1.1}],note:'Epson laser-printer mechanism; natural pitch and speed.'},
 'prop-ticket-dispenser':{layers:[{source:'laser-printer',start:1.7,length:.8}],note:'Recorded printer feed mechanism used for the ticket dispenser.'},
 'glyph-requisition':{layers:[{source:'typewriter-typing',start:2.1,length:.7}],note:'Actual mechanical typing with its original uneven rhythm.'},
 'output-number':{layers:[{source:'typewriter-key',start:.145,length:.14}],note:'Recorded Hermes Precisa 305 key strike.'},
 'ui-button-click':{layers:[{source:'typewriter-key',start:.145,length:.12}],note:'Shortened recording of a mechanical key.'},
 'ui-copy-confirmed':{layers:[{source:'typewriter-key',start:.145,length:.22,rate:.92}],note:'Mechanical key and its return; slightly slowed.'},
 'prop-drawer-open':{layers:[{source:'drawer-open',start:.05,length:.95}],note:'Actual wooden drawer opening, including its end-stop clunk.'},
 'mandate-stopped':{layers:[{source:'drawer-close',start:.22,length:.95}],note:'Actual wooden drawer closing, including the final thud.'},
 'audit-filed':{layers:[{source:'drawer-close',start:.8,length:.35}],note:'The final travel and latch of the recorded wooden drawer.'},
 'approval-stamp':{layers:[{source:'drawer-close',start:.92,length:.19,rate:.82,lowpassHz:1400}],note:'Recorded wooden closure thud, slowed and darkened for stamp Foley.'},
 'rejection-stamp':{layers:[{source:'drawer-close',start:.92,length:.17,rate:.9,lowpassHz:1400},{source:'drawer-close',start:.92,length:.19,at:.21,rate:.82,lowpassHz:1400}],note:'Two edits of a recorded wooden impact, used as impatient stamp Foley.'},
 'notary-seal':{layers:[{source:'typewriter-key',start:.145,length:.15,gain:.16},{source:'drawer-close',start:.92,length:.19,at:.14,rate:.75,lowpassHz:1100}],note:'Recorded mechanical click and weighted wooden impact, used as seal-press Foley.'},
 'heist-stamp-returned':{layers:[{source:'drawer-close',start:.91,length:.22,rate:.9,lowpassHz:1800}],note:'A recorded wooden impact used for the stamp being set down.'},
};
