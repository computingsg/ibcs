"""The answers to the fresh questions of unit A4.3.5 (site/fresh/a4-0305.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Wherever a question gives counts, the rows behind them are laid out one by one,
as sets of things, and counted again. The groups of Apriori are grown from the pairs that stay, and every group of three is
counted as well, to see that none is missed. A sentence about a rule is read word by word. The best limit is found by trying
every row of the table, and the counts behind three measures by trying every count that they could have."""
import itertools
import re
from fractions import Fraction


def one(found):
    found = list(found)
    assert len(found) == 1, found
    return found[0]


def number(x):
    """A measure as the page holds it: exact, with at most two places behind the point."""
    x = Fraction(x)
    assert (x * 100).denominator == 1, x
    return float(x) if x.denominator > 1 else int(x)


def rows_of(n, *pairs):
    """n rows as sets. Each pair is (x, y, rows with x, rows with y, rows with both). The pairs say nothing about each other."""
    rows = [set() for _ in range(n)]
    for x, y, with_x, with_y, both in pairs:
        ticks = [(x, y)] * both + [(x,)] * (with_x - both) + [(y,)] * (with_y - both)
        assert 0 <= both <= min(with_x, with_y) and len(ticks) <= n
        for row, tick in zip(rows, ticks):
            row.update(tick)
    return rows


def count(rows, *things):
    return sum(1 for row in rows if set(things) <= set(row))


def measures(rows, x, y):
    """Support, confidence and lift of x -> y. The lift compares the rows with x and all rows."""
    mine = [row for row in rows if x in row]
    usual = Fraction(count(rows, y), len(rows))
    sure = Fraction(count(mine, y), len(mine))
    return Fraction(count(rows, x, y), len(rows)), sure, sure / usual


def order(lift, more, same, less):
    return more if lift > 1 else same if lift == 1 else less


# ---------- question 1 ----------
def pellets(spec):
    rows, y, out, than = spec['pellets'], spec['right'], [], []
    assert len(rows) == 10 and all(rows)
    for x in spec['left']:
        support, sure, lift = measures(rows, x, y)
        out += [count(rows, x, y), number(support), number(sure), number(lift)]
        than.append(order(lift, 'more often than in all ten', 'just as often as in all ten', 'less often than in all ten'))
    return out + than


# ---------- question 2 ----------
def turn(spec):
    (a, with_a), (b, with_b) = spec['counts']
    rows = rows_of(spec['all'], (a, b, with_a, with_b, spec['both']))
    before, now = measures(rows, a, b), measures(rows, b, a)
    changed = [name for name, x, y in zip(('support', 'confidence', 'lift'), before, now) if x != y]
    known = spec['known']
    other = one({a, b} - {known})
    return [number(now[0]), number(now[1]), number(now[2]), one(changed) if changed else 'none of them', count(rows, b),
            f'{known} → {other}', count(rows, known, other), count(rows, known)]


# ---------- question 4 ----------
def groups(spec):
    walks, least, by = spec['walks'], spec['least'], spec['by']
    things = sorted(set(''.join(walks)))
    assert things == list('CFGRS') and all(count(walks, t) >= least for t in things)
    pairs = [''.join(p) for p in itertools.combinations(things, 2)]
    stay = {p for p in pairs if count(walks, *p) >= least}
    # two pairs that begin with the same letter make a group of three. Its third pair has to stay too
    grown = {p + q[1] for p in stay for q in stay if p[0] == q[0] and p[1] < q[1] and p[1] + q[1] in stay}
    threes = {''.join(t): count(walks, *t) for t in itertools.combinations(things, 3)}
    frequent = {t for t, c in threes.items() if c >= least}
    assert frequent <= grown
    top = max(threes[t] for t in grown)
    return [{'set': [p for p in pairs if p not in stay]}, {'set': [t for t in grown if by in t]}, {'set': [t for t in grown if by not in t]},
            [one(t for t in grown if threes[t] == top)], top, len(frequent)]


