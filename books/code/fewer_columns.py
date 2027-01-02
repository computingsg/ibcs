"""The morning after, flat A4.2.3: how many squares a field has when columns are added, in which square a sound lies, two boxes
   and one number for both, and how far the nearest and the farthest of some rows lie apart when every number is pure chance.
   Reads code/knocks.json. Plain Python."""
import json, os, random, statistics
from fractions import Fraction as F

here = os.path.dirname(os.path.abspath(__file__))


def sounds(path=None):
    """the sounds whose maker is known, as they stand in code/knocks.json"""
    return json.load(open(path or os.path.join(here, 'knocks.json')))['labelled']


def squares(columns, steps=10):
    """how many squares a field has, when each of its columns is cut into so many steps"""
    return steps ** columns


def step_of(value, low, high, steps=10):
    """in which step a value lies, from 0. The steps are equally wide, and the largest value still belongs to the last one"""
    return min(steps - 1, int(F(value - low, high - low) * steps))


def cells(rows, columns, steps=10):
    """for every row the square in which it lies: one step for each column, cut from the least value to the largest"""
    ends = {c: (min(r[c] for r in rows), max(r[c] for r in rows)) for c in columns}
    return [tuple(step_of(r[c], *ends[c], steps) for c in columns) for r in rows]


def middle(a, b):
    """one new column from two: the value halfway between them"""
    return [F(x + y, 2) for x, y in zip(a, b)]


def spread(column):
    """the squared distances of the values from their own mean, added up"""
    mean = F(sum(column), len(column))
    return sum((x - mean) ** 2 for x in column)


def far_and_near(columns, rows=12, rounds=1500, seed=7):
    """how many times as far away as the nearest of the rows the farthest one is, when every number is pure chance: the middle of many tries"""
    r = random.Random(seed)
    out = []
    for _ in range(rounds):
        new = [r.random() for _ in range(columns)]
        d = [sum((r.random() - v) ** 2 for v in new) ** .5 for _ in range(rows)]
        out.append(max(d) / min(d))
    return statistics.median(out)
