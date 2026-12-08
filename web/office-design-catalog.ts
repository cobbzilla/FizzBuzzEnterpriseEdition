import type {SoundId} from './sound-catalog.ts';

export const designCategories=['finish','carpet','poster','plant','object'] as const;
export type DesignCategory=typeof designCategories[number];
export type DecorationSlot='poster'|'plant'|'object';
export interface DesignItem {id:string;category:DesignCategory;name:string;description:string;colors:readonly string[];motif:string;action?:string;answer?:string;sound?:SoundId}
const item=(category:DesignCategory,id:string,name:string,description:string,colors:readonly string[],motif=id,action?:string,answer?:string,sound?:SoundId):DesignItem=>({category,id,name,description,colors,motif,action,answer,sound});
export const designCatalog:readonly DesignItem[]=[
 item('finish','peach','Procurement Peach','A warm welcome for a second, separately requisitioned z.',['#c5795d','#f2d4bb','#534034']),
 item('finish','sage','Institutional Sage','Calm has been adopted as a mandatory operating principle.',['#55745b','#d5dfc5','#354638']),
 item('finish','burgundy','Executive Burgundy','The furniture has acquired signing authority.',['#753c52','#dfc19d','#bd9445']),
 item('finish','yellow','Motivational Yellow','Every surface is very pleased about your deadline.',['#be8429','#f5df8f','#564327']),
 item('finish','blue','Archive Blue','The future is filed beside the former future.',['#42677d','#c3dce1','#354752']),
 item('finish','grey','Budget Freeze','Management has deferred the remaining wavelengths.',['#686d70','#d3d3ce','#45494a']),
 item('finish','mint','Compulsory Freshness','A refreshing change from the last refreshing change.',['#338878','#c4eadb','#315e55']),
 item('finish','violet','Visionary Violet','An expensive-looking commitment to an unspecified future.',['#77578c','#e2cfe8','#4f3b58']),
 item('carpet','swirl','Conference Hotel Swirl','An original looping pattern designed to conceal strategic uncertainty.',['#863f51','#ebc986','#324f69']),
 item('carpet','grid','Quarterly Grid','Every square has a measurable target.',['#415865','#d2bc87','#71918c']),
 item('carpet','green','Executive Putting Green','A hole in the strategy has become an amenity.',['#427b4c','#95b269','#eee2bb']),
 item('carpet','runner','Permanent Temporary Runner','Temporary boundaries renewed until further permanence.',['#b29067','#653e36','#e7d5b2']),
 item('carpet','beige','Accountancy Beige','A subtle herringbone tribute to the approved minimum.',['#b8a88e','#ddcfb7','#8e806b']),
 item('carpet','marble','Marble of Questionable Provenance','Printed stone. Authentic confidence.',['#e4ded1','#a49686','#706d69']),
 ...([
  ['milestone','EVERY LINE A MILESTONE','mountain'],['alignment','ALIGNMENT IS A DIRECTION','arrows'],['template','PLEASE INNOVATE WITHIN THE TEMPLATE','grid'],['meeting','THIS MEETING HAS BEEN A ROOM','circles'],
  ['growth','GROWTH IS A DESK PLANT','leaf'],['urgent','URGENT IS A COLOUR','sun'],['synergy','TOGETHER WE CAN SCHEDULE MORE','circles'],['nothing','CERTIFIED TO CONTAIN NOTHING','frame'],
  ['temporary','PERMANENTLY READY FOR TEMPORARY CHANGE','arrows'],['potential','YOUR POTENTIAL REQUIRES A FORM','mountain'],['wellness','RELAX WITH GREATER URGENCY','sun'],['archive','REMEMBER TO FILE THIS MEMORY','grid']
 ] as const).map(([id,name,motif],index)=>item('poster',id,name,'An original departmental composition. The slogan has passed its own approval process.',[['#f4dcaf','#683d47'],['#dce7d1','#315447'],['#e8d4e9','#553c65']][index%3],motif,'Read the fine print','Facilities confirms that this message applies even when its meaning does not.','ui-paper-inspect')),
 item('plant','fern','Director of Photosynthesis','Six fronds, six direct reports.',['#426c48','#8bab63','#e2d6b9'],'fern','Request a growth forecast','The fern produces a new leaf. Management schedules a meeting to establish how it happened.','prop-whiteboard-scribble'),
 item('plant','cactus','Boundary-Setting Cactus','Maintains a clear stakeholder engagement perimeter.',['#59866a','#b9ce86','#c47a56'],'cactus','Offer constructive feedback','The cactus maintains its position. Human Resources records exemplary consistency.','ui-button-click'),
 item('plant','bonsai','Strategic Downsizing Bonsai','A deliberately small tree with an exceptionally large remit.',['#476941','#83674b','#445d6e'],'bonsai','Approve the next branch','The tree gains one branch. Two committees immediately claim oversight.','approval-stamp'),
 item('plant','plastic','Artificial Growth Initiative','Guaranteed evergreen projections.',['#4e9781','#b0dfac','#797979'],'plastic','Inspect its performance','The plant has achieved another quarter of exactly zero organic growth. Its forecast remains excellent.','prop-gavel-tap'),
 item('plant','vine','Scope Creep','It began as a modest request for one leaf.',['#4f774b','#9db75d','#b18e65'],'vine','Clarify the remit','A tendril reaches beyond the agreed scope. The amended scope now includes the tendril.','prop-drawer-open'),
 item('plant','flowers','Executive Bouquet','A cross-functional arrangement of individually accountable petals.',['#bd637e','#f3c763','#ece2c5'],'flowers','Convene the petals','The petals open in different directions. Leadership celebrates a diversity of alignment.','ui-panel-open'),
 item('object','duck','Executive Rubber Duck','An advisor with a documented listening strategy.',['#e4b43f','#d87939','#273e43'],'duck','Squeeze the executive duck','The duck nods. Its advisory opinion is to consider the implications of considering the implications.','heist-stamp-snatch'),
 item('object','stapler','Golden Stapler','A capital asset capable of joining two opinions.',['#bc9448','#e6cf83','#37464b'],'stapler','Staple an approval','An approval is attached to an otherwise empty sheet. The sheet is now substantially more accountable.','approval-stamp'),
 item('object','boardroom','Miniature Boardroom','A meeting small enough to fit inside the meeting about it.',['#896d50','#4a736b','#e6d8b8'],'boardroom','Rearrange the tiny chairs','The chairs convene another meeting to discuss the disruption caused by their previous meeting.','prop-chair-squeak'),
 item('object','button','Emergency Approval Button','For urgent authorizations of the authorization process.',['#ae4845','#e1c079','#465357'],'button','Press the emergency button','A request for permission to press this button has been printed. Please attach evidence that it was necessary.','prop-ticket-dispenser'),
 item('object','garden','Desk Sand Garden','Small grains working toward a larger absence of deliverables.',['#d8c196','#6e5943','#898c7d'],'garden','Rake the strategic sand','The sand is aligned. A single pebble has requested an exception.','prop-whiteboard-scribble'),
 item('object','trophy','Trophy for Modesty','A disproportionately large recognition of understated achievement.',['#c19b45','#f1d68d','#4d4139'],'trophy','Accept the modest distinction','The trophy rises slightly to ensure nobody overlooks your humility.','prop-gavel-tap'),
 item('object','cradle','Executive Consequence Machine','A pendulum-powered illustration of forwarding responsibility.',['#657580','#d6dfe1','#754f3d'],'cradle','Forward responsibility','Responsibility reaches the final sphere and is immediately returned to the originating department.','ui-toggle-on'),
 item('object','inbox','Bottomless In-Tray','A finite model of an infinite expectation.',['#4c756e','#e7dfc7','#b76850'],'inbox','Process one item','One memo has been processed. A second memo certifies that processing took place.','glyph-delivery'),
 item('object','globe','Global Alignment Globe','A world of opportunities to rearrange the same desk.',['#507e98','#b5c87e','#c49d59'],'globe','Rotate the global strategy','The strategy has changed direction. The planet remains approximately where it was.','prop-clock-wind'),
 item('object','hourglass','Deadline Extension Hourglass','Time divided into upper management and lower management.',['#d2ae6e','#89705c','#cfdfde'],'hourglass','Extend the deadline','The hourglass turns over. The deadline is now equally urgent from the opposite direction.','relocation-wall-click')
];
export const categoryNames:Record<DesignCategory,string>={finish:'Room finishes',carpet:'Carpeting',poster:'Posters',plant:'Plants',object:'Desk objects'};
export const itemsFor=(category:DesignCategory)=>designCatalog.filter(item=>item.category===category);
export const designItem=(category:DesignCategory,id:string)=>designCatalog.find(item=>item.category===category&&item.id===id);
export const designPresets=[
 {id:'budget',name:'Budget Freeze',items:['grey','beige','temporary','plastic','inbox']},
 {id:'executive',name:'Executive Excess',items:['burgundy','marble','potential','flowers','trophy']},
 {id:'fun',name:'Mandatory Fun',items:['yellow','swirl','synergy','cactus','duck']},
 {id:'wellness',name:'Wellness Initiative',items:['sage','green','wellness','fern','garden']},
 {id:'interim',name:'Permanent Interim',items:['peach','runner','template','vine','button']},
 {id:'archive',name:'Archive Chic',items:['blue','grid','archive','bonsai','globe']}
] as const;
