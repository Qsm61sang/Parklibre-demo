"""Offline evaluation only. Never feed historical estimates into the live map.
Run with the DiviaPark CSV from data.gouv.fr (see SMART-099.md).
"""
import csv
from collections import defaultdict
from datetime import datetime, timedelta
from statistics import median, mean
import sys

hour = timedelta(hours=1)
week = timedelta(days=7)
series = defaultdict(dict)
invalid = total = 0
with open(sys.argv[1], encoding='utf-8-sig', newline='') as stream:
    for row in csv.DictReader(stream):
        total += 1
        site = row['parking'].strip().casefold()
        try:
            t = datetime.fromisoformat(row['datetime'])
            value = float(row['pourcentage'])
            if not site or not 0 <= value <= 100:
                raise ValueError
        except ValueError:
            invalid += 1
            continue
        # Last observation in each clock hour, using the original archive clock.
        bucket = t.replace(minute=0, second=0, microsecond=0)
        if bucket not in series[site] or t > series[site][bucket][0]:
            series[site][bucket] = (t, value)

print('rows', total, 'invalid', invalid)
end = max(max(s) for s in series.values())
errors = []
for name, data in sorted(series.items()):
    sample = []
    for t, (when, actual) in data.items():
        if t <= end - 56*24*hour or t-hour not in data:
            continue
        prior, current = data[t-hour]
        if abs((when-prior)-hour) > timedelta(minutes=10):
            continue
        # Forecast change from previous weeks only. No imputed labels.
        deltas = []
        for i in range(1,9):
            old = t-i*week
            if old in data and old-hour in data:
                deltas.append(data[old][1]-data[old-hour][1])
        if len(deltas) < 4:
            continue
        prediction = min(100, max(0, current+median(deltas)))
        sample.append((abs(current-actual), abs(prediction-actual)))
    if sample:
        errors.extend(sample)
        print(name,len(sample),*[round(mean(column),3) for column in zip(*sample)])
if not errors:
    sys.exit('Insufficient paired history')
print('Overall',end,len(errors),*[round(mean(column),3) for column in zip(*errors)])
