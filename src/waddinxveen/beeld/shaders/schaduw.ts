// De schaduw van auto's en van de trekker. Op de hellingen en op het dek van de Brugweg staat het wegdek zelf ook op de schaduwkaart van dichtbij,
// en laag zonlicht geeft daar streepjes. Daarom kijkt deze schaduw een handbreedte boven de weg of de zon er schijnt.
import { wagenSchaduw as gewoon } from '../../../amstelveen/beeld/shaders/wagen';
import { vervang } from '../../../amstelveen/vervang';

export const wagenSchaduw = { vertexShader: gewoon.vertexShader, fragmentShader: vervang(gewoon.fragmentShader, 'zonlicht(vP,vec3(0.),.06)', 'zonlicht(vP+vec3(0.,.16,0.),vec3(0.),.06)') };
