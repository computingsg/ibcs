# Takes what unit A4.3.6 prints from the tray and its robot (marble_tray.py), checks it, and writes it to
# books/typeset/gen/a4-0306.json.
#
#   python3 books/code/make_a4_0306_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
from fractions import Fraction as F
import marble_tray as m

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0306.json'
num = lambda x: int(x) if F(x).denominator == 1 else float(x)

# ---- the tray, the way that is marked on it, and the way with a hop: both lead from the start to the goal
for way in (m.MARKED, m.HOP):
    assert m.at(m.TRAY, m.roll(m.TRAY, way)[-1]) == 'G' and all(m.at(m.TRAY, p) != 'o' for p in m.roll(m.TRAY, way))
rows = list(m.TRAY)
way = dict(p='tray', rows=rows, ways=[m.MARKED])
hop = dict(p='tray', rows=rows, ways=[m.MARKED, dict(way=m.HOP, line='dashes')])

# ---- the worked example: three runs over the last three tilts, half of the way each time
RATE = F(1, 2)
v, runs = [F(0)] * 3, []
for _ in range(3):
    v = m.learn(v, RATE)
    runs.append([num(x) for x in v])

# ---- question 3: a number in every square. The squares to fill in and the arrows to draw are left out of the data
BOXES, ARROWS = ('r1c4', 'r1c5', 'r2c5'), ('a1c1', 'a2c1', 'a1c3', 'a3c2')
worth, tilt = m.best(m.TRAY)
name = lambda p: f'r{p[0] + 1}c{p[1] + 1}'
values = [[round(float(worth[r, c])) if (r, c) in worth and m.at(m.TRAY, (r, c)) != 'G' and name((r, c)) not in BOXES else None for c in range(5)] for r in range(3)]
empty = [name((r, c)) for r in range(3) for c in range(5) if m.at(m.TRAY, (r, c)) == '.' and (r, c) not in worth]
assert empty == ['r3c4']                                          # the one free square where the marble never comes
last = m.roll(m.TRAY, m.MARKED)[-4:-1]
assert [name(p) for p in last] == list(BOXES)                      # the squares from which the three tilts of the worked example start
numbers = dict(p='tray', rows=rows, index=True, u=13, values=values, ask=[*BOXES, *ARROWS])

# ---- question 6: what each room would count in twelve nights
NIGHTS = dict(hall=[4, 4, 5, 3, 4, 4, 5, 3, 4, 4, 5, 3], bathroom=[7, 2, 8, 7, 9, 6, 10, 8, 7, 9, 6, 5], bedroom=[1, 0, 1, 2, 1, 0, 2, 1, 1, 0, 2, 1])
TRIES = {5: 'bathroom', 9: 'bedroom'}


def hang(tries):
    """One night in each room, then the best mean so far, but for the nights that are given away. Stops when two rooms are equally good."""
    seen, total = {r: [] for r in NIGHTS}, 0
    for n in range(1, 13):
        mean = {r: F(sum(x), len(x)) for r, x in seen.items() if x}
        if n > 3 and n not in tries:
            assert sorted(mean.values())[-1] > sorted(mean.values())[-2], f'two rooms are equally good before night {n}'
        room = list(NIGHTS)[n - 1] if n < 4 else tries.get(n) or max(mean, key=mean.get)
        seen[room].append(NIGHTS[room][n - 1])
        total += NIGHTS[room][n - 1]
    return total


hang({})
night = TRIES and min(TRIES)
nights = dict(rooms=[[r, *x] for r, x in NIGHTS.items()], tries=[[n, r] for n, r in TRIES.items()], brings=NIGHTS[TRIES[night]][night - 1], second=hang(TRIES))

# ---- question 8: a cradle, and question 11: two runs with a towel
cradle = dict(speeds=5, first=20, every=2, then=10, of=120)
MOVES = {('crumpled', 'shake'): 'flat', ('crumpled', 'fold'): 'crumpled', ('flat', 'fold'): 'folded once', ('folded once', 'fold'): 'folded twice', ('folded once', 'shake'): 'flat'}


def towel(moves):
    s, out = 'crumpled', ['crumpled']
    for x in moves:
        s = MOVES[s, x]
        out += [x, s]
    assert s == 'folded twice' and out.count(s) == 1
    return out


towels = dict(runs=[towel(['shake', 'fold', 'fold']), towel(['fold', 'shake', 'fold', 'shake', 'fold', 'fold'])], pays=10, costs=1)

out = dict(way=way, hop=hop, numbers=numbers, goal=m.GOAL, later=f'{m.LATER.numerator}/{m.LATER.denominator}', runs=runs, nights=nights, cradle=cradle, towels=towels,
           stop=500, practice=dict(hours=5, seconds=15, hundredth=1), loops=dict(runs=1000, tilts=100), says=51)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.6: a tray of {len(rows)} by {len(rows[0])} squares, two ways, {len(runs)} runs, {len(NIGHTS)} rooms and {len(NIGHTS["hall"])} nights, two towels; wrote {out_file.name}')
