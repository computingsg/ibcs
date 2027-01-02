"""Writes typeset/gen/a2-0104.json: what the pages of flat A2.1.4, protocols, print.
The cards and the ticks are played by cards.py, and the numbers of the club come from club.py. This file checks that they
are what the questions say, and states no answers.   python3 books/code/make_a2_0104_data.py"""
import json
import pathlib
from itertools import combinations

import cards as c
import club

books = pathlib.Path(__file__).resolve().parent.parent
TABLE, BOX = 'the table', '17-45'
TWO, PLAIN = [{'name': TABLE, 'kind': 'table'}, {'name': BOX, 'kind': 'block'}], [{'name': TABLE}, {'name': BOX}]
assert club.member(BOX)[1] == 'K7'


def ladder(log, ask=(), clock=None, rows=None, gap=52, row=5, who=TWO, near=None):
    """The drawing of a log: one row for a minute. ask: the steps, counted from 0, whose words the learner fills in.
    near: how far along its arrow a word stands. Near the arrowhead the arrow above is further away, so the rows can be low."""
    steps = []
    for i, s in enumerate(log):
        a, b = (0, 1) if s.kind == 'card' else (1, 0)
        step = {'from': a, 'to': b, 'kind': s.kind, 'at': s.leaves, 'takes': 1}
        step |= {'ask': True, 'wide': 15} if i in ask else {'say': f'{s.kind} {s.no}'}
        if s.lands is None: step['lost'] = True
        if near and i not in ask: step['t'] = near if s.lands is not None else 0.85
        steps.append(step)
        again = next((t for t in log[i + 1:] if t.kind == 'card' and t.no == s.no), None) if s.kind == 'card' else None
        if again: steps.append({'wait': 0, 'at': s.leaves, 'to': again.leaves, 'say': 'no tick'})
    out = {'who': who, 'row': row, 'gap': gap, 'steps': steps}
    if clock: out['clock'] = [[m, f'{m} min'] for m in clock]
    if rows: out['rows'] = rows
    return out


# ---------- the worked example: a note on five cards, and card 3 is lost ----------
N, LOST = 5, 'card 3'
slow, fast = c.with_ticks(N, [LOST]), c.without_ticks(N, [LOST])
told = lambda log: {'cards': log.carried('card'), 'ticks': log.carried('tick'), 'came': log.different(), 'last': log.last_card()}
assert told(slow)['came'] == list(range(1, N + 1)) and len(told(fast)['came']) == N - 1
assert told(slow)['last'] > 2 * told(fast)['last'], 'ticks cost time, and the picture shows how much'
yours = c.with_ticks(N), c.without_ticks(N)
assert told(yours[0]) != told(slow) and told(yours[1])['last'] == told(fast)['last'], 'without ticks, the last card comes at the same minute whether one is lost or not'

# ---------- landing 1 ----------
Q1_N, Q1_LOST = 2, 'tick 1'
q1 = c.with_ticks(Q1_N, [Q1_LOST])
asked = [i for i, s in enumerate(q1) if s.leaves > next(t.leaves for t in q1 if t.lands is None)]
assert len(asked) == 4 and q1.different() == [1, 2] and len(q1.came()) == Q1_N + 1, 'nothing is missing in the end, and one card comes twice'

Q2_N, Q2_LOST = 10, (4, 9)
names = [f'card {i}' for i in Q2_LOST]
rows = [('with ticks', 0, c.with_ticks(Q2_N)), ('with ticks', 2, c.with_ticks(Q2_N, names)), ('without ticks', 0, c.without_ticks(Q2_N)), ('without ticks', 2, c.without_ticks(Q2_N, names))]
assert len({(r[2].carried('card'), r[2].carried('tick'), len(r[2].different())) for r in rows}) == 4, 'four rows, four different answers'
for n in range(1, 9):
    for k in range(n + 1):
        log = c.with_ticks(n, [f'card {i}' for i in range(1, k + 1)])
        assert (log.carried('card'), log.carried('tick'), len(log.different())) == (n + k, n, n), 'the formula of (b) holds for every small note'

EVENINGS = (('Monday', [1, 2, 2, 3], [1, 2, 3]), ('Tuesday', [1, 2, 2, 3], [1, 2, 2, 3]), ('Wednesday', [1, 1, 1, 2, 3, 3], [1, 1, 2, 3]))
things = [c.name(k, no, t) for k in ('card', 'tick') for no in (1, 2, 3) for t in (1, 2)]
for day, sent, came in EVENINGS:
    stories = [lost for r in range(5) for lost in combinations(things, r) if (lambda log: (log.sent(), log.came()) == (sent, came) and log.carried('card') + log.carried('tick') == 2 * 3 + sum(s.lands is None for s in log) + sum(s.lands is None and s.kind == 'tick' for s in log))(c.with_ticks(3, lost))]
    assert stories, f'{day}: the two lists are possible'
assert EVENINGS[0][1] == EVENINGS[1][1] and c.losses(*EVENINGS[0][1:]) != c.losses(*EVENINGS[1][1:]), 'the same list at the table, and two different evenings'

# ---------- landing 2 ----------
CLUE, CLUE_LOST = ['Take the stairs.', 'One floor up.', 'One floor up.', 'Look under the bench.'], 'tick 2'
twice = c.with_ticks(len(CLUE), [CLUE_LOST]).came()
arrives = [CLUE[i - 1] for i in twice]
assert CLUE[1] == CLUE[2] and len(arrives) == len(CLUE) + 1 and arrives != CLUE, 'two cards of the note say the same, and a copy comes as well'

