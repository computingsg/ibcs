"""Writes typeset/gen/a2-0301.json: what the pages of flat A2.3.1, IP addresses, print.
The letters are played by one_postbox.py, and the players come from club.py. This file checks that the numbers of the
questions are what the questions say, and states no answers.   python3 books/code/make_a2_0301_data.py"""
import ipaddress
import json
import pathlib

import club
import one_postbox as p
from one_postbox import FAR, NEAR, OURS, Table, address, answer

books = pathlib.Path(__file__).resolve().parent.parent
PLAYERS = len(club.players())


def both(a, b):
    """One row of a table: from, to, and the same in addresses."""
    return {'from': a, 'to': b, 'source': address(a), 'destination': address(b)}


# ---------- the worked example: a letter out, and its answer ----------
WHO = '12-08'
table = Table()
gone = table.out(WHO, NEAR)
came = answer(gone)
back = table.back(came)
assert back == WHO and club.member(WHO)[1] == 'M2'
steps = [both(WHO, NEAR), both(gone.sender, gone.to), both(came.sender, came.to), both(came.sender, back)]
assert p.is_private(steps[0]['source']) and not p.is_private(steps[1]['source'])
LINES = [WHO, {'name': 'your table', 'kind': 'table'}, {'name': NEAR, 'kind': 'table'}]
says = [f'from {WHO}', f'from {OURS}', f'to {OURS}', f'to {WHO}']    # what the envelope says
ladder = {'who': LINES, 'gap': 32, 'row': 7, 'steps': [{'from': a, 'to': b, 'mark': str(i + 1), 'say': says[i], 't': 0.6} for i, (a, b) in enumerate(((0, 1), (1, 2), (2, 1), (1, 0)))]}
yours = {'who': '15-23', 'to': FAR, 'address': address(FAR)}
club.member(yours['who'])

# ---------- landing 1: the notebook ----------
q1 = Table()
first, second = q1.out('12-08', NEAR), q1.out('15-23', FAR)
assert first.to != second.to and len(q1.notebook) == 2, 'two letters, to two clubs'

q2 = Table()
line = q2.out('15-23', FAR)
A, B = p.Letter(FAR, OURS), p.Letter(NEAR, OURS)
assert len(q2.notebook) == 1 and A.sender != B.sender, 'one line, and letters from two clubs'
q2.stands('clues', '14-11')
assert len(q2.notebook) == 2

q3 = Table()
pair = [q3.out('12-08', NEAR), q3.out('15-23', NEAR)]
assert all(x.to == NEAR for x in pair), 'both write to the same club'
slips = Table(slips=True)
pair = [slips.out(n, NEAR) for n in ('12-08', '15-23')]
assert [x.slip for x in pair] == [1, 2], 'the slips as the question gives them'
router = Table(slips=True, first_slip=40001)
ports = [[address(n), router.out(n, NEAR).slip] for n in ('12-08', '15-23')]
assert router.back(p.Letter(NEAR, OURS, ports[1][1])) is not None

# ---------- landing 2 ----------
LONG = {'printer': '2001:0db8:0000:0001:0000:0000:0000:0030', 'camera': '2001:0db8:0006:0000:0000:00a0:0000:0040'}
assert all(p.full(x) == x for x in LONG.values())
SAMPLE = p.version6(WHO)
TWICE = '2001:db8::12::8'
try:
    ipaddress.IPv6Address(TWICE)
    raise SystemExit('this text should not be an address')
except ipaddress.AddressValueError:
    pass
assert len(p.missing(TWICE)[1]) >= 2, 'there is more than one way to read it'

NOTEBOOK = (('7.05 pm', '12-08', NEAR), ('7.12 pm', '15-23', NEAR), ('7.12 pm', '17-09', NEAR), ('7.20 pm', '11-38', FAR))
friday = Table(slips=True, first_slip=14)
rows = [[time, friday.out(n, to).slip, n, to] for time, n, to in NOTEBOOK]
assert [r[1] for r in rows] == [14, 15, 16, 17] and all(club.member(r[2]) for r in rows), 'the notebook of Friday'
HOME = {'address': '203.0.113.58', 'people': 5}

