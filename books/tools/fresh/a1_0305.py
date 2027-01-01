"""The answers to the fresh questions of flat A1.3.5 (site/fresh/a1-0305.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Hands, rings and lists come from code/banner_table.py, the model of the flat's
own pages. The scenes and the rules are in words, so what each of them says is written down here once more as facts."""
import itertools
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import banner_table as HANDS  # noqa: E402


# ---------- question 1 ----------
def order(spec):
    answers = []
    for p, q in spec['days']:
        wants = {'P': tuple(p), 'Q': tuple(q)}
        state, waits = HANDS.play(wants, spec['turns'])
        for things in HANDS.has(wants, state).values():
            answers.append('nothing' if not things else 'both things' if len(things) == 2 else 'only the ' + things[0])
        answers.append('nobody' if not waits else 'both of them' if len(waits) == 2 else '{}, for the {}'.format(*next(iter(waits.items()))))
        clean = {len(HANDS.done(wants, s)) for s in HANDS.ends(wants, state)}
        assert len(clean) == 1, 'the later turns change nothing'
        answers.append(clean.pop())
    return answers


# ---------- question 2 ----------
# who has what and who waits for what, as in a list; and, as the last word, whether others are served before the one who waits again and again
MOVES, PASSED = False, True
SCENES = {
    'pump': ([('1', ['pump'], None), ('2', [], 'pump'), ('3', [], 'pump')], MOVES), 'sounds': ([('first', ['speaker'], None), ('second', [], 'speaker')], MOVES),
    'trolley': ([('1', ['trolley'], None), ('2', [], 'trolley'), ('3', [], 'trolley')], MOVES), 'log': ([('one', ['log'], None), ('other', [], 'log')], MOVES),
    'plotter': ([('first', ['plotter'], None), ('second', [], 'plotter')], MOVES), 'packets': ([('1', ['card'], None), ('2', [], 'card'), ('3', [], 'card')], MOVES),
    'needle': ([('sews', ['needle'], None), ('waits', [], 'needle')], MOVES), 'tap': ([('front', ['tap'], None), ('line', [], 'tap')], MOVES),
    'core': ([('urgent', ['core'], None), ('low', [], 'core')], PASSED), 'ferry': ([('booked', ['deck'], None), ('van', [], 'deck')], PASSED),
    'violins': ([('short', ['bench'], None), ('bass', [], 'bench')], PASSED), 'disk': ([('near', ['head'], None), ('edge', [], 'head')], PASSED),
    'oven': ([('large', ['oven'], None), ('loaf', [], 'oven')], PASSED), 'translator': ([('paid', ['translator'], None), ('free', [], 'translator')], PASSED),
    'telescope': ([('flash', ['telescope'], None), ('moon', [], 'telescope')], PASSED), 'tow': ([('season', ['rope'], None), ('single', [], 'rope')], PASSED),
    'tractors': ([('east', ['east half'], 'west half'), ('west', ['west half'], 'east half')], MOVES), 'prices': ([('A', ['customers'], 'prices'), ('B', ['prices'], 'customers')], MOVES),
    'brush': ([('1', ['brush'], 'paint'), ('2', ['paint'], 'brush')], MOVES), 'scores': ([('1', ['a'], 'b'), ('2', ['b'], 'c'), ('3', ['c'], 'a')], MOVES),
    'game': ([('1', ['map'], 'players'), ('2', ['players'], 'map')], MOVES), 'stamp': ([('seller', ['stamp'], 'money'), ('buyer', ['money'], 'stamp')], MOVES),
    'backup': ([('backup', ['disk'], 'database'), ('database', ['database'], 'disk')], MOVES), 'messages': ([('1', ['message 1'], 'message 2'), ('2', ['message 2'], 'message 1')], MOVES),
}


def wait(spec):
    def kind(rows, passed):
        fate = HANDS.fate(rows)
        if 'ring' in fate.values():
            assert not passed
            return 'deadlock'
        assert 'goes on' in fate.values()     # the thing comes back. But does the one who waits get it?
        return 'starvation' if passed else 'contention'
    assert len(set(spec['scenes'])) == 4
    return [kind(*SCENES[s]) for s in spec['scenes']]


# ---------- question 3 ----------
def three(spec):
    names = 'KLMN'
    wants = {n: tuple(w) for n, w in zip(names, spec['wants'])}
    hopeless = set()
    for turns in itertools.permutations(names, 3):
        state, _ = HANDS.play(wants, turns)
        if all(not HANDS.done(wants, s) for s in HANDS.ends(wants, state)):
            hopeless.add(frozenset(turns))
    assert len(hopeless) == 1, 'one way to get everybody stuck'
    trio = sorted(hopeless.pop())
    state, waits = HANDS.play(wants, trio + list(names) * 2)
    holder = {t: n for n, things in HANDS.has(wants, state).items() for t in things}
    assert set(waits) == set(names)

    def after(change):
        if change.startswith('only group '):
            return {n: w[::-1] if n == change[11] else w for n, w in wants.items()}
        return {'all four groups turn their orders round': {n: w[::-1] for n, w in wants.items()},
                'every group first takes the thing that comes first in the alphabet': {n: tuple(sorted(w)) for n, w in wants.items()}}[change]
    can = ['yes, with some orders of the turns' if HANDS.stuck(after(c)) else 'no, with no order of the turns' for c in spec['changes']]
    return [{'set': trio}, *[holder[waits[n]] for n in names], *can]


