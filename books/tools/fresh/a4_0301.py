"""The answers to the fresh questions of unit A4.3.1 (site/fresh/a4-0301.js), worked out again.

Nothing here reads the script. There the line comes first and the dots are put around it. Here the dots come first:
the line with the smallest sum of squares is found with fractions, and it must be the line that the question prints."""
from fractions import Fraction
from itertools import count


def mean(values):
    return Fraction(sum(values)) / len(values)


def lay(xs, ys):
    """Slope and intercept of the line with the smallest sum of squares, from the two equations that its errors fulfil."""
    n, sx, sy = len(xs), sum(xs), sum(ys)
    sxx, sxy = sum(x * x for x in xs), sum(x * y for x, y in zip(xs, ys))
    slope = Fraction(n * sxy - sx * sy, n * sxx - sx * sx)
    return slope, (sy - slope * sx) / n


def number(x):
    """A number as the page holds it: whole where it is whole."""
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def texts(values):
    return [str(number(v)) for v in values]


def word(now, right):
    return 'right' if now == right else 'too large' if now > right else 'too small'


FIVE = range(1, 6)


# ---------- question 1: two lines by hand ----------
def another(spec):
    def errors(line):
        return [hats - (line[0] * wind + line[1]) for wind, hats in enumerate(spec['hats'], 1)]
    a, b = errors(spec['a']), errors(spec['b'])
    sizes = {name: sum(max(e, -e) for e in es) for name, es in (('line A', a), ('line B', b))}
    squares = {name: sum(e ** 2 for e in es) for name, es in (('line A', a), ('line B', b))}
    hits = {name: es.count(0) for name, es in (('line A', a), ('line B', b))}
    assert len(set(sizes.values())) == len(set(squares.values())) == len(set(hits.values())) == 2
    slope, intercept = lay(list(FIVE), spec['hats'])
    best = sum((hats - slope * wind - intercept) ** 2 for wind, hats in enumerate(spec['hats'], 1))
    assert all(s >= best for s in squares.values())                       # no line by hand beats the line of the computer
    first = min(squares, key=squares.get)
    return [texts(hats - e for hats, e in zip(spec['hats'], b)), texts(b), texts(e ** 2 for e in b), squares['line B'],
            sum(a), sizes['line A'], squares['line A'], min(sizes, key=sizes.get), first, hits['line A'], hits['line B'], 'yes' if max(hits, key=hits.get) == first else 'no']


# ---------- question 4: one number typed wrong ----------
def typed(spec):
    dots = list(enumerate(spec['typed'], 1))
    assert lay(*zip(*dots)) == tuple(map(Fraction, spec['line']))
    found = []
    for out in dots:                                                       # leave each one out: do the other four lie on one line?
        four = [d for d in dots if d != out]
        slope, intercept = lay(*zip(*four))
        if all(y == slope * x + intercept for x, y in four):
            found.append((out, slope, intercept))
    (wrong, slope, intercept), = found
    right = slope * wrong[0] + intercept
    assert sum(a != b for a, b in zip(f'{number(right):03}', f'{wrong[1]:03}')) == 1     # one wrong key
    m, c = map(Fraction, spec['line'])
    says = m * spec['of'] + c
    place, much = spec['other']
    again = [slope * x + intercept + (much if x == place else 0) for x in FIVE]
    m2, c2 = lay(list(FIVE), again)
    return [wrong[0], number(right), number(slope), number(intercept), word(m, slope), word(c, intercept), number(says), number(spec['typed'][spec['of'] - 1] - says), word(m2, slope), word(c2, intercept)]


# ---------- question 6: how far a line may be used ----------
def far(spec):
    m, c = spec['line']
    said = {x: c + m * x for x in range(spec['far'] + 1)}
    water = c
    for _ in range(spec['far']):                                           # hour by hour, and the pool has a ground and an edge
        water = min(max(water + m, 0), spec['edge'] or 10 ** 6)
    low, high = min(spec['xs']), max(spec['xs'])
    assert low < spec['x'] < high and (spec['sort'] == 'spring' or 0 < said[high] < (spec['edge'] or 10 ** 6))
    trust = ['yes' if low <= x <= high else 'no' for x in spec['three']]
    last = spec['real'] - said[spec['far']] if spec['sort'] == 'spring' else water
    assert spec['sort'] == 'spring' or water != said[spec['far']]
    return [said[spec['x']], spec['y'] - said[spec['x']], *trust, said[spec['far']], last]