# ---------- landing 3: real networks ----------
ROWS7 = ['the label printer, to which every computer sends', 'the phone of somebody in the waiting room', 'the server to which the foot scanner sends its pictures']
SIGN = '10.0.6.40'
assert p.is_private(SIGN)
museum = {'nodes': {
    's': {'at': [10, 14], 'kind': 'server', 'name': SIGN, 'sub': 'the pages of the signs'}, 'r': {'at': [44, 12], 'kind': 'router', 'name': 'router', 'side': 'above'},
    'a': {'at': [44, 38], 'kind': 'ap', 'name': 'the museum’s Wi-Fi'}, 'p': {'at': [14, 38], 'kind': 'phone', 'name': 'visitor 1'},
    'c': {'at': [78, 12], 'kind': 'cloud', 'name': 'the internet', 'side': 'above'}, 't': {'at': [106, 12], 'kind': 'tower', 'name': 'a mast'},
    'q': {'at': [134, 12], 'kind': 'phone', 'name': 'visitor 2'}, 'h': {'at': [106, 38], 'kind': 'laptop', 'name': 'at home'}},
    'links': [{'a': 's', 'b': 'r'}, {'a': 'r', 'b': 'a'}, {'a': 'p', 'b': 'a', 'kind': 'radio'}, {'a': 'r', 'b': 'c'}, {'a': 'c', 'b': 't'}, {'a': 't', 'b': 'q', 'kind': 'radio'}, {'a': 'c', 'b': 'h'}],
    'zones': [{'around': ['s', 'r', 'a', 'p'], 'name': 'the museum', 'pad': 3}]}
SPEAKS = {'an old thermostat': [4], 'a new lamp': [6], 'a phone': [4, 6]}
SITES = {'old.example': [4], 'new.example': [6], 'both.example': [4, 6]}
for device, speaks in SPEAKS.items():
    shut = [s for s, v in SITES.items() if not p.can_talk(speaks, v)]
    assert len(shut) == (0 if len(speaks) == 2 else 1), 'the thermostat and the lamp each miss one site, and the phone none'

# ---------- landing 4, doors and letters ----------
SAILING = {'phone': '192.168.30.21', 'server': '198.51.100.80'}
assert p.is_private(SAILING['phone']) and not p.is_private(SAILING['server'])
HOME_PHONE = '192.168.1.7'
LETTER = {'a': address('17-45'), 'last': club.parts('17-45')[1], 'other': '192.168.17.50', 'bits': 28}
assert LETTER['a'].split('.')[2] == '17'

data = {'note': 'Made by code/make_a2_0301_data.py. It holds what the pages print, and no answers.',
        'players': PLAYERS, 'ours': {'name': OURS, 'address': address(OURS)},
        'worked': {'who': WHO, 'club': NEAR, 'ladder': ladder, 'steps': steps}, 'yours': yours,
        'sample': {'short': SAMPLE, 'full': p.full(SAMPLE)},
        'private': [[str(n[0]), str(n[-1])] for n in p.PRIVATE],
        'q1': {'letters': [['12-08', NEAR], ['15-23', FAR]], 'first_back': FAR}, 'q2': {'line': ['15-23', FAR], 'A': FAR, 'B': NEAR, 'clues': '14-11', 'moves': 18},
        'q3': {'both': ['12-08', '15-23'], 'club': NEAR, 'ports': ports, 'comes': [address(OURS), ports[1][1]]},
        'q4': {'who': WHO, 'club': NEAR, 'source': address(WHO)}, 'q5': {'long': LONG, 'short': ['17-45', p.version6('17-45')], 'twice': TWICE},
        'q6': {'rows': rows, 'time': '7.12 pm', 'club': NEAR, 'home': HOME}, 'q7': ROWS7, 'q9': {'sign': SIGN, 'map': museum},
        'q10': {'times': 10, 'more': 128 - 32, 'speaks': SPEAKS, 'sites': SITES}, 'q11': SAILING, 'door': HOME_PHONE, 'letter': LETTER}
target = books / 'typeset' / 'gen' / 'a2-0301.json'
target.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('wrote', target.relative_to(books))
