"""Writes typeset/gen/a1-0305.json: what the pages of flat A1.3.5, multitasking, resource contention and deadlock, print.
Every table, list and drawing comes from banner_table.py, which plays all orders of the turns. This file checks that the
questions say what the model finds, and states no answers.   python3 books/code/make_a1_0305_data.py"""
import json
import pathlib

import banner_table as m

books = pathlib.Path(__file__).resolve().parent.parent

# The worked example: two teams, in opposite orders. Question 1: both take the tape first.
SAME = {'A1': ('tape', 'scissors'), 'B1': ('tape', 'scissors')}
# Question 3: three teams and three things.
THREE = {'A2': ('tape', 'scissors'), 'B2': ('scissors', 'marker'), 'B4': ('marker', 'tape')}
# Question 4: four teams need tape and scissors for two minutes, and then paint for six.
TEAMS, DESK, OWN = ('A3', 'A4', 'B3', 'B4'), 2, 6
# Question 7: the list that the operating system of a phone keeps. Name, what it has locked, what it waits for.
LIST = [('backup', ['calendar'], 'photos'), ('clock', ['alarms'], None), ('gallery', ['photos'], 'contacts'),
        ('mail', ['contacts'], 'calendar'), ('reminders', [], 'alarms'), ('search', ['index'], 'photos')]
# Question 9: an app adds a recording and deletes one. Question 10: four cars, and the squares of a junction.
APP = {'add': ('recordings', 'names'), 'delete': ('names', 'recordings')}
CARS = {1: ('sw', 'nw'), 2: ('nw', 'ne'), 3: ('ne', 'se'), 4: ('se', 'sw')}
TESTS = 1000
# Door 9: five friends, five single chopsticks. A friend takes the left one first.
FRIENDS = {n: (f'left of {n}', f'left of {n % 5 + 1}') for n in range(1, 6)}


def after(wants, order):
    """What a drawing shows after these turns: who has what, and who waits for what."""
    state, waits = m.play(wants, order)
    return {'order': order, 'has': m.has(wants, state), 'waits': waits}


# ---------- the worked example ----------
worked = m.orders(m.TEAMS, 2)
assert sorted(worked.values()) == [0, 0, 2, 2], 'two of the four orders end with two banners, and nothing later can change that'
ring = after(m.TEAMS, ('A1', 'B1', 'A1', 'B1'))
assert len(ring['waits']) == 2 and m.play(m.TEAMS, ('A1', 'B1') * 500)[0] == m.play(m.TEAMS, ('A1', 'B1'))[0], 'a thousand turns change nothing'
turn = after(m.TEAMS, ('B1', 'B1', 'A1'))
assert len(turn['waits']) == 1 and not m.stuck(m.TEAMS, m.play(m.TEAMS, ('B1', 'B1', 'A1'))[0]), 'this wait ends in every order'

# ---------- landing 1 ----------
assert set(m.orders(SAME, 2).values()) == {2} and not m.stuck(SAME), 'the same order of taking is never stuck'
for state in [s for o in m.orders(SAME, 4) for s in [m.play(SAME, o)[0]]]:
    assert all('tape' in things for things in m.has(SAME, state).values() if 'scissors' in things), 'who has the scissors has the tape as well'
q1 = [after(SAME, o) for o in m.orders(SAME, 2)]
three = m.orders(THREE, 3)
assert {frozenset(o) for o, n in three.items() if n == 0} == {frozenset(THREE)}, 'three turns get everybody stuck if each team has one of them, and only then'
for name in THREE:
    assert not m.stuck({n: w[::-1] if n == name else w for n, w in THREE.items()}), 'one team that turns its order round is enough'
    assert not m.stuck({n: w for n, w in THREE.items() if n != name}), 'two of the three are never stuck'

# ---------- landing 2 ----------
rows = m.at_once(len(TEAMS), DESK, OWN)
assert max(map(len, rows)) < m.one_by_one(len(TEAMS), DESK, OWN) / 2
assert not m.stuck(m.TEAMS, rule=m.TOGETHER) and not m.stuck(THREE, rule=m.TOGETHER), 'card 1: everything at once'
assert not m.stuck({n: [t for t in w if t != 'scissors'] for n, w in THREE.items()}), 'card 3: the scissors stay with the storekeeper'
numbered = {n: tuple(sorted(w, key=('tape', 'scissors', 'marker').index)) for n, w in THREE.items()}
assert not m.stuck(numbered), 'card 4: one order for everybody'
assert m.polite((10, 10), 100000) is None and all(m.polite((10, k), 1000) for k in range(2, 40) if k != 10), 'in step for ever, and never stuck with two different counts'
fates = m.fate(LIST)
assert [n for n, *_ in LIST] == sorted(fates) and len(m.ring(LIST)) == 3
assert sorted(fates.values()) == ['behind', 'goes on', 'ring', 'ring', 'ring', 'works']
free = {n: sum(1 for f in m.fate(m.without(LIST, n)).values() if f in ('ring', 'behind')) for n in fates}
assert all((k == 0) == (fates[n] == 'ring') for n, k in free.items()), 'only the end of a process in the ring frees the others'

# ---------- landing 3 and the doors ----------
assert {0, 2} <= set(m.orders(APP, 4).values()), 'some orders of the four steps end well, and some do not'
assert m.stuck(APP) and not m.stuck({**APP, 'delete': APP['delete'][::-1]}) and not m.stuck({**APP, 'add': APP['add'][::-1]})
assert len(m.stuck(CARS)) == 1 and not m.stuck(CARS, rule=m.TOGETHER), 'who drives in only when the way out is clear never closes the ring'
assert len(m.stuck(FRIENDS)) == 1 and not m.stuck(FRIENDS, seats=4), 'five get stuck in one way only, four never'
slow, quick = m.probe(False), m.probe(True)
assert slow.replace('m', '') == quick and quick.index('U') < slow.index('U'), 'the same work of the small task, without the long one in between'

out = {
    'note': 'Made by code/make_a1_0305_data.py. It holds what the pages print, and no answers.',
    'worked': {'orders': [{**after(m.TEAMS, o), 'banners': n} for o, n in worked.items()], 'ring': ring, 'turn': turn},
    'q1': {'orders': [q['order'] for q in q1], 'shown': q1[0], 'banners': m.orders(SAME, 2)[q1[0]['order']]},
    'q3': {'wants': THREE},
    'q4': {'teams': TEAMS, 'desk': DESK, 'own': OWN, 'shown': rows[0], 'wide': max(map(len, rows)) + 2},
    'q7': [{'name': n, 'has': things, 'waits': w} for n, things, w in LIST],
    'q9': {'tests': TESTS},
    'q10': {'cars': {str(k): v for k, v in CARS.items()}},
    'door9': len(FRIENDS),
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0305.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0305.json')
