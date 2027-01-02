# Takes what unit A3.4.3 prints from the cube of swaps (swaps.json, read by swap_cube.py), checks it, and writes it to
# books/typeset/gen/a3-0403.json.
#
#   python3 books/code/make_a3_0403_data.py
#
# Only what is printed on the pages goes into that file: the cube and its sums on page 1, the tables of the questions, the
# albums, the points. A number that the learner has to find is left out (null). Answers are not made here. They are
# checked by a separate file that is kept out of this repository.
import json
import pathlib

import picture_cards as pc
import swap_cube as sc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0403.json'

# ---- page 1: the cube, and its sums when the three months are added up
SERIES, MONTHS, ESTATES = sc.values('series'), sc.values('month'), sc.values('estate')
cells = sc.cells()
SHORT = {1: 'Jan', 2: 'Feb', 3: 'March'}
quarter, by_series, by_estate, total = sc.roll('series', 'estate'), sc.roll('series'), sc.roll('estate'), sc.roll()[()]
sums = [[s] + [quarter[s, e] for e in ESTATES] + [by_series[s,]] for s in SERIES] + [['all'] + [by_estate[e,] for e in ESTATES] + [total]]
assert all(sum(r[1:-1]) == r[-1] for r in sums) and [sum(r[i] for r in sums[:-1]) for i in range(1, 5)] == sums[-1][1:]
# the worked example says: nearly level in all, and a favourite of its own in each estate
first = {e: max(SERIES, key=lambda s: quarter[s, e]) for e in ESTATES}
assert len(set(first.values())) == 3 and max(by_series.values()) - min(by_series.values()) <= 6
assert all(quarter[first[e], e] >= 1.5 * max(quarter[s, e] for s in SERIES if s != first[e]) for e in ESTATES)
best = [f'r{SERIES.index(first[e]) + 1}c{i + 2}' for i, e in enumerate(ESTATES)]

# ---- question 2: four wishes. The sum in the last one stands on page 1
WISHES = ['Only Games, please.', 'In your table the months are columns. On my poster they have to be rows.',
          'Only Food and Games, only February and March, only estates A and B.', f'Estate A has {quarter["Food", "A"]} swaps of Food. How many of them in each month?']

# ---- question 3: two reports that got wet. Other quarters, so that no number of page 1 helps
WET = dict(cols=ESTATES + ['all'], july=['Games', 4, None, 6, 21], april=[['Food', None, None, 6, 17], ['Games', None, None, 3, 17], ['Animals', 6, 2, 8, 16], ['all', 18, 15, 17, 50]])
a = WET['april']
assert all(sum(r[1:4]) == r[4] for r in a[2:]) and [sum(r[4] for r in a[:3]), a[2][3] + a[0][3] + a[1][3]] == [a[3][4], a[3][3]]
assert sum(r[4] - r[3] for r in a[:2]) == sum(a[3][i] - a[2][i] for i in (1, 2))          # so the holes can be filled

# ---- question 4: the same swaps as a star of tables
STAR = dict(p='star', name='Swap', fields=['_card_no*', '_day*', '_estate*', 'how_many'],
            round=dict(Card=['_card_no', 'title', 'series', 'border'], Day=['_day', 'month', 'quarter'], Estate=['_estate', 'city']))
GREEN = pc.find('Series', series='Animals')[0]['border']

# ---- questions 5 and 6: ten albums, and one more
ALBUMS = ['007 012 023', '007 012', '003 028', '007 012 019', '003 007', '012 023', '007 012 034', '003 028 041', '007 041', '003 012']
albums = [a.split() for a in ALBUMS]
title = {c['card_no']: c['title'] for c in pc.rows('Card')}
assert all(c in title for a in albums for c in a) and all(a == sorted(a) for a in albums)
RULE, OTHER, NEW = ['007', '012'], ['028', '003'], ['007', '041']
assert sc.rule(albums, *OTHER)['both'] == sc.rule(albums, *OTHER)['has']                   # the page says: here the second number is 100%

