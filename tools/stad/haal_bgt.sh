#!/bin/bash
c=$1; o=$2; i=0; u="https://api.pdok.nl/kadaster/bgt/ogc/v1/collections/$c/items?bbox=4.7052,52.0083,4.7156,52.0150&crs=http%3A%2F%2Fwww.opengis.net%2Fdef%2Fcrs%2FEPSG%2F0%2F28992&f=json&limit=1000"
while [ -n "$u" ] && [ $i -lt 8 ]; do f=$o/${c}_$i.json; curl -s -f --retry 2 -m 40 -o $f "$u" || { echo "FAIL $c"; exit 1; }
 u=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));print(next((l['href'] for l in d['links'] if l['rel']=='next'),''))" $f); i=$((i+1)); done; echo $c $i pages
