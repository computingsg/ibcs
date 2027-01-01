"""The answers to the fresh questions of unit A1.2.5, worked out again with code/logic_model.py, the model of circuits that the
unit's pages were made from. The script of the page knows which wire, which gate and which sentence it put into a question. Here
they are looked for: a circuit is run in every case, a new gate is built into each wire in turn, the path through a circuit is
walked gate by gate, and the fewest gates are found by building every circuit that is small enough. Nothing here reads the
script. Each function gets the spec of a question and returns what each blank holds, in the order of the blanks (see
tools/fresh_answers.py)."""
import functools
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import logic_model as LOGIC


def only(found):
    found = list(found)
    assert len(found) == 1, found
    return found[0]


def digits(values):
    return [str(v) for v in values]


def code(values):
    return {'text': [''.join(digits(values))]}


def typed(values, inputs, most=None, kinds=None):
    """A rule with this column. most: with so many gates at most. kinds: made of these gates only."""
    return {'rule': list(values), 'vars': inputs, **({} if most is None else {'most': most}), **({} if kinds is None else {'only': kinds})}


def three(g, last='3'):
    return {'in': ['A', 'B', 'C'], 'g': g, 'out': {'Q': last}}


def outputs(c, **faults):
    return [LOGIC.run(c, env, **faults)['Q'] for env in LOGIC.rows(c['in'])]


@functools.lru_cache(None)
def fewest(inputs, kinds):
    return LOGIC.fewest_gates(inputs, kinds)


def marble(spec):
    c, now, seen = three(spec['g']), dict(zip('ABC', spec['start'])), []
    for flap in spec['marbles']:
        now = {**now, flap: 0 if now[flap] else 1}
        wires = LOGIC.run(c, now)
        seen.append(code([wires['1'], wires['2'], wires['Q']]))
    at, held = spec['stuck']
    left = {LOGIC.run(c, env)['Q'] for env in LOGIC.rows('ABC') if env[at] == held}
    return seen + ['yes' if left == {0, 1} else 'no']


def crease(spec):
    both = [outputs({'in': list(spec['inputs']), 'g': g, 'out': {'Q': '2'}}) for g in spec['readings']]
    out = []
    for col in both:
        out += [typed(col, spec['inputs']), digits(col)]
    gates = fewest('AB', LOGIC.WORDS)[tuple(both[spec['ask'] - 1])][0]
    names = [f"{spec['inputs']} = {a}{b}" for a, b in ((0, 0), (0, 1), (1, 0), (1, 1))]
    test = only(t for t in spec['tests'] if len({col[names.index(t)] for col in both}) == 2)
    built = only(no for no, col in enumerate(both, 1) if col[names.index(test)] == spec['heard'])
    return out + [test, f'reading {built}', gates]


def bench(spec):
    c = three(spec['g'])
    good, x, y = outputs(c), outputs(c, stuck={'1': spec['x']}), outputs(c, stuck={'2': spec['y']})
    test = dict(zip('ABC', spec['test']))
    fits = {name: LOGIC.run(c, test, **faults)['Q'] == spec['out'] for name, faults in (('good', {}), ('bad', {'stuck': {'1': spec['x']}}))}
    assert any(fits.values())
    say = 'it cannot tell' if all(fits.values()) else 'X is not stuck' if fits['good'] else 'X is stuck'
    return [digits(good), digits(x), len(LOGIC.caught_by(c, stuck={'1': spec['x']})), digits(y), len(LOGIC.caught_by(c, stuck={'2': spec['y']})), say]


