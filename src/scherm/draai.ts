// Houdt bij hoe het beeld op het toestel ligt. Staat de telefoon op staandvergrendeling, dan tekent het spel
// zichzelf een kwartslag gedraaid. Kantelen kan het scherm dan nooit per ongeluk laten omklappen.
import { kiesLigging, standUitZwaartekracht, type Ligging, type Richting, type Stand } from '../invoer/hoeken';

const rond = (h: number) => (((Math.round(h / 90) * 90) % 360) + 360) % 360 as Stand;
const grof = navigator.maxTouchPoints > 0;
const schermhoek = () => rond(screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0);

export class Draai {
  breed = 1; hoog = 1;
  rot: Ligging['rot'] = 0; // zoveel draait de pagina het spel zelf
  stand: Stand = 90; // ligging van het beeld op het toestel, zie hoeken.ts
  private vliegt = false;
  private readonly el: HTMLElement;
  private readonly bij: (omgeklapt: boolean, gedraaid: boolean) => void;
  private readonly omhoog: () => Richting | null;

  constructor(el: HTMLElement, omhoog: () => Richting | null, bij: (omgeklapt: boolean, gedraaid: boolean) => void) {
    this.el = el; this.omhoog = omhoog; this.bij = bij;
    const opnieuw = () => { this.legUit(); setTimeout(() => this.legUit(), 300); }; // iOS meldt de nieuwe maat soms te vroeg
    addEventListener('resize', opnieuw); addEventListener('orientationchange', opnieuw);
  }

  /**
   * Staat het scherm op slot? Dat meldt geen enkele browser, maar je kunt het zien: ligt het toestel op zijn kant en blijft
   * de pagina staand, dan is hij vergrendeld. `null` als het toestel nog rechtop of plat ligt.
   */
  get vast(): boolean | null { const u = this.omhoog(), g = u && standUitZwaartekracht(u); return g === 90 || g === 270 ? innerHeight > innerWidth : null; }

  zet(vliegt: boolean) { this.vliegt = vliegt; this.legUit(); }

  legUit(vrij = false) {
    const b = innerWidth, h = innerHeight, hoek = schermhoek(), voor = this.stand, wasRot = this.rot, was = `${this.breed} ${this.hoog} ${this.rot}`;
    const l: Ligging = this.vliegt && grof
      ? kiesLigging({ staand: h > b, hoek, u: this.omhoog(), voor: { rot: this.rot, stand: voor }, vrij }) : { rot: 0, stand: hoek };
    this.rot = l.rot; this.stand = l.stand;
    [this.breed, this.hoog] = this.rot ? [h, b] : [b, h];
    if (was === `${this.breed} ${this.hoog} ${this.rot}`) return;
    const s = this.el.style; s.width = `${this.breed}px`; s.height = `${this.hoog}px`;
    s.transform = this.rot === 90 ? `translateX(${b}px) rotate(90deg)` : this.rot === 270 ? `translateY(${h}px) rotate(-90deg)` : '';
    this.el.classList.toggle('r90', this.rot === 90); this.el.classList.toggle('r270', this.rot === 270);
    this.bij(this.vliegt && voor !== this.stand, this.vliegt && wasRot !== this.rot);
  }

  lokaal(e: { clientX: number; clientY: number }) {
    const { clientX: x, clientY: y } = e;
    return this.rot === 90 ? { x: y, y: innerWidth - x, breed: this.breed } : this.rot === 270 ? { x: innerHeight - y, y: x, breed: this.breed } : { x, y, breed: this.breed };
  }
}
