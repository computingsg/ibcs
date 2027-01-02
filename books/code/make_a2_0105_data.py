"""Writes typeset/gen/a2-0105.json: what the pages of flat A2.1.5, the TCP/IP model, print.
The way of the clue is played by labels.py, and the sizes come from it too. This file checks that they are what the
questions say, and states no answers.   python3 books/code/make_a2_0105_data.py"""
import json
import pathlib

import labels as l
from club import TABLE_BLOCK, member

books = pathlib.Path(__file__).resolve().parent.parent
pairs = lambda way: [[p.giver, p.taker] for p in way]

# ---------- the worked example: the organizer's clue to K7, who sleeps in the next estate this week ----------
CLUE, FROM, TO = 'Look under the third bench.', '14-11', l.AWAY
way, last = l.send(CLUE, FROM, TO)
hands = pairs(way)
assert member(FROM)[2] is None and last == 'K7' and len(way) == 4 and len({(p.inside.start, p.inside.end) for p in way}) == 1, 'four pouches, and one pair of numbers'
people = [hands[0][0]] + [taker for _, taker in hands]
WORDS = {'P6': ('the organizer', FROM), 'V2': ('your table', f'Blk {TABLE_BLOCK}'), 'G4': ('the edge', 'of the estate'), 'X3': ('the table', 'next door'), 'K7': ('the player', TO)}
assert people == list(WORDS)
GAP = 24.6
net = {
    'nodes': {b: {'at': [round(10 + i * GAP, 1), 10], 'kind': 'helper', 'in': b, 'name': WORDS[b][0], 'sub': WORDS[b][1]} for i, b in enumerate(people)},
    'links': [{'a': a, 'b': b, 'mark': str(i), 'arrow': 'to'} for i, (a, b) in enumerate(hands, 1)],
    'zones': [{'around': people[:3], 'name': 'your estate'}, {'around': people[3:], 'name': 'the next estate', 'kind': 'other'}],
}
inner = way[0].inside.inside
nest = {'layers': [{'name': 'pouch 1', 'say': ' to '.join(hands[0])}, {'name': 'envelope 2', 'say': f'{FROM} to {TO}'},
                   {'name': 'envelope 1', 'say': f'for the box of {inner.box}, card {inner.card} of {inner.of}'}, {'name': 'clue', 'say': CLUE}]}
YOURS = '18-31'
yours, opener = l.send(CLUE, FROM, YOURS)
assert opener == member(YOURS)[1] and len(yours) == 2 and yours[0].giver == people[0], 'only your table stands between the two'

# ---------- landing 1 ----------
back, home = l.send('Found it. What is next?', TO, FROM)
GIVEN = 2                                              # this row of the way back is printed
assert home == people[0] and len(back) == len(way) and len({tuple(p) for p in pairs(back)} & {tuple(h) for h in hands}) == 0, 'no pouch of the way back is a pouch of the way there'
SIZES, SHOWN = (10, 1000, 4000), 1000
told = lambda n: {'frames': len(l.frames(n)), 'extra': l.extra(n), 'all': l.sent(n)}
assert len({told(n)['frames'] for n in SIZES}) == 2 and all(f['fill'] == 0 for n in SIZES for f in l.frames(n)), 'one of the three sizes needs more than one frame, and none is filled up'
MANY = max(SIZES) // min(SIZES)
assert MANY * l.sent(min(SIZES)) > 5 * l.sent(max(SIZES)), 'many small messages cost much more than a long one'
H = l.HEADER
bar = {'style': 'bar', 'wide': 112, 'layers': [{'name': 'frame', 'bytes': H['frame'], 'tail': H['check']}, {'name': 'IP', 'bytes': H['IP']}, {'name': 'TCP', 'bytes': H['TCP']}, {'name': 'message'}]}

# ---------- landing 2 ----------
wrong, nobody = l.send(CLUE, FROM, TO, badge=last)
assert nobody is None and len(wrong) == 1, 'the question about this pouch has one answer'
ALL = 92                                               # the bytes of the recorded frame
recorded, = l.frames(ALL - H['frame'] - H['check'] - H['IP'] - H['UDP'], 'UDP')
assert recorded['frame'] == ALL and recorded['fill'] == 0 and ALL - H['frame'] - H['check'] - H['IP'] - H['TCP'] > 0, 'only the size of the third part tells which protocol it is'
found = {'style': 'bar', 'wide': 150, 'layers': [{'name': 'frame', 'bytes': H['frame'], 'tail': H['check']}, {'name': 'IP', 'say': '192.0.2.10 to 198.51.100.7', 'bytes': H['IP'], 'wide': 44},
                                                 {'name': '', 'ask': 'name', 'say': 'to port 53', 'bytes': H['UDP'], 'wide': 24}, {'name': 'message', 'ask': 'bytes'}]}
angel = member('12-08')
told_by, reader = l.send('You were quick today.', angel[0], TO, box='notes')
assert reader == last and told_by[-1].inside.start == angel[0] and angel[1] not in (told_by[-1].giver, told_by[-1].taker), 'the question about the angel has one answer'

# ---------- landing 4 and door 1 ----------
READING = 34
reading, = l.frames(READING, 'UDP')
share = 100 * READING / reading['frame']
assert reading['fill'] == 0 and (share * 10).is_integer(), 'the share has one place after the point'
KEY = 1
key, = l.frames(KEY)
assert key['fill'] > 0, 'a frame with one letter has to be filled up'

out = {
    'note': 'Made by code/make_a2_0105_data.py. It holds what the pages print, and no answers.',
    'layers': l.LAYERS, 'net': net, 'nest': nest, 'hands': hands, 'numbers': [FROM, TO], 'people': people,
    'yours': {'end': YOURS, 'badge': opener, 'first': yours[0].giver},
    'q1': {'numbers': [TO, FROM], 'n': len(back), 'given': GIVEN, 'row': pairs(back)[GIVEN - 1]},
    'q3': {'most': l.MOST, 'sizes': SIZES, 'shown': {'size': SHOWN, **told(SHOWN)}, 'many': MANY, 'bar': bar, 'header': {k: H[k] for k in ('TCP', 'IP', 'frame', 'check')}},
    'q4': {'badges': [wrong[0].giver, wrong[0].taker]},
    'q6': {'all': ALL, 'bar': found},
    'q7': {'number': angel[0], 'badge': angel[1], 'pen': angel[2]},
    'q11': {'reading': READING, 'header': {k: H[k] for k in ('UDP', 'IP', 'frame', 'check')}},
    'door1': {'bytes': KEY, 'least': l.LEAST},
}
(books / 'typeset' / 'gen' / 'a2-0105.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
