"""The cube of swaps of unit A3.4.3 (Blk 3 #04-03): 27 numbers from three estates, for three series and three months.

    python3 books/code/swap_cube.py

The rows stand in swaps.json, and every sum is worked out twice, by a loop over the rows and by SQL. Below it are the
other small counts of the flat: a rule over some albums, three groups of hands, and reports for each hundred phones.
The pages print what make_a3_0403_data.py takes from here. Answers to the questions do not stand in this file.
"""
import itertools
import json
import math
import pathlib
import sqlite3

DATA = json.loads((pathlib.Path(__file__).parent / 'swaps.json').read_text(encoding='utf-8'))
SIDES = ('series', 'month', 'estate')
MONTHS = {1: 'January', 2: 'February', 3: 'March', 4: 'April', 5: 'May', 6: 'June', 7: 'July', 8: 'August', 9: 'September', 10: 'October', 11: 'November', 12: 'December'}


def rows(which='print'):
    return [tuple(r) for r in DATA[which]['Swaps']]


def base(which='print'):
    con = sqlite3.connect(':memory:')
    for statement in DATA['create']:
        con.execute(statement)
    con.executemany('INSERT INTO Swaps VALUES (?, ?, ?, ?)', rows(which))
    return con


def values(side, which='print'):
    """The values of a side, in the order in which the rows have them."""
    return list(dict.fromkeys(r[SIDES.index(side)] for r in rows(which)))


def cells(which='print'):
    """The cube as lists in lists: series, then month, then estate."""
    at = {r[:3]: r[3] for r in rows(which)}
    cube = [[[at[s, m, e] for e in values('estate', which)] for m in values('month', which)] for s in values('series', which)]
    assert len(at) == len(rows(which)) == sum(len(line) for layer in cube for line in layer)
    return cube


def roll(*keep, which='print', only=None):
    """The sums for the sides that are kept. only: {'series': ('Food', 'Games')} takes a part of the cube first."""
    only = only or {}
    out = {}
    for r in rows(which):
        if all(r[SIDES.index(side)] in some for side, some in only.items()):
            key = tuple(r[SIDES.index(side)] for side in keep)
            out[key] = out.get(key, 0) + r[3]
    where = ' AND '.join(f'{side} IN ({", ".join("?" * len(some))})' for side, some in only.items())
    sql = f'SELECT {", ".join(keep + ("SUM(how_many)",))} FROM Swaps' + (f' WHERE {where}' if where else '') + (f' GROUP BY {", ".join(keep)}' if keep else '')
    again = {tuple(r[:-1]): r[-1] for r in base(which).execute(sql, [v for some in only.values() for v in some])}
    assert again == out, (sql, again, out)
    return out


def rule(albums, has, also):
    """Counts for the rule: who has the one card, also has the other."""
    with_one = [a for a in albums if has in a]
    return dict(both=sum(also in a for a in with_one), has=len(with_one), also=sum(also in a for a in albums), all=len(albums))


def groups(points, many):
    """The points in so many groups: each belongs to the middle that is nearest to it. Every choice of points to begin with is tried, and the tightest groups are kept."""
    best = None
    for start in itertools.combinations(points, many):
        mid = list(start)
        while True:
            sets = [[] for _ in mid]
            for p in points:
                sets[min(range(many), key=lambda i: math.dist(p, mid[i]))].append(p)
            new = [tuple(sum(c) / len(s) for c in zip(*s)) for s in sets if s]
            if new == mid:
                break
            mid, many_now = new, len(new)
            if many_now < many:
                break
        if len(mid) < many:
            continue
        loose = sum(math.dist(p, m) ** 2 for s, m in zip(sets, mid) for p in s)
        if best is None or loose < best[0] - 1e-9:
            best = (loose, sets, mid)
    return best


def per(part, whole, each):
    """So many for each hundred, or for each thousand."""
    return part * each / whole


if __name__ == '__main__':
    for which in ('print', 'second'):
        for n in range(4):
            for keep in itertools.combinations(SIDES, n):
                roll(*keep, which=which)
    print(f'the cube of swaps: {len(rows())} numbers, and every sum over its sides is the same by a loop and by SQL, for both sets of rows')
