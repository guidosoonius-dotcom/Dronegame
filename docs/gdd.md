# Rakelings

*Game design document, versie 2.0 · 23 december 2026*

**Rakelings** is een FPV-dronegame voor iPhone en iPad, in de browser. Je vliegt in één ononderbroken
take door het echte centrum van Gouda. Hoe dichter je langs gevels, takken en torens scheert, hoe
beter je shot. Daarna race je tegen de lijn die je zelf hebt gevlogen.

| | |
|---|---|
| Platform | iPhone, Safari, liggend. Ondergrens is de iPhone 13. iPad werkt mee zonder harde eis. Op een computer speelbaar met toetsenbord of gamepad |
| Speelduur | Een take duurt hooguit 75 seconden, een sessie 5 tot 10 minuten |
| Speler | Alleen, of samen: tot acht drones tegelijk in een race. Online scorebord per route |
| Doel | Eigen project, met Gouda als trotse hoofdrolspeler |
| Taal | Nederlands. Teksten staan los van de code, zodat Engels later kan |

**Bekijk en vlieg:** [`docs/index.html`](index.html) is de presentatie bij dit document, met een speelbare
proefvlucht boven het echte Gouda. Open hem via een webserver, bijvoorbeeld `python3 -m http.server` in `docs/`.

---

## 1. De kern in vier zinnen

1. **Film.** Je vliegt van A naar B, zonder cut, en kiest zelf je lijn.
2. **Scheer.** Dicht langs dingen vliegen levert punten op, vloeiend vliegen vermenigvuldigt ze.
3. **Race.** Je beste take wordt een parcours: poortjes op jouw eigen lijn, jouw ghost als tegenstander.
4. **Deel.** De game rendert je vlucht opnieuw als reel, mooier dan het spel live kon tonen.

De perfecte take en de race zijn dus geen twee losse spellen. **Wat je filmt, is wat je racet.** Elke
goede vlucht maakt nieuwe inhoud. Met vrienden race je live over de route zelf; je lijn opsturen komt later.

### Pijlers

Elke ontwerpkeuze moet minstens één pijler dienen en mag geen andere schaden.

- **Eén take.** Geen cuts, geen laadschermen tijdens het vliegen, binnen een seconde opnieuw.
- **Rakelings.** De spanning zit in centimeters, niet in snelheid alleen.
- **Dit is Gouda.** Wie er woont, herkent zijn straat. Wie er niet woont, wil erheen.
- **Iedereen kan opstijgen.** Dertig seconden na de eerste tik vlieg je. Meesterschap duurt weken.

---

## 2. Wat de reels ons leren

Ik heb de drie reels van @into.thewildt per seconde bekeken. Ze bevatten het complete levelontwerp.

| Reel | Duur | Opbouw | Les voor de game |
|---|---|---|---|
| Herfst | 22 s | Gracht, bruggetje, winkelstraat, boomkruin, kerkdaken, toren, Markt met Stadhuis | Zeven ruimtes in 22 seconden: **elke 3 seconden een nieuwe ruimte** |
| Sneeuwstorm | 41 s | Toren, Stadhuis, winkelstraat, daken, plein, spleet tussen twee gebouwen, Markt, daken, toren, Stadhuis | Het Stadhuis komt drie keer terug, telkens anders: **landmarks zijn refreinen** |
| Steegjes | 20 s | Steeg, gracht, poortje, donkere gang, binnenplaats, daken, terug in dezelfde steeg | **Het laatste beeld is het eerste beeld.** De reel loopt naadloos door |

Vijf patronen worden regels:

1. **Knijp en ontlaad.** Een smalle doorgang wordt altijd gevolgd door ruimte: poort naar gracht,
   daken naar Markt. Elk parcours wisselt smal en wijd af.
2. **Drie hoogtes.** Straat (1 tot 3 m), gevel (5 tot 9 m) en dak (12 m en hoger). Een goede take raakt
   ze alle drie.
3. **Het landmark verschijnt schuin.** De camera helt in de bocht, en dan staat het Stadhuis er. Dat
   moment is ook het beeld van de drie sfeerimpressies.
4. **Licht vertelt mee.** In de donkere steeg knijpt het beeld dicht, bij de uitgang bloeit het op. De
   belichting past zich in ongeveer 0,4 seconde aan.
5. **De loop is een prestatie.** Zie de Loop-bonus in hoofdstuk 4.

Een detail uit het bijschrift van de herfstreel is te mooi om te laten liggen: *"Two police cars
rolled up on me for this shot."* Dat wordt de klok van het spel.

---

## 3. Het spel van minuut tot minuut

```
Kies route  →  Take (max. 75 s)  →  Uitslag en replay  →  Race je eigen lijn  →  Deel je reel
                    ↑ crash: "CUT!"                              |
                    └──────────── binnen 1 s opnieuw ────────────┘
```

### Take

- Je start bij je piloot, een klein figuur met een bril op, op een vaste plek in de stad.
- Je kiest eerst een route: Gracht en Markt, Haven, Stegen, Turfmarkt en Gouwe, of Daken en torens. Elke route heeft drie opdrachten.
- Je kiest zelf je lijn naar het eindshot. Het eindshot is een landmark dat je netjes in beeld brengt.
- **De klok is je accu.** Boven in beeld loopt een accu in 75 seconden zichtbaar leeg, met het percentage erin. Onder
  de 30% wordt hij oranje, onder de 12% rood. Is hij leeg, dan landt de drone en krijg je de uitslag.
- **De zon is de wijzer.** De take begint in de late middag. Terwijl de klok loopt, zakt de zon, worden de
  schaduwen langer en gaan de lampen aan. Aan het licht zie je hoeveel tijd je nog hebt.
- Vlieg je laag over mensen, dan mis je het keurmerk *Nette piloot*. Zo leert het spel spelenderwijs wat netjes vliegen is.
- Mensen kun je niet raken. De drone tilt zichzelf over ze heen; dat kost tijd en flow, geen bloed.

### Crash

- Je hoort een filmklapper, je ziet "CUT!" en het spel spoelt zichtbaar **drie seconden terug**. Je vliegt
  meteen verder. Dat mag drie keer per take. Het shot telt gewoon, maar verliest het keurmerk *Eén take*.
- Bij de vierde crash is de take afgelopen en krijg je de uitslag. Vloog je nog geen zes seconden, dan begint
  meteen een nieuwe take.
- Er is geen game over. Ook een afgebroken take levert een replay en kaartjes op.

### Versla jezelf

- Je beste take wordt automatisch een parcours. Elke 40 meter staat er een poort op je eigen lijn, zo
  breed als je toen ruimte had. Vloog je rakelings, dan is de poort dus smal.
- Je vliegt tegen je eigen ghost en tegen drie vaste ghosts: *Stagiair*, *Piloot* en *Meester*.
- In de race telt alleen tijd. Een gemiste poort kost 2 seconden, een botsing 1 seconde en je vaart.
- Geen accu in de race. Eén klok per modus houdt het helder.
- Elke route bewaart een eigen beste take en een eigen snelste race.

---

## 4. Score: hoe een vlucht een shot wordt

De score beloont precies wat een reel goed maakt. Er zijn vier bronnen en één vermenigvuldiger.

| Onderdeel | Wat je doet | Startwaarde |
|---|---|---|
| **Rakel** | Vlieg dicht langs een oppervlak. Punten per *gevlogen meter*, dus stilhangen levert niets op | < 3 m: 1 punt/m · < 1,5 m: 3 punten/m · < 0,6 m: 8 punten/m |
| **Kader** | Breng een landmark een volle seconde groot en vrij in beeld | 250 punten, één keer per landmark per take |
| **Doorgang** | Vlieg door een opening: poort, brug, steeg, boomkruin | Steeg: 100 tot 500 punten, naar breedte. Boomkruin: 50. Elke doorgang telt één keer per take |
| **Opdracht** | Haal een van de drie opdrachten van de route | 500 punten per opdracht |
| **Flow** | Vloeiend sturen bouwt op, een rukkerige correctie kost een stap | × 1 tot × 5 |

**Keurmerken** staan op de clapper en op je reel:

- **Eén take**: geen crash, niet teruggespoeld.
- **Loop**: eindig binnen 2 meter en 15 graden van je beginbeeld. Je reel herhaalt dan naadloos.
- **Drie hoogtes**: straat, gevel en dak in één vlucht.
- **Nette piloot**: geen seconde laag boven mensen.

Punten verschijnen nooit als getallenregen over het beeld. Boven in beeld staan alleen de klok, je punten en je
flow. Een dunne lijn aan de rand wijst naar het dichtstbijzijnde oppervlak en licht op. Je hoort de afstand
eerder dan je hem leest.

---

## 5. Besturing

Hier wint of verliest het spel. Daarom is dit het eerste wat we bouwen en testen.

### Kantelen: de telefoon is de drone

Je houdt het toestel liggend en draait het als een stuur. Kantel je het 20 graden, dan helt de drone ook
20 graden. **De horizon blijft daardoor waterpas in jouw kamer**: je draait het toestel om het landschap
heen. Dat voelt logisch en geeft minder kans op misselijkheid.

| Beweging | Drone | Bereik |
|---|---|---|
| Draaien als een stuur | Helling en bocht | ± 30°, dode zone 2°, rond het midden iets rustiger |
| Voorover of achterover | Dalen of klimmen | ± 20° vanaf je eigen houding |
| Rechterduim ingedrukt | Gas | 12 naar 20 m/s |
| Linkerduim ingedrukt | Remmen, krappe bocht | 12 naar 6 m/s |
| Tik met twee vingers | Nulstand opnieuw instellen | |

Je begint nooit met een kalibratiescherm. De houding waarin je op "Vliegen" tikt, is de nulstand.

### Duimen: het scherm is de zender

- **Links** sturen: links en rechts voor de bocht, omhoog en omlaag voor de hoogte. De stick verschijnt
  waar je duim neerkomt.
- **Rechts** gas: omhoog is sneller, omlaag is remmen.

**Gas en rem blijven altijd in beeld.** Bij kantelen zijn het twee ronde knoppen, bij duimen een hendel die onder je duim
verschijnt. De knop die je indrukt licht op, en rond het gas loopt een ring vol met je snelheid. Vraagt een opdracht om gas of
rem, dan klopt die knop even.

**Waar snelheid goed voor is:**

- **In een take** krijg je punten per gevlogen meter. Met gas haal je dus meer meters uit één accu, en de ronde over de Turfmarkt haal je alleen zo.
- **In een race** telt alleen je tijd.
- **De rem** maakt je bocht bijna de helft krapper. Handig in de stegen, en nodig bij het carillon.
- De flow loopt niet sneller op boven de 8 m/s. Gas is dus voor de afstand, rustig sturen voor de vermenigvuldiger.
- In de stand Piloot worden het twee echte zendersticks (mode 2: gas en yaw links, pitch en roll rechts).

Beide manieren sturen dezelfde vier acties aan (*bocht*, *hoogte*, *gas*, *rem*). Toetsenbord en gamepad
haken op dezelfde laag in.

### Makkelijk in, diep onderin

| Stand | Hulp | Score |
|---|---|---|
| **Toerist** | Houdt hoogte en vaart vast, stuurt bochten mooi rond, duwt je zacht weg van muren, terugspoelen aan | × 1 |
| **Filmer** | Geen duwtje meer, zelf gas en rem, camerahoek instelbaar | × 1,5 |
| **Piloot** | Volledig handmatig, zwaartekracht, geen automatisch rechttrekken | × 2 |

### Wat Safari ons oplegt

