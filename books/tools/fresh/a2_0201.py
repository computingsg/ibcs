"""The answers to the fresh questions of unit A2.2.1, worked out again.

The unit prints no code. Its pages were made from code/three_plans.py, a model that walks from stop to stop and knows no formula, and
this file asks the same model about the new networks: it lays every cable and counts them, tries every way to match two drawings, closes
cables and devices and looks who still has a way, and sends the files second by second. Each function gets the question as plain data
(its spec) and returns what its blanks hold, in order.
"""
import sys
from itertools import combinations

import printed

sys.path.insert(0, str(printed.books / 'code'))
import three_plans as PLANS


def on_switches(groups, joins):
    """The links of a network in which each group of devices stands round one switch, S1, S2 and so on."""
    return [link for i, group in enumerate(groups, start=1) for link in PLANS.star(f'S{i}', group)] + [tuple(j) for j in joins]


# ---------- question 1: the cables of three plans ----------
def links(spec):
    def plans(more):
        devices = list(range(spec['devices'] + more))
        groups = [list(g) for g in spec['groups']]
        groups[0] += [f'new {i}' for i in range(more)]                          # on which switch a new one is makes no difference
        return [len(PLANS.star('M', devices)), len(PLANS.full_mesh(devices)), len(on_switches(groups, spec['joins']))]

    assert sum(map(len, spec['groups'])) == spec['devices']
    now, then = plans(0), plans(spec['more'])
    most = max(n for n in range(2, 40) if len(PLANS.full_mesh(range(n))) <= spec['lot'])
    return now + [b - a for a, b in zip(now, then)] + [most]


# ---------- question 2: three drawings of two networks ----------
def drawn(spec):
    drawings = [[tuple(link) for link in d] for d in spec['drawings']]
    for d in drawings:
        assert not PLANS.pairs_cut_off(d, spec['devices'])
    alike = [(i, j) for i, j in combinations(range(3), 2) if PLANS.same_topology(drawings[i], drawings[j])]
    named = [(i, j) for i, j in combinations(range(3), 2) if {frozenset(x) for x in drawings[i]} == {frozenset(x) for x in drawings[j]}]
    assert alike == named and len(alike) == 1                                   # with the letters or without them: the same two drawings
    i, j = alike[0]
    return [max(PLANS.ends_at(d, x) for x in spec['devices']) for d in drawings] + [f'drawings {i + 1} and {j + 1}']


# ---------- question 3: one thing at a time is out of order ----------
def closed(spec):
    net, rooms = on_switches(spec['groups'], spec['joins']), sorted(d for g in spec['groups'] for d in g)
    still = [PLANS.still_reached(net, spec['room'], rooms, closed=[row['cut']] if 'cut' in row else [], off=[row['off']] if 'off' in row else []) for row in spec['rows']]
    return [len(s) for s in still] + [{'set': [str(i) for i, s in enumerate(still, start=1) if s == spec['seen']]}]


# ---------- question 4: one more cable ----------
def onemore(spec):
    net, names, base = [tuple(x) for x in spec['links']], spec['names'], spec['base']

    def lost(ways, **shut):
        gone = shut.get('off', [])
        return [d for d in names if d not in gone and PLANS.links_between(ways, d, base, **shut) is None]

    assert not lost(net)
    helps = [i for i, extra in enumerate(spec['options']) if not lost(net + [tuple(extra)], closed=[spec['broken']])]
    assert len(helps) == 1
    return [len(lost(net, closed=[spec['broken']])), spec['words'][helps[0]], len(lost(net + [tuple(spec['options'][helps[0]])], off=[spec['fails']]))]


# ---------- question 6: who shares a way ----------
def shared(spec):
    jobs, one, takes = [tuple(j) for j in spec['jobs']], tuple(spec['one']), spec['takes']

    def last(files, way):
        times = {PLANS.seconds(order, way) for order in (files, files[::-1], sorted(files), sorted(files, key=lambda j: j[::-1]))}
        assert len(times) == 1                                                  # the order of the files makes no difference
        return times.pop() * takes

    carries = {c: max(sum(j[0] == c for j in jobs), sum(j[1] == c for j in jobs)) for c in spec['computers']}
    top = [c for c in carries if carries[c] == max(carries.values())]
    assert len(top) == 1 or max(carries.values()) == 1
    return [last(jobs, 'shared'), last(jobs, 'switch'), last(jobs, 'pairs'), top[0] if len(top) == 1 else 'none', last(jobs + [one], 'switch')]


# ---------- question 7: sensors in a row ----------
def row(spec):
    metres, last = spec['metres'], len(spec['metres']) - 1
    assert metres == sorted(metres) and all(abs(a - b) != spec['reach'] for a, b in combinations(metres, 2))
    hears = [(a, b) for a, b in combinations(range(last + 1), 2) if metres[b] - metres[a] < spec['reach']]

    def way(off=()):
        return PLANS.links_between(hears, last, 0, off=off)

    alone = [str(d) for d in range(1, last) if way((d,)) is None]
    return [way()] + ['it does not' if way(tuple(two)) is None else 'it gets there' for two in spec['out']] + [{'set': alone or ['none']}]


KINDS = {'A2.2.1/links': links, 'A2.2.1/drawn': drawn, 'A2.2.1/closed': closed, 'A2.2.1/onemore': onemore, 'A2.2.1/shared': shared, 'A2.2.1/row': row}
