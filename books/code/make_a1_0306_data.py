"""Writes typeset/gen/a1-0306.json: what the pages of flat A1.3.6, the components of a control system, print.
The walks with a blindfold and the curve of the dry cabinet are played by blind_walk.py. This file checks that they
are what the questions say, and states no answers.   python3 books/code/make_a1_0306_data.py"""
import itertools
import json
import pathlib
from fractions import Fraction

import blind_walk as w

books = pathlib.Path(__file__).resolve().parent.parent
BELL, LANES, WHISTLES = w.BELL, w.LANES, 12
SAY = {None: '', 0: '\u2022', -1: 'L', 1: 'R'}

# The worked example: the feet drift to the right at four whistles. "Your turn" starts in lane 7, and nothing pushes.
DRIFT, TURN_START = {2: 1, 5: 1, 8: 1, 11: 1}, 7
# Question 1: a route for a drift to the right, and a day with a drift to the left.
ROUTE, PRACTICE, DAY = {5: -1, 9: -1}, {4: 1, 8: 1}, {4: -1, 8: -1}
# Question 2: one gust. Question 3: eyes that read one lane too low. Question 4: a call that is one whistle late.
GUST, LOW, LATE_START, LATE = {3: 3}, -1, 7, 10
# Question 5: a drift at every second whistle, and a band of two lanes. Question 6: always two lanes, from lane 8.
OFTEN, BAND, TWO_START = {n: 1 for n in (1, 3, 5, 7, 9, 11)}, 2, 8
# Question 7: four broken parts, six whistles each, from lane 7.
SICK_START, SICK = 7, 6
# Question 9: the cabinet. Question 10: a hum, a beep and a squeak.
CABINET = {'minutes': 210, 'start': 45, 'on_at': 48, 'off_at': 42, 'leak': Fraction(1, 6), 'dry': Fraction(4, 6), 'door': 150, 'door_adds': 14}
HERTZ = (100, 1000, 5000)


def words(rows, key):
    return [SAY[r[key]] for r in rows]


def on_court(path):
    """A player who leaves the nine lanes is out, and the walk ends there."""
    keep = list(itertools.takewhile(lambda n: 1 <= n <= LANES, path))
    return keep


# ---------- the worked example ----------
alone, led = w.walk(push=DRIFT), w.walk(w.one_lane, push=DRIFT)
assert w.lanes(alone)[-1] == BELL + len(DRIFT) <= LANES, 'without a caller, every drift stays'
assert w.lanes(led)[-1] == BELL and w.calls(led) == len(DRIFT) and w.farthest(led) == 1, 'with a caller, one call mends one drift'
turn = w.walk(w.one_lane, start=TURN_START, whistles=3)
assert w.lanes(turn, TURN_START)[-1] == BELL

# ---------- landing 1 ----------
practice, day, led_day = w.walk(heart=ROUTE, push=PRACTICE), w.walk(heart=ROUTE, push=DAY), w.walk(w.one_lane, push=DAY)
assert w.lanes(practice)[-1] == BELL == w.lanes(led_day)[-1] != w.lanes(day)[-1] >= 1, 'the route works in practice only'
gust = w.walk(w.one_lane, whistles=7, push=GUST)
assert w.lanes(gust)[-1] == BELL and gust[2]['call'] == 0 != gust[3]['call'], 'the caller sees the gust at the next whistle'
low = w.walk(w.one_lane, whistles=4, wrong=LOW)
assert low[-1]['lane'] != BELL == low[-1]['reads'] and low[-1]['call'] == 0, 'the caller is content in the wrong lane'

# ---------- landing 2 ----------
in_time, late = w.walk(w.one_lane, start=LATE_START, whistles=LATE), w.walk(w.one_lane, start=LATE_START, whistles=LATE, late=1)
long = w.lanes(w.walk(w.one_lane, start=LATE_START, whistles=60, late=1), LATE_START)
assert w.lanes(in_time, LATE_START)[2:] == [BELL] * (LATE - 1)
assert all(len(set(long[i:i + 6])) == 3 for i in range(3, 50)) and max(long[3:]) - min(long[3:]) == 2, 'a late call never comes to rest'
plain, hoarse = w.walk(w.one_lane, push=OFTEN), w.walk(w.hoarse(BAND), push=OFTEN)
assert w.calls(plain) == w.calls(hoarse) and w.starts(hoarse) < w.starts(plain) and w.farthest(hoarse) > w.farthest(plain)
always_two = w.walk(w.by_table({n: 2 for n in range(1, 5)}), start=TWO_START, whistles=20)
assert BELL not in w.lanes(always_two, TWO_START), 'two lanes at a time never stop at the bell from here'


