"""Read-only review. Compare official exports against reviewed fingerprints, never renew."""
from collections import Counter
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import os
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


HOURS = (1, 2, 3, 4, 24)
PARIS_FIELDS = {
    **{str(h*60): f'tarif_{h}h' for h in HOURS},
    '15': 'tf_15mn_e', '30': 'tf_30mn_e', '90': 'tf_1h30_e',
    **{str(h*60): f'tf_{h}h_e' for h in range(7, 13)},
}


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
            rows = [{k:v for k,v in r.items() if k in PARIS_FIELDS.values() or k.startswith('tarif_') or k in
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
        labels = ['10 min','20 min','30 min','40 min','50 min','1 h','1 h 30','2 h','2 h 30','3 h','11 h']
        fields = dict(zip(keys+['nuit_'+k for k in keys[:9]]+['nuit_3h_et'],
                          ['Jour · '+v for v in labels]+['Nuit · '+v for v in labels[:9]+['3 h et plus']]))
        expected = {label:r[k] for k,label in fields.items() if r.get(k) is not None}
        actual = {}
        for line in item.get('rates','').splitlines():
            match = re.fullmatch(r'(.+) · ([0-9]+[.][0-9]{2}) €',line)
            if not match or match[1] in actual:
                return 'grille à contrôler'
            actual[match[1]] = float(match[2])
        same = actual and actual.keys()==expected.keys() and all(
            type(v) in (float,int) and abs(actual[k]-v)<1e-8 for k,v in expected.items())
        return 'montants concordants' if same else 'grille à contrôler'
    fields = PARIS_FIELDS if city == 'paris' else {
        str(h*60): f'exemple_tarif_horaire_{h}h' for h in HOURS}
    if values.keys() - fields.keys():
        return 'grille à contrôler'
    pairs = [(value, r.get(fields[minutes])) for minutes, value in values.items()]
    if not pairs:
        return 'revue manuelle'
    if any(v is None or float(v)!=a for a,v in pairs):
        return 'grille à contrôler'
    return 'durées communes concordantes'


def main(report=False):
    baseline = json.loads(BASELINE.read_text())
    issues = []
    for city, warning in check():
        print(city, warning or 'catalogue stable')
        if warning:
            issues.append(city+" · "+warning)
    sources = {}
    for city,url in URLS.items():
        try:
            rows = records(city,fetch(url))
            if digest(rows) != baseline[city]:
                issues.append(city+' : export modifié')
            sources[city] = rows
        except Exception as exc:
            issues.append(city+' : '+type(exc).__name__)
    failed = bool(issues)
    now = datetime.now(timezone.utc)
    counts = Counter()
    summary = Counter()
    details = []
    for city,row in inventory():
        end = datetime.fromisoformat(row['tariffExpiry'].replace('Z','+00:00'))
        if now < end <= now+timedelta(days=30):
            counts[city] += 1
            try:
                status = compare(city,row,sources[city]) if city in sources else 'revue manuelle'
            except (TypeError,KeyError,ValueError):
                status = 'format à contrôler'
            if status not in ('conflit','montants concordants','durées communes concordantes','revue manuelle'):
                failed = True
                issues.append(row['id']+' · '+status)
            summary[city,status] += 1
            details.append((end.astimezone(timezone.utc).isoformat(),city,row['id'],status))
            print(end.isoformat(),city,row['id'],status)
        if now-timedelta(days=7) < end <= now:
            issues.append('échu '+row['id'])
    for filename, variable in [('index.html','reviewEnd'),('parklibre-live-map.mjs','gridEnd')]:
        match = re.search(r"const "+variable+r"=Date.parse\('([^']+)'\)", (ROOT/filename).read_text())
        if not match:
            failed = True
            issues.append(filename+' : date de revue introuvable')
        elif datetime.fromisoformat(match[1]) <= now+timedelta(days=30):
            issues.append(filename+' : revoir les notices avant '+match[1])
    for warning in issues:
        print('::warning::'+warning)
    print('Échéances à 30 jours',dict(counts))
    lines = ['## Contrôle tarifaire du '+now.date().isoformat()+' UTC',
             '', 'Échéances à 30 jours. Aucune reconduction automatique.', '',
             '| Ville | Contrôle | Fiches |','|---|---|---:|']
    for (city,status),n in sorted(summary.items()):
        lines.append(f'| {city} | {status} | {n} |')
    lines.extend(['','### Alertes','']+['- '+v for v in issues])
    lines.extend(['','### Détail par identifiant','','| Échéance UTC | Ville | ID | Contrôle |','|---|---|---|---|'])
    lines.extend('| '+' | '.join(row)+' |' for row in sorted(details))
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as out:
            out.write('\n'.join(lines)+'\n')
    if report:
        # Planned reviews are expected. Source errors and export drift require attention.
        return int(failed or any(v.startswith("échu ") for v in issues))
    return int(bool(issues or counts))


if __name__ == '__main__':
    sys.exit(main(report='--report' in sys.argv))
