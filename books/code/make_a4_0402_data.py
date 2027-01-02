# Takes what unit A4.4.2 prints from the model of the water meter (meter_hours.py) and from the rows of Blk 4 (knocks.json),
# checks it, and writes it to books/typeset/gen/a4-0402.json.
#
#   python3 books/code/make_a4_0402_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import meter_hours as m

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0402.json'

# ---- the worked example: one day, and the two ways to count two months of such days
assert len(m.DAY) == 24 and sum(m.DAY) == 240
days = [m.DAY] * m.TWO_MONTHS
example = dict(litres=m.DAY, a_day=sum(m.DAY), days=m.TWO_MONTHS, old=m.old_meter(days), new=len(m.new_meter(days)), empty=m.without_water(m.DAY))
assert example['old'] == example['days'] * example['a_day'] and example['new'] == example['days'] * 24
assert m.DAY[1] > 30 and not any(m.DAY[2:6]) and m.DAY[6] > 0 and example['empty'] == (9, 18)      # the words of step 2

# ---- question 2: one week in three flats, hour by hour
weeks = m.WEEKS
assert list(weeks) == ['P', 'Q', 'R'] and all(len(w) == 7 and all(len(d) == 24 for d in w) for w in weeks.values())
top = max(v for w in weeks.values() for d in w for v in d)

# ---- the last line of the block: the sound that it speaks of
row = next(r for r in json.loads((here / 'knocks.json').read_text())['labelled'] if r['no'] == 9)
assert 'mortar' in row['visit'] and row['maker'] == 'person'

out = dict(example=example, weeks=weeks, top=top, last=dict(no=row['no'], knocks=row['knocks']))
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f"unit A4.4.2: a day of {example['a_day']} litres, {example['new']:,} numbers in {example['days']} days, one week in {len(weeks)} flats with {7 * 24} hours each; wrote {out_file.name}")
