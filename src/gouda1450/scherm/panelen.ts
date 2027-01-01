// De panelen van het gewone spel, met voor 1450 het kaartje 'Klopt dit?' erbij. Tekst en beelden daarvan komen pas binnen als iemand het opent.
import { koppelPanelen as gewoon } from '../../scherm/panelen';
import { $ } from '../../scherm/hud';
import './panelen.css';

export const koppelPanelen: typeof gewoon = (bewaard, anders, open, ...rest) => {
  gewoon(bewaard, anders, open, ...rest);
  const toon = async (bij: HTMLElement | null) => { open(true); try { (await import('./klopt')).toonKlopt(bij, () => open(false)); } catch { open(false); } }; // geen verbinding: dan blijft het menu gewoon staan
  $('kloptknop').onclick = () => void toon(null); $('kloptuitslag').onclick = () => void toon($('spel')); // de uitslag kan een kwartslag gedraaid liggen: dan draait het kaartje mee
};
