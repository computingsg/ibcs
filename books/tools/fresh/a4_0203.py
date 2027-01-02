"""The answers to the fresh questions of unit A4.2.3 (site/fresh/a4-0203.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The squares of a field are laid out one by one, and so are the ways to fill in a
sheet. Every pair of feet is tried. The middle and the spread come from code/fewer_columns.py, the model that the unit's pages
were made from. Between two columns a straight rule is looked for through two rows, and then tried on all of them."""
import itertools
import sys
from fractions import Fraction as F

import printed

sys.path.insert(0, str(printed.books / 'code'))
import fewer_columns as FC  # noqa: E402


def whole(x):
    assert F(x).denominator == 1, x
    return int(x)


# ---------- question 1: every square laid out ----------
def squares(spec):
    def field(*steps):
        return set(itertools.product(*map(range, steps)))
    flat, cubes = field(*spec['steps']), field(*spec['steps'], spec['third'])
    teeth = next(n for n in range(1, len(cubes) + 1) if F(n, len(cubes)) >= F(spec['filled'], len(flat)))      # one tooth fills one square at most
    last = field(*spec['steps'], spec['third'], spec['last']) if spec['then'] == 'fourth' else field(*spec['steps'], {'two': 2, 'three': 3}[spec['then']])
    return [len(cubes), teeth, whole(F(teeth * spec['minutes'], 60)), len(last)]


# ---------- question 2: one column for both ----------
def join(spec):
    one, two = spec['one'], spec['two']
    mid = FC.middle(one, two)
    spread = FC.spread(one)
    assert spread == FC.spread(two) and sum(one) == sum(two) and sum(one) % 5 == 0
    kept, other = (one, two) if spec['keep'] == 1 else (two, one)
    return [whole(m) for m in mid] + [max(abs(a - b) for a, b in zip(kept, other)), whole(max(abs(m - v) for box in (one, two) for m, v in zip(mid, box))),
                                      whole(FC.spread(mid)), whole(100 * FC.spread(mid) / spread)]


# ---------- question 3: every pair of feet is tried ----------
def back(spec):
    def pairs(joined):
        return [(left, right) for left in range(150, 400) for right in range(150, 400) if left + right == 2 * joined]
    assert len(pairs(spec['free'])) > 50
    know = spec['knows']
    if know[0] == 'longer':
        fits = [p for p in pairs(spec['joined']) if (p[0] - p[1] if know[1] == 'left' else p[1] - p[0]) == know[2]]
        assert len(fits) == 1
        feet = list(fits[0])
    else:
        side = ('left', 'right').index(know[0])
        fits = [p for p in pairs(spec['joined']) if p[side] == know[1]]
        assert len(fits) == 1
        feet = [fits[0][1 - side]]
    things = range(spec['measured'])
    before = [(t, foot) for t in things for foot in ('left', 'right')]
    after = [(t, 'joined') for t in things] + [(t, 'difference') for t in things if t < spec['kept']]
    return [{'own': {'first': spec['free'], 'second': spec['free'], 'two': True}}] + feet + [len(before) - len(after)]


# ---------- question 4: the nearest leaf, by one column and by three ----------
def chance(spec):
    def far(leaf, columns):
        return sum(max(leaf['row'][c], spec['fresh'][c]) - min(leaf['row'][c], spec['fresh'][c]) for c in columns)

    def nearest(columns):
        order = sorted(spec['known'], key=lambda leaf: far(leaf, columns))
        assert far(order[0], columns) < far(order[1], columns)
        return order[0]
    by_length = nearest([0])
    return [by_length['name']] + [far(leaf, [0, 1, 2]) for leaf in spec['known']] + [nearest([0, 1, 2])['name'], far(by_length, [1, 2])]


# ---------- question 5: every sheet filled in ----------
def ways(spec):
    def sheets(questions):
        return list(itertools.product('yn', repeat=questions))
    owners, few, many = spec['owners'], sheets(spec['few']), sheets(spec['many'])
    free = set(many) - set(many[:owners])                  # every earlier owner takes a way of their own
    if spec['then'][0] == 'first':
        last = next(q for q in itertools.count(1) if len(sheets(q)) > owners)
    else:
        last = sum(spec['then'][2] for _ in sheets(spec['then'][1]))
    return [len(few), whole(F(owners, len(few))), len(many), len(free), last]


# ---------- question 6: is there one rule for all rows? ----------
def told(by, column):
    beside = {}
    for x, y in zip(by, column):
        beside.setdefault(x, set()).add(y)
    return all(len(v) == 1 for v in beside.values())


def go(spec):
    out = []
    first = [row[0] for row in spec['rows']]
    for c in range(1, len(spec['heads'])):
        other = [row[c] for row in spec['rows']]
        a, b = next((i, j) for i, j in itertools.combinations(range(len(first)), 2) if first[i] != first[j])
        slope = F(other[b] - other[a], first[b] - first[a])
        holds = all(other[a] + slope * (x - first[a]) == y for x, y in zip(first, other))
        # a column tells another one when equal numbers in it never stand beside two different numbers. Here both tell each other, or neither does
        assert holds == told(first, other) == told(other, first), (spec, c)
        out += ['can', {'text': [str(whole(other[a] + slope * (spec['ask'] - first[a])))]}] if holds else ['cannot', {'text': ['none']}]
    return out


# ---------- question 7: what falls together on a map ----------
MAPS = {'two old columns': dict(old=True, goes_in=2), 'two joined columns': dict(old=False, goes_in=4)}
SAYS = {
    'Everybody can say what its two directions mean.': lambda m: m['old'],
    'All four numbers have a say in where an apple lies.': lambda m: m['goes_in'] == 4,
    'It can be drawn on a sheet of paper.': lambda m: True,                                 # each of them has two directions
    'To add a new kind of apple, two of the four numbers are enough.': lambda m: m['goes_in'] == 2,
    'Something that the four columns said can be lost.': lambda m: True,                    # four numbers go in, and two come out
    'To add a new kind of apple, all four numbers are needed.': lambda m: m['goes_in'] == 4,
}


def map_(spec):
    rows, names = spec['rows'], spec['columns']

    def together(a, b):
        return [(i, j) for i, j in itertools.combinations(range(6), 2) if (rows[i][a], rows[i][b]) == (rows[j][a], rows[j][b])]
    (two,), (u, v) = together(*spec['map']), spec['map']
    apart = [c for c in range(4) if c not in (u, v) and rows[two[0]][c] != rows[two[1]][c]]
    assert len(apart) == 1
    clear = [p for p in itertools.combinations(range(4), 2) if not together(*p)]
    assert len(clear) == 1

    def about(sentence):
        true = [name for name, m in MAPS.items() if SAYS[sentence](m)]
        return true[0] if len(true) == 1 else 'both maps'
    return [{'set': [i + 1 for i in two]}, names[apart[0]], ' and '.join(names[c] for c in clear[0])] + [about(s) for s in spec['said']]


KINDS = {'A4.2.3/squares': squares, 'A4.2.3/join': join, 'A4.2.3/back': back, 'A4.2.3/chance': chance, 'A4.2.3/ways': ways, 'A4.2.3/go': go, 'A4.2.3/map': map_}
