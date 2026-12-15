"""Small, read-only catalogue checks for V0.8 pushes. Never publish from a response."""
import re
import gzip
import io
import json
import os
from pathlib import Path
from urllib.request import urlopen
from urllib.error import URLError, HTTPError
from period import tariff_year

ROOT=Path(__file__).resolve().parents[1]
BORDEAUX='https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets?where=search%28%22parkings%20tarifs%22%29&limit=100'


def decode_export(raw):
    if raw.startswith(b'\x1f\x8b'):
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as stream:
            raw=stream.read(8_000_001)
        if len(raw)>8_000_000:
            raise ValueError('export décompressé trop volumineux')
    return json.loads(raw)


def fetch(url):
    try:
        response=urlopen(url,timeout=12)
    except HTTPError:
        raise  # Respect HTTP refusals and quota responses.
    except (URLError,TimeoutError):
        response=urlopen(url,timeout=24)
    with response:
        raw=response.read(2_000_001)
        if len(raw)>2_000_000 or not response.url.startswith('https:'):
            raise ValueError('réponse inattendue')
        return decode_export(raw)


def bordeaux(doc):
    records=doc['results']
    if not records or len(records)!=doc['total_count']:
        raise ValueError('catalogue incomplet')
    base='parkings-tarifs-2026-fevrier'
    current=[r['metas']['default'] for r in records if r['dataset_id']==base]
    if len(current)!=1 or current[0]['license']!='Licence Ouverte' or current[0]['modified']!='2026-02-28T14:35:25+00:00':
        return 'édition ou licence modifiée'
    for record in records:
        if record['dataset_id']==base:
            continue
        meta=record['metas']['default']
        label=(record['dataset_id']+' '+meta.get('title','')).lower()
        if 'tarif' not in label:
            continue
        years=[int(y) for y in re.findall(r'(?<![0-9])20[0-9]{2}(?![0-9])',label)]
        if years and max(years)>2026:
            return f'nouvelle grille possible ({max(years)})'
        if meta['modified']>current[0]['modified']:
            return 'nouvelle grille possible'


def antibes(doc):
    reference=json.loads((ROOT/'data/regions/antibes.json').read_text())
    files=[r['url'] for r in doc['resources'] if r['format'].lower()=='xlsx']
    if (doc.get('archived') or doc.get('deleted') or doc['license']!=reference['license']
            or files!=[reference['url']] or doc['last_update']!=reference['modified']):
        return 'édition ou licence des parkings gratuits modifiée'


def check(get=fetch):
    licences=json.loads((ROOT/'scripts/licenses.json').read_text())
    source=json.loads((ROOT/'data/manifest.json').read_text())['sources']['nantes']
    meta=json.loads((ROOT/'scripts/regions.json').read_text())['antibes']['meta']
    def nantes():
        year=tariff_year(get(licences['nantes'][0]),get(source['url'].removesuffix('/exports/json')))
        if year!=source['tariffYear']:
            return f"millésime publié {year}, référence {source['tariffYear']}"
        from datetime import datetime
        from zoneinfo import ZoneInfo
        if year<datetime.now(ZoneInfo('Europe/Paris')).year:
            return 'grille annuelle échue'
    def saemes():
        doc=get(licences['saemes'][0])
        if (doc.get('archived') or doc.get('deleted') or doc['license']!=licences['saemes'][1]
                or doc['last_update']!='2026-06-23T09:28:06+00:00'):
            return 'édition ou licence modifiée'
    for name,run in [('Bordeaux',lambda:bordeaux(get(BORDEAUX))),('Naolib',nantes),('Saemes',saemes),('Antibes',lambda:antibes(get(meta)))]:
        try:
            yield name,run()
        except Exception as exc:
            yield name,'contrôle impossible ('+type(exc).__name__+')'


if __name__=='__main__':
    lines=['## Veille des catalogues tarifaires','']
    for name,warning in check():
        print(('::warning::' if warning else '')+name+' · '+(warning or 'aucun changement détecté'))
        lines.append('- '+name+' · '+(warning or 'aucun changement détecté'))
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:
            f.write('\n'.join(lines)+'\n')
