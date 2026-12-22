# Dronegame

**Rakelings** is een FPV-dronegame door het historische centrum van Gouda, voor iPhone en iPad in de browser.

Speel stap 0 op <https://rakelings.vercel.app>, het liefst op een iPhone.

```
npm install
npm run dev      # lokaal spelen, met toetsenbord
npm test         # rekenkern, hoeken van de sensor en nagebootste spelers
npm run build    # wat Vercel uitrolt
```

Alle speelwaarden staan in [`src/tuning.ts`](src/tuning.ts). Kantelen werkt alleen via https, dus op de live site.

- [`docs/gdd.md`](docs/gdd.md): het game design document
- [`docs/index.html`](docs/index.html): presentatie met de drie sfeerimpressies en een speelbare proefvlucht
- [`docs/concept/`](docs/concept): de impressies en de routekaart

Bekijk de presentatie lokaal met `cd docs && python3 -m http.server` en open <http://localhost:8000>.

Gebouwen: © 3DBAG by tudelft3d and 3DGI (CC BY 4.0, bewerkt). Kaartgegevens: BGT via PDOK (CC0).

De stadsbestanden in `src/stad/data/` maak je opnieuw met `bash tools/stad/maak.sh WERKMAP src/stad/data`. De proefvlucht in
`docs/` heeft een eigen kopie.
