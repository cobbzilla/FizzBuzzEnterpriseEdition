import {pestCatalog} from './office-custodial-model.ts';
export const custodialSoundDefinitions=[
 ['robot-start','custodial','Roomba starts: recorded motor engaging','wood',2.4],
 ['robot-idle-loop','custodial','Roomba waiting: subdued real vacuum motor','wood',2],
 ['robot-hardfloor-loop','custodial','Roomba on hard floor: recorded brush and motor','wood',3],
 ['robot-carpet-loop','custodial','Roomba on carpet: softened recorded motor and brush','wood',3],
 ['robot-turn','custodial','Roomba steering: short mechanical adjustment','wood',.35],
 ['robot-bumper','custodial','Roomba bumper: soft physical contact','wood',.25],
 ['robot-debris-pickup','custodial','Paper scrap enters the brush with a small crackle','wood',.3],
 ['robot-wind-down','custodial','Roomba parking: real motor winding down','wood',2],
 ['robot-dock','custodial','Roomba finishes parking: gentle mechanical seating','wood',.45],
 ['robot-stop','custodial','Roomba stops: recorded motor release','wood',.65],
 ...pestCatalog.flatMap(p=>[
  [`pest-${p.id}-spawn`,'custodial',`${p.name} appears: its own recorded Foley cue`,'wood',.45] as const,
  [`pest-${p.id}-move-loop`,'custodial',`${p.name} moves: a distinctive miniature foot rhythm`,'wood',1] as const,
  [`pest-${p.id}-capture`,'custodial',`${p.name} captured: a distinct comic collection sound`,'wood',.55] as const,
 ])
] as const;
export const custodialSoundFile=(id:string)=>id.startsWith('robot-')?`custodial/robot/${id}.wav`:`custodial/pests/${id.replace(/^pest-/,'').replace(/-(spawn|move-loop|capture)$/,'')}/${id.endsWith('-spawn')?'spawn':id.endsWith('-capture')?'capture':'move'}.wav`;
