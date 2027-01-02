// De Sint-Janskerk van nu: het kerklijf, met wat er in het oosten met de hand is neergezet en wat je zelf moet vinden. Het kerklijf staat apart, zodat een ander tijdperk het ook kan gebruiken.
import type { Bouwer } from './bouwer';
import { bouwKerklijf } from './kerkbouw';
import { bouwOost } from './oost';
import { verstop } from './verstopt';

/** `los`: wat er alleen voor het oog bij komt. */
export function bouwKerk(k: Bouwer, los: Bouwer) { bouwKerklijf(k, los); bouwOost(k, los); verstop(k, los); }
