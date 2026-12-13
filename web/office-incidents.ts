import {OfficeIncidentCoordinator} from './office-incident-model.ts';
import {liveIncidentGate} from './office-live-state';
/** Owned by demo.js only. The optional renderer receives snapshots, never this singleton. */
export const officeIncidents=liveIncidentGate(new OfficeIncidentCoordinator());