| Beperking | Oplossing |
|---|---|
| Bewegingssensoren mogen pas na toestemming, gevraagd vanuit een tik | De vraag zit onder de knop "Vliegen met kantelen". Bij weigeren ga je zonder omweg verder met duimen |
| iPhone kan het scherm niet vergrendelen in landschap, ook niet als geïnstalleerde web-app | Staat het toestel op staandvergrendeling, dan **tekent de game zichzelf 90 graden gedraaid**. Kantelen draait het scherm dan nooit per ongeluk om. Het spel ziet zelf of het slot erop zit en vraagt er alleen om als dat niet zo is: één keer, en daarna pas weer als het beeld echt omklapte. Klapt het tijdens de vlucht om, dan draait het spel terug, staat het een derde seconde stil en komt het rustig weer op gang |
| iPhone kent geen volledig scherm voor webpagina's | Uitnodiging om de game op het beginscherm te zetten, pas na de eerste geslaagde take |
| Geen trilfunctie in Safari op iPhone | Lage bonk in het geluid en een korte schok in beeld |
| De sensoren werken alleen op de eigen site over https, niet zomaar in een ingesloten venster | De game krijgt een eigen domein en wordt niet in andere sites ingesloten |

---

## 6. Vluchtgevoel

Startwaarden voor de stand Toerist. Alles komt in één bestand (`tuning.ts`), nooit los in de code.

| Waarde | Start | Waarom |
|---|---|---|
| Kruissnelheid | 12 m/s | Past bij het ritme van de reels in smalle straten |
| Topsnelheid | 20 m/s | Voelt snel over de daken, blijft leesbaar |
| Draaisnelheid | 110°/s | Een steeghoek haal je zonder te stoppen |
| Vertraging invoer tot beeld | ≤ 60 ms | Daarboven voelt kantelen als varen |
| Beeldhoek | 100°, naar 112° bij gas | Groothoek geeft FPV zijn snelheid |
| Camera omhoog gekanteld | 20° | Zo zie je de horizon terwijl je naar voren helt |
| Botsstraal drone | 0,25 m | Kleiner dan hij oogt: net niet geraakt voelt als talent |
| Zachte duw (Toerist) | vanaf 1,5 m | Alleen bij schampen, nooit recht vooruit. Begon op 0,8 m; ruimer bleek nodig voor beginners |

**Snelheid voelen zonder zwaar te rekenen.** Bladeren, regen of sneeuw schieten langs de lens. De randen
krijgen strepen. De motor zingt hoger, de wind trekt aan. Bij een passage onder 0,6 meter hoor je een
korte *zoef* die klinkt naar het materiaal: steen is droog, blad ritselt, water sist, een steeg galmt.

**Misselijkheid.** Horizon vastzetten, kleinere beeldhoek, geen schokken en een rustige rand zijn elk
apart aan te zetten. Bij de systeeminstelling "Verminder beweging" staan ze meteen aan.

---

## 7. De stad

### Echte plattegrond, drie ringen detail

De basis is **3DBAG** van de TU Delft en 3DGI: alle gebouwen in Nederland met hun echte dakvorm, vrij te
gebruiken onder CC BY 4.0. We bouwen niet overal even gedetailleerd:

| Ring | Waar | Hoe |
|---|---|---|
| **A. Aanraakbaar** | Tot 15 m rond de routes | Met de hand gebouwde gevels, stoepen, bruggen, bomen en uithangborden |
| **B. Herkenbaar** | Rest van de binnenstad | 3DBAG-gebouwen; ramen, deuren en dakpannen komen uit de shader |
| **C. Silhouet** | Horizon | Vlakke daken in de nevel |

**Gemeten, niet aangenomen.** De binnenstad (ongeveer 800 bij 750 meter) telt in 3DBAG 2.335 gebouwen en 152.000
driehoeken. Zonder de onzichtbare tussenmuren blijven er 133.000 over. 339 van die gebouwen dateren van vóór 1700.
Water, bruggen, bestrating, groen en 906 bomen komen uit de Basisregistratie Grootschalige Topografie (BGT).

De ringen zijn het belangrijkste besluit voor de haalbaarheid. Wie op een meter afstand langs een gevel
vliegt, ziet alles. Wie eroverheen vliegt, ziet daken.

### Landmarks

| Landmark | Feit voor het kaartje | Rol in het spel |
|---|---|---|
| **Stadhuis** | Gebouwd tussen 1448 en 1450, vrij op de Markt vanwege brandgevaar | Eindshot van bijna elke route |
| **Sint-Janskerk** | Met 123 meter de langste kerk van Nederland, 72 Goudse Glazen | Dakenparcours en toegang tot de glaswereld |
| **De Waag** | Weeghuis aan de Markt uit 1668, ontworpen door Pieter Post | Icoon op Gracht en Markt |
| **De Zalm** | Herberg sinds 1551, met de gouden zalm boven de luifel | Icoon op Gracht en Markt |
| **Agnietenkapel** | Wat over is van het Sint-Agnietenklooster, van rond 1450 | Achter de Waag, voor wie buiten de route kijkt |
| **Arti Legi** | Tekenschool en kantongerecht uit 1855 | Aan de Markt |
| **Gouwekerk** | Gebouwd tussen 1902 en 1904, met een toren van 80 meter | Icoon en filmshot op Haven |
| **De Moriaan** | Gevel uit 1617, lang een tabakswinkel | Icoon op Haven |
| **Museum Gouda** | Het Catharina Gasthuis, voorgevel uit 1665 | Icoon op Haven |
| **Visbanken** | Vismarkt sinds 1588 | Precies vliegen op Haven |
| **Weeshuis, Jeruzalemkapel, Lazaruspoortje** | Uit 1643, 1497 en 1609 | De drie iconen op Stegen |
| **Ster op de Markt** | Rode en lichte steen in het plaveisel | Richtpunt voor de duik vanaf de daken |
| **De Roode Leeuw** | Korenmolen uit 1727 aan de rand van de binnenstad | Verre horizon, later een doorgang tussen draaiende wieken |

**Zo zijn ze gemaakt.** De plek, de breedte en de hoogte van elk pand komen uit 3DBAG, de indeling van de gevel uit foto's:
ramen, luiken, lijsten, ankers, opschriften en beeldhouwwerk. De doorgang van het Lazaruspoortje is echt open: over de brug,
onder het reliëf door en de tuin in, met ruim 60 centimeter aan elke kant. De tuinkant van het poortje is bedacht, want daar is
geen foto van. Enkele bomen die pal voor een bekende gevel stonden, zijn een paar meter opgeschoven.

![Stadhuis van opzij, De Moriaan, Museum Gouda, Weeshuis, Arti Legi, Visbanken, Lazaruspoortje en Jeruzalemkapel](concept/plekken.webp)

**Het Stadhuis** is apart nagemeten: de hoofdmaten uit 3DBAG, de gevels uit rechtgetrokken dronebeelden en foto's. De westkant
heeft zijn eigen indeling: een houten luifel met fietsen eronder, een rij smalle keldergaten en het reliëf van Sint-Joris met
de draak. De luiken zijn rood met twee witte vakken en staan half open.

![Het Stadhuis met links de westkant van de Markt](concept/stadhuis.webp)

**Vijftien gevels aan de Markt** zijn met de hand nagebouwd naar foto's, elk op zijn echte plek: zeven aan de westkant en acht
aan de zuidoostkant, onder de Sint-Jan. Vorm, kleur en ramen volgen de foto; de winkelnamen zijn verzonnen.

![De westkant van de Markt](concept/gevels.webp)

![De zuidoostkant van de Markt](concept/gevels-zuidoost.webp)

**Zeventien markante panden langs Haven en Stegen** staan er sinds de derde bouwronde naar foto's, met breedte, goot en nok uit 3DBAG:

| Route | Panden |
|---|---|
| **Stegen**, achter de Sint-Jan | Willem Vroesenhuis met het poortje uit 1614, Kosterhuis, Tapijthuis, Steenhouwerij, De Vier Heemskinderen, Dubbele Buurt 1 |
| **Haven**, heen en terug | De Zon, bank Oosthaven 1 en 2, 't Vergulde Lam, Het Dubbeld Ancker, De Réunie, Concordia, met het groene pakhuis en Westhaven 26 ernaast, Oosthaven 31, Westhaven 34, Theodorushuis (Westhaven 33) |

Concordia (Westhaven 27) en het Theodorushuis (Westhaven 33) zijn gemaakt naar foto's van de opdrachtgever; die foto's staan niet in het
project. Op Concordia's foto staan ook het groene pakhuis en de linkerhelft van Westhaven 26; de rechterhelft is het spiegelbeeld. De straat langs de Westhaven ligt ongeveer twee meter hoger dan de grond
achter de huizen, en 3DBAG telt vanaf die lage kant. Vijf panden daar zijn daarom 0,7 tot 2,5 meter verlaagd (`ZAKT` in `iconen.ts`), met de
hoogtekaart AHN als controle. De steen boven de poort van het Theodorushuis is leeg, want de tekst is op de foto niet te lezen. Opschriften zijn oude huisnamen, geen winkelmerken van nu. De Zon ligt vlak naast het begin van Haven; zijn voorgevel zie je alleen als je van de
route af gaat.

![De markante panden langs Haven en Stegen](concept/markant.webp)

**De tuin bij het Willem Vroesenhuis** ligt er zoals op de foto's: het gietijzeren hek op een bakstenen muurtje, de rode beuk met zijn
brede kroon, heesters en varens langs de Jeruzalemstraat, geraniums langs het plein, bankjes, een borstbeeld op een zuil, een bronzen beeld en
de laatste grafsteen. De vormen van de twee beelden zijn vereenvoudigd.

![De tuin bij het Willem Vroesenhuis](concept/tuin.webp)

**De Sint-Jan** is opnieuw gebouwd naar foto's: de toren met zijn banden, galmgaten, klok en spits, en de hele kerk met haar kapellen,
topgevels, steunberen en dakruiters.

**De Gouwekerk** heeft rondom spitsboogramen met glas in lood, een fries van boogjes onder de dakrand en een met leien beklede
vieringtoren met galmgaten en pinakels, ook naar foto's.

**Alle andere gevels** krijgen een van vijftien bouwstijlen die bij het bouwjaar past, van renaissance met trapgevel tot
wederopbouw. Een stijl bepaalt steen, dak, raamvorm, roeden, omlijsting, luiken, banden, kroonlijst en topgevel. Buren
verschillen van elkaar, en minder dan een op de tien huizen is wit. Kale muren aan straten en stegen hebben ramen, deuren, muurankers en
geschilderde muurreclames met verzonnen namen. Aan de lantaarns op de Markt hangen bloemenmanden; in pijpaarde hangen er kransen en
loopt er een lichtsnoer onder elke lijst.

**Het gevelboek** laat die gevels zoveel mogelijk kloppen met het echte Gouda. Van 395 huizen langs de negen routes zijn de kleur van de muur, het
aantal ramen naast elkaar en, waar het te zien was, de raamvorm, de lijst en de top met het oog afgelezen van de open schuine luchtfoto's van
Beeldmateriaal Nederland en van de foto's van de Rijksdienst voor het Cultureel Erfgoed. Van nog eens 355 huizen is alleen de kleur van de muur
gemeten. De kleur van het dak klopt voor alle panden, want die staat op elke luchtfoto. Winkels en cafés zitten in de panden waar ze volgens de BAG
ook echt zitten; wat er in de etalage ligt en wat er op de gevel staat, is verzonnen. Zes huizen die in de 3D-kaart een verdieping te hoog waren,
zijn verlaagd. Elke muur heeft zijn eigen goothoogte uit de 3D-kaart, zodat een hoge voorgevel tot bovenaan ramen heeft, ook als er een laag
achterhuis bij hoort. Oude huizen krijgen het aantal verdiepingen dat er op foto's te tellen is: een gevel van elf tot dertien meter heeft er drie,
niet vier. Al het andere past bij het bouwjaar. De tabel staat in
`tools/stad/gevelboek.txt`, zonder adressen, en `gevelboek.py` maakt er `gevelboek.json` van.

