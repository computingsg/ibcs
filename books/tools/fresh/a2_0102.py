"""The answers to the fresh questions of unit A2.1.2 (site/fresh/a2-0102.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The times and the rented computers come from code/round_trip.py, the model of
the unit's own pages. The doors are played minute by minute, and the two lists visit by visit. The five kinds are told
apart by the words of each line: the words of one kind, and of no other, must be there."""
import re
import sys
from fractions import Fraction
from math import ceil

import printed

sys.path.insert(0, str(printed.books / 'code'))
import round_trip as TRIP  # noqa: E402


def number(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def exact(x):
    """A number of the page, such as 1.5, as a fraction."""
    return Fraction(str(x))


# ---------- question 1: three places, all in microseconds ----------
def way(spec):
    def answer(km, work, faster=1):
        """The three parts one after the other, and the sending on a line that carries so many times as much."""
        clock = Fraction(TRIP.way(km))
        if km:
            clock += Fraction(1000 * spec['send'], faster)
        return clock + 1000 * work

    small, near, far = (answer(km, work) for km, work in zip((0, spec['near'], spec['far']), spec['work']))
    names = {'the small computer': small, f"the data centre {spec['near']:,} km away": near, f"the data centre {spec['far']:,} km away": far}
    times = sorted(names.values())
    assert times[0] < times[1] and spec['limit'] * 1000 not in times, 'one place is first, and none is on the limit'
    in_time = [name for name, t in names.items() if t <= spec['limit'] * 1000]
    return [number(Fraction(TRIP.way(spec['near']), 1000)), number(Fraction(TRIP.way(spec['far']), 1000)),
            number(small / 1000), number(near / 1000), number(far / 1000), min(names, key=names.get), len(in_time),
            number(answer(spec['far'], spec['work'][2], 10) / 1000)]


# ---------- question 2: a morning, minute by minute ----------
def cut(spec):
    def minute(words):
        h, m = re.search(r'(\d+)\.(\d\d) this morning$', words).groups()
        return 60 * int(h) + int(m)

    joins, ends, members = {}, {}, set()
    for i, v in enumerate(spec['visits']):
        who = v['who']
        if who.startswith('somebody who joined at '):
            joins[i] = minute(who)
        else:
            members.add(i)                                  # a member when the day begins
            if who.startswith('somebody whose membership ended at '):
                ends[i] = minute(who)
            else:
                assert re.search(r'\bmembers?\b', who) and not re.search(r'\d\.\d', who), who
    start, stop = spec['cut']
    chip, A, B, wrong = None, {}, {}, [0, 0]
    for now in range(24 * 60):
        members |= {i for i, t in joins.items() if t == now}
        members -= {i for i, t in ends.items() if t == now}
        if now == spec['copy']:
            assert not start <= now <= stop, 'the chip needs the line for its copy'
            chip = frozenset(members)
        for i, v in enumerate(spec['visits']):
            if v['at'] == now:
                assert now not in (start, stop) and chip is not None
                A[i] = i in members and not start < now < stop
                B[i] = i in chip
                wrong[0] += A[i] != (i in members)
                wrong[1] += B[i] != (i in members)
    return [('opens' if door[i] else 'stays shut') for door in (A, B) for i in range(4)] + wrong


# ---------- question 3: rented computers ----------
def crowd(spec):
    each = TRIP.in_a_second(spec['ms'])
    assert each * spec['ms'] == 1000
    n = TRIP.enough(spec['peak'], spec['ms'])
    rented = n + spec['spare']
    left = TRIP.left_over(spec['peak'], rented - spec['broken'], spec['ms'])
    few = TRIP.enough(spec['quiet'], spec['ms'])
    return [each, n, left, few, rented - few]


# ---------- question 4: two lists, visit by visit ----------
def apart(spec):
    start, stop = spec['cut']

    def play(stop_serving):
        """What happens to each visit: 'served', 'known' (on the list of this place), 'shut'."""
        lists, told, seen = [[], []], [0, 0], []              # told: how much of the list of each place the other one has read
        for t, here, code in spec['visits']:
            up = not start < t < stop
            if up:
                told = [len(lists[0]), len(lists[1])]
            knows = lists[here] + lists[1 - here][:told[1 - here]]
            if not up and stop_serving:
                seen.append('known' if code in knows else 'shut')
            elif code in knows:
                seen.append('known')
            else:
                seen.append('served')
                lists[here].append(code)
                if up:
                    told[here] = len(lists[here])
        return seen, lists

    going_on, lists = play(False)
    served = [code for (_, _, code), what in zip(spec['visits'], going_on) if what == 'served']
    closed, _ = play(True)
    return [len(served) - len(set(served)), going_on.count('known'), closed.count('shut'), len(set(lists[0]) | set(lists[1]))]


# ---------- question 6: one mast, and more of them ----------
def mast(spec):
    rate, phones, photo = exact(spec['rate']), spec['phones'], 8 * exact(spec['megabytes'])
    mine, friends = rate / phones, rate / spec['few'] / 2
    my_time, their_time = photo / mine, photo / friends
    assert my_time != their_time
    masts, aim = 1, exact(spec['aim'])
    while rate / ceil(Fraction(phones, masts)) < aim:          # one more mast, and the phones spread over all of them: the fullest one counts
        masts += 1
    assert masts == ceil(phones * aim / rate), 'as many as all the phones need together, or there are two right answers'
    return [number(mine), number(my_time), number(friends), 'yours' if my_time < their_time else 'your friend\u2019s', masts]


# ---------- question 7: the words that give a kind away ----------
WORDS = {
    'cloud computing': r'\brents?\b|\brented\b|\bpays? (another firm|somebody)\b|\bpay for\b|\brather pay\b|buy machines',
    'edge computing': r'its own (photos|chip)|small computer (in|under|on|hangs|stands)|never leaves the toy|(chip|chips) (that did|in the camera)|must stop within|at once\. Its line|without any line|no word may leave|no data centre can',
    'the internet': r'networks? (of|on its way|off)\b|different providers|whatever provider|world|other continents|in a network far away|[Ee]very network|crosses the networks',
    'a distributed system': r'each for its own|Each of \d+ computers|Each one tests|each of them can draw|Computers in three cities|share|others take over|wait for the slowest|like one list|cut into pieces|any one of its computers',
    'a mobile network': r'\bmasts?\b|\bcell\b|last bar on the phone|80 lorries|in the hills|camera team|alarm button|moving coach',
}


def kind(spec):
    answers = []
    for line in spec['lines']:
        found = [name for name, words in WORDS.items() if re.search(words, line)]
        assert len(found) == 1, (line, found)
        answers += found
    return answers


KINDS = {'A2.1.2/way': way, 'A2.1.2/cut': cut, 'A2.1.2/crowd': crowd, 'A2.1.2/apart': apart, 'A2.1.2/mast': mast, 'A2.1.2/kind': kind}