HELLO = ['Hello. Can you hear me?', 'Yes. Can you hear me?', 'Yes.']
hello = {'who': PLAIN, 'row': 6, 'gap': 56, 'rows': 2.75, 'steps': [{'from': i % 2, 'to': 1 - i % 2, 'say': w, 'kind': 'card', 'at': i, 'mark': str(i + 1)} for i, w in enumerate(HELLO)]}
assert [len(x) for x in c.greeting(3)] == [0, 1, 2], 'each message of the greeting changes who knows'
SIZES = (1, 50)

SONG, PIECES, GONE, GIVEN = 200, 11, 4, 3          # the page shows the first 11 seconds of a long song
live, late = c.song(PIECES, [f'card {GONE}']), c.song(PIECES, [f'card {GONE}'], ticks=True)[:PIECES]
assert len(live) == len(late) == PIECES and live[:GIVEN] == late[:GIVEN] == [1, 2, 3] and live != late and late[-1] != live[-1]
whole = c.song(SONG, [f'card {GONE}']), c.song(SONG, [f'card {GONE}'], ticks=True)
assert len(whole[1]) > len(whole[0]) == SONG and whole[0].count(0) == 1 and sorted(x for x in whole[1] if x) == list(range(1, SONG + 1)), 'one rule loses a piece, and the other one loses time'

NEW, DAYS, BLOCK = ('13-61', 'K4'), 7, 12              # K4 sleeps at an uncle's in Blk 12 for a week
assert club.member(NEW[0])[1] == NEW[1] and club.parts(NEW[0])[0] != BLOCK

# ---------- landing 3 ----------
FREE = (['10.20.0.33', '10.20.0.34'], ['10.20.0.47'])
lenders = [c.Lender(free, DAYS) for free in FREE]
offers = [l.offer('phone')[0] for l in lenders]
assert len(set(offers)) == 2 and [l.hears('phone', offers[0]) is None for l in lenders] == [False, True], 'message 3 tells each server whether its offer is taken'
NAMES = ['offer', 'request', 'discover', 'acknowledge']
assert NAMES == sorted(NAMES, key=len), 'the names stand in the order of their length, and not in the order of the messages'
step = lambda a, b, at, say, mark, **more: {'from': a, 'to': b, 'at': at, 'say': say, 'mark': mark, 'kind': 'card', **more}     # t: where the words stand, clear of the line in the middle
dhcp = {'who': [{'name': 'the phone', 'kind': 'phone'}, {'name': 'server 1', 'kind': 'server'}, {'name': 'server 2', 'kind': 'server'}], 'row': 6.2, 'gap': 35, 'rows': 5.9,
        'steps': [step(0, 'all', 0, 'Who has an address?', '1', t=0.29), step(1, 0, 1.2, f'{offers[0]}?', '2'), step(2, 0, 2.3, f'{offers[1]}?', '2', t=0.26),
                  step(0, 'all', 3.6, f'I take {offers[0]}.', '3', t=0.29), step(1, 0, 4.8, f'Yours for {DAYS} days.', '4')]}

SEGMENTS, WINDOW, THERE_AND_BACK = 50, 10, 200
waits = [c.in_a_row(SEGMENTS, w, THERE_AND_BACK) for w in (1, WINDOW)]
assert all(w % 1000 == 0 for w in waits) and waits[0] > 5 * waits[1] and SEGMENTS % WINDOW == 0, 'whole seconds, and a large difference'
SEEN = ['the IP address of the server', 'that the page is about smelly feet', 'the words of the page', 'at what time the page is read']
JOBS = ['the pages of a photo book go to the printer', 'a suit sends an actor’s pose 100 times a second to a figure on a screen',
        'a clock asks a time server: one short question, one short answer', 'a phone abroad tells the lock of a door at home to close']

# ---------- the doors and the letters ----------
TIMES, LAST = 20, N
unseen = [i for i in range(1, N + 1) if c.without_ticks(N, [f'card {i}']).came() == list(range(1, N))]
assert len(unseen) == 1, 'exactly one card can be lost so that the numbers look complete'
WAYS = [3, 1, 2]
assert c.in_order([(1 + i, no) for i, no in enumerate(WAYS)]) == [(2, 1), (3, 2), (3, 3)]

out = {
    'note': 'Made by code/make_a2_0104_data.py. It holds what the pages print, and no answers.',
    'n': N, 'way': c.WAY, 'wait': c.WAIT, 'to': BOX,
    'worked': {'with': ladder(slow, clock=(0, 4, 7, 12), rows=13, gap=36, row=4.6, near=0.68), 'without': ladder(fast, clock=(0, 5), rows=5.3, gap=36, row=4.6), 'log': {'with': told(slow), 'without': told(fast)}},
    'q1': {'ladder': ladder(q1, ask=asked, rows=7, row=5.6), 'n': Q1_N},
    'q2': {'n': Q2_N, 'lost': Q2_LOST, 'rows': [r[:2] for r in rows], 'shown': [rows[0][2].carried('card'), rows[0][2].carried('tick'), len(rows[0][2].different())]},
    'q3': {'evenings': EVENINGS},
    'q4': {'note': CLUE, 'arrives': arrives},
    'q5': {'ladder': hello, 'sizes': SIZES},
    'q6': {'pieces': PIECES, 'lost': GONE, 'given': live[:GIVEN], 'again': c.WAIT, 'way': c.WAY},
    'q7': {'ladder': dhcp, 'names': NAMES, 'days': DAYS, 'offers': offers, 'player': NEW[1], 'block': BLOCK},
    'q8': {'segments': SEGMENTS, 'window': WINDOW, 'there_and_back': THERE_AND_BACK},
    'q9': {'seen': SEEN}, 'q10': {'jobs': JOBS},
    'door2': {'times': TIMES}, 'door3': {'n': N}, 'letter': {'came': WAYS},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a2-0104.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
