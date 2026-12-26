// De Brugkerk, en alles van Waddinxveen dat niet bij een gewoon stadspand hoort: de hefbrug met zijn viaduct, vangrails en kades, alle bruggetjes, de Wokkels en het oorlogsmonument.
import { brugweg } from './brugweg';
import type { Bouwer } from '../../stad/bouwer';
import { bruggetjes } from './bruggetjes';
import { brugkerk } from './brugkerk';
import { hefbrug } from './hefbrug';
import { poort } from './stationsplein';
import { wokkels } from './wokkels';

export function bouwKerk(k: Bouwer, los: Bouwer) { const nr = k.nr; brugkerk(k, los); k.nr = -1; hefbrug(k, los); bruggetjes(k, los); brugweg(k, los); wokkels(k, los); poort(k, los); k.nr = nr; k.zet(); los.zet(); }
