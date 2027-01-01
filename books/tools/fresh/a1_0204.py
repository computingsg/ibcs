"""The answers to the fresh questions of unit A1.2.4, worked out again with code/logic_model.py, the model of truth tables, maps
and laws that the unit's pages were made from. The script starts from the rule, the group or the law that it chose. Here they
are looked for: a rule is read from its words, a group gives its term, and every law is tried on every step, and exactly one
may fit. Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the
order of the blanks (see tools/fresh_answers.py)."""
import sys
from collections import Counter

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


def typed(values, inputs, most=None):
    """A rule with this column. most: with so many gates at most; None takes every rule that gives the column."""
    return {'rule': list(values), 'vars': inputs, **({} if most is None else {'most': most})}


def rows_of_map(inputs, values, side):
    """The rows of the Karnaugh map, each in the order of its labels."""
    return [[cell[1] for cell in row] for row in LOGIC.kmap(inputs, [r for r, v in enumerate(values) if v], side)['cells']]


def bracket(spec):
    said = LOGIC.read(' '.join(spec['message']), spec['vars'])        # the reader of the model goes by precedence
    one, two = (LOGIC.column(LOGIC.read(x, spec['vars']), spec['vars']) for x in spec['readings'])
    fit = [no for no, x in enumerate(spec['readings'], 1) if LOGIC.read(x, spec['vars']) == said]
    assert [no for no, c in enumerate((one, two), 1) if c == LOGIC.column(said, spec['vars'])] == fit
    return [digits(one), digits(two), sum(x != y for x, y in zip(one, two)), f'reading {only(fit)}' if fit else 'neither one']


def rows(spec):
    rule = LOGIC.read(spec['rule'], spec['vars'])

    def right(case):
        return LOGIC.value(rule, dict(zip(spec['vars'], case)))
    often = Counter(tuple(row[:3]) for row in spec['rows'])
    twice = only(case for case, n in often.items() if n == 2)
    gone = only(tuple(env.values()) for env in LOGIC.rows(spec['vars']) if tuple(env.values()) not in often)
    assert all(row[3] == right(row[:3]) for row in spec['rows'] if tuple(row[:3]) != twice)
    assert {row[3] for row in spec['rows'] if tuple(row[:3]) == twice} == {0, 1}
    n = spec['buttons']
    after = int(''.join(digits(spec['before'])), 2) + 1
    return [code(twice), right(twice), code(gone), right(gone), len(LOGIC.rows('ABCDEF'[:n])), code(format(after, f'0{n}b'))]


def drawer(spec):
    c = spec['circuit']
    wires = [LOGIC.run(c, env) for env in LOGIC.rows(c['in'])]
    out = [w['Q'] for w in wires]
    free = only(v for v in c['in'] if v not in dict(spec['stuck']))
    still = {w[free]: w['Q'] for w in wires if all(w[v] == b for v, b in spec['stuck'])}
    way = {(0, 1): f'opens only with {free} up', (1, 0): f'opens only with {free} down', (1, 1): 'is open in any case', (0, 0): 'stays shut in any case'}
    return [digits(w['1'] for w in wires), digits(w['2'] for w in wires), digits(out), typed(out, 'ABC', len(c['g'])), way[still[0], still[1]]]


# the lamp on the scoreboard, by the number of white lights
LAMP = {'GOOD LIFT': lambda white: white >= 2, 'NO LIFT': lambda white: 3 - white >= 2, 'ALL AGREE': lambda white: white in (0, 3),
        'NOT ALL AGREE': lambda white: 0 < white < 3}


def lights(spec):
    def lamp(env):
        return int(LAMP[spec['lamp']](sum(v == spec['white'] for v in env.values())))
    out = [lamp(env) for env in LOGIC.rows('ABC')]
    short = {LOGIC.gates(x) for x in LOGIC.simplest('ABC', [r for r, v in enumerate(out) if v])}
    free = only(v for v in 'ABC' if v not in dict(spec['known']))
    left = [lamp({**dict(spec['known']), free: b}) for b in (0, 1)]
    return [digits(row) for row in rows_of_map('ABC', out, 1)] + [typed(out, 'ABC', only(short)), digits(left), 'not settled yet' if len(set(left)) == 2 else 'on in any case' if left[0] else 'off in any case']


