import datetime as dt
import runpy
import unittest

app=runpy.run_path('scripts/larochelle.py')

class TestCSV(unittest.TestCase):
    def test_timezone(self):
        for date,hour in [('2026-01-01',11),('2026-07-01',10)]:
            self.assertEqual(app['stamp'](date+' 12:00:00.0').hour,hour)
        for day in ['2026-03-29','2026-10-25']:
            with self.assertRaises(ValueError):
                app['stamp'](day+' 02:30:00')

    def test_selection(self):
        text='id,nom,date_comptage,ylat,xlong,nb_places,nb_places_disponibles\n'
        for name in ['Test','Aire de camping-car','']:
            text+=f'17300-P-001,{name},2026-12-14 19:00:00.0,46.15,-1.15,10,2\n'
        text+=',,2026-12-14 19:00:00.0,,,,3\n'
        result=app['parse'](text,dt.datetime.fromisoformat('2026-12-14T18:05:00+00:00'))
        self.assertEqual(result['total_count'],1)
        self.assertEqual(result['skipped'],3)

if __name__=='__main__': unittest.main()
