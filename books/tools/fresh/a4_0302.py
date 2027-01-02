"""The answers to the fresh questions of unit A4.3.2 (site/fresh/a4-0302.js), worked out again.

Nothing here reads the script. Distances are measured and not added up, a vote is the middle one of the sorted labels, impurity
is the chance that two draws differ, a missing fact is tried with both answers, and for the limits every tree there can be is tried."""
import itertools
import math
import statistics
from fractions import Fraction


def vote(labels):
    """The label that more than half of them have: with two labels and an odd number, the middle one in the order of the alphabet."""
    assert len(labels) % 2 and len(set(labels)) <= 2
    return sorted(labels)[len(labels) // 2]


# ---------- question 1: six learned things and a new one ----------
def newone(spec):
    me, six = spec['me'], spec['six']
    far = [math.dist(me, x[:2]) for x in six]
    near = [x[2] for _, x in sorted(zip(far, six), key=lambda p: p[0])]
    assert len({round(d * d) for d in far}) == 6, 'two are equally far'
    return [round(d * d) for d in far[1:]] + [vote(near[:k]) for k in (1, 3, 5)]


# ---------- question 2: the three nearest, and the tree ----------
def ways(spec):
    cols, (first, a, yes, (second, b, then_yes, then_no)) = spec['cols'], spec['tree']
    out, apart = [], []
    for x, y, near in spec['rows']:
        at = dict(zip(cols, (x, y)))
        # every number that the other column could hold: if the answer never changes, the tree does not look at it
        says = {v: (yes if at[first] >= a else then_yes if v >= b else then_no) for v in range(100)}
        tree = says[at[second]]
        out += [vote(near), tree]
        if vote(near) != tree:
            apart.append(f'the {first} alone' if len(set(says.values())) == 1 else 'both numbers')
    assert len(apart) == 1
    return out + apart


# ---------- question 4: which question comes first ----------
def first(spec):
    kinds, two = spec['kinds'], spec['two']
    n = {sum(map(sum, sides)) for sides in two}
    assert len(n) == 1 and len({tuple(map(sum, zip(*sides))) for sides in two}) == 1, 'the two questions are tried on other things'
    n, wrong, mixed, pure = n.pop(), [], [], []
    for i, sides in enumerate(two):
        things = [[k for k, c in zip(kinds, side) for _ in range(c)] for side in sides]
        labels = [statistics.multimode(t) for t in things]
        assert all(len(m) == 1 for m in labels) and labels[0] != labels[1]
        wrong.append(sum(x != m[0] for t, m in zip(things, labels) for x in t))
        # two draws from the same side, the first one put back: how often do they differ?
        mixed.append(sum(Fraction(len(t), n) * Fraction(sum(x != y for x in t for y in t), len(t) ** 2) for t in things))
        pure += [(i, j, len(t)) for j, t in enumerate(things) if len(set(t)) == 1]
    assert all(abs(m - Fraction(s)) <= Fraction(1, 200) for m, s in zip(mixed, spec['shown'])) and abs(mixed[0] - mixed[1]) >= Fraction(2, 100)
    assert len(pure) == 1 and (spec['shown'][0] < spec['shown'][1]) == (mixed[0] < mixed[1])
    best, (i, j, size) = mixed.index(min(mixed)), pure[0]
    return wrong + [f'question {i + 1}: {["yes", "no"][j]}', f'question {best + 1}', n - size if i == best else n]


# ---------- question 5: one label that is wrong ----------
def label(spec):
    kinds, right, at, leaf = spec['kinds'], spec['right'], spec['at'] - 1, spec['leaf']
    turn = {kinds[0]: kinds[1], kinds[1]: kinds[0]}

    def turned(i):
        return right[:i] + [turn[right[i]]] + right[i + 1:]
    now, ks = turned(at), (1, 3, 5)
    new = [f'k = {k}' for k in ks if vote(now[:k]) != vote(right[:k])]
    end = [kinds[0]] * leaf[0] + [kinds[1]] * leaf[1]
    end.remove(right[at])
    says = statistics.multimode(end + [now[at]])
    can = [str(i + 1) for i in range(5) if vote(turned(i)[:3]) != vote(right[:3])]
    assert can
    return [vote(now[:k]) for k in ks] + ['all three' if len(new) == 3 else ' and '.join(new) or 'none of them', says[0] if len(says) == 1 else 'a tie', {'text': can}]


# ---------- question 8: two guests with the same taste ----------
def guess(spec):
    me, marks, items = spec['me'], spec['marks'], spec['items']
    far = {p: round(math.dist(me, m[:3]) ** 2) for p, m in zip('ABCD', marks)}
    assert len(set(far.values())) == 4
    near = sorted(sorted(far, key=far.get)[:2])
    means = [Fraction(sum(marks['ABCD'.index(p)][c] for p in near), 2) for c in (3, 4)]
    assert means[0] != means[1]
    given = dict(spec['given'])
    assert len(given) == 2 and all(far[p] == v for p, v in given.items())
    asked = [p for p in 'ABCD' if p not in given]
    return [far[p] for p in asked] + [' and '.join(near), float(means[0]) if means[0] % 1 else int(means[0]), items[means[1] > means[0]]]


# ---------- question 9: facts that nobody knows ----------
def stop(spec):
    asks, tree = spec['asks'], spec['tree']

    def says(t, facts):
        return t if isinstance(t, str) else says(t[1] if facts[t[0]] == 'yes' else t[2], facts)

    def ways_down(t, way=()):
        return [(t, dict(way))] if isinstance(t, str) else ways_down(t[1], way + ((t[0], 'yes'),)) + ways_down(t[2], way + ((t[0], 'no'),))
    out = []
    for row in spec['rows']:
        ends = {says(tree, dict(zip(asks, full))) for full in itertools.product(*[('yes', 'no') if v == '?' else (v,) for v in row])}
        out.append(ends.pop() if len(ends) == 1 else 'cannot say')
    ends = ways_down(tree)
    assert len(ends) == len({name for name, _ in ends}) == 5          # so a question without an answer always leaves two names
    way = dict(ends)[spec['why']]
    return out + [way.get(a, 'not asked') for a in asks]


# ---------- question 10: every tree of two questions ----------
def limits(spec):
    cols, labels, days = spec['cols'], spec['labels'], spec['days']

    def trees():          # a limit stands between two whole numbers, and "n or more" begins at the upper one
        for f, a, side, end, c, b, yes in itertools.product((0, 1), range(1, 13), (True, False), labels, (0, 1), range(1, 13), labels):
            other = labels[1 - labels.index(yes)]
            yield (f, a, side, end, c, b, yes), lambda at, f=f, a=a, side=side, end=end, c=c, b=b, yes=yes, other=other: end if (at[f] >= a) == side else yes if at[c] >= b else other
    good = [(t, says) for t, says in trees() if all(says(d) == d[2] for d in days)]
    assert len(days) == 12 and len({tuple(d[:2]) for d in days}) == 12
    mine = [t for t, _ in good if t[0] == cols.index(spec['first'])]
    shapes = {(t[2], t[3], t[4], t[6]) for t in mine}
    assert len(shapes) == 1 and len({t[0] for t, _ in good}) == 2, 'another tree fits, or only one order does'
    a, b = ({t[i] for t in mine} for i in (1, 5))
    assert len(mine) == len(a) * len(b) and all(max(s) - min(s) + 1 == len(s) for s in (a, b)), 'the limits hang on each other'
    (side, end, _, _), = shapes

    def span(s):
        return {'range': [min(s), max(s)]} if len(s) > 1 else min(s)

    def said(at):
        return {says(at) for _, says in good}
    two = [said(at) for at in spec['two']]
    loose = [at for at in spec['three'] if len(said(at)) > 1]
    assert all(len(s) == 1 for s in two) and len(loose) == 1
    assert not {tuple(d[:2]) for d in days} & {tuple(x) for x in spec['two'] + spec['three']}
    (x, y), = loose
    day = f'water {x}' if cols[0] == 'water' else f'{x} {cols[0] if x != 1 else cols[0][:-1]}'
    return [span(a), f'{"yes" if side else "no"}: {end}', span(b)] + [s.pop() for s in two] + [f'{day}, wind {y}']


KINDS = {'A4.3.2/newone': newone, 'A4.3.2/ways': ways, 'A4.3.2/first': first, 'A4.3.2/label': label, 'A4.3.2/guess': guess, 'A4.3.2/stop': stop, 'A4.3.2/limits': limits}
