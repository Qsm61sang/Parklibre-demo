"""Generate the bundled Grenoble inventory from SMMAG GeoJSON (ODbL)."""
import json
from pathlib import Path
import sys
import urllib.request

url = 'https://data.mobilites-m.fr/api/points/json?types=parking'
data = json.loads(Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(url,timeout=15).read())
sites = {}
for feat in data['features']:
    p = feat['properties']
    if str(p['insee']) != '38185' or p['type_usagers']!='tous' or p['type']!='parking':
        continue
    key = p['id']
    lon,lat = feat['geometry']['coordinates']
    if key in sites or not key.startswith('38185-P-') or not (45.1<lat<45.25 and 5.6<lon<5.85):
        raise ValueError(key)
    sites[key] = [p['nom'],lat,lon,p['nb_places']]
if not sites:
    raise ValueError('Inventaire absent')
print('const grenobleSites='+json.dumps(sites,ensure_ascii=False,sort_keys=True)+';')
