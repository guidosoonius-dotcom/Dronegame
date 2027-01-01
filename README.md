# Dronegame

**Rakelings** is een FPV-dronegame door het historische centrum van Gouda, voor iPhone en iPad in de browser.

Speel op <https://rakelings.vercel.app>, het liefst op een iPhone. Kies een van negen routes en vlieg een take door
Gouda zolang je accu het volhoudt: 75 seconden, en op een paar routes langer. De routes staan in drie niveaus, naar de Goudse gilden:
Leerling, Gezel en Meester. Er is er een dwars door de Sint-Janskerk, langs de Goudse Glazen, en een door de bibliotheek in de
Chocoladefabriek. Elke route heeft drie opdrachten, en onderweg zitten achtentwintig Goudse grapjes verstopt. Daarna race je tegen je
eigen lijn, of live tegen vrienden: tot acht drones tegelijk, met een code.

![De Markt in het gouden uur](docs/concept/spel-markt.webp)

```
npm install
npm run dev      # lokaal spelen, met toetsenbord
npm test         # vlucht, sensor, take, race, herhaling en nagebootste spelers
npm run build    # wat Vercel uitrolt
```

Alle speelwaarden staan in [`src/tuning.ts`](src/tuning.ts). Kantelen werkt alleen via https, dus op de live site.

## Vier steden

Hetzelfde spel bestaat ook rond Langerhuize, het hoofdkantoor van KPMG in Amstelveen: <https://rakelings-amstelveen.vercel.app>.
Daar zijn zes routes; de zesde gaat door de parkeergarage en het atrium. De derde stad is Delft: vijf routes tussen het oude
laboratorium aan het Rijn-Schiekanaal en de Markt. Daar verschilt de accu per route, van 75 tot 180 seconden. De vierde is
Waddinxveen: onder de hefbrug door, over de Brugweg, om de school aan de Oranjelaan, door het Gouweplein en een lange ronde naar de Wokkels.
Welke stad je bouwt, bepaalt de omgevingsvariabele `VITE_STAD`. Zonder die variabele krijg je Gouda.

```
VITE_STAD=amstelveen npm run dev
VITE_STAD=delft npm run build
VITE_STAD=waddinxveen npm run build
```

Gouda heeft ook een tweede tijd: op `/1450` vlieg je door de stad van 1450, met de knop Tijdreis in het menu. Dat is een eigen pakket dat
`npm run build` na Gouda zelf bouwt ([`tools/gouda1450/bouw.mjs`](tools/gouda1450/bouw.mjs)); gaat daar iets mis, dan blijft het gewone spel
werken. Zelf bekijken: `VITE_STAD=gouda1450 npm run dev`. Het is een proef: scores blijven op het toestel.
Verandert de Markt van nu, leg hem dan opnieuw vast voor de sprong met `node tools/gouda1450/nu.mjs`, en voor de
tijdpoort met `node tools/gouda1450/poort.mjs`.

Wat in Amstelveen anders is, staat in [`src/amstelveen`](src/amstelveen), in dezelfde mappen als in `src`, en voor Delft en Waddinxveen in
[`src/delft`](src/delft) en [`src/waddinxveen`](src/waddinxveen). Bestaat daar een bestand met dezelfde naam, dan komt dat in de plaats van
het Goudse; al het andere delen de steden. `npm test` toetst ze alle vier, en 1450 erbij. Elke stad heeft een eigen Vercel-project op deze repo. Het scorebord en de limiet van 200
spelers tegelijk zijn gedeeld, de routes en kamers niet.

De Amstelveense variant is een eigen project en geen product van KPMG. De naam staat op het gebouw, zoals in het echt, en in een paar
verstopte grapjes ([`src/amstelveen/spel/vondsten.ts`](src/amstelveen/spel/vondsten.ts)). Op elke route duikt ook één keer de
maker van het spel op, in pak ([`src/amstelveen/stad/maker.ts`](src/amstelveen/stad/maker.ts)).

In de repo heeft dat figuur een gemaakt gezicht. Het echte gezicht zit versleuteld in `tools/amstelveen/gezicht.slot`; op Vercel gaat het
bij het bouwen open met `GEZICHT_SLEUTEL`. Haal je die variabele daar weg en rol je opnieuw uit, dan is het echte gezicht van de site. Hoe je
het slot vernieuwt, staat in [`tools/amstelveen/gezicht.mjs`](tools/amstelveen/gezicht.mjs).

| Map | Wat |
|---|---|
| `src/sim` | De vlucht, 120 stappen per seconde |
| `src/route.ts` | De negen routes met hun niveau en hun opdrachten |
| `src/spel` | Take, opdrachten, bekende panden, race, opname, regie van de herhaling, testronde |
| `src/stad` | De stad uitpakken en aankleden |
| `src/online` | Scorebord, kamers en verbindingen tussen de toestellen |
| `supabase/migrations` | De database achter het scorebord |
| `src/beeld` | Licht, shaders en naverwerking |
| `src/scherm`, `src/invoer` | Menu's en besturing |
| `src/taal.ts`, `src/pagina.ts` | Nederlands en Engels |
| `src/muziek.ts`, `src/partituur.ts`, `src/klank` | De soundtrack |
| `tools/stad` | Van kaartdata naar de bestanden in `src/stad/data` |
| `src/amstelveen`, `tools/amstelveen` | De tweede stad: wat daar anders is dan in Gouda, en hoe de kaart ervan gemaakt is |
| `src/delft`, `tools/delft` | De derde stad, op dezelfde manier |
| `src/waddinxveen`, `tools/waddinxveen` | De vierde |
| `src/gouda1450`, `tools/gouda1450` | Gouda in 1450, op dezelfde manier |

