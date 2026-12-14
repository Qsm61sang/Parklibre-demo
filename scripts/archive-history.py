"""Publish public counts only. No site files, credentials or raw database."""
import datetime as dt
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import tempfile

branch = 'observations-rc2'
remote = 'https://github.com/Qsm61sang/Parklibre-demo.git'
db = Path('.collecte/occupation.sqlite').resolve(strict=True)
readme = Path('OBSERVATIONS.md').read_text()
groups = {}
with sqlite3.connect(db.as_uri()+'?mode=ro', uri=True) as conn:
    for city, ident, stamp, collected, free, capacity in conn.execute(
            'SELECT city,id,observed,collected,free,capacity FROM observation'):
        if (city not in ('Lyon','Bordeaux','Nantes','Grenoble') or not ident or
                not 0 <= collected-stamp <= 900000 or not 0 <= free <= capacity or capacity <= 0):
            raise ValueError('Observation incohérente')
        day = dt.datetime.fromtimestamp(stamp/1000, dt.timezone.utc).date()
        groups.setdefault(f'{city}-{day}.jsonl', []).append([ident,stamp,collected,free,capacity])
if not groups:
    raise SystemExit('Aucune observation')

with tempfile.TemporaryDirectory() as tmp:
    def git(*args):
        return subprocess.check_output(['git',*args],cwd=tmp,text=True).strip()
    git('init','-q','-b',branch)
    if git('ls-remote','--heads',remote,branch):
        git('fetch','-q','--depth=1',remote,branch)
        git('merge','--ff-only','FETCH_HEAD')
    root = Path(tmp)
    files = ['README.md',*groups]
    if any((root/name).is_symlink() for name in files):
        raise ValueError('Lien inattendu')
    (root/'README.md').write_text(readme)
    for name,batch in groups.items():
        path = root/name
        existing = [json.loads(line) for line in path.read_text().splitlines()] if path.exists() else []
        unique = {}
        for row in existing+batch:
            key = tuple(row[:2])
            if key in unique and unique[key][3:] != row[3:]:
                raise ValueError('Valeurs divergentes pour la même mesure')
            unique.setdefault(key,row)
        path.write_text(''.join(json.dumps(row)+'\n' for row in sorted(unique.values(),key=lambda x:(x[1],x[0]))))
        print(name,len(unique))
    git('add','--',*files)
    if git('diff','--cached','--name-only'):
        git('-c','user.name=ParkLibre','-c','user.email=parkLibre@users.noreply.github.com',
            'commit','-qm','Archivage des relevés publics validés')
        if os.getenv('PL_PUBLISH')=='1':
            git('push',remote,'HEAD:refs/heads/'+branch)
            assert git('ls-remote',remote,'refs/heads/'+branch).split()[0]==git('rev-parse','HEAD')
            print(git('rev-parse','HEAD'))
        else:
            print('Simulation locale')
    else:
        print('Archive inchangée')
