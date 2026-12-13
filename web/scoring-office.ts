import {officeFlight} from './office-flight';
import {officeHeist} from './office-heist';
import {officeRace} from './office-race';
import {officeEstate} from './office-estate';
import type {EnterpriseScoringService} from './scoring-service';
import {OfficeScoringCore} from './scoring-office-core';
export class OfficeScoringAdapter extends OfficeScoringCore {constructor(scoring:EnterpriseScoringService){super(scoring,officeFlight,officeHeist,officeRace,officeEstate);}}
