"""The answers to the fresh questions of unit A4.3.7 (site/fresh/a4-0307.js), worked out again.

Nothing here reads the script, which follows the rule that a question prints. Each function gets the spec of a question and goes
another way: hawks are places in a set, all strings that cuts can make are really made, every string is tried under each broken
fitness function, a trip is one of all 120 orders, every cut and every flip is tried, and the wheel is turned field by field."""
from fractions import Fraction
from itertools import combinations, permutations, product


def bits(n):
    return [''.join(s) for s in product('01', repeat=n)]


# ---------- question 1: one round of breeding ----------
def round_(spec):
    def points(hawks):                                       # a hawk at table t keeps t - 1, t and t + 1 safe, where there is such a table
        return len({t + d for t in hawks for d in (-1, 0, 1)} & set(range(1, 9))) * 2 - len(hawks)

    def hawks(s):
        return frozenset(i for i, c in enumerate(s, 1) if c == '1')

    def text(h):
        return {'text': [''.join('1' if i in h else '0' for i in range(1, 9))]}
    four = dict(zip('ABCD', map(hawks, spec['four'])))
    got = {n: points(h) for n, h in four.items()}
    first, second = sorted(got, key=lambda n: -got[n])[:2]
    assert sorted(got.values())[-3] < got[second] < got[first]
    p, q, front = four[first], four[second], frozenset(range(1, spec['cut'] + 1))
    after_cut = [(p & front) | (q - front), (q & front) | (p - front)]
    flipped = [c ^ {at} for c, at in zip(after_cut, spec['flips'])]                                # a flip: the place leaves the set, or joins it
    new = {'parent 1': p, 'parent 2': q, 'child 1': flipped[0], 'child 2': flipped[1]}
    top = [n for n in new if points(new[n]) == max(map(points, new.values()))]
    assert len(top) == 1
    return [got[n] for n in 'ABCD'] + [first, second] + [text(c) for c in after_cut] + [x for c in flipped for x in (text(c), points(c))] + top


# ---------- question 3: everything that cuts can make ----------
def noflip(spec):
    pool, new = set(spec['four']), set(spec['four'])
    while new:                                               # cut each pair everywhere, until nothing new comes out
        made = set()
        for a in new:
            for b in pool:
                for cut in range(1, 6):
                    made |= {a[:cut] + b[cut:], b[:cut] + a[cut:]}
        new = made - pool
        pool |= new
    at = [{s[i] for s in pool} for i in range(6)]
    return [{'set': [i + 1 for i in range(6) if len(at[i]) == 1]}] + [len(at[p - 1]) for p in spec['places']] + ['yes' if s in pool else 'no' for s in spec['ask']] + [len(pool)]


# ---------- question 4: one of three lines is gone ----------
def line(spec):
    def points(s, gone=0):
        on = [i for i, c in enumerate(s) if c == '1']
        side = sum(b - a == 1 for a, b in combinations(on, 2))
        if gone != 3 and len(on) > spec['most']:
            return 0
        return (0 if gone == 1 else sum(spec['row'][i] for i in on)) - (0 if gone == 2 else side * spec['off'])
    every = bits(7)
    fits = [g for g in (1, 2, 3) if points(spec['s'], g) == spec['points'] == max(points(s, g) for s in every)]
    assert len(fits) == 1, 'two lines may be gone'
    assert not points(spec['s']) == spec['points'] == max(map(points, every)), 'nothing shows that a line is gone'
    four = [spec['s'], *spec['three']]
    now = [points(s) for s in four]
    assert now.count(max(now)) == 1
    return [f'line {fits[0]}', *now, 'STUV'[now.index(max(now))]]


# ---------- question 5: orders ----------
def order(spec):
    huts, p, q, cut = 'ABCDE', spec['p'], spec['q'], spec['cut']

    def typed(s):
        return {'text': [s, ','.join(s), '-'.join(s)]}
    child = [p[i] if i < cut else q[i] for i in range(5)]
    good = [''.join(o) for o in permutations(huts) if ''.join(o[:cut]) == p[:cut] and all(q.index(a) < q.index(b) for a, b in zip(o[cut:], o[cut + 1:]))]
    assert len(good) == 1
    place = {n: i for i, n in enumerate('V' + huts)}
    trip = 'V' + good[0] + 'V'
    way = [spec['min'][place[a]][place[b]] for a, b in zip(trip, trip[1:])]
    assert all(spec['min'][i][j] == spec['min'][j][i] for i in range(6) for j in range(6))
    a, b = (good[0][i - 1] for i in spec['swap'])
    return [typed(''.join(child)), {'set': [h for h in huts if child.count(h) == 2]}, {'set': [h for h in huts if h not in child]}, typed(good[0]),
            [str(m) for m in way], sum(way), typed(good[0].translate(str.maketrans(a + b, b + a)))]


# ---------- question 6: every cut and every flip ----------
def back(spec):
    sides = {'E': (spec['e'], spec['f']), 'F': (spec['f'], spec['e'])}

    def ways(child):
        return [(front, cut, [i for i in range(1, 9) if (a if i <= cut else b)[i - 1] != child[i - 1]][0]) for front, (a, b) in sides.items() for cut in range(1, 8)
                if sum((a if i <= cut else b)[i - 1] != child[i - 1] for i in range(1, 9)) == 1]
    (one,), two = ways(spec['one']), ways(spec['two'])
    assert len(two) == 2 and {w[0] for w in two} == {'E'} and two[0][2] == two[1][2]
    return [*one, {'set': [w[1] for w in two]}, two[0][2]]


# ---------- question 9: one program, two runs ----------
def twice(spec):
    runs = {'run 1': spec['a'], 'run 2': spec['b']}
    assert all(x >= y for run in runs.values() for x, y in zip(run, run[1:]))

    def stop(run):                                           # the first line that is no shorter than the line above
        return next(k for k in range(1, 7) if run[k] >= run[k - 1])
    told = {'may': 'right', 'third': 'right', 'never': 'right', 'known': 'right', 'none': 'wrong', 'again': 'wrong', 'learnt': 'wrong', 'all': 'wrong'}
    return [min(runs, key=lambda n: runs[n][k]) for k in spec['asked']] + [100 * stop(r) for r in runs.values()] + [min(r[stop(r)] for r in runs.values()) - min(map(min, runs.values()))] + [told[s] for s in spec['said']]


# ---------- question 10: the wheel, field by field ----------
def wheel(spec):
    points = dict(zip('ABCD', spec['points']))
    fields = [n for n, p in points.items() for _ in range(p)]
    each = Fraction(100, len(fields))
    turns = [sum(each for f in fields if f == n) for n in points]
    assert all(t.denominator == 1 for t in turns)

    def better(pair):
        return max(pair, key=points.get)
    ask = spec['ask']
    winners = {better(d) for d in combinations('ABCD', 2)}
    return [int(t) for t in turns] + [fields[f - 1] for f in spec['fields']] + [better(d) for d in spec['draws']] + \
        ['yes' if ask in sorted(points, key=points.get)[2:] else 'no', 'yes' if ask in fields else 'no', 'yes' if ask in winners else 'no']


KINDS = {'A4.3.7/round': round_, 'A4.3.7/noflip': noflip, 'A4.3.7/line': line, 'A4.3.7/order': order,
         'A4.3.7/back': back, 'A4.3.7/twice': twice, 'A4.3.7/wheel': wheel}
