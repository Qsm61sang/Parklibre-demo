"""Small offline regression tests for drift and fail-closed behavior."""
import unittest
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from price_guard import compare, digest, records


class Guard(unittest.TestCase):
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

    def test_precision(self):
        item={'name':'P+R Test','rates':'Jour · 1 h · 1.70 €'}
        self.assertEqual(compare('nantes',item,[{'nom_parking':'Test','1h':1.7000000000000002}]),'montants concordants')
        self.assertEqual(compare('nantes',item,[{'nom_parking':'Test','1h':1.71}]),'grille à contrôler')


if __name__=='__main__':
    unittest.main()
