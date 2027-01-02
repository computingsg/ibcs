"""The answers to the fresh questions of unit A4.3.9 (site/fresh/a4-0309.js), worked out again.

Nothing here reads the script, which lays the window down place by place. Here every black dot is taken by itself: it gives the number
of the filter that lies on it to each place of the window that covers it. What goes backwards is found by trying every case: the four
filters, the four ways to fill two missing dots, every column in which a line can stand. The dots that one number depends on are marked
one by one."""
import itertools


def black(rows):
    return [(r, c) for r, line in enumerate(rows) for c, v in enumerate(line) if v]


def give(dots, high, wide, filt, stride=1):
    """The map, from the black dots: each gives its share to every window that covers it."""
    f, g = len(filt), len(filt[0])
    starts = [[x for x in range(0, n, stride) if x + k <= n] for n, k in ((high, f), (wide, g))]
    out = {(a, b): 0 for a in starts[0] for b in starts[1]}
    for r, c in dots:
        for i, j in itertools.product(range(f), range(g)):
            if (r - i, c - j) in out:
                out[r - i, c - j] += filt[i][j]
    return [[out[a, b] for b in starts[1]] for a in starts[0]]


def of(pic, filt, stride=1):
    return give(black(pic), len(pic), len(pic[0]), filt, stride)


def line(n, column):
    return [(r, column - 1) for r in range(n)]


def strs(row):
    return [str(x) for x in row]


