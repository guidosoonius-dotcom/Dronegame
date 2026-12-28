#!/bin/bash
# Haalt de open data van het centrum op en bakt de bestanden voor de proefvlucht.
# Gebruik: tools/stad/maak.sh WERKMAP UITMAP   (nodig: curl, python3 met numpy, scipy, pillow, mapbox_earcut)
set -e; h=$(cd "$(dirname "$0")" && pwd); w=$1; o=$2; mkdir -p "$w/city/t" "$w/city/bgt" "$o"
for x in $(seq 108180 100 108780); do for y in $(seq 446900 100 447500); do echo $x $y "$w/city/t"; done; done | xargs -P 5 -L 1 bash "$h/haal_3dbag.sh"
for c in waterdeel overbruggingsdeel vegetatieobject_punt begroeidterreindeel wegdeel; do echo $c "$w/city/bgt"; done | xargs -P 3 -L 1 bash "$h/haal_bgt.sh"
bash "$h/haal_nwb.sh" "$w/city"; python3 -I "$h/straten.py" "$w" "$o"
# zon: richting 238 graden, 17 graden hoog
python3 -I "$h/bak.py" "$w" "$o" 238 17
python3 -I "$h/grond.py" "$w" "$o"
python3 -I "$h/groen.py" "$o" -396 -490 1020 # het gras van de museumtuin, dat op de basiskaart ontbreekt
python3 -I "$h/gevels.py" "$w" "$o"
python3 -I "$h/aankleding.py" "$w" "$o"
python3 -I "$h/bruggen.py" "$w" "$o"
python3 -I "$h/dingen.py" "$w" "$o" # na aankleding.py; loopt ook de vliegbanen van de vogels na
node "$h/modellen.mjs" "$w" "$o" # modellen van Polyfork; nodig: npm i --ignore-scripts meshoptimizer in WERKMAP/npm
python3 -I "$h/licht.py" "$w" "$o" 288 # ongeveer anderhalve minuut rekenen
# Wat daarna met de hand is bijgewerkt, draai je los, in deze volgorde: oost.py (buurt van de Chocoladefabriek), punten.py en noord.py (Kleiweg, hofjes en tuinen), snoei.py (kruinen uit de vlieglijnen).
