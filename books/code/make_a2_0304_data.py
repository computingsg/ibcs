"""Writes typeset/gen/a2-0304.json: what the pages of flat A2.3.4, static and dynamic routing, print.
The lists, the closed ways and the news come from six_tables.py. This file checks that every question has one answer, and
states none.   python3 books/code/make_a2_0304_data.py"""
import ipaddress
import itertools
import json
import pathlib

import six_tables as s

books = pathlib.Path(__file__).resolve().parent.parent
MINE, CUT = 'Clock', ('Mural', 'Bridge')
TABLES = s.tables(s.WAYS)
AT = {'Clock': (10, 27), 'Mural': (32, 9), 'Pond': (32, 45), 'Bridge': (64, 9), 'Fern': (64, 45), 'Kite': (88, 27)}
SIDE = {'Clock': 'left', 'Mural': 'above', 'Bridge': 'above', 'Kite': 'right'}
assert set(AT) == set(TABLES) and CUT in s.WAYS


def draw(on=(), cut=()):
    """The map of the six tables: `on` is the way of a letter, `cut` the closed ways."""
    steps = [{a, b} for a, b in zip(on, on[1:])]
    links = []
    for (a, b), minutes in s.WAYS.items():
        link = {'a': a, 'b': b, 'say': str(minutes)}
        if {a, b} == {'Clock', 'Bridge'}: link['t'] = 0.62
        if {a, b} in steps: link['on'] = True
        if (a, b) in cut: link['cut'] = 0.22
        links.append(link)
    return {'nodes': {t: {'at': AT[t], 'kind': 'table', 'name': t, 'size': 0.8} | ({'side': SIDE[t]} if t in SIDE else {}) for t in AT}, 'links': links}


def one_way(ways):
    """Between any two tables there is exactly one quickest way, so no list has two right answers."""
    def all_ways(here, goal, seen):
        if here == goal: yield 0
        else:
            for other, more in s.near(ways, here).items():
                if other not in seen:
                    for rest in all_ways(other, goal, seen | {other}): yield more + rest
    def best_two(a, b): return (sorted(all_ways(a, b, {a})) + [10 ** 6])[:2]
    return all(len(set(best_two(a, b))) == 2 for a, b in itertools.permutations(s.tables(ways), 2))


assert one_way(s.WAYS) and all(one_way(s.without(s.WAYS, way)) for way in s.WAYS)
lists, after = s.all_lists(s.WAYS), s.all_lists(s.without(s.WAYS, CUT))
rows = lambda a_list: [[goal, to, minutes] for goal, (to, minutes) in sorted(a_list.items())]
new = lambda ways, table=MINE: {goal: line for goal, line in s.best_list(ways, table).items() if line != lists[table][goal]}

# ---------- the worked example and your turn: the list of the Clock, before and after the way is closed ----------
WAY = s.carry(lists, MINE, 'Kite')
assert len(WAY) == 4 and s.near(s.WAYS, MINE)['Bridge'] > lists[MINE]['Bridge'][1], 'the letter passes two other tables, and the straight way is not the quickest one'
changed = new(s.without(s.WAYS, CUT))
assert 0 < len(changed) < 5
YOURS = ('Clock', 'Pond')
assert 0 < len(new(s.without(s.WAYS, YOURS))) < 5 and new(s.without(s.WAYS, YOURS)) != changed

# ---------- landing 1 ----------
KITE = 'Kite'
given = {goal: line for goal, line in lists[KITE].items() if s.near(s.WAYS, KITE).get(goal) == line[1]}
assert len(given) == 2, 'two lines are printed, and three are left for the learner'
by_steps = {goal: to for goal, (to, _) in s.best_list(s.steps(s.WAYS), MINE).items()}
fewest = [w for n in range(2, 7) for w in itertools.permutations(TABLES, n) if w[0] == MINE and w[-1] == KITE and all(b in s.near(s.WAYS, a) for a, b in zip(w, w[1:]))]
assert sum(len(w) == min(map(len, fewest)) for w in fewest) == 1, 'one way to the Kite has the fewest steps'
evenings = []
for evening, goal in (('Monday', 'Fern'), ('Tuesday', 'Kite')):
    fits = {way: new(s.without(s.WAYS, way)) for way in s.WAYS if set(new(s.without(s.WAYS, way))) == {goal}}
    assert len(fits) == 1, 'only one closed way changes this line and no other'
    (line,) = fits.values()
    evenings.append([evening, goal, *line[goal]])
quiet = [way for way in s.WAYS if not new(s.without(s.WAYS, way))]
assert len(quiet) > 2, 'more than two ways could be closed without a change in the list'