def home_in_two(table):
    rule = w.by_table({n + 1: t for n, t in enumerate(table)})
    return all(w.lanes(w.walk(rule, start=s, whistles=8), s)[2:] == [BELL] * 7 for s in range(1, LANES + 1))


good = [t for t in itertools.product((1, 2, 3), repeat=4) if home_in_two(t)]
assert 1 < len(good) < 20, 'question 6 has more than one right table'
sick = sorted(on_court(w.lanes(w.walk(**{'rule': w.one_lane, 'start': SICK_START, 'whistles': SICK, **fault}), SICK_START))
              for fault in ({'stuck': SICK_START}, {'rule': w.swapped(w.one_lane)}, {'legs': False}, {'wrong': 1}))
assert len({tuple(p) for p in sick}) == 4

# ---------- landing 3 ----------
curve = w.cabinet(**CABINET)
runs = [(a['minute'], a['plate']) for b, a in zip([{'plate': False}] + curve, curve) if a['plate'] != b['plate']]
begins, ends = [m for m, on in runs if on], [m for m, on in runs if not on]
at = {r['minute']: r['humidity'] for r in curve}
assert all(at[m] == CABINET['on_at'] for m in begins[:-1]) and all(at[m] == CABINET['off_at'] for m in ends)
assert begins[-1] == CABINET['door'] and len(begins) == len(ends) == 4 and ends[-1] - begins[-1] > 2 * (ends[0] - begins[0]), 'after the door the plate runs longer'
assert all(500 % (h / 100) == 0 for h in HERTZ)
# the corners of the curve: every start and stop, and the two sides of the jump
corners = [(0, at[0])]
for minute, on in runs:
    if minute == CABINET['door']:
        corners.append((minute, at[minute] - CABINET['door_adds']))
    corners.append((minute, at[minute]))
corners.append((CABINET['minutes'], at[CABINET['minutes']]))
assert all(Fraction(h).denominator == 1 for _, h in corners), 'every corner lies on a whole per cent'
corners = [(m, int(h)) for m, h in corners]

out = {
    'note': 'Made by code/make_a1_0306_data.py. It holds what the pages print, and no answers.',
    'bell': BELL, 'lanes': LANES, 'whistles': WHISTLES,
    'worked': {'drift': sorted(DRIFT), 'alone': w.lanes(alone), 'led': w.lanes(led), 'calls': words(led, 'call')},
    'turn': {'start': TURN_START},
    'q1': {'practice': w.lanes(practice), 'feet': sorted(PRACTICE), 'steps': sorted(ROUTE)},
    'q2': {'whistles': len(gust), 'gust': sorted(GUST), 'by': GUST[3], 'shown': [{k: gust[i][k] if k != 'call' else SAY[gust[i][k]] for k in ('reads', 'call', 'lane')} for i in range(2)]},
    'q3': {'whistles': len(low), 'start': BELL},
    'q4': {'start': LATE_START, 'whistles': LATE, 'in_time': w.lanes(in_time, LATE_START),
           'shown': [{'reads': r['reads'], 'call': SAY[r['call']], 'hears': SAY[r['hears']], 'lane': r['lane']} for r in late[:2]]},
    'q5': {'drift': sorted(OFTEN), 'plain': w.lanes(plain), 'calls': words(plain, 'call'), 'band': BAND},
    'q6': {'start': TWO_START},
    'q7': {'start': SICK_START, 'whistles': SICK, 'walks': sick},
    'q9': {'corners': corners, 'minutes': CABINET['minutes'], 'runs': [[b, e] for b, e in zip(begins, ends)]},
    'q10': {'hertz': HERTZ},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0306.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0306.json')
