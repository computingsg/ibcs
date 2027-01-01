"""The answers to the fresh questions of unit A1.3.4 (site/fresh/a1-0304.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The checks and the interrupts are played with code/doorbell_model.py, the
model of the unit's own pages, in whole millionths of a second. What the model does not hold is counted step by step."""
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import doorbell_model as BELL  # noqa: E402

THOUSANDTH = BELL.SECOND // 1000


def number(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def exact(x):
    """A number of the page, such as 0.15, as a fraction."""
    return Fraction(str(x))


# ---------- question 1: a machine, some hours long ----------
def count(spec):
    gap, length = BELL.SECOND // spec['per'], spec['hours'] * 3600 * BELL.SECOND
    assert gap * spec['per'] == BELL.SECOND and exact(spec['held']) * BELL.SECOND > gap, 'no event falls between two checks'
    space = length // (spec['events'] + 1)
    presses = [(space * (i + 1) + 7, int(exact(spec['held']) * BELL.SECOND)) for i in range(spec['events'])]   # spread over the hours
    P, I = BELL.polled(presses, gap, length), BELL.interrupted(presses)
    assert P['missed'] == 0 and max(P['waits']) <= gap
    worst = BELL.polled([(gap + 1, 2 * gap)], gap, 10 * gap)['waits'][0] + 1                                    # an event just after a check
    return [P['checks'], P['nothing_new'], number(Fraction(worst, BELL.SECOND)), BELL.busy_per_second(spec['per'], spec['us']), I['attends'], I['nothing_new']]


# ---------- question 2: five touches, thousandth by thousandth ----------
def missed(spec):
    gap, touches = spec['gap'], spec['touches']
    for (a, b), (c, d) in zip(touches, touches[1:]):
        assert a + b < c, 'the touches do not overlap'
    closed = {t for start, lasts in touches for t in range(start, start + lasts + 1)}
    found, before = [], False
    for check in range(gap, max(closed) + gap + 1, gap):
        now = check in closed
        if now and not before:                                                        # the circuit is closed, and was open at the last check
            i = next(i for i, (start, lasts) in enumerate(touches) if start <= check <= start + lasts)
            found.append((check - touches[i][0], i + 1))
        before = now
    model = BELL.polled([(s * THOUSANDTH, n * THOUSANDTH) for s, n in touches], gap * THOUSANDTH, (max(closed) + gap) * THOUSANDTH)
    assert model['seen'] == len(found) and sorted(w // THOUSANDTH for w in model['waits']) == sorted(w for w, _ in found)
    wait, which = max(found)
    assert [w for w, _ in found].count(wait) == 1
    signals = BELL.interrupted([(start, lasts) for start, lasts in touches for _ in range(spec['bounce'])])['attends']
    return [len(touches) - len(found), which, wait, signals, len(found)]


# ---------- question 3: every gap is tried ----------
def gap(spec):
    def longest_wait(g):
        """The worst of many starts between two checks, and the last one of them: a hair after a check."""
        return g

    gaps = [exact(g) for g in spec['gaps']]
    held, wait = exact(spec['held']), exact(spec['wait'])
    assert all(g not in (held, wait) for g in gaps) and gaps == sorted(gaps)
    found = [not BELL.can_miss(int(held * BELL.SECOND), int(g * BELL.SECOND), step=997) for g in gaps]
    short = [longest_wait(g) <= wait for g in gaps]
    best = max(g for g, a, b in zip(gaps, found, short) if a and b)
    an_hour = BELL.polled([], int(best * BELL.SECOND), 3600 * BELL.SECOND)['checks']
    return [sum(found), sum(short), f'{number(best)} s', an_hour]


# ---------- question 4: day after day, until the cell is empty ----------
def cell(spec):
    def days(a_day):
        left, n = spec['cell'], 0
        while left >= a_day:
            left -= a_day
            n += 1
        assert left == 0 and n == BELL.days_on_a_cell(spec['cell'], a_day)
        return n

    p = days(BELL.polled([], BELL.SECOND // spec['per'])['checks'])
    i = days(BELL.interrupted([(0, 1)] * spec['uses'])['attends'] * spec['cost'] + spec['asleep'])
    assert spec['must'] not in (p, i)
    return [p, i] + ['can' if n > spec['must'] else 'cannot' for n in (p, i)]


# ---------- question 5: one more event, until version I has used as much ----------
def even(spec):
    reads = 60 * spec['per']                       # in a minute
    n = 0
    while n * spec['cost'] < reads:
        n += 1
    assert n * spec['cost'] == reads
    return [n] + ['version I' if events * spec['cost'] < reads else 'version P' for events in spec['places'] if events * spec['cost'] != reads]


# ---------- question 6: pictures at fixed times ----------
def frame(spec):
    every, at = spec['every'], spec['at']
    picture = next(n for n in range(1, 10_000) if n * every >= at)
    wait = BELL.polled([(at * THOUSANDTH, every * THOUSANDTH)], every * THOUSANDTH, 10_000 * THOUSANDTH)['waits'][0] // THOUSANDTH

    def noticed(needs_picture, known):
        """When the player notices an answer of the game, if the game knows of the press at this time."""
        return next(n * every for n in range(1, 10_000) if n * every >= known) if needs_picture else known

    return [picture, wait] + [noticed(needs, picture * every) - noticed(needs, at) for needs in spec['needs_picture']]


# ---------- question 7: one second, interrupt by interrupt ----------
def flood(spec):
    us, work = spec['us'], spec['work'] * BELL.SECOND // 100
    usual = BELL.busy_per_second(spec['usual'], us)
    need = BELL.busy_per_second(spec['flood'], us)
    most = 0
    for step in (100_000, 10_000, 1_000, 100, 10, 1):          # as many as fit beside the real work
        while BELL.busy_per_second(most + step, us) + work <= BELL.SECOND:
            most += step
    assert BELL.busy_per_second(most, us) + work == BELL.SECOND
    return [usual, number(Fraction(100 * usual, BELL.SECOND)), need, 'can' if need + work <= BELL.SECOND else 'cannot', most]


KINDS = {'A1.3.4/count': count, 'A1.3.4/missed': missed, 'A1.3.4/gap': gap, 'A1.3.4/cell': cell, 'A1.3.4/even': even, 'A1.3.4/frame': frame, 'A1.3.4/flood': flood}
