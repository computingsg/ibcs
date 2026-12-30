"""The answers to the fresh questions of site/fresh.js, worked out again from the printed code.

site/fresh.js makes each question from its number and takes its answers from site/sims.js. For each question it
also gives a "spec": the few facts that set the question, such as a corridor and a target. answers(spec) returns
what each blank of that question should hold, in the order of the blanks, and tools/check-site.js compares the
two. Nothing here reads fresh.js or sims.js. Every answer comes from running the lines that the pages print
(tools/printed.py), or the lines that the question itself shows.

A blank's answer is a number, the words of the right choice, a list of items, or one of:
    {"range": [lo, hi]}          any number from lo to hi is right
    {"runs": [[lo, hi], ...]}    any number in one of these runs is right. The last hi is None when there is no upper end
    {"counts": [c1, ..., c6]}    an expression in n is right if it gives these counts for n = 1 to 6
    {"own": {...}}               what the example row of the blank must give
"""
import functools
import itertools
import math
import random

import printed
from printed import G1, G2, G3, G4, G5

BIG_O = {'same': 'O(1)', 'add': 'O(log n)', 'double': 'O(n)', 'four': 'O(n²)'}
GROW = {'same': 'stay the same', 'add': 'go up by a fixed amount', 'double': 'double', 'four': 'grow 4 times'}
SMALL = (64, 128, 256, 512, 1024)      # for programs whose steps grow with the square of n
RECURSIVE = dict(lunch=(G4['py_lunch'], 'lunch'), wash=(G4['py_wash'], 'wash'))


def strs(items):
    return [str(x) for x in items]


def growth(steps, sizes=(1024, 2048, 4096, 8192, 16384)):
    """The doubling test: steps is a function of n. It is run on sizes that double, and the counts say how it grows."""
    counts = [steps(n) for n in sizes]
    if len(set(counts)) == 1:
        return 'same'
    ratios = [b / a for a, b in zip(counts, counts[1:])]
    if all(1.95 < r < 2.05 for r in ratios):
        return 'double'
    if all(3.9 < r < 4.1 for r in ratios):
        return 'four'
    gaps = [b - a for a, b in zip(counts, counts[1:])]
    assert all(r < 1.5 for r in ratios) and max(gaps) <= 2 * max(1, min(g for g in gaps if g) if any(gaps) else 1), counts
    return 'add'


# ----------------------------------------------------------------------------- B2.4.1
@functools.lru_cache(maxsize=None)
def every_pair(n):
    """The comparisons of the printed has_repeat on n different dishes."""
    run = printed.has_repeat([f'dish {i}' for i in range(n)])
    assert run['value'] is False
    return run['looks']


@functools.lru_cache(maxsize=None)
def whole_list(n):
    """The comparisons of the printed count_dish on n dishes."""
    return printed.count_dish([f'dish {i}' for i in range(n)], 'dish 0')['looks']


@functools.lru_cache(maxsize=None)
def doubling(n):
    return printed.turns(n, 'i = i * 2')


def turns(spec):
    a, b, n = spec['a'], spec['b'], spec['n']
    out = [printed.turns(n, a), printed.turns(n, b)]
    return out + [BIG_O[growth(lambda m: printed.turns(m, a))], BIG_O[growth(lambda m: printed.turns(m, b))]]


def lucky(spec):
    a, b, size = spec['a'], spec['b'], spec['size']
    assert len(a) == len(b) == size and sorted(a) == sorted(b) and len(set(a)) == size - 1
    most = every_pair(size)
    names = [f'dish {i}' for i in range(size - 1)]
    for i in range(size):          # no sheet with one twin needs more than a sheet with no repeat
        for j in range(i + 1, size):
            sheet = names[:]
            sheet.insert(i, 'twin')
            sheet.insert(j, 'twin')
            assert printed.has_repeat(sheet[:size])['looks'] <= most
    return [printed.has_repeat(a)['looks'], printed.has_repeat(b)['looks'], most]


