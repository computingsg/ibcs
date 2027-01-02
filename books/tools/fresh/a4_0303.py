"""The answers to the fresh questions of unit A4.3.3 (site/fresh/a4-0303.js), worked out again.

Nothing here reads the script, which works with four counts. Here every case is written out, one by one, as a pair: what it
really was, and what was said of it. Each measure is asked of these pairs. A vote is a real vote, a changed line of Python is
run, the ten parts are cut from a list, and a report is read by trying every four numbers that it could mean."""
import itertools
from collections import Counter
from fractions import Fraction


def one(found):
    assert len(found) == 1, found
    return found[0]


# ---------- the measures, asked of pairs (really, said) ----------
def four(pairs, yes, no):
    """The four numbers: really yes and said yes, missed, called yes and not true, and the rest."""
    c = Counter(pairs)
    assert set(itertools.chain(*pairs)) <= {yes, no}
    return [c[yes, yes], c[yes, no], c[no, yes], c[no, no]]


def part_of(some, test):
    some = list(some)
    return Fraction(sum(map(test, some)), len(some)), (sum(map(test, some)), len(some))


def accuracy(pairs, yes):
    return part_of(pairs, lambda p: p[0] == p[1])


def precision(pairs, yes):
    return part_of([p for p in pairs if p[1] == yes], lambda p: p[0] == yes)


def recall(pairs, yes):
    return part_of([p for p in pairs if p[0] == yes], lambda p: p[1] == yes)


def f1(pairs, yes):
    p, r = precision(pairs, yes)[0], recall(pairs, yes)[0]
    return 2 * p * r / (p + r)


def typed(x, counts=None):
    """Every way to type this number that the page takes: a decimal with up to three places, per cent, and the fraction of the counts, shorter step by step."""
    forms = set()
    for places in range(4):
        text = f'{float(x):.{places}f}'
        if Fraction(text) == x:
            forms.add(text)
            if text.startswith('0.'):
                forms |= {text[1:], text.replace('0.', '0,', 1)}
    assert forms, f'{x} has more than three decimals'
    assert (100 * x).denominator == 1, f'{x} has more than two decimals'
    forms.add(f'{int(100 * x)}%')
    top, below = counts
    forms |= {f'{top // k}/{below // k}' for k in range(1, below + 1) if top % k == 0 and below % k == 0}
    return {'text': sorted(forms)}


def measure(f, pairs, yes):
    return typed(*f(pairs, yes))


def written(tp, fn, fp, tn, yes, no):
    return [(yes, yes)] * tp + [(yes, no)] * fn + [(no, yes)] * fp + [(no, no)] * tn


# ---------- question 1: one neighbour, and three that vote ----------
def votes(spec):
    yes, no = spec['yes'], spec['no']
    said = {k: [(really, Counter(near[:k]).most_common(1)[0][0]) for really, *near in spec['cases']] for k in (1, 3)}
    now = said[3]

    def moves(f):
        before, after = f(said[1], yes)[0], f(now, yes)[0]
        return 'stays' if before == after else 'goes up' if after > before else 'goes down'
    return four(now, yes, no) + [measure(f, now, yes) for f in (accuracy, precision, recall)] + [moves(precision), moves(recall)]


# ---------- question 2: the other word is the positive one ----------
def turned(spec):
    pairs, now = written(*spec['m'], spec['yes'], spec['no']), spec['no']
    really, said = [(spec['yes'], spec['yes']), (spec['yes'], now), (now, spec['yes']), (now, now)][spec['cell']]
    name = ('true ' if really == said else 'false ') + ('positives' if said == now else 'negatives')
    return [name] + [measure(f, pairs, now) for f in (accuracy, precision, recall)]


# ---------- question 4: four rows that have lost their k ----------
def fit(spec):
    n, rows, letters = spec['n'], [tuple(x) for x in spec['rows']], 'ABCD'
    # with k = 1 a learned case votes alone for itself. With the largest k all but one vote, and we count such a vote
    k = max(spec['ks'])
    assert k == n - 1 and sorted(spec['ks'])[0] == 1 and k % 2 == 1
    learned = ['m'] * spec['most'] + ['l'] * (n - spec['most'])
    says = {Counter(learned[:i] + learned[i + 1:]).most_common(1)[0][0] for i in range(n)}
    assert says == {'m'}
    alone = one([i for i, x in enumerate(rows) if x[0] == n])
    everyone = one([i for i, x in enumerate(rows) if x == (spec['most'], spec['of20'])])
    per = [(Fraction(a, n), Fraction(b, 20)) for a, b in rows]
    over = max(range(4), key=lambda i: per[i][0] - per[i][1])
    under = min(range(4), key=lambda i: (per[i][0], per[i][1]))
    assert sorted((a - b for a, b in per), reverse=True)[0] - sorted((a - b for a, b in per), reverse=True)[1] >= Fraction(1, 11)
    assert per[under][1] <= min(b for _, b in per) + Fraction(1, 5)
    best = one([i for i, x in enumerate(rows) if x[1] == max(b for _, b in rows)])
    assert best not in (alone, everyone)
    return [letters[i] for i in (alone, everyone, over, under, best)]


