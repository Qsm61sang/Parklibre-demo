"""Cross-check RC3p operator links against a Paris Data JSON export."""
import json
from pathlib import Path
import sys
from urllib.parse import urlparse

page = Path('index.html').read_text()
directory = json.JSONDecoder().raw_decode(page.split('const parisOperators=', 1)[1])[0]
data = json.loads(Path(sys.argv[1]).read_text())
for ident, (name, slug) in directory.items():
    matches = [r for r in data if r['id'] == ident]
    if len(matches) != 1:
        raise ValueError(f'Identifiant absent ou ambigu {ident}')
    record = matches[0]
    target = 'www.saemes.fr/fr/parking/parking-'+slug if slug else 'realpark.fr/parking/baudoyer.html'
    url = urlparse(record['url'])
    if (url.netloc+url.path != target or record['nom'] != name
            or record['type_usagers'] != 'tous'):
        raise ValueError(f'Correspondance à revoir {ident}')
print(len(directory), 'correspondances exactes dans', len(data), 'fiches Paris Data')
