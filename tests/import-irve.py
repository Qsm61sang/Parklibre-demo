"""Convertir le CSV consolidé IRVE 2.3.1 en catalogue local, sans contacts."""
import csv, json, sys
stations = {}
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')):
    if (r['condition_acces'] != 'Accès libre' or r['station_deux_roues'].lower() != 'false'
        or r['consolidated_is_lon_lat_correct'].lower() != 'true'
        or r['date_mise_en_service'] > '2026-12-17'):
        continue
    try:
        lat, lon = (round(float(r['consolidated_'+k]), 6) for k in ('latitude','longitude'))
    except ValueError:
        continue
    if not (0 < abs(lat) <= 90 and abs(lon) <= 180):
        continue
    name = r['nom_station'].strip() or r['nom_enseigne'].strip()
    address = r['adresse_station'].strip()
    parking = int(r['implantation_station']=='Parking public')
    key = (lat,lon,name,address,parking)
    mask = sum(1<<i for i,k in enumerate(['2','combo_ccs','chademo','ef','autre']) if r['prise_type_'+k].lower()=='true')
    stations[key] = stations.get(key,0) | mask
rows = [[*k,v] for k,v in sorted(stations.items())]
print(len(rows),sum(r[4] for r in rows))
json.dump(rows,open(sys.argv[2],"w",encoding="utf-8"),ensure_ascii=False,separators=(',',':'))
