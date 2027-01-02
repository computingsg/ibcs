"""Writes typeset/gen/a2-0204.json: what the pages of unit A2.2.4, network segmentation, print.
Parts of a nest and of a network come from first_bits.py. This file checks that the numbers are what the questions need, and
states no answers.   python3 books/code/make_a2_0204_data.py"""
import json
import pathlib

import first_bits as f
from club import LETTERBOXES, member

books = pathlib.Path(__file__).resolve().parent.parent
assert f.BOXES == LETTERBOXES == 2 ** 6

# ---------- the opener and the worked example: box 45 and its part, and then an address ----------
BOX, SIGN = 45, '10'
mine = f.part(BOX, len(SIGN))
assert f.bits(BOX).startswith(SIGN) and mine == f.begins_with(SIGN) and member('17-45')[1] == 'K7'
nest = {'n': f.BOXES, 'high': 8, 'parts': [[i, mine.size] for i in range(0, f.BOXES, mine.size)], 'mark': [BOX]}
in_bits = {'n': 6, 'prefix': len(SIGN), 'weights': True, 'names': ['the part', 'the box in it'],
           'rows': [{'value': v, 'name': name, 'number': True} for v, name in ((mine.first, 'first box'), (BOX, f'box {BOX}'), (mine.last, 'last box'))]}
ADDRESS, PREFIX = '192.0.2.77', 26
net = f.subnet(ADDRESS, PREFIX)
in_32 = {'n': 32, 'prefix': PREFIX, 'names': ['the network', 'the device'], 'rows': [{'value': ADDRESS, 'name': 'the address', 'number': True}]}
last_of = lambda address: address[address.rindex('.'):]
worked = {'box': BOX, 'bits': f.bits(BOX), 'sign': SIGN, 'first': mine.first, 'last': mine.last, 'size': mine.size, 'nest': nest, 'rows': in_bits,
          'address': ADDRESS, 'prefix': PREFIX, 'free': 32 - PREFIX, 'all': net.devices + 2, 'devices': net.devices, 'network': net.network, 'broadcast': net.broadcast,
          'from': last_of(net.first), 'to': last_of(net.last), 'row32': in_32, 'mask': f.mask(PREFIX)}
YOURS = ('11', 47)
assert len(YOURS[0]) == len(SIGN) and YOURS[1] < f.BOXES

# ---------- landing 1 ----------
Q1, SHORT = (23, 58, 6), '0'
assert len({f.part(b, 2) for b in (*Q1, BOX)}) == 4, 'four boxes, four parts'
Q2, SHOWN = 27, 2
shown = f.part(Q2, SHOWN)
assert len({f.part(Q2, n).first for n in (1, 2, 3, 4)}) > 2

# ---------- landing 2 ----------
Q3 = (1, 4, 8)
ONE, PREFIXES = '203.0.113.140', (26, 28, 29)
subnets = [f.subnet(ONE, p) for p in PREFIXES]
assert all(ONE not in (s.network, s.broadcast) for s in subnets) and len({s.network for s in subnets}) < len(subnets) == len({(s.network, s.broadcast) for s in subnets})
row_140 = {'n': 8, 'prefix': 0, 'weights': True, 'rows': [{'value': int(ONE.split('.')[3]), 'name': ONE.split('.')[3]}]}
FROM, TO = 20, 35
assert TO - FROM + 1 == mine.size
TRIES = (4, 16, 20, 24, 36, 40)
begin = [t for t in TRIES if f.part(t, 3).first == t]
assert 1 < len(begin) < len(TRIES) and all(t % 4 == 0 for t in TRIES)
IN, PAIRS = '203.0.113.', ((66, 78), (70, 100), (126, 130))
for a, b in PAIRS:
    s = f.subnet(IN + str(a), f.shared(IN + str(a), IN + str(b)))
    assert {IN + str(a), IN + str(b)}.isdisjoint({s.network, s.broadcast}), 'both are devices of the subnet'
assert len({f.shared(IN + str(a), IN + str(b)) for a, b in PAIRS}) == 3

