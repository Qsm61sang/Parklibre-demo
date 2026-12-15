"""Small offline regression tests for drift and fail-closed behavior."""
import unittest
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from price_guard import compare, digest, records


class Guard(unittest.TestCase):
    def test_new_grid_in_title(self):
        from tariff_watch import bordeaux
        meta=dict(license='Licence Ouverte',modified='2026-02-28T14:35:25+00:00')
        base=dict(dataset_id='parkings-tarifs-2026-fevrier',metas=dict(default=meta))
        for year in (2027,2028):
            other=dict(dataset_id='stationnement',metas=dict(default=dict(meta,title=f'Tarifs {year}')))
            self.assertIn(str(year),bordeaux(dict(results=[base,other],total_count=2)))

    def test_antibes(self):
        import json
        from tariff_watch import ROOT,antibes
        data=json.loads((ROOT/'data/regions/antibes.json').read_text())
        doc=dict(resources=[dict(url=data['url'],format='xlsx')],license=data['license'],last_update=data['modified'])
        self.assertIsNone(antibes(doc))
        for change in (dict(resources=[]),dict(archived=True),dict(license='autre')):
            self.assertTrue(antibes(dict(doc,**change)))

    def test_network_retry(self):
        from unittest.mock import patch
        from urllib.error import URLError,HTTPError
        from tariff_watch import fetch
        with patch('tariff_watch.urlopen',side_effect=URLError('timeout')) as request:
            with self.assertRaises(URLError):
                fetch('https://example.org')
            self.assertEqual(request.call_count,2)
        with patch('tariff_watch.urlopen',side_effect=HTTPError('url',429,'quota',{},None)) as request:
            with self.assertRaises(HTTPError):
                fetch('https://example.org')
            self.assertEqual(request.call_count,1)

    def test_compressed(self):
        import gzip
        from tariff_watch import decode_export
        self.assertEqual(decode_export(gzip.compress(b'[1]')),[1])
        with self.assertRaises(ValueError):
            decode_export(gzip.compress(b' '*8_000_001))

    def test_periods(self):
        item={'name':'Test','rates':'Jour · 1 h · 1.70 €'}
        for k in ('nuit_1h','2h'):
            self.assertEqual(compare('nantes',item,[{'nom_parking':'Test',k:1.7}]),'grille à contrôler')

    def test_hash(self):
        rows=[{'id':2,'tarif_1h':4},{'id':1}]
        self.assertEqual(digest(rows),digest(rows[::-1]))
        self.assertNotEqual(digest(rows),digest([{'id':2,'tarif_1h':5},rows[1]]))

    def test_missing(self):
        with self.assertRaises(ValueError):
            records('nantes',[])
        self.assertEqual(compare('paris',{'id':'paris:x'},[]),'identité à contrôler')

    def test_price(self):
        item={'id':'paris:x','prices':{'60':2}}
        row={'id':'x','tarif_1h':2}
        self.assertEqual(compare('paris',item,[row]),'durées communes concordantes')
        self.assertEqual(compare('paris',item,[row,row]),'identité à contrôler')
        self.assertEqual(compare('paris',item,[dict(row,tarif_1h=3)]),'grille à contrôler')
        self.assertEqual(compare('paris',dict(item,tariffState='disputed'),[row]),'conflit')

    def test_paris_extended_grid(self):
        def read(row):
            return records('paris', {'features':[{'properties':row}]})
        extra = {15:'tf_15mn_e', 30:'tf_30mn_e', 90:'tf_1h30_e',
                 **{h*60:f'tf_{h}h_e' for h in range(7,13)}}
        for minutes, name in extra.items():
            with self.subTest(field=name):
                item = {'id':'paris:x','prices':{'60':2,str(minutes):3}}
                row = {'id':'x','tarif_1h':2,name:3}
                self.assertEqual(compare('paris',item,read(row)),'durées communes concordantes')
                for value in (None, 4):
                    changed = read({**row,name:value})
                    self.assertNotEqual(digest(read(row)),digest(changed))
                    self.assertEqual(compare('paris',item,changed),'grille à contrôler')
                self.assertEqual(digest(read(row)),digest(read(dict(row,tf_15mn_mo=8))))

    def test_precision(self):
        item={'name':'P+R Test','rates':'Jour · 1 h · 1.70 €'}
        self.assertEqual(compare('nantes',item,[{'nom_parking':'Test','1h':1.7000000000000002}]),'montants concordants')
        self.assertEqual(compare('nantes',item,[{'nom_parking':'Test','1h':1.71}]),'grille à contrôler')


if __name__=='__main__':
    unittest.main()
