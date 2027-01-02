"""The fresh questions of unit A4.3.4, clustering, answered a second time. site/fresh/a4-0304.js makes them.

Nothing here knows how the JavaScript works an answer out. The nearest of two centres is found by the line halfway between them,
and not by two distances. What a group leaves inside is found by the pairs of its rows, without any centre. The least that can be
left inside is built up group by group from all sets of rows. A lost row is found by trying every number. Neighbours are joined by
taking all gaps up to some length as paths, and by walking along them. The sentences are read from the words of the page.

  python3 tools/fresh_answers.py all A4.3.4      what fresh_answers.py gets for its own questions
"""
import functools
import itertools
import math
import re
from fractions import Fraction

LETTERS = 'ABCDEFGHJKLM'


def dot(a, b):
    return sum(Fraction(x) * Fraction(y) for x, y in zip(a, b))


def apart(a, b):                                                  # the distance squared, as |a|² - 2ab + |b|²
    d = dot(a, a) - 2 * dot(a, b) + dot(b, b)
    return int(d) if d.denominator == 1 else float(d)


def nearer(p, a, b):                                              # on which side of the line halfway between a and b. On the line it is nearer to neither
    half = [(Fraction(x) + Fraction(y)) / 2 for x, y in zip(a, b)]
    return dot([x - h for x, h in zip(p, half)], [Fraction(y) - Fraction(x) for x, y in zip(a, b)]) < 0


def groups(rows, centres):
    out = [[] for _ in centres]
    for i, p in enumerate(rows):
        wins = [c for c in range(len(centres)) if all(nearer(p, centres[c], centres[d]) for d in range(len(centres)) if d != c)]
        assert len(wins) == 1, ('a tie', p, centres)
        out[wins[0]].append(i)
    assert all(out), 'a centre without rows'
    return out


def middle(rows, who):
    return [Fraction(sum(rows[i][k] for i in who), len(who)) for k in range(len(rows[0]))]


def rest(rows, centres):                                          # all groups, round after round, until they stay
    seen = []
    while True:
        now = groups(rows, centres)
        if seen and now == seen[-1]:
            return seen
        seen.append(now)
        centres = [middle(rows, g) for g in now]


