"""The answers to the fresh questions of flat A1.3.3 (site/fresh/a1-0303.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Every row is played by code/briefings.py, the model of the flat's own pages:
a team there is a flock, a climber, a call or a process here. The times are counted off in the row, one place at a time."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import briefings as DESK  # noqa: E402
from briefings import Team  # noqa: E402


def counted(row, team):
    """How long a team waits: the places of the row from its coming until it is done in which somebody else has the turn."""
    last = max(i for i, x in enumerate(row) if x == team.name)
    wait = sum(1 for i in range(team.comes, last) if row[i] != team.name)
    assert wait == DESK.waiting(row, team) and row.count(team.name) == team.needs
    return wait


def plain(x):
    return int(x) if x == int(x) else x


def quotient(a, b, places):
    """a / b, which must come out with at most this many decimals."""
    q = round(a / b, places)
    assert abs(q * b - a) < 1e-9, (a, b)
    return plain(q)


# ---------- question 1 ----------
def line(spec):
    letters = 'abcdefgh'
    flocks = [Team(letters[i], needs, 0, 1, 1) for i, (_, needs) in enumerate(spec['line'])]
    row = DESK.first_come(flocks)
    waits = [counted(row, t) for t in flocks]
    at = [name for name, _ in spec['line']].index(spec['moves'])
    others = flocks[:at] + flocks[at + 1:]
    anew = others + [flocks[at]] if spec['to'] == 'end' else [flocks[at]] + others
    new_row = DESK.first_come(anew)
    new_waits = [counted(new_row, t) for t in anew]
    return [[str(w) for w in waits], quotient(sum(waits), len(waits), 1), counted(new_row, flocks[at]), quotient(sum(new_waits), len(waits), 1)]


# ---------- question 2 ----------
def turns(spec):
    jobs = [Team(name, needs, 0, 1, 1) for name, needs in spec['jobs']]
    last = jobs[-1].name
    rows = [DESK.round_robin(jobs, s) for s in spec['slices']]
    first = [row.index(last) * 10 for row in rows]
    never = next(s for s in range(1, 100) if str(DESK.round_robin(jobs, s)) == str(DESK.first_come(jobs)) and s >= max(t.needs for t in jobs))
    assert not any(t.needs > never for t in jobs) and any(t.needs > never - 1 for t in jobs)
    return [{'text': [str(rows[0])]}, {'text': [str(rows[1])]}, *first, *[DESK.changes(row) for row in rows], never * 10]


# ---------- question 3 ----------
def cost(spec):
    climbers, walk = [Team(name, needs, 0, 1, 1) for name, needs in spec['jobs']], spec['change']
    last = climbers[-1].name
    row = DESK.round_robin(climbers, spec['turn'], walk=walk)
    ones = DESK.round_robin(climbers, 1, walk=walk)
    text = str(row)
    assert ones.count(DESK.WALK) == walk * DESK.changes(ones)
    return [{'text': [text.replace(DESK.WALK, dot) for dot in '.*-_']}, len(row), row.count(DESK.WALK), len(DESK.first_come(climbers, walk=walk)),
            ones.count(DESK.WALK), ones.index(last), row.index(last)]


# ---------- question 4 ----------
def number(spec):
    calls = [Team(name, needs, comes, no, 1) for name, needs, comes, no in spec['calls']]
    of = {t.name: t for t in calls}
    evening, free = DESK.by_number(calls), DESK.by_number(calls, cut=True)
    wish = [t._replace(number=0) if t.name == spec['other'] else t for t in calls]
    asked = DESK.by_number(wish)
    for row in (evening, free, asked):        # no gap, and nobody calls just as a job ends
        assert DESK.IDLE not in row and not {t.comes for t in calls if t.comes} & {DESK.done(row, t.name) for t in calls}
    late, other, left = (of[spec[k]] for k in ('late', 'other', 'left'))
    assert free[late.comes - 1] == left.name and free[late.comes] == late.name, 'the job that is left for the urgent call'
    return [{'text': [str(evening)]}, counted(evening, late) * 10, counted(evening, other) * 10, counted(asked, other) * 10,
            {'text': [str(free)]}, DESK.done(free, left.name) * 10, counted(free, left) * 10]


# ---------- question 5 ----------
def age(spec):
    each, report = spec['each'], Team('R', spec['needs'], 0, spec['number'], 1)

    def storm(until):
        """One request every `each` ms, the last one at `until`. The first one stands before the report."""
        return [Team(('q', i), each, i * each, 1, 1) for i in range(until // each + 1)]

    early = storm(spec['after'])
    row = DESK.by_number(early[:1] + [report] + early[1:])[:spec['after']]
    requests = sum(1 for x in row if x != 'R')
    some = storm(spec['looks'][-1] * 4)
    helped = DESK.by_number(some[:1] + [report] + some[1:], age=spec['age'])
    all_of_them = storm(spec['last'])
    alone = DESK.by_number(all_of_them[:1] + [report] + all_of_them[1:])
    fair = DESK.round_robin(some[:1] + [report] + some[1:], each)
    return [requests, row.count('R'), [str(DESK.number_now(report, t, spec['age'])) for t in spec['looks']], helped.index('R'), alone.index('R'), fair.index('R')]


# ---------- question 6 ----------
def rule(spec):
    jobs = [Team(name, needs, 0, no, 1) for name, needs, no in spec['jobs']]
    by_rule = {'first come, first served': str(DESK.first_come(jobs)), 'the smallest number is next': str(DESK.by_number(jobs))}
    for s in (1, 2, 3, 4):
        by_rule[f'round robin, slices of {s} ms'] = str(DESK.round_robin(jobs, s))
    answers = []
    for log in spec['logs']:
        fits = [name for name, row in by_rule.items() if row == log]
        assert len(fits) == 1, 'one rule for each log'
        answers += fits
    order = sorted(spec['fourth'], key=spec['fourth'].index)
    numbers = [list(dict.fromkeys(order)).index(t.name) + 1 for t in jobs]
    assert str(DESK.by_number([t._replace(number=n) for t, n in zip(jobs, numbers)])) == spec['fourth']
    return answers + [[str(n) for n in numbers]]


# ---------- question 7 ----------
# Who notices? The person with the camera sees or hears the one sort at once. The other sort works through many files, or for later
AT_ONCE = {'move to the next line of the menu', 'put a frame round the smile that it finds', 'switch the flash on at the right moment', 'show the seconds while a clip is filmed',
           'make the screen brighter in the sun', 'stop the clip when the button is pressed again', 'turn the picture when the camera is turned'}
IN_ITS_TIME = {'look for blurred photos in the whole album', 'write a second copy of every photo', 'count the photos of the last year', 'send the album to a computer at home', 'look for an update',
               'make a film from 200 photos', 'search the card for damaged files'}


def lines(spec):
    jobs = [Team(name, needs, comes, 1, queue) for name, needs, comes, queue in spec['jobs']]
    of = {t.name: t for t in jobs}
    row = DESK.two_queues(jobs, 1)
    moved = DESK.two_queues([t._replace(queue=3 - t.queue) if t.name == spec['moves'] else t for t in jobs], 1)
    for t in jobs:                            # a picture that is taken later finds queue 1 empty
        if t.comes:
            assert of[row[t.comes - 1]].queue == 2 and row[t.comes] == t.name and moved[t.comes] == t.name
    assert DESK.IDLE not in row and len(set(spec['works'])) == 4 and not AT_ONCE & IN_ITS_TIME
    queues = ['queue 1' if w in AT_ONCE else 'queue 2' if w in IN_ITS_TIME else None for w in spec['works']]
    return [{'text': [str(row)]}, *[counted(row, of[name]) * 10 for name in spec['waits']], counted(moved, of[spec['moves']]) * 10, *queues]


# ---------- question 9 ----------
def slice_(spec):
    """Two rounds are played, slice by slice, and the time between two slices of the last person is added up."""
    def wait(users, length, switch=0):
        now, ends = 0, None
        for turn in range(2 * users):
            if turn: now += switch
            if turn % users == users - 1:
                if ends is not None: return now - ends
                ends = now + length
            now += length

    users, switch, promise = spec['users'], spec['switch'], spec['promise']
    waits = [wait(users, s) for s in spec['slices']]
    assert waits == [DESK.longest_wait(users - 1, s) for s in spec['slices']]
    shares = [quotient(100 * switch, s + switch, 0) for s in spec['slices']]
    assert all(abs(DESK.lost(s, switch) * 100 - p) < 1e-9 for s, p in zip(spec['slices'], shares))
    keeps = [s for s, w in zip(spec['slices'], waits) if w <= promise]
    best = max(keeps)
    assert wait(users, best, switch) <= promise, 'the promise is also kept with the switches'
    most = next(n for n in range(users, 2000) if wait(n + 1, best) > promise)
    return [*waits, *shares, best, most, quotient(1000 * switch, best + switch, 0)]


KINDS = {'A1.3.3/line': line, 'A1.3.3/turns': turns, 'A1.3.3/cost': cost, 'A1.3.3/number': number, 'A1.3.3/age': age, 'A1.3.3/rule': rule,
         'A1.3.3/lines': lines, 'A1.3.3/slice': slice_}
