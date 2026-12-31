// De verstopte verhalen van 1450. Bijna alles is echt gebeurd of was echt verboden: het teken erachter zegt hoe zeker het is, de bronnen staan in het Bronnenboek. Waar ze staan: src/gouda1450/stad/verstopt.ts.
import type { Vondst } from '../../spel/vondsten';
import { zeg } from '../../taal';
import { BIG, VERSTOPT as V } from '../stad/verstopt';
import { TEKEN } from './feiten';
export type { Vondst };

export const ZOEK = zeg('Kijk boven de sluis, bij het raadhuis, tussen de stenen en vlak boven het water.', 'Look above the sluice, by the council house, among the stones and just above the water.');
const v = (id: keyof typeof V, straal: number, teken: keyof typeof TEKEN, kop: [string, string], tekst: [string, string], van?: number): Vondst => ({ id: `toen.${id}`, kop: zeg(...kop), tekst: `${zeg(...tekst)} ${TEKEN[teken]}`, pos: id === 'bel' ? BIG : [V[id].x, V[id].h, -V[id].y], straal, ...(van === undefined ? {} : { van }) });
export const VONDSTEN: Vondst[] = [
  v('zwaan', 30, 'zeker', ['Van de stad', 'Town property'], ['Alleen de stad mag zwanen houden. Ze zwemmen er ook naar.', 'Only the town may keep swans. They swim accordingly.']),
  v('mand', 24, 'zeker', ['De mand', 'The basket'], ['In 1447 hing hier een landloper boven het water. Hij kreeg een mes om zich los te snijden.', 'In 1447 a vagrant hung here above the water. He was given a knife to cut himself loose.']),
  v('klepper', 26, 'zeker', ['Dienst erop', 'End of shift'], ['De klepperman liep de hele nacht zijn ronde. Voor herbergen mocht hij niet klepperen.', 'The night watchman walked his rounds till dawn. He was not allowed to clap outside inns.']),
  v('ring', 28, 'denk', ['Past hij erdoor?', 'Will it fit?'], ['Een molenaar mag alleen een hond die door deze ring past. Deze heeft net gegeten.', 'A miller may only own a dog that fits through this ring. This one has just eaten.']),
  v('bal', 28, 'denk', ['Raak', 'Good shot'], ['Kaatsen in het raadhuis is verboden. Dat moest de stad er echt bij zeggen.', 'No ball games in the council house. The town really had to spell that out.']),
  v('sot', 36, 'zeker', ['Reyntje de Sot', 'Reyntje the Fool'], ['De stadsnar. Van 1449 tot 1469 gaf de stad hem elk jaar een nieuwjaarscadeau.', 'The town fool. From 1449 to 1469 the town gave him a New Year\'s gift every year.']),
  v('bel', 26, 'zeker', ['Varken met een bel', 'Pig with a bell'], ['Van het Sint-Antoniusgasthuis. Met zo\'n bel om mag je overal eten.', 'Belongs to St Anthony\'s hospital. With a bell like that you can eat anywhere.']),
  v('straf', 30, 'zeker', ['Vierduizend stenen', 'Four thousand bricks'], ['Dat is zijn straf: bakstenen leveren voor de stad. Hij is bij nummer 26.', 'That is his sentence: bricks for the town. He is on number 26.']),
  v('stoel', 44, 'denk', ['Bezet', 'Taken'], ['Over een jaar of twintig leert Erasmus hier lezen. Zijn plek is vast vrijgehouden.', 'In some twenty years Erasmus will learn to read here. They are saving him a seat.']),
  v('kind', 36, 'zeker', ['Het kind van Degenaer', 'Degenaer\'s child'], ['Meester Pieter kreeg twaalf schelling om het beter te maken. Zo staat het in de rekening.', 'Master Pieter was paid twelve shillings to make the child well. It is there in the accounts.']),
  v('steen', 36, 'eigen', ['Je bent gezien', 'You have been spotted'], ['Een steenhouwer zag je overvliegen. Hij heeft er meteen iets moois van gemaakt.', 'A stonemason saw you fly over and carved it straight away.']),
];
export const MAKERS: Vondst[] = [], MAKER = { zoek: '', klaar: '' };
