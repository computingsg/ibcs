"""Writes typeset/gen/a1-0106.json: what the pages of flat A1.1.6, pipelining in multi-core processors, print.
The rounds of the water relay, and the instructions in a core, are played by relay.py. This file checks that they are
what the questions say, and states no answers.   python3 books/code/make_a1_0106_data.py"""
import itertools
import json
import pathlib

import relay

books = pathlib.Path(__file__).resolve().parent.parent
K = len(relay.GAME)
assert K == len(relay.CHIP) == 4

# The worked example: two teams with six buckets each. Eight buckets for "Your turn".
WORKED, TURN, PICTURE, LOOK = 6, 8, 4, 6
# Question 1: four buckets, four stations or three. Question 2: from one bucket to 117. Question 3: three buckets, one wait.
LANES, FEW_MANY, MANY_WHISTLES, WAITS = (4, 3), (1, 3, 9, 117), 100, 3
# Question 4: the pour takes two whistles. Question 5: the red line, the blue line and the card of the gecko.
SLOW, RED, BLUE, CARD = (1, 1, 2, 1), ['red 1', 'red 2', 'red 3', 'red 4'], ['blue 1', 'blue 2'], 'red 2'
# Question 6: two pairs in a line of six. Question 7: twelve buckets for two lanes.
PAIRS, TWELVE, SHARES = {2: [1], 5: [4]}, 12, ((6, 6), (9, 3))
# Question 9: four instructions, and the registers that they write and use.
CODE = [{'n': 1, 'writes': 'R1', 'uses': ['R2', 'R3'], 'says': 'R1 = R2 + R3'}, {'n': 2, 'writes': 'R4', 'uses': ['R1', 'R5'], 'says': 'R4 = R1 \u2212 R5'},
        {'n': 3, 'writes': 'R6', 'uses': ['R7'], 'says': 'R6 = R7 + 1'}, {'n': 4, 'writes': 'R8', 'uses': ['R6'], 'says': 'R8 = R6 \u00d7 2'}]
# Question 10: a core of 2 GHz. Door 1: the work of four stages in picoseconds. Door 5: minutes at four stations of a health screening.
GHZ, CORES, STAGES_PS, SCREENING = 2, 4, (300, 200, 250, 100), (('register', 2), ('height and weight', 3), ('blood test', 6), ('doctor', 4))
COUNT = 41


def line(n, start=1):
    return list(range(start, start + n))


def given(buckets, names):
    """The rows that the page fills in. The others are left to the learner."""
    return [b.as_row() for b in buckets if b.name in names]


# ---------- the worked example ----------
worked = relay.play(line(WORKED))
assert relay.end(worked) == K + WORKED - 1 and all(b.done - min(b.cells) + 1 == K for b in worked)
at_picture = {b.name: b.cells[PICTURE] for b in worked if PICTURE in b.cells}
assert at_picture == {4: 0, 3: 1, 2: 2, 1: 3}, 'the picture shows one bucket at each station'
turn = relay.play(line(TURN))
assert sum(1 for b in turn if b.cells.get(LOOK) == 1) == 1, 'one bucket is at the second station'

# ---------- landing 1 ----------
q1 = [relay.play(line(4), lengths=(1,) * k) for k in LANES]
assert relay.end(q1[0]) - relay.end(q1[1]) == 1, 'one more station costs the round one whistle'
for n in FEW_MANY:
    assert relay.end(relay.play(line(n))) == K + n - 1
    assert round(relay.one_at_a_time(n) / relay.end(relay.play(line(n))), 1) * relay.end(relay.play(line(n))) == relay.one_at_a_time(n) or n in (1, 3, 9), 'the speed-up has one decimal'
free, wait, late = relay.play(line(WAITS)), relay.play(line(WAITS), needs={2: [1]}), relay.play(line(WAITS), needs={3: [1]})
assert relay.end(free) < relay.end(late) < relay.end(wait), 'a mark that is needed later costs less'

