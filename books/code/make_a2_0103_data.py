"""Writes typeset/gen/a2-0103.json: what the pages of unit A2.1.3, network devices, print.
The notes, badges, copies and rules are played by six_helpers.py, with the players of club.py. This file checks that they
are what the questions say, and states no answers.   python3 books/code/make_a2_0103_data.py"""
import json
import pathlib

import six_helpers as s
from club import HELPERS, TABLE, member, parts

books = pathlib.Path(__file__).resolve().parent.parent
V2, badge = HELPERS['table'], s.BADGE
at = lambda x, y, kind, **more: {'at': [x, y], 'kind': kind, **more}
line = lambda a, b, **more: {'a': a, 'b': b, **more}

# ---------- the two notes of the worked example, and the map ----------
WRITER, NEAR = '12-08', '17-45'
near, away = s.way(WRITER, NEAR), s.way(WRITER, s.ABROAD)
assert s.badges(WRITER, NEAR) == [V2, badge[NEAR]] and s.badges(WRITER, s.ABROAD) == [V2, HELPERS['edge']], 'one new badge, at the table'
assert [w for w, *_ in near[:3]] == [w for w, *_ in away[:3]], 'both notes go the same way as far as the table'
the_map = {'nodes': {
    'W': at(7, 9, 'box', **{'in': '08'}, name=WRITER), 'H': at(32, 9, 'helper', **{'in': '12'}, name='block helper'),
    'T': at(59, 9, 'table', name='the table', sub='that is you', side='above'),
    'K': at(86, 9, 'helper', **{'in': '17'}, name='block helper'), 'P': at(111, 9, 'box', **{'in': '45'}, name=NEAR),
    'L': at(59, 30, 'helper', name='the guard'), 'S': at(78, 30, 'helper', name='the scanner'),
    'B': at(97, 30, 'cloud', name='the bot'), 'A': at(114, 30, 'laptop', name='abroad')},
    'links': [line('W', 'H'), line('H', 'T'), line('T', 'K'), line('K', 'P'), line('T', 'L'), line('L', 'S'), line('S', 'B'), line('B', 'A')],
    'zones': [{'around': ['W', 'H'], 'name': 'Blk 12'}, {'around': ['K', 'P'], 'name': 'Blk 17'}]}
YOURS = ('16-34', '13-19')
assert len(s.carriers(*YOURS)) == 3 and len(s.badges(*YOURS)) == 2

# ---------- landing 1 ----------
Q1 = ('12-21', ('12-55', '15-23'))
assert len({len(s.carriers(Q1[0], to)) for to in Q1[1]}) == 2, 'question 1: the two notes go different ways'
WAYS = ('12-08', '12-21', '12-30', '12-55', TABLE)
NOTES = (('12-08', '12-30'), ('12-30', '12-08'), ('12-21', '12-55'), ('12-55', '12-08'), (TABLE, '12-21'), ('12-08', TABLE))
helper = s.BlockHelper(WAYS)
carried = [helper.carry(*n) for n in NOTES]
assert len(helper.list) == len(WAYS) and carried[-1][1] is None and carried[-2][1] is not None, 'the list is full before the last note'
assert len({c for c, _ in carried}) == 2 and sum(c for c, _ in carried) < 4 * len(NOTES)
# a second way: a note is copied for all if its receiver has not written before
before = lambda i: {a for a, _ in NOTES[:i]}
assert [1 if to in before(i) else len(WAYS) - 1 for i, (_, to) in enumerate(NOTES)] == [c for c, _ in carried]
hub, full = s.Hub(WAYS), s.BlockHelper(WAYS, knows={badge[w] for w in WAYS})
assert sum(hub.carry(*n)[0] for n in NOTES) > sum(c for c, _ in carried) > sum(full.carry(*n)[0] for n in NOTES) == len(NOTES)
star = {'nodes': {
    'H': at(30, 18, 'helper', name='new', side='above'),
    'a': at(6, 7, 'box', **{'in': '08'}, name=badge['12-08']), 'b': at(6, 27, 'box', **{'in': '21'}, name=badge['12-21']),
    'c': at(54, 7, 'box', **{'in': '30'}, name=badge['12-30']), 'd': at(54, 27, 'box', **{'in': '55'}, name=badge['12-55']),
    'T': at(30, 38, 'table', name=V2)},
    'links': [line('H', x) for x in 'abcd'] + [line('H', 'T')]}
LAPTOPS, FILM = 24, 100

# ---------- landing 2 ----------
LATE = (('12-08', '17-45'), ('12-30', '15-23'), ('18-31', '11-06'), ('16-20', '12-55'))
assert all('table' in s.carriers(a, b) for a, b in LATE), 'question 4: every note comes to the table'
assert len({parts(b)[0] for _, b in LATE}) == 4, 'and each of them goes to another block'
STUCK = (('12-08', '12-30'), ('12-21', '17-45'), ('18-15', '12-55'))
mine = [n for n in s.BADGE if n.startswith('12-')]
assert [b in mine for _, b in STUCK].count(False) == 1, 'question 4: one of the three is the odd one out'
GUESTS = ('15-23', '16-34')
window = {'nodes': {'W': at(9, 13, 'helper', name='the window'), 'a': at(38, 5, 'helper', name=badge[GUESTS[0]], side='right'), 'b': at(38, 22, 'helper', name=badge[GUESTS[1]], side='right')},
          'links': [line('W', 'a', kind='radio'), line('W', 'b', kind='radio')]}
