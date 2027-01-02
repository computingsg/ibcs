"""Writes typeset/gen/a3-0401.json: what the pages of unit A3.4.1, beyond relational, print.
The backs of the cards, the promises, the squares and the rings come from store_shapes.py, the people and their copies from
cards.json. This file checks that every question has one answer, and states none.   python3 books/code/make_a3_0401_data.py"""
import json
import pathlib

import picture_cards as pc
import store_shapes as s

out_file = pathlib.Path(__file__).resolve().parent.parent / 'typeset' / 'gen' / 'a3-0401.json'
text = lambda v: '' if v is None else ', '.join(map(str, v)) if isinstance(v, list) else str(v)
count = lambda card_no: sum(c['card_no'] == card_no for c in pc.rows('Copy'))

# ---------- the worked example: four backs in one table, and as four documents ----------
cols, rows = s.wide(s.BACKS)
all_cells, filled, empty = s.count(s.BACKS)
NUMBERS = ('players', 'slides', 'people', 'seconds')
back = dict(name='Back', sub=f'{len(rows)} rows × {len(cols)} columns', cols=['_card_no'] + [dict(id=c, align='left') if c not in NUMBERS else c for c in cols[1:]],
            rows=[[v if isinstance(v, int) else text(v) for v in r] for r in rows], size=7.5, pad=1)
documents = [line for no, b in s.BACKS.items() for line in s.lines_of(s.document(no, b))]
lists = [f'r{i + 1}c{j + 1}' for i, r in enumerate(rows) for j, v in enumerate(r) if isinstance(v, list)]
assert len(lists) == 2 and all(v is None or isinstance(v, (str, int)) for r in rows for v in r if not isinstance(v, list))
back['mark'] = lists

# ---------- question 1: the fifth card ----------
five = {**s.BACKS, **s.FIFTH}
assert s.count(five)[0] > all_cells and 'film' not in cols and 'seconds' in cols
fifth = dict(card_no='007', **s.FIFTH['007'])

# ---------- question 2: a page for each person, and a title that stands in several of them ----------
doc, needs = s.page_of(3)
assert doc['called'] == 'Uncle' and doc['block'] == '23' and len(doc['has']) == 3 and len(needs) > 3
page = [f'{{ "collector_id": {doc["collector_id"]}, "called": "{doc["called"]}", "block": "{doc["block"]}", "has": [']
page += ['    { ' + ', '.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in h.items()) + ' }' + (',' if h is not doc['has'][-1] else ' ] }') for h in doc['has']]
assert json.loads(' '.join(page)) == doc
geckos = [(c['copy_id'], pc.called(c['owner']), pc.find('Collector', collector_id=c['owner'])[0]['block']) for c in pc.rows('Copy') if c['card_no'] == '007']
assert geckos == [(101, 'Uncle', '21'), (102, 'Uncle', '21'), (103, 'Uncle', '23'), (112, 'Ah Boy', '26')]

# ---------- question 3: two backs, typed once more ----------
typed = [s.document('007', s.FIFTH['007']), {('second' if k == 'seconds' else k): v for k, v in s.document('041', s.BACKS['041']).items()}]
again = [line for d in typed for line in s.lines_of(d)]
before = [s.document(no, five[no]) for no in ('007', '041')]
LIMIT = 10
assert s.more_than(before, 'seconds', LIMIT) != s.more_than(typed, 'seconds', LIMIT)

# ---------- question 4: a row for every fact. Four of the rows stand on the page ----------
facts = s.one_fact_a_row(s.BACKS)
extra = dict(name='Extra', cols=['_card_no*', '_what', dict(id='value', align='left')], rows=[list(f) for f in facts if f[1] in ('players', 'rules', 'people', 'seconds')], more=True, size=8)
assert len(extra['rows']) == 4 and len(facts) > 4

# ---------- question 5: promises that end ----------
TEN = 10
promises = [('copy 103', 'Kakak, Blk 21', '11:16'), ('copy 107', 'Ah Boy, Blk 26', '11:25'), ('copy 112', 'Auntie, Blk 23', '11:28')]
store = s.Promises()
for key, value, ends in promises:
    store.put(key, value, ends)
    copy, (who, block) = pc.find('Copy', copy_id=int(key[5:]))[0], value.split(', Blk ')
    person = pc.find('Collector', called=who, block=block)[0]['collector_id']
    assert pc.find('Want', collector_id=person, card_no=copy['card_no']) and copy['owner'] != person, 'everybody has asked for a card that they want'
NOW, CUT, AFTER = '11:18', '11:20', '11:22'
assert 0 < len(store.keys(NOW)) < len(promises) and store.get('copy 107', AFTER) and all(s.minute(ends) - s.minute(NOW) <= TEN for _, _, ends in promises)