# ---------- question 7: from two exact numbers to the line ----------
def two(spec):
    (x1, y1), (x2, y2) = ((x, Fraction(y).limit_denominator(4)) for x, y in (spec['a'], spec['b']))
    step = (y2 - y1) / (x2 - x1)
    at0 = y1
    for _ in range(x1):
        at0 -= step
    tells = {'cinema': 'the place of a row 0, which nobody has built', 'crate': 'what the crate weighs without a bottle', 'diver': 'what the gauge showed at the start'}[spec['sort']]
    fits = (lambda v: v >= spec['top']) if spec['sort'] == 'diver' else (lambda v: v <= spec['top'])
    most = next(n for n in count(1) if not fits(at0 + (n + 1) * step))     # one more, and one more, until it no longer fits
    assert fits(at0 + most * step)
    return [number(step), number(at0), number(y1 + (spec['mid'] - x1) * step), tells, most]


# ---------- question 8: all the steps to R² ----------
def steps(spec):
    ys = spec['depths']
    m, c = lay(list(FIVE), ys)
    assert [m, c] == spec['line']
    mid = mean(ys)
    errors = [y - (m * x + c) for x, y in enumerate(ys, 1)]
    from_mean = [(y - mid) ** 2 for y in ys]
    # R² in another way: the square of the correlation of months and depths
    together = sum((x - 3) * (y - mid) for x, y in enumerate(ys, 1))
    r2 = together ** 2 / (sum((x - 3) ** 2 for x in FIVE) * sum(from_mean))
    assert (r2 * 100).denominator == 1 and r2 != Fraction(str(spec['other']))
    then = m * spec['month'] + c
    return [texts(y - e for y, e in zip(ys, errors)), texts(errors), texts(e * e for e in errors), number(sum(e * e for e in errors)), texts(from_mean), number(sum(from_mean)),
            number(r2), 'the line of this well' if r2 > Fraction(str(spec['other'])) else 'the line of the other well', number(then), 'yes' if 0 <= then <= spec['edge'] else 'no']


# ---------- question 9: what the errors show ----------
def shape(spec):
    ys = spec['cm']
    m, c = lay(list(FIVE), ys)
    assert [m, c] == spec['line']
    errors = [y - (m * x + c) for x, y in enumerate(ys, 1)]
    bends = [ys[i - 1] - 2 * ys[i] + ys[i + 1] for i in (1, 2, 3)]         # how much the step from dot to dot grows
    alone = [x for x in FIVE if len({(ys[a - 1] - ys[b - 1]) / (a - b) for a in FIVE for b in FIVE if a < b and x not in (a, b)}) == 1]
    if max(map(abs, errors)) <= 2:
        see, do = 'no pattern, and no error above 2 cm', 'go on using this line'
    elif len(alone) == 1:
        see, do = 'four dots on one line, and one dot far from it', 'read one number again'
    else:
        assert len(set(bends)) == 1 and not alone
        see, do = f"a curve that opens {'upwards, like a bowl' if bends[0] > 0 else 'downwards, like a hill'}", 'look for a curve instead'
    says = 7 * m + c
    return [texts(errors), see, number(says), number(spec['seven'] - says), do]


# ---------- question 10: two kinds in one ----------
def kinds(spec):
    xs = spec['passengers']
    m, c = lay(xs + xs, spec['old'] + spec['new'])
    assert [number(m), number(c)] == spec['line']

    def lies(ys):
        above = sum(y > m * x + c for x, y in zip(xs, ys))
        assert all(y != m * x + c for x, y in zip(xs, ys))
        return ['all below the line', 'some above, some below', 'some above, some below', 'all above the line'][above]
    own = {name: lay(xs, spec[name]) for name in ('old', 'new')}
    assert all(own[name][0] * x + own[name][1] == y for name in own for x, y in zip(xs, spec[name]))
    slope, intercept = own[spec['ask']]
    return [lies(spec['old']), lies(spec['new']), *(number(v) for name in ('old', 'new') for v in own[name]), number(slope * spec['far'] + intercept), number(m * spec['far'] + c)]


KINDS = {'A4.3.1/another': another, 'A4.3.1/typed': typed, 'A4.3.1/range': far, 'A4.3.1/two': two, 'A4.3.1/steps': steps, 'A4.3.1/shape': shape, 'A4.3.1/kinds': kinds}
