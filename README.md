# Dronegame

**Rakelings** is een FPV-dronegame door het historische centrum van Gouda, voor iPhone en iPad in de browser.

Speel op <https://rakelings.vercel.app>, het liefst op een iPhone. Kies een van vijf routes en vlieg een take door
Gouda zolang je accu het volhoudt: 75 seconden. Elke route heeft drie opdrachten. Daarna race je tegen je eigen lijn,
of live tegen vrienden: tot acht drones tegelijk, met een code.

![De Markt in het gouden uur](docs/concept/spel-markt.webp)

```
npm install
npm run dev      # lokaal spelen, met toetsenbord
npm test         # vlucht, sensor, take, race, herhaling en nagebootste spelers
npm run build    # wat Vercel uitrolt
```

Alle speelwaarden staan in [`src/tuning.ts`](src/tuning.ts). Kantelen werkt alleen via https, dus op de live site.

## Twee steden

Hetzelfde spel bestaat ook rond Langerhuize, het hoofdkantoor van KPMG in Amstelveen: <https://rakelings-amstelveen.vercel.app>.
Welke stad je bouwt, bepaalt de omgevingsvariabele `VITE_STAD`. Zonder die variabele krijg je Gouda.

```
VITE_STAD=amstelveen npm run dev
VITE_STAD=amstelveen npm run build
```

Wat in Amstelveen anders is, staat in [`src/amstelveen`](src/amstelveen), in dezelfde mappen als in `src`. Bestaat daar een
bestand met dezelfde naam, dan komt dat in de plaats van het Goudse; al het andere delen de steden. `npm test` toetst ze allebei.
Elke stad heeft een eigen Vercel-project op deze repo. Het scorebord en de limiet van 200 spelers tegelijk zijn gedeeld, de
routes en kamers niet.

Deze variant is een eigen project en geen product van KPMG. De naam staat alleen op het gebouw, zoals in het echt.

| Map | Wat |
|---|---|
| `src/sim` | De vlucht, 120 stappen per seconde |
| `src/route.ts` | De vijf routes met hun opdrachten |
| `src/spel` | Take, opdrachten, bekende panden, race, opname, regie van de herhaling, testronde |
| `src/stad` | De stad uitpakken en aankleden |
| `src/online` | Scorebord, kamers en verbindingen tussen de toestellen |
| `supabase/migrations` | De database achter het scorebord |
| `src/beeld` | Licht, shaders en naverwerking |
| `src/scherm`, `src/invoer` | Menu's en besturing |
| `tools/stad` | Van kaartdata naar de bestanden in `src/stad/data` |
| `src/amstelveen`, `tools/amstelveen` | De tweede stad: wat daar anders is dan in Gouda, en hoe de kaart ervan gemaakt is |

## Scorebord beheren

Het scorebord draait op het Supabase-project *rakelings* (gratis plan).

- **Een naam verbergen:** open in Supabase de tabel `prive.speler` en zet `verborgen` op `true`.
- **Een woord verbieden:** zet het in kleine letters en zonder leestekens in `prive.woord`.
- **Pauze:** een gratis project gaat na ongeveer een week zonder gebruik op pauze. Het spel blijft dan werken, scores
  wachten op het toestel. Zet het project in Supabase weer aan met *Restore project*; dat kan tot 90 dagen.

De sleutel in `src/online/server.ts` is de openbare sleutel. Zet een geheime sleutel nooit in deze map.

## Meer

- [`docs/gdd.md`](docs/gdd.md): het game design document
- [`docs/index.html`](docs/index.html): presentatie met de drie sfeerimpressies en een speelbare proefvlucht
- [`docs/concept/`](docs/concept): de impressies en de routekaart

Bekijk de presentatie lokaal met `cd docs && python3 -m http.server` en open <http://localhost:8000>.

Gebouwen: © 3DBAG by tudelft3d and 3DGI (CC BY 4.0, bewerkt). Kaartgegevens: BGT via PDOK (CC0). Straatnamen: NWB via PDOK (CC0). Hoogtes in Amstelveen: AHN via PDOK (CC0).

De stadsbestanden in `src/stad/data/` maak je opnieuw met `bash tools/stad/maak.sh WERKMAP src/stad/data`. De proefvlucht in
`docs/` heeft een eigen kopie.