def squeeze(rows, size):
    """Max pooling: every number of the map is handed to its square, and the squares keep the last one of them in order."""
    squares = {}
    for r, row in enumerate(rows):
        for c, v in enumerate(row):
            squares.setdefault((r // size, c // size), []).append(v)
    high, wide = max(a for a, _ in squares) + 1, max(b for _, b in squares) + 1
    assert all(len(x) == size * size for x in squares.values())
    return [[sorted(squares[a, b])[-1] for b in range(wide)] for a in range(high)]


def positive(rows):
    return [[v if v > 0 else 0 for v in row] for row in rows]


# ---------- question 1: a filter and the same filter turned ----------
def films(spec):
    maps = [of(spec['pic'], f) for f in (spec['a'], spec['b'])]
    assert spec['b'] == [list(x) for x in zip(*spec['a'])]
    (r, c), k = spec['window'], spec['row']
    dots = set(black(spec['pic']))
    upright = [j for j in range(5) if all((i, j) in dots for i in range(5))]
    level = [i for i in range(5) if all((i, j) in dots for j in range(5))]
    assert len(upright) + len(level) == 1
    tops = [max(map(max, m)) for m in maps]
    assert tops[0] != tops[1]
    return [maps[0][r - 1][c - 1], maps[1][r - 1][c - 1], strs(maps[0][k - 1]), strs(maps[1][k - 1]),
            'a scratch' if upright else 'a splice', 'filter A' if tops[0] > tops[1] else 'filter B']


# ---------- question 2: several lines, and the whole way to the pooled map ----------
def fields(spec):
    m = of(spec['pic'], spec['filter'])
    after = positive(m)
    changed = sum(a != b for x, y in zip(m, after) for a, b in zip(x, y))
    q = squeeze(after, 2)
    return [strs(m[0]), strs(m[3]), strs(after[spec['row'] - 1]), changed, strs(q[0]), strs(q[1])]


# ---------- question 3: a line that moves ----------
def poles(spec):
    n = spec['n']

    def rows(column):
        after = positive(give(line(n, column), n, n, spec['filter']))
        q = squeeze(after, spec['size'])
        assert all(x == after[0] for x in after) and all(x == q[0] for x in q)
        return after[0], q[0]
    first, now = rows(spec['at']), rows(spec['at'] - spec['left'])
    return [strs(first[0]), strs(first[1]), strs(now[1]), 'the same' if now[1] == first[1] else 'not the same', {'set': [c for c in range(1, n + 1) if rows(c)[1] == first[1]]}]


# ---------- question 5: a longer step ----------
def icicles(spec):
    n, s, filt = spec['n'], spec['stride'], spec['filter']

    def m(column, stride):
        return give(line(n, column), n, n, filt, stride)
    fine, coarse = m(1, 1), m(1, s)
    assert all(len(x) == len(x[0]) for x in (fine, coarse))
    a, b = (m(c, s)[0] for c in spec['columns'])
    return [len(fine), len(coarse), strs(a), strs(b), {'set': [c for c in range(1, n + 1) if max(map(max, m(c, s))) > 0]}, sum(map(len, fine)), sum(map(len, coarse))]


# ---------- question 6: back to the filter and to the missing dots ----------
def trails(spec):
    fits = [i for i, f in enumerate(spec['filters']) if of(spec['pic'], f) == spec['map']]
    assert len(fits) == 1
    filt = spec['filters'][fits[0]]
    twos = sorted((i, j) for i in range(3) for j in range(3) if filt[i][j] == max(map(max, filt)))      # the cells of its strip, from the top
    (r0, c0), (r1, c1) = twos[0], twos[-1]
    finds = 'level' if r0 == r1 else 'upright' if c0 == c1 else 'slanting, down to the right' if c1 > c0 else 'slanting, up to the right'
    gone = [(r, c) for r, row in enumerate(spec['hole']) for c, v in enumerate(row) if v is None]
    assert len(gone) == 2
    known = [q for q in black(spec['hole'])]
    ways = [w for w in itertools.product((0, 1), repeat=2) if give(known + [q for q, v in zip(gone, w) if v], 5, 5, filt) == spec['map2']]
    assert len(ways) == 1
    return ['filter ' + 'ABCD'[fits[0]], finds] + ['black' if v else 'white' for v in ways[0]]


# ---------- question 7: one large filter, or several small ones ----------
def jellyfish(spec):
    side, one, chain = spec['photo'], spec['one'], spec['chain']

    def learned(filters):
        return sum(len([0 for _ in range(f) for _ in range(f)]) + 1 for f in filters)

    def seen(filters):                          # from one number of the last map back to the dots of the photo
        cells = {(0, 0)}
        for f in reversed(filters):
            cells = {(r + i, c + j) for r, c in cells for i in range(f) for j in range(f)}
        return len(cells)

    def last(filters):
        size = side
        for f in filters:
            size = sum(1 for x in range(size) if x + f <= size)
        return size
    a, b = seen([one]), seen(chain)
    return [learned([one]), learned(chain), b, 'fewer dots' if b < a else 'more dots' if b > a else 'as many dots', last([one]), last(chain)]


# ---------- question 9: which window fits ----------
# what is the next number of each kind of data? "both": one step to the right or down on the same thing. "later": a moment later.
# "other": another thing, or another question about it
NEXT = {
    'An X-ray of a hand, one number for each dot': 'both', 'The warmth of a wall, one number for every square of 10 by 10 centimetres': 'both',
    'The rain on an island, one number for every square of 1 by 1 kilometre': 'both', 'The weight on a mat while somebody stands on it, 40 by 40 small scales': 'both',
    'The height of the ground in a valley, one number for every square of 5 by 5 metres': 'both', 'A page of an old book, scanned in grey': 'both',
    'A photo of the Moon, one number for each dot': 'both', 'The thickness of the ice on a lake, one number for every square metre': 'both',
    'The light on a stage, one number for every square of 50 by 50 centimetres': 'both', 'A photo of a slice of bread, 200 by 200 dots': 'both',
    # the time between two numbers and the time that the question takes, both in seconds
    'The speed of a racing bike, one number a second': (1, 60), 'The temperature in an oven, one number a minute': (60, 3600),
    'The shaking of a bridge, 50 numbers a second': (1 / 50, 2), 'The brightness of a star, one number an hour': (3600, 2 * 86400),
    'The level of a river, six numbers an hour': (600, 86400), 'How hard a runner’s foot presses on the ground, 100 numbers a second': (1 / 100, 0.5),
    'How far the chest of a sleeper rises, 10 numbers a second': (1 / 10, 5), 'The height of a kite, one number a second': (1, 120),
    'The air that is left in a diver’s bottle, one number a minute': (60, 1800), 'The wind on a hill, four numbers an hour': (900, 86400),
    'One row for each car: price, weight, seats, year': 'other', 'One row for each hotel: rooms, price, year, distance from the sea': 'other',
    'One row for each film: minutes, year, number of actors, cost': 'other', 'How many of each of 300 goods a customer bought, in the order of the alphabet': 'other',
    'The temperature at noon in 40 cities, in the order of the alphabet': 'other', 'The height of each player of a team, in the order of their names': 'other',
    'One row for each guest of a survey: age, pets, shoe size, hours of sleep': 'other', 'How much of each of 50 things is in a soup, in the order of the alphabet': 'other',
    'The times of 30 runners, in the order of the numbers on their shirts': 'other', 'One row for each mountain: height, first climb, snow days, huts': 'other'}


def windows(spec):
    kinds = [NEXT[d] for d in spec['data']]
    gap, stretch = kinds[spec['on'] - 1]
    count = round(stretch / gap)
    places = len([x for x in range(0, count, spec['stride']) if x + spec['width'] <= count])
    return ['3 by 3' if k == 'both' else 'no window' if k == 'other' else '1 row of 3' for k in kinds] + [count, places]


KINDS = {'A4.3.9/films': films, 'A4.3.9/fields': fields, 'A4.3.9/poles': poles, 'A4.3.9/icicles': icicles,
         'A4.3.9/trails': trails, 'A4.3.9/jellyfish': jellyfish, 'A4.3.9/windows': windows}