# ---------- landing 2 ----------
slow = relay.play(line(4), lengths=SLOW)
at_pour, at_tap = relay.play(line(4), lengths=SLOW, players=(1, 1, 2, 1)), relay.play(line(4), lengths=SLOW, players=(2, 1, 1, 1))
assert relay.end(at_pour) < relay.end(at_tap) == relay.end(slow), 'one more player helps at one station only'
branch, straight = relay.play(RED, branch=CARD, other=BLUE), relay.play(RED)
assert sum(1 for b in branch if b.done is None) == 2 and relay.end(branch) > relay.end(straight)
orders = [o for o in itertools.permutations(line(6)) if all(o.index(n) < o.index(b) for b, ns in PAIRS.items() for n in ns)]
ends = {o: relay.end(relay.play(o, needs=PAIRS)) for o in orders}
assert min(ends.values()) == K + 5 < ends[tuple(line(6))], 'an order without a wait exists, and the line as it stands is not one'
three = {o: relay.end(relay.play(o, needs={2: [1]})) for o in ((1, 2, 3), (1, 3, 2), (3, 1, 2))}
assert list(three.values()).count(min(three.values())) == 1 and min(three.values()) > K + 2, 'three buckets have one best order, and it still waits'
lanes = lambda shares, taps=None: relay.end(relay.play([[f'{i}-{n}' for n in range(s)] for i, s in enumerate(shares)], lanes=2, taps=taps))
one_lane = relay.end(relay.play(line(TWELVE)))
assert all(sum(s) == TWELVE for s in SHARES)
assert one_lane / 2 < lanes(SHARES[0]) < lanes(SHARES[1]) < one_lane == lanes(SHARES[0], taps=1), 'two lanes are never twice as fast, and with one tap they gain nothing'

# ---------- landing 3 ----------
needs = {c['n']: [d['n'] for d in CODE if d['n'] < c['n'] and d['writes'] in c['uses']] for c in CODE}
assert sorted(len(v) for v in needs.values()) == [0, 0, 1, 1]
assert len({c['writes'] for c in CODE}) == 4 and all(d['writes'] not in c['uses'] for c in CODE for d in CODE if d['n'] > c['n']), 'only a result that is used later keeps two instructions in order'
chip = relay.play([c['n'] for c in CODE], needs=needs)
swaps = {}
for i, j in itertools.combinations(range(4), 2):
    o = [c['n'] for c in CODE]
    o[i], o[j] = o[j], o[i]
    if all(o.index(n) < o.index(b) for b, ns in needs.items() for n in ns):
        swaps[(i + 1, j + 1)] = relay.end(relay.play(o, needs=needs))
assert len(swaps) == 1 and min(swaps.values()) < relay.end(chip), 'one swap is allowed, and it saves cycles'
assert 1000 % GHZ == 0 and K % GHZ == 0
assert max(STAGES_PS) == STAGES_PS[0] and STAGES_PS[0] % 2 == 0 and sum(STAGES_PS) < K * max(STAGES_PS)
pace = sorted((m for _, m in SCREENING), reverse=True)
assert 60 % pace[0] == 0 and 60 % pace[1] == 0 and pace[0] / 2 < pace[1], 'with one more helper, another station sets the pace'

out = {
    'note': 'Made by code/make_a1_0106_data.py. It holds what the pages print, and no answers.',
    'game': relay.GAME, 'chip': relay.CHIP,
    'worked': {'n': WORKED, 'rows': relay.rows_of(worked), 'end': relay.end(worked), 'one': relay.one_at_a_time(WORKED), 'picture': PICTURE},
    'turn': {'n': TURN, 'look': LOOK},
    'q1': {'n': 4, 'stations': LANES, 'wide': [relay.end(b) + 1 for b in q1], 'shown': [given(b, [1]) for b in q1]},
    'q2': {'n': FEW_MANY, 'shown': {'n': 3, 'one': relay.one_at_a_time(3), 'over': relay.end(relay.play(line(3))), 'times': relay.one_at_a_time(3) // relay.end(relay.play(line(3)))}, 'whistles': MANY_WHISTLES},
    'q3': {'n': WAITS, 'free': relay.rows_of(free), 'end': relay.end(free), 'wide': relay.end(wait) + 1, 'shown': given(wait, [1])},
    'q4': {'n': 4, 'wide': relay.end(slow) + 1, 'shown': given(slow, [1])},
    'q5': {'red': RED, 'blue': BLUE, 'card': CARD, 'wide': relay.end(branch) + 1, 'shown': given(branch, RED[:2])},
    'q6': {'n': 6, 'as_it_stands': ends[tuple(line(6))], 'best': min(ends.values())},
    'q7': {'n': TWELVE, 'one_lane': one_lane, 'shares': SHARES},
    'q9': {'code': [{'n': c['n'], 'says': c['says']} for c in CODE], 'wide': relay.end(chip) + 1, 'shown': given(chip, [1])},
    'q10': {'ghz': GHZ, 'cores': CORES, 'stages': K},
    'door1': STAGES_PS, 'door3': COUNT, 'door5': SCREENING,
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0106.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0106.json')