**Het Stadhuis brandt in de game wel.** Het echte gebouw staat in de steigers tot ongeveer midden 2027. De
kaarsen van Gouda bij Kaarslicht, normaal zo'n 1.500 achter de ramen van het Stadhuis, branden er dit jaar
niet. In Rakelings staat het er zonder steigers, met alle kaarsen aan. Dat is een sterk verhaal voor de
stad en voor de pers.

### Leven in de stad

| Plek | Gouden uur | Pijpaarde |
|---|---|---|
| **Markt** | Weekmarkt met tien kramen, rijen Goudse kaas, bloemenkar, notenkar, draaiorgel en ballonnen | IJsbaan met schaatsers en lichtsnoeren, vijf kersthuisjes, vuurkorven en verse kerstbomen te koop. Voor het Stadhuis een kerstboom van zestien meter met cadeaus, een arrenslee en rendieren van licht |
| **Gracht en haven** | Eenden, zwanen, sloepen met opvarenden, een tjalk, waterlelies, reddingsboeien | Dennenslingers op de brugleuningen, lichtsnoeren met sterren van gevel tot gevel, boompjes op de sloepen |
| **Straten** | Banken, stoepborden, fietsenrekken, geparkeerde auto's, katten, honden aan de lijn | Kransen op deuren en lantaarns, boompjes bij de winkels, lampjes in de bomen en onder de dakrand |
| **Steeg en winkelstraat** | Waslijnen, en vlaggetjes waar je onderdoor vliegt | Waslijnen, en zeven lichtsnoeren met een ster |
| **Lucht** | Twee luchtballonnen in de verte, meeuwen op nokken en lantaarns | Alleen meeuwen |

**De stad reageert op je.** Kom je laag over, dan vliegen de duiven op, maken een rondje en landen weer. Eenden schieten
opzij. In de herhaling gebeurt dat opnieuw, omdat het volgt uit waar de drone is. Botsen met dieren kan niet. Met de
kramen, de huisjes en de kerstboom wel. Was, vlaggetjes en lichtsnoeren geven mee.

**Kaarsen achter de ramen.** In pijpaarde staat bij veel huizen een kaarsenboog op de vensterbank, een knipoog naar Gouda bij
Kaarslicht. Hoe later op de avond, hoe feller alle lampjes branden. De lichtjes die je moet pakken hebben als enige een
grote gloed en een spoor van pijlen, zodat je ze niet met de versiering verwart.

### Routes

| Route | Naar | Sfeer | Leert |
|---|---|---|---|
| **1. Van gracht naar Markt** | Herfstreel | Gouden uur | Sturen, hoogte, de duik |
| **2. Steegjes** | Steegjesreel | Avondschemer, hard licht en donker | Precisie, de Loop-bonus |
| **3. Kaarslicht** | Sneeuwreel | Sneeuw, blauw uur, kaarsen | Lange lijn, orbit om het Stadhuis |
| **Bonus: door het glas** | Geen reel | Glas-in-lood | Vlieg door een kerkraam en de hele stad verandert in glas |

**Zo is het nu gebouwd:** negen routes in drie niveaus, naar de Goudse gilden: Leerling (makkelijk), Gezel (gemiddeld) en Meester
(moeilijk). Alles is meteen open; het niveau helpt alleen bij het kiezen. Elke ronde past op één accu. Bij Turfmarkt en Gouwe lukt dat
alleen met gas, en drie routes krijgen een grotere accu: Kleiweg en hofjes 120 seconden, de Chocoladefabriek 100 en de Sint-Jan 90.

| Route | Lengte | Niveau | Iconen filmen | Precies vliegen | Filmshot |
|---|---|---|---|---|---|
| **Gracht en Markt** | 781 m | Leerling | Stadhuis, De Waag en De Zalm | 80 meter vlak langs gevels of water | Een rondje om de toren van de Sint-Jan |
| **Haven** | 692 m | Leerling | Gouwekerk, De Moriaan en Museum Gouda | Onder het dak van de Visbanken door | Van het water omhoog met de Gouwekerk in beeld |
| **Kleiweg en hofjes** | 1168 m | Leerling | Vrouwetoren, Hofje van Cincq en Hofje van Letmaet | Het smalle water achter de huizen helemaal uit | Na de hofjes omhoog tot boven de daken, met de Sint-Jan in beeld |
| **Turfmarkt en Gouwe** | 1070 m | Gezel | Sint-Joostkapel, Oud-Katholieke kerk en Visbanken | 150 meter aan één stuk vol gas, laag over het water | De Gouwe volgen met de toren van de Gouwekerk in beeld |
| **Daken en torens** | 737 m | Gezel | Agnietenkapel, Arti Legi en Sint-Janskerk | Vijf tellen met de rem ingedrukt langs het carillon | Van boven de daken de Markt op duiken, met het Stadhuis in beeld |
| **Tuinen achter de kerk** | 512 m | Gezel | Latijnse School, Swanenburghshofje en Lazaruspoortje | Laag door de museumtuin en door het straatje achter de kerk | Van boven de daken de tuinen in, met de Sint-Jan in beeld |
| **Stegen** | 604 m | Meester | Weeshuis, Jeruzalemkapel en Lazaruspoortje | De Stoofsteeg en de Kerksteeg helemaal uit | De Kerksteeg uit met het Stadhuis in beeld |
| **Door de Sint-Jan** | 433 m | Meester | Goudse Glazen, koorhek en orgel | Door het koorhek en onder het orgel door naar buiten | Na het koorhek omhoog, met het orgel in beeld |
| **Chocoladefabriek** | 752 m | Meester | De Doelen, het regenboogpad en de Chocoladefabriek | De grote trap van de bibliotheek op en onder de pergola door naar buiten | Het dakterras af met de toren van de Sint-Jan recht vooruit |

De bibliotheek in de Chocoladefabriek is van binnen nagebouwd naar foto's, met de zittrap, de vide en het café Kruim: de bar van groene
tegels onder de witte luifel, de krijtborden, de broodwand, de hoge tafels en de leunstoelen boven aan de trap. De naam en het logo zijn van
Kruim. Merken, titels en prijzen uit de foto's zijn weggelaten, en de balie bij de ingang staat zo dat er een drone langs kan
([`src/stad/kruim.ts`](../src/stad/kruim.ts)).

**Door de Sint-Jan** gaat echt door de kerk. Je vliegt de deur in de zuidbeuk binnen, langs de Goudse Glazen, om het koor heen, door het
koorhek, tussen de koperen kronen door het schip in, en onder het orgel en de toren naar buiten. Plattegrond, zuilen, gewelven en ramen
volgen de maten van de echte kerk. Alleen de twee doorgangen zijn ruimer, want er moet een drone door. De glazen zijn geen kopieën: het
zijn nieuwe beelden in de trant van de zestiende eeuw, met de onderwerpen die er in het echt ook zijn, gemaakt met Higgsfield. Hun kleur
valt op de vloer, want het licht in de zaal is met stralen door de glazen heen berekend, een keer voor het gouden uur en een keer voor de
winter ([`tools/kerk/licht.mjs`](../tools/kerk/licht.mjs)). Er lopen bezoekers rond, er zingt een koor, en het orgel speelt een koraal in de
toonsoort van de muziek: hoe dichter je erbij komt, hoe voller het klinkt, en buiten hoor je het zacht door de open deur. De zaal wordt
pas geladen als het menu er al staat, en wie binnen is, tekent de stad buiten niet. De maten staan in
[`src/stad/sintjan.ts`](../src/stad/sintjan.ts).

![In de Sint-Jan](concept/sint-jan.webp)

**Kleiweg en hofjes** loopt van de Agnietenkapel door de winkelstraat naar de Vrouwetoren, de toren van een verdwenen kapel, en langs de
Nieuwehaven terug, waar het Hofje van Cincq en het Hofje van Letmaet staan. In de hofjes wonen mensen. Daarom blijven de poorten dicht en
vlieg je er alleen langs. **Tuinen achter de kerk** gaat langs de Latijnse School met zijn poort uit 1666, over het Swanenburghshofje en
door de tuin van het museum naar het Lazaruspoortje. Daar loopt een steunbeer van de kerk als boog over de straat, zodat je er gewoon onderdoor
kunt; waar hij staat komt van de kaart, de vorm van de boog is een eigen invulling. De poorten, opschriften en topgevels zijn nagemaakt naar de foto's en beschrijvingen
van de Rijksdienst voor het Cultureel Erfgoed ([`src/stad/noord.ts`](../src/stad/noord.ts), [`src/stad/achter.ts`](../src/stad/achter.ts)).
De winkelnamen op de Kleiweg zijn verzonnen. Achter de singel, waar de kaart ophoudt, staan de echte panden van de stationsbuurt als eenvoudige
blokken met een dak, zodat de straat ergens op uitkijkt ([`tools/stad/noordrand.py`](../tools/stad/noordrand.py)).

![Kleiweg en hofjes, en Tuinen achter de kerk](concept/nieuwe-routes.webp)

Boven aan het keuzescherm staan alle routes naast elkaar als tegels, per niveau bij elkaar: de echte vorm van de route als rode lijn, een
korte naam en drie stippen voor de opdrachten. De gekozen tegel is rood en wijst naar de uitleg eronder, en op het witte stadsmodel erachter ligt
dezelfde route. Zo zie je in één oogopslag dat er iets te kiezen valt. Dezelfde rij staat op het scorebord en in de racekamer; daar
kiest degene die de race start. Een gehaalde opdracht blijft gehaald. Alle
routes zijn vanaf het begin open. Kaarslicht en het glas blijven op de plank.

**Wat je moet doen, staat steeds in beeld.** Voor de start zie je de shotlijst: je drie opdrachten als haltes aan de rode lijn. Vlieg je, dan
schuift die lijst weg en staat er rechtsboven nog één regel: wat je nu doet, waar, en hoe ver het nog is, zoals "Film / De Waag / 80 m" of
"Vlieg door / Kerksteeg". De regel kiest zelf wat het eerst aan de beurt is (`src/spel/wenken.ts`) en telt mee als je bezig bent: "60 van 150 m".
Het bordje bij die plek in de stad is geel, de andere zijn donker. Onder de accu staan de drie tekens van je opdrachten met een rand die volloopt.
**Haal je iets, dan zie je het terug.** Een foto uit je eigen vlucht schuift even in beeld, en op de uitslag hangen de foto's bij de opdrachten.
Bij een precieze vlucht of een filmshot komt er een foto van buitenaf bij, met je drone erop. Een tik speelt het stukje film. De foto's blijven op het toestel.

![Het keuzescherm met negen routes in drie niveaus](concept/routes.webp)

De niveaus zijn nagemeten met nagebootste spelers. Wie geoefend vliegt, botst op de zes routes van Leerling en Gezel
bij 2 van de 72 vluchten en op de drie routes van Meester bij 9 van de 48. Een beginner botst bij Leerling eens in de 41 tot 66 seconden, bij
Gezel eens in de 27 tot 68 en bij Meester eens in de 14 tot 92. Of echte spelers dezelfde volgorde ervaren, moet blijken.

**Gracht en Markt op straatniveau, 560 meter zonder de terugweg:**

| Stuk | Hoogte | Wat er gebeurt |
|---|---|---|
| Gracht langs de Zeugstraat | 3 m | Start onder de bomen, laag boven het water |
| Bostelbrug | 3 m | Scherp naar rechts, van gracht naar straat |
| Lange Tiendeweg | 4 m | Winkelstraat, smal, gevels aan beide kanten |
| Achter de Kerk | 8 naar 25 m | Omhoog langs de noordkant van de Sint-Jan, kerk aan je linkerhand |
| Toren | 26 m | Onthulling: alles helt naar rechts en de Markt ligt voor je |
| Markt | 5 tot 12 m | Duik, rondje om het Stadhuis, eindshot op de voorgevel |

