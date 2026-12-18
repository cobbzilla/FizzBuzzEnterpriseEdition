import {pestCatalog,type PestId} from './office-custodial-model.ts';

const titles:Record<PestId,string>={cockroach:'Cockroach Offboarding',ant:'Antitrust Division','house-spider':'Web Services Terminated','house-centipede':'Headcount Reduction',cricket:'Silence Compliance',silverfish:'Archive Protection',earwig:'Listening Device Confiscated',woodlouse:'Pillbug Reassignment','carpet-beetle':'Textile Audit Closed',millipede:'Thousand-Step Exit',weevil:'The Weevil Has Left the Building','stink-bug':'Odor Complaint Resolved'};
export const pestBadgeId=(species:PestId)=>'pest-'+species;
export const pestBadgeRules=[...pestCatalog.map(p=>({id:pestBadgeId(p.id),title:titles[p.id],counter:'pest:'+p.id,target:'1',repeat:false,description:'Capture a '+p.name.toLowerCase()+' while driving the Roomba. Practice counts. Recognition only.'})),{id:'pestTen',title:'Tenured Exterminator',counter:'pestTen',target:'1',repeat:false,description:'Capture at least ten pests in one Roomba drive. Practice counts. Recognition only.'}];
/** Distinct silhouettes, using the same segment and leg counts as the floor actors. */
export function pestBadgeArt(species:PestId){
 const p=pestCatalog.find(p=>p.id===species)!,long=p.legs>8,segments=long?6:species==='ant'?3:2;
 const body=Array.from({length:segments},(_,i)=>`<ellipse cx="32" cy="${20+i*(long?4:10)}" rx="${long?5:8}" ry="${long?5:8}"/>`).join('');
 const legs=Array.from({length:Math.min(7,p.legs/2)},(_,i)=>{const y=21+i*(long?3:8);return `<path d="M26 ${y}l-9 -4-5 5m26-1 9-4 5 5"/>`;}).join('');
 const details:Record<PestId,string>={cockroach:'<path d="M27 26l5 15 5-15M32 23v19"/>',ant:'<path d="M25 30h14"/>','house-spider':'<circle cx="29" cy="19" r="1"/><circle cx="35" cy="19" r="1"/>','house-centipede':'<path d="m27 43-6 5m16-5 6 5"/>',cricket:'<path d="m25 30-9 12 8 5m15-17 9 12-8 5"/>',silverfish:'<path d="M32 39v12m-4-13-6 12m14-12 6 12"/>',earwig:'<path d="M27 37c-9 13 5 15 3 7m7-7c9 13-5 15-3 7"/>',woodlouse:'<path d="M24 27h16m-16 5h16m-14 5h12"/>','carpet-beetle':'<circle cx="28" cy="28" r="2"/><circle cx="36" cy="32" r="2"/><circle cx="29" cy="36" r="2"/>',millipede:'<path d="M29 22h6m-6 4h6m-6 4h6m-6 4h6m-6 4h6m-6 4h6"/>',weevil:'<path d="M32 14V5m-3 3h6"/>','stink-bug':'<path d="m23 25 9-5 9 5-3 13-6 6-6-6z"/>'};
 return '<circle cx="32" cy="32" r="29"/>'+body+legs+(species!=='house-spider'?'<path d="M29 15l-7-7m13 7 7-7"/>':'')+details[species]+'<path d="m23 53 6 5 13-12"/>';
}
export const pestBadgeArtwork:Record<string,string>=Object.fromEntries(pestCatalog.map(p=>[pestBadgeId(p.id),pestBadgeArt(p.id)]));
pestBadgeArtwork.pestTen='<path d="M13 8h38v25c0 25-38 25-38 0zM13 15H5v12c0 7 6 10 11 10m35-22h8v12c0 7-6 10-11 10M24 57h16M32 48v9M22 19v20m13-20h9v20h-9z"/>';
