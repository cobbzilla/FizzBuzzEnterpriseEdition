const paths:Record<string,string>={
 back:'M15 5l-7 7 7 7M8 12h13',undo:'M9 5L3 10l6 5M3 10h11a6 6 0 010 12',redo:'M15 5l6 5-6 5M21 10H10a6 6 0 000 12',
 finish:'M4 4h14v7H4zM18 7h3v7h-9v7',carpet:'M4 5h16v14H4zM1 6h3M1 10h3M1 14h3M1 18h3M20 6h3M20 10h3M20 14h3M20 18h3M7 8l10 8M7 16l10-8',
 poster:'M4 3h16v18H4zM7 16l4-6 3 4 3-2M8 7h.01',plant:'M7 15h10l-2 7H9zM12 15V7M12 10C3 11 3 3 3 3s9 0 9 7zM12 7c0-6 9-6 9-6s0 8-9 6z',object:'M3 17c0-5 7-3 9-6-3-5 4-9 6-4l4 2-4 2c2 9-14 11-15 6zM16 7h.01',
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',rotate:'M4 10a8 8 0 111 8M4 3v7h7',duplicate:'M8 8h13v13H8zM4 16H2V2h14v2',remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',replace:'M3 7h16l-4-4M21 17H5l4 4M19 7l-4 4M5 17l4-4',info:'M12 11v7M12 6h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0',
 styles:'M4 20L18 6M15 3l6 6M5 3v4M3 5h4M17 15v6M14 18h6',share:'M12 16V2M7 7l5-5 5 5M4 12v9h16v-9',more:'M5 12h.01M12 12h.01M19 12h.01',close:'M5 5l14 14M5 19L19 5',chevron:'M6 9l6 6 6-6',expand:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',check:'M4 12l5 5L20 6',left:'M15 4l-8 8 8 8',right:'M9 4l8 8-8 8',up:'M4 15l8-8 8 8',down:'M4 9l8 8 8-8',list:'M8 5h14M8 12h14M8 19h14M2 5h.01M2 12h.01M2 19h.01',zoomIn:'M10 6v8M6 10h8M16 16l6 6M18 10a8 8 0 11-16 0 8 8 0 0116 0',zoomOut:'M6 10h8M16 16l6 6M18 10a8 8 0 11-16 0 8 8 0 0116 0'
};
export function designIcon(name:string){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.more}"/></svg>`;}