**Terug naar je piloot.** Na het Stadhuis klimt de route over de daken terug naar de start. Zo is het een ronde van 781
meter, die in één take past. Bij de piloot gaan de lichtjes weer aan.

**Zo weet je waar je heen moet:**

- **Lichtspoor:** een dunne draad met lichtende pijlen, zestig meter vooruit, net onder de lijn waar je vliegt. De pijlen hellen mee in de bocht en gaan door elk lichtje.
- **Volgende plek:** rechtsboven staat waar je heen vliegt en hoe ver het nog is, bijvoorbeeld "Bostelbrug 120 m".
- **Pijl aan de rand:** alleen als je de route kwijt bent of de verkeerde kant op kijkt.
- **Straatnaam:** vlieg je een straat in, dan komt onderin de naam op, bijvoorbeeld "Lange Tiendeweg". Na ruim drie seconden
  vervaagt hij weer. Een zijstraat die je alleen kruist telt niet mee, en boven de twintig meter blijft het stil.
- Bij een race loopt het spoor langs je eigen lijn. Uitzetten kan bij Instellingen, voor wie zijn eigen shot zoekt.

De route zonder terugweg duurt op kruissnelheid 47 seconden, vol gas 28. De volgorde van ruimtes past precies op de herfstreel en op de
kaart. Of de maker ook echt deze straten vloog, moet de maker bevestigen. De straten van de steegjesreel kan ik uit
het beeld niet met zekerheid benoemen.

![Kaart van het centrum, gebouwen gekleurd naar bouwjaar](concept/kaart.webp)

*Donkerrood is van vóór 1700, roze van vóór 1900, grijs is jonger, zwart zijn de Sint-Jan en het Stadhuis.*

### Een tweede stad: rond Langerhuize in Amstelveen

Hetzelfde spel, een andere plek: het hoofdkantoor van KPMG, met de A9 erlangs. Het heeft een eigen site, eigen routes en een eigen
scorebord per route. De naam KPMG staat alleen op het gebouw, zoals in het echt, in dertien verstopte grapjes en in de regel dat het spel geen product van KPMG is.

| Route | Karakter | Lengte |
|---|---|---|
| Langs de vinnen | Rustig: langs de natuurstenen vinnen op de hoeken | 865 m |
| Laan van Langerhuize | Pittig: laag langs de laan en het ziekenhuis | 763 m |
| Door de daktuinen | Lastig: tussen de bomen en onder de zwevende vergaderzalen | 776 m |
| Langs de A9 | Snel: vol gas over het water en onder het viaduct door | 975 m |
| Over de daken | Hoog: tussen de liftkernen door en dan de tuin in | 747 m |
| Door de garage | Krap: drie gangen tussen geparkeerde auto's, omhoog door het atrium en via het dak naar buiten | 368 m |

Het gebouw is met de hand gebouwd naar kaart, hoogtemetingen en openbare foto's: zes vleugels, groen glas, baksteen, zes vinnen, liftkernen met
schuine toppen en glazen vergaderzalen die uit de gevel hangen. De omgeving komt uit dezelfde kaarten als Gouda. De A9 en het viaduct staan
erin zoals op de kaart; in werkelijkheid wordt daar tot ongeveer 2029 gebouwd aan een bredere weg.

**De garage en het atrium** zijn nagemaakt naar foto's van binnen: betonnen kolommen, lange buislampen, een glimmende vloer, blauwe borden en
laadvakken; daarna de hal met bomen in potten, de mozaïekbar, de dubbele trap, de glazen lift en de witte balkons. De plattegrond van de garage
en het open luik in het glazen dak zijn verzonnen, zodat er een vlieglijn doorheen past. Afspraken voor binnen:

- **Langzamer.** Binnen vliegt de drone op 60% van zijn snelheid, en hij remt al tien meter voor de ingang af. Dat staat in
  `src/amstelveen/sim/botsing.ts`, naast de botsingen zelf.
- **Eigen licht.** In de garage komt het licht van de buislampen, in het atrium ook van de zon, die door het glazen dak valt en strepen trekt. Het
  wordt per plek uitgerekend, niet per lamp.
- **Wat je niet ziet, wordt niet getekend.** Binnen staat de stad uit, buiten de garage en het atrium. Daardoor is een beeld in de garage lichter dan
  een beeld buiten.
- **Lichtjes om de zes meter** in plaats van twaalf, want in een haarspeldbocht mag het spoor de hoek niet afsnijden.

**De maker van het spel** duikt op elke route één keer op, steeds in hetzelfde pak:

| Route | Waar |
|---|---|
| Langs de vinnen | Op een hoogwerker, een schone lens aan het lappen |
| Laan van Langerhuize | Bij een landingsplaats, met een afstandsbediening en een eigen drone |
| Door de daktuinen | Op een opblaasflamingo in de vijver |
| Langs de A9 | In een luchtballon die opstijgt zodra je eraan komt |
| Over de daken | In een strandstoel op een reddingspost, met de krant |
| Door de garage | In de glazen lift, die met je mee omhoog gaat |

Dichtbij draait het figuur zich naar je toe en zwaait. Zie je het even goed in beeld, dan verschijnt een kaartje met een portretje en telt het mee:
zes van de zes is compleet. 's Winters hoort er een kerstmuts bij. Het licht van je eigen drone valt zacht op het gezicht, zodat het ook in de schemer
herkenbaar blijft. Voor punten maakt het niets uit.

### Een derde stad: van het oude laboratorium naar de Markt in Delft

Hier begin je bij een neogotisch laboratorium uit 1903 aan het Rijn-Schiekanaal, dat nu een kantoor is, en vlieg je langs het water en onder de
Sebastiaansbrug door de oude stad in. De plattegrond is groter dan in Gouda, 896 bij 896 meter, en de routes verschillen flink in lengte. Daarom
heeft elke route zijn eigen accu.

| Route | Karakter | Lengte | Accu |
|---|---|---|---|
| Rond het laboratorium | Rustig: om het gebouw, langs de sterrenwacht en het water | 630 m | 75 s |
| Naar de Oostpoort | Snel: vol gas over het kanaal en onder de brug door | 1304 m | 100 s |
| Om de Nieuwe Kerk | Hoog: een rondje om de toren op zeventig meter | 929 m | 90 s |
| Door de poort | Lastig: door de landpoort en de waterpoort van de Oostpoort, langs het Oosteinde | 806 m | 90 s |
| De grote oversteek | Lang: van het laboratorium naar de Markt en over het Oosteinde terug | 2375 m | 180 s |

Met de hand gebouwd, naar kaart, hoogtemetingen en openbare foto's: het laboratorium met zijn torentjes en de glazen ingang, de dynamohal, de
sterrenwacht, de Sebastiaansbrug, de Oostpoort met de witte ophaalbrug, de Nieuwe Kerk, het Stadhuis, de Maria van Jesse, Hugo de Groot en Het
Blauwe Hart. Tram 19 rijdt over de brug, in een eigen Delfts blauw jasje. Het verkeer laat hem voor en stopt voor rood. In de winter staat de grote
kerstboom op de Markt. De naam van de huidige gebruiker van het laboratorium staat alleen op het gebouw en in de regel dat het spel geen product van
hen is.

### Een vierde stad: Waddinxveen

De hefbrug uit 1936 is hier het middelpunt. De plattegrond is 1600 bij 1600 meter, vier keer zo groot als die van Gouda, omdat de Brugweg, het
Gouweplein en de Wokkels ver uit elkaar liggen. Alleen rond de routes staat alles er tot in detail.

| Route | Karakter | Lengte | Accu |
|---|---|---|---|
| De Brugweg | Rustig: van de brug de straat in en achterlangs over de tuinen en de sloot terug | 1083 m | 115 s |
| Rond de Oranjelaan | Speels: over straat langs de school en de voorkant van Oranjelaan 1, onder de rode beuk door, om de Brugkerk en de Theo Thijssenschool | 754 m | 90 s |
| Over het Gouweplein | Lastig: langs de winkels, in de hal langs de roltrappen omlaag naar de lage straat, en over de daktuinen terug | 942 m | 125 s |
| Om de hefbrug | Hoog: onder de brug door en dan tot boven de torens | 855 m | 100 s |
| De ronde van Waddinxveen | Lang: van de Wokkels langs het gemaal en de Gouwe terug naar de Wokkels | 3283 m | 250 s |

Met de hand gebouwd, naar kaart, hoogtemetingen en foto's: de hefbrug met het brugwachtershuisje, het raadhuis, de Brugkerk, de school en Oranjelaan 1
van architect Stuurman, de Theo Thijssenschool, De Eendracht, Villa De Stoof en de rij huizen aan de Brugweg, de oude pastorie, landhuis Sonnevanck,
de herenhuizen aan de Nesse en de Zuidkade, de Remonstrantse kerk, het gemaal, een boerderij aan de Kanaaldijk, het oorlogsmonument, het Gouweplein met
De Kroon en de Wokkels. Dat plein ligt in het echt drieënhalve meter boven de weg aan de zuidkant, met de auto's eronder. Dat hoogteverschil zit er
ook in: roltrappen in de hal, een brede trap ernaast, een keermuur, de inrit van de garage en de lage straat erachter. Hoe laag de grond ergens ligt staat op
één plek (`laagte.ts`), zodat beeld, botsing, mensen en verkeer dezelfde hoogte gebruiken. De brug gaat echt open, voor een duwbak met zand of voor jou
als je er laag onderdoor wilt. Auto's en fietsers wachten dan voor de slagboom, en het verkeer op de kruising stopt voor rood. Er rijden treinen en er
is een trekker onderweg. Er zitten eenentwintig grapjes verstopt; bij het oorlogsmonument natuurlijk niet.

Ook de gewone huizen kloppen. Van ruim tweehonderd panden aan de Brugweg, de Oranjelaan, de Kerkweg-Oost, de Nesse en de Noordkade zijn de breedte,
de goot, de nok, de dakvorm, de ramen, de deuren, de kleuren, de dakkapellen en de zonnepanelen stuk voor stuk afgelezen van de open luchtfoto's uit
april 2026 van Beeldmateriaal Nederland. Die kijken aan de rand van het beeld zo schuin dat je de gevels ziet staan. De tabel staat in
`tools/waddinxveen/huizen.txt` en `huizen.ts` bouwt ze. De voortuinen, hagen, geparkeerde auto's en terrassen komen van dezelfde foto's
(`straatbeeld.txt`). Het gemeentehuis staat er met zijn plein, fontein en parkeerplaats, net als wat er sinds de laatste 3D-kaart is bijgebouwd. Wat van
boven niet te zien is, zoals een achtermuur in een steeg, is een redelijke gok. Het gebouw aan de Beukenhof is in het echt nog in aanbouw en staat er
volgens het ontwerp.

Zo'n grote kaart mag een telefoon niet meer kosten. Daarom is de stad in grotere tegels geknipt en krijgt alles voorbij 170 meter een eenvoudige versie
zonder dorpels, roeden en dakgoten. Toen de kaart van Gouda groter werd voor de Chocoladefabriek, kreeg die stad dat ook, voorbij 180 meter. Leg je een beeld
met en een beeld zonder over elkaar, dan zie je het verschil niet. Gemeten met dezelfde nagebootste grafische kaart, acht plekken per route:

| Per beeld, gouden uur | Gouda | Waddinxveen |
|---|---|---|
| Driehoeken, midden en zwaarste | 766.000 en 995.000 | 601.000 en 875.000 |
| Tekenopdrachten, midden en zwaarste | 253 en 399 | 233 en 363 |
| Rekentijd, midden en zwaarste | 485 en 729 ms | 439 en 580 ms |

