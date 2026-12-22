// Houdt bij hoe het beeld op het toestel ligt. Staat de telefoon op staandvergrendeling, dan tekent het spel
// zichzelf een kwartslag gedraaid. Kantelen kan het scherm dan nooit per ongeluk laten omklappen.
import { standUitZwaartekracht, type Richting, type Stand } from '../invoer/hoeken';

const rond = (h: number) => (((Math.round(h / 90) * 90) % 360) + 360) % 360 as Stand;
const schermhoek = () => rond(screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0);

export class Draai {
  breed = 1; hoog = 1;
  rot: 0 | 90 | 270 = 0; // zoveel draait de pagina het spel zelf
  stand: Stand = 90; // ligging van het beeld op het toestel, zie hoeken.ts
  private vliegt = false;
  private readonly el: HTMLElement;
  private readonly bij: (omgeklapt: boolean) => void;
  private readonly omhoog: () => Richting | null;

  constructor(el: HTMLElement, omhoog: () => Richting | null, bij: (omgeklapt: boolean) => void) {
    this.el = el; this.omhoog = omhoog; this.bij = bij;
    const opnieuw = () => { this.legUit(); setTimeout(() => this.legUit(), 300); }; // iOS meldt de nieuwe maat soms te vroeg
    addEventListener('resize', opnieuw); addEventListener('orientationchange', opnieuw);
  }

  zet(vliegt: boolean) { this.vliegt = vliegt; this.legUit(); }

  /** `vrij`: voor de start mag de zwaartekracht de stand kiezen. Tijdens het vliegen alleen als het toestel echt omklapt. */
  legUit(vrij = false) {
    const u = this.omhoog(), b = innerWidth, h = innerHeight, hoek = schermhoek(), voor = this.stand, was = `${this.breed} ${this.hoog} ${this.rot}`;
    const staand = this.vliegt && h > b && navigator.maxTouchPoints > 0, g = u && standUitZwaartekracht(u);
    if (staand) {
      const wil = rond((g ?? this.stand) - hoek); this.rot = wil === 90 || wil === 270 ? wil : this.rot || 90;
      this.stand = rond(hoek + this.rot);
    } else {
      this.rot = 0;
      // Liggend draait het toestel het beeld zelf rechtop. De zwaartekracht weet dan beter dan de browser wat boven is.
      this.stand = g === null || !this.vliegt ? hoek : vrij || (g - voor) % 180 === 0 ? g : voor;
    }
    [this.breed, this.hoog] = this.rot ? [h, b] : [b, h];
    if (was === `${this.breed} ${this.hoog} ${this.rot}`) return;
    const s = this.el.style; s.width = `${this.breed}px`; s.height = `${this.hoog}px`;
    s.transform = this.rot === 90 ? `translateX(${b}px) rotate(90deg)` : this.rot === 270 ? `translateY(${h}px) rotate(-90deg)` : '';
    this.el.classList.toggle('r90', this.rot === 90); this.el.classList.toggle('r270', this.rot === 270);
    this.bij(this.vliegt && voor !== this.stand);
  }

  lokaal(e: { clientX: number; clientY: number }) {
    const { clientX: x, clientY: y } = e;
    return this.rot === 90 ? { x: y, y: innerWidth - x, breed: this.breed } : this.rot === 270 ? { x: innerHeight - y, y: x, breed: this.breed } : { x, y, breed: this.breed };
  }
}
