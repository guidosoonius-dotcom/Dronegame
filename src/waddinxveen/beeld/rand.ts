// Rond Waddinxveen: huizenrijen en bomen in de verte. De kaart is tot aan de rand gevuld, dus erbinnen hoeft niets bij.
import { bouwRand as gewoon } from '../../beeld/rand';

export const bouwRand = (mat: Parameters<typeof gewoon>[0]) => gewoon(mat, () => true, []);
