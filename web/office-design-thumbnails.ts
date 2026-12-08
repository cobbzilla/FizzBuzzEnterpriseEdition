import type {DesignItem} from './office-design-catalog.ts';
const escape=(text:string)=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** Small original catalogue illustrations; no remote images or extra downloads. */
export function designThumbnail(item:DesignItem){
 const [a,b,c=a]=item.colors;let shape='';
 if(item.category==='finish')shape=`<path d="M12 60V16h43v44Z" fill="${a}"/><path d="M55 16 87 30v30H55Z" fill="${c}"/><path d="M12 60h75L55 78Z" fill="${b}"/>`;
 else if(item.category==='carpet'){shape=`<rect x="10" y="12" width="80" height="64" rx="3" fill="${a}"/>`;for(let i=0;i<7;i++)shape+=item.id==='swirl'?`<path d="M${15+i*11} 17q-14 12 0 25t0 25" fill="none" stroke="${i%2?b:c}" stroke-width="4"/>`:item.id==='green'?`<ellipse cx="${26+i*7}" cy="44" rx="${7+i*3}" ry="${3+i*3}" fill="none" stroke="${b}"/>`:item.id==='marble'?`<path d="M10 ${17+i*8} 35 ${29+i*5} 60 ${15+i*8} 90 ${24+i*7}" stroke="${i%2?b:c}" stroke-width="1" fill="none"/>`:`<path d="M${14+i*11} 12v64M10 ${15+i*9}h80" stroke="${b}" stroke-width="${item.id==='runner'?3:1}"/>`;}
 else if(item.category==='poster'){shape=`<rect x="19" y="6" width="62" height="76" fill="${b}"/><rect x="23" y="10" width="54" height="68" fill="${a}"/>`;const words=item.name.split(' ');let lines:string[]=[''];for(const word of words){if((lines.at(-1)!+' '+word).length>12)lines.push(word);else lines[lines.length-1]+=(lines.at(-1)?' ':'')+word;}shape+=`<circle cx="50" cy="26" r="9" fill="${b}"/>`+lines.map((line,i)=>`<text x="50" y="${46+i*8}" text-anchor="middle" font-size="6" font-weight="bold" fill="${b}">${escape(line)}</text>`).join('');}
 else if(item.category==='plant'){shape=`<path d="M32 57h36l-6 23H38Z" fill="${c}"/><path d="M50 58V18" stroke="${a}" stroke-width="5"/>`;if(item.id==='cactus')shape+=`<path d="M50 48H31V30m19 8h20V20" fill="none" stroke="${a}" stroke-width="10" stroke-linecap="round"/>`;else for(let i=0;i<6;i++)shape+=`<ellipse cx="${50+(i%2?1:-1)*(12+i)}" cy="${19+i*6}" rx="${item.id==='flowers'?9:13}" ry="${item.id==='flowers'?9:5}" fill="${i%2?a:b}" transform="rotate(${i%2?25:-25} ${50+(i%2?1:-1)*(12+i)} ${19+i*6})"/>`;}
 else{const forms:Record<string,string>={
 duck:`<ellipse cx="45" cy="55" rx="28" ry="17" fill="${a}"/><circle cx="66" cy="31" r="16" fill="${a}"/><path d="m79 31 14 6-15 6Z" fill="${b}"/><circle cx="71" cy="26" r="2" fill="${c}"/>`,
 stapler:`<rect x="16" y="60" width="68" height="9" fill="${c}"/><path d="m17 58 7-27 61 9-3 13Z" fill="${a}"/><path d="m24 32 58 9" stroke="${b}" stroke-width="5"/>`,
 boardroom:`<ellipse cx="50" cy="44" rx="29" ry="16" fill="${a}"/>`+[20,40,60,80].map(x=>`<rect x="${x-7}" y="20" width="14" height="13" rx="3" fill="${b}"/><rect x="${x-7}" y="58" width="14" height="13" rx="3" fill="${b}"/>`).join(''),
 button:`<path d="M18 48h64v25H18Z" fill="${c}"/><ellipse cx="50" cy="40" rx="25" ry="16" fill="${a}"/><path d="M22 65h56" stroke="${b}" stroke-width="4"/>`,
 garden:`<rect x="10" y="20" width="80" height="55" fill="${b}"/><rect x="15" y="25" width="70" height="45" fill="${a}"/><path d="M20 33h55M20 42h55M20 51h55M20 60h55" stroke="${b}"/><ellipse cx="60" cy="50" rx="12" ry="8" fill="${c}"/>`,
 trophy:`<path d="M30 14h40v23Q65 52 54 54v15h16v9H30v-9h16V54Q35 52 30 37Z" fill="${a}"/><path d="M31 20H18q0 25 20 25m31-25h13q0 25-20 25" fill="none" stroke="${b}" stroke-width="6"/>`,
 cradle:`<path d="M18 75V15h64v60" stroke="${a}" stroke-width="5" fill="none"/>`+[30,43,56,69].map(x=>`<path d="M${x} 15v39" stroke="${c}"/><circle cx="${x}" cy="60" r="7" fill="${b}"/>`).join(''),
 inbox:[0,1,2].map(i=>`<path d="M18 ${30+i*13}h65v13H18Z" fill="${a}"/><path d="M25 ${28+i*13}h50" stroke="${b}" stroke-width="5"/>`).join(''),
 globe:`<circle cx="50" cy="36" r="25" fill="${a}"/><path d="m32 20 17 5-5 19-13 4m28-17 12 8-7 14" fill="${b}"/><path d="M46 62v10H31v7h38v-7H54V62" fill="${c}"/>`,
 hourglass:`<path d="M25 12h50M25 77h50" stroke="${b}" stroke-width="8"/><path d="M30 16q0 18 20 28Q30 60 30 73h40q0-18-20-29 20-17 20-28Z" fill="${c}"/><path d="M35 68 50 51l15 17Zm0-44h30L50 40Z" fill="${a}"/>`
 };shape=forms[item.id];}
 return `<svg viewBox="0 0 100 88" aria-hidden="true" focusable="false">${shape}</svg>`;
}