def predict(spec):
    n, f = spec['n'], spec['f']
    c1, c2 = every_pair(n), every_pair(n * f)
    assert f * f <= c2 / c1
    return [c1, c2, {'range': [f * f, math.ceil(c2 / c1 * 100) / 100]}]


def hidden(program, n):
    """The steps of a program whose code is not shown: it runs printed code so many times."""
    kind = program['kind']
    if kind == 'one':
        return program['k']
    if kind == 'log':
        return program['k'] * doubling(n)
    if kind == 'line':
        return program['k'] * whole_list(n)
    if program.get('half'):
        return every_pair(n)
    return whole_list(n) * whole_list(n)      # the whole list once for each of its items


def gostan_1(spec):
    out = []
    for program in (spec['p'], spec['q']):
        how = growth(lambda m: hidden(program, m), SMALL)
        v = [hidden(program, n) for n in spec['sizes']]
        exact = hidden(program, spec['next'])
        if how == 'same':
            assert v[0] == v[1] == v[2]
        elif how == 'add':
            assert v[1] - v[0] == v[2] - v[1] > 0
        elif how == 'double':
            assert v[1] == 2 * v[0] and v[2] == 2 * v[1]
        else:
            assert 3.9 < v[1] / v[0] < 4.1 and 3.9 < v[2] / v[1] < 4.1
        last = {'range': [4 * v[2], exact]} if program['kind'] == 'square' and program.get('half') else exact
        out += [GROW[how], BIG_O[how], last]
    return out


def joined(spec):
    lines, what = spec['lines'], spec['what']

    def count(n):
        made = [0]

        def step(*_):
            made[0] += 1

        space = {'dishes': [f'dish {i}' for i in range(n)], 'n': n, what: step}
        exec('\n'.join(lines), space)
        return made[0]

    big = BIG_O[growth(count, SMALL)]
    return [count(spec['n']), {'counts': [count(n) for n in range(1, 7)]}, big, 'can' if spec['claim'] == big else 'cannot']


# ----------------------------------------------------------------------------- B2.4.2
def linear(items, target):
    return printed.search_run(G2['lin'], 'linear_search', items, target)


def binary(items, target, edits=()):
    return printed.search_run(G2['py'], 'binary_search', items, target, edits)


def compare(spec):
    lin, binr = linear(spec['items'], spec['target']), binary(spec['items'], spec['target'])
    a, b = len(lin['reads']), len(binr['reads'])
    assert lin['index'] == binr['index']
    return [a, b, 'linear search' if a < b else 'binary search' if b < a else 'the same number']


def jumbled(spec):
    items, target = spec['items'], spec['target']
    assert items != sorted(items) and items.count(target) == 1
    lin = linear(items, target)
    assert lin['index'] == items.index(target)
    return [binary(items, target)['index'], items.index(target), len(lin['reads'])]


def sabo(spec):
    items, target = spec['items'], spec['target']
    assert items == sorted(items)
    return [binary(items, target, spec['edits'])['index'], binary(items, target)['index']]


def where_2(spec):
    run = binary(spec['items'], spec['target'])
    assert spec['items'] == sorted(spec['items'])
    return [strs(run['reads']), run['index']]


@functools.lru_cache(maxsize=None)
def worst(n):
    """The most reads of the printed binary search on n doors. For short corridors every target is tried."""
    doors = list(range(0, 2 * n, 2))
    top = len(binary(doors, 2 * n)['reads'])
    if n <= 70:
        assert top == max(len(binary(doors, t)['reads']) for t in range(-1, 2 * n + 1))
    return top


def size_2(spec):
    n = spec['n']
    doors = list(range(n))
    reads = len(linear(doors, n)['reads'])
    if n <= 70:
        assert reads == max(len(linear(doors, t)['reads']) for t in range(-1, n + 1))
    return [reads, worst(n), worst(2 * n)]