# ---------- landing 3 ----------
CAFE = (('tills', 6), ('cameras', 14), ('tablets', 15), ('phones of guests', 60))
assert len({f.longest(n) for _, n in CAFE}) == 4
SWITCH = {'cameras': (1, 2, 3, 4), 'office': (5, 6, 7, 8, 9, 10, 11, 12)}
CALLS, WANTS = (7, 2), (6, 2)
assert sorted(sum(SWITCH.values(), ())) == list(range(1, 13)) and {len(f.hears(SWITCH, p)) for p in CALLS} == {len(p) - 1 for p in SWITCH.values()}
ports = {'n': 12, 'groups': [{'name': name, 'ports': list(p)} for name, p in SWITCH.items()], 'plugs': {'1': 'camera', '2': 'camera', '3': 'camera', '4': 'camera', '5': 'laptop', '6': 'laptop', '7': 'laptop', '8': 'printer', '9': 'laptop'}}
ALL, PAINT = 180, {'machines': 60, 'office computers': 80, 'phones of guests': 40}
assert sum(PAINT.values()) == ALL
ROWS = (('machines', 'switch', 'sensor'), ('office computers', 'switch', 'screen'), ('phones of guests', 'ap', 'phone'))
factory = {'nodes': {'P': {'at': [8, 17], 'kind': 'cloud', 'name': 'the provider'}, 'R': {'at': [36, 17], 'kind': 'router', 'name': 'router'}}, 'links': [{'a': 'P', 'b': 'R'}], 'zones': []}
for i, (what, kind, device) in enumerate(ROWS):
    y = 3 + 14 * i
    factory['nodes'][f'S{i}'] = {'at': [66, y], 'kind': kind}
    factory['nodes'][f'D{i}'] = {'at': [86, y], 'kind': device, 'name': f'{PAINT[what]} {what}', 'side': 'right'}
    factory['links'] += [{'a': 'R', 'b': f'S{i}'}, {'a': f'S{i}', 'b': f'D{i}', **({'kind': 'radio'} if kind == 'ap' else {})}]
    factory['zones'].append({'around': [f'S{i}', f'D{i}'], 'pad': 1.6})

# ---------- landing 4 ----------
CENTRE, GROUPS = '192.0.2.0', (('guests', 100), ('cameras', 24), ('office computers', 12))
laid = f.lay_out(CENTRE, GROUPS)
assert all(gap == 0 for *_, gap in laid) and len({p for _, _, p, _ in laid}) == 3 and f.whole(laid[-1][1]) - f.whole(CENTRE) < 256

# ---------- the doors ----------
BUILD, SMALL_FIRST = '198.51.100.0', (6, 20, 50)
steps = f.lay_out(BUILD, [(str(n), n) for n in SMALL_FIRST])
assert any(gap for *_, gap in steps) and not any(gap for *_, gap in f.lay_out(BUILD, [(str(n), n) for n in reversed(SMALL_FIRST)]))
OLD, FIRM = (8, 16, 24), 300
sizes = [2 ** n - 2 for n in OLD]
assert sizes[0] < FIRM < sizes[1] and 2 ** (32 - f.longest(FIRM)) - 2 < sizes[1]
KID = (28, 24)

out = {
    'note': 'Made by code/make_a2_0204_data.py. It holds what the pages print, and no answers.',
    'boxes': f.BOXES, 'worked': worked, 'yours': {'sign': YOURS[0], 'box': YOURS[1]},
    'q1': {'boxes': Q1, 'sign': SHORT},
    'q2': {'box': Q2, 'bits': f.bits(Q2), 'lengths': [1, 2, 3, 4], 'shown': {'length': SHOWN, 'sign': f.bits(Q2)[:SHOWN], 'first': shown.first, 'last': shown.last, 'size': shown.size}},
    'q3': {'parts': Q3},
    'q4': {'address': ONE, 'prefixes': PREFIXES, 'row': row_140, 'mask': {'shown': [PREFIX, f.mask(PREFIX)], 'ask': PREFIXES[1]}},
    'q5': {'from': FROM, 'to': TO, 'size': mine.size, 'write': [FROM, f.part(FROM, 2).last, f.part(TO, 2).first, TO], 'small': 8, 'tries': TRIES},
    'q6': {'in': IN + '0/24', 'pairs': [[[a, f.bits(a, 8)], [b, f.bits(b, 8)]] for a, b in PAIRS]},
    'q8': {'groups': CAFE},
    'q9': {'ports': ports, 'calls': CALLS, 'wants': WANTS},
    'q10': {'all': ALL, 'parts': PAINT, 'map': factory},
    'q11': {'net': CENTRE + '/24', 'groups': GROUPS},
    'door2': {'net': BUILD + '/24', 'devices': SMALL_FIRST, 'first': f'{steps[0][1]}/{steps[0][2]}'},
    'door7': {'devices': FIRM, 'sizes': sizes},
    'door8': KID, 'letter': [int(x) for x in ONE.split('.')][::3],
}
(books / 'typeset' / 'gen' / 'a2-0204.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