# ---------- question 6: who wants a card of whom ----------
PLACE = {1: ((0, 0), 'left'), 2: ((100, 0), 'right'), 3: ((50, 17), 'below'), 4: ((0, 34), 'left'), 5: ((100, 34), 'right')}
arrows = pc.arrows()
assert {a for a, _ in arrows} | {b for _, b in arrows} == set(PLACE) | {6} and not [a for a, b in arrows if b == 6]
five_arrows = sorted((a, b) for a, b in arrows if 6 not in (a, b))
nodes = {str(p): {'at': at, 'kind': 'dot', 'in': str(p), 'name': f"{pc.called(p)}, Blk {pc.find('Collector', collector_id=p)[0]['block']}", 'sub': 'has ' + ', '.join(sorted({c['card_no'] for c in pc.find('Copy', owner=p)})), 'side': side} for p, (at, side) in PLACE.items()}
links = [{'a': str(a), 'b': str(b), 'arrow': 'both' if (b, a) in five_arrows else 'to'} for a, b in five_arrows if a < b or (b, a) not in five_arrows]
wishes = dict(nodes=nodes, links=links)
assert len(five_arrows) == 11 and len(links) == 8 and {x for r in s.rings(set(five_arrows), 3) if len(r) == 3 for x in r} >= {3}

# ---------- question 7: twelve covered tables on a map of squares, in metres from the corner at the top left ----------
YOU = (210, 240)
inside = {'P': (282, 270), 'Q': (170, 210), 'R': (290, 390), 'S': (114, 112)}
others = [(60, 440), (420, 60), (560, 130), (450, 350), (530, 430), (350, 460), (40, 60), (430, 250)]
measured, found = s.near(YOU, list(inside.values()) + others)
assert s.called(s.square(YOU)) == 'C3' and set(measured) == set(inside.values()) and 0 < len(found) < len(measured)
squares = dict(cols=6, rows=5, you=YOU, dots=[list(p) for p in sorted([*inside.values(), *others])])

# ---------- question 8: five pairs in a hospital. Two arrows are printed ----------
fits = {'A': 'B', 'B': 'C', 'C': 'AE', 'D': 'E', 'E': 'BD'}
help_ = {(a, b) for a in fits for b in fits[a]}
most, ways = s.best_rings(help_)
assert len(ways) == 1 and most > 3, 'one choice of rings helps the most'
SPOT = dict(A=(24, 0), B=(48, 16), C=(38, 36), E=(76, 30), D=(100, 30))
shown = [('A', 'B'), ('C', 'A')]
assert all(x in help_ for x in shown)
pairs = dict(nodes={k: {'at': at, 'kind': 'dot', 'in': k} for k, at in SPOT.items()}, links=[dict(a=a, b=b, arrow='to') for a, b in shown])

# ---------- question 9: rows in the order of their key ----------
ESCALATORS, MACHINES, SECOND = 3000, 10, '2030-03-02 19:00:10'
# the same on a small scale: 30 escalators for ten minutes, and the last of these minutes
small = [(f'2030-03-02 19:{m:02}:{t:02}', f'{e * 100:04}') for m in range(10) for t in range(0, 60, 10) for e in range(30)]
last = [k for k in small if k[0][14:16] == '09']
by_time, by_escalator = s.stretches(small, MACHINES), s.stretches([k[::-1] for k in small], MACHINES)
assert len({by_time[k] for k in last}) != len({by_escalator[k[::-1]] for k in last})
reading = dict(key=f'{SECOND} / 0471', groups=[['steps', [['speed', '0.5'], ['people', 'yes']]], ['motor', [['watt', '6200'], ['degrees', '41']]]])

# ---------- question 10: one busy evening in a year ----------
MANY, DAYS = 8, 365

# ---------- question 11: the planes of a carrier ----------
CITY = dict(C=('Cebu', (0, 20), None), H=('Hanoi', (30, 2), 'above'), S=('Singapore', (58, 20), None), F=('Frankfurt', (92, 2), 'above'), D=('Dubai', (92, 24), None), O=('Oslo', (124, 24), None))
FLIES = ('CS', 'CH', 'HS', 'SF', 'FS', 'SD', 'DO', 'OD')
planes = dict(nodes={k: {'at': at, 'kind': 'dot', 'in': k, 'name': n} | ({'side': side} if side else {}) for k, (n, at, side) in CITY.items()},
              links=[dict(a=f[0], b=f[1], arrow='both' if f[::-1] in FLIES else 'to') for i, f in enumerate(FLIES) if f[::-1] not in FLIES[:i]])


def all_ways(here, goal, seen=()):
    if here == goal: yield seen + (here,)
    else:
        for f in FLIES:
            if f[0] == here and f[1] not in seen: yield from all_ways(f[1], goal, seen + (here,))


lengths = sorted(len(w) for w in all_ways('C', 'O'))
assert len(lengths) > 1 and lengths[0] < lengths[1] and 'CO' not in FLIES

out = dict(
    worked=dict(back=back, documents=documents, cells=all_cells, filled=filled, empty=empty, columns=len(cols)),
    fifth=fifth, page=page, geckos=geckos, q2=dict(opened=2000), again=dict(lines=again, limit=LIMIT), extra=extra,
    promises=dict(rows=promises, minutes=TEN, now=NOW, cut=CUT, after=AFTER), wishes=wishes, squares=squares,
    pairs=dict(fits=[[k, ', '.join(v)] for k, v in fits.items()], picture=pairs),
    escalators=dict(many=ESCALATORS, machines=MACHINES, second=SECOND, reading=reading), dance=dict(many=MANY, days=DAYS), planes=planes, door5=dict(machines=MACHINES, times=3))
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.4.1: {len(s.BACKS)} backs as {len(cols)} columns and as {len(s.BACKS)} documents, {len(links)} lines between {len(nodes)} people, {len(squares["dots"])} tables on a map, rings and keys checked; wrote {out_file.name}')