def plain(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def letters(who):
    return {'set': [LETTERS[i] for i in who]}


def by_pairs(rows, who):                                          # the squares of all pairs, divided by the number of rows
    return Fraction(sum(apart(rows[a], rows[b]) for a, b in itertools.combinations(who, 2)), len(who))


# ---------- question 1: one round, and a look at the next one ----------
def one_round(spec):
    rows = spec['rows']
    at = [rows[i] for i in spec['start']]
    first = groups(rows, at)
    out = []
    for i in spec['lost']:
        out += [apart(rows[i], at[0]), apart(rows[i], at[1]), 'centre 1' if i in first[0] else 'centre 2']
    now = [middle(rows, g) for g in first]
    out += [plain(v) for c in now for v in c]
    p = rows[spec['x']]
    return out + [apart(p, now[0]), apart(p, now[1]), 'centre 1' if nearer(p, *now) else 'centre 2']


# ---------- question 3: three groups, and the curve ----------
def three(spec):
    rows, n = spec['rows'], len(spec['rows'])
    seen = rest(rows, [rows[i] for i in spec['start']])
    assert len(seen) == 1, 'one round is not enough'
    mine = [by_pairs(rows, g) for g in seen[0]]

    @functools.lru_cache(None)
    def least(left, k):                                           # left: the rows that are still free, as a tuple
        if k == 0:
            return Fraction(0) if not left else None
        if len(left) < k:
            return None
        best = None
        for size in range(len(left)):
            for more in itertools.combinations(left[1:], size):
                then = least(tuple(x for x in left[1:] if x not in more), k - 1)
                if then is not None:
                    s = by_pairs(rows, (left[0],) + more) + then
                    best = s if best is None or s < best else best
        return best

    curve = [least(tuple(range(n)), k) for k in range(1, n + 1)]
    falls = {k: curve[k - 2] - curve[k - 1] for k in range(2, n + 1)}
    bends = [k for k in range(2, n) if falls[k] >= 5 * falls[k + 1]]
    assert sum(mine) >= curve[2]
    return [letters(g) for g in seen[0]] + [plain(mine[spec['last']]), plain(sum(mine)), 'yes' if curve[2] < sum(mine) else 'no',
                                            bends[0], plain(curve[-1]), 'nothing, because every fan is alone']


# ---------- question 4: the program without its last line ----------
def stops(spec):
    points = spec['points']

    def cut_at(edge):                                             # in one column a round is one cut through the numbers
        assert edge not in points
        return [i for i, v in enumerate(points) if v < edge], [i for i, v in enumerate(points) if v > edge]

    def run(a, b, for_ever):
        now, old = cut_at(Fraction(points[a] + points[b], 2)), None
        while for_ever and now != old:
            old = now
            low, high = (Fraction(sum(points[i] for i in g), len(g)) for g in now)
            now = cut_at((low + high) / 2)
        return now

    a, b = spec['first']
    tests = ['all looks right' if run(x, y, False) == run(x, y, True) else 'the fault shows' for x, y in spec['tests']]
    return [letters(g) for g in run(a, b, False)] + [letters(g) for g in run(a, b, True)] + tests


# ---------- question 5: one more row, far away ----------
def far(spec):
    rows = spec['rows'] + [spec['giant']]
    n = len(rows) - 1
    seen = rest(rows, spec['centres'])
    assert n in seen[0][1]
    now = [middle(rows, g) for g in seen[0]]
    assert now[0] == spec['centres'][0]                           # nobody has left group 1, so its centre stays
    p = rows[spec['x']]
    say = ', and '.join(' '.join(LETTERS[i] for i in g) for g in seen[-1])
    wanted = sorted([[i for i in seen[0][0]], [i for i in seen[0][1] if i != n], [n]])
    good = [words for words, start in spec['starts'] if sorted(rest(rows, [rows[i] for i in start])[-1]) == wanted]
    assert len(good) == 1, good
    return [plain(now[1][0]), plain(now[1][1]), apart(p, now[0]), apart(p, now[1]), 'centre 1' if nearer(p, *now) else 'centre 2', say, good[0]]


# ---------- question 6: what may be written about two groups ----------
SAID = {True: 'can', False: 'cannot: the numbers say something else', None: 'cannot: the numbers do not tell'}


def sentence(text, rows, who, centres):
    def column(g, name):
        return [rows[i][0 if name in ('longer', 'long') else 1] for i in range(len(rows)) if who[i] == g]

    m = re.fullmatch(r'On average, the hands of group (\d) are (longer|wider) than those of group (\d)\.', text)
    if m:
        a, b = (column(int(g), m.group(2)) for g in m.group(1, 3))
        return sum(a) * len(b) > sum(b) * len(a)
    m = re.fullmatch(r'Every hand of group (\d) is (longer|wider) than every hand of group (\d)\.', text)
    if m:
        a, b = (column(int(g), m.group(2)) for g in m.group(1, 3))
        return all(x > y for x in a for y in b)
    m = re.fullmatch(r'Group (\d) has more hands than group (\d)\.', text)
    if m:
        return who.count(int(m.group(1))) > who.count(int(m.group(2)))
    m = re.fullmatch(r'One hand of group (\d) has exactly the numbers of its centre\.', text)
    if m:
        g = int(m.group(1))
        here = [rows[i] for i in range(len(rows)) if who[i] == g]
        return [Fraction(sum(c), len(c)) for c in zip(*here)] in here
    m = re.fullmatch(r'Hand ([A-Z]) is more like hand ([A-Z]) than like hand ([A-Z])\.', text)
    if m:
        x, y, z = (rows[LETTERS.index(c)] for c in m.groups())
        return nearer(x, y, z)
    # what is left speaks of people, of days, or of what a number means. The table has lengths, widths and groups only
    assert re.search(r'women|woman|hunter|painted|painter|family|families|left hands|years old|two people|two days|important', text), text
    return None


def say(spec):
    rows, who = spec['rows'], spec['groups']
    assert groups(rows, spec['centres']) == [[i for i, g in enumerate(who) if g == k] for k in (1, 2)]
    return [SAID[sentence(text, rows, who, spec['centres'])] for text in spec['lines']]


# ---------- question 7: a lost row, and one row more ----------
def back(spec):
    rows, who, centres = [r and list(r) for r in spec['rows']], spec['groups'], spec['centres']
    gone = rows.index(None)
    fits = []
    for p in itertools.product(range(0, 60), repeat=2):
        rows[gone] = list(p)
        mine = [i for i, g in enumerate(who) if g == who[gone]]
        if middle(rows, mine) == centres[who[gone] - 1]:
            fits.append(list(p))
    assert len(fits) == 1, fits
    rows[gone] = fits[0]
    same = sum(rows[i] == centres[who[i] - 1] for i in range(len(rows)))
    new = spec['add']
    g = 1 if nearer(new, *centres) else 2
    then = middle(rows + [new], [i for i, x in enumerate(who) if x == g] + [len(rows)])
    return fits[0] + [apart(new, centres[0]), apart(new, centres[1]), f'group {g}', plain(then[0]), plain(then[1]), same]


# ---------- question 9: joining neighbours ----------
def joins(spec):
    hills, n = spec['hills'], len(spec['hills'])

    def walk(reach):                                              # all hills that can be reached by steps of at most this length, squared
        left, out = set(range(n)), []
        while left:
            todo, seen = [min(left)], set()
            while todo:
                i = todo.pop()
                if i not in seen:
                    seen.add(i)
                    todo += [j for j in left if j not in seen and apart(hills[i], hills[j]) <= reach]
            left -= seen
            out.append(sorted(seen))
        return out

    reach = next(d for d in sorted({apart(a, b) for a, b in itertools.combinations(hills, 2)}) if len(walk(d)) <= 2)
    two = walk(reach)
    assert len(two) == 2
    of = [next(g for g in two if LETTERS.index(x) in g) for x in spec['of']]
    assert of[0] != of[1]
    near = groups(hills, spec['centres'])
    assert [middle(hills, g) for g in near] == spec['centres']    # the centres do rest there
    metres = math.isqrt(reach)
    assert metres * metres == reach
    return [n - len(two), metres, letters(of[0]), letters(of[1]), letters(near[0]), 'yes' if sorted(near) == sorted(two) else 'no']


KINDS = {'A4.3.4/round': one_round, 'A4.3.4/three': three, 'A4.3.4/stops': stops, 'A4.3.4/far': far, 'A4.3.4/say': say, 'A4.3.4/back': back, 'A4.3.4/joins': joins}
