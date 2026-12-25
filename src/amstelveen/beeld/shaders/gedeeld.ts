// Het licht van de stad, met voor wie ook binnen kan zijn (je toestel, de mensen en de auto's) het licht van de garage en het atrium erbij. Alle andere shaders blijven precies zoals ze waren.
import * as gewoon from '../../../beeld/shaders/gedeeld';
import { overalGlsl } from './binnenlicht';

export * from '../../../beeld/shaders/gedeeld';
export const gedeeld = `${gewoon.gedeeld}
#if defined(BINNEN) || defined(LOS)
${overalGlsl}
#endif
`;
