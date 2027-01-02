# Centres that look for their rows: k-means with exact fractions, no library. Used by flat A4.3.4.
#
#   python3 books/code/groups.py
#
# A row is a tuple of numbers, such as a sound (knocks, gap). Every round has two steps: each row joins the nearest centre,
# and each centre moves to the mean of its rows. It ends when no row changes its group. A tie and a centre without rows
# stop the program with a sentence, because the flat shows neither without saying so.
# The sounds are in knocks.json. They were made for the book and not measured.
import json, pathlib
from fractions import Fraction
from itertools import combinations

ROWS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())
SOUNDS = dict(zip('ABCDEFGH', map(tuple, ROWS['unlabelled'])))


def square(a, b):
    """The distance squared: steps to the side, squared, plus steps up, squared. No root is needed to compare."""
    return sum((p - q) ** 2 for p, q in zip(a, b))


def mean(rows):
    """Column by column."""
    return tuple(Fraction(sum(r[i] for r in rows), len(rows)) for i in range(len(rows[0])))


def join(rows, centres):
    """Step 1: for every row the number of its nearest centre, counted from 0."""
    out = []
    for r in rows:
        far = [square(r, c) for c in centres]
        if far.count(min(far)) > 1: raise ValueError(f'the row {r} is as far from one centre as from another')
        out.append(far.index(min(far)))
    return out


def move(rows, groups, k):
    """Step 2: every centre goes to the mean of its rows."""
    if len(set(groups)) < k: raise ValueError('a centre got no rows, and nothing has no mean')
    return [mean([r for r, g in zip(rows, groups) if g == j]) for j in range(k)]


def rounds(rows, starts):
    """Every round as (groups, centres after it), up to the last round in which a row changed its group."""
    centres, old, out = [tuple(s) for s in starts], None, []
    while True:
        groups = join(rows, centres)
        if groups == old: return out
        centres = move(rows, groups, len(centres))
        out.append((groups, centres))
        old = groups


def left_inside(rows, groups):
    """The squared distances of all rows to the centre of their own group, added up."""
    return sum(square(r, mean([x for x, h in zip(rows, groups) if h == g])) for r, g in zip(rows, groups))


def all_groupings(n, k):
    """Every way to put n rows into k groups, each way once."""
    def grow(done, used):
        if len(done) == n:
            if used == k: yield done
            return
        for g in range(min(used + 1, k)): yield from grow(done + [g], max(used, g + 1))
    yield from grow([], 0)


def least_inside(rows, k):
    """The least that k groups can leave inside. It tries every way, so it is for a few rows only."""
    return min(left_inside(rows, g) for g in all_groupings(len(rows), k))


def join_nearest(rows, k):
    """Hierarchical clustering: every row begins as a group, and the two groups with the nearest neighbours are joined until k are left."""
    groups, joins = [[r] for r in rows], 0
    while len(groups) > k:
        i, j = min(combinations(range(len(groups)), 2), key=lambda q: min(square(a, b) for a in groups[q[0]] for b in groups[q[1]]))
        groups[i] += groups.pop(j)
        joins += 1
    return groups, joins


if __name__ == '__main__':
    for n, (groups, centres) in enumerate(rounds(list(SOUNDS.values()), [SOUNDS['A'], SOUNDS['D']]), 1):
        print(f'round {n}:', ' | '.join(' '.join(s for s, g in zip(SOUNDS, groups) if g == j) for j in (0, 1)), '-> centres', *('(' + ', '.join(map(str, c)) + ')' for c in centres))
