# Takes what unit A4.3.7 prints from the rows of Blk 4 (knocks.json, read by breed_a_night.py), checks it, and writes it to
# books/typeset/gen/a4-0307.json.
#
#   python3 books/code/make_a4_0307_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, math, pathlib
from itertools import permutations
import breed_a_night as b

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0307.json'

# ---- the worked example: the four nights of the start, and round 1
assert len(b.KNOCKS) == 8 and all(n.count('1') <= b.LASTS for n in b.START)
HOURS = ['10', '11', '12', '1', '2', '3', '4', '5']
start = [dict(night=n, heard=b.heard(n), wakes=b.wakes(n), points=b.points(n)) for n in b.START]
assert [s['points'] for s in start] == sorted((s['points'] for s in start), reverse=True)      # A is the best, then B, C and D
all_rounds = b.rounds()                                                                        # stops if two nights tie among the best
parents, children, flipped = all_rounds[0]
assert list(parents) == list(b.START[:2])
guess = [s['points'] for s in start[:2]]
example = dict(after=b.CHANCE[0][0], cut=[dict(night=n, points=b.points(n)) for n in children],
               flips=[dict(night=n, bit=f, points=b.points(n)) for n, f in zip(flipped, b.CHANCE[0][1:])])
turn = '01010011'
assert turn not in {n for r in all_rounds for two in r for n in two} | set(b.START) and turn.count('1') == b.LASTS

# ---- questions 1 to 3: rounds 2 to 4 with the list of chance, and the best of all nights
chance = [dict(round=i, after=c, first=f, second=s) for i, (c, f, s) in enumerate(b.CHANCE, 1)]
ranked = sorted(b.every_night(), key=b.points, reverse=True)
assert b.points(ranked[0]) > b.points(ranked[1])                                               # there is one best night
best = ranked[0]

# ---- question 4: the same nights without the line about the battery
loose = sorted(b.every_night(), key=lambda n: b.points(n, lasts=None), reverse=True)
assert b.points(loose[0], lasts=None) > b.points(loose[1], lasts=None)

# ---- question 5: the walk
P, Q = b.WALKS
assert sorted(P) == sorted(Q) == sorted(set(b.BLOCKS) - {b.HOME})
squares = [sum(b.legs(w)) for w in b.WALKS]
across, up = max(x for x, _ in b.BLOCKS.values()), max(y for _, y in b.BLOCKS.values())
walk = dict(home=str(b.HOME), places={str(k): list(v) for k, v in b.BLOCKS.items()}, across=across, up=up, orders=[list(P), list(Q)], squares=squares, after=2)

# ---- question 6: two other nights, and two children with one cut and one flip each. Every cut and every flip is tried
E, F = '11010010', '00100101'
kids = ['11000111', '11010100']
ways = lambda child: [(c, f) for c in range(1, 8) for f in range(1, 9) if b.flip(b.cut(E, F, c)[0], f) == child]
assert [len(ways(k)) for k in kids] == [1, 2] and len({f for _, f in ways(kids[1])}) == 1

# ---- question 9: one program, started twice
sea = b.sea()
after = [25, 50, 100, 200, 400]
logs = [b.breed_tours(sea, seed) for seed in (2, 10)]
runs = [[round(log[r - 1]) for r in after] for log in logs]
assert all(row == sorted(row, reverse=True) for row in runs)
tours = math.factorial(b.ISLANDS)

# ---- question 10: a wheel with as many fields as points
boomerangs = dict(A=8, B=6, C=4, D=2)
on_wheel = b.fields(boomerangs)
total = sum(boomerangs.values())
stops = [16, 5]
assert 100 % total == 0 and len({name for name, (lo, hi) in on_wheel.items() for s in stops if lo <= s <= hi}) == 2

# ---- question 11: the minutes of washing
colours = list(b.WASHING)
wash = [[b.WASHING[a].get(c) for c in colours] for a in colours]
orders = [['red', 'yellow', 'blue', 'black'], ['yellow', 'red', 'blue', 'black']]
assert all(sorted(o) == sorted(colours) for o in orders) and len({b.washing(o) for o in permutations(colours)}) > 10

# ---- doors 2 and 5
run = dict(strings=100, rounds=200, stay=2, seconds=0.5, cores=8)
tour = dict(buildings=60, after=[10, 20, 30, 40, 50, 60], km=[96, 88, 84, 83, 83, 83])

out = dict(hours=HOURS, knocks=b.KNOCKS, lasts=b.LASTS, waking=b.WAKING, start=start, guess=guess, example=example, turn=turn, chance=chance, best=best, walk=walk,
           others=dict(E=E, F=F, kids=kids), boat=dict(islands=b.ISLANDS, billions=round(tours / 1e9), after=after, runs=runs),
           boomerangs=dict(points=boomerangs, fields=total, first=[list(on_wheel[x]) for x in 'AB'], stops=stops), wash=dict(colours=colours, minutes=wash, orders=orders), run=run, tour=tour)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.7: {len(start)} nights of {len(b.KNOCKS)} hours, one round of breeding and {len(chance)} lines of chance, {len(b.BLOCKS)} blocks on a grid, {len(runs)} runs of one program; wrote {out_file.name}')