COMES = (({'to': '12-08', 'answer': True}, 'an answer to a note of yesterday'), ({'to': '17-45', 'answer': False}, 'a first letter from a stranger'),
         ({'to': TABLE, 'answer': False}, 'a first card from another club'), ({'to': '14-11', 'answer': False}, 'a question from a newspaper'))
verdicts = [s.judge(n) for n, _ in COMES]
assert member('14-11')[2] is None, 'the organizer has no pen name'
assert [v[0] for v in verdicts].count(True) == 2 and {v[1] for v in verdicts} == {1, 2, 3}, 'every rule decides at least once'
more = list(s.RULES); more.insert(2, ('the organizer', lambda n: n['to'] == '14-11', True))
late = list(s.RULES) + [('the organizer', lambda n: n['to'] == '14-11', True)]
assert s.judge(COMES[3][0], more)[0] and not s.judge(COMES[3][0], late)[0], 'the place of the new rule matters'

# ---------- landing 3 ----------
HALF = 24
CARDS, PHONES = 2 ** HALF, 40_000_000
assert PHONES > CARDS and PHONES % CARDS and HALF * 2 == 48 == 4 * 12
MACS = ('00-00-5E-00-53-1A', '7A-31-C4-0E-92-5B', '52-E8-10-6F-A3-04', '00-00-5E-00-53-7C')   # none of them belongs to a real card (RFC 9542)
assert all(s.made_up(m) == (m[1] in '26AE') for m in MACS) and 0 < sum(s.made_up(m) for m in MACS) < len(MACS)
home = {'nodes': {
    'I': at(8, 20, 'cloud', name='the provider'), 'F': at(39, 20, 'modem', name='fibre box', mark='T'),
    'W': at(64, 20, 'firewall', mark='P'), 'R': at(84, 20, 'router', mark='Q'), 'S': at(106, 10, 'switch', mark='R'), 'A': at(106, 32, 'ap', mark='S'),
    'a': at(136, 4, 'laptop', name='laptop', side='right', mark='U'), 'b': at(136, 17, 'printer', name='printer', side='right'), 'c': at(136, 33, 'tablet', name='tablet', side='right')},
    'links': [line('I', 'F', say='light'), line('F', 'W'), line('W', 'R'), line('R', 'S'), line('R', 'A'), line('S', 'a'), line('S', 'b'), line('A', 'c', kind='radio')],
    'zones': [{'around': ['W', 'R', 'S', 'A'], 'name': 'the box by the door', 'side': 'bottom'}]}

# ---------- landing 4: a small theatre ----------
theatre = {'nodes': {
    'I': at(8, 18, 'cloud', name='the internet'), 'i': at(33, 18, 'blank', **{'in': 'i'}), 'ii': at(53, 18, 'blank', **{'in': 'ii'}),
    'R': at(74, 18, 'router', name='router'), 'S': at(96, 18, 'switch', name='switch'),
    't': at(126, 3, 'screen', name='ticket office', side='right'), 's': at(126, 12.5, 'server', name='sound', side='right'),
    'iii': at(126, 23, 'blank', **{'in': 'iii'}), 'c': at(156, 18, 'tablet', name='crew'),
    'iv': at(126, 35, 'blank', **{'in': 'iv'}), 'l': at(156, 35, 'dot', **{'in': 'L'}, name='stage lights')},
    'links': [line('I', 'i'), line('i', 'ii'), line('ii', 'R'), line('R', 'S'), line('S', 't'), line('S', 's'), line('S', 'iii'), line('iii', 'c', kind='radio'), line('S', 'iv'), line('iv', 'l', say='DMX')]}

# ---------- the doors ----------
LAMPS = (('A', (1, 0, 1, 1)), ('B', (1, 1, 0, 1)), ('C', (1, 1, 1, 0)), ('D', (1, 1, 1, 1)))
assert len({l for _, l in LAMPS}) == 4

out = {
    'note': 'Made by code/make_a2_0103_data.py. It holds what the pages print, and no answers.',
    'worked': {'from': WRITER, 'badge': badge[WRITER], 'to': NEAR, 'to_badge': badge[NEAR], 'table': V2, 'edge': HELPERS['edge'],
               'near': [w for w, *_ in near], 'away': [w for w, *_ in away], 'map': the_map},
    'yours': {'from': YOURS[0], 'from_badge': badge[YOURS[0]], 'to': YOURS[1], 'to_badge': badge[YOURS[1]]},
    'q1': {'from': Q1[0], 'from_badge': badge[Q1[0]], 'to': [[n, badge[n]] for n in Q1[1]]},
    'q2': {'map': star, 'notes': [[badge[a], badge[b]] for a, b in NOTES], 'shown': {'copies': carried[0][0], 'new': carried[0][1]}, 'others': len(WAYS) - 1},
    'q3': {'laptops': LAPTOPS, 'film': FILM, 'notes': len(NOTES)},
    'q4': {'notes': LATE, 'stuck': STUCK},
    'q5': {'guests': [badge[g] for g in GUESTS], 'map': window},
    'q7': {'rules': [[r, ok] for r, _, ok in s.RULES], 'comes': [[n['to'], why] for n, why in COMES]},
    'q9': {'map': home},
    'q10': {'half': HALF, 'phones': PHONES, 'macs': MACS},
    'q11': {'map': theatre},
    'door3': {'lamps': LAMPS},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a2-0103.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a2-0103.json')
