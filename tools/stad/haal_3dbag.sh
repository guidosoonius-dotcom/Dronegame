#!/bin/bash
# usage: fetch.sh x y outdir ; pages through one 100 m tile
x=$1; y=$2; o=$3; i=0; u="https://api.3dbag.nl/collections/pand/items?bbox=$x,$y,$((x+100)),$((y+100))&limit=100"
while [ -n "$u" ]; do f=$o/t_${x}_${y}_$i.json
 curl -s -f -L --retry 3 --retry-delay 2 -m 40 -o $f "$u" || { echo "FAIL $x $y $i"; exit 1; }
 u=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));print(next((l['href'] for l in d['links'] if l['rel']=='next'),''))" $f); i=$((i+1)); done