## Taal

Elke tekst bestaat in het Nederlands en het Engels. Gouda, Delft en Waddinxveen beginnen in het Nederlands, Amstelveen in het Engels
(`moedertaal.ts`); wie in het menu een andere taal kiest, houdt die. Teksten in de code staan als `zeg('Nederlands', 'English')`,
de vaste teksten van `index.html` als paren in `pagina.ts`.

## Muziek

Elke stad heeft twee nummers, een voor het gouden uur en een voor de winter, gemaakt met Suno. Een nummer bestaat uit twee
lagen die gelijk oplopen: de melodie hoor je altijd, het slagwerk komt erbij naarmate je harder vliegt en meer flow hebt.
In `partituur.ts` staat waar de maatstrepen liggen. Daardoor valt het thema precies in als je vertrekt, loopt het nummer
zonder hapering rond en klinken de lichtjes in de toonsoort van de muziek. Een ander nummer erin zetten kan dus alleen
samen met zijn maatstrepen. De muziek komt pas binnen als het menu er al staat.

## Mensen, auto's en voorwerpen

Ze zijn met Higgsfield gemaakt en daarna met Blender en Python flink lichter gemaakt. De auto's zijn verzonnen modellen, zonder
merk. Alles wordt opgehaald als het menu er al staat; tot die tijd zie je eenvoudige vormen. Waar je tegenaan botst verandert
nooit, dus een score van voor en na het binnenkomen is even eerlijk.

| | Gouda | Amstelveen |
|---|---|---|
| Mensen | negentien figuren met hun handen om wat ze vasthouden: `tools/stad/volk.py` en `houding.py` | `mensen.py` en `bewegingen.py`; de maker van het spel: `maker.py` en `houdingen.py` |
| Voorwerpen | kramen, draaiorgel, karren, boten, zwanen, terrasjes, kersthuisjes, arrenslee: `tools/stad/spullen.py` | beelden en dieren: `beelden.py` |
| Auto's | geparkeerd op de echte vakken langs de routes: `tools/stad/auto.py` | rijdend over de echte rijstroken, en ze stoppen voor rood: `wagens.py`, `verkeer.py`, `bochten.py` |
| Waar het ligt | `src/beeld/later` | `src/amstelveen/beeld/data` |

Delft gebruikt de mensen en voorwerpen van Gouda en de rijdende auto's van Amstelveen, en heeft daarnaast een eigen tram, trammasten, lantaarns
en stoplichten (`src/delft/stad`). Waar alles staat, maakt `tools/delft/leven.py` uit de kaart van de gemeente. Verander je daar een route, haal
dan met `tools/stad/snoei.py` de boomkruinen uit de vlieglijn.

In Waddinxveen komen daar een hefbrug bij die opengaat als er een schip aankomt of als je er zelf onderdoor wilt (`src/waddinxveen/stad/hef.ts`),
treinen, een trekker en polderdieren. De kaart is er vier keer zo groot als die van Gouda. Daarom tekent het spel kleine dingen alleen in de buurt
(`TEGELS` in `kaart.ts`). De kaart maak je opnieuw met `tools/waddinxveen`: eerst `bak.py`, dan `perceel.py`
(met `grond,bomen` erachter) en `kuilgras.py`, die het handwerk er weer overheen leggen, en daarna `daken.py`, `verkeer.py`, `snoei.py` met `boomspiegels.py` (lege plantgaten dicht) en `leven.py`.

In Gouda haalt `tools/stad/kruinen.py` geen boom weg: het schuift hem een stukje op of geeft hem een hoge kruin waar je onderdoor
vliegt, zodat je de gevels langs de route ziet. `tests/tuin.test.ts` bewaakt dat geen route meer door een kruin gaat.

Om het vlot te houden tekent het spel wat ver weg is met minder punten, en zoekt het vooraf uit wat er in het water te zien kan
zijn (`waterkaart.ts`). Wat eenmaal op de grafische chip staat, gaat uit het werkgeheugen (`zuinig.ts`). Pakt de telefoon de
chip af, bijvoorbeeld na lang wisselen tussen apps, dan herstart het spel zichzelf.

De beelden van het laadscherm zijn foto's van het menu zelf, en het app-icoon ook. Verandert de stad zichtbaar, maak ze dan opnieuw met
`tools/stad/laadbeeld.py`, anders verspringt het beeld als het spel klaar is met laden.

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

Gebouwen: © 3DBAG by tudelft3d and 3DGI (CC BY 4.0, bewerkt). Kaartgegevens: BGT via PDOK (CC0). Straatnamen: NWB via PDOK (CC0). Hoogtes in Amstelveen, Delft en Waddinxveen: AHN via PDOK (CC0). Gevels, daken en tuinen in Waddinxveen en de kleuren van gevels en daken in Gouda: afgelezen van de open luchtfoto's van 2025 en 2026 van Beeldmateriaal Nederland (CC BY 4.0). Monumenten in Gouda: ook foto's en beschrijvingen van de Rijksdienst voor het Cultureel Erfgoed (CC BY 4.0). Waar winkels en cafés zitten: BAG via PDOK (CC0). Gouda in 1450: percelen en huizenakten van Gouda Tijdmachine (CC0). De naam en het logo van Kruim zijn van Kruim. Muziek gemaakt met Suno.

De stadsbestanden in `src/stad/data/` maak je opnieuw met `bash tools/stad/maak.sh WERKMAP src/stad/data`. De proefvlucht in
`docs/` heeft een eigen kopie.
