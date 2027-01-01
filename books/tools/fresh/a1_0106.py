"""The answers to the fresh questions of flat A1.1.6 (site/fresh/a1-0106.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The relay is played by code/relay.py, the model of the flat's own pages."""
import random
import re
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import relay as COURT  # noqa: E402


def stations(bucket):
    """The whistles at which a bucket is worked on, station by station."""
    return [str(w) for w, c in sorted(bucket.cells.items()) if isinstance(c, int)]


def called(buckets, name):
    return next(b for b in buckets if b.name == name)


# ---------- question 3 ----------
def wait(spec):
    n, rounds = spec['n'], []
    for turn in (spec['one'], spec['two']):
        assert all(1 <= m < turn['card'] <= n for m in turn['needs']), 'a card needs earlier marks'
        rounds.append(COURT.play(range(1, n + 1), needs={turn['card']: turn['needs']}))
    (one, two), c, d = rounds, spec['one']['card'], spec['two']['card']
    first, second = COURT.end(one), COURT.end(two)
    return [stations(called(one, c)), stations(called(one, c + 1)),
            sum(1 for c_ in called(two, d).cells.values() if c_ == COURT.WAIT), second,
            'earlier than round 1' if second < first else 'later than round 1' if second > first else 'at the same whistle']


# ---------- question 4 ----------
def slow(spec):
    n, lengths, room = spec['n'], tuple(spec['lengths']), [1, 1, 1, 1]
    room[spec['joins']] = 2
    before = COURT.play(range(1, n + 1), lengths=lengths)
    after = COURT.play(range(1, n + 1), lengths=lengths, players=tuple(room))
    assert max(lengths) > 1 and after[0].done == before[0].done, 'a new player does not make one bucket faster'
    return [[str(b.done) for b in before[:3]], COURT.end(before), after[0].done, COURT.end(after)]


# ---------- question 5 ----------
def turn(spec):
    """The captain's guess decides which buckets follow the card, and the tub decides which of them count."""
    j, m = spec['card'], spec['count']
    red, blue = [f'red {i}' for i in range(1, m + 1)], [f'blue {i}' for i in range(1, m + 1)]
    lines = {'full': blue[:m - j], 'not full': red[j:]}
    wanted = lines['full' if spec['full'] else 'not full']
    followed = lines[spec['guess']]
    # a card that sends the lane away is played as a branch. After a right guess the lane is already where it should be
    lane = COURT.play(red[:j] + followed, **({} if followed == wanted else {'branch': red[j - 1], 'other': wanted}))
    wet = [b for b in lane if b.done is None]
    counted = sorted(b.done for b in lane if b.done)
    assert len(counted) == m and set(counted) and all(b.name in followed for b in wet)
    lost = counted[-1] - COURT.end(COURT.play(range(m)))      # whistles that this guess has cost
    wrong = spec['cards'] - spec['right']
    if followed == wanted:                                   # what a wrong guess would cost, from a round of its own
        other = lines['not full' if spec['full'] else 'full']
        assert lost == 0
        lost = COURT.end(COURT.play(red[:j] + other, branch=red[j - 1], other=wanted)) - counted[-1]
    return [len(wet), wanted[0], int(stations(called(lane, wanted[0]))[0]), counted[-1], lost * wrong]