Voor die uitbreiding waren dat in Gouda 655.000 en 1.014.000 driehoeken, 260 en 435 tekenopdrachten, en 472 en 689 ms. De route door de bibliotheek vraagt
iets minder dan de andere: in het midden 705.000 driehoeken en 413 ms. Het café Kruim kost binnen hooguit 27.000 driehoeken en geen enkele extra tekenopdracht.

Met negen routes bleef Gouda even snel. Op de Gracht, de Turfmarkt en de Daken heeft een beeld in het midden 819.000 driehoeken (eerst 747.000) en 243
tekenopdrachten (238), en is het klaar in 428 ms (436), vlak na elkaar gemeten. De Kleiweg en de tuinen zijn lichter: 638.000 driehoeken en 359 ms. Binnen in
de Sint-Jan is een beeld in 165 tot 219 ms klaar, met hooguit 185.000 driehoeken en 54 tekenopdrachten, want de stad buiten hoeft dan niet getekend te worden.

In de winter is Waddinxveen nog wat lichter. Het verkeer met de brug en de treinen kost samen een kwart milliseconde per beeld.

### Een tweede tijd: Gouda in 1450

Op donderdag 15 oktober 1450, 's ochtends, vlieg je van de IJssel naar de Markt. De knop Tijdreis in het menu gaat erheen en terug. Het is een eigen pakket op `/1450`, met dezelfde vlucht en besturing.

- **De sprong.** De eerste vlucht begint op de Markt van nu. Je vliegt om het stadhuis, dat steen voor steen wegwervelt tot de steigers van 1450
  overblijven; dan loopt de tijd als een golf over de Markt en vlieg je over Haven en kasteel naar de start. Het duurt vijftien seconden,
  is over te slaan en komt één keer per bezoek. Wie minder beweging wil, krijgt een korte versie met een stilstaande camera.
  De Markt van nu is zestien keer vastgelegd uit het echte spel en weer op de huizen geprojecteerd
  ([`tools/gouda1450/nu.mjs`](../tools/gouda1450/nu.mjs)); het stadhuis is het model van nu, in stenen geknipt.
- **Een route vol bochten.** Recht door de Dijkspoort terwijl het hek nog omhooggaat, langs de binnenkant van de muur en door een gat naar de kade,
  om de toren van de kapel, onder de was door over de achtererven, over de daken, onder de sluisdeur door en om de toren van de Sint-Jan de Markt op.
- **Een verhaal in vijf delen.** De stad wacht op je. Bij de Dijkspoort gaan valhek en deuren open en stroomt het volk naar binnen; op de kade
  draait de mastkraan een scheepsmast over je heen; in de Haven komt een schip onder zeil recht op je af; op de achtererven gooit de stad alles neer wat stinkt; op de Markt gaat een witte steen omhoog
  en kijkt iedereen ernaar. Wat er gaande is staat in [`src/gouda1450/stad/toneel.ts`](../src/gouda1450/stad/toneel.ts), wanneer het begint in
  [`src/gouda1450/spel/verloop.ts`](../src/gouda1450/spel/verloop.ts). Terugspoelen en de herhaling laten hetzelfde zien.
- **Het licht loopt mee met je plek:** blauwe mist met vuurkorven voor de poort, zon die erdoor breekt op de kade, goud in de Haven, helder op de Markt.
- **De klok en de tijdpoort.** In plaats van een accu loopt er een klok van zeven tot twaalf uur, en daarna slaat hij twaalf keer: samen 118 seconden.
  Ben je de Markt rond, dan opent voor het stadhuis een ring met de Markt van nu erin. In het laatste uur klopt de klok rood en hoor je hem tikken.
  Bij elke slag staat het cijfer groot in beeld en krimpt de ring; bij de twaalfde is hij dicht. Wie alleen het spoor volgt komt tijdens de slagen aan.
  Zes stunts draaien de klok elk vijf minuten terug (valhek, mast, zeil, was, sluisdeur, kerktoren), en bij elk deel zie je of je voor of achter ligt.
  Het beeld in de ring komt uit het echte spel ([`tools/gouda1450/poort.mjs`](../tools/gouda1450/poort.mjs)).
- **Een vieze stad.** Mesthopen met vliegen, privaten, huiden van de looier, slachtafval en keukenresten; modder tegen de gevels en aan de zomen,
  lekstrepen, roet en mos; stro en schuim op bruin water. Mestkuilen, leerafval en een opgehoogde Markt zijn zeker; waar elke hoop ligt is eigen keuze.
- **Een volle stad:** zo'n 1200 mensen, met varkens, ganzen, honden en kippen, turf, vaten, manden en vuurtjes. Een rekenhulp zet alles neer
  zonder deuren, lopers of de vlieglijn in de weg te staan ([`tools/gouda1450/drukte.mjs`](../tools/gouda1450/drukte.mjs)).
- **Hout, steen en loof.** Kades zijn natte eiken planken met algen tot de waterlijn, balken zijn massief met de nerf in de lengte, poorttorens van witte natuursteen.
  De kleuren en het mos zitten in [`src/gouda1450/beeld/shaders`](../src/gouda1450/beeld/shaders), de vormen in [`src/gouda1450/stad`](../src/gouda1450/stad).
- **Een route van negen haltes:** Dijkspoort, Kasteel, Uiterste Brug, Noodgodskapel, stadskraan, Donkere Sluis, Markt, het stadhuis in aanbouw en de tijdpoort.
- **Streng bij de bronnen.** Water, muur, grote gebouwen en de breedte van de huizen volgen kaarten, akten en stadsrekeningen. Elk kaartje eindigt
  met een van vier tekens: zeker, waarschijnlijk, van elders of eigen keuze ([`src/gouda1450/spel/feiten.ts`](../src/gouda1450/spel/feiten.ts)).
- **Klopt dit?** Een kaartje in het menu en op de uitslag. Per plek (route, IJssel, Haven, Markt, mensen) staat een beeld uit het spel naast een oude kaart
  of prent, met dezelfde genummerde punten in beide en per punt een van de vier tekens. Het laatste blad noemt wat we zelf kozen en de bronnen
  ([`src/gouda1450/scherm/kloptinhoud.ts`](../src/gouda1450/scherm/kloptinhoud.ts)). Tekst en beelden laden pas als iemand het opent.
- **Eigen keuze** zijn de spits van de Sint-Jan, hoe ver het stadhuis was, de indeling van de bouwplaats, de gevel van elk huis, de kleur van de kleren,
  de waterstand, de huizen buiten de muur, waar iedereen loopt, wat er op straat ligt, wat er gebeurt als je eraan komt, de vuurkorven en de tijdpoort.
- **Proef:** punten, records en album blijven op het toestel. Er gaat niets naar het scorebord. De muziek is nog die van het gewone Gouda.
- **Gemaakt van:** hout, platte tegels, leem en riet met eigen stoffen, mensen in kleding van toen, en rook uit de schoorstenen.
- **Snelheid:** langs de route heeft een beeld in het midden 597.000 driehoeken en 160 tekenopdrachten, en is het klaar in 319 ms op dezelfde
  softwarekaart waar de Gracht van nu 630 ms kost. In de sprong is dat 400 tot 730 ms. Voor je het menu ziet, haalt 1450 vier megabyte op;
  de sprong komt daarna binnen en is 2,2 megabyte.

### Goudse grapjes

Langs de negen routes zitten achtentwintig grapjes verstopt, van een siroopwafel die op een schoorsteen warm ligt te worden tot de drone die in de
bibliotheek niet welkom is. Vlieg je er dichtbij genoeg langs en kijk je er even naar, dan heb je er een gevonden: een belletje, een kaartje met
twee zinnen, en een foto in je album. Punten levert het niet op, en in een race telt het niet mee. Eentje houdt van sneeuw en
is er alleen in pijpaarde. Wat er op de kaartjes over vroeger en nu staat klopt: de 72 ramen en de 123 meter van de Sint-Jan, de stadsrechten van
1272, de drie millimeter per jaar waarmee de binnenstad zakt. De figuren zijn zelf gemaakt ([`src/stad/grapfiguren.ts`](../src/stad/grapfiguren.ts));
waar alles staat, staat in [`src/stad/verstopt.ts`](../src/stad/verstopt.ts). Een test controleert dat je ze allemaal kunt zien als je de routes vliegt, en
dat er niets in de vlieglijn staat.

### Kaartjes

Elk landmark dat je goed kadert, levert een kaartje op met jouw eigen shot, één feit en de bron. Zo leer je
Gouda kennen zonder ooit een leesscherm te openen. Tijdens het vliegen staat het feit als ondertitel onder in beeld, over de
straat heen, zodat het pand en de gevels ernaast vrij blijven. Het laatste kaartje nodigt je uit om de route te lopen.

### Album

Alles wat je haalt, komt in je album. In het menu ligt een waaiertje met je laatste drie foto's; tik erop en je bladert door drie tabbladen:

- **Takes.** Per route een rij met de drie opdrachten. Heb je er een gehaald, dan staat er een foto van dat moment, en tik je erop dan
  vliegt je eigen take nog een keer. Wat je nog niet hebt, staat er als leeg vakje met wat je moet doen.
- **Kaartjes.** De gebouwen die je goed hebt gekaderd, met hun feit en bron.
- **Verstopt.** De grapjes die je hebt gevonden. De rest blijft een raadsel.

Er worden geen films bewaard. Het album onthoudt alleen het stukje vlucht rond de opdracht, een paar kilobyte, en tekent het beeld opnieuw in de
stad van nu ([`src/spel/album.ts`](../src/spel/album.ts), [`src/scherm/album.ts`](../src/scherm/album.ts)). Bij de kaartjes en de grapjes kiest
[`src/spel/uitkijk.ts`](../src/spel/uitkijk.ts) zelf een plek met vrij zicht; wat rijdt of glijdt kijkt de camera na. Alles blijft op je eigen toestel. Had je al opdrachten gehaald voordat
het album er was, dan zoekt het die moment voor moment terug in je beste take.

---

## 8. Beeld: drie richtingen, één stad

Alle drie de impressies tonen hetzelfde moment: je bent net langs de toren van de Sint-Jan gescheerd, je
helt, en de Markt klapt open. De gebouwen staan steeds op dezelfde plek. **Dat is ook hoe het technisch
werkt:** één stad, waarbij alleen materiaal en licht wisselen.

De proefvlucht bewijst dat. Dit zijn echte schermbeelden van dezelfde plek in de drie stijlen, zonder handwerk aan
de huizen. Je wisselt live, terwijl je vliegt.

![Drie schermbeelden uit de proefvlucht](concept/proefvlucht-stijlen.webp)

### 1. Gouden uur

![Gouden uur](concept/1-gouden-uur.webp)

De reels, vertaald naar een spel. Grote rustige vlakken, geschilderde kleurverlopen, warm strijklicht tegen
blauwgroene schaduw, nevel die de verte platslaat.

- **Sterk:** meest herkenbaar, meest directe vertaling van de reels.
- **Prijs:** duizenden gevels moeten elk een geloofwaardige kleur en raamindeling krijgen.

### 2. Goudse Glazen

![Goudse Glazen](concept/2-goudse-glazen.webp)

De stad als glas-in-lood, naar de beroemde ramen van de Sint-Jan. Loodlijnen volgen de echte randen van de
gebouwen, het licht komt van achteren, kleur valt over het plein.

- **Sterk:** bestaat nergens anders. Eén screenshot en je weet welk spel het is.
- **Prijs:** minder leesbaar op topsnelheid, dus vermoeiend als hoofdstijl.

### 3. Pijpaarde

![Pijpaarde](concept/3-pijpaarde.webp)