def newgate(spec):
    """Builds the new gate into each wire, one after the other, and looks at what is left of the rule."""
    old = {'1': [spec['old'], 'A', 'B'], '2': [spec['old'], '1', 'C']}
    left = {}
    for place, wire in (('A', 'A'), ('B', 'B'), ('X', '1'), ('C', 'C'), ('Q', '2')):
        g = {n: [kind, *('3' if s == wire else s for s in src)] for n, (kind, *src) in old.items()}
        c = {'in': list('ABCM'), 'g': {**g, '3': [spec['add'], wire, 'M']}, 'out': {'Q': '3' if wire == '2' else '2'}}
        left[place] = [LOGIC.run(c, {**env, 'M': spec['held']})['Q'] for env in LOGIC.rows('ABC')]
        now = [LOGIC.run(c, {**env, 'M': 1 - spec['held']})['Q'] for env in LOGIC.rows('ABC')]
        assert now == outputs(three(old, '2'))                   # with the button up, nothing has changed
    join = {'AND': all, 'OR': any}[spec['old']]
    out = []
    for wish in spec['wishes']:
        wanted = [int(join(env[v] for v in wish)) for env in LOGIC.rows('ABC')]     # no input at all: and is always 1, or is always 0
        out.append(only(p for p, col in left.items() if col == wanted))
    col = left[spec['then']]
    return out + [typed(col, 'ABC', fewest('ABC', ('NOT', 'AND', 'OR'))[tuple(col)][0])]


def longest(n, pairs):
    """The time of the last result, in gates: each result is ready one gate after the later one of the two that it is made of."""
    ready = [1] * n                                              # one XNOR for each pair of bits
    while len(ready) > 1:
        if pairs:
            ready = [max(a, b) + 1 for a, b in zip(ready[::2], ready[1::2])]
        else:
            ready = [max(ready[0], ready[1]) + 1] + ready[2:]
    return ready[0]


def vault(spec):
    n, ps = spec['bits'], spec['ps']
    one, two = longest(n, False), longest(n, True)
    return [one, one * ps, two, two * ps, longest(2 * n, False) - one, longest(2 * n, True) - two]


def hatches(spec):
    """From the sentence: how many of the two are shut, and how that is joined with K."""
    def lamp(env):
        shut = [env['V'], env['W']].count(0)
        two = shut == 2 if spec['shut'] == 'both' else shut >= 1
        return int(two and env['K'] == 1 if spec['join'] == 'and' else two or env['K'] == 1)
    col, basic = [lamp(env) for env in LOGIC.rows('KVW')], ('NOT', 'AND', 'OR')
    assert fewest('KVW', basic)[tuple(col)][0] == 3 and fewest('KVW', LOGIC.WORDS)[tuple(col)][0] == 2
    return [spec['join'].upper(), typed(col, 'KVW', None, list(basic)), 'on' if lamp(dict(zip('KVW', spec['now']))) else 'off',
            typed(col, 'KVW', 3, list(basic)), typed(col, 'KVW', 2)]


def lid(spec):
    c, (a, b) = {'in': list(spec['vars']), 'g': spec['g'], 'out': spec['out']}, spec['says']
    seen = [(env, LOGIC.run(c, env)) for env in LOGIC.rows(spec['vars'])]

    def sentence(lamp):
        on = [(env[a[0]], env[b[0]]) for env, w in seen if w[lamp]]
        assert all(env['S'] for env, w in seen if w[lamp])
        first, second = {x for x, _ in on}, {y for _, y in on}
        assert len(on) == len(first) * len(second)
        says = [thing[1] if values == {1} else thing[2] for thing, values in ((a, first), (b, second)) if len(values) == 1]
        return ' and '.join(says) + (', and the other thing does not matter' if len(says) == 1 else '')
    dark = only(env for env, w in seen if env['S'] and not w['R'] and not w['G'])
    new = [1 if env == dark else w['G'] for env, w in seen]
    assert new == [int(env['S'] and not w['R']) for env, w in seen]
    return [sentence('R'), sentence('G'), code(dark.values()), typed(new, spec['vars'])]


KINDS = {'A1.2.5/marble': marble, 'A1.2.5/crease': crease, 'A1.2.5/bench': bench, 'A1.2.5/newgate': newgate, 'A1.2.5/vault': vault,
         'A1.2.5/hatches': hatches, 'A1.2.5/lid': lid}