def down(spec):
    items, target = spec['items'], spec['target']
    assert items == sorted(items, reverse=True) and target in items
    changed = binary(items, target, spec['edits'])
    assert changed['index'] == items.index(target)
    return [binary(items, target)['index'], strs(changed['reads']), changed['index']]


def repeats(spec):
    items, target = spec['items'], spec['target']
    assert items == sorted(items) and items.count(target) > 1
    return [binary(items, target)['index'], linear(items, target)['index']]


def gostan_2(spec):
    items, reads, returned = spec['items'], spec['reads'], spec['returned']
    top = items[-1] + 3
    fits = [t for t in range(1, top + 1) if (lambda run: run['reads'] == reads and run['index'] == returned)(binary(items, t))]
    assert fits
    first = items[reads[0]]
    assert all(t > first for t in fits) or all(t < first for t in fits)
    side = ('bigger than ' if fits[0] > first else 'smaller than ') + str(first)
    if returned >= 0:
        assert len(fits) == 1
        return [side, fits[0]]
    runs = []
    for t in fits:
        if runs and runs[-1][1] == t - 1:
            runs[-1][1] = t
        else:
            runs.append([t, t])
    if runs[-1][1] == top:
        runs[-1][1] = None      # no upper end
    return [side, {'runs': runs}]


# ----------------------------------------------------------------------------- B2.4.3
SORT = dict(bubble=('py_bubble', 'bubble_sort'), selection=('py_selection', 'selection_sort'))


def passes(name, row, k):
    """A printed sort that makes only its first k passes: the row and the swaps."""
    listing, function = SORT[name]
    return printed.sort_run(G3[listing], function, row, [(3, 'range(n - 1)', f'range({k})')])


def whole(name, row):
    listing, function = SORT[name]
    run = printed.sort_run(G3[listing], function, row)
    assert run['row'] == sorted(row)
    return run


def pass1(spec):
    b, s = passes('bubble', spec['row'], 1), passes('selection', spec['row'], 1)
    return [strs(b['row']), strs(s['row']), b['swaps'], s['swaps']]


def passk(spec):
    row, name, k = spec['row'], spec['sort'], spec['pass']
    assert 1 < k < len(row)
    now, before = passes(name, row, k), passes(name, row, k - 1)
    return [strs(now['row']), now['swaps'] - before['swaps']]


def small(spec):
    """The trace of selection sort by its variables: small is read from the running code each time it reaches line 8."""
    row = spec['row']
    n = len(row)
    seen = printed.spy(G3['py_selection'], 'selection_sort', [list(row)], 8, ('i', 'small'))
    assert [s['i'] for s in seen] == list(range(n - 1)), seen
    runs = [passes('selection', row, k) for k in range(n)]              # the row and the swaps after 0, 1, 2, ... passes
    swapped = [runs[k]['swaps'] - runs[k - 1]['swaps'] for k in range(1, n)]
    assert all((s['small'] != s['i']) == (d == 1) for s, d in zip(seen, swapped)), (seen, swapped)
    return [s['small'] for s in seen] + ['a swap' if d else 'no swap' for d in swapped] + [strs(runs[2]['row']), strs(runs[3]['row'])]


def start(spec):
    b, s = whole('bubble', spec['row']), whole('selection', spec['row'])
    assert b['looks'] == s['looks']
    return [b['swaps'], s['swaps'], b['looks']]


def walkend(spec):
    """Bubble sort with line 4 changed as the question shows it: whether the row comes out in order, and the comparisons."""
    row = spec['row']
    run = printed.sort_run(G3['py_bubble'], 'bubble_sort', row, spec['edits'])
    return ['yes' if run['row'] == sorted(row) else 'no', run['looks']]


