# A tray with holes, and a robot that learns to roll a marble through it (unit A4.3.6).
# S is the start, G the goal, o a hole, # a wall, . a free square. A tilt (N, E, S, W) moves the marble by one square,
# and a hop (J) carries it over one wall in the direction of the tilt before. Exact fractions, no libraries.
#
#   python3 books/code/marble_tray.py        prints the three runs of the worked example
from fractions import Fraction as F

TRAY = ('.....',
        '.o#o.',
        'S.#.G')
MARKED, HOP = 'NNEEEESS', 'EJE'          # the way that is marked on the tray, and the way with a hop
GOAL, LATER = 100, F(4, 5)               # points at the goal, and what a later point counts
STEP = {'N': (-1, 0), 'S': (1, 0), 'W': (0, -1), 'E': (0, 1)}


def find(rows, sign):
    return next((r, c) for r, row in enumerate(rows) for c, x in enumerate(row) if x == sign)


def at(rows, p):
    r, c = p
    return rows[r][c] if 0 <= r < len(rows) and 0 <= c < len(rows[0]) else '#'


def roll(rows, way):
    """The squares of a way, from the start on."""
    p, last, out = find(rows, 'S'), None, [find(rows, 'S')]
    for w in way:
        d = STEP[last if w == 'J' else w]
        q = (p[0] + d[0], p[1] + d[1])
        if w == 'J':
            assert at(rows, q) == '#', 'a hop needs a wall to cross'
            q = (q[0] + d[0], q[1] + d[1])
        else:
            last = w
        assert at(rows, q) != '#', f'the marble runs into a wall at {q}'
        p = q
        out.append(p)
    return out


def learn(values, rate, later=LATER, reward=GOAL):
    """One run over a row of tilts of which only the last one is paid. After each tilt its value moves towards what the tilt
    brought: the points at the goal, or else a part of the value that the next tilt has so far."""
    v = list(values)
    for i in range(len(v)):
        brought = reward if i == len(v) - 1 else later * v[i + 1]
        v[i] += rate * (brought - v[i])
    return v


def best(rows, later=LATER, reward=GOAL):
    """For every square that the marble can reach: the value of its best tilt, and that tilt, after very many runs."""
    start, goal = find(rows, 'S'), find(rows, 'G')

    def moves(p):
        for name, d in STEP.items():
            q = (p[0] + d[0], p[1] + d[1])
            if at(rows, q) in '.SG':
                yield name, q

    seen, todo = {start}, [start]
    while todo:
        p = todo.pop()
        for _, q in moves(p) if p != goal else ():
            if q not in seen:
                seen.add(q)
                todo.append(q)
    worth = lambda v, q: F(reward) if q == goal else later * v[q]
    v = dict.fromkeys(seen, F(0))
    for _ in range(60):
        for p in seen - {goal}:
            v[p] = max(worth(v, q) for _, q in moves(p))
    tilt = {}
    for p in seen - {goal}:
        top = [n for n, q in moves(p) if worth(v, q) == v[p]]
        assert len(top) == 1, f'two best tilts in square {p}'
        tilt[p] = top[0]
    return v, tilt


if __name__ == '__main__':
    v = [F(0)] * 3
    for run in range(1, 4):
        v = learn(v, F(1, 2))
        print('run', run, [float(x) for x in v])
