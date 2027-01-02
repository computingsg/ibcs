"""Writes typeset/gen/a2-0303.json: what the pages of flat A2.3.3, packet switching, print.
The letters are played by long_letter.py, and the players come from club.py. This file checks that the numbers are what the
questions say, and states no answers.   python3 books/code/make_a2_0303_data.py"""
import json
import pathlib

import club
import long_letter as m

books = pathlib.Path(__file__).resolve().parent.parent
WRITER, FRIEND, THEIRS = '17-45', '12-08', 54
assert club.member(WRITER) and club.member(FRIEND) and THEIRS not in club.BLOCKS
F, U, R = m.WAYS                                                   # footbridge, underpass, round the field
different = lambda letter: len({v[2] for v in letter.values()}) == len(letter)


def strip(letter, to, on=(), rule=()):
    """The picture of a letter: a bar for each card, from leaving to arriving."""
    return {'from': 1, 'to': to, 'rows': [{'name': f'card {c}', 'bars': [{'from': a, 'to': b, 'say': way} | ({'on': True} if c in on else {})]} for c, (a, way, b) in letter.items()], 'rule': list(rule)}


# ---------- the worked example: seven cards, three ways ----------
seven = m.sent((U, F, R, F, U, F, U))
read = m.read_on(seven)
last = read[-1][0]
assert different(seven) and m.order(seven)[0] != 1 and read[-1][2] == len(seven)
late = max(seven, key=lambda c: seven[c][2] - seven[c][0])
steps = [(minute, far) for (minute, _, far), before in zip(read, [0] + [r[2] for r in read]) if far > before]
ten = [r for r in read if r[0] <= 10]                              # the guess (c)
net = {'nodes': {'a': {'at': [10, 16], 'kind': 'table', 'name': 'your table', 'side': 'left'}, 'b': {'at': [92, 16], 'kind': 'table', 'name': 'their table', 'side': 'right'}},
       'links': [{'a': 'a', 'b': 'b', 'via': [[24, 5], [78, 5]], 'say': f'footbridge: {m.WAYS[F]} minutes'}, {'a': 'a', 'b': 'b', 'say': f'underpass: {m.WAYS[U]} minutes'},
                 {'a': 'a', 'b': 'b', 'via': [[24, 27], [78, 27]], 'say': f'round the field: {m.WAYS[R]} minutes'}]}
label = {'wide': 150, 'layers': [{'name': 'header', 'say': f'from {WRITER} | to Blk {THEIRS} | 3 of 7', 'wide': 62}, {'name': 'payload', 'say': '... and the lift was out of order, so I ...'}]}

# ---------- landing 1 ----------
six = m.sent((R, F, U, F, R, U))
assert different(six) and m.order(six) != sorted(six) and max(v[2] for v in six.values()) < 14
q1 = {'from': 1, 'to': 14, 'head': 27, 'u': 7.6, 'row': 6.2, 'rows': [{'name': f'{c}  {way}', 'bars': [{'ask': True}]} for c, (_, way, _) in six.items()]}

CARDS, TABLES, WIDE, MORE = 4, 3, 10, (20, 5)
as_whole, one_by_one = m.book(CARDS, TABLES, True), m.book(CARDS, TABLES, False)
assert as_whole[0] == one_by_one[0] and WIDE not in (len(as_whole[-1]), len(one_by_one[-1])) and len(one_by_one[-1]) < WIDE, 'the width of the strip gives nothing away'
q2 = {'from': 1, 'to': WIDE, 'rows': [{'name': 'table 1', 'cells': one_by_one[0]}] + [{'name': f'table {t}', 'cells': ['ask'] * WIDE} for t in range(2, TABLES + 1)]}

CAME = ((6, 1), (7, 4), (8, 5), (10, 2), (11, 3), (12, 7))         # the list of the club in Blk 54: minute, card
assert all(minute - card in m.WAYS.values() for minute, card in CAME), 'every card on the list came by one of the three ways'

# ---------- landing 2 ----------
LONG = 7                                                           # cards of the letter that lies before the note
WORDS, LABEL, SIZES, SHOWN = 240, 10, (20, 40, 60, 120, 240), (20, 60, 120)
rows = [(s, *m.carried(WORDS, LABEL, s)) for s in SIZES]
assert all(WORDS % s == 0 for s in SIZES) and sorted(r[4] for r in rows)[1] < sorted(r[4] for r in rows)[2], 'two sizes, and no third one, carry the fewest words'

# ---------- landing 3 and 4 ----------
MS = (20, 100)
talk = [m.voice(ms) for ms in MS]
assert talk[0][1] % 40 == 0, 'the first share is a whole number'
NEEDS, MINUTE = 6, 60
assert MINUTE % NEEDS == 0
TRACE, EACH, LONGER = 12 * 500 * 2, 1200, 10                       # bytes each second, bytes in a packet, seconds in a packet
assert TRACE % EACH == 0

# ---------- the doors and the letters ----------
CARDS_OF_DOOR, TOTAL = (14, None, 20, 7), 50
PROOF = (1, 2, 4, 3, 5)

out = {
    'note': 'Made by code/make_a2_0303_data.py. It holds what the pages print, and no answers.',
    'writer': WRITER, 'friend': FRIEND, 'theirs': THEIRS, 'ways': m.WAYS,
    'net': net, 'label': label,
    'worked': {'strip': strip(seven, 13, on=(late,), rule=[[last, 'all there']]), 'cards': len(seven), 'late': late, 'steps': steps, 'last': last, 'leaves': seven[len(seven)][0], 'ten': [10, len(ten)]},
    'q1': {'strip': q1, 'n': len(six)},
    'q2': {'strip': q2, 'cards': CARDS, 'tables': TABLES, 'more': MORE},
    'q3': {'came': CAME, 'now': CAME[-1][0], 'longest': max(m.WAYS.values())},
    'q5': {'cards': LONG},
    'q6': {'words': WORDS, 'label': LABEL, 'rows': [r if r[0] in SHOWN else [r[0], None, None, None, None] for r in rows]},
    'q8': {'bits': 64000, 'header': 40, 'ms': MS},
    'q9': {'needs': NEEDS},
    'q11': {'trace': TRACE, 'each': EACH, 'seconds': LONGER},
    'door2': {'came': CARDS_OF_DOOR, 'sum': TOTAL},
    'door9': {'came': PROOF},
    'letter': {'came': m.order(seven), 'places': len(seven)},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a2-0303.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