def toofar(spec):
    """Bubble sort with line 4 changed so that it reads past the end: where Python stops it."""
    n = spec['n']
    _, f = printed.load(G3['py_bubble'], 'bubble_sort', spec['edits'])
    a = printed.Row(range(n, 0, -1))
    try:
        f(a)
    except IndexError as error:
        frame = error.__traceback__.tb_next.tb_frame                    # the printed function, at the line where it stopped
        assert frame.f_code.co_name == 'bubble_sort' and frame.f_lineno == 5, (frame.f_code.co_name, frame.f_lineno)
        return [frame.f_locals['p'] + 1, frame.f_locals['i'], a.reads[-1]]
    raise AssertionError('the changed code did not stop')


def scores(n):
    """n different scores in no order, the same ones each time."""
    return random.Random(n).sample(range(1000, 100000), n)


@functools.lru_cache(maxsize=None)
def full_sort(n):
    """The comparisons of the printed selection sort on n scores."""
    run = printed.count_run(G3['py_selection'], 'selection_sort', scores(n))
    assert run['row'] == sorted(scores(n))
    return run['looks']


def topk(spec):
    """Selection sort changed to put only the best scores in front: its comparisons, and those of the full sort."""
    n, k = spec['n'], spec['top']
    run = printed.count_run(G3['py_selection'], 'selection_sort', scores(n), spec['edits'])
    assert run['row'][:k] == sorted(scores(n), reverse=True)[:k]        # the changed code does put the k best scores in front
    return [run['looks'], full_sort(n)]


def flag(spec):
    row = spec['row']
    run = printed.sort_run(G3['py_stop'], 'bubble_sort_stop', row)
    assert run['row'] == sorted(row)
    return [printed.passes_of(run['looks'], len(row)), run['looks']]


def gostan_3(spec):
    row, shown = spec['row'], spec['shown']
    made = [name for name in ('bubble', 'selection') if passes(name, row, 2)['row'] == shown]
    assert len(made) == 1, made
    up = sorted(row)
    # the row must show which sort it was: the other sort's mark is not there as well
    if made[0] == 'bubble':
        assert shown[-2:] == up[-2:] and shown[:2] != up[:2]
    else:
        assert shown[:2] == up[:2] and shown[-2:] != up[-2:]
    return [made[0] + ' sort', strs(passes(made[0], row, 3)['row'])]


def own_3(spec):
    row = spec['example']
    assert len(row) == spec['n'] == len(set(row))
    got = dict(bubble=whole('bubble', row)['swaps'], selection=whole('selection', row)['swaps'])
    return [{'own': got}]


# ----------------------------------------------------------------------------- B2.4.4
def where_4(spec):
    n = spec['n']
    off, back = printed.watch(G4['py_off'], 'off', [n]), printed.watch(G4['py_back'], 'back', [n])
    last = lambda run: [x['text'].split()[-1] for x in run['lines']]
    return [last(off), last(back), back['lines'][0]['calls']]


def pile(spec):
    lines, name = RECURSIVE[spec['fn']]
    run = printed.watch(lines, name, [spec['n']])
    line = run['lines'][spec['line'] - 1]
    return [line['text'], line['by'], len(line['pile'])]


def size_4(spec):
    lines, name = RECURSIVE[spec['fn']]
    run = printed.watch(lines, name, [spec['n']])
    ends = printed.finishes(lines, name, [spec['big']])
    return [len(run['calls']), len(run['lines']), run['tallest'], 'finishes' if ends else 'stops with a RecursionError']


def first(spec):
    run = printed.watch(G4['py_lunch'], 'lunch', [spec['first']], spec['edits'])
    calls = [c[0] for c in run['calls']]
    assert run['stops'] or len(calls) > 400
    return [strs(calls[:4]), 'it stops by itself' if run['stops'] else 'it never reaches the base case']


