"""The answers to the fresh questions of flat A1.1.3 (site/fresh/a1-0103.js), worked out again with code/teams.py.

Nothing here reads the script. Each function gets the spec of a question, lays out its job wristband by wristband (or its
game picture by picture), plays it on the clock of the model, and returns what each blank holds, in the order of the
blanks (see tools/fresh_answers.py)."""
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import teams  # noqa: E402

TEAMS = ['the champions', 'the eighty']


def first(champions, eighty):
    assert champions != eighty, 'nobody is first'
    return TEAMS[0] if champions < eighty else TEAMS[1]


def times(n, briefing):
    """One kind of stamp: the seconds of the champions, and those of the eighty."""
    job = teams.mixed(n, 1)
    return teams.done(teams.champions(job)), teams.done(teams.eighty(job, briefing)[0])


# ---------- question 2: another briefing, and then one thing changes ----------
def brief(spec):
    n, b, then = spec['wristbands'], spec['briefing'], spec['then']
    champions, eighty = times(n, b)
    ties = [x for x in range(0, champions + 1) if times(n, x)[1] == champions]
    assert len(ties) == 1
    if then == 'Now there are twice as many wristbands':
        later = times(2 * n, b)
    elif then == 'Now there are only half as many wristbands':
        assert n % 2 == 0
        later = times(n // 2, b)
    elif then == 'Now the eighty know the job already, and nobody briefs them':
        later = times(n, 0)
    else:
        k = int(re.fullmatch(r'Now the same wristbands come in (\d) equal boxes, and the eighty are briefed again before each box', then).group(1))
        assert n % k == 0
        later = champions, sum(times(n // k, b)[1] for _ in range(k))
    return [champions, eighty, first(champions, eighty), ties[0], later[0], later[1], first(*later)]


# ---------- question 3: several kinds of stamp in every round ----------
def kinds(spec):
    one_round = [stamp for stamp, children in spec['round'] for _ in range(children)]
    assert len(one_round) == teams.CHILDREN
    table, b = one_round * spec['rounds'], spec['briefing']
    ready, waiting = teams.eighty(table, b)
    calls = len(teams.eighty(one_round, b)[1])
    at = sorted(set(one_round)).index(spec['waits_at'])   # the model calls the kinds of a round in the order of the alphabet
    sorted_rounds, clock = 0, spec['sorting'] + b
    for stamp, _ in spec['round']:
        of_this = [s for s in table if s == stamp]
        done, whistles = teams.eighty(of_this, 0)
        sorted_rounds += len(whistles)
        clock += teams.done(done)
    ways = {'the champions': teams.done(teams.champions(table)), 'the eighty, mixed': teams.done(ready), 'the eighty, sorted': clock}
    best = [w for w in ways if ways[w] == min(ways.values())]
    assert len(best) == 1
    return [calls, waiting[at], teams.done(ready), sorted_rounds, clock, ways['the champions'], best[0]]


# ---------- question 4: what runs short, the time or the raisins ----------
def save(spec):
    seconds = times(spec['wristbands'], spec['briefing'])
    eaten = [teams.raisins(t, a) for t, a in zip(seconds, spec['raisins_a_second'])]

    def who(limit, needs):
        assert limit not in needs
        can = tuple(x < limit for x in needs)
        return {(True, True): 'both teams', (True, False): 'only the champions', (False, True): 'only the eighty', (False, False): 'neither team'}[can]
    return [seconds[0], eaten[0], seconds[1], eaten[1], who(spec['seconds_allowed'], seconds), who(spec['raisins_there'], eaten)]


# ---------- question 5: a group of cores takes one step at a time ----------
def ticks(numbers, none, some):
    """Plays one group: at every moment one step is called, and the cores whose next step it is take it. None = an idle core."""
    todo = [[] if x is None else [('none', i) for i in range(none)] if x == 0 else [('some', i) for i in range(some)] for x in numbers]
    clock = 0
    while any(todo):
        call = min(t[0] for t in todo if t)
        todo = [t[1:] if t and t[0] == call else t for t in todo]
        clock += 1
    return clock


def branch(spec):
    steps, groups = spec['steps'], spec['groups']
    assert len(groups) == 3 and all(len(g) == 8 for g in groups)

    def play(all_groups):
        return [ticks(g, steps['none'], steps['some']) for g in all_groups]
    now, slow = play(groups), []
    for g in range(3):
        for c in range(8):
            idle = [list(x) for x in groups]
            idle[g][c] = None
            if play(idle)[g] < now[g]:
                slow.append((g, c, play(idle)))
    assert len(slow) == 1, 'not exactly one core makes its group slower'
    g, c, later = slow[0]
    return [*now, 'ABC'[g], c + 1, later[g], max(now), max(later)]


# ---------- question 6: a new CPU, a new GPU, or both ----------
def part(spec):
    (old_cpu, new_cpu), (old_gpu, new_gpu), least = spec['cpu'], spec['gpu'], spec['at_least']

    def pace(cpu, gpu):
        p = teams.pictures_a_second(cpu, gpu)
        assert abs(p - round(p)) < 1e-6, p
        return round(p)
    now = pace(old_cpu, old_gpu)
    # the part that sets the pace is the one whose own speed matters: make each a little faster, and see
    matters = tuple(teams.pictures_a_second(c, g) > now + 0.01 for c, g in [(0.9 * old_cpu, old_gpu), (old_cpu, 0.9 * old_gpu)])
    by = {(True, False): 'the CPU', (False, True): 'the GPU', (False, False): 'both alike'}[matters]
    buys = {'a new CPU': pace(new_cpu, old_gpu), 'a new GPU': pace(old_cpu, new_gpu), 'both new parts': pace(new_cpu, new_gpu)}
    assert now < least and least not in buys.values() and min(buys['a new CPU'], buys['a new GPU']) < least
    enough = [b for b in buys if buys[b] >= least]
    return [by, now, *buys.values(), enough[0] if enough else 'more than both']


# ---------- question 7: a card with more room, or a card that reads faster ----------
def room(spec):
    model, card, own, ram = spec['model'], spec['card'], spec['card_speed'], spec['ram_speed']
    on_card = in_ram = 0
    for _ in range(model):        # one GB after the other finds its place
        if on_card < card:
            on_card += 1
        else:
            in_ram += 1

    def ms(gb, room_there, speed):
        t = 1000 * teams.one_word(gb, room_there, speed, ram, step=0.0005)
        assert abs(t - round(t)) < 1e-6, t
        return round(t)
    first, rest = ms(on_card, card, own), ms(in_ram, 0, own)
    assert first + rest == ms(model, card, own)
    p, q = ms(model, 2 * card, own), ms(model, card, 2 * own)
    assert p != q
    return [on_card, in_ram, first, rest, p, q, 'card P' if p < q else 'card Q']


KINDS = {'A1.1.3/brief': brief, 'A1.1.3/kinds': kinds, 'A1.1.3/save': save, 'A1.1.3/branch': branch, 'A1.1.3/part': part, 'A1.1.3/room': room}