SIX = {'absorption': 'absorption', 'distributive': 'distributive', 'idempotent': 'idempotent', 'identity': 'identity',
       'inverse': 'inverse (or complement)', 'null': 'null (or domination)'}


def search(spec):
    lines = [LOGIC.read(x, spec['vars']) for x in spec['lines']]
    out = LOGIC.column(lines[0], spec['vars'])
    lines.append(only(LOGIC.simplest(spec['vars'], [r for r, v in enumerate(out) if v])))
    assert all(LOGIC.column(x, spec['vars']) == out for x in lines)

    def law(x, y):
        return SIX[only(k for k in LOGIC.LAWS if LOGIC.normal(y) in LOGIC.one_law(x)[k] or LOGIC.normal(x) in LOGIC.one_law(y)[k])]
    if spec['tags']:
        found = dict(zip(spec['vars'], spec['tags']))[lines[3]]                   # the search is one tag
    else:
        found = sum(n for n, v in zip(spec['count'], out) if v)
        assert sum(spec['count']) == spec['total']
    return [law(x, y) for x, y in zip(lines, lines[1:])] + [typed(out, spec['vars'], LOGIC.gates(lines[3])), found]


def fourth(spec):
    rule, inputs = LOGIC.read(spec['old'], spec['vars']), spec['vars'] + spec['input']
    fixed = {'off': 0, 'on': 1}[spec['then']]
    old = LOGIC.column(rule, spec['vars'])
    new = [fixed if env[spec['input']] == spec['at'] else LOGIC.value(rule, env) for env in LOGIC.rows(inputs)]
    a, b, c, d = rows_of_map(inputs, new, 2)             # 00, 01, 11, 10
    return [typed(new, inputs), digits(a), digits(b), digits(c), digits(d), old.count(1), new.count(1)]


# what each rule asks of the facts in a row of the table, and what follows from it
RULES = {
    'dog': ('LBG', lambda kg, bag, guide: (kg < 10, bag, guide), lambda a, b, c: c or (a and b)),
    'music': ('SWP', lambda cm, kg, seat: (cm < 115, kg <= 8, seat), lambda a, b, c: c or (a and b)),
    'line': ('HYT', lambda cm, years, trainer: (cm >= 120, years >= 10, trainer), lambda a, b, c: a and (b or c)),
    'boat': ('APW', lambda years, permit, wind: (years >= 16, permit, wind > 30), lambda a, b, c: False if c else a or b),
    'cave': ('NGH', lambda people, guide, water: (people <= 12, guide, water > 40), lambda a, b, c: False if c else a and b)}


def limits(spec):
    inputs, asks, says = RULES[spec['rule']]
    out = [typed([int(says(*(bool(v) for v in env.values()))) for env in LOGIC.rows(inputs)], inputs)]
    for facts in spec['facts']:
        row = asks(*({'yes': True, 'no': False}[x] if x in ('yes', 'no') else int(x.split()[0]) for x in facts))
        out += [code(int(v) for v in row), int(says(*row))]
    return out


def ferry(spec):
    inputs, ones, groups = spec['vars'], set(spec['ones']), [set(g) for g in spec['groups']]
    assert set().union(*groups) == ones
    terms = [LOGIC.product(LOGIC.term_of(inputs, sorted(g)), inputs) for g in groups]
    spare = only(i for i, g in enumerate(groups) if g <= set().union(*(h for h in groups if h is not g)))
    short = only(LOGIC.simplest(inputs, ones))
    now = [(env, int(row in ones)) for row, env in enumerate(LOGIC.rows(inputs)) if env['S']]
    gets = [f'{v} {how}' for v in 'FB' for how, turn in (('as it is', 0), ('turned round', 1)) if all(q == env[v] ^ turn for env, q in now)]
    return [typed(LOGIC.column(t, inputs), inputs, LOGIC.gates(t)) for t in terms] + [f'group {spare + 1}', typed([int(r in ones) for r in range(8)], inputs, LOGIC.gates(short)), only(gets)]


KINDS = {'A1.2.4/bracket': bracket, 'A1.2.4/rows': rows, 'A1.2.4/drawer': drawer, 'A1.2.4/lights': lights, 'A1.2.4/search': search,
         'A1.2.4/fourth': fourth, 'A1.2.4/limits': limits, 'A1.2.4/ferry': ferry}