# ---- question 7: what each technique does, and six jobs for which somebody has chosen one
WORDS = [('Classification', 'puts each new row into a known class.'), ('Clustering', 'makes new groups of rows that are alike.'), ('Regression', 'works out a number.'),
         ('Association rules', 'say what comes together.'), ('Sequential patterns', 'say what comes after what.'), ('Anomaly detection', 'finds the row that does not fit.')]
JOBS = [('A machine has seen 10,000 bank notes, each marked real or false. Is a new note real?', 'clustering'),
        ('How much lemonade does a fair sell at 31 degrees?', 'regression'),
        ('One of 3,000 escalators has behaved unlike itself since Monday. Which one?', 'anomaly detection'),
        ('What else do people buy with a tin of paint?', 'classification'),
        ('What do learners of an online course do, one thing after another, in the weeks before they give up?', 'sequential patterns'),
        ('A radio station wonders if there are kinds of listeners that nobody has named yet.', 'regression')]
assert {c for _, c in JOBS} <= {w.lower() for w, _ in WORDS}

# ---- questions 8, 9 and 11: numbers that we made up, and the pages say so
ROADS = [('North', 900, 180), ('South', 150, 60)]
TEDDY = dict(rows=[('Cutting', 40, 12), ('Sewing', 30, 9), ('Eyes', 4, None), ('Packing', 36, 8)], all=(110, 30), least=5)
assert sum(r[1] for r in TEDDY['rows']) == TEDDY['all'][0] and [r[0] for r in TEDDY['rows'] if r[1] < TEDDY['least']] == [r[0] for r in TEDDY['rows'] if r[2] is None]
BAGS = [('X', 'direct', 2000, 4), ('X', 'with a change of plane', 8000, 80), ('Y', 'direct', 8000, 24), ('Y', 'with a change of plane', 2000, 24)]
assert sum(b[2] for b in BAGS if b[0] == 'X') == sum(b[2] for b in BAGS if b[0] == 'Y')

# ---- question 10: twelve hands, length and width in centimetres. Three groups are what a program finds, whichever three hands it begins with
HANDS = [(16, 7), (16.5, 7.5), (17, 7), (17, 7.5), (18.5, 8.5), (19, 8), (19, 9), (19.5, 8.5), (21, 9.5), (21.5, 10), (22, 9.5), (21.5, 9)]
three = sc.groups([tuple(h) for h in HANDS], 3)
assert sorted(len(g) for g in three[1]) == [4, 4, 4]

# ---- door 3: a case for each point, the number of a station and the minutes after six
TRAIN = dict(stations=8, points=[(1, 2), (2, 5), (3, 8), (5, 14), (6, 17), (8, 23), (2, 20), (7, 6)])

out = dict(
    cube=dict(dims=[dict(name='series', vals=SERIES), dict(name='month', vals=[SHORT[m] for m in MONTHS]), dict(name='estate', vals=ESTATES)], cells=cells),
    numbers=len(sc.rows()), march=len(SERIES) * len(ESTATES), sums=dict(cols=ESTATES + ['all'], rows=sums, best=best), by_series={s: by_series[s,] for s in SERIES},
    months=[sc.MONTHS[m] for m in MONTHS], wishes=WISHES, swaps=dict(name='Swaps', cols=['_series', '_month', '_estate', 'how_many'], rows=len(sc.rows()), first=list(sc.rows()[0])),
    wet=WET, star=STAR, green=GREEN, albums=albums, rule=RULE, other=OTHER, new=NEW, names={c: title[c] for c in RULE}, words=[list(w) for w in WORDS], jobs=[list(j) for j in JOBS],
    roads=[list(r) for r in ROADS], teddy=dict(rows=[list(r) for r in TEDDY['rows']], all=list(TEDDY['all'])), hands=[list(h) for h in HANDS], bags=[list(b) for b in BAGS], train=TRAIN)
text = json.dumps(out, indent=1, ensure_ascii=False)
out_file.write_text(text + '\n', encoding='utf-8')
print(f'unit A3.4.3: a cube of {out["numbers"]} numbers that come to {total}, {len(albums)} albums, {len(JOBS)} jobs, {len(HANDS)} hands and {len(BAGS)} rows about bags; wrote {out_file.name}')
