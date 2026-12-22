#!/bin/bash
# Straten met hun naam uit het Nationaal Wegenbestand (CC0), in RD. Gebruik: haal_nwb.sh UITMAP
curl -s -f --retry 2 -m 60 -o "$1/nwb.json" "https://service.pdok.nl/rws/nationaal-wegenbestand-wegen/wfs/v1_0?service=WFS&version=2.0.0&request=GetFeature&typeNames=nwbwegen:wegvakken&srsName=EPSG:28992&outputFormat=application/json&count=1000&bbox=108130,446860,108870,447600,EPSG:28992" || { echo "FAIL nwb"; exit 1; }
