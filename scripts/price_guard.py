"""Read-only review. Compare official exports against reviewed fingerprints, never renew."""
from collections import Counter
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import re
import sys
import unicodedata

from bordeaux import SITES
from tariff_watch import ROOT, check, fetch

DATA = ROOT / 'data'
MANIFEST = json.loads((DATA / 'manifest.json').read_text())
URLS = {k: MANIFEST['sources'][k]['url'] for k in ('paris', 'nantes', 'lyon')}
URLS['bordeaux'] = json.loads((ROOT / 'scripts/regions.json').read_text())['bordeaux']['examples']['url']
BASELINE = ROOT / 'scripts/price-baseline.json'


def key(name):
    name = re.sub(r'^(?:parking|p\s*\+\s*r)\s*', '', name.lower())
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', name))


def digest(rows):
    canonical = sorted(json.dumps(r, sort_keys=True, allow_nan=False) for r in rows)
    return sha256('\n'.join(canonical).encode()).hexdigest()


def records(city, doc):
    if city in ('paris', 'lyon'):
        rows = [f['properties'] for f in doc['features']]
        field = 'gid' if city == 'lyon' else 'id'
        if city == 'lyon':
            rows = [{k: r[k] for k in ('gid','nom','reglementation','usage','avancement')} for r in rows]
        else:
            rows = [{k:v for k,v in r.items() if k.startswith('tarif_') or k in
                     ('id','nom','gratuit','date_th','type_usagers','url')} for r in rows]
    else:
        rows = doc
        field = 'nom_parking' if city == 'nantes' else 'ident_parking'
    if not rows or any(field not in r for r in rows):
        raise ValueError('incomplete')
    return rows


def inventory():
    for city, cfg in MANIFEST['cities'].items():
        seen = {}
        for h in sorted(set(cfg['tiles'].values())):
            for row in json.loads((DATA/'tiles'/(h+'.json')).read_text()):
                seen[row['id']] = row
        for row in seen.values():
            if row.get('tariffExpiry'):
                yield city, row
    for f in sorted((DATA/'regions').glob('*.json')):
        for row in json.loads(f.read_text())['rows']:
            if row.get('tariffExpiry'):
                yield f.stem, row


def compare(city, item, source):
    if item.get('tariffState') in ('conflict','disputed'):
        return 'conflit'
    if city == 'paris':
        matches = [r for r in source if 'paris:'+r['id'] == item['id']]
        values = item.get('prices', {})
    elif city == 'nantes':
        matches = [r for r in source if key(r['nom_parking']) == key(item['name'])]
        values = {}
    elif city == 'bordeaux':
        matches = [r for r in source if 'bordeaux:'+SITES.get(r['ident_parking'],'') == item['id']]
        values = item.get('referenceRates', {})
    else:
        return 'revue manuelle'
    if len(matches) != 1:
        return 'identité à contrôler'
    r = matches[0]
    if city == 'nantes':
        keys = ['10min','20min','30min','40min','50min','1h','1h30','2h','2h30','3h','11h']
        amounts = [r.get(k) for k in keys+['nuit_'+k for k in keys[:9]]+['nuit_3h_et']]
        expected = [v for v in amounts if isinstance(v,(int,float))]
        actual = [float(v) for v in re.findall(r'· ([0-9.]+) €', item.get('rates',''))]
        return 'montants concordants' if actual and len(actual)==len(expected) and all(abs(x-y)<1e-8 for x,y in zip(actual,expected)) else 'grille à contrôler'
    prefix = 'tarif_' if city == 'paris' else 'exemple_tarif_horaire_'
    pairs = [(values[str(h*60)],r.get(prefix+str(h)+'h')) for h in (1,2,3,4,24) if str(h*60) in values]
    if not pairs:
        return 'revue manuelle'
    if any(v is None or float(v)!=a for a,v in pairs):
        return 'grille à contrôler'
    return 'durées communes concordantes'


def main():
    baseline = json.loads(BASELINE.read_text())
    issues = []
    for city, warning in check():
        print(city, warning or 'catalogue stable')
        if warning:
            issues.append(city)
    sources = {}
    for city,url in URLS.items():
        try:
            rows = records(city,fetch(url))
            if digest(rows) != baseline[city]:
                issues.append(city+' : export modifié')
            sources[city] = rows
        except Exception as exc:
            issues.append(city+' : '+type(exc).__name__)
    now = datetime.now(timezone.utc)
    counts = Counter()
    for city,row in inventory():
        end = datetime.fromisoformat(row['tariffExpiry'].replace('Z','+00:00'))
        if now < end <= now+timedelta(days=30):
            counts[city] += 1
            try:
                status = compare(city,row,sources[city]) if city in sources else 'revue manuelle'
            except (TypeError,KeyError,ValueError):
                status = 'format à contrôler'
            print(end.isoformat(),city,row['id'],status)
        if now-timedelta(days=7) < end <= now:
            issues.append('échu '+row['id'])
    for filename, variable in [('index.html','reviewEnd'),('parklibre-live-map.mjs','gridEnd')]:
        match = re.search(r"const "+variable+r"=Date.parse\('([^']+)'\)", (ROOT/filename).read_text())
        if not match:
            issues.append(filename+' : date de revue introuvable')
        elif datetime.fromisoformat(match[1]) <= now+timedelta(days=30):
            issues.append(filename+' : revoir les notices avant '+match[1])
    for warning in issues:
        print('::warning::'+warning)
    print('Échéances à 30 jours',dict(counts))
    return int(bool(issues or counts))


if __name__ == '__main__':
    sys.exit(main())
