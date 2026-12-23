/** De kleuren van de acht drones in een race. Je naam staat er altijd bij, dus je hoeft ze niet te kunnen onderscheiden. */
export const KLEUREN = [[240, 128, 40], [52, 118, 224], [58, 168, 88], [232, 74, 150], [255, 211, 77], [136, 88, 212], [36, 176, 188], [246, 240, 228]] as const;
export const css = (k: number) => `rgb(${KLEUREN[k].join(',')})`;
