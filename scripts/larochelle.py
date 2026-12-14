"""Public CSV from La Rochelle. Serve an atomic same-origin snapshot only."""
import csv, datetime as dt, io, json, os, re, sys, tempfile, time, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

URL = 'https://opendata.agglo-larochelle.fr/sites/default/files/dataset/5ab/f904f-38c3-4fae-b510-49ce1a60f7bd/od_parking_dispo.csv'
PARIS = ZoneInfo('Europe/Paris')

def stamp(raw):
    local = dt.datetime.fromisoformat(raw)
    if local.tzinfo:
        return local.astimezone(dt.timezone.utc)
    instants = {local.replace(tzinfo=PARIS, fold=f).astimezone(dt.timezone.utc) for f in (0,1)}
    if len(instants)!=1:
        raise ValueError('Heure locale ambiguë ou inexistante')
    return instants.pop()

def parse(text, now):
    rows = []
    skipped = 0
    for r in csv.DictReader(io.StringIO(text)):
        try:
            if not (r['nom'] or '').strip() or not re.fullmatch('17300-P-[0-9]+',r['id']) or 'camping' in r['nom'].lower():
                skipped += 1
                continue
            t = stamp(r['date_comptage'])
            lat,lon = float(r['ylat']),float(r['xlong'])
            if not (46.10<lat<46.22 and -1.25<lon<-1.06) or t>now:
                raise ValueError('Mesure incohérente')
            rows.append(dict(id=r['id'],name=r['nom'],updatedAt=t.isoformat(),capacity=int(r['nb_places']),
                             free=int(r['nb_places_disponibles']),location=dict(lat=lat,lon=lon)))
        except (ValueError,TypeError,AttributeError):
            skipped += 1
    if not rows:
        raise ValueError('Aucune ligne valide')
    return dict(results=rows,total_count=len(rows),skipped=skipped)

def publish(folder):
    with urllib.request.urlopen(URL,timeout=15) as response:
        payload=parse(response.read(1000000).decode('utf-8-sig'),dt.datetime.now(dt.timezone.utc))
    with tempfile.NamedTemporaryFile('w',dir=folder,delete=False) as out:
        json.dump(payload,out,allow_nan=False)
    os.replace(out.name,folder/'larochelle.json')
    print(payload['total_count'], 'fiches',payload['skipped'],'hors sélection',flush=True)

if __name__=='__main__':
    while True:
        try:
            publish(Path(sys.argv[1]))
        except Exception as error:
            if '--loop' not in sys.argv: raise
            print(error,flush=True)
        if '--loop' not in sys.argv: break
        time.sleep(120)