# ---------- question 7 ----------
def lanes(spec):
    n, lanes_, taps = spec['n'], spec['lanes'], spec['taps']

    def ends(lanes_, taps):
        """Counts the whistles at the taps, one by one. At a whistle a tap fills one bucket, a lane takes one bucket, and the lanes take turns."""
        assert n % lanes_ == 0, 'an even share'
        left, whistle, turn_ = [n // lanes_] * lanes_, 0, 0
        while any(left):
            whistle += 1
            at_the_taps = [i for i in ((turn_ + k) % lanes_ for k in range(lanes_)) if left[i]][:taps]
            for i in at_the_taps:
                left[i] -= 1
            turn_ = (at_the_taps[-1] + 1) % lanes_
        end = whistle + COURT.end(COURT.play([1])) - 1        # the last bucket still goes through the other stations
        if taps == 1:                                         # lanes that share one tap are played by the model as well
            rows = [[f'{lane}-{i}' for i in range(n // lanes_)] for lane in range(lanes_)]
            assert end == COURT.end(COURT.play(rows if lanes_ > 1 else rows[0], lanes=lanes_, taps=1))
        return end

    now, lane, tap = ends(lanes_, taps), ends(lanes_ + 1, taps), ends(lanes_, taps + 1)
    assert ends(lanes_ + 1, taps + 1) < now, 'one more of both always helps'
    helps = (lane < now, tap < now)
    assert helps != (True, True)
    return [now, lane, tap, {(True, False): 'the number of lanes', (False, True): 'the number of taps', (False, False): 'both numbers'}[helps]]


# ---------- question 9 ----------
def core(spec):
    """The instructions are carried out with real numbers, in the order of the page and in the two new orders."""
    shape = re.compile(r'R(\d) = R(\d) ([+\u2212\u00d7]) (R?)(\d)')
    code = [shape.fullmatch(line).groups() for line in spec['code']]

    def carried_out(order, start):
        regs, made, writer, used = dict(start), {}, {}, {}
        for i in order:
            to, a, op, is_reg, b = code[i]
            used[i] = sorted({writer[g] for g in ([a, b] if is_reg else [a]) if g in writer})
            x, y = regs[a], regs[b] if is_reg else int(b)
            regs[to] = made[i] = x + y if op == '+' else x * y if op == '\u00d7' else x - y
            writer[to] = i
        return regs, made, used

    def ends(order):
        used = carried_out(order, {str(g): 1 for g in range(1, 10)})[2]
        return COURT.end(COURT.play(order, needs=used))

    as_is = list(range(len(code)))
    used = carried_out(as_is, {str(g): 1 for g in range(1, 10)})[2]
    answers = []
    for k in spec['ask']:
        assert len(used[k - 1]) == 1, 'this instruction uses one result'
        answers.append(used[k - 1][0] + 1)
    answers.append(ends(as_is))
    chance = random.Random(str(spec['code']))
    starts = [{str(g): chance.randint(11, 9999) for g in range(1, 10)} for _ in range(6)]
    for first in spec['swaps']:
        order = as_is[:]
        order[first - 1], order[first] = order[first], order[first - 1]
        if any(carried_out(order, s)[:2] != carried_out(as_is, s)[:2] for s in starts):
            answers.append('changes a result')
        else:
            assert ends(order) <= ends(as_is), 'an allowed swap never costs a cycle here'
            answers.append('allowed, saves cycles' if ends(order) < ends(as_is) else 'allowed, saves nothing')
    return answers


# ---------- question 10 ----------
def clock(spec):
    """One core is played as a relay with as many stations as the pipeline has stages: a whistle is a cycle."""
    alone, speed = [], []
    for chip in spec['chips']:
        ghz, stages, cores = Fraction(str(chip['ghz'])), chip['stages'], chip['cores']
        lane = COURT.play(range(1, 41), lengths=(1,) * stages)
        first, last = lane[0].done, lane[-1].done
        assert first == stages and last - first == 39, 'one instruction is finished in every cycle'
        alone.append(first / ghz)                       # a cycle takes 1/GHz nanoseconds
        rates = []
        for threads in spec['threads']:
            at_work = {thread % cores for thread in range(threads)}     # the threads are dealt to the cores
            rates.append(ghz * len(at_work) * Fraction(39, last - first))
        speed.append(rates)
    (x1, x2), (y1, y2) = speed
    return [float(x) for x in alone + [x1, y1]] + ['on processor X' if x2 > y2 else 'on processor Y' if y2 > x2 else 'on neither']


KINDS = {'A1.1.6/wait': wait, 'A1.1.6/slow': slow, 'A1.1.6/turn': turn, 'A1.1.6/lanes': lanes, 'A1.1.6/core': core, 'A1.1.6/clock': clock}
