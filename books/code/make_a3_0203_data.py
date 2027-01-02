# Takes what unit A3.2.3 prints from the small model of MySQL's types (column_types.py) and from the rows of the cards
# (cards.json, read by picture_cards.py), checks it, and writes it to books/typeset/gen/a3-0203.json.
#
#   python3 books/code/make_a3_0203_data.py
#
# Only what is printed on the pages goes into that file: the worked example, the values that somebody types, and the
# numbers that the questions give. Answers to the questions are not made here. They are checked by a separate file that is
# kept out of this repository.
import datetime
import json
import pathlib

import column_types as ct
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0203.json'

# ---- the worked example: six values, and what the model says of each
example = []
for typed, kind in ct.TYPED:
    value, what = ct.store(kind, typed)
    example.append(dict(typed=typed, type=kind, holds='nothing' if value is None else str(value), what=what))
assert {e['what'] for e in example} == {ct.KEPT, ct.CHANGED, ct.REFUSED}           # each of the three happens
assert example[0]['typed'] in [c['card_no'] for c in pc.rows('Card')]              # the card of the story is a real row

# ---- question 1: the eight titles and their numbers
LONGEST = 30
titles = [c['title'] for c in pc.rows('Card')]
numbers = [c['card_no'] for c in pc.rows('Card')]
assert max(map(len, titles)) <= LONGEST and {len(n) for n in numbers} == {3}
assert all(x.isascii() for x in titles)                                            # a letter takes one place only when it is a plain one

# ---- question 2: six copies that are all good. None of these texts is too long for the free column
STATES = ['good', 'good', 'gd', 'good!', 'ok', 'fine']
assert all(ct.store('VARCHAR(10)', s)[1] == ct.KEPT for s in STATES)
assert {r['state'] for r in pc.rows('Copy')} == {'new', 'good', 'worn'}            # the three words that the book allows

# ---- question 3: what can be true of a copy, and a word that comes later
WORDS, LATER = ['signed', 'bent', 'stamped'], 'cut'

# ---- question 4: six Saturdays in a row, written with the day in front
days = [datetime.date(2027, 3, 6) + datetime.timedelta(weeks=i) for i in range(6)]
assert all(d.strftime('%A') == 'Saturday' for d in days)
written = [f'{d.day}/{d.month}' for d in days]
assert len(written[0]) < len(written[-1])                                          # no zero in front

# ---- question 5: four columns that hold digits only
DIGITS = [('print_run', '200, 40, 120 prints', 'the organizer adds them up'), ('block', '21, 23, 26', 'a new block, 26A'),
          ('closes', '1750, the end of a Saturday', 'it ends 20 minutes later'), ('copy_id', '101, 102, 103', 'the laptop adds 1 each time')]
assert {c['print_run'] for c in pc.rows('Card')} >= {200, 40, 120} and {p['block'] for p in pc.rows('Collector')} == {'21', '23', '26'}
assert [c['copy_id'] for c in pc.rows('Copy')][:3] == [101, 102, 103]

# ---- question 6: two prices, added up in the column that is only nearly right
PRICES = ('0.10', '0.20')
nearly = sum(ct.store('FLOAT', p)[0] for p in PRICES)
assert nearly != 0.3 and abs(nearly - 0.3) < 1e-6

# ---- question 7: the night in which the clocks went back. From summer time (4 hours behind) to winter time (5 behind)
first = datetime.datetime(2016, 11, 6, 1, 39)
LATER_BY = 31
world = first + datetime.timedelta(hours=4)
change = datetime.datetime(2016, 11, 6, 2, 0) + datetime.timedelta(hours=4)
assert world < change <= world + datetime.timedelta(minutes=LATER_BY)              # the clocks go back between the two births

# ---- question 8: a code and a height that the office types in
BRIDGE = dict(code='0147', clearance='4.05', typed='4.60')
assert len(BRIDGE['code']) == 4 and BRIDGE['code'].isdigit()

# ---- the tester: the type with 16 bits, one of them for the sign
limit = 2 ** (ct.WHOLE['SMALLINT'] - 1) - 1

# ---- the letter: a counter of seconds, and how long a year is (in millions of seconds)
BITS = 31
year = round(365.25 * 24 * 60 * 60 / 10 ** 6, 2)

out = dict(example=example, titles=dict(how_many=len(titles), letters=sum(map(len, titles)), longest=LONGEST), states=STATES, words=WORDS, later=LATER, days=written,
           digits=[list(x) for x in DIGITS], prices=list(PRICES), nearly=repr(nearly), twins=dict(first=f'{first:%H:%M}', later=LATER_BY, world=f'{world:%H:%M}'),
           bridge=BRIDGE, limit=f'{limit:,}', seconds=dict(bits=BITS, year=f'{year:.2f}'))
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.2.3: six values typed into six columns, {len(titles)} titles with {sum(map(len, titles))} letters, six Saturdays, two prices and the night of the twins; wrote {out_file.name}')
