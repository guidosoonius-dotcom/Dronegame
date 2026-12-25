// De schaduw van auto's en trams, zoals in Amstelveen. Op de Sebastiaansbrug houdt hij op bij de rand van het dek: de zon staat laag, en ernaast is niets om op te vallen.
import { wagenSchaduw as gewoon } from '../../../amstelveen/beeld/shaders/wagen';
import { vervang } from '../../../amstelveen/vervang';

/** De oostrand van het dek is bijna recht: tussen (92, -122,5) en (187, -320) op de kaart. */
export const wagenSchaduw = { vertexShader: gewoon.vertexShader, fragmentShader: vervang(gewoon.fragmentShader, 'void main(){ float ver=distance(vP,uCam)', 'void main(){ if(vP.y>.3&&vP.x>91.6+.481*(vP.z-122.5)) discard; float ver=distance(vP,uCam)') };