Alles gemodelleerd in witte pijpaarde, de klei waarmee Gouda in de achttiende eeuw honderden
pijpenmakerijen draaiende hield. Verse sneeuw, blauw uur, en als enige kleur het kaarslicht achter de ramen.

- **Sterk:** rustig, warm en het lichtst te renderen. Obstakels lees je meteen.
- **Prijs:** seizoensgebonden, en minder direct verbonden met de zomerse steegjes.
- **Aangepast tijdens het bouwen:** helemaal wit maakte de huizen te gelijk. Nu ligt er een waas van klei en rijp over de
  gevels en zie je baksteen, pleister en deuren eronder terug. Kerstgroen, rood en kaarslicht mogen volle kleur hebben.
- **Later losgelaten:** sinds de grafische ronde is de winter een echte winteravond in volle kleur. De witte klei leeft voort in de
  menu's en op de kaart van je vlucht: daar is Gouda een maquette met boombollen van klei.

### Zo ziet het spel er nu uit

Dit zijn schermbeelden uit het spel zelf, dus geen impressies. Op de tweede rij links is de take bijna om: de zon staat laag boven de haven. Daaronder de route Stegen en vier bekende panden.

| | |
|---|---|
| ![De weekmarkt naast het Stadhuis](concept/spel-markt.webp) | ![De gracht langs route 1](concept/spel-gracht.webp) |
| ![Zonsondergang boven de haven](concept/spel-avond.webp) | ![De Markt met kerst, in de winter](concept/spel-pijpaarde.webp) |
| ![Laag door de straten op de route Stegen](concept/spel-stegen.webp) | ![De Waag, De Zalm, de Agnietenkapel en de Gouwekerk](concept/panden.webp) |

Je kiest het gouden uur of winter (pijpaarde) met het schuifje op het startscherm, of onder Instellingen. Goudse Glazen als beloning is nog niet gebouwd; de ramen
van de Sint-Jan staan er wel al in.

### Van geschilderd naar bijna een foto

De eerste versies hadden grote, rustige vlakken, zoals de impressies. Op verzoek van de opdrachtgever is het beeld daarna zo echt
mogelijk gemaakt. **Aan het spel zelf veranderde niets**: botsvormen, routes, lichtjes, wandelaars en 174 nagespeelde vluchten
zijn tot op het laatste cijfer gelijk aan de versie ervoor.

| Wat | Hoe je het ziet |
|---|---|
| **Lucht en zon** | Echte wolkenluchten voor gouden uur, schemer en winter. De zon gloeit, werpt stralen tussen de bomen en zakt tijdens je take |
| **Steen, dak en straat** | Fotorealistische baksteen, pannen, lei en klinkers met reliëf. Elke steen vangt het strijklicht |
| **Water** | De gracht spiegelt huizen, bomen en lichtjes. Er drijft blad op, in de winter ijsschotsen |
| **Bomen** | Volle takken met fijn blad. 's Winters kaal, met rijp en lampjes. Vlak bij de drone wijkt het blad, zodat je de weg blijft zien |
| **Winter** | Sneeuw die in banen van de daken glijdt, lantaarns die de gevels verlichten, sparrenslingers en een grote kerstboom |
| **Mensen** | Wollen jassen met plooien, gebreide sjaals en mutsen, spijkerstof en een natuurlijke huid |
| **Verte** | De stad loopt door tot aan de horizon en lost op in de nevel |
| **Camera** | Filmkleuren, gloed rond fel licht, en een oog dat went aan licht en donker |

### Menu's: Eén lijn

| | |
|---|---|
| ![Het startscherm in het gouden uur](concept/menu-goud.webp) | ![Hetzelfde startscherm in de winter](concept/menu-winter.webp) |

De menu's hebben één idee: **je vlucht is een rode lijn**. Die lijn is echt, geen plaatje. Hij hangt in de stad, loopt
door de keuzes van het menu, draait om de toren van de Sint-Jan en eindigt bij de drone. Kies je Vliegen, dan begint daar je take.

- **Titel:** het woord Rakelings heeft een eigen vorm. Een kleine drone komt van links over de rode lijn binnen, weeft voor en achter de
  letters langs, tikt de punt van de i weg en gaat zelf op die plek hangen. De letters buigen mee met zijn wind, en de punt stuitert over
  de n, de g en de s van de titel af. Daarna maakt de drone af en toe een looping door de letters, ook als je op de titel tikt.
- **Startscherm:** Vliegen (in je eentje), Samen racen (met vrienden), Scorebord en Instellingen zijn punten op de lijn. Bij
  Samen racen hangen er drie drones aan de lijn in plaats van één. Racen tegen je eigen lijn heet Versla jezelf en staat
  bij de routes en op de uitslag, dus altijd bij het vliegen in je eentje. Daaronder kies je je besturing en
  schuif je tussen gouden uur en winter. De stad erachter verandert meteen mee.
- **Instellingen:** drie bladen, Spel, Vliegen en Meer. Elke keuze is een kort stuk lijn met punten.
- **Uitslag:** Gouda als wit kleimodel, met jouw vlucht als rode lijn en de drone die hem navliegt. Hooguit vier
  bijschriften wijzen je beste momenten aan, bij een race de gemiste poorten. Met één knop wissel je naar de film. Na een take
  staan je drie opdrachten er met de foto van het moment zelf. Een tik op een foto speelt dat stukje van je vlucht.
- **Altijd terug:** op de uitslag, de routekeuze, het racescherm en het scorebord staat rechtsboven op dezelfde plek een
  donkere knop Menu. Pauze, het schermslot en de testronde hebben naast de hoofdkeuze een knop Naar het menu. Tijdens het
  vliegen stop je met het kruisje linksboven.
- **Letters:** Federo voor titels en knoppen, een heruitgave van de Feder-Grotesk van Jakob Erbar uit 1909, die past
  bij het Goudse plateel uit die tijd. Hanken Grotesk voor kleine tekst en cijfers. Beide zijn vrij te gebruiken (OFL).
- **Kleuren:** crème, donker wijnrood en het rood uit het wapen van Gouda.
- **Staand:** een telefoon met schermvergrendeling toont het menu rechtop. Daar loopt de lijn van boven naar beneden.

![De uitslag: een nagemaakte vlucht als lijn door de stad](concept/uitslag-kaart.webp)

### Besluit: begin met pijpaarde, open met het gouden uur

- **Bouw eerst in pijpaarde.** 3DBAG levert gebouwen zonder textuur, dus wit. In elke andere stijl ziet
  zo'n ruwe stad er onaf uit. In deze stijl is dat *het ontwerp*. Het eerste prototype oogt daardoor meteen
  als een echte game.
- **Maak het gouden uur daarna de hoofdstijl.** Het is de belofte van de reels en het beeld waarmee je de
  game laat zien.
- **Bewaar het glas als beloning.** Haal je een perfecte take, dan vlieg je door een raam van de Sint-Jan en
  verandert de wereld. Kort, spectaculair en precies daarom bijzonder.

---

## 9. Geluid

- **Drone:** motortoon volgt gas en belasting, met een lichte zwaai in bochten.
- **Ruimte:** droog op de Markt, galm in de steeg, dof onder een brug.
- **Stad:** het carillon als bakens. Je hoort de toren voordat je hem ziet.
- **Muziek:** één thema per route in drie lagen. Flow opent de lagen, een crash laat alleen de wind over.
- Elk geluidssignaal heeft een beeldsignaal, want veel telefoons staan op stil.

**Nu gebouwd:** motor, wind, klokken met galm bij een landmark, klapperende vleugels als duiven opvliegen, portofoon, klapper, terugspoelen en een toon per
trede flow. Alles wordt in het toestel zelf gemaakt. Muziek en galm per plek ontbreken nog.

---

## 10. De reel: waarom mensen dit delen

Tijdens het vliegen bewaren we geen video, maar je bewegingen. Na afloop rendert de game de vlucht opnieuw,
beeld voor beeld, zonder haast. Dat heeft drie voordelen:

1. **Mooier dan live.** Omdat het niet in real time hoeft, middelen we per beeld acht tussenstappen. Je
   krijgt echte bewegingsonscherpte, die tijdens het spel te zwaar is.
2. **Staand of liggend.** We draaien de camera naar 9:16 in plaats van je beeld af te snijden.
3. **Een kleine regie.** Kies normaal, vloeiend of een vertraging op je beste rakelmoment.

De reel duurt hooguit 30 seconden, eindigt met routenaam, keurmerken en "Gevlogen in Rakelings, Gouda", en
gaat via het deelmenu van de telefoon naar elke app. Er gaat niets naar een server.

Techniek: WebCodecs op iOS 26 en nieuwer, met MediaRecorder als terugval op oudere toestellen.

---

## 11. Techniek

| Onderdeel | Keuze | Reden |
|---|---|---|
| Bouw | Vite en TypeScript | Lichter dan een webframework; het spel is één scherm |
| 3D | three.js met WebGL 2 | De shaders uit `gouda-game` zijn herbruikbaar en het draait ook op toestellen zonder iOS 26. Overstap naar WebGPU blijft open |
| Botsing en afstand | `three-mesh-bvh` | Eén structuur voor botsen, rakelen en doorgangen |
| Simulatie | Vaste stap van 120 Hz, los van het beeld | Zelfde vlucht op elk toestel; nodig voor ghosts en replays |
| Menu's en HUD | HTML boven het canvas | Scherpe tekst, toegankelijk, veilig rond Dynamic Island |
| Opslag | Op het toestel; alleen naam en scores ook online | Geen account, geen e-mailadres, geen wachtwoord |
| Online | Supabase voor scorebord en kamers, WebRTC tussen de toestellen | Je plek gaat rechtstreeks naar je vrienden, dat is sneller en kost niets |
| Later online | Supabase | Een ghost is een klein bestand met bewegingen, geen video |

### Scorebord

Per route een bord voor Vliegen (je beste takes) en een voor Samen racen, van deze week en van altijd. Je kiest zelf een naam van hooguit zestien
tekens; pas dan gaat er iets naar het bord. Lukt dat niet, dan wacht de score op het toestel en gaat hij later mee.

- **Geen account.** Het toestel maakt een geheime sleutel. De database bewaart daar alleen een afdruk van.
- **Alleen vijf functies zijn bereikbaar.** De tabellen zelf zijn van buiten dicht. De database rekent elke score na:
  hij moet kunnen op die route, en je kunt nooit meer vliegtijd melden dan er echt voorbij is gegaan.
- **Eerlijk is eerlijk:** dat houdt knoeien tegen, maar niet iemand met veel tijd en kennis. Het spel draait in de browser.
- **Namen** gaan langs een lijst met woorden die niet mogen. De lijst staat alleen in de database.
- **Wissen** kan onder Instellingen, op het blad Meer. Wie een jaar niet vliegt, wordt vanzelf vergeten.

De opbouw staat in `supabase/migrations`.

### Samen racen

Een speler opent een race en deelt de code van vijf letters. Iedereen tikt op Klaar, de opener kiest de route en start.
De toestellen zetten hun klok gelijk en tellen op hetzelfde moment af. Je ziet de drones van de anderen in hun eigen
kleur met hun naam erboven. Botsen kan niet: je vliegt dwars door elkaar heen.

| | |
|---|---|
| Per race | Hooguit 8 drones |
| Tegelijk online | 200 spelers met een race open, de grens van het gratis Supabase-plan. Alleen vliegen telt niet mee |
| Baan | De route zelf, met elke 40 meter een poort. Een poort missen kost 2 seconden, een botsing 1 |
| Valt de server weg | De race gaat door tussen toestellen die rechtstreeks verbonden zijn |
| Lukt rechtstreeks niet | Dan loopt je plek via de server, met ongeveer een seconde vertraging bij acht spelers |