# ---------- question 5: how many votes it takes ----------
def limit(spec):
    cases = [(really, 5 - i) for really, row in (('y', spec['yes']), ('n', spec['no'])) for i, count in enumerate(row) for _ in range(count)]
    said = {at: [(really, 'y' if got >= at else 'n') for really, got in cases] for at in spec['limits']}
    out = []
    for at in spec['limits']:
        pairs = said[at]
        found = sum(p == ('y', 'y') for p in pairs)
        called, there = sum(p[1] == 'y' for p in pairs), sum(p[0] == 'y' for p in pairs)
        out += [measure(precision, pairs, 'y'), measure(recall, pairs, 'y'), typed(f1(pairs, 'y'), (2 * found, called + there))]
    wrong = {at: Counter(p for p in said[at] if p[0] != p[1]) for at in spec['limits']}
    old, new = (wrong[at] for at in spec['limits'])
    out += [abs(old['n', 'y'] - new['n', 'y']), abs(old['y', 'n'] - new['y', 'n'])]
    fear = {'fp': ('n', 'y'), 'fn': ('y', 'n')}[spec['harm']]
    better = min(spec['limits'], key=lambda at: wrong[at][fear])
    assert old[fear] != new[fear]
    higher = one([name for name, f in (('precision', precision), ('recall', recall)) if f(said[better], 'y')[0] == max(f(said[at], 'y')[0] for at in spec['limits'])])
    return out + [f'{better} votes', higher]


# ---------- question 6: a changed line ----------
def always(spec):
    code = compile('def says(votes):\n    if ' + spec['line'] + ':\n        return "y"\n    return "n"', 'line', 'exec')
    place = {}
    exec(code, place)
    heard = {place['says'](votes) for votes in range(6)}
    word = one(sorted(heard))
    pairs = [('y', word)] * spec['some'] + [('n', word)] * (spec['n'] - spec['some'])
    a, r = accuracy(pairs, 'y'), recall(pairs, 'y')
    calls = [p for p in pairs if p[1] == 'y']
    p = precision(pairs, 'y')[0] if calls else None
    best = one([name for name, x in (('accuracy', a[0]), ('precision', p), ('recall', r[0])) if x is not None and x == max(y for y in (a[0], p, r[0]) if y is not None)])
    return [spec['says'][0 if word == 'y' else 1], typed(*a), typed(*r), f'you get {float(p):.2f}' if calls else 'you divide by 0', best]


# ---------- question 7: ten parts take turns ----------
def turns(spec):
    numbers, size = list(range(1, spec['n'] + 1)), spec['n'] // 10
    parts = [numbers[i:i + size] for i in range(0, spec['n'], size)]
    assert len(parts) == 10 and len({len(p) for p in parts}) == 1
    if spec['last']:
        parts.reverse()
    test = parts[spec['round'] - 1]
    learns = [x for p in parts if p is not test for x in p]
    when = one([i for i, p in enumerate(parts, 1) if spec['x'] in p])
    a, b = spec['twins']
    same = {a: 'twin', b: 'twin'}
    easy = 0
    for p in parts:
        known = {same.get(x, x) for other in parts if other is not p for x in other}
        easy += any(same.get(x, x) in known for x in p)
    return [test[0], test[-1], len(learns), when, easy]


# ---------- question 8: from a report back to the four numbers ----------
def back(spec):
    n, given = spec['n'], {k: Fraction(spec[k]) if spec[k] is not None else None for k in ('recall', 'precision', 'accuracy')}
    fits = []
    for some in range(1, n) if spec['some'] is None else [spec['some']]:
        for tp in range(some + 1):
            if Fraction(tp, some) != given['recall']:
                continue
            for fp in range(n - some + 1):
                tn = n - some - fp
                if spec['called'] is not None and tp + fp != spec['called']:
                    continue
                if given['precision'] is not None and (tp + fp == 0 or Fraction(tp, tp + fp) != given['precision']):
                    continue
                if given['accuracy'] is not None and Fraction(tp + tn, n) != given['accuracy']:
                    continue
                if spec['passed'] is not None and 100 * tn != spec['passed'] * (n - some):
                    continue
                fits.append([tp, some - tp, fp, tn])
    numbers = one(fits)
    pairs = written(*numbers, 'y', 'n')
    missing = accuracy if spec['sort'] in ('rp', 'call') else precision
    # the sentence: which of them starts from what was said (or from what was there), with the right number
    starts = {'prec': ('where it sits down', 'that he calls'), 'rec': ('with a truffle', 'with rain')}[spec['ask']]
    x = (precision if spec['ask'] == 'prec' else recall)(pairs, 'y')[0]
    assert x == Fraction(spec['value'])
    right = one([t for t in spec['sentences'] if any(w in t.split(',')[0] for w in starts) and f' {100 * x} ' in t.split(',')[1].replace('.', ' ')])
    return numbers + [measure(missing, pairs, 'y'), right]


KINDS = {'A4.3.3/votes': votes, 'A4.3.3/turned': turned, 'A4.3.3/fit': fit, 'A4.3.3/limit': limit,
         'A4.3.3/always': always, 'A4.3.3/turns': turns, 'A4.3.3/back': back}
