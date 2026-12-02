/** Gameplay policy is sealed into the scoring charter. Visual tuning lives separately. */
export const racePolicy={version:'chair-grand-prix-v1',firstAppointments:24,appointmentIntervals:[36,42,48,54,60],recentAppointments:12,entrants:3,assemblyMs:3000,startMs:5000,routeLockMs:8000,handoffLockMs:12000,podiumMs:3000,maxMs:30000} as const;
export function raceHash(value:string){let hash=2166136261;for(const c of value)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;return hash;}
export function raceInterval(mandate:string,sequence:bigint){return BigInt(racePolicy.appointmentIntervals[raceHash(`${racePolicy.version}|${mandate}|${sequence}`)%racePolicy.appointmentIntervals.length]);}
