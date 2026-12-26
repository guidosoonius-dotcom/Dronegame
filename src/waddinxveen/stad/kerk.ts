// De Brugkerk, en alles van Waddinxveen dat niet bij een gewoon stadspand hoort: de hefbrug met zijn viaduct, vangrails en kades, het kruispunt met zijn stoplichten, alle bruggetjes, de Wokkels, het spoor en het oorlogsmonument.
import { brugweg } from './brugweg';
import type { Bouwer } from '../../stad/bouwer';
import { bruggetjes } from './bruggetjes';
import { brugkerk } from './brugkerk';
import { hefbrug } from './hefbrug';
import { seinen } from './seinen';
import { spoor } from './spoor';
import { gemeenteplein, parkeerhagen } from './gemeenteplein';
import { poort } from './stationsplein';
import { straatbeeld } from './straatbeeld';
import { tuinen } from './tuinen';
import { verstop } from './verstopt';
import { wegverf } from './wegverf';
import { wokkels } from './wokkels';

export function bouwKerk(k: Bouwer, los: Bouwer) { const nr = k.nr; brugkerk(k, los); k.nr = -1; hefbrug(k, los); bruggetjes(k, los); brugweg(k, los); wegverf(los); seinen(k, los); wokkels(k, los); poort(k, los); spoor(k, los); tuinen(k); gemeenteplein(k, los); parkeerhagen(k, los); straatbeeld(k, los); verstop(los); k.nr = nr; k.zet(); los.zet(); }