# ---------- question 7 ----------
SENTENCES = [
    ('support', r'At least (?P<share>\d+)% of the (?P<n>\d+) novels have both (?P<x>an? \w+) and (?P<y>an? \w+)\.'),
    ('every', r'Every novel with (?P<x>an? \w+) has (?P<y>an? \w+) too\.'),
    ('most', r'Most novels with (?P<x>an? \w+) have (?P<y>an? \w+) too\.'),
    ('few', r'Fewer than half of the novels with (?P<x>an? \w+) have (?P<y>an? \w+) too\.'),
    ('lift', r'(?P<y>An? \w+) comes (?P<how>more often|less often|just as often) in the novels with (?P<x>an? \w+) (?:than|as) in all (?P<n>\d+)\.'),
]


def say(spec):
    rows = rows_of(spec['n'], *spec['pairs'])
    out = []
    for text in spec['says']:
        kind, m = one((kind, m) for kind, m in ((kind, re.fullmatch(rx, text)) for kind, rx in SENTENCES) if m)
        x, y = m['x'], m['y'][0].lower() + m['y'][1:]
        assert 'n' not in m.groupdict() or int(m['n']) == len(rows)
        mine = [row for row in rows if x in row]
        having = count(mine, y)
        true = {
            'support': lambda: 100 * count(rows, x, y) >= int(m['share']) * len(rows),
            'every': lambda: having == len(mine),
            'most': lambda: having > len(mine) - having,
            'few': lambda: having < len(mine) - having,
            'lift': lambda: m['how'] == order(measures(rows, x, y)[2], 'more often', 'just as often', 'less often'),
        }[kind]()
        out += [kind if kind in ('support', 'lift') else 'confidence', 'can' if true else 'cannot']
    return out


# ---------- question 8 ----------
def limit(spec):
    days = spec['days']
    assert len(days) == 10 and [w for w, _ in days] == sorted({w for w, _ in days})

    def rule(strong):
        rows = [{name for name, yes in (('strong', strong(wind)), ('out', out)) if yes} for wind, out in days]
        return (count(rows, 'strong'), count(rows, 'strong', 'out'), *measures(rows, 'strong', 'out'))
    out = []
    for over in spec['over']:
        found = rule(lambda wind: wind > over)
        out += [found[0], found[1], *map(number, found[2:])]
    tried = {wind: rule(lambda w: w >= wind) for wind, _ in days}
    right = {wind: found for wind, found in tried.items() if found[3] == 1}
    best = max(right, key=lambda wind: right[wind][0])
    return out + [best, number(right[best][2])]


# ---------- question 9 ----------
def back(spec):
    given = {name: Fraction(str(value)) for name, value in spec['given']}
    n = int(given['all receipts'])
    x, y = (w.removeprefix('a ') for w in (spec['left'], spec['right']))
    first, second = f'{x} → {y}', f'{y} → {x}'
    sure = given.get('confidence', given.get(f'confidence of {first}'))
    found = []
    for both in range(1, n + 1):
        if 'support' in given and Fraction(both, n) != given['support']:
            continue
        if f'receipts with {spec["left"]}' in given and Fraction(both) / given[f'receipts with {spec["left"]}'] != sure:
            continue
        with_x = one(a for a in range(both, n + 1) if Fraction(both, a) == sure)
        for with_y in range(both, n - with_x + both + 1):
            lift, turned = Fraction(both * n, with_x * with_y), Fraction(both, with_y)
            if given.get('lift', lift) == lift and given.get(f'confidence of {second}', turned) == turned:
                found.append((both, with_x, with_y, lift, turned))
    both, with_x, with_y, lift, turned = one(found)
    if 'support' not in given:
        return [both, number(Fraction(both, n)), with_y, number(turned)]
    return [both, with_x, with_y, number(turned) if 'lift' in given else number(lift)]


# ---------- question 10 ----------
def split(spec):
    groups_ = [rows_of(n, ('x', 'y', with_x, with_y, both)) for _, n, with_x, with_y, both in spec['rows']]
    _, sure, lift = measures(groups_[0] + groups_[1], 'x', 'y')
    inside = [measures(rows, 'x', 'y')[2] for rows in groups_]
    assert lift > 1
    say_ = one({order(a, 'perhaps: it is so inside each group too', 'no: inside each group it makes no difference', 'no: inside each group it is the other way round') for a in inside})
    return [number(sure), number(lift), *map(number, inside), say_]


KINDS = {'A4.3.5/list': pellets, 'A4.3.5/turn': turn, 'A4.3.5/groups': groups, 'A4.3.5/say': say, 'A4.3.5/limit': limit, 'A4.3.5/back': back, 'A4.3.5/split': split}
