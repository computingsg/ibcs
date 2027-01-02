"""Who has a path to whom: the model of unit A2.2.1.

A plan is a list of links, each between two stops. From it the model works out how many links there are, over how many a
message goes, who is cut off when a link or a stop is closed, and how long a few files take on a shared way, through a
switch or on a cable for each pair. Nothing in it knows what a star or a mesh is called: it only walks from stop to stop.

python3 code/three_plans.py runs its own checks, each in a second way.
"""
from itertools import combinations, permutations

from club import BLOCKS


# ---- plans
def star(middle, stops):
    return [(s, middle) for s in stops]


def full_mesh(stops):
    return list(combinations(stops, 2))


def with_two_tables(stops, first='T1', second='T2'):
    half = len(stops) // 2
    return star(first, stops[:half]) + star(second, stops[half:]) + [(first, second)]


# ---- walking
def neighbours(links, closed=(), off=()):
    """stop -> the stops that one link leads to. closed: links that are shut; off: stops that are shut."""
    shut = {frozenset(c) for c in closed}
    out = {}
    for a, b in links:
        if frozenset((a, b)) in shut or a in off or b in off:
            continue
        out.setdefault(a, set()).add(b)
        out.setdefault(b, set()).add(a)
    return out


def links_between(links, start, end, closed=(), off=()):
    """Over how many links, at the fewest, a message goes. None: there is no way."""
    if start in off or end in off:
        return None
    ways, far, line = neighbours(links, closed, off), {start: 0}, [start]
    for here in line:
        for there in sorted(ways.get(here, ()), key=str):
            if there not in far:
                far[there] = far[here] + 1
                line.append(there)
    return far.get(end)


def still_reached(links, start, others, closed=(), off=()):
    return [o for o in others if o != start and links_between(links, start, o, closed, off) is not None]


def pairs_cut_off(links, stops, closed=(), off=()):
    return [(a, b) for a, b in combinations(stops, 2) if links_between(links, a, b, closed, off) is None]


def ends_at(links, stop):
    return sum(stop in link for link in links)


# ---- two drawings, one topology? Try every way to match the stops
def same_topology(one, other):
    stops, names = sorted({s for l in one for s in l}), sorted({s for l in other for s in l})
    if len(stops) != len(names) or len(one) != len(other):
        return False
    goal = {frozenset(l) for l in other}
    return any({frozenset((to[a], to[b])) for a, b in one} == goal for to in (dict(zip(stops, p)) for p in permutations(names)))


# ---- one second for a file on a free way
def seconds(jobs, way):
    """jobs: (from, to). way 'shared': one channel for all. 'switch': a cable for each device, to a switch. 'pairs': a cable
    for each pair. A cable carries one file at a time in each direction."""
    waiting, clock = list(jobs), 0
    while waiting:
        clock += 1
        in_use, left = set(), []
        for sender, to in waiting:
            needs = {'shared': {'the channel'}, 'switch': {('out', sender), ('in', to)}, 'pairs': {(sender, to)}}[way]
            if needs & in_use:
                left.append((sender, to))
            else:
                in_use |= needs
        waiting = left
    return clock


# ---- lamps in a row that hear each other by radio
def in_a_row(lamps, apart, reach):
    """Stop 0 is the base, then the lamps 1, 2, 3 ... Each hears all that stand within its reach."""
    return [(a, b) for a, b in combinations(range(lamps + 1), 2) if (b - a) * apart <= reach]


def own_cables(lamps, apart):
    """A cable from each lamp to the base, in metres."""
    return sum(n * apart for n in range(1, lamps + 1))


def check():
    for n in range(2, 40):                                               # the links of a full mesh, in three ways
        mesh = full_mesh(range(n))
        assert len(mesh) == n * (n - 1) // 2 == sum(range(n)) and sum(ends_at(mesh, s) for s in range(n)) == 2 * len(mesh)
        assert len(star('M', range(n))) == n
    blocks = list(BLOCKS)
    for links in (star('T', blocks), full_mesh(blocks), with_two_tables(blocks)):
        assert not pairs_cut_off(links, blocks)
        for a, b in combinations(blocks, 2):                             # the same way there and back
            assert links_between(links, a, b) == links_between(links, b, a)
    assert same_topology([(1, 2), (2, 3)], [('a', 'b'), ('a', 'c')]) and not same_topology([(1, 2), (2, 3), (3, 4)], star('M', 'abc'))
    for n in range(1, 8):                                                # n files to one place: one after the other, but for a cable each
        jobs = [(s, 'X') for s in range(n)]
        assert [seconds(jobs, w) for w in ('shared', 'switch', 'pairs')] == [n, n, 1]
    for reach in (30, 60, 90):                                           # the fewest links: as far as the radio goes, each time
        row = in_a_row(9, 30, reach)
        assert links_between(row, 9, 0) == -(-9 * 30 // reach)


check()

if __name__ == '__main__':
    blocks = list(BLOCKS)
    for name, links in (('one table', star('T', blocks)), ('no table', full_mesh(blocks)), ('two tables', with_two_tables(blocks))):
        print(f'{name:<11}{len(links):>3} paths, {links_between(links, 12, 17)} on the way from Blk 12 to Blk 17')
