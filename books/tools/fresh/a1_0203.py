"""The answers to the fresh questions of unit A1.2.3, worked out again with code/logic_model.py, the model of gates, truth tables
and circuits that the unit's pages were made from. The script knows which gate it put into a question. Here the gate is
looked for: every kind is tried against what the question says, in all the cases that can happen, and exactly one may fit.
Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py)."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import logic_model as LOGIC

TWO = [k for k in LOGIC.WORDS if k != 'NOT']          # the kinds of gate with two inputs


def only(found):
    found = list(found)
    assert len(found) == 1, found
    return found[0]


def column(kind):
    return LOGIC.column((kind, 'A', 'B'), 'AB')


def digits(values):
    return [str(v) for v in values]


def twins(spec):
    a, b = (column(k) for k in spec['two'])
    tell = [row for row, (x, y) in enumerate(zip(a, b)) if x != y]
    fit = [k for k in spec['two'] if LOGIC.gate(k, spec['test']) == spec['out']]
    assert fit
    return [digits(a), digits(b), len(tell), 'the ' + fit[0] if len(fit) == 1 else 'either one']


def moved(spec):
    c, kind = spec['circuit'], spec['gate']
    assert [g[0] for g in c['g'].values()].count(kind) == 1 and all(g[0] in ('NOT', kind) for g in c['g'].values())
    built = [LOGIC.run(c, env)['Q'] for env in LOGIC.rows(c['in'])]
    plan = LOGIC.column(('NOT', (kind, *c['in'])), c['in'])
    like = [k for k in TWO if column(k) == built]
    assert len(like) <= 1
    return [digits(plan), digits(built), sum(x != y for x, y in zip(plan, built)), like[0] if like else 'none']


def chip(spec):
    a, b = spec['inputs']
    tried = [(x, y) for x, y, _ in spec['tests']]
    fit = [k for k in TWO if all(LOGIC.gate(k, [x, y]) == out for x, y, out in spec['tests'])]
    left = [row for row in [(0, 0), (0, 1), (1, 0), (1, 1)] if row not in tried]
    settles = [row for row in left if len({LOGIC.gate(k, list(row)) for k in fit}) == len(fit)]   # a different output for each kind that fits
    assert len(left) == 2 and fit
    if len(fit) == 1:
        say = 'none, it is clear now'
    elif len(settles) == 1:
        say = f'{a} = {settles[0][0]}, {b} = {settles[0][1]}'
    else:
        say = 'either of these two' if settles else 'neither of them alone'
    return [{'set': fit}, say]


# how many of the two are in the state that the sentence speaks of
COUNT = {'both': {2}, 'some': {1, 2}, 'one': {1}, 'none': {0}, 'most': {0, 1}, 'same': {0, 2}}


def rule(spec):
    out = []
    for lamp, state, how in spec['lamps']:
        said = 1 if state == spec['ones'] else 0
        wanted = [int(sum(v == said for v in env.values()) in COUNT[how]) for env in LOGIC.rows(spec['inputs'])]
        only(k for k in TWO if column(k) == wanted)         # one gate can do it
        out.append({'rule': wanted, 'vars': spec['inputs'], 'most': 1})
    return out


def tick(spec):
    gate = [LOGIC.gate(spec['gate'], [a, b]) for a, b in zip(spec['a'], spec['b'])]
    phone = []
    for moment, now in enumerate(gate, 1):
        phone.append(now if moment in spec['asks'] else phone[-1])
    return [digits(gate), digits(phone), sum(x != y for x, y in zip(gate, phone))]


def sense(spec):
    def right(a_open, b_open):
        return int(a_open or b_open) if spec['rule'] == 'alarm' else int(not a_open and not b_open)
    real = [(a, b) for a in (False, True) for b in (False, True)]
    kinds, outs, safe = [], [], []
    for shut in spec['shut']:
        def sent(is_open):
            return 1 - shut if is_open else shut
        kind = only(k for k in TWO if all(LOGIC.gate(k, [sent(a), sent(b)]) == right(a, b) for a, b in real))

        def q(a_open, b_open):
            line = {'A': sent(a_open), 'B': sent(b_open)}
            line[spec['broken']] = spec['reads']
            return LOGIC.gate(kind, [line['A'], line['B']])
        kinds.append(kind)
        outs.append(q(spec['broken'] == 'A', spec['broken'] == 'B'))
        safe.append(all(q(a, b) == right(a, b) for a, b in real if a or b))       # with something open, it never lets the machine start, and never stays silent
    return kinds + outs + [only(name for name, ok in zip(('the first maker', 'the second maker'), safe) if ok)]


def call(spec):
    def after(old, c, off):
        n = 1 - off
        return LOGIC.gate('AND', [LOGIC.gate('OR', [c, old]), n]) if spec['first'] == 'OR' else LOGIC.gate('OR', [LOGIC.gate('AND', [old, n]), c])
    lamp, old = [], 0
    for c, off in zip(spec['call'], spec['off']):
        old = after(old, c, off)
        lamp.append(old)
    both = {after(old, 1, 1) for old in (0, 1)}
    return [digits(lamp), sum(x and not c for x, c in zip(lamp, spec['call'])), {1: 'lit', 0: 'dark'}[only(both)]]


def fitted(spec):
    state, how = spec['lamp']
    said = {'runs': 1, 'stands still': 0}[state]
    wanted = [int(sum(v == said for v in env.values()) in COUNT[how]) for env in LOGIC.rows('FG')]
    at = {'neither fan runs': 0, 'only G runs': 1, 'only F runs': 2, 'both fans run': 3}
    now = [1 - v if row in [at[w] for w in spec['wrong']] else v for row, v in enumerate(wanted)]
    return [digits(wanted), only(k for k in TWO if column(k) == wanted), digits(now), only(k for k in TWO if column(k) == now)]


KINDS = {'A1.2.3/twins': twins, 'A1.2.3/moved': moved, 'A1.2.3/chip': chip, 'A1.2.3/rule': rule, 'A1.2.3/tick': tick,
         'A1.2.3/sense': sense, 'A1.2.3/call': call, 'A1.2.3/fitted': fitted}
