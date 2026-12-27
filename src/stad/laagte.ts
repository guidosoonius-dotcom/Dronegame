// Een stuk stad dat lager ligt dan de straat. Gouda heeft zoiets niet; in Waddinxveen ligt de parkeerplaats achter het Gouweplein drieënhalve meter lager dan het plein.
/** `rand`: de omtrek waarbinnen de grond lager kan liggen (meters oost en noord). `hoogte`: hoe hoog de grond op een plek ligt; buiten de rand is dat nul. */
export interface Laagte { rand: [x: number, y: number][]; hoogte(x: number, y: number): number }
export const laagte: Laagte | undefined = undefined;