Een botsing zet je voortaan terug op de racelijn. Eerst kwam je terug op je eigen spoor, en dan kon je tegen dezelfde
muur blijven hangen.

**Getest** met twee en drie browsers en met zeven nagespeelde tegenstanders, ook via de echte server. **Nog niet getest**
tussen echte telefoons op een mobiel netwerk.

### Van kaart naar spel

```
3DBAG (LoD 2.2) → knippen op de binnenstad → vlakken labelen (muur, dak, goot) → gevels herkennen
→ topgevels, lijsten, dakkapellen, schoorstenen, bruggen en straatmeubilair erbij, volgens regels
→ strijklicht vooraf berekenen → shader kleurt per stijl en per moment van de dag
```

Het Stadhuis en de toren van de Sint-Jan zijn los gebouwde modellen. De andere huizen krijgen hun gevel uit bouwjaar,
breedte en vorm. Zo staat er bij een smal pand uit 1650 een trapgevel, zonder handwerk per huis. De bouwstijl van een huis
past in één getal per hoekpunt; `src/stad/stijlen.ts` kiest hem en de gevelshader tekent hem. De handgemaakte
panden aan de Markt staan in `src/stad/marktpanden.ts`, de andere bekende gevels in `src/stad/panden.ts` en `src/stad/iconen.ts`.

**Fotografische texturen.** Baksteen in twee soorten, pleister, zandsteen, lei, dakpannen, klinkers, gras, schors, sneeuw en
gevallen blad zijn beelden van een stuk muur of grond van één tot drie meter. Ze zijn met AI gemaakt (Higgsfield), net als de drie luchten, de takken,
de etalages en de woonkamers, zonder echte winkels of herkenbare mensen. De kleur van een huis komt nog steeds uit de shader: een textuur
voegt alleen korrel, voegen en reliëf toe. Elke rij stenen schuift een eigen stuk op, zodat je geen herhaling ziet.
`tools/stad/stof.py` maakt ze naadloos en rekent het reliëf uit. Samen met de luchten zijn ze 3,5 MB.

**Licht.** Het strijklicht van tevoren berekend, plus een scherpe zonneschaduw rond de drone en een grove voor de hele stad.
's Winters en 's avonds verlicht elke lantaarn de gevels, de sneeuw en de mensen om zich heen; `src/beeld/lampen.ts` legt daarvoor een kaart aan met de
dichtstbijzijnde lamp per plek.

**Mensen.** Negentien figuren met Higgsfield gemaakt, van kaasboer tot kerstman, met eigen kleuren per persoon en 40
bewegingen. Hun handen zitten echt om wat ze vasthouden (`tools/stad/houding.py`), en wie naast elkaar staat lijkt nooit op elkaar. Bij
fietsers, schippers en wie iets drinkt rekent het spel per persoon uit hoe de armen en benen buigen, zodat iedereen het stuur, de trappers,
de helmstok en zijn eigen mond raakt (`src/beeld/volk.ts`). De stap volgt de afgelegde weg, zodat voeten niet over de straat glijden.

![De kaasmarkt naast het Stadhuis, met kaasdragers, kramen en een bloemenkar](concept/spel-kaasmarkt.webp)

**Leven in de straten.** In de straten en langs de grachten lopen, zitten en fietsen ruim twee keer zoveel mensen als eerst: 526, waar het er
233 waren. Er zijn fietsers en bakfietsen op vaste rondjes, varende sloepen, kinderen met een bal of een sneeuwpop, een schilder, een accordeonist,
hengelaars, vegers en een glazenwasser. Wie je ziet aankomen, zwaait soms. `tools/stad/leven.py` kiest de plekken op de echte kaart: vrij van muren, van het
water en van de lage vlieglijn. `src/stad/leven.ts` maakt er mensen en spullen van. Wie verder dan 50 meter weg is, zit in één gezamenlijke menigte van twee
vormen; bankjes, fietsen en bloempotten zijn per buurtje van 48 meter samengevoegd. Een beeld kost daardoor bijna evenveel tijd als ervoor: 679 tegen
672 milliseconden in een nagebootste grafische kaart.

**Het laadscherm.** Terwijl de stad laadt, zie je Gouda als papieren maquette die van links naar rechts kleur krijgt. De drone trekt de rode lijn mee met
wat er echt binnen is, en er staat steeds een ander weetje over de stad. Het laatste beeld gaat vloeiend over in de echte stad (`src/begin.ts` en `src/scherm/voorfilm.ts`).

**Kramen, boten en auto's.** Wat je van dichtbij ziet, komt uit Higgsfield: kaas-, groente- en broodkraam, draaiorgel, bloemenkar, wafelkar, kersthuisje,
arrenslee, tjalk, sloep, terrasje, zwaan, eenden en vier verzonnen auto's. `tools/stad/spullen.py` geeft ze de maten van wat er al stond, dus je botst er op
dezelfde plek tegenaan, en maakt van elk model drie vormen van fijn naar grof. De auto's staan op echte parkeervakken die je vanaf een route ziet.

**Dieren en straatspullen.** Zevenendertig modellen komen van Polyfork, waarvan zeventien voor de winter. `tools/stad/modellen.mjs` haalt ze op,
maakt ze lichter en zet ze samen in één bestand van 100 kB. Kaas, ballonnen, ijs, lichtsnoeren, vlaggetjes, sterren en vogels in de
vlucht zijn zelf gebouwd. Kaarsen, deurkransen en lampjes onder de dakrand tekent de gevelshader, en de lampjes in de
bomen zitten in de boom zelf; dat kost geen extra tekenopdrachten. `tools/stad/dingen.py` zoekt op de echte kaart plekken die vrij zijn van muren, looproutes en
terrassen, en loopt van elke vogel de hele vliegbaan na.

De labels *muur* en *dak* plus het bouwjaar per pand zijn alles wat de shader nodig heeft om een stijl toe te
passen. Zo kost een nieuwe stijl een materiaal, geen nieuwe stad.

### Budget per beeld

`gouda-game` haalt op de telefoon ongeveer 200 tekenopdrachten en 270.000 driehoeken in de zwaarste scène. Een
drone ziet meer en sneller, dus we blijven eronder.

| | Budget uit het ontwerp | Nu gemeten |
|---|---|---|
| Beeldsnelheid | 60 per seconde, resolutie past zich aan | 60 op een iPhone 15, gemeten vóór de grafische ronde. Daarna nog niet gemeten |
| Tekenopdrachten | ≤ 150 | 149 tot 317 op elf vaste plekken |
| Driehoeken | ≤ 250.000 | 265.000 tot 876.000 op elf vaste plekken |
| Schaduw | Eén kaart rond de speler; de rest is ingebakken | Een scherpe kaart rond de drone, een grove voor de hele stad |
| Naverwerking | Geen extra renderstappen; kleur en vignet zitten in de shader | Nagloed, zonnestralen, schaduw in hoeken, spiegeling, snelheidsvervaging en filmkleur. In de stand Vlot staan ze uit |
| Eerste vlucht | ≤ 6 MB downloaden, de rest laadt tijdens het menu | 5,7 MB voor het menu, 11 MB samen met muziek en modellen |

**Met de mensen, voorwerpen en auto's uit Amstelveen** werd een beeld niet zwaarder maar lichter: op elf vaste plekken gemiddeld 15% minder
rekentijd dan de versie ervoor (5 tot 31% per plek), gemeten in een nagebootste grafische kaart, met 8 tot 36% minder driehoeken. Wat ver weg is, buiten beeld valt of
niet in het water te zien kan zijn, wordt niet meer getekend. Het werkgeheugen bleef gelijk. Op een iPhone is dit nog niet gemeten.

**Wat de grafische ronde kost.** Een beeld vraagt ruim twee keer zoveel tekenwerk als ervoor: 681 tegen 319 milliseconden in een
nagebootste grafische kaart, op dezelfde acht plekken. Op een iPhone 15 verwachten we nog steeds 60 beelden per seconde, op een
iPhone 13 wordt het krap. **Dat is een schatting, geen meting.** Bij Beeld: Automatisch grijpt het spel zelf in als het hapert. Het
levert eerst scherpte in, dan de spiegeling en de schaduw in hoeken, en pas daarna de rest van de nabewerking. Eén losse hapering telt niet mee.

*De rest van dit hoofdstuk beschrijft de rondes daarvoor.*

