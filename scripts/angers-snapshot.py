"""Convert Overpass JSON from overpassQuery([47.4675,-.5625],true)
with 8000/6400 m radii and out body instead of meta. ODbL 1.0.
"""
import json, sys
doc=json.load(open(sys.argv[1]))
if doc.get('remark') or not doc['elements']:
    raise ValueError('Incomplete extract')
tags=set('name access amenity parking highway capacity capacity:disabled fee maxheight maxstay park_ride motor_vehicle vehicle motorcar restriction condition wheelchair fee:conditional fee:interval access:conditional motor_vehicle:conditional vehicle:conditional motorcar:conditional restriction:conditional condition:conditional maxstay:conditional charge:conditional'.split())
rows=[]
for el in doc['elements']:
    row={k:el[k] for k in ('type','id','lat','lon','center','geometry') if k in el}
    row['tags']={k:v for k,v in el['tags'].items() if k in tags or
                 (k.startswith('parking:') and k.split(':')[-1] not in {'charge','opening_hours','contact','phone','email','note'})}
    rows.append(row)
json.dump(dict(asOf=doc['osm3s']['timestamp_osm_base'],elements=rows),sys.stdout,separators=(',',':'),ensure_ascii=False)
