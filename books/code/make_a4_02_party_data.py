# Takes what the problem set of A4.2 prints from a tailor's tin of buttons: the mixed review of A4.2.1 to A4.2.3. The model
# is loose_buttons.py.
#
#   python3 books/code/make_a4_02_party_data.py
#
# It writes books/typeset/gen/a4-02-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import itertools
import json
import math
import pathlib

import loose_buttons as b

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-02-party.json'
table = b.BUTTONS

# the picture: where each button lies on the cutting mat (from the left, from the top) and how large it is drawn, in real
# size and to half a millimetre, and where its letter stands. A square of the mat is 10 mm wide
SQUARE, MAT = 10, (100, 50)
LIES = {'A': (64.5, 35.2, 13), 'B': (50.5, 14.5, 25.5), 'C': (91.3, 23.6, 15), 'D': (75.5, 43.4, 10), 'E': (47, 39.3, 18),
        'F': (78.3, 30.6, 11.5), 'G': (91.5, 41.5, 12), 'H': (75.4, 12.4, 21), 'J': (18.6, 25, 34), 'K': (94, 7, 9)}
r = {k: d / 2 for k, (_, _, d) in LIES.items()}
at = {k: (x, y) for k, (x, y, _) in LIES.items()}
assert list(LIES) == list(table)
for k, (x, y) in at.items():
    assert r[k] + 1 <= x <= MAT[0] - r[k] - 0.5 and r[k] + 1 <= y <= MAT[1] - r[k] - 1, f'{k} does not lie on the mat'
for j, k in itertools.combinations(LIES, 2):
    assert math.dist(at[j], at[k]) >= r[j] + r[k] + 1.4, f'{j} and {k} touch'

# beside each button stands its letter, in this direction (in degrees, to the right and then down), nearer to it than to any other
NAME = 1.7
SIDE = {'A': 100, 'B': 222, 'C': 58, 'D': 152, 'E': 152, 'F': 205, 'G': 138, 'H': 222, 'J': 222, 'K': 210}


def place(k):
    away = r[k] + NAME + 0.5
    spot = (at[k][0] + away * math.cos(math.radians(SIDE[k])), at[k][1] + away * math.sin(math.radians(SIDE[k])))
    assert all(math.dist(spot, at[j]) - r[j] - NAME >= 1.6 for j in LIES if j != k), f'the letter of {k} stands too near to another button'
    assert all(NAME + 0.6 <= v <= end - NAME - 0.6 for v, end in zip(spot, MAT)), f'the letter of {k} hangs over the edge'
    return [round(v, 1) for v in spot]


names = {k: place(k) for k in LIES}
for j, k in itertools.combinations(names, 2):
    assert math.dist(names[j], names[k]) > 2 * NAME + 1, f'the letters of {j} and {k} touch'

# question 1: each number fits its picture in one unit, and in one only. Which one, a learner finds out
for k, (number, *_) in table.items():
    assert sum(abs(b.mm(number, unit) - LIES[k][2]) <= 0.3 for unit in b.MM_IN) == 1, k
WANTED = {'from': 11, 'to': 12, 'holes': 4}
assert sum(WANTED['from'] <= LIES[k][2] <= WANTED['to'] and table[k][2] == WANTED['holes'] for k in table) == 1
assert not any(WANTED['from'] <= number <= WANTED['to'] and holes == WANTED['holes'] for number, _, holes, _ in table.values())

# question 2: the repair changes what the filter counts
kinds = [v[3] for v in table.values()]
written, drawn, thick = (b.cut(column, kinds) for column in ([v[0] for v in table.values()], [LIES[k][2] for k in table], [v[1] for v in table.values()]))
assert len({written, drawn, thick}) == 3
LIMIT = 3
assert sum((v[1] >= LIMIT) != (v[3] == 'jacket') for v in table.values()) == thick

# question 4: one drawer for every kind
CABINET = {'width': 5, 'thickness': 3, 'holes': 2}
COLOURS = 10
assert b.kinds_of(CABINET.values()) < 100 < b.kinds_of([*CABINET.values(), COLOURS])

# question 5: two different buttons with equally much material, and a third one
PAIR, BACK = ('E', 'G'), (900, 15)
first, second = (b.material(table[k][0], table[k][1]) for k in PAIR)
assert first == second and all(abs(table[k][0] - LIES[k][2]) < 0.1 for k in PAIR) and {table[k][3] for k in PAIR} == {'shirt', 'jacket'}
assert BACK[0] % BACK[1] ** 2 == 0

# question 6: a value of a column and the ends of this column
ENDS, VALUE = (min(LIES[k][2] for k in LIES), max(LIES[k][2] for k in LIES)), 14
assert 0 < b.scaled(VALUE, *ENDS) < 1

data = {
    'in_tin': 900, 'inch': {'lignes': round(b.INCH / b.MM_IN['ligne']), 'mm': b.INCH}, 'square': SQUARE, 'mat': MAT, 'wanted': WANTED,
    'buttons': [{'name': k, 'width': w, 'thickness': t, 'holes': h, 'from': g, 'at': at[k], 'size': LIES[k][2], 'label': names[k]} for k, (w, t, h, g) in table.items()],
    'limit': LIMIT, 'cabinet': CABINET, 'colours': COLOURS, 'pair': PAIR, 'back': BACK,
    'factory': {'measures': 200, 'known': 250, 'left': 10, 'ends': ENDS, 'value': VALUE},
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A4.2: {len(table)} buttons on a mat of {MAT[0]} by {MAT[1]} mm agree with the model; wrote {out_file.name}')
