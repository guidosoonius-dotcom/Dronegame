// De Nieuwe Kerk, en alles van Delft dat niet bij een gewoon stadspand hoort: de bruggen over het kanaal, het standbeeld op de Markt, het Blauwe Hart, en de rails en strepen op straat.
import type { Bouwer } from '../../stad/bouwer';
import { sebastiaansbrug } from './brug';
import { blauweHart } from './hart';
import { bouwNieuweKerk, hugoDeGroot } from './nieuwekerk';
import { oostpoortbrug } from './oostpoort';
import { tramrails } from './tram';
import { verstop } from './verstopt';
import { wegverf } from './wegverf';
export function bouwKerk(k: Bouwer, los: Bouwer) { bouwNieuweKerk(k); const nr = k.nr; k.nr = -1; sebastiaansbrug(k, los); oostpoortbrug(k); hugoDeGroot(k); blauweHart(k); tramrails(los); wegverf(los); verstop(k, los); k.nr = nr; }
