export type PlaybackIcon = 'pause' | 'play' | 'stop' | 'next' | 'options' | 'evidence' | 'waive' | 'fullscreen' | 'restore' | 'tour' | 'external' | 'roomba' | 'roomba-ready' | 'putting' | 'camera' | 'eye';
const paths: Record<PlaybackIcon, string> = {
 eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 camera: 'M3 7h4l2-3h6l2 3h4v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 pause: 'M9 5v14M15 5v14',
 play: 'M8 5l11 7-11 7V5Z',
 stop: 'M6 6h12v12H6Z',
 next: 'M5 5l10 7-10 7V5ZM19 5v14',
 options: 'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 evidence: 'M14 3H5v18h8M14 3l5 5h-5V3ZM8 8h3M8 12h3M8 16h3M20 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 20l2 2',
 waive: 'M3 5l8 7-8 7V5ZM12 5l8 7-8 7V5ZM22 5v14',
 fullscreen: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
 restore: 'M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5',
 tour: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
 external: 'M14 3h7v7m0-7L10 14M10 3H3v18h18v-7',
 roomba: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8 7h8M5 16a8 8 0 0 0 14 0',
 'roomba-ready': 'M18 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12.5 13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM6 9h8M4 17a7 7 0 0 0 12 0M19 2l1.2 2.8L23 6l-2.8 1.2L19 10l-1.2-2.8L15 6l2.8-1.2L19 2Z',
 putting: 'M13 3v13m0-13 7 3-7 3M13 14c-8 0-8 6 0 6s8-6 0-6M6 20a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z'
};

/** SVGs carry no competing text; the button keeps its live accessible name and tooltip. */
export function playbackIcon(button: HTMLButtonElement | HTMLAnchorElement, icon: PlaybackIcon, label: string) {
 button.setAttribute('aria-label', label);button.title=label;button.classList.add('playback-icon');
 if(button.dataset.icon===icon)return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[icon]);svg.append(path);
 button.dataset.icon=icon;button.replaceChildren(svg);
}
