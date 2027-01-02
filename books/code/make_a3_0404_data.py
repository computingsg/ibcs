# Takes what unit A3.4.4 prints from the model of the three cities (three_cities.py, over the rows of cards.json), checks
# it, and writes it to books/typeset/gen/a3-0404.json.
#
#   python3 books/code/make_a3_0404_data.py
#
# Only what is printed on the pages goes into that file: the rows on the machines, the drawings, the timetables and the
# cases of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept
# out of this repository.
import json, pathlib
import picture_cards as pc
import three_cities as tc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0404.json'

# ---- the worked example: 14 copies on three machines, by two rules. One copy is looked for
LOOKED_FOR = 105


def machines(rule):
    out = []
    for m, rows in enumerate(tc.place(tc.COPIES, rule)):
        spot = [f'r{i + 1}c1' for i, r in enumerate(rows) if r[0] == LOOKED_FOR]
        out.append(dict(name=f'machine {m}', sub=f'{len(rows)} rows', cols=['copy_id', 'card_no'], rows=[list(r) for r in rows], mark=spot, keys=False, size=7.6, row=3.9))
    return out


by_card, by_copy = machines(tc.by_card), machines(tc.by_copy)
for boxes in (by_card, by_copy):        # every copy lies on one machine, and none is lost
    assert sorted(r[0] for b in boxes for r in b['rows']) == [c for c, _ in tc.COPIES] and sum(len(b['mark']) for b in boxes) == 1
    for b in boxes:
        if not b['mark']:
            del b['mark']
# the ranges on the page hold every card, and each of them one time
cards = [r['card_no'] for r in pc.rows('Card')]
assert all(sum(first <= k <= last for first, last in tc.RANGES) == 1 for k in cards) and [x for r in tc.RANGES for x in r] == sorted(x for r in tc.RANGES for x in r)

# ---- three cities and the lines between them, for the margin
cities = dict(nodes=dict(P=dict(at=[0, 0], kind='servers', name='Penang'), S=dict(at=[17, 9.5], kind='servers', name='Singapore'), B=dict(at=[34, 19], kind='servers', name='Surabaya')),
              links=[dict(a='P', b='S'), dict(a='S', b='B')])

# ---- question 1: three new copies. Their numbers are free, and their cards exist
new = [[115, '034'], [116, '007'], [117, '019']]
assert all(k in cards and n not in dict(tc.COPIES) for n, k in new)

# ---- question 3: a fourth machine. The row "now" is what the worked example shows
six = list(range(107, 113))
now = [tc.by_copy(c) for c in tc.COPIES if c[0] in six]
assert now == [next(m for m, b in enumerate(by_copy) if [n for n, _ in b['rows']].count(k)) for k in six]
with_four = len(tc.moved(tc.COPIES, tc.by_copy, lambda c: tc.by_copy(c, 4)))
slots = dict(n=tc.SLOTS, homes=[[s for s in range(tc.SLOTS) if tc.three_homes(s) == m] for m in range(3)], given=[s for s in range(tc.SLOTS) if tc.four_homes(s) == 3])
assert slots['homes'] == [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]] and [sum(s in h for s in slots['given']) for h in slots['homes']] == [1, 1, 1]

# ---- question 4: a swap by post on a good day, as a ladder of messages
GIVER, TAKER = 108, 640                 # Kakak's copy in Singapore, and a copy in Penang
assert pc.find('Collector', collector_id=pc.find('Copy', copy_id=GIVER)[0]['owner'])[0]['called'] == 'Kakak'
assert pc.find('Copy', copy_id=TAKER) == []                       # a copy of Penang, which is not among the 14
who = ['Singapore', 'the desk', 'Penang']
steps = [dict({'from': who.index(a), 'to': who.index(b)}, at=row, say=words) for a, b, words, row in tc.good_day(tc.CITIES[:2])]
assert all(a['say'] == b['say'] and a['at'] == b['at'] for a, b in zip(steps[::2], steps[1::2]))        # both cities get and send the same
ladder = dict(who=who, gap=36, row=6.2, steps=steps)

# ---- question 5: twenty minutes without a line
CUT = [['14:00', 'Singapore and Penang: the line is cut.'], ['14:05', 'Singapore promises copy 107 to Ah Boy.'], ['14:07', 'Penang promises copy 107 to Nenek.'], ['14:20', 'The line is back.']]
assert [t for t, _ in CUT] == sorted(t for t, _ in CUT) and 107 in dict(tc.COPIES)

# ---- question 7: a school for guide dogs in three countries
trainer = dict(name='Trainer', cols=['_trainer_no', 'name', 'country', 'phone', 'pay'])
WISHES = ['Each country keeps the rows of its own trainers.', 'What people earn stands in the head office only. All the rest stays as it is.', 'The list of dogs can be read in every country, even when a line is cut.']

# ---- question 8: one price, seen from three cities. At 10:00 it goes from 30 to 34 in Oslo
OLD, NEW, CHANGED = 30, 34, '10:00'
SEEN = [['10:01', 'Oslo', 34], ['10:01', 'Lima', 30], ['10:03', 'Lima', 34], ['10:03', 'Perth', 30], ['10:06', 'Perth', 34]]
assert all(t > CHANGED for t, _, _ in SEEN) and [t for t, _, _ in SEEN] == sorted(t for t, _, _ in SEEN)
for city in ('Oslo', 'Lima', 'Perth'):          # nobody who has seen the new price sees the old one again
    prices = [p for _, c, p in SEEN if c == city]
    assert prices == sorted(prices) and set(prices) <= {OLD, NEW} and prices[-1] == NEW

# ---- question 9: four sentences about copies on several machines
SAYS = ['Twice as many people read. One more copy helps.', 'Twice as many people write. One more copy helps.', 'The machines run three different products, and people see one database.',
        'The line is cut. Both halves take changes, and show the same at every moment.']

# ---- question 10: a plan of a hospital. Two people open the same room
room = dict(architects=30, rooms=4000, room=214, version=5)

# ---- door 3: how long a message takes, in ms. Both numbers are our own
post = dict(city=20, room=0.1)

out = dict(by_card=by_card, by_copy=by_copy, ranges=[list(r) for r in tc.RANGES], looked_for=LOOKED_FOR, cities=cities, new=new, four=dict(copies=six, now=now, all=len(tc.COPIES), move=with_four), slots=slots,
           swap=dict(giver=GIVER, taker=TAKER), ladder=ladder, cut=CUT, trainer=trainer, wishes=WISHES, price=dict(old=OLD, new=NEW, at=CHANGED, seen=SEEN), says=SAYS, room=room, post=post)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.4.4: {len(tc.COPIES)} copies on three machines by two rules, a fourth machine with {tc.SLOTS} slots, and a swap by post of {len(steps) // 2} steps; wrote {out_file.name}')
