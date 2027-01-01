"""The answers to the fresh questions of unit A1.3.6 (site/fresh/a1-0306.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The robot, the truck, the baths, the balloon, the pump and the harp are all
played by code/blind_walk.py, the model of the unit's own pages: lane 5 is the set point, and one lane is one step.
The broken part of a record is found by trying every fault from every line. A lens is tried out on a wave."""
import itertools
import math
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import blind_walk as W  # noqa: E402


def numbered(table):
    """A spec comes through JSON, where the keys of a table are words."""
    return {int(k): v for k, v in table.items()}


def strs(items):
    return [str(x) for x in items]


def scale(spec):
    """Turns a lane into the value that it stands for."""
    return lambda lane: spec['set'] + (lane - W.BELL) * spec['step']


# ---------- question 1: by heart, and with a sensor ----------
def pitch(spec):
    value, step = scale(spec), spec['step']
    today = {m: by // step for m, by in numbered(spec['today']).items()}
    steer = {m + 1: -spec['way'] for m in spec['slips']}
    first = W.walk(heart=steer, push={m: spec['way'] for m in spec['slips']})
    assert first[-1]['lane'] == W.BELL, 'the program is right on the first pitch'
    alone, led = W.walk(heart=steer, push=today), W.walk(W.one_lane, push=today)
    at = {r['whistle']: value(r['lane']) for r in alone}
    blind = {'the open loop', 'the loop without feedback'}
    assert spec['ask'] in blind | {'the closed loop', 'the loop with feedback'} and len(at) == 12
    return [strs(at[m] for m in spec['metres']), at[12], value(led[-1]['lane']), W.farthest(led) * step,
            'the robot with the program' if spec['ask'] in blind else 'the robot with the sensor']


# ---------- question 2: a push, and the way back ----------
def gap(spec):
    value = scale(spec)
    rows = W.walk(W.one_lane, whistles=20, push={s: by // spec['step'] for s, by in numbered(spec['push']).items()})
    shown = rows[spec['from'] - 1:spec['from'] - 1 + spec['seconds']]
    says = {-1: 'F', 1: 'S', 0: '0'}
    what = {'the input of the chip': 'the reading of the radar', 'the output of the chip': 'the order to go faster or slower', 'the set point': 'the gap that the makers chose', 'the actuator': 'the engine and the brakes'}
    acts = next(r['whistle'] for r in rows if r['call'])
    home = max(r['whistle'] for r in rows if r['lane'] != W.BELL) + 1
    return [strs(value(r['reads']) for r in shown), [says[r['call']] for r in shown], strs(value(r['lane']) for r in shown)] + [what[w] for w in spec['words']] + [acts, home]


# ---------- question 3: wrong eyes ----------
TESTS = {
    'fails': ['compare the display with a second thermometer', 'let another sensor measure at the same place', 'put the sensor into melting ice, where it should read 0 \u00b0C'],
    'passes': ['look at the display again an hour later', 'see whether the display reaches the set temperature', 'see whether the heater goes on when the display is too low', 'set the machine 5 degrees higher, and see whether the display follows', 'switch the machine off and on again'],
}


def bath(spec):
    def run(goal):
        rows = W.walk(W.one_lane, start=W.BELL + spec['set'] - goal, whistles=40, wrong=spec['wrong'])
        return [(goal + r['reads'] - W.BELL, goal + r['lane'] - W.BELL) for r in rows]
    log = run(spec['set'])
    display = [shown for shown, _ in log]
    still = next(i for i in range(len(display)) if len(set(display[i:])) == 1)
    cure = [goal for goal in range(spec['set'] - 9, spec['set'] + 10) if run(goal)[-1][1] == spec['set']]
    found = [t for t in spec['tests'] if t in TESTS['fails']]
    assert len(cure) == len(found) == 1 and all(t in TESTS['passes'] for t in spec['tests'] if t not in found)
    return [display[0], still, display[-1], log[-1][1], cure[0], found[0]]


# ---------- question 4: an order that comes late ----------
def balloon(spec):
    value, start = scale(spec), W.BELL + (spec['start'] - spec['set']) // spec['step']
    at_once, slow = W.walk(W.one_lane, start=start, whistles=4), W.walk(W.one_lane, start=start, whistles=200, late=spec['late'])
    says = {-1: 'V', 1: 'B', 0: '0'}
    shown, lanes = slow[:spec['minutes']], [r['lane'] for r in slow]
    there = lanes.index(W.BELL)                       # the first time at the right height, and then the next row
    assert lanes[there + 1] != W.BELL
    given = slow[there + 1 - spec['late']]
    assert given['call'] == slow[there + 1]['hears'] != 0
    tail = lanes[40:]
    swing = next(k for k in range(1, 40) if tail[k:] == tail[:-k])
    return [strs(value(r['lane']) for r in at_once), [says[r['call']] for r in shown], strs(value(r['lane']) for r in shown),
            slow[there]['whistle'], given['whistle'], value(given['reads']), value(min(tail)), value(max(tail)), swing]


# ---------- question 5: a pump with a band ----------
def bilge(spec):
    from fractions import Fraction
    leak, day = Fraction(1, spec['leak']), 24 * 60

    def run(on, off):
        """A day of the pump, minute by minute, from the moment at which it has just gone off."""
        curve = W.cabinet(3 * day, off, on, off, leak, spec['fall'] + leak)
        turns = [b['minute'] for a, b in zip(curve, curve[1:]) if a['plate'] != b['plate']]
        starts, stops = turns[0::2], turns[1::2]
        window = [s for s in starts if starts[0] <= s < starts[0] + day]
        assert max(c['humidity'] for c in curve) == on and min(c['humidity'] for c in curve) == off
        return starts[1] - stops[0], stops[0] - starts[0], len(window), sum(c['plate'] for c in curve[starts[0]:starts[0] + day]), on
    a, b = run(spec['on'], spec['off']), run(spec['on2'], spec['off2'])
    assert a[3] == b[3], 'as much water as before, so the pump runs as long'
    deep = 'deeper than before' if b[4] > a[4] else 'less deep than before' if b[4] < a[4] else 'as deep as before'
    return [a[0], a[1], a[2], b[2], a[3], b[3], 'more often than before' if b[2] > a[2] else 'less often than before' if b[2] < a[2] else 'as often as before', deep]


# ---------- question 6: a rule as a small table ----------
def table(rule):
    always, most = re.fullmatch(r'(\d) Hz, always', rule), re.fullmatch(r'as much as is missing, but at most (\d) Hz', rule)
    if always:
        return {n: int(always[1]) for n in range(1, 40)}
    if most:
        return {n: min(n, int(most[1])) for n in range(1, 40)}
    assert rule == 'half of what is missing, rounded up to whole hertz'
    return {n: n - n // 2 for n in range(1, 40)}


def harp(spec):
    start = W.BELL + spec['start'] - spec['set']
    walks = [[spec['set'] + r['lane'] - W.BELL for r in W.walk(W.by_table(table(rule)), start=start, whistles=40)] for rule in spec['rules']]
    names = ['rule A', 'rule B', 'rule C']
    lost = [n for n, w in zip(names, walks) if spec['set'] not in w]
    needs = {n: w.index(spec['set']) for n, w in zip(names, walks) if n not in lost}
    first = [n for n in needs if needs[n] == min(needs.values())]
    assert len(lost) <= 1 and len(first) == 1 and len(set(spec['rules'])) == 3
    return [strs(w[:4]) for w in walks] + [lost[0] if lost else 'no rule', first[0]]


# ---------- question 7: which fault writes this record? ----------
NAMES = {'stuck': 'the sensor: it shows the same number again and again', 'off': 'the sensor: it is wrong by the same amount every time',
         'swapped': 'the rule: it is the wrong way round', 'dry': 'the sprayer: it gets the order, and nothing comes out'}


def tank(spec, lines, start, fault=None, since=99, by=0):
    """The record of a tank in which one part is broken from line `since` on."""
    air, shown, out = start, None, []
    for line in range(1, lines + 1):
        broken = fault if line >= since else None
        shown = shown if broken == 'stuck' else air + by if broken == 'off' else air
        damp = shown >= spec['set']
        spray = damp if broken == 'swapped' else not damp
        out.append([air, shown, 'spray' if spray else 'none'])
        air += spec['step'] if spray and broken != 'dry' else -spec['step']
    return out


def record(spec):
    log = spec['record']
    n, good = len(log), tank(spec, len(log), log[0][0])
    fits = []
    for fault, since in itertools.product(NAMES, range(2, n + 1)):
        for by in ({log[-1][1] - log[-1][0]} - {0} if fault == 'off' else {0}):
            if tank(spec, n, log[0][0], fault, since, by) == log:
                fits.append((fault, tank(spec, n + 1, log[0][0], fault, since, by)[-1]))
    assert fits and len({f for f, _ in fits}) == 1 and len({str(line) for _, line in fits}) == 1, 'one fault alone writes this record'
    fault, after = fits[0]
    first = next(i for i in range(n) if log[i] != good[i]) + 1      # up to there, a good tank writes the same
    air, minutes = spec['mended'], 0
    while air != spec['set']:
        air += spec['step'] if air < spec['set'] else -spec['step']
        minutes += 10
    return [NAMES[fault], first] + after[:2] + [after[2], minutes]


# ---------- question 9: the words of a loop ----------
THINGS = {
    'sensor': ['the belt round the chest', 'the compass', 'the gauge behind the rollers', 'the laser', 'the probe in the water', 'the thread under the skin', 'the tilt meter', 'the tiny probe', 'the two small cells', 'the vane'],
    'controller': ['the box in the cabin', 'the chip', 'the chip on the board', 'the computer', 'the program', 'the small computer'],
    'actuator': ['the coil in the water', 'the fan', 'the metal arm', 'the motor at the pole', 'the motor at the table', 'the motor that turns the head', 'the motor under the mat', 'the press', 'the pump', 'the two pistons'],
    'set point': ['0 degrees', '0.1 mm', '140 beats a minute', '2 mm', '70 \u00b0C', '90 degrees', '93 \u00b0C', 'the level that the doctor has chosen', 'the same light on both edges'],
    'drift or push': ['the banana', 'the cold water that runs in', 'the game that somebody starts', 'the path goes downhill', 'the room gets warmer', 'the runner gets tired', 'the sun moves on', 'the waves', 'the wetter pulp', 'the wind turns'],
}
# a few words of the second machine, what it measures, and what it changes
CLOCK = 'nothing: it has only a clock'
SECOND = [
    ('on its roof that looks up at the sky', 'the light of the sky', 'the light on the path'), ('A sensor on the table', 'the light on the table', 'the light on the table'),
    ('on the outside wall', 'the air outside', 'the air in the church'), ('beside the organ', 'the air in the church', 'the air in the church'),
    ('every night from 3.00 to 3.20', CLOCK, 'how wet the soil is'), ('a probe in the soil', 'how wet the soil is', 'how wet the soil is'),
    ('washes for 70 minutes', CLOCK, 'how clear the water is'), ('sends light through its water', 'how clear the water is', 'how clear the water is'),
    ('opens for two seconds', CLOCK, 'the weight of the bottle'), ('stands on a scale', 'the weight of the bottle', 'the weight of the bottle'),
    ('steps on a mat', 'a foot on the mat', 'the speed of the steps'), ('A wheel under the steps', 'the speed of the steps', 'the speed of the steps'),
]


def words(spec):
    out = []
    for thing in spec['things']:
        found = [word for word, things in THINGS.items() if thing in things]
        assert len(found) == 1, thing
        out.append(found[0])
    assert sorted(out) == sorted(THINGS)
    second = [(measures, changes) for key, measures, changes in SECOND if key in spec['second']]
    assert len(second) == 1, spec['second']
    return out + [second[0][0], 'closed' if second[0][0] == second[0][1] else 'open']


# ---------- question 10: a wave, and its opposite some milliseconds late ----------
def shake(spec):
    late = sum(spec['times'])

    def left(hertz):
        """How far the picture still moves, when it would move by 1 without the glass."""
        wave = lambda ms: math.sin(2 * math.pi * hertz * ms / 1000)
        return max(abs(wave(half / 2) - wave(half / 2 - late)) for half in range(0, 2001))    # every half a millisecond
    still = {hertz: left(hertz) for hertz in spec['shakes']}
    twice = [h for h, x in still.items() if abs(x - 2) < 1e-6]
    least = min(still, key=still.get)
    assert len(twice) == 1 and all(x < 0.95 for h, x in still.items() if h != twice[0]), still
    halves = [next(ms for ms in (x / 2 for x in range(1, 2001)) if abs(ms * 2 * h - 1000) < 1e-9) for h in spec['shakes']]
    return [late] + [int(x) if x == int(x) else x for x in halves] + [f'{twice[0]} Hz', f'{least} Hz', {'picture': 'closed', 'camera': 'open'}[spec['sensor']]]


KINDS = {'A1.3.6/pitch': pitch, 'A1.3.6/gap': gap, 'A1.3.6/bath': bath, 'A1.3.6/balloon': balloon, 'A1.3.6/bilge': bilge, 'A1.3.6/harp': harp,
         'A1.3.6/record': record, 'A1.3.6/words': words, 'A1.3.6/shake': shake}
