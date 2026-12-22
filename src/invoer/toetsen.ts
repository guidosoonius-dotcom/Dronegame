type Actie = 'links' | 'rechts' | 'op' | 'neer' | 'gas' | 'rem';
const KNOP: Record<string, Actie> = {
  ArrowLeft: 'links', KeyA: 'links', ArrowRight: 'rechts', KeyD: 'rechts', ArrowUp: 'op', ArrowDown: 'neer', KeyW: 'gas', Space: 'gas', KeyS: 'rem',
};

export class Toetsen {
  private readonly in = new Set<Actie>();
  constructor(actief: () => boolean, stop: () => void) {
    addEventListener('keydown', e => {
      if (!actief() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape') return stop();
      const k = KNOP[e.code]; if (!k) return;
      e.preventDefault(); this.in.add(k);
    });
    addEventListener('keyup', e => { const k = KNOP[e.code]; if (k) this.in.delete(k); });
    addEventListener('blur', () => this.in.clear());
  }
  get bezig() { return this.in.size > 0; }
  get stand() {
    const h = (a: Actie) => (this.in.has(a) ? 1 : 0);
    return { bocht: h('rechts') - h('links'), hoogte: h('op') - h('neer'), gas: h('gas'), rem: h('rem') };
  }
  laatLos() { this.in.clear(); }
}
