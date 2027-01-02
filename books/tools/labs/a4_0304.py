"""The first places, with the program of the flat: code/groups.py moves the centres as exact fractions, and it stops when two
centres are equally far from a sound or when a centre has no sound. What is left inside comes from pairs of sounds, without any
centre: the distances squared between all pairs of a group, added up and divided by the number of its sounds."""
from itertools import combinations

import groups

CLUMPS = dict(left='ABC', right='DEF', top='GHJ')
NIGHTS = dict(
    tue=dict(A=(5, 3), B=(3, 5), C=(3, 2), D=(12, 2), E=(10, 5), F=(10, 2), G=(8, 9), H=(10, 12), J=(7, 12)),
    fri=dict(A=(3, 2), B=(5, 5), C=(5, 2), D=(8, 4), E=(10, 2), F=(10, 5), G=(8, 12), H=(5, 12), J=(7, 10)))


def run(s):
    sounds = NIGHTS[s['night']]
    names, rows = list(sounds), list(sounds.values())
    way = groups.rounds(rows, [sounds[x] for x in (s['one'], s['two'], s['three']) if x != 'no'])
    at_rest = [{n for n, g in zip(names, way[-1][0]) if g == j} for j in range(len(way[0][1]))]
    left = sum(groups.square(sounds[a], sounds[b]) / len(g) for g in at_rest for a, b in combinations(sorted(g), 2))
    together = [a[0] + b[0] for a, b in combinations(CLUMPS, 2) if any(set(CLUMPS[a] + CLUMPS[b]) == g for g in at_rest)]
    if not together and not any(set(c) in at_rest for c in CLUMPS.values()):
        raise ValueError(f'these groups cut through a clump: {at_rest}')
    return dict(rounds=[[g + 1 for g in groups_] for groups_, _ in way], centres=[[[float(x) for x in c] for c in cs] for _, cs in way],
                left=left, end=together[0] if together else 'none')