De nieuwe stad gaat dus ruim over het oude budget heen: tot bijna drie keer zoveel driehoeken (met de markt, de dieren en de kerst rekent een beeld zo'n 7 tot 8% langer dan daarvoor, gemeten zonder grafische kaart). **Eerste meting op een echte
iPhone** (22 december, iPhone 15): 60 beelden per seconde op volle scherpte, de traagste 1% op 55, met
569.000 driehoeken en 125 tekenopdrachten. De sensor komt 60 keer per seconde door en is 11 milliseconden oud bij het
tekenen. De iPhone 13, de ondergrens, moet nog gemeten worden. Haalt hij het niet, dan gaan eerst de losse bladeren en de
gevels in de verte eruit.

**Na de grafische ronde** (texturen, nieuwe Sint-Jan, nieuwe mensen) is die meting op de iPhone nog niet herhaald. Mensen,
fietsen en lantaarns buiten beeld worden niet meer getekend. Op acht vaste plekken zijn er daardoor minder driehoeken dan
ervoor. Een beeld kost wel iets meer rekentijd: in een nagebootste grafische kaart 308 milliseconden, tegen 266 en 300 in
twee metingen van de oude versie. Of een iPhone dat merkt, moet de volgende testvlucht uitwijzen.

**Met de markt en de dieren** komen er op dezelfde plekken 7 tot 9 tekenopdrachten bij en ongeveer 12% driehoeken. De
rekentijd steeg in die nagebootste kaart van 305 naar 311 milliseconden, vlak na elkaar gemeten.

**Met de bekende panden, rijkere gevels en nieuwe mensen** komen er in de vlucht 12% driehoeken bij (464.000 naar 521.000) en
8 tekenopdrachten (128 naar 136). De rekentijd per beeld bleef gelijk: 400 tegen 396 milliseconden. Het menu werd 13% zwaarder.

**Met de bouwstijlen en de panden naar foto's** komen er ongeveer 5% driehoeken bij en hooguit 2 tekenopdrachten. In drie
metingen tegen de vorige versie was een beeld 0, 6 en 9% trager; de metingen zelf schommelen ook een paar procent. Klein werk
zoals klossen, bloembakken en stoeppaaltjes staat alleen binnen 65 meter van een route. Op een iPhone is dit nog niet gemeten.

**Met de acht plekken naar foto's** komen er 1 tot 3% driehoeken bij en geen tekenopdrachten. De rekentijd per beeld ging in
drie metingen met een nagebootste kaart 2 tot 3% omhoog, de laatste keer van 353 naar 364 milliseconden.

**Met de Sint-Jan, de markante panden en de tuin** kost een beeld op de acht vaste plekken ongeveer 5% meer rekentijd, en langs de haven
en bij de tuin ongeveer 11%. Dat is het gemiddelde van twee metingen in de nagebootste kaart; ze liepen uiteen van 0 tot 19%. Op een
iPhone is dit nog niet gemeten.

Bomen kennen vier stappen in detail. Verderop vallen er twijgen weg, maar pas als ze al tot niets gekrompen zijn. De takken die blijven
zijn precies dezelfde, dus een boom verspringt niet als je dichterbij komt.

### Uit `gouda-game` te hergebruiken

- **Blender-MCP** (`bpy-mcp`): Blender zonder scherm, draait in deze omgeving al (versie 5.2.3).
- **Modellen als startpunt:** trap-, klok- en tuitgevels, Waag, De Zalm, ophaalbrug, kade, bomen,
  lantaarn, eend en duif. De Sint-Jan is daar alleen een silhouet en moet opnieuw, net als het Stadhuis.
- **Lessen:** één tekenopdracht per model, vast aantal lampen, aanpasbare resolutie, getallen in `tuning.ts`.
- **Skills:** `game-feel`, `camera-systems`, `input-systems`, `level-design`, `performance-optimization` en de
  drie `threejs`-skills. De overige zijn voor andere engines en blijven hier weg.

---

## 12. Toegankelijkheid en toon

- Volledig speelbaar met één duim: automatisch gas, alleen sturen.
- Knoppen minstens 44 punten groot, tekstcontrast minstens 4,5 op 1, geen flitsen boven 3 keer per seconde. De bijna lege accu gloeit alleen langzaam.
- Geen echte winkelnamen of herkenbare mensen in de straten. Uithangborden krijgen Goudse knipogen.
- In het laadscherm één eerlijke zin: in het echt vlieg je niet boven mensenmenigten en houd je je drone in
  zicht.

---

## 13. Bouwplan

Elke stap eindigt met iets speelbaars en een harde toets. Halen we de toets niet, dan gaan we niet verder.

| Stap | Wat er staat | Toets |
|---|---|---|
| **0. Vliegt het?** | De echte stad in eenvoudig pijpaarde, kantelen en duimen, op een echte iPhone | Vijf mensen zonder uitleg: vier vliegen binnen drie pogingen 20 seconden zonder crash **en pakken 8 lichtjes** |
| **1. Is dit Gouda?** | Route 1 op echte 3DBAG-data in pijpaarde | Een Gouwenaar noemt drie plekken goed. 60 beelden per seconde op een iPhone 13 |
| **2. Nog één keer** | Rakel, flow, kader, CUT!, accu, uitslag | Testers beginnen uit zichzelf een vijfde take |
| **3. Race** | Eigen lijn als parcours, ghosts | Een tweede poging is gemiddeld sneller dan de eerste |
| **4. Gouden uur** | Hoofdstijl, handgemaakte gevels langs route 1, geluid | Screenshot naast de impressie: dezelfde game |
| **5. Reel** | Opnieuw renderen, 9:16, deelmenu | Van uitslag naar deelmenu in minder dan 30 seconden |
| **6. Routes** | Steegjes, Kaarslicht, bonus door het glas, kaartjes | Klaar om te publiceren |

### Waar we staan

**Stap 0 tot en met 4 zijn gebouwd, en van stap 6 de routes, inmiddels negen. Geen enkele toets is al gehaald**, want die vragen echte mensen en een echte iPhone.
We bouwen vooruit op verzoek van de opdrachtgever; de toetsen blijven gelden voordat we het spel breed delen.

| Stap | Gebouwd | Ontbreekt nog |
|---|---|---|
| 1. Gouda | De verrijkte stad met de Markt en bijna dertig herkenbare panden langs de routes | Het oordeel van een Gouwenaar |
| 2. Take | Rakel, flow, kader, doorgang, eindshot, terugspoelen, accu, vier keurmerken, kaartjes | Standen Filmer en Piloot |
| 3. Race | Poorten op je eigen lijn, je ghost, Stagiair, Piloot en Meester, herhaling met wisselende camera's | Echte ingevlogen ghosts |
| 4. Gouden uur | Zakkende zon, hoofdstijl en pijpaarde, geluid | Muziek, vergelijking met de impressie door anderen |
| 6. Negen routes | In drie niveaus, elk met drie opdrachten; een ervan gaat dwars door de Sint-Jan | Kaarslicht, door het glas |
| Extra: samen | Scorebord per route, live racen met een code | Een proef met echte telefoons |

De ghosts Stagiair, Piloot en Meester vliegen jouw lijn, maar trager of sneller. Echte ingevlogen ghosts komen later.

### Stap 0: gebouwd, nog niet gehaald

De testronde uit stap 0 zit onder Instellingen, op het blad Meer. De code is een schone opzet in TypeScript (`src/`), los van de proefvlucht.

**Waarom er lichtjes bij de toets kwamen.** De hulp van Toerist houdt een drone zonder enige besturing 20 seconden in de
lucht. De oude toets had dus niets bewezen. Langs route 1 hangt nu een slinger die heen en weer zwaait. Wie niets doet,
pakt er in 20 seconden hooguit 5; een handige nagebootste speler minstens 11. Het resultaat vermeldt ook hoeveel testers
alleen de oude eis haalden.

**Vooraf afgesteld met nagebootste spelers.** Zij zien met vertraging, sturen te veel bij en hebben trillende handen.
Dat is geen bewijs, wel een vaste maat: verslechtert een aanpassing het vluchtgevoel, dan valt een test om.

| | Uit het ontwerp | Nu |
|---|---|---|
| Zachte duw begint op | 0,8 m | 1,5 m |
| Afremmen voor een gevel tot | 45% | 35% |
| Crash bij een klap recht op de muur vanaf | 42% van de vaart | 55% |
| Sturen rond het midden | rechtlijnig | rustiger, bij 30° gelijk |

**Wat de toets nog moet uitwijzen:** of echte mensen het zonder uitleg kunnen, met kantelen en met duimen apart. En de
beeldsnelheid op een iPhone 13; het meetpaneel onder Instellingen laat die zien. Bomen zijn geen obstakel: door een kruin vliegen mag en levert punten op. De routes zelf gaan er niet meer doorheen, want dan zie je de stad niet: bomen vlak bij de vlieglijn staan iets opzij of hebben een hoge kruin waar je onderdoor vliegt.

### Grootste risico's

| Risico | Gevolg | Aanpak |
|---|---|---|
| Kantelen voelt traag of onnauwkeurig | De kern valt weg | Stap 0 gaat alleen hierover. Duimen is een volwaardig alternatief, geen noodoplossing |
| Scherm draait om tijdens een bocht | Crash buiten je schuld | Gedraaid tekenen bij staandvergrendeling, zelf herkennen of het slot erop zit, even stilstaan bij een omklap, bereik tot 30° |
| 3DBAG is van dichtbij te grof | Vlakke dozen op ooghoogte | Ring A met de hand; routes smal houden |
| Te veel handwerk aan gevels | Project strandt halverwege | Eerst één route van begin tot eind af, dan pas de tweede |
| Misselijkheid | Mensen haken af | Horizonkoppeling, comfortopties vanaf stap 0 testen |

### Bewust niet in versie 1

Racen tegen onbekenden, vrije vlucht door heel Gouda, dronetuning, levende menigtes, geld verdienen.

---

## 14. Besluiten

Genomen op 22 december 2026.

| Onderwerp | Besluit |
|---|---|
| **Stijl** | Bouwen in pijpaarde, gouden uur als hoofdstijl, glas als beloning voor een perfecte take |
| **Titel** | *Rakelings* |
| **Klok** | Een accu die zichtbaar leegloopt. De politieagenten uit eerdere versies zijn eruit |
| **Routes** | Negen routes in drie niveaus (Leerling, Gezel, Meester), elk met drie opdrachten, allemaal direct open |
| **Samen** | Live racen met een code, zodat je alleen tegen bekenden vliegt |
| **De maker** | @into.thewildt krijgt een naamsvermelding. Verdere samenwerking is nog niet besproken |
| **Ondergrens** | iPhone 13. De iPad is bijzaak: hij werkt mee, zonder harde eis |

**Nog open:** aan de maker vragen of de vermelding goed is, of route 1 klopt, en of meedoen leuk lijkt. Zegt de maker
ja, dan kan die zelf een ghost invliegen. Tot dan heet de snelste ghost *Meester*.

---

## Bronnen

- Langerhuize in Amstelveen: <https://www.wessels-zeist.nl/nl/projecten/kpmg-hoofdkantoor-amstelveen>, <https://mvds.nl/home/portfolio/kpmg-langerhuizen>,
  <https://www.consultancy.nl/nieuws/kpmg-betrekt-nieuw-hoofdkantoor-in-amstelveen>. Straatnaam uit 1967:
  <https://www.visitamstelveen.nl/en/locations/3810716299/panel-1-laan-van-de-helende-meesters>. A9:
  <https://www.rijkswaterstaat.nl/wegen/projectenoverzicht/a9-badhoevedorp-holendrecht>
- 3DBAG, licentie en verplichte vermelding "© 3DBAG by tudelft3d and 3DGI": <https://docs.3dbag.nl/en/copyright>
- Water, bruggen, bomen en bestrating: BGT via PDOK, CC0 1.0: <https://api.pdok.nl/lv/bgt/ogc/v1>. Straatnamen langs
  de route gecontroleerd met de PDOK Locatieserver.
- Straatnamen in beeld: Nationaal Wegenbestand (NWB) via PDOK, CC0 1.0, in de schrijfwijze van de BAG:
  <https://service.pdok.nl/rws/nationaal-wegenbestand-wegen/wfs/v1_0>
- Sint-Janskerk, 123 meter: <https://www.canonvannederland.nl/nl/page/439570/de-goudse-glazen>, 72 ramen:
  <https://sintjan.com/english>
- Stadhuis, bouwjaren en verbouwing: <https://www.goudsepost.nl/nieuws/nieuws/433950/stadhuis-nog-een-keer-open-voor-publiek-gratis-rondleidingen->,
  vrijstaand vanwege brand: <https://erfgoedbekeken.nl/gouda-stadhuis>, rijksmonument 16843:
  <https://monumentenregister.cultureelerfgoed.nl/monumenten/16843>
- Gouda bij Kaarslicht 2026, kaarsen, Waag en renovatie tot midden 2027:
  <https://marches-de-noel.fr/nl/kerstactiviteiten/gouda>
- Pijpenmakers in Gouda, 349 fabrieken in 1749: <http://www.maanstof.nl/goudsepijpen/geschiedenis.html>
- Willem Vroesenhuis: <https://rijksmonumenten.nl/monument/16995>, <https://www.diegoude.nl/publicaties/oud-gouda/het-oude-mannenhuis>,
  <https://nl.wikipedia.org/wiki/Willem_Vroesenhuis>
- Sint-Jan, bouwgeschiedenis: <https://rijksmonumenten.nl/monument/16722>, <https://www.archimon.nl/zuidholland/gouda.html>
- Huizen aan de haven: <https://www.dbnl.org/tekst/sten009monu10_01/sten009monu10_01_0043.php>,
  <https://monumentenregister.cultureelerfgoed.nl/monumenten/16969>, <https://welkomingouda.nl/blog/historisch-gouda-14-iconische-monumenten>
- De Roode Leeuw: <https://isgeschiedenis.nl/nieuws/de-geschiedenis-van-gouda-in-5-historische-gebouwen>
- Schermvergrendeling en volledig scherm op iOS: <https://openpwa.net/reference/manifest/orientation>,
  <https://videojs.org/docs/guides/fullscreen>
- Bewegingssensoren in Safari: <https://www.privacypixtools.com/blog-why-tilt-games-do-not-work-on-game-portals.html>
- WebCodecs en MediaRecorder in Safari: <https://www.testmuai.com/learning-hub/webcodecs-browser-support>,
  <https://www.testmuai.com/learning-hub/mediarecorder-browser-support>
- Droneregels, open categorie: <https://dronechiefs.nl/no-fly-zones-nederland>
- 3D-modellen van dieren, kramen, straatspullen en kerstversiering: <https://polyfork.dev>, vrij te gebruiken in games, ook commercieel en zonder
  naamsvermelding: <https://polyfork.dev/licensing>
- Reels: @into.thewildt op Instagram, als inspiratie gebruikt met medeweten van de opdrachtgever.

De drie sfeerimpressies zijn met AI gemaakt (Higgsfield), met stills uit de reels als referentie. Het zijn
ontwerpbeelden, geen screenshots.