# ---------- landing 2 ----------
mixed = dict(after); mixed[MINE] = lists[MINE]
STROKES = 6
round_trip = s.carry(mixed, MINE, CUT[1], most=STROKES)
assert set(round_trip) == {MINE, CUT[0]}, 'an old list and a new one send the letter to and fro'
EVERY, SHOWN = 10, 30
known = s.heard(s.without(s.WAYS, CUT), CUT)
assert max(known.values()) * EVERY < SHOWN and sum(v == 0 for v in known.values()) == 2
knows = {'from': 0, 'to': SHOWN, 'say': 'knows of the change'}
bars = {'from': 0, 'to': SHOWN, 'unit': 'time', 'u': 1.9, 'head': 13, 'row': 5.8, 'scale': [[m, f'7.{m:02d}'] for m in range(0, SHOWN + 1, EVERY)],
        'rows': [{'name': t, 'bars': [knows if t in CUT else {'ask': True}]} for t in (*CUT, *[t for t in TABLES if t not in CUT])]}
POND = 'Pond'
pond = {goal: to for goal, (to, _) in lists[POND].items()}
assert sorted(list(pond.values()).count(t) for t in set(pond.values())) == [2, 3], 'two tables and three tables: one line for all others saves most for the three'

# ---------- landing 3: a part of somebody's addresses ----------
SITE, PROVIDER, ASKED = '198.51.100.0/24', '198.51.100.0/25', ['198.51.100.7', '198.51.100.200']
table = [(SITE, 'the site'), (PROVIDER, 'the provider')]
assert ipaddress.ip_network(PROVIDER).subnet_of(ipaddress.ip_network(SITE)) and len({s.look_up(table, a) for a in ASKED}) == 2, 'the two addresses go to two places'

# ---------- landing 4: four fire stations and a control room ----------
FIRE_AT = {'A': (8, 24), 'B': (48, 8), 'C': (36, 42), 'D': (72, 42), 'H': (96, 22)}
CALLED = {'A': 'Station A', 'B': 'Station B', 'C': 'Station C', 'D': 'Station D', 'H': 'Control room'}
FIRE_SIDE = {'A': 'left', 'B': 'above', 'H': 'above'}
fire = {'nodes': {k: {'at': FIRE_AT[k], 'kind': 'router', 'name': CALLED[k]} | ({'side': FIRE_SIDE[k]} if k in FIRE_SIDE else {}) for k in FIRE_AT},
        'links': [{'a': a, 'b': b, 'say': str(cost)} for (a, b), cost in s.FIRE.items()]}
BROKEN = ('B', 'H')
assert one_way(s.FIRE) and one_way(s.without(s.FIRE, BROKEN))
assert s.best_list(s.FIRE, 'A')['H'][0] in BROKEN and s.best_list(s.without(s.FIRE, BROKEN), 'A')['H'][0] not in BROKEN, 'the packets of Station A went by the line that is cut, and there is another way'

# ---------- the doors and the letters ----------
HERE = {'Clock', 'Mural', 'Pond'}
across = [way for way in s.WAYS if len(HERE & set(way)) == 1]
assert ('Clock', 'Bridge') in across and not any({a, b} == {'Clock', 'Bridge'} for t in TABLES for g in TABLES if g != t for a, b in zip(s.carry(lists, t, g), s.carry(lists, t, g)[1:])), 'no list uses this way on a normal evening'
few = 6
assert few * (few - 1) == sum(len(x) for x in lists.values())

out = {
    'note': 'Made by code/make_a2_0304_data.py. It holds what the pages print, and no answers.',
    'tables': TABLES, 'map': draw(),
    'worked': {'map': draw(on=WAY), 'way': WAY, 'list': rows(lists[MINE]), 'after': rows(after[MINE]), 'changed': sorted(changed)},
    'yours': list(YOURS),
    'q1': {'given': [[goal, *line] for goal, line in given.items()], 'ask': [t for t in TABLES if t != KITE and t not in given]},
    'q3': {'evenings': evenings},
    'q4': {'map': draw(cut=[CUT]), 'mine': lists[MINE][CUT[1]][0], 'theirs': after[CUT[0]][CUT[1]][0]},
    'q5': {'every': EVERY, 'bars': bars, 'ways': len(s.WAYS)},
    'q6': {'list': [[goal, to] for goal, to in pond.items()]},
    'q8': {'site': SITE, 'provider': PROVIDER, 'asked': ASKED},
    'q11': {'map': fire, 'costs': [[CALLED[a], CALLED[b], cost] for (a, b), cost in s.FIRE.items()]},
    'letter': {'tables': few, 'lines': few * (few - 1), 'many': 10 * few},
}
(books / 'typeset' / 'gen' / 'a2-0304.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
