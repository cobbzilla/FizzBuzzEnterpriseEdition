/** One brief tail sweep every 6.5 seconds of the shared passenger clock. */
export function passengerSwish(elapsed:number){const phase=elapsed%6500;return phase<1600?Math.sin(Math.PI*phase/1600):0;}