def order(spec):
    """Two outputs, read backwards: the printed function is run with its three lines in every order, and one order prints each."""
    lines, name = RECURSIVE[spec['fn']]
    words = [lines[i].split('"')[1] for i in (4, 6)]                    # what the two prints say, from the printed lines
    assert lines[5].strip().startswith(name + '('), lines[5]
    made = {}
    for perm in itertools.permutations((4, 5, 6)):
        run = printed.watch(lines[:4] + [lines[i] for i in perm] + lines[7:], name, [spec['n']])
        made[tuple(x['text'] for x in run['lines'])] = perm
    assert len(made) == 6
    out = []
    for shown in (spec['x'], spec['y']):
        perm = made[tuple(shown)]
        assert perm != (4, 5, 6), 'that is the order of the book'
        out += [('first', 'second', 'third')[perm.index(5)], words[0] if perm.index(4) < perm.index(6) else words[1]]
    return out


def echo(spec):
    run = printed.watch(G4['py_echo'], 'echo', [spec['word']])
    return [[x['text'] for x in run['lines']], len(run['calls'])]


# ----------------------------------------------------------------------------- B2.4.5
def more(empties):
    return printed.watch(G5['py_more'], 'more', [empties])


def trips(spec):
    e = spec['empties']
    run = printed.watch(G5['py_more'], 'trips', [e], spec['edits'])
    assert [c[0] for c in run['calls']] == [c[0] for c in more(e)['calls']]
    return [more(e)['value'], run['value']]


def sums(spec):
    run = more(spec['empties'])
    return [strs(c[0] for c in run['calls']), run['value']]


def size_5(spec):
    run, ten = more(spec['empties']), more(10 * spec['empties'])
    return [run['value'], len(run['calls']), len(ten['calls'])]


def need(spec):
    run = printed.watch(G5['py_more'], 'more', [spec['empties'], spec['need']], spec['edits'])
    assert all(c[1] == spec['need'] for c in run['calls'])
    return [strs(c[0] for c in run['calls']), run['value']]


def gostan_5(spec):
    back = printed.returns_up(spec['example'])
    assert back == spec['back'], (back, spec['back'])
    return [back[-1] - back[-2], {'own': {'says': ', '.join(strs(back))}}]


def side(spec):
    run = printed.watch(G5['py_side'], 'side', [spec['a'], spec['b']])
    calls = run['calls']
    assert spec['a'] % run['value'] == 0 and spec['b'] % run['value'] == 0
    return [strs(calls[1]), strs(calls[2]), len(calls), run['value']]


def tree(spec):
    run = printed.watch(G5['py_plates'], 'plates', [spec['dishes'], spec['take']])
    return [run['value'], run['leaves'], len(run['calls'])]


KINDS = {
    'B2.4.1/turns': turns, 'B2.4.1/lucky': lucky, 'B2.4.1/predict': predict, 'B2.4.1/gostan': gostan_1, 'B2.4.1/joined': joined,
    'B2.4.2/compare': compare, 'B2.4.2/jumbled': jumbled, 'B2.4.2/sabo': sabo, 'B2.4.2/where': where_2, 'B2.4.2/size': size_2,
    'B2.4.2/down': down, 'B2.4.2/repeats': repeats, 'B2.4.2/gostan': gostan_2,
    'B2.4.3/pass1': pass1, 'B2.4.3/passk': passk, 'B2.4.3/small': small, 'B2.4.3/start': start, 'B2.4.3/walkend': walkend, 'B2.4.3/toofar': toofar,
    'B2.4.3/flag': flag, 'B2.4.3/gostan': gostan_3, 'B2.4.3/own': own_3, 'B2.4.3/topk': topk,
    'B2.4.4/where': where_4, 'B2.4.4/pile': pile, 'B2.4.4/size': size_4, 'B2.4.4/first': first, 'B2.4.4/order': order, 'B2.4.4/echo': echo,
    'B2.4.5/trips': trips, 'B2.4.5/sums': sums, 'B2.4.5/size': size_5, 'B2.4.5/need': need, 'B2.4.5/gostan': gostan_5,
    'B2.4.5/side': side, 'B2.4.5/tree': tree,
}


def answers(spec):
    return KINDS[spec['k']](spec)
