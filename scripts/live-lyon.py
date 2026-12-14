"""Generate public Lyon car-park coordinates from the official LPA GeoJSON."""
import json,sys
rows={}
for feature in json.load(open(sys.argv[1]))['features']:
    p=feature['properties']
    if p['publicaccess'] is not True:
        continue
    lon,lat=feature['geometry']['coordinates']
    capacity=next((c['mv:maximumValue'] for c in p['capacity']
                   if c['mv:validForVehicle']=='mv:Car' and not c.get('mv:userGroup')),None)
    assert p['identifier'] not in rows and 45<lat<46 and 4<lon<5.2
    rows[p['identifier']]=[lat,lon,capacity]
print('const lyonSites='+json.dumps(rows,sort_keys=True,indent=None)+';')