# ---------- question 4 ----------
def plan(spec):
    """Both plans, ms by ms: what the core does, and which answers are on their way."""
    ask, answers = spec['ask'], spec['answers']

    def run(one_at_a_time):
        begins, there, now, idle, open_, left, busy = [], {}, 0, 0, {}, [n for n, _ in answers], 0
        takes = dict(answers)
        while len(there) < len(answers):
            for n in [n for n, at in open_.items() if at == now]:
                there[n] = now
                del open_[n]
            if len(there) == len(answers):
                break
            if not busy and left and not (one_at_a_time and open_):
                begins.append(now)
                busy, name = ask, left.pop(0)
            if busy:
                busy -= 1
                if not busy:
                    open_[name] = now + 1 + takes[name]
            else:
                idle += 1
            now += 1
        return begins, there, now, idle

    begins, there, end, idle = run(False)
    _, _, end_a, idle_a = run(True)
    last = [n for n, at in there.items() if at == end]
    assert len(last) == 1
    return [[str(x) for x in begins], [str(there[n]) for n, _ in answers], last[0], end, end_a, idle_a, idle]


# ---------- question 5 ----------
# what each rule allows or does: 'together' (several use it at once, or each has one of its own), 'at once' (nobody has one thing and waits for another),
# 'taken' (a thing can be taken from the one who has it), 'in order' (everybody takes the things in one order)
RULES = {**dict.fromkeys(('pricelist', 'lamp', 'settings', 'speaker', 'wallmap', 'lyrics'), 'together'),
         **dict.fromkeys(('pipe', 'names', 'secondtool', 'oars', 'memory', 'tables'), 'at once'),
         **dict.fromkeys(('fiveseconds', 'cutter', 'urgent', 'swap', 'glue', 'rollback'), 'taken'),
         **dict.fromkeys(('alphabet', 'numbers', 'saw', 'customers', 'scale', 'floors'), 'in order')}
BREAKS = {'together': 'mutual exclusion', 'at once': 'hold and wait', 'taken': 'no pre-emption', 'in order': 'circular wait'}


def cards(spec):
    assert len(set(spec['rules'])) == 4
    return [BREAKS[RULES[r]] for r in spec['rules']]


# ---------- question 7 ----------
def list_(spec):
    rows = [tuple(r) for r in spec['rows']]
    after, ring, fate = HANDS.behind(rows), HANDS.ring(rows), HANDS.fate(rows)
    behind, later = ([n for n, f in fate.items() if f == what] for what in ('behind', 'goes on'))
    assert len(ring) > 1 and len(behind) == len(later) == 1 and sum(len(things) for _, things, _ in rows) == len({t for _, things, _ in rows for t in things})

    def all_go_on(name):
        return 'yes' if not {'ring', 'behind'} & set(HANDS.fate(HANDS.without(rows, name)).values()) else 'no'
    return [*[after[p] for p in spec['asked']], {'set': sorted(ring)}, behind[0], later[0], *[all_go_on(p) for p in spec['ended']]]


# ---------- question 9 ----------
def steps(spec):
    def runs(p, q):
        """Every order in which the steps of P and Q can follow one another."""
        places = range(len(p) + len(q))
        return [''.join('P' if i in at else 'Q' for i in places) for at in itertools.combinations(places, len(p))]

    def stuck(p, q, run):
        """Plays one run. Each process has a list of things to do, and it stops at a lock that the other one has."""
        todo, locks, due = {'P': [], 'Q': []}, {}, {'P': list(p), 'Q': list(q)}
        for who in run:
            todo[who] += due[who].pop(0)
            moved = True
            while moved:
                moved = False
                for name in 'PQ':
                    while todo[name]:
                        act, file = todo[name][0][0], todo[name][0][1:]
                        if act == '+' and locks.get(file, name) != name:
                            break
                        if act == '+': locks[file] = name
                        else: assert locks.pop(file) == name
                        todo[name].pop(0)
                        moved = True
        return bool(todo['P'] or todo['Q'])

    def first(steps_):
        return next(x[1:] for s in steps_ for x in s)

    def turned(steps_):
        names = {'customers': 'sails', 'sails': 'customers'}
        return [[x[0] + names[x[1:]] for x in s] for s in steps_]

    def sooner(steps_):
        a = first(steps_)
        b = {'customers': 'sails', 'sails': 'customers'}[a]
        return [['+' + a, '-' + a], ['+' + b, '-' + b]]

    p, q = spec['p'], spec['q']
    every = runs(p, q)
    assert set(spec['runs']) <= set(every) and len(set(spec['runs'])) == 4
    after = {'only P turns its order round': (turned(p), q), 'only Q turns its order round': (p, turned(q)), 'both turn their orders round': (turned(p), turned(q)),
             'Q unlocks its first file before it asks for the second one': (p, sooner(q)), 'P unlocks its first file before it asks for the second one': (sooner(p), q)}

    def how_often(change):
        a, b = after[change]
        orders = runs(a, b)
        bad = sum(stuck(a, b, run) for run in orders)
        return 'in no order of the steps' if not bad else 'in every order of the steps' if bad == len(orders) else 'in some orders, but not in all'
    return [*['a deadlock' if stuck(p, q, run) else 'both finish' for run in spec['runs']], sum(stuck(p, q, run) for run in every), *[how_often(c) for c in spec['changes']]]


KINDS = {'A1.3.5/order': order, 'A1.3.5/wait': wait, 'A1.3.5/three': three, 'A1.3.5/plan': plan, 'A1.3.5/cards': cards, 'A1.3.5/list': list_, 'A1.3.5/steps': steps}
