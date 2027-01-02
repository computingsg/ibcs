"""The answers to the fresh questions of site/fresh/, worked out again from the printed code.

The script of a unit makes each question from its number. It takes its answers from site/sims.js (B2.4) or from a
few lines of JavaScript beside each kind (B2.1, B2.2, B2.3 and B2.5, and B1). For each question it
also gives a "spec": the few facts that set the question, such as a corridor and a target. answers(spec) returns
what each blank of that question should hold, in the order of the blanks, and tools/check-site.js compares the
two. Nothing here reads those scripts or sims.js. Every answer comes from running the lines that the pages print
(tools/printed.py), or the lines that the question itself shows. A unit of the playground (B1) prints no code: there the model
that the unit's pages were made from (books/code) answers the question again.

A blank's answer is a number, the words of the right choice, a list of items, or one of:
    {"range": [lo, hi]}          any number from lo to hi is right
    {"runs": [[lo, hi], ...]}    any number in one of these runs is right. The last hi is None when there is no upper end
    {"counts": [c1, ..., c6]}    an expression in n is right if it gives these counts for n = 1 to 6
    {"own": {...}}               what the example row of the blank must give
    {"text": [...], "exact": b}  every way of typing the answer that the page takes, and whether capital letters
                                 and spaces count
    {"text": [...], "code": True}  every way of typing a line of code, written as a programmer would. The page compares
                                 such a line token by token, and tools/check-site.js puts these lines into its form
    {"set": [...]}               a row of items in any order
    {"rule": [0, 1, 1, 1], "vars": "AB", "most": 1}    a typed rule of logic: what it gives in each row of the truth table
                                 of these inputs, the most gates that it may take, and with "only" the kinds of gate
    {"v6": "2001:db8::7", "form": "short"}    an address of version 6 in its shortest form, and the form that is asked
                                 for: short, full, or no "form" where every right one is taken
    {"v4": [["192.0.2.65", "192.0.2.126"]], "not": [...]}    the addresses of version 4 that are right, as runs from one
                                 to another, and those of them that other devices have
"""
import ast
import contextlib
import copy
import datetime
import functools
import importlib.util
import itertools
import json
import math
import os
import pathlib
import random
import re
import sys
import tempfile
import traceback
import types
from fractions import Fraction

import printed
from printed import C1, C2, C3, C4, D1, D2, D3, D4, E1, G1, G2, G3, G4, G5, H1, H2, H3, H4

sys.path.insert(0, str(printed.books / 'code'))
import run_files   # a program that leaves a writer open must end as a program does: it is run by itself
import trolley_model as TM   # the model of unit B1.1.1, which prints no code
import moving_model as MM    # the model of unit B1.1.2, which prints no code either
import report_page_model as RM   # the model of unit B1.1.3, which prints no code either
import flowchart_model as FM     # the model of unit B1.1.4: it walks a flowchart that is written as data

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


# ============================================================================= B2.1
def word(*forms):
    """An answer in a word or a sign: exactly these ways of typing it."""
    return {'text': list(forms), 'exact': False}


def said(value, strict=False):
    """What a program prints. strict: capital letters and spaces count, when the text has any."""
    return {'text': [value], 'exact': strict and (value != value.lower() or ' ' in value)}


def held(value, strict=False):
    """A piece of text that a name holds: typed as it is, or in either kind of quotes."""
    assert value == value.strip() and value, value   # the page drops spaces at the two ends of what is typed
    return {'text': [value, '"' + value + '"', "'" + value + "'"], 'exact': strict and (value != value.lower() or ' ' in value)}


def kin(lines, listing, free=()):
    """The lines that a question shows are a printed listing with other values: line for line the same, but for
    numbers and for text in quotes. The lines named in free may differ more."""
    def bare(line):
        return re.sub(r'"[^"]*"|\d+(\.\d+)?', '#', line)
    assert len(lines) == len(listing), (lines, listing)
    for number, (mine, theirs) in enumerate(zip(lines, listing), 1):
        assert number in free or bare(mine) == bare(theirs), (number, mine, theirs)


def prints(line):
    """What one line prints, or None when Python stops on it."""
    run = printed.script([line])
    return run['says'][0] if run['error'] is None and len(run['says']) == 1 else None


# ----------------------------------------------------------------------------- B2.1.1
def ops(spec):
    out = []
    for expr in spec['exprs']:
        value = eval(expr, {})
        assert prints('print(' + expr + ')') == str(value)
        if isinstance(value, str):
            out.append(held(value))
        elif isinstance(value, float) and value == int(value):
            out.append(said(repr(value)))      # 14.0: the point and the zero must be typed
        else:
            out.append(value)
    return out


def assign(spec):
    lines = spec['lines']
    kin(lines, H1['py_early'], free=(3, 5))
    assert lines[2].startswith('price = price ') and lines[4].startswith('boxes = boxes ')
    after = printed.script(lines)['after']
    return [after[2]['price'], after[2]['early'], after[3]['price'], after[3]['early'],
            after[4]['boxes'], after[5]['boxes'], after[5]['price'], after[5]['early']]


def shadow(spec):
    lines = spec['lines']
    kin(lines, H1['py_tally'], free=(4,))
    assert lines[3] == '    total = 0'
    run = printed.script(lines)
    assert run['error'] is None
    start = run['after'][1]['total']
    last = [end for end in run['ends'] if end['name'] == 'add'][-1]
    rules = printed.script(lines[:3] + [H1['py_tally'][3]] + lines[4:])     # line 4 as the book prints it
    return [run['says'][0].split(), 'local' if run['names']['total'] == start else 'global', last['names']['total'],
            int(rules['says'][0].split()[0])]


def cents(spec):
    n, m, pc = spec['n'], spec['m'], spec['cents']
    ugly = prints(f'print({n} * {pc / 100:.2f})')
    assert ugly == spec['prints'] and len(ugly) > 8, ugly      # the decimal answer that the question shows
    order = [line.strip() for line in H1['py_orders'][7:10]]   # dollars, cents and money, as the book's order makes them
    assert order[0].startswith('dollars = ') and order[1].startswith('cents = ') and order[2].startswith('money = ')
    first = printed.script([f'cost = {n} * {pc}'] + order)['names']
    second = printed.script([f'cost = {m} * {pc}'] + order)['names']
    assert second['cents'] < 10
    return [first['cost'], first['dollars'], first['cents'], second['cents'], held(second['money'])]


def battery(spec):
    lines = spec['lines']
    kin(lines[:9], H1['py_battery'])
    assert len(lines) == 10 and lines[9].startswith('print(play(')
    run = printed.script(lines)
    first = run['ends'][0]['names']
    return [first['drain'], first['left'], run['says'][0].split(), int(run['says'][1])]


OPERATORS = ['+', '-', '*', '/', '//', '%', '**']
FUNCTIONS = ['int', 'float', 'str', 'repr', 'len', 'eval', 'abs', 'round', 'bool', 'max', 'min', 'sorted', 'type', 'chr', 'ord']


def gostan_11(spec):
    """Every piece that fits the gap: each candidate is put into the line, and the line is run."""
    out = []
    for gap in spec['gaps']:
        line, says = gap['line'], gap['prints']
        if gap['pool'] == 'operator':
            pool = OPERATORS
        elif gap['pool'] == 'function':
            pool = FUNCTIONS
        else:   # a piece of the output, with quotes of either kind or with none
            pieces = {says[i:j] for i in range(len(says)) for j in range(i + 1, len(says) + 1)}
            pool = [form for piece in sorted(pieces) for form in ('"' + piece + '"', "'" + piece + "'", piece)]
        fits = [c for c in pool if prints(line.replace('___', c)) == says]
        assert fits and line.count('___') == 1, gap
        out.append(word(*fits))
    return out


# ----------------------------------------------------------------------------- B2.1.2
def chat_line(line):
    """A line of the chat as the questions make it: a time, a space, a unit, then the rest."""
    assert re.fullmatch(r'\d\d:\d\d #\d\d-\d{2,3}.+', line), line
    return line


def slice_12(spec):
    line, out = chat_line(spec['line']), []
    for code in spec['slices']:
        assert re.fullmatch(r'line\[\d+:\d*\]', code), code
        value = eval(code, {'line': line})
        out += [held(value, strict=True), len(value)]
    return out


def find_12(spec):
    line, out = chat_line(spec['line']), []
    for code in spec['finds']:
        assert re.fullmatch(r'line\.find\("[^"]+"\)', code), code
        out.append(eval(code, {'line': line}))
    return out


def bot_run(line):
    """The eight lines of the worked example, run for another line of the chat."""
    lines = H2['py_mark']
    printed_line = re.fullmatch(r'line = "(.*)"', lines[0]).group(1)
    run = printed.script(lines, [(1, printed_line, chat_line(line))])
    assert run['error'] is None and len(run['says']) == 2
    return run


def bot(spec):
    run = bot_run(spec['line'])
    assert re.match(r'\d\d:\d\d #\d\d-\d+: ', spec['line'])          # the marker stands right after the unit
    names = run['names']
    return [names['cut'], held(names['unit'], True), held(names['message'], True), held(names['floor']), held(names['label'], True),
            said(run['says'][0], True), said(run['says'][1], True)]


def nomark(spec):
    run = bot_run(spec['line'])
    assert not re.match(r'\d\d:\d\d #\d\d-\d+: ', spec['line'])      # no marker after the unit
    names = run['names']
    return [names['cut'], held(names['unit'], True), said(run['says'][0], True), said(run['says'][1], True)]


def keep(spec):
    lines = spec['lines']
    assert len(lines) == 4 and re.fullmatch(r'message = "[^"]+"', lines[0]) and lines[3].startswith('print(')
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 1
    same, before = [], run['after'][1]
    for number in (2, 3):       # a line changes nothing when every name holds the same text after it as before it
        if run['after'][number] == before:
            same.append(number)
        before = run['after'][number]
    return [said(run['says'][0], True), {'set': same}]


def gostan_12(spec):
    """Each position from -n to n is tried in each slice, and every one that gives the piece is right."""
    word = spec['word']
    n = len(word)
    span = range(-n, n + 1)

    def runs(values):
        assert values
        return {'runs': [[v, v] for v in sorted(values)]}
    out = []
    for gap in spec['gaps']:
        shape, gives = gap['slice'], gap['gives']
        if shape == 'word[a:b]':
            fits = [(a, b) for a in span for b in span if word[a:b] == gives]
            starts, ends = {a for a, b in fits}, {b for a, b in fits}
            assert len(fits) == len(starts) * len(ends)      # each start goes with each end
            out += [runs(starts), runs(ends)]
        elif shape == 'word[a:]':
            out.append(runs({a for a in span if word[a:] == gives}))
        else:
            assert shape == 'word[a]'
            out.append(runs({a for a in range(-n, n) if word[a] == gives}))
    return out


# ----------------------------------------------------------------------------- B2.1.3
def int_13(spec):
    out = []
    for call in spec['calls']:
        assert re.fullmatch(r'int\("[^"]*"\)', call), call
        run = printed.script(['print(' + call + ')'])
        if run['error'] is None:
            out.append(said(run['says'][0]))
        else:
            assert run['error'] == 'ValueError', run
            out.append(word('VE', 'ValueError'))
    assert len(out) == 6
    return out


def packets(spec):
    lines = spec['lines']
    kin(lines, H3['py_careful'], free=(1,))
    assert re.fullmatch(r'lines = \[("[^"]*"(, )?){4}\]', lines[0]), lines[0]
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 5
    file, turns = run['names']['lines'], []
    for number in run['ran']:          # what ran, cut at each reading of a line of the file
        if number == 6:
            turns.append([])
        elif turns:
            turns[-1].append(number)
    assert len(turns) == len(file) == 4
    out = []
    for i in (1, 2, 3):
        out += ['yes' if 7 in turns[i] else 'no', 'yes' if 9 in turns[i] else 'no', int(run['says'][i])]
    out.append(said(run['says'][4]))
    below = [i + 1 for i, text in enumerate(file) if 7 in turns[i] and int(text) < 0]    # read without complaint, and less than nothing
    assert len(below) == 1
    return out + below


def outside(spec):
    lines = spec['lines']
    kin(lines, H3['py_outside'])
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 1
    file = run['names']['lines']
    careful = printed.script([lines[0]] + H3['py_careful'][1:])
    assert careful['error'] is None and len(file) == 6
    return [run['says'][0].split(), len(file) - run['ran'].count(6), int(careful['says'][-2]), int(careful['says'][-1].split()[1])]


def sweets(spec):
    out = []
    assert len(spec['runs']) == 3
    for first, second in spec['runs']:
        lines = [first, second] + H3['py_sweets'][2:]
        kin(lines, H3['py_sweets'])
        run = printed.script(lines)
        says = run['says']
        if run['error'] is None:
            out += [len(says), said(says[1]), said(says[-1])]
        else:
            assert run['error'] == 'TypeError', run     # the part's heading names this exception
            out += [len(says), said(says[-1])]
    return out


def ways(spec):
    texts = spec['texts']
    assert len(texts) == 3

    def gives(listing, name):
        values = []
        for text in texts:
            got = printed.call(H3[listing], name, [text])
            assert got['error'] is None and not got['says']
            values.append(got['value'])
        return values

    def shown(value):
        if isinstance(value, int):
            return said(str(value))
        assert value == 'Type a number.'
        return word('T')
    one, two = gives('py_way_1', 'way_1'), gives('py_way_2', 'way_2')
    return [shown(v) for v in one] + [shown(v) for v in two] + [sum(a != b for a, b in zip(one, two))]


# ----------------------------------------------------------------------------- B2.1.4
ZERO = H4['py_zero']        # the mended function


def score(spec):
    out = []
    for log in spec['logs']:
        assert re.fullmatch(r'[YN]*', log), log
        got = printed.call(ZERO, 'highest', [log])
        assert got['error'] is None
        out.append(got['value'])
    assert len(out) == 6
    return out


def table_of(lines, log):
    """level and best at the end of each pass of the loop: what they hold each time the loop comes back to line 4."""
    seen = printed.spy(lines, 'highest', [log], 4, ['level', 'best'])
    assert len(seen) == len(log) + 1
    return [(s['level'], s['best']) for s in seen[1:]]


def fault(spec):
    lines, log = spec['lines'], spec['log']
    assert len(lines) == len(ZERO) and 1 <= sum(a != b for a, b in zip(lines, ZERO)) <= 2    # one line changed, or two that change places
    mine, rules = table_of(lines, log), table_of(ZERO, log)
    value = printed.call(lines, 'highest', [log])['value']
    assert value != printed.call(ZERO, 'highest', [log])['value']          # the score is wrong, so there is something to find
    row = next(i for i, (a, b) in enumerate(zip(mine, rules)) if a != b)
    level, best = mine[row][0] != rules[row][0], mine[row][1] != rules[row][1]
    return [[str(m[0]) for m in mine], [str(m[1]) for m in mine], value, [str(x[0]) for x in rules], [str(x[1]) for x in rules],
            row + 1, 'both' if level and best else 'level' if level else 'best']


def prints_14(spec):
    log, more = spec['log'], spec['more']
    assert more[:-1] == log and re.fullmatch(r'[YN]+', more)
    says = printed.call(H4['py_prints'], 'highest', [log])['says']
    return [line.split() for line in says] + [len(printed.call(H4['py_prints'], 'highest', [more])['says'])]


def pauses(spec):
    log = spec['log']
    at9 = printed.spy(ZERO, 'highest', [log], 9, ['level'])
    at6 = printed.spy(ZERO, 'highest', [log], 6, ['level'])
    assert len(at9) in (2, 3) and at6
    ran = printed.script(ZERO + ['highest("' + log + '")'])['ran']      # every line in the order it runs
    first = ran.index(9)
    return [len(at9), at9[0]['level'], at9[-1]['level'], [str(n) for n in ran[first + 1:first + 4]], len(at6), at6[-1]['level']]


# changes that a helper might make to one line of the mended function, by line number. site/fresh/b2-0104.js holds the same list
HELPERS = {
    2: ['level = 1'],
    3: ['best = 1'],
    5: ['if jump == "y":', 'if jump != "Y":', 'if jump == "N":'],
    6: ['level = level + 2', 'level = 1', 'level = best + 1', 'best = level + 1'],
    7: ['best = level', 'best = min(best, level)', 'best = best + 1', 'level = max(best, level)'],
    9: ['best = 0', 'level = 1', 'level = level - 1', 'level = best'],
}


def with_line(number, text):
    lines = list(ZERO)
    old = lines[number - 1]
    lines[number - 1] = old[:len(old) - len(old.lstrip())] + text
    return lines


def screen_of(lines, log):
    """What `print(jump, level, best)` shows when it stands at the end of each pass of the loop."""
    got = printed.call(lines[:9] + ['        print(jump, level, best)'] + lines[9:], 'highest', [log])
    assert got['error'] is None and len(got['says']) == len(log)
    return got['says']


def screen(spec):
    log, shown, options = spec['log'], spec['screen'], spec['options']
    rules = screen_of(ZERO, log)
    row = next(i for i, (a, b) in enumerate(zip(shown, rules)) if a != b)
    fits = {n for n, texts in HELPERS.items() for text in texts if screen_of(with_line(n, text), log) == shown}
    assert len(fits) == 1, (log, shown, fits)        # every change of the list that gives this screen is on one line
    line = fits.pop()
    right = [o for o in options if screen_of(with_line(line, o), log) == shown]
    assert len(right) == 1 and ZERO[line - 1].strip() in options and len(set(options)) == len(options) >= 3
    return [row + 1, rules[row].split(), line, right[0]]


# ----------------------------------------------------------------------------- B2.2.3 and B2.2.4
def bare(line):
    """A line without its numbers and its text in quotes."""
    return re.sub(r'"[^"]*"|\d+(\.\d+)?', '#', line)


def calls_of(lines, listing, head, take, kept):
    """A program of adds and takes in the shapes of a printed listing: what the structure holds after each line that
    takes an item and what that line prints, then what the last line prints and the length at the end."""
    assert lines[:head] == listing[:head] and lines[-1] == listing[-1], lines
    assert {bare(line) for line in lines} <= {bare(line) for line in listing}, lines
    run = printed.script(lines)
    assert run['error'] is None, run
    says, out = iter(run['says']), []
    for number, line in enumerate(lines, 1):
        if line == take:
            out += [strs(run['after'][number][kept]), held(next(says))]
    out += [held(next(says)), len(run['names'][kept])]
    assert next(says, None) is None
    return out


def calls_23(spec):
    return calls_of(spec['lines'], D3['py_trace'], 1, 'print(pile.pop())', 'pile')


def look_23(spec):
    out = []
    assert re.fullmatch(r'pile = \[("\d\d"(, )?){3,4}\]', spec['pile']), spec
    for two in (spec['a'], spec['b']):
        assert len(two) == 2 and all(re.fullmatch(name + r' = (pile\[-1\]|pile\.pop\(\))', line) for name, line in zip('xy', two)), two
        run = printed.script([spec['pile']] + two)
        assert run['error'] is None
        out += [held(run['names']['x']), held(run['names']['y']), len(run['names']['pile'])]
    return out


def sabo_23(spec):
    lines = spec['lines']
    kin(lines, D3['py_stools'], free=(1, 6))
    assert re.fullmatch(r'leaving = \[("\d\d"(, )?){3,5}\]', lines[0]) and re.fullmatch(r'for i in range\(\d+\):', lines[5]), lines
    run = printed.script(lines)
    home = [said for said in run['says'] if said.startswith('return to ')]
    assert len(run['says']) == len(home) + 1 and run['error'] in (None, 'IndexError') and (run['error'] is None or run['line'] == 7), run
    return [len(home), 'stops with an IndexError' if run['error'] else 'ends with no error', len(run['names']['pile'])]


def two_23(spec):
    lines, listing = spec['lines'], D3['py_two']
    kin(lines, listing)
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 1
    b = ast.literal_eval(run['says'][0])
    assert b == run['names']['b']

    def swap(line):      # the same line for the way back: a and b change places
        return re.sub(r'\b[ab]\b', lambda m: 'b' if m.group(0) == 'a' else 'a', line)
    again = printed.script(lines[:4] + [swap(listing[2]), swap(lines[3])])
    assert again['error'] is None and again['names']['b'] == []
    return [strs(b), held(b[-1]), len(run['names']['a']), strs(again['names']['a'])]


def homes(pushed):
    """Every order in which the items can leave a stack when they are pushed in this order and the top one may be
    popped at any time, each with its calls. Every way is run on a Python list."""
    out = {}

    def go(calls):
        pushes, pops = calls.count('push'), calls.count('pop')
        if pops == len(pushed):
            pile, home, items = [], [], iter(pushed)
            for call in calls:
                if call == 'push':
                    pile.append(next(items))
                else:
                    home.append(pile.pop())
            assert tuple(home) not in out
            out[tuple(home)] = calls
            return
        if pushes < len(pushed):
            go(calls + ['push'])
        if pops < pushes:
            go(calls + ['pop'])
    go([])
    return out


def gostan_23(spec):
    calls = homes(spec['leaving'])[tuple(spec['home'])]
    on, most = 0, 0
    for call in calls:
        on += 1 if call == 'push' else -1
        most = max(most, on)
    return [calls[:4], calls[4:], most]


def orders_23(spec):
    ways = homes(spec['pushed'])
    assert len(spec['orders']) == 4 and all(sorted(order) == sorted(spec['pushed']) for order in spec['orders'])
    return ['can' if tuple(order) in ways else 'cannot' for order in spec['orders']]


def keys_23(spec):
    lines = spec['lines']
    kin(lines, D3['py_back'])
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 1
    assert re.fullmatch(r'keys = "[a-z<]+"', spec['second']), spec
    stop = printed.script([spec['second']] + lines[1:])
    assert stop['error'] == 'IndexError' and stop['line'] == 5 and not stop['says'], stop
    return [said(run['says'][0]), stop['ran'].count(4)]


def calls_24(spec):
    return calls_of(spec['lines'], D4['py_trace'], 2, 'print(queue.popleft())', 'queue')


def compare_24(spec):
    calls = spec['calls']
    assert len(calls) == 6 and calls.count('take') == 3

    def run(first, add, take):      # the six calls on one structure
        lines = list(first)
        for call in calls:
            if call == 'take':
                lines.append(take)
            else:
                team = re.fullmatch(r'add ("[A-Z][a-z]+")', call)
                assert team, call
                lines.append(add.replace('"Red"', team.group(1)))
        got = printed.script(lines)
        assert got['error'] is None and len(got['says']) == 3
        return got['says']
    trace = D4['py_trace']
    a = run(['line = []'], 'line.append("Red")', 'print(line.pop())')
    b = run(trace[:2], trace[2], trace[4])
    return [a, b, sum(x == y for x, y in zip(a, b))]


def sabo_24(spec):
    lines, court = spec['lines'], D4['py_court']
    kin(lines, court, free=(2, 8))
    assert re.fullmatch(r'teams = \[("[A-Z][a-z]+"(, )?){4,5}\]', lines[1]) and lines[7] == court[7].replace('popleft()', 'pop()') != court[7], lines
    run = printed.script(lines)
    assert run['error'] is None and all(said.startswith('on court: ') for said in run['says'][1:])
    teams, order = run['names']['teams'], [said[len('on court: '):] for said in run['says'][1:]]
    assert order == teams[::-1]           # last in, first out: the deque is used as a stack
    return [said(run['says'][0]), order, word('stack', 'a stack', 'LIFO'), held(teams[0])]


def round_24(spec):
    lines = spec['lines']
    kin(lines, D4['py_round'], free=(2, 6))
    assert re.fullmatch(r'queue = deque\(\[("[A-Z][a-z]+"(, )?){2,4}\]\)', lines[1]) and re.fullmatch(r'for winner in \[("[A-Z][a-z]+"(, )?){3}\]:', lines[5]), lines
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 4
    winners = ast.literal_eval(lines[5][len('for winner in '):-1])

    def play(some):      # the same evening with these winners: what the names hold at the end
        got = printed.script(lines[:5] + ['for winner in ' + json.dumps(some) + ':'] + lines[6:])
        assert got['error'] is None
        return got['names']
    loser = play(winners[:1])['queue'][-1]
    sits, some = 0, winners[:1]
    while True:          # the team that stays wins each later match, until the loser of match 1 comes on again
        names = play(some)
        if names['comes'] == loser:
            break
        sits, some = sits + 1, some + [names['stays']]
        assert sits < 9
    return [said(line) for line in run['says'][1:]] + [strs(run['names']['queue']), sits, sits * spec['minutes']]


def back_24(spec):
    matches, waits, listing = spec['matches'], spec['waits'], D4['py_round']
    pairs = [match.split(' v ') for match in matches]
    assert all(len(pair) == 2 for pair in pairs) and len(pairs) in (5, 6)
    stays, comes = pairs[0]
    rest = []
    for pair in pairs:
        rest += [team for team in pair if team not in pairs[0] and team not in rest]
    assert len(rest) == waits

    def play(line, winners):
        run = printed.script(printed.change(listing, [(2, listing[1], 'queue = deque(' + json.dumps(list(line)) + ')'), (3, listing[2], 'stays = "' + stays + '"'),
                                                      (4, listing[3], 'comes = "' + comes + '"'), (6, listing[5], 'for winner in ' + json.dumps(list(winners)) + ':')]))
        assert run['error'] is None
        return run['says']
    fits = [(line, winners) for line in itertools.permutations(rest) for winners in itertools.product(*pairs[:-1]) if play(line, winners) == matches]
    assert len(fits) == 1, fits          # one evening only gives these matches
    line, winners = fits[0]
    comers = {play(line, winners + (winner,))[-1].split(' v ')[1] for winner in pairs[-1]}
    assert len(comers) == 1              # whoever wins the last match
    comer = comers.pop()
    losers = [a if winner == b else b for (a, b), winner in zip(pairs, winners)]
    return [list(winners), list(line), held(comer), max(i + 1 for i, team in enumerate(losers) if team == comer)]


def buffer_24(spec):
    lines = spec['lines']
    kin(lines, D4['py_buffer'])
    run = printed.script(lines)
    assert run['error'] is None and len(run['says']) == 6 and set(run['says']) <= {'show', 'wait'}
    return [run['says'], run['says'].count('wait'), len(run['names']['frames'])]


def moved(n):
    """How many items of a list of n are at another index after pop(0)."""
    items = list(range(n))
    place = {item: i for i, item in enumerate(items)}
    items.pop(0)
    return sum(1 for i, item in enumerate(items) if place[item] != i)


def moves_24(spec):
    teams = list(spec['teams'])
    assert len(set(teams)) == len(teams) and spec['team'] in teams[1:]
    teams.pop(0)
    return [teams.index(spec['team']), moved(len(spec['teams'])), moved(spec['many']), sum(moved(n) for n in range(spec['small'], 0, -1))]


# ----------------------------------------------------------------------------- B2.2.2
JUMP_LINE = D2['py_game'][0]
BOARD_LINES = D2['py_floor'][:4]
STOPS_PY = word('stops', 'stop', 'it stops', 'error', 'IndexError')
STOPS_JV = word('stops', 'stop', 'it stops', 'error', 'exception')


def names_after(lines):
    """What each name holds when these lines have run to their end."""
    run = printed.script(lines)
    assert run['error'] is None, run
    return run['names']


def ask_22(spec):
    jump = names_after([JUMP_LINE])['jump']
    return [jump[i] for i in spec['index']] + [{'set': [i for i, value in enumerate(jump) if value == spec['twice']]}, jump.count(spec['other'])]


def game_22(lines):
    """The worked game with other rolls."""
    kin(lines, D2['py_game'], free=(2,))
    assert re.fullmatch(r'rolls = \[[1-6](, [1-6])*\]', lines[1]), lines
    return printed.script(lines)


def rolls_22(spec):
    run = game_22(spec['lines'])
    assert run['error'] is None, run
    rolls, trail = run['names']['rolls'], run['names']['trail']
    assert ast.literal_eval(run['says'][0]) == trail and len(trail) == len(rolls)
    asked, place = [], 0
    for roll, after in zip(rolls, trail):       # the index asked for: the place before the roll, and the roll
        asked.append(place + roll)
        place = after
    return [strs(asked), strs(trail), trail[0], len(trail), len(trail) - 1]


def past_22(spec):
    run = game_22(spec['lines'])
    assert run['error'] == 'IndexError' and run['line'] == 6 and not run['says'], run
    names = run['names']
    return [run['ran'].count(6), names['place'] + names['roll'], len(names['trail']), names['trail'][-1]]


def trail_22(spec):
    trail, jump, game = spec['trail'], names_after([JUMP_LINE])['jump'], D2['py_game']
    asked, rolls, place = [], [], 0
    for after in trail:
        fits = [roll for roll in range(1, 7) if place + roll < len(jump) and jump[place + roll] == after]
        assert len(fits) == 1, (trail, fits)    # no other roll makes this step
        rolls.append(fits[0])
        asked.append(place + fits[0])
        place = after
    run = printed.script(printed.change(game, [(2, game[1], 'rolls = ' + json.dumps(rolls))]))
    assert run['error'] is None and run['names']['trail'] == trail
    return [strs(asked), strs(rolls)]


def cells_22(spec):
    board, flat = names_after(BOARD_LINES)['board'], spec['flat']
    where = [[r, row.index(flat)] for r, row in enumerate(board) if flat in row]
    assert len(where) == 1
    return [board[r][c] for r, c in spec['cells']] + [strs(board[spec['row']]), strs(where[0])]


def walks_22(spec):
    a = names_after(BOARD_LINES + D2['py_walk'])['seen']
    b = names_after(BOARD_LINES + D2['py_walk_cols'])['seen']
    first, second = spec['ks']
    return [a[first], a[second], b[first], b[second], a.index(spec['flat']), b.index(spec['flat'])]


def inside_22(spec):
    board, out = names_after(BOARD_LINES)['board'], []
    assert len(spec['items']) == 4 and len({tuple(item) for item in spec['items']}) == 4
    for r, c in spec['items']:
        run = printed.script(BOARD_LINES + [f'x = board[{r}][{c}]'])
        assert run['error'] in (None, 'IndexError'), run
        out.append(STOPS_PY if run['error'] else word(str(run['names']['x'])))
        inside = 0 <= r < len(board) and 0 <= c < len(board[r])     # a Java array has the indexes 0 to length - 1 and no others
        out.append(word(str(board[r][c])) if inside else STOPS_JV)
    return out


def players_22(spec):
    players, places, who, roll, leaver = spec['players'], spec['places'], spec['who'], spec['roll'], spec['leaver']
    assert sorted(players) == ['blue', 'green', 'red', 'yellow'] and len(places) == 4 and who in players and leaver in players[:-1] and 1 <= roll <= 6
    i, j = players.index(who), players.index(leaver)
    head = [JUMP_LINE, 'players = ' + json.dumps(players), 'places = ' + json.dumps(places)]
    move = printed.script(head + [f'asked = places[{i}] + {roll}', f'places[{i}] = jump[places[{i}] + {roll}]'])     # the book's move, with the index and the roll
    assert move['error'] is None, move
    after = move['names']['places']
    gone = printed.script([head[1], 'places = ' + json.dumps(after), f'players.remove("{leaver}")', f'wrong = places[{j}]', f'places.pop({j})'])
    assert gone['error'] is None, gone
    return [i, move['names']['asked'], strs(after), j, strs(gone['names']['places']), held(gone['names']['players'][j]), gone['names']['wrong']]


def remove_22(spec):
    wallet, value = spec['vouchers'], spec['value']
    assert len(wallet) == 6 and set(wallet) <= {2, 5, 10} and value in (2, 5)
    py = names_after(['vouchers = ' + json.dumps(wallet), f'vouchers.remove({value})'])['vouchers']

    def java(items, index):     # remove(int) of an ArrayList<Integer> takes out the item at that index, which is pop in Python
        items = list(items)
        items.pop(index)
        return items
    assert str(java(D2['vouchers'], 5)) == D2['jv_vouchers']      # as the book's own run of the Java line printed it
    jv = java(wallet, value)
    assert py != jv
    return [strs(py), sum(py), strs(jv), sum(jv)]


LAMP_FONT = {0: ['111', '101', '101', '101', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'],
             4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'],
             7: ['111', '001', '001', '001', '001'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111']}
LAMP_ROWS, LAMP_COLS = ['top', 'second', 'middle', 'fourth', 'bottom'], ['left', 'middle', 'right']
assert [[int(x) for x in row] for row in LAMP_FONT[2]] == D2['lamps']      # the font draws the book's own digit


def digit_of(lamps):
    rows = [''.join(str(x) for x in row) for row in lamps]
    fits = [digit for digit, shape in LAMP_FONT.items() if shape == rows]
    assert len(fits) == 1, lamps
    return fits[0]


def lamps_22(spec):
    lines = spec['lines']
    assert len(lines) == 5 and all(bare(mine) == bare(theirs) for mine, theirs in zip(lines, D2['py_lamps'])), lines
    lamps = names_after(lines)['lamps']
    a, b = digit_of(lamps), spec['to']
    change = [(r, c, int(LAMP_FONT[b][r][c])) for r in range(5) for c in range(3) if int(LAMP_FONT[b][r][c]) != lamps[r][c]]
    assert digit_of(names_after(lines + [f'lamps[{r}][{c}] = {to}' for r, c, to in change])['lamps']) == b
    out = [a]
    if len(change) == 1:
        out += [strs(change[0][:2]), change[0][2]]
    else:
        assert sorted(to for _, _, to in change) == [0, 1], change
        out += [strs(lamp[:2]) for lamp in sorted(change, key=lambda lamp: lamp[2])]     # the lamp that goes off, then the one that comes on
    return out + [strs([LAMP_ROWS.index(spec['lamp'][0]), LAMP_COLS.index(spec['lamp'][1])])]


def run_22(spec):
    line, (r, c), index = spec['line'], spec['cell'], spec['index']
    assert re.fullmatch(r'run = \[[01](, [01]){14}\]', line), line
    names = names_after([line, f'r = {r}', f'c = {c}', 'at = r * 3 + c', 'lamp = run[r * 3 + c]'])      # the technician's own formula
    row, col = divmod(index, 3)
    assert names_after([f'r = {row}', f'c = {col}', 'at = r * 3 + c'])['at'] == index and 0 <= col < 3
    return [names['at'], names['lamp'], row, col, digit_of([names['run'][k:k + 3] for k in range(0, 15, 3)])]


def rows_22(spec):
    lines = spec['lines']
    assert lines[1:] == D2['py_gecko'] and re.fullmatch(r'pages = \[(\[[468](, [468])*\](, )?)+\]', lines[0]), lines
    run = printed.script(lines)
    assert run['error'] == 'IndexError' and run['line'] == 5, run
    names = run['names']
    pages, row, col = names['pages'], names['row'], names['col']
    unread = [[r, c] for r in range(row) for c in range(len(pages[0]), len(pages[r]))]
    assert len(unread) == 1 and len(pages[row]) == col, (pages, unread)
    return [len(pages), len(pages[unread[0][0]]), len(pages[row]), strs(unread[0]), strs([row, col]), names['total']]


# ----------------------------------------------------------------------------- B2.2.1
POLES_PY = D1['py_poles']        # one morning, two records: ten lines
SONGBIRDS = set(re.findall(r'"([a-z-]+)"', ' '.join(POLES_PY + D1['first_event'])))     # the birds that the pages name


def other_text(line, text):
    """A printed line with another piece of text in its quotes."""
    return re.sub(r'"[^"]*"', json.dumps(text), line)


def other_number(line, number):
    """A printed line with another number in its brackets."""
    return re.sub(r'\[\d+\]', f'[{number}]', line)


def record_21(spec):
    lines, bird, more = list(spec['lines']), spec['bird'], spec['more']
    kin(lines, POLES_PY)
    assert lines[:2] == POLES_PY[:2] and bird in SONGBIRDS and [sorted(event) for event in more] == [['come', 'pole'], ['go'], ['come', 'pole']], spec
    rows = []
    for event in more:
        before = names_after(lines)
        if 'come' in event:      # lines 3 and 4 of the book, with this bird and this pole. The pole must be free
            assert event['come'] in SONGBIRDS and before['poles'][event['pole']] is None, (event, before)
            lines += [other_number(other_text(POLES_PY[2], event['come']), event['pole']), other_text(POLES_PY[3], event['come'])]
        else:                    # lines 7 and 8 of the book. One such bird is there, so the words name one cage
            assert before['poles'].count(event['go']) == 1 and event['go'] != bird, (event, before)
            lines += [other_number(POLES_PY[6], before['poles'].index(event['go'])), other_text(POLES_PY[7], event['go'])]
        now = names_after(lines)
        poles, tree = now['poles'], now['tree']
        assert sorted(name for name in poles if name is not None) == sorted(tree) and tree.count(bird) == 1, now      # the two records hold the same birds
        rows.append([len(poles), poles.count(None), len(tree), poles.index(bird), tree.index(bird)])
    assert rows[0] == spec['first'], (rows[0], spec['first'])      # the numbers that the question gives for the first of the three
    return rows[1] + rows[2]


def onemore_21(spec):
    make, add, put, sabo = spec['lines']
    kin([make, put, add], [POLES_PY[0], POLES_PY[2], POLES_PY[3]])
    bird = re.search(r'"([^"]*)"', add).group(1)
    n = len(names_after([make])['poles'])
    assert bird in SONGBIRDS and n != 6 and put == f'poles[{n}] = "{bird}"' and sabo == f'poles.append("{bird}")', spec
    full = [make, f'tree = ["{bird}"] * {n}']       # every pole holds a cage, and the tree has as many names
    stopped = printed.script(full + [add, put])
    assert stopped['error'] == 'IndexError' and stopped['line'] == 4, stopped
    asked = int(re.search(r'\[(\d+)\]', put).group(1))
    # Java names the index that was asked for and the length of the array: "Index 6 out of bounds for length 6" for the book's row of six
    grown = names_after(full + [add, sabo])
    return [len(stopped['names']['tree']), n - 1, asked, n, len(grown['poles']), n]


def mornings_21(spec):
    field, out = spec['field'], []
    assert field != 30 and sorted(name for name, cages in spec['days']) == ['a Sunday', 'a competition', 'a wet Tuesday'], spec
    for name, cages in spec['days']:
        names = names_after([re.sub(r'\d+', str(field), POLES_PY[0]), 'tree = []', 'left = 0',      # line 1 of the book, for a longer row
                             f'for cage in range({cages}):', '    tree.append("cage")', '    if None in poles:', '        poles[poles.index(None)] = "cage"', '    else:', '        left = left + 1'])
        assert len(names['poles']) == field, names
        out += [names['poles'].count(None), names['left'], len(names['tree'])]
    return out


def judge_21(spec):
    n, (first, second), asked, later = spec['n'], spec['leave'], spec['asked'], spec['later']
    assert 8 <= n <= 12 and first != second and first not in asked and later in asked and second != later and min(asked) < first < max(asked), spec
    head = [f'poles = list(range({n}))', f'tree = list(range({n}))']        # each bird is named by the pole where it sang at the start
    goes = lambda pole: [f'poles[{pole}] = None', f'tree.remove({pole})']
    one, two = names_after(head + goes(first)), names_after(head + goes(first) + goes(second))
    out = []
    for bird in asked:
        out += [one['poles'].index(bird), one['tree'].index(bird)]
    return out + [two['poles'].index(later), two['tree'].index(later), len(two['poles']), len(two['tree'])]


ARRAY_ACTS = {      # what a program may want to do with the row, as Python on a list. A static structure allows what leaves its size alone
    'change': ['poles[{p}] = "shama"'], 'empty': ['poles[{p}] = None'], 'read': ['bird = poles[{p}]'], 'swap': ['poles[{p}], poles[{q}] = poles[{q}], poles[{p}]'],
    'count': ['empty = poles.count(None)'], 'fill': ['for i in range(len(poles)):', '    poles[i] = "dove"'],
    'add': ['poles.append(None)'], 'take': ['del poles[{p}]'], 'between': ['poles.insert({p} + 1, None)'], 'last': ['poles.pop()'],
}


def can_21(spec):
    n, done, out = spec['n'], [f'poles = [None] * {spec["n"]}'], []
    assert n != 6 and len(spec['acts']) == 5, spec
    for act in spec['acts']:
        lines = [line.format(p=act.get('pole'), q=act.get('other')) for line in ARRAY_ACTS[act['do']]]
        assert 'None]' not in ''.join(lines) and '[None' not in ''.join(lines), (act, lines)      # the act names the poles that it needs
        if len(names_after(done + lines)['poles']) == n:
            done, tick = done + lines, 'can'
        else:
            tick = 'cannot'
        out.append(tick)
    return out + [len(names_after(done)['poles'])]


# ----------------------------------------------------------------------------- B2.3.1
JUICE_PY = C1['py_juice']        # the juice machine: eight lines
STOPS_NAME = word('stops', 'stop', 'it stops', 'error', 'NameError')


def juice_lines(spec, order=tuple(range(1, 9))):
    """The eight lines that a question shows: the printed program with other numbers. order: the printed line
    numbers in the order in which the question shows the lines."""
    lines = list(spec['lines'])
    assert sorted(order) == list(range(1, 9)), order
    kin([lines[order.index(n)] for n in range(1, 9)], JUICE_PY)
    return lines


def juice_screen(run):
    """What a learner types for the screen: the three numbers with spaces or with commas, or the word stops."""
    if run['error']:
        assert run['error'] == 'NameError' and not run['says'], run
        return STOPS_NAME
    assert len(run['says']) == 1, run
    return word(run['says'][0], run['says'][0].replace(' ', ','))


def move_line(lines, x, y):
    """Line x stands just after line y. The other lines keep their order."""
    rest = [line for i, line in enumerate(lines, 1) if i != x]
    at = y if y < x else y - 1
    return rest[:at] + [lines[x - 1]] + rest[at:]


def cup_31(spec):
    lines, n = juice_lines(spec), spec['cup']
    assert n in (2, 3), spec
    before = lines + lines[3:8] * (n - 2)       # the cups before this one, each to its line 8
    rows = []
    for last in (4, 5, 6, 7):
        names = names_after(before + lines[3:last])
        rows.append([names[name] for name in ('oranges', 'cups', 'sold', 'takings')])
    assert rows[0] == spec['given'], (rows[0], spec)        # the row that the question gives
    return rows[1] + rows[2] + rows[3]


def swapped_31(spec):
    lines, n = juice_lines(spec, (1, 2, 3, 4, 5, 7, 6, 8)), spec['cups']
    right = [lines[i] for i in (0, 1, 2, 3, 4, 6, 5, 7)]
    gecko, book = printed.script(lines + lines[3:8] * (n - 1)), printed.script(right + right[3:8] * (n - 1))
    assert gecko['error'] is None and book['error'] is None and len(gecko['says']) == n >= 3, spec
    assert book['names']['sold'] == n and book['names']['cups'] >= 0 and book['names']['oranges'] >= 0, book['names']      # the machine can make this many cups
    third = [int(line.split()[2]) for line in gecko['says']]
    return [third[0], third[1], third[n - 1], book['names']['takings']]      # the cash box holds what the right program counts


def moved_31(spec):
    lines, places = juice_lines(spec), spec['places']
    assert len(set(places)) == 3 and set(places) <= {1, 2, 3, 4, 5, 8}, spec
    runs = [printed.script(move_line(lines, 7, y)) for y in places]
    assert 0 < sum(run['error'] is not None for run in runs) < 3, spec
    return [juice_screen(run) for run in runs]


def pairs_31(spec):
    lines, out = juice_lines(spec), []
    was = printed.script(lines)
    assert was['error'] is None and len(was['says']) == 1, was
    for a, b in spec['pairs']:
        assert 1 <= a < b <= 8, spec
        other = list(lines)
        other[a - 1], other[b - 1] = lines[b - 1], lines[a - 1]
        run = printed.script(other)
        out.append('can' if run['error'] is None and run['says'] == was['says'] else 'cannot')
    assert len({(a, b) for a, b in spec['pairs']}) == 6 and out.count('can') == 3, spec
    return out


def early_31(spec):
    x, y = spec['moved']
    lines = list(spec['lines'])
    assert lines == move_line(JUICE_PY, x, y) and 1 <= y < x - 1 and (x, y) != (7, 2), spec      # the printed program itself, and not the printed question
    run, was = printed.script(lines), printed.script(JUICE_PY)
    if run['error']:
        # Java's rule, written again here: a name must be declared above the line that uses it. In a program with no
        # branch and no loop, that is the line where Python stops. So Java refuses the program and runs nothing.
        assert run['error'] == 'NameError' and run['line'] == y + 1, run
        return [run['line'] - 1, 0, 'Java']
    assert run['says'] != was['says'] and run['ran'] == list(range(1, 9)), run
    return [8, 8, 'neither']


def turn_31(spec):
    py, java, last = spec['py'], spec['java'], spec['last']
    places = ('front', 'left', 'right')
    assert len(py) == 2 and re.fullmatch(r'front, left, right = "[a-z ]+", "[a-z ]+", "[a-z ]+"', py[0]), py
    assert sorted(re.fullmatch(r'front, left, right = (\w+), (\w+), (\w+)', py[1]).groups()) == sorted(places), py
    start, want = names_after(py[:1]), names_after(py)
    dishes = [start[n] for n in places]
    assert len(set(dishes)) == 3 and not set(dishes) & set(C1['dishes'].values()) and all(want[n] != start[n] for n in places), spec
    assert len(java) == 4 and re.fullmatch(r'String keep = (front|left|right);', java[0]) and all(re.fullmatch(r'(front|left|right) = ___;', line) for line in java[1:]), java

    def run(lines):      # each Java line puts one value into one name, as the same line does in Python
        return names_after(py[:1] + [line.replace('String ', '').rstrip(';') for line in lines])

    fits = [fill for fill in itertools.product(places + ('keep',), repeat=3)
            if all(run([java[0]] + [line.replace('___', name) for line, name in zip(java[1:], fill)])[n] == want[n] for n in places)]
    assert len(fits) == 1, fits      # one way to fill the three gaps moves the dishes as the Python line does
    saved = java[0][len('String keep = '):-1]
    assert last == java[3].replace('___', saved), spec
    broken = run([line.replace('___', name) for line, name in zip(java[1:3], fits[0])] + [last])
    now = [broken[n] for n in places]
    lost, twice = [d for d in dishes if d not in now], [d for d in dishes if now.count(d) == 2]
    assert len(lost) == 1 and len(twice) == 1, now
    return list(fits[0]) + lost + twice


COUNT_JOBS = [re.sub(r'\d+', '#', line.strip()) for line in C1['py_count']]      # the five lines of the count, without their numbers


def count_31(spec):
    lines, fault = list(spec['lines']), spec['fault']
    assert len(lines) == 5 and lines[2].startswith('while ') and lines[3].startswith('    ') and not lines[4].startswith(' '), lines
    as_page = lines if fault == 'never' else lines[:3] + ['    ' + lines[4], lines[3].strip()]      # for the fault "one", the two last lines stand the other way round
    kin(as_page, C1['py_count'])
    n, k = int(re.search(r'\d+', lines[0]).group()), int(re.search(r'\d+', lines[2]).group())
    assert as_page[4] == f'oranges = oranges - {k}' and n % k != 0 and n >= 2 * k, spec
    run = printed.script(lines, limit=20000)
    if fault == 'never':
        assert run['error'] == 'TooLong', run
    else:
        assert fault == 'one' and run['error'] is None and run['names']['sold'] == 1, run
    mended = names_after(lines[:4] + ['    ' + lines[4]])
    assert mended['sold'] * k + mended['oranges'] == n and 0 < mended['oranges'] < k, mended      # every orange is in a cup or is left over
    job = {COUNT_JOBS[3]: 'the line that counts a cup', COUNT_JOBS[4]: 'the line that takes the oranges'}[re.sub(r'\d+', '#', lines[4])]      # what the line outside the loop does
    return [job, mended['sold'], mended['oranges']]


# ----------------------------------------------------------------------------- B2.3.2
SITUPS_PY = C2['py_situps']      # the chain of five tests: fourteen lines
GRADE_LIST = ['A', 'B', 'C', 'D', 'E', 'none']


def chain_run(lines, value, name='situps'):
    """A chain of if and elif, run for one value: the tests that are asked, the one that is true (or None), the grade."""
    lines = [f'{name} = {value}'] + list(lines[1:])
    run = printed.script(lines)
    assert run['error'] is None, run
    asked = [n for n in run['ran'] if re.match(r'(if|elif) ', lines[n - 1])]
    last = asked[-1]
    true = lines[last - 1].split(' ', 1)[1].rstrip(':') if last + 1 in run['ran'] else None      # the branch under a true test runs
    return asked, true, run['names']['grade']


def tests_32(spec):
    out = []
    assert len(set(spec['counts'])) == 4 and not set(spec['counts']) & {38, 36, 43, 42, 31, 30}, spec      # not the counts of the printed pages
    for n in spec['counts']:
        asked, true, grade = chain_run(SITUPS_PY, n)
        out += [len(asked), true or 'none', grade]
    return out


def first_32(spec):
    out = []
    book = {n: chain_run(SITUPS_PY, n)[2] for n in range(0, 61)}
    assert len(set(spec['tests'])) == 3 and sorted(spec['tests']) != ['situps > 43', 'situps >= 42', 'situps >= 43'], spec
    for test in spec['tests']:
        lines = [SITUPS_PY[0], f'if {test}:'] + SITUPS_PY[2:]
        differ = [n for n in range(0, 61) if chain_run(lines, n)[2] != book[n]]
        assert len(differ) <= 1, (test, differ)
        out += ['not the same' if differ else 'same grades', str(differ[0]) if differ else 'no count']
    return out


def ifs_32(spec):
    lines = list(spec['lines'])
    assert lines == [re.sub(r'^elif ', 'if ', line) for line in SITUPS_PY] and lines != SITUPS_PY, lines
    out = [chain_run(lines, n)[2] for n in spec['counts']]
    x = spec['asked']
    assert len(set(spec['counts'])) == 3 and x in spec['counts'] and chain_run(lines, x)[2] != chain_run(SITUPS_PY, x)[2], spec
    return out + [len(chain_run(SITUPS_PY, x)[0]), len(chain_run(lines, x)[0])]


def chain_tests(lines):
    """The tests of a chain, each with the line of its branch."""
    return [(re.sub(r'^(if|elif) ', '', line), lines[i + 1]) for i, line in enumerate(lines) if re.match(r'(if|elif) ', line)]


def order_32(spec):
    lines = list(spec['lines'])
    mine, book = chain_tests(lines), chain_tests(SITUPS_PY)
    moved = [i for i in range(5) if mine[i] != book[i]]
    shape = lambda line: re.sub(r'^(if|elif) .*', '?', re.sub(r'"\w+"', '"#"', line))      # a line without its test and without its grade
    assert len(lines) == 14 and [shape(line) for line in lines] == [shape(line) for line in SITUPS_PY] and lines[11:] == SITUPS_PY[11:], lines
    assert len(moved) == 2 and moved[1] == moved[0] + 1 and mine[moved[0]] == book[moved[1]] and mine[moved[1]] == book[moved[0]] and moved != [2, 3], moved      # two neighbours change places, each with its branch
    assert lines[1].startswith('if ') and all(lines[i].startswith('elif ') for i in (3, 5, 7, 9)), lines
    got = {chain_run(lines, n)[2] for n in range(0, 61)}
    never = [g for g in GRADE_LIST if g not in got]
    assert len(never) == 1 and len(set(spec['counts'])) == 3, never
    return [chain_run(lines, n)[2] for n in spec['counts']] + never


STATION_PY = C2['py_station']


def station_run(lines, pupil):
    sex, age = pupil
    assert sex in ('boy', 'girl') and 10 <= age <= 19, pupil
    run = printed.script([f'boy = {sex == "boy"}', f'age = {age}'] + list(lines))
    assert run['error'] is None and len(run['says']) <= 1, run
    return run['says'][0] if run['says'] else 'nothing'


def pupil_32(spec):
    pupils = [tuple(p) for p in spec['pupils']]
    assert len(set(pupils)) == 5 and sorted(pupils) != sorted(tuple(p) for p in C2['pupils']), pupils
    goes = [station_run(STATION_PY[2:], p) == 'pull-ups' for p in pupils]
    other = [line.replace(' and ', ' or ') for line in STATION_PY[2:]]
    assert other != STATION_PY[2:] and {(sex == 'boy', age >= 15) for sex, age in pupils} == {(True, True), (True, False), (False, True), (False, False)}, pupils
    return ['can' if g else 'cannot' for g in goes] + [sum(station_run(other, p) == 'pull-ups' for p in pupils)]


def nested_32(spec):
    cases = [tuple(c) for c in spec['cases']]
    assert len(cases) == 2 and cases != [tuple(c) for c in C2['cases']], cases
    out = []
    for case in cases:
        out += [station_run(C2['py_nested_a'], case), station_run(C2['py_nested_b'], case)]
    assert out[:2] != out[2:], out      # the two pupils fare differently
    return out


def table_grade(cuts, n):
    """The grade of a count in a table of bands: cuts holds the lowest count of each grade from A to E."""
    for grade, cut in zip(GRADE_LIST, cuts):
        if n >= cut:
            return grade
    return 'none'


def long_chain(cuts):
    """The chain that names both ends of every band, as the page prints its first lines."""
    lines = [SITUPS_PY[0], f'if situps > {cuts[0] - 1}:', '    grade = "A"']
    for j in range(1, 5):
        lines += [f'elif situps >= {cuts[j]} and situps <= {cuts[j - 1] - 1}:', f'    grade = "{GRADE_LIST[j]}"']
    return lines + ['else:', '    grade = "none"', SITUPS_PY[13]]


def short_chain(cuts):
    """The chain of the page for a table: each cut is named once."""
    lines = [SITUPS_PY[0], f'if situps > {cuts[0] - 1}:', '    grade = "A"']
    for j in range(1, 5):
        lines += [f'elif situps >= {cuts[j]}:', f'    grade = "{GRADE_LIST[j]}"']
    return lines + ['else:', '    grade = "none"', SITUPS_PY[13]]


def numbers_changed(a, b):
    x, y = re.findall(r'\d+', '\n'.join(a)), re.findall(r'\d+', '\n'.join(b))
    assert len(x) == len(y)
    return sum(m != n for m, n in zip(x, y))


def bands_32(spec):
    lines, grade, start, n = list(spec['lines']), spec['grade'], spec['start'], spec['count']
    cuts = [43, 40, 37, 34, 31]
    assert short_chain(cuts) == SITUPS_PY and lines == long_chain(cuts) and lines[:7] == C2['py_long'], lines
    counts = range(20, 56)
    assert all(chain_run(lines, c)[2] == chain_run(SITUPS_PY, c)[2] == table_grade(cuts, c) for c in counts)      # the two chains give the grades of the table
    j = GRADE_LIST.index(grade)
    assert j < 5 and abs(start - cuts[j]) == 1, spec
    new = list(cuts)
    new[j] = start
    long_new, short_new = long_chain(new), short_chain(new)
    assert all(chain_run(long_new, c)[2] == chain_run(short_new, c)[2] == table_grade(new, c) for c in counts)
    moved = [c for c in counts if table_grade(new, c) != table_grade(cuts, c)]
    assert moved == [n], (moved, n)       # one count changes its grade
    forgetful = list(lines)
    forgetful[1 + 2 * j] = long_new[1 + 2 * j]      # only the test for this grade is changed
    assert forgetful != lines
    return [numbers_changed(lines, long_new), numbers_changed(SITUPS_PY, short_new), chain_run(forgetful, n)[2], table_grade(new, n)]


def gates(chain, other):
    """A chain of the shuttle run as lines of Python, from the data of the page."""
    lines = []
    for i, g in enumerate(chain):
        lines += [('elif ' if i else 'if ') + f"time {g['op']} {g['n']}:", f'    grade = "{g["grade"]}"']
    return lines + ['else:', f'    grade = "{other}"']


def shuttle_32(spec):
    one, two = [list(lines) for lines in spec['lines']]
    assert one == gates(C2['chain_p'], C2['other_p']) and two == gates(C2['chain_q'], C2['other_q']), spec['lines']
    times = spec['times']
    assert len(set(times)) == 3 and all(re.fullmatch(r'\d+\.\d\d?', t) for t in times) and '10.4' not in times and '10.35' not in times, times
    out, differ = [], 0
    for t in times:
        grades = [names_after([f'time = {t}'] + chain)['grade'] for chain in (one, two)]
        differ += grades[0] != grades[1]
        assert len(t.split('.')[1]) == 2 or grades[0] == grades[1], (t, grades)       # with one decimal place the chains agree
        out += grades
    assert differ == 1, (times, out)
    return out


WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
NTH_TEST = ['the first test', 'the second test', 'the third test']


def days_32(spec):
    monday = C2['py_monday']
    out, keeps = [], []
    assert len(set(spec['tests'])) == 3 and monday[1][3:-1] not in spec['tests'], spec      # not the test of the printed question
    for i, test in enumerate(spec['tests']):
        off = [day for day in WEEK if printed.script([f'day = "{day}"', f'if {test}:'] + monday[2:])['says'] == ['Monday off']]
        out.append(len(off))
        if off == ['Saturday', 'Sunday']:
            keeps.append(NTH_TEST[i])
    assert len(keeps) == 1, (spec, keeps)
    return out + keeps


# What Java makes of each thing that a gap may be filled with. None: it is not Java here, or it does not compare what is meant.
# `==` between two strings compiles, but it asks whether they are the same object, so it is not the test.
JAVA_MEANS = {'!': ' not ', '&&': ' and ', '||': ' or ', '.equals': ' == ', 'situps': 'situps', 'age': 'age',
              'not': None, 'and': None, 'or': None, '~': None, '!=': None, '==': None, '.is': None, '=': None, 'grade': None, '37': '37'}
JAVA_GRID = [dict(boy=boy, age=age, situps=situps, grade=grade, day=day)
             for boy in (True, False) for age in (12, 14, 15, 16) for situps in (30, 31, 34, 36, 37, 39, 40, 42, 43) for grade in ('A', 'E', 'none') for day in ('Saturday', 'Sunday', 'Monday')]


def java_32(spec):
    out = []
    assert len({row['py'] for row in spec['rows']}) == 3, spec
    for row in spec['rows']:
        want = [eval(row['py'], {}, dict(values)) for values in JAVA_GRID]
        assert row['java'].count('___') == len(row['options']) and len(set(want)) == 2, row
        fits = []
        for fill in itertools.product(*row['options']):
            if any(JAVA_MEANS[word] is None for word in fill):
                continue
            text = row['java']
            for word in fill:
                text = text.replace('___', JAVA_MEANS[word], 1)
            text = text.replace('.equals', ' == ')      # the Java that the question itself prints
            try:
                got = [bool(eval(text, {}, dict(values))) for values in JAVA_GRID]
            except Exception:
                continue
            if got == want:
                fits.append(fill)
        assert len(fits) == 1, (row, fits)      # one filling is Java and says the same as the Python
        out += list(fits[0])
    return out


# ----------------------------------------------------------------------------- B2.3.3
LETTERS_PY = C3['py_letters']
assert LETTERS_PY[0] == 'batter = 90' and LETTERS_PY[2] == 'while batter >= 20:', LETTERS_PY


@functools.lru_cache(maxsize=None)
def letters_run(bowl, test=None):
    """The program of the first page with another bowl, and with another test in line 3 if one is given: the tests
    asked, the passes, and the two numbers that it prints."""
    lines = [f'batter = {bowl}'] + list(LETTERS_PY[1:])
    if test is not None:
        lines[2] = f'while {test}:'
    run = printed.script(lines, limit=5000)
    assert run['error'] is None and len(run['says']) == 1, (bowl, test, run['error'])
    made, batter = (int(x) for x in run['says'][0].split())
    asked, passes = run['ran'].count(3), run['ran'].count(4)
    assert asked == passes + 1 and passes == made, (bowl, test, asked, passes, made)
    return dict(asked=asked, passes=passes, made=made, batter=batter)


def bowl_33(spec):
    out, low = [], []
    for bowl in spec['bowls']:
        run = letters_run(bowl)
        out += [run['asked'], run['passes'], run['made'], run['batter']]
        if not run['passes']:
            low.append(bowl)
    assert len(low) == 1, spec
    return out + [f'{low[0]} ml']


DIFFERS_33 = {'even': 'for a bowl that is a multiple of 20 ml', 'rest': 'for a bowl that is not a multiple of 20 ml', 'none': 'for no bowl'}


@functools.lru_cache(maxsize=None)
def test_differs(test):
    """The bowls of 20 ml or more for which a program with this test prints other numbers than the page's program."""
    bowls = range(20, 241)
    prints = lambda bowl, t: (letters_run(bowl, t)['made'], letters_run(bowl, t)['batter'])
    apart = {b for b in bowls if prints(b, test) != prints(b, None)}
    even = {b for b in bowls if b % 20 == 0}
    kind = 'none' if not apart else 'even' if apart == even else 'rest' if apart == set(bowls) - even else None
    assert kind, (test, sorted(apart)[:8])
    return kind


def test_33(spec):
    out = []
    for test in spec['tests']:
        run = letters_run(spec['bowl'], test)
        out += [run['made'], run['batter'], DIFFERS_33[test_differs(test)]]
    return out


JOBS_33 = {       # which loop suits a job, typed again here
    'fold each of the 60 love letters in a tin': 'for', 'stick a label on each of 3 tins': 'for',
    'add up the counts of four evenings': 'for', 'write a tag for each of 12 orders': 'for',
    'toast a wafer until it is golden': 'while', 'scoop while the bowl holds a ladle or more': 'while',
    'fan the charcoal until it glows': 'while', 'take orders until the batter runs out': 'while'}


def loop_33(spec):
    bowl, lines = spec['bowl'], list(C3['py_count'])
    assert lines[0] == 'batter = 90', lines
    run = printed.script([f'batter = {bowl}'] + lines[1:])
    assert run['error'] is None and run['says'], run
    wafer, left = (int(x) for x in run['says'][-1].split())
    assert wafer == len(run['says'])                # the last value of the loop variable is also the number made
    w = letters_run(bowl)
    if left < 0:
        fault = 'takes batter that the bowl does not hold'
    elif w['made'] > wafer:
        fault = 'stops with a ladle or more still in the bowl'
    else:
        assert (w['made'], w['batter']) == (wafer, left), (w, wafer, left)
        fault = 'makes as many as the other program'
    return [wafer, left, w['made'], w['batter'], fault] + [JOBS_33[job] for job in spec['jobs']]


def py_values(header):
    """The values that the variable of a Python counting loop takes, by running the header."""
    m = re.fullmatch(r'for (\w+) in range\(\d+(, \d+){0,2}\):', header)
    assert m, header
    run = printed.script([header, f'    print({m.group(1)})'], limit=2000)
    assert run['error'] is None, (header, run['error'])
    return [int(x) for x in run['says']]


def java_values(header, limit=200):
    """Java's rule for a counting loop, written again in Python: the values that the variable takes. None when the
    step is not a statement, so that Java does not compile the header. 'never' when the loop goes past the limit."""
    m = re.fullmatch(r'for \(int (\w+) = (-?\d+); (\w+) (<=|>=|<|>) (-?\d+); (.+)\) \{', header)
    assert m and m.group(1) == m.group(3), header
    name, start, bound, step = m.group(1), int(m.group(2)), int(m.group(5)), m.group(6)
    test = {'<': lambda v: v < bound, '<=': lambda v: v <= bound, '>': lambda v: v > bound, '>=': lambda v: v >= bound}[m.group(4)]
    if step == name + '++':
        move = lambda v: v + 1
    elif step == name + '--':
        move = lambda v: v - 1
    elif re.fullmatch(name + r' \+= \d+', step):
        move = lambda v: v + int(step.split()[-1])
    elif re.fullmatch(name + r' = \d+', step):
        move = lambda v: int(step.split()[-1])
    else:
        assert re.fullmatch(name + r' \+ \d+', step), header
        return None
    values, v = [], start
    while test(v):
        values.append(v)
        if len(values) > limit:
            return 'never'
        v = move(v)
    return values


def header_33(spec):
    out = []
    for h in spec['headers']:
        values = py_values(h['text']) if h['lang'] == 'Python' else java_values(h['text'])
        assert isinstance(values, list) and values, h
        out += [values[0], values[-1], len(values)]
    return out


def loop_pieces(lines):
    """A program with one while loop at its left edge: the lines before it, its test, its body, the lines after it."""
    at = [i for i, line in enumerate(lines) if line.startswith('while ')]
    assert len(at) == 1 and lines[at[0]].endswith(':'), lines
    end = at[0] + 1
    while end < len(lines) and lines[end].startswith('    '):
        end += 1
    assert end > at[0] + 1, lines
    return lines[:at[0]], lines[at[0]][6:-1], [line[4:] for line in lines[at[0] + 1:end]], lines[end:]


def after_passes(lines, passes):
    """What the names hold after this many passes of the loop. The test must be true before each of them."""
    before, test, body, _ = loop_pieces(lines)
    space = {}
    exec('\n'.join(before), space)
    for _ in range(passes):
        assert eval(test, space), (lines, passes)
        exec('\n'.join(body), space)
    return space


def line_33(spec):
    lines, bowl = spec['lines'], spec['bowl']
    page = [f'batter = {bowl}'] + list(LETTERS_PY[1:])
    assert len(lines) == len(page) and lines != page and len([line for line in lines if line not in page]) <= 1, lines   # one change
    two = after_passes(lines, 2)
    out = [two['made'], two['batter']]
    run = printed.script(lines, limit=4000)
    if run['error'] == 'TooLong':
        return out + ['never ends', after_passes(lines, 10)['batter']]
    assert run['error'] is None and len(run['says']) == 1, run['error']
    made, batter = (int(x) for x in run['says'][0].split())
    same = (made, batter) == (letters_run(bowl)['made'], letters_run(bowl)['batter'])
    return out + ['prints the same numbers' if same else 'prints other numbers', made, batter]


def second_33(spec):
    tin, lines = spec['tin'], spec['lines']
    assert lines[2] == f'while batter >= 20 ___ made ___ {tin}:' and lines[:2] + lines[3:] == LETTERS_PY[:2] + LETTERS_PY[3:], lines

    @functools.lru_cache(maxsize=None)
    def run(bowl, join, sign):
        r = printed.script([f'batter = {bowl}', lines[1], f'while batter >= 20 {join} made {sign} {tin}:'] + lines[3:], limit=20000)
        if r['error'] == 'TooLong':         # a test that stays true: the loop never ends
            return None
        assert r['error'] is None and len(r['says']) == 1, (bowl, join, sign, r['error'])
        return tuple(int(x) for x in r['says'][0].split())

    def wanted(bowl):       # what Grandma asks for: a ladle at a time, never more than a tin, never from too little batter
        made = min(tin, bowl // 20)
        return made, bowl - 20 * made

    trial = (20 * tin + 300, 20 * tin + 10, 20 * tin, 20 * (tin - 3) + 10, 15)
    fits = [(join, sign) for join in ('and', 'or') for sign in ('<', '<=', '==', '>') if all(run(b, join, sign) == wanted(b) for b in trial)]
    assert len(fits) == 1, fits
    out = list(fits[0])
    for bowl in spec['bowls']:
        made, batter = run(bowl, *fits[0])
        out += [made, batter, 'both at once' if made == tin and batter < 20 else 'the tin was full' if made == tin else 'the batter ran low']
    cases = ((20 * tin + 300, True), (20 * tin + 10, True), (20 * (tin - 3) + 10, False))      # a bowl, and whether the tin is full at the end
    options = [f'made == {tin}', 'batter < 20', f'made < {tin}', 'batter >= 20']
    tells = [o for o in options if all(eval(o, dict(zip(('made', 'batter'), run(bowl, *fits[0])))) == full for bowl, full in cases)]
    assert len(tells) == 1, tells
    return out + tells


RUN_ENVS = [dict(batter=b, made=m, n=n, plate=p, tins=t) for b in (0, 19, 20, 90) for m in (0, 59, 60) for n in (0, 1, 5) for p in ((), ('fish',)) for t in (0, 1, 3)]


def body_runs(lang, text, env):
    """Whether the body of a loop runs at least once when the names hold the values of env."""
    if lang == 'Python':
        run = printed.script([f'{k} = {list(v) if isinstance(v, tuple) else v!r}' for k, v in env.items()] + ['passes = 0', text, '    passes = passes + 1', '    break'])
        assert run['error'] is None, (text, run['error'])
        return run['names']['passes'] == 1
    assert lang == 'Java', lang             # Java's rules, written again in Python
    if text.startswith('do {'):
        return True
    ops = {'<': lambda a, b: a < b, '<=': lambda a, b: a <= b, '>': lambda a, b: a > b, '>=': lambda a, b: a >= b}
    value = lambda word: env[word] if word in env else int(word)
    m = re.fullmatch(r'while \((\w+) (<=|>=|<|>) (\w+)\) \{', text)
    if m:
        return ops[m.group(2)](value(m.group(1)), value(m.group(3)))
    m = re.fullmatch(r'for \(int (\w+) = (\w+); \1 (<=|>=|<|>) (\w+); \1(\+\+|--)\) \{', text)
    assert m, text
    return ops[m.group(3)](value(m.group(2)), value(m.group(4)))


@functools.lru_cache(maxsize=None)
def can_skip(lang, text):
    return not all(body_runs(lang, text, env) for env in RUN_ENVS)


def runs_33(spec):
    out = ['can' if can_skip(loop['lang'], loop['text']) else 'cannot' for loop in spec['loops']]
    ask = spec['ask']
    loop = spec['loops'][ask['loop'] - 1]
    base = dict(batter=90, made=0, n=5, plate=('fish',), tins=3, colour=0)
    assert body_runs(loop['lang'], loop['text'], base)
    assert ask['o'][-1] == 'no value' and re.search(r'\b%s\b' % ask['name'], loop['text']), ask
    value = lambda o: tuple(ast.literal_eval(o)) if o.startswith('[') else ast.literal_eval(o)
    fits = [o for o in ask['o'][:-1] if not body_runs(loop['lang'], loop['text'], dict(base, **{ask['name']: value(o)}))]
    assert len(fits) == (1 if out[ask['loop'] - 1] == 'can' else 0), (ask, fits)     # a loop that always runs has no such value
    return out + (fits or ['no value'])


TOP_33 = ['colour = 0', 'while colour < 100:', '    colour = colour + 40', 'print(colour)']     # the cousin's loop, as the page describes it


def place_33(spec):
    toast = list(C3['py_toast'])
    assert spec['top'] == TOP_33 and toast[0] == 'colour = 0' and toast[2] == TOP_33[2], (spec['top'], toast)
    out, apart = [], []
    for start in spec['starts']:
        row = []
        for lines in (toast, TOP_33):
            run = printed.script([f'colour = {start}'] + lines[1:], limit=2000)
            assert run['error'] is None and len(run['says']) == 1, run['error']
            row += [run['ran'].count(3), int(run['says'][0])]
        out += row
        apart.append((row[:2] != row[2:], start < 100))
    assert all(differs == (not first_true) for differs, first_true in apart) and any(differs for differs, _ in apart), apart
    return out + ['already false']


def stove_33(spec):
    lines, mended = spec['lines'], spec['mended']
    kin(lines, C3['py_moulds'])
    assert mended == lines[:4] + ['        if batter < 20:', '            break'] + lines[4:], mended
    out = []
    for program in (lines, mended):
        run = printed.script(program, limit=5000)
        assert run['error'] is None and len(run['says']) == 1, run['error']
        out += [int(x) for x in run['says'][0].split()]
        if program is lines:
            out.append(run['ran'].count(3))
    moulds = int(re.fullmatch(r'    for mould in range\((\d+)\):', lines[3]).group(1))
    probe = printed.script([f'batter = {20 * (moulds + 1)}'] + mended[1:], limit=5000)       # a bowl that meets the break in its second round
    assert probe['error'] is None and 6 in probe['ran'], probe
    after = probe['ran'][probe['ran'].index(6) + 1]
    return out + [{3: 'the inner loop only', 9: 'both loops'}[after]]


def java_33(spec):
    out = []
    for row in spec['rows']:
        m = re.fullmatch(r'for (\w+) in (range\([\d, ]+\)|plate|evenings):', row['py'])
        assert m and row['java'].count('___') == len(row['options']), row
        name, what = m.groups()
        fits = []
        for choice in itertools.product(*row['options']):
            java = row['java']
            for c in choice:
                java = java.replace('___', c, 1)
            if what.startswith('range'):
                same = java_values(java) == py_values(row['py'])
            else:       # a loop over a list: the type of an item, the item, a colon, the list
                same = java == 'for (%s %s : %s) {' % ({'plate': 'String', 'evenings': 'int'}[what], name, what)
            if same:
                fits.append(choice)
        assert len(fits) == 1, (row, fits)
        out += list(fits[0])
    return out


HALF_PY = C3['py_half']
assert HALF_PY[0] == 'left = 60' and HALF_PY[2] == 'while left > 1:', HALF_PY


@functools.lru_cache(maxsize=None)
def half_run(start):
    run = printed.script([f'left = {start}'] + list(HALF_PY[1:]), limit=2000)
    assert run['error'] is None and len(run['says']) == 1, (start, run['error'])
    return tuple(int(x) for x in run['says'][0].split())


def half_33(spec):
    start, days = spec['start'], spec['days']
    lasted, left = half_run(start)
    tin = []
    for day in range(1, lasted + 1):        # the same body, run for a fixed number of days
        run = printed.script([f'left = {start}', HALF_PY[1], f'for day in range({day}):'] + list(HALF_PY[3:]))
        assert run['error'] is None, run['error']
        tin.append(run['names']['left'])
    assert tin[-1] == left, (tin, left)
    fits = [s for s in range(1, 400) if half_run(s) == (days, 1)]
    assert fits and fits == list(range(fits[0], fits[-1] + 1)), fits
    return [strs(tin), lasted, left, fits[0], fits[-1]]


def knot_33(spec):
    n, flower, knot = spec['n'], spec['flower'], spec['knot']
    says = []
    for program in spec['programs']:
        kin(program, C3['py_garland_a'])
        run = printed.script(program)
        assert run['error'] is None and len(run['says']) == 1, run['error']
        says.append(run['says'][0])
    string, ring = flower + (knot + flower) * (n - 1), (flower + knot) * n
    assert len(says) == 3 and says.count(string) == 1 and says.count(ring) == 1, (says, string, ring)
    return [said(s) for s in says] + [string.count(knot), ring.count(knot), f'program {says.index(string) + 1}', f'program {says.index(ring) + 1}']


def word_leads(word):
    """Where the printed loop goes on after `continue` or `break`: with the next item, or below the loop."""
    lines = list(C3['py_yusheng'])
    assert lines[4].strip() == 'continue' and lines[2].startswith('for ') and lines[6].startswith('print'), lines
    lines[4] = lines[4].replace('continue', word)
    run = printed.script(lines)
    assert run['error'] is None and 5 in run['ran'], run
    return {3: 'this pass', 7: 'the whole loop'}[run['ran'][run['ran'].index(5) + 1]]


def word_33(spec):
    lines = spec['lines']
    kin(lines, C3['py_yusheng'], free=(1,))
    assert lines[0].startswith('plate = [') and lines[4].strip() == 'continue', lines
    plate = ast.literal_eval(lines[0].split(' = ', 1)[1])
    assert set(plate) <= set(C3['plate']) and len(set(plate)) == len(plate) >= 4, plate
    as_printed = printed.script(lines)
    gecko = printed.script(lines[:4] + [lines[4].replace('continue', 'break')] + lines[5:])
    assert as_printed['error'] is None and gecko['error'] is None
    return [int(as_printed['says'][0]), int(gecko['says'][0]), len(plate) - gecko['ran'].count(4), word_leads('continue'), word_leads('break')]


# ----------------------------------------------------------------------------- B2.3.4
FUNCS_34 = list(C4['py_notices'][:9])           # the two functions of the page
assert FUNCS_34[0].startswith('def plural(') and FUNCS_34[5].startswith('def notice(') and FUNCS_34[4] == '', FUNCS_34
THINGS_34 = ('bin', 'lamp', 'gate', 'pump', 'door', 'tap', 'sign', 'pipe', 'ramp', 'cart')
PAGE_WORDS_34 = ('lift', 'hour', 'block', 'letter', 'box', 'day')       # the words that the page itself passes to plural
assert not set(THINGS_34) & set(PAGE_WORDS_34)


def after_34(tail, funcs=None, limit=None):
    """A run of the page's two functions with these lines after them. The first of these lines is line 11, as on the page."""
    return printed.script(list(funcs or FUNCS_34) + [''] + list(tail), limit=limit)


def call_34(spec):
    lifts, hours = spec['call']
    assert type(lifts) is int and type(hours) is int and (lifts, hours) not in ((1, 2), (2, 1), (3, 1)), spec     # not a call of the page
    run = after_34([f'print(notice({lifts}, {hours}))'])
    assert run['error'] is None and len(run['says']) == 1, run
    first, second, whole = run['ends']          # the calls in the order in which they end
    assert [e['name'] for e in run['ends']] == ['plural', 'plural', 'notice'] and whole['value'] == run['says'][0], run['ends']
    starts = [i for i, line in enumerate(run['ran']) if line == 2]          # line 2 is the first line that runs in each call of plural
    assert len(starts) == 2, run['ran']
    in3 = [run['ran'][i + 1] == 3 for i in starts]
    where = {(True, False): 'the first call of plural only', (False, True): 'the second call of plural only', (True, True): 'both calls of plural', (False, False): 'neither call of plural'}[tuple(in3)]
    return [whole['names']['lifts'], whole['names']['hours'], said(whole['value']),
            first['names']['n'], '"%s"' % first['names']['word'], said(first['value']),
            second['names']['n'], '"%s"' % second['names']['word'], said(second['value']), where]


def print_34(spec):
    lines = spec['lines']
    kin(lines, C4['py_says'])
    word = re.fullmatch(r'print\(plural\(\d+, "(\w+)"\)\)', lines[5]).group(1)
    assert word in THINGS_34, word
    run = printed.script(lines)
    assert run['error'] is None and run['says'][-1] == 'None' and len(run['says']) in (2, 3), run
    probe = printed.script(C4['py_says'])       # the page's own call: line 3 prints, and line 4 runs after it
    at = probe['ran'].index(3)
    assert probe['ran'][at + 1] == 4 and probe['ends'][0]['value'] is None, probe
    return [len(run['says']), said(run['says'][0], True), said(run['says'][-2], True), said(run['says'][-1], True), 'goes on to its next line', str(probe['ends'][0]['value'])]


def body_34(spec):
    word, header, page = spec['word'], FUNCS_34[0], FUNCS_34[1:4]
    assert word in THINGS_34 and len(spec['cousins']) == 2, spec

    def hands(body, n):
        assert all(line.startswith('    ') for line in body), body
        run = printed.script([header] + list(body) + [f'print(plural({n}, "{word}"))'])
        assert run['error'] is None and len(run['says']) == 1, (body, run)
        return run['says'][0]

    differs = [[n for n in range(-3, 13) if hands(body, n) != hands(page, n)] for body in spec['cousins']]
    same = [i for i, d in enumerate(differs) if not d]
    assert len(same) == 1, differs                          # one cousin never differs
    other = differs[1 - same[0]]
    assert 0 in other and max(other) == 0, other            # the other differs at 0, and at no number above it
    assert {tuple(b) for b in spec['cousins']} != {tuple(C4['py_cousin_1'][1:]), tuple(C4['py_cousin_2'][1:])}     # not the pair that the page prints
    for body in spec['cousins']:                            # with either body, notice needs no change: its lines run as they stand
        run = printed.script([header] + list(body) + FUNCS_34[4:] + ['', 'print(notice(3, 1))'])
        assert run['error'] is None, run
    return [said(hands(page, 0), True), said(hands(spec['cousins'][0], 0), True), said(hands(spec['cousins'][1], 0), True),
            'cousin %d' % (same[0] + 1), '0', 0, 'its header']


def args_34(spec):
    out = []
    assert len(spec['calls']) == 4
    for text in spec['calls']:
        assert text.startswith('plural(') and not re.search(r'"(%s)"' % '|'.join(w for w in PAGE_WORDS_34 if w != 'letter'), text), text
        run = after_34([f'print({text})'])
        assert run['error'] is None and len(run['says']) == 1, (text, run)
        out.append(said(run['says'][0], True))
    return out


def stops_34(lines):
    """Printed lines run as the file notices.py. Returns what they print, the lines that Python names when it stops, as
    (line, function), from the outside in, and the last line of what Python says."""
    says = []
    space = {'print': lambda *parts: says.append(' '.join(str(p) for p in parts))}
    try:
        exec(compile('\n'.join(lines), 'notices.py', 'exec'), space)
    except Exception as error:
        frames = [(f.lineno, f.name) for f in traceback.extract_tb(error.__traceback__) if f.filename == 'notices.py']
        return says, frames, traceback.format_exception_only(type(error), error)[-1].strip()
    return says, [], None


def gecko_did_34(old, new):
    """What a change to one line of notice is, read from the two lines themselves."""
    was, now = ast.parse(old.strip()).body[0], ast.parse(new.strip()).body[0]
    call = lambda node: node.value if isinstance(node.value, ast.Call) else None
    if isinstance(was, ast.Assign) and isinstance(now, ast.Expr) and ast.dump(was.value) == ast.dump(now.value):
        return 'did not keep a result'
    if isinstance(was, ast.Assign) and isinstance(now, ast.Assign) and call(was) and call(now):
        a, b = [ast.dump(x) for x in call(was).args], [ast.dump(x) for x in call(now).args]
        if sorted(a) == sorted(b) and a != b:
            return 'swapped two arguments'
        if len(b) < len(a) and b == a[:len(b)]:
            return 'left out an argument'
        if len(b) > len(a) and b[:len(a)] == a:
            return 'added an argument'
    if isinstance(was, ast.Return) and isinstance(now, ast.Return):
        names = lambda node: [n.id for n in ast.walk(node) if isinstance(n, ast.Name)]
        if set(names(now)) - set(names(was)) <= {'lifts', 'hours'} and set(names(now)) != set(names(was)):      # a name that holds a number stands where a text stood
            return 'joined a number to text'
    raise AssertionError((old, new))


def tries_34(spec):
    lines, page = spec['lines'], list(C4['py_notices'])
    assert len(lines) == len(page) == 12
    kin(lines[9:], page[9:])                                # the two calls at the end, with other numbers
    calls = [tuple(int(x) for x in re.fullmatch(r'print\(notice\((\d+), (\d+)\)\)', line).groups()) for line in lines[10:]]
    assert not set(calls) & {(1, 2), (2, 1), (3, 1)}, calls
    changed = [i + 1 for i in range(9) if lines[i] != page[i]]
    assert len(changed) == 1 and changed[0] in (7, 8, 9), changed          # one line of notice
    at = changed[0]
    says, frames, last = stops_34(lines)
    assert frames and not says, (says, frames)              # the first try prints nothing and stops
    trace = ['Traceback (most recent call last):'] + [f'  File "notices.py", line {n}, in {name}' for n, name in frames] + [last]
    assert spec['trace'] == trace, (spec['trace'], trace)   # the screen that the question shows is what Python says
    assert 'Did you mean' not in last
    inside = {'plural': 'the function plural', 'notice': 'the function notice', '<module>': 'the main program'}[frames[-1][1]]
    mended = lines[:at - 1] + [page[at - 1]] + lines[at:]
    line9 = page[8]
    assert line9.startswith('    return ') and spec['second'] in ('    ' + line9[11:], '    print(' + line9[11:] + ')'), spec['second']
    second = mended[:8] + [spec['second']] + mended[9:]
    says2, frames2, _ = stops_34(second)
    assert not frames2 and says2[-1] == 'None', says2
    return [frames[-1][0], inside, at, gecko_did_34(page[at - 1], lines[at - 1]), len(says2), said(says2[0], True), said(says2[-1], True)]


def third_34(spec):
    name, front = spec['name'], spec['front']
    assert name in ('block', 'day') and spec['last'].count('___') == 1 and len(spec['heads']) == len(spec['gaps']) == len(spec['calls']) == 4
    head = f'def notice({name}, lifts, hours):' if front else f'def notice(lifts, hours, {name}):'    # where the question says the parameter goes
    assert head in spec['heads'], spec['heads']
    page9 = FUNCS_34[8]
    assert spec['last'] == (page9.replace('return ', 'return ___ + ') if front else page9 + ' + ___'), spec['last']

    def shows(gap, call):
        funcs = FUNCS_34[:5] + [head] + FUNCS_34[6:8] + [spec['last'].replace('___', gap)]
        try:
            says, frames, _ = stops_34(funcs + ['', f'print({call})'])
        except SyntaxError:
            return None
        return says[0] if says and not frames else None

    fits = [(g, c) for g in spec['gaps'] for c in spec['calls'] if shows(g, c) == spec['want']]
    assert len(fits) == 1, fits                             # one gap and one call give the notice that is wanted
    whole = after_34(['print(notice(3, 1))'])               # plural as the page prints it serves the new notice: none of its lines change
    assert whole['error'] is None
    return [head, fits[0][0], fits[0][1], 0]


def ends_34(spec):
    lifts, hours = spec['target']
    assert (lifts, hours) not in ((1, 2), (2, 1), (3, 1)) and len(spec['rows']) == 5, spec
    want = after_34([f'print(notice({lifts}, {hours}))'])['says'][0]
    out, texts = [], []
    for i, rows in enumerate(spec['rows'], 1):
        assert rows[-1].startswith('print(notice(') and all(not line.startswith(' ') for line in rows), rows
        run = after_34(rows)
        out.append('it stops' if run['error'] else 'the right notice' if run['says'] == [want] else 'a wrong notice')
        if any(isinstance(v, str) for e in run['ends'] if e['name'] == 'notice' for v in (e['names']['lifts'], e['names']['hours'])):
            texts.append(i)                                 # a parameter of notice got a text
    assert len(texts) == 1, texts
    probe = printed.script(['print("1" == 1)'])
    assert probe['error'] is None
    return out + ['row %d' % texts[0], {'True': 'is true', 'False': 'is false'}[probe['says'][0]]]


def scope_34(spec):
    three = spec['lines']
    assert len(three) == 3 and re.fullmatch(r'(hours|lifts|n|what|period|word) = (\d+|"[a-z0-9 ]+")', three[0]) and re.fullmatch(r'print\(notice\(\d+, \d+\)\)', three[1]) and re.fullmatch(r'print\(\w+\)', three[2]), three
    run = printed.script(list(C4['py_notices']) + three)
    assert len(run['says']) >= 3 and run['says'][:2] == list(C4['shown']), run
    if run['error']:
        assert run['error'] == 'NameError' and run['line'] == 15 and len(run['says']) == 3, run
        end = 'stops'
    else:
        assert len(run['says']) == 4
        end = 'prints ' + run['says'][3]
    return [said(run['says'][2]), end, 'is local to that function']


TYPES_34 = {'number': 'int', 'text': 'String', 'true or false': 'boolean', 'nothing': 'void'}


def java_34(spec):
    out = []
    assert len(spec['rows']) == 3
    for row in spec['rows']:
        name, params = re.fullmatch(r'def (\w+)\(([\w, ]+)\):', row['py']).groups()
        params = params.split(', ')
        goes_in, back = re.fullmatch(r'(.+) in, (.+) back', row['says']).groups()
        ins = {'number': ['number'], 'text': ['text'], 'two numbers': ['number', 'number'], 'text and number': ['text', 'number']}[goes_in]
        assert len(ins) == len(params), row
        assert row['java'] == 'static ___ %s(%s) {' % (name, ', '.join('___ ' + p for p in params)), row       # the same name and the same parameters, in the same order
        out += [TYPES_34[back]] + [TYPES_34[x] for x in ins]
    return out


def dry_34():
    """The function dry as the page prints it, with ___ for each of its two gaps: read from the page's own source."""
    source = (printed.books / 'typeset' / 'flats' / 'b2-0304.typ').read_text().split('\n')
    at = next(i for i, line in enumerate(source) if 'cl("def dry(first, last):")' in line)
    lines = []
    for line in source[at:at + 5]:
        indent = re.search(r'#indent\((\d)\)', line)
        pieces = re.findall(r'cl\("((?:[^"\\]|\\.)*)"\)|(#gap\([^)]*\))', line)
        lines.append('    ' * (int(indent.group(1)) if indent else 0) + ''.join('___' if gap else text.replace('\\"', '"') for text, gap in pieces))
    return lines


DRY_34 = dry_34()
assert DRY_34[0] == 'def dry(first, last):' and sum(line.count('___') for line in DRY_34) == 2 and DRY_34[3].strip() == 'return text', DRY_34


def back_34(spec):
    assert spec['lines'] == DRY_34, (spec['lines'], DRY_34)             # the function is the page's, gaps and all
    gaps = spec['gaps']
    assert len(gaps) == 2 and all(len(g) == 4 for g in gaps)

    def made(first_gap, second_gap):
        lines = [line.replace('___', first_gap) if i == 2 else line.replace('___', second_gap) for i, line in enumerate(DRY_34)]
        space = {}
        try:
            exec(compile('\n'.join(lines), 'dry.py', 'exec'), space)
        except SyntaxError:
            return None
        return space['dry']

    def hands(f, a, b):
        try:
            return f(a, b)
        except Exception:
            return None

    rows = [(tuple(int(x) for x in re.fullmatch(r'dry\((\d+), (\d+)\)', call).groups()), text) for call, text in spec['rows']]
    assert len(rows) == 2 and rows[0][0][0] == rows[0][0][1] and rows[1][0][0] != rows[1][0][1], rows      # one call with the same block twice, and one with two blocks
    assert not {n for call, _ in rows for n in call} & {12, 14, 3, 1}, rows                               # not the blocks of the page
    fits = [(a, b) for a in gaps[0] for b in gaps[1] if made(a, b) and all(hands(made(a, b), *call) == text for call, text in rows)]
    assert len(fits) == 1, fits
    dry = made(*fits[0])
    span = range(0, 130)
    came = [(a, b) for a in span for b in span if dry(a, b) == spec['back']]
    assert len(came) == 1, came
    first, last = came[0]
    checks = 'no' if first > last else None                 # the function handed back a text from the higher block to the lower
    assert checks, came
    wide = range(0, 3100)
    never = [(a, b) for a in wide for b in (a, a * 11, a * 101, a // 11 if a % 11 == 0 else a, a // 101 if a % 101 == 0 else a) if dry(a, b) == spec['never']]
    assert not never and not [1 for a in span for b in span if dry(a, b) == spec['never']], never
    calls = spec['calls']
    assert calls[3] == 'no such call' and len(calls) == 4
    for call in calls[:3]:
        a, b = (int(x) for x in re.fullmatch(r'dry\((\d+), (\d+)\)', call).groups())
        assert dry(a, b) != spec['never'], call
    return [fits[0][0], fits[0][1], first, last, checks, 'no such call']


def alias_34(spec):
    lines, gecko, page = spec['lines'], spec['gecko'], list(C4['py_post'])
    calls = len(lines) - 5
    assert calls in (2, 3) and lines[:4] == page[:4] and lines[5:] == ['post(board)'] * calls, lines
    board = ast.literal_eval(lines[4].split(' = ', 1)[1])
    assert lines[4].startswith('board = [') and len(set(board)) == len(board) >= 3 and not set(board) & set(C4['board']), board   # not the notices of the page
    assert gecko[0] == page[0] and gecko[-(calls + 2):] == lines[3:] and all(line.startswith('    ') for line in gecko[1:-(calls + 2)]), gecko   # only the body is new
    first, second = printed.script(lines), printed.script(gecko)
    assert first['error'] is None and second['error'] is None, (first, second)
    assert first['names']['board'] == board
    probe = printed.script(['def post(notices):', '    print(notices is board)', '', lines[4], 'post(board)'])     # is the parameter the caller's own list?
    one = {'True': 'another name for the same list', 'False': 'a new list with the same items'}[probe['says'][0]]
    return [len(first['says']), len(second['says']), len(second['names']['board']), one, 'yes' if second['names']['board'] != board else 'no']


def once_34(spec):
    blocks, estate, name = spec['blocks'], spec['estate'], spec['file']
    typed, once, page = spec['a'], spec['b'], list(C4['py_fog_once'])
    assert not set(blocks) & set(C4['fog_blocks']) and estate != C4['estate_blocks'] and estate > len(blocks) >= 3, spec
    assert once[:4] == page[:4] and once[5:] == page[5:] and once[4] == 'for block in [%s]:' % ', '.join(str(b) for b in blocks), once
    a, b = printed.script(typed), printed.script(once)
    assert a['error'] is None and a['says'] == b['says'] and len(a['says']) == len(blocks), (a['says'], b['says'])     # the two programs print the same notices
    words = 'Close windows.'
    starts = lambda lines: sum(1 for line in lines if line.strip().startswith('print'))
    assert starts(typed) == len(typed) == len(blocks)       # A has one print line for each block, and nothing else
    module = types.ModuleType(name)
    exec('\n'.join(page[:3]), module.__dict__)              # the file that holds fog
    want = module.fog(blocks[0])
    assert want == a['says'][0]

    def works(first, call):
        sys.modules[name] = module
        try:
            space = {}
            exec(first + '\nresult = ' + call, space)
            return space['result'] == want
        except Exception:
            return False
        finally:
            del sys.modules[name]

    firsts = [f for f in spec['firsts'] if works(f, 'fog(%d)' % blocks[0])]
    calls = [c for c in spec['calls'] if works('import ' + name, c)]
    assert len(firsts) == 1 and len(calls) == 1 and len(spec['firsts']) == len(spec['calls']) == 4, (firsts, calls)
    return [sum(1 for line in typed if words in line), sum(1 for line in once if words in line), estate, starts(once), estate, firsts[0], calls[0]]


def caller_34(spec):
    lines, time, page = spec['lines'], spec['time'], list(C4['py_fog_once'])
    assert lines[0] == page[0] and lines[2:5] == page[1:4] and lines[6] == page[5] and re.fullmatch(r'    block = block [-+*] \d', lines[1]), lines
    blocks = ast.literal_eval(re.fullmatch(r'for block in (\[[\d, ]+\]):', lines[5]).group(1))
    assert not set(blocks) & set(C4['fog_blocks']) and 2 <= time <= len(blocks), spec
    run = printed.script(lines)
    assert run['error'] is None and len(run['ends']) == len(blocks), run
    end = run['ends'][time - 1]                             # the names of fog when it hands back for this time
    returns = [i for i, n in enumerate(run['ran']) if n == 4]
    printed_so_far = sum(1 for n in run['ran'][:returns[time - 1]] if n == 7) - 1      # each line 7 prints only after its call has handed back
    assert run['names']['block'] == blocks[-1]              # the loop's own block was never changed by fog
    told = [int(re.fullmatch(r'Fogging at Blk (\d+)\. Close windows\.', line).group(1)) for line in run['says']]
    two = 'two names with two values' if end['names']['block'] != blocks[time - 1] else 'one name with one value'
    return [end['names']['block'], blocks[time - 1], said(end['names']['text'], True), printed_so_far, [str(n) for n in told], run['names']['block'], two]


# ----------------------------------------------------------------------------- B2.5.1
# Programs that read and write files. Each one runs in an empty folder of its own, on real files.
EMPTY_51 = ['empty', 'nothing', '""', "''"]
HOLDS_51 = ['a line end: "\\n"', 'the empty text: ""', 'null: no text at all']
JAVA_NAME_51 = {'FileNotFoundError': 'FileNotFoundException', 'ValueError': 'NumberFormatException'}   # for a file that is not there, and for text that spells no number


@contextlib.contextmanager
def folder(files):
    """An empty folder with these files in it, as the place where a program runs."""
    here = os.getcwd()
    with tempfile.TemporaryDirectory() as base:
        for name, text in files.items():
            with open(os.path.join(base, name), 'w', newline='') as f:
                f.write(text)
        os.chdir(base)
        try:
            yield
        finally:
            os.chdir(here)


def on_files(lines, files, edits=(), limit=None):
    """Lines that are a whole program, run in a folder of its own that holds these files: what printed.script gives,
    and under 'files' the text of each file afterwards. A reader that a stopped program left open is closed."""
    with folder(files):
        out = printed.script(lines, edits, limit)
        for value in out['names'].values():
            if hasattr(value, 'close') and not value.closed:
                assert not value.writable(), 'a writer was left open: run this program with run_files.run_python'
                value.close()
        out['files'] = {}
        for name in sorted(os.listdir('.')):
            with open(name, newline='') as f:
                out['files'][name] = f.read()
    return out


def as_held(text):
    """What a file holds, as the pages write it: \\n for a line end, and "empty" for no characters."""
    return dict(text=[text.replace('\n', '\\n')] if text else EMPTY_51)


def java_line(line):
    """What Java's readLine gives where Python's readline gives this: no line end, and None (null) at the end."""
    return None if line == '' else line[:-1] if line.endswith('\n') else line


def reads(text, calls):
    """What Python's readline gives, call by call, on a file with this text."""
    with folder({'f.txt': text}):
        with open('f.txt', newline='') as f:
            return [f.readline() for _ in range(calls)]


def count_51(spec):
    text, rows = '%d\n' % spec['start'], []
    for _ in range(2):
        out = on_files(E1['py_count'], {'count.txt': text})
        assert out['error'] is None and len(out['says']) == 1
        text = out['files']['count.txt']
        rows.append((int(out['says'][0].split()[-1]), text))
    line = reads(rows[0][1], 1)[0]          # what `text` holds on morning 2
    return [rows[0][0], as_held(rows[0][1]), len(rows[0][1]), rows[1][0], as_held(rows[1][1]), len(rows[1][1]), len(line), len(java_line(line))]


def note_51(mode, writes, holds):
    lines = ['writer = open("note.txt", "%s")' % mode] + ['writer.write("%s")' % w.replace('\n', '\\n') for w in writes] + ['writer.close()']
    out = on_files(lines, {'note.txt': holds})
    assert out['error'] is None
    return out['files']['note.txt']


def mode_51(spec):
    old, new = spec['holds'] + '\n', spec['writes'] + '\n'
    four = [note_51('w', [new], old), note_51('a', [new], old), note_51('w', [], old), note_51('a', [], old)]
    fifth = note_51('a', [spec['writes']] * spec['times'], four[spec['after'] - 1])
    return [as_held(t) for t in four] + [len(fifth.splitlines())]


def append_51(spec):
    def mornings(edits):
        text, says = '%d\n' % spec['start'], []
        for _ in range(spec['mornings']):
            out = on_files(E1['py_count'], {'count.txt': text}, edits)
            assert out['error'] is None
            text = out['files']['count.txt']
            says.append(int(out['says'][0].split()[-1]))
        return text.splitlines(), says
    gecko, said = mornings([['"w"', '"a"']])
    worked, shown = mornings(())
    return [len(gecko), int(gecko[0]), int(gecko[-1]), said[-1], shown[-1], len(worked)]


def line_of(lines, holds, inside=None):
    """The number of the one printed line that holds these words. inside: True for a line that is set in, False for one that is not."""
    found = [i + 1 for i, row in enumerate(lines) if holds in row and (inside is None or row.startswith(' ') == inside)]
    assert len(found) == 1, (holds, found)
    return found[0]


def greet_51(spec):
    rows, py = spec['lines'], E1['py_mornings']
    text = ''.join(row + '\n' for row in rows)
    out = on_files(py, {'chat.txt': text})
    first, again, test, body, adds = line_of(py, 'reader.readline()', False), line_of(py, 'reader.readline()', True), line_of(py, 'while '), line_of(py, 'if '), line_of(py, 'count = count + 1')
    counts, tests, count, ran = [], [], 0, out['ran']
    for i, n in enumerate(ran):
        if n in (first, again):
            if tests:
                counts.append(count)
            assert ran[i + 1] == test
            tests.append(ran[i + 2] == body)      # after the test, the body runs or the loop is left
        elif n == adds:
            count += 1
    counts.append(count)
    assert out['says'] == [str(count)] and rows.count('') == 1
    blank = rows.index('')
    gave = reads(text, len(tests))
    assert gave[-1] == '' and all(g != '' for g in gave[:-1]) and tests == [g != '' for g in gave]
    holds = lambda value: HOLDS_51[2] if value is None else HOLDS_51[1] if value == '' else HOLDS_51[0] if value == '\n' else None
    return [strs(counts), 'true' if tests[blank] else 'false', 'true' if tests[-1] else 'false',
            holds(gave[blank]), holds(gave[-1]), holds(java_line(gave[blank])), holds(java_line(gave[-1])), ran.count(body), len(tests)]


def gecko_51(lines, what, java):
    """The worked program after the gecko: a closing line is gone, or the writer is closed before it writes."""
    end = ';' if java else ''
    lines = list(lines)
    if what == 'early':
        a, b = line_of(lines, 'writer.write(') - 1, line_of(lines, 'writer.close()') - 1
        assert b == a + 1
        lines[a], lines[b] = lines[b], lines[a]
    else:
        lines.remove(what + '.close()' + end)
    return lines


def java_count(lines, text):
    """A model of the worked program in Java: a writer keeps its text in memory until it is closed. It follows the
    printed Java lines in their order, and returns what is printed, whether the program stops, and the file afterwards.
    The model was compared with real runs of these programs in Java."""
    said, got, count, kept, closed = [], None, None, None, False
    for row in lines:
        if row.startswith('BufferedReader') or row.startswith('new FileReader') or row.strip().startswith('new FileReader') or row == 'reader.close();':
            continue
        if row == 'String text = reader.readLine();':
            got = java_line(text.split('\n')[0] + '\n' if text else '')
        elif row == 'int count = Integer.parseInt(text) + 1;':
            if got is None or not re.fullmatch(r'[+-]?[0-9]+', got):
                return said, True, text
            count = int(got) + 1
        elif row == 'FileWriter writer = new FileWriter("count.txt");':
            text, kept = '', ''
        elif row == 'writer.write(count + "\\n");':
            if closed:
                return said, True, text
            kept += '%d\n' % count
        elif row == 'writer.close();':
            text, kept, closed = text + kept, '', True
        elif row == 'System.out.println("Good morning number " + count);':
            said.append('Good morning number %d' % count)
        else:
            raise AssertionError(row)
    return said, False, text


def close_51(spec):
    what, start = spec['gecko'], '%d\n' % spec['start']
    py, jv = gecko_51(E1['py_count'], what, False), gecko_51(E1['jv_count'], what, True)
    one = run_files.run_python(py, {'count.txt': start})
    two = run_files.run_python(py, one['files'])
    j_said, j_stops, j_file = java_count(jv, start)
    j_next, j_stops_next, _ = java_count(jv, j_file)
    assert j_said == one['out'] and j_stops == (one['stop'] is not None)      # one blank asks what the screen shows, for both languages
    screen = one['out'][0] if one['out'] else 'an error and no greeting'
    after = lambda said, stops: 'stops with an error' if stops else 'prints the count ' + said[0].split()[-1]
    return [screen, len(one['files']['count.txt']), len(j_file), after(two['out'], two['stop'] is not None), after(j_next, j_stops_next)]


YEAR_51 = ''.join('06:00 #09-04: Good morning number %d\n' % n for n in range(1, 366))
STEPS_51 = {   # each step as a few lines of Python, and the files that are there before
    'read-missing': (['reader = open("chat.txt", "r")', 'reader.close()'], {}),
    'add-missing': (['writer = open("chat.txt", "a")', 'writer.close()'], {}),
    'write-missing': (['writer = open("chat.txt", "w")', 'writer.close()'], {}),
    'read-at-end': (['reader = open("chat.txt", "r")', 'line = reader.readline()', 'line = reader.readline()', 'reader.close()'], {'chat.txt': 'ok\n'}),
    'read-empty': (['reader = open("chat.txt", "r")', 'line = reader.readline()', 'reader.close()'], {'chat.txt': ''}),
    'read-closed': (['reader = open("chat.txt", "r")', 'reader.close()', 'line = reader.readline()'], {'chat.txt': 'ok\n'}),
    'write-closed': (['writer = open("chat.txt", "a")', 'writer.close()', 'writer.write("hi\\n")'], {'chat.txt': 'ok\n'}),
    'open-w-full': (['writer = open("chat.txt", "w")', 'writer.close()'], {'chat.txt': YEAR_51}),
    'open-a-full': (['writer = open("chat.txt", "a")', 'writer.close()'], {'chat.txt': YEAR_51}),
    'open-r-empty': (['reader = open("chat.txt", "r")', 'reader.close()'], {'chat.txt': ''}),
    'close-twice': (['reader = open("chat.txt", "r")', 'reader.close()', 'reader.close()'], {'chat.txt': 'ok\n'}),
    'int-blank': (['reader = open("chat.txt", "r")', 'line = reader.readline()', 'reader.close()', 'number = int(line)'], {'chat.txt': '\nok\n'}),
    'int-word': (['reader = open("chat.txt", "r")', 'line = reader.readline()', 'reader.close()', 'number = int(line)'], {'chat.txt': 'ten\n'}),
}


def steps_51(spec):
    def step(name):
        lines, files = STEPS_51[name]
        return on_files(lines, files)['error']
    assert spec['name'] not in spec['steps']        # the last part must not say what a row does
    ticks = ['it stops' if step(name) else 'it runs' for name in spec['steps']]
    f = spec['file']
    old = ''.join('line %d\n' % n for n in range(f['lines']))
    out = on_files(['writer = open("chat.txt", "%s")' % f['mode']] + ['writer.write("new\\n")'] * f['writes'] + ['writer.close()'], {'chat.txt': old})
    error = step(spec['name'])
    return ticks + [len(out['files']['chat.txt'].splitlines()), dict(text=[error, JAVA_NAME_51[error]])]


def scanner_lines(text):
    """A model of Java's Scanner: the lines that nextLine gives while hasNextLine is true. Compared with real runs in Java."""
    if text == '':
        return []
    return (text[:-1] if text.endswith('\n') else text).split('\n')


def loops_51(spec):
    text, py = spec['text'], E1['py_mornings']
    visits = on_files(E1['py_for'], {'chat.txt': text})
    n = int(visits['says'][0])
    assert visits['error'] is None and n == len(scanner_lines(text)) == len(text.splitlines())
    ran = on_files(py, {'chat.txt': text})['ran']
    first, again, body = line_of(py, 'reader.readline()', False), line_of(py, 'reader.readline()', True), line_of(py, 'if ')
    asks = ran.count(first) + ran.count(again)
    lost = on_files(py[:again - 1] + py[again:], {'chat.txt': text}, limit=3000)
    if lost['error'] == 'TooLong':
        loop = 'never ends'
    else:
        assert lost['error'] is None and body not in lost['ran']
        loop = 'never starts'
    scanner = 'never ends' if scanner_lines(text) else 'never starts'      # without nextLine nothing is used up, so hasNextLine never changes
    return [n, asks, loop, scanner]


@functools.lru_cache(maxsize=None)
def packets_program():
    """The program of question 8 with its gaps filled: the one filling, of those tried, that prints what the page prints."""
    file = ''.join(row + '\n' for row in E1['packets']['lines'])
    wanted, found = '%d %d' % (E1['packets']['total'], E1['packets']['skipped']), []
    for a, b, c in itertools.product(['line != ""', 'line == ""', 'line != "\\n"', 'True'], ['int(line)', 'float(line)', 'line', 'len(line)'], ['reader.readline()', 'line', 'reader.read()']):
        lines = [row.replace('__A__', a).replace('__B__', b).replace('__C__', c) for row in E1['py_packets']]
        out = on_files(lines, {'packet.txt': file}, limit=400)
        if out['error'] is None and out['says'] == [wanted]:
            found.append(lines)
    assert len(found) == 1, len(found)
    return tuple(found[0])


def amounts_51(spec):
    rows, py = spec['lines'], list(packets_program())
    # Python and Java must agree on every line: Java takes digits alone, with a sign in front at most
    for row in rows:
        try:
            int(row + '\n')
            whole = True
        except ValueError:
            whole = False
        assert whole == bool(re.fullmatch(r'[+-]?[0-9]+', row)), row
    out = on_files(py, {'packet.txt': ''.join(row + '\n' for row in rows)})
    first, again, tries, skips = line_of(py, 'reader.readline()', False), line_of(py, 'reader.readline()', True), line_of(py, 'try:'), line_of(py, 'skipped = skipped + 1')
    at, skipped = 0, []
    for n in out['ran']:
        if n == tries:
            at += 1
        elif n == skips:
            skipped.append(at)
    total, count = out['says'][0].split()
    assert out['error'] is None and int(count) == len(skipped)
    return [int(total), int(count), strs(skipped), out['ran'].count(first) + out['ran'].count(again)]


DAYS_51 = dict(day=1, week=7, month=365.25 / 12, year=365.25)


def digits_51(spec):
    start, options = spec['start'], spec['options']
    size = lambda n: len(on_files(E1['py_count'], {'count.txt': '%d\n' % (n - 1)})['files']['count.txt'])     # the characters in the file once it holds n
    wanted = len('%d\n' % start) + spec['more']
    target = start + 1
    while len('%d\n' % target) < wanted:          # a count and its line end, as line 6 writes them
        target += 1
    assert size(target) == wanted and size(target - 1) == wanted - 1 and size(start + 1) in (wanted - spec['more'], wanted - spec['more'] + 1)
    mornings = target - start
    days = lambda option: int(option.split()[0]) * DAYS_51[option.split()[1].rstrip('s')]
    off = sorted((abs(math.log(mornings / days(o))), o) for o in options)
    assert off[1][0] > 2.5 * off[0][0] and off[1][0] - off[0][0] > 1, off        # the nearest must be the nearest by far
    return [target, mornings, off[0][1]]


def say_forms(name, f, v):
    """The lines of code that say a sentence: the Python forms, the Java forms, and a test that a Python form does what the sentence asks."""
    both = lambda code: [code] if '"' not in code else [code, code.replace('"', "'")]
    java = lambda code, kind=None: [code] + ([kind + ' ' + code] if kind else [])     # a line of Java ends with its semicolon. Its type may stand in front

    def opened(form, mode):
        space = {}
        if form.startswith('with '):        # the way that closes the file by itself: its block does the work
            exec(form + ('\n    got = reader.readline()' if mode == 'r' else "\n    writer.write('x\\n')"), space)
            if mode == 'r':
                return space['got'] == 'a\n' and space['reader'].closed
            assert space['writer'].closed, form
        else:
            exec(form, space)
            if mode == 'r':
                got = space['reader'].readline()
                space['reader'].close()
                return got == 'a\n'
            space['writer'].write('x\n')
            space['writer'].close()
        with open(f, newline='') as file:
            return file.read() == ('x\n' if mode == 'w' else 'a\nb\nx\n')

    def written(form, value, wanted):
        space = {'writer': open(f, 'w', newline=''), v: value}
        exec(form, space)
        space['writer'].close()
        with open(f, newline='') as file:
            return file.read() == wanted

    def closed(form, who):
        space = {who: open(f, 'r' if who == 'reader' else 'a')}
        exec(form, space)
        return space[who].closed

    def read(form):
        space = {'reader': open(f, newline='')}
        space['reader'].readline()
        exec(form, space)
        space['reader'].close()
        return space[v] == ('b' if 'strip' in form else 'b\n')      # with its line end, or stripped of it

    if name == 'openRead':
        return (both('reader = open("%s", "r")' % f) + both('reader = open("%s")' % f) + both('with open("%s", "r") as reader:' % f) + both('with open("%s") as reader:' % f),
                java('reader = new BufferedReader(new FileReader("%s"));' % f, 'BufferedReader') + ['try (BufferedReader reader = new BufferedReader(new FileReader("%s"))) {' % f], lambda form: opened(form, 'r'))
    if name == 'openWrite':
        return (both('writer = open("%s", "w")' % f) + both('with open("%s", "w") as writer:' % f),
                java('writer = new FileWriter("%s");' % f, 'FileWriter') + java('writer = new FileWriter("%s", false);' % f, 'FileWriter') + ['try (FileWriter writer = new FileWriter("%s")) {' % f], lambda form: opened(form, 'w'))
    if name == 'openAdd':
        return (both('writer = open("%s", "a")' % f) + both('with open("%s", "a") as writer:' % f),
                java('writer = new FileWriter("%s", true);' % f, 'FileWriter') + ['try (FileWriter writer = new FileWriter("%s", true)) {' % f], lambda form: opened(form, 'a'))
    if name == 'read':
        line = '%s = reader.readline()' % v
        return [line, line + '.strip()', line + '.rstrip()'] + both(line + '.rstrip("\\n")'), java('%s = reader.readLine();' % v, 'String'), read
    if name == 'writeNumber':
        return (both('writer.write(str(%s) + "\\n")' % v) + both('writer.write(f"{%s}\\n")' % v) + ['print(%s, file=writer)' % v],
                ['writer.write(%s + "\\n");' % v, 'writer.write(String.valueOf(%s) + "\\n");' % v, 'writer.write(Integer.toString(%s) + "\\n");' % v, 'writer.write("" + %s + "\\n");' % v,
                 'writer.write(%s + System.lineSeparator());' % v, 'writer.append(%s + "\\n");' % v], lambda form: written(form, 7, '7\n'))   # without its semicolon the first Java line would be Python that stops
    if name == 'writeText':
        # in Java a text plus the character '\n' is a text too, so single quotes do for the line end there
        return (both('writer.write(%s + "\\n")' % v) + both('writer.write(f"{%s}\\n")' % v) + both('writer.write(str(%s) + "\\n")' % v) + ['print(%s, file=writer)' % v],
                ['writer.write(%s + "\\n");' % v, "writer.write(%s + '\\n');" % v, 'writer.write(%s + System.lineSeparator());' % v, 'writer.append(%s + "\\n");' % v], lambda form: written(form, 'ok', 'ok\n'))
    if name in ('closeWriter', 'closeReader'):
        who = 'writer' if name == 'closeWriter' else 'reader'
        return [who + '.close()'], [who + '.close();'], lambda form: closed(form, who)
    raise AssertionError(name)


def say_51(spec):
    out = []
    for name, f, v in spec['lines']:
        py, java, proves = say_forms(name, f, v)
        for form in py:
            with folder({f: 'a\nb\n'}):
                assert proves(form), form
        forms = py + java
        assert len({form.replace(' ', '') for form in forms}) == len(forms), forms     # the page drops the spaces and keeps the capital letters
        out.append(dict(text=forms, code=True))
    return out


# ---------- the playground, unit B1.1.1: the unit prints no code. Its model, code/trolley_model.py, stands in for the printed Python ----------
T1 = json.loads((printed.books / 'typeset' / 'gen' / 'b1-0101.json').read_text(encoding='utf-8'))
WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
INPUTS_111 = ['block', 'count', 'date', 'time']


def spread_111(spec):
    blocks, rows = spec['blocks'], spec['rows']
    assert len(blocks) == 2 and blocks[0] != blocks[1] and all(b in TM.BLOCKS and b != '15' for b in blocks), spec
    assert all(len(row) == 7 and min(row) >= 0 for row in rows) and rows != [T1['q1']['17'], T1['q1']['18']], spec
    sums = [TM.summary(row) for row in rows]
    assert sums[0]['total'] == sums[1]['total'] and isinstance(sums[0]['average'], int), spec      # one average for both blocks, and a whole one
    out = []
    for s in sums:
        out += [s['total'], s['average'], s['most'], s['none']]
    largest = max(s['most'] for s in sums)                      # one early van: the largest count of the table, which must stand alone
    places = [(b, day) for b, row in enumerate(rows) for day, c in enumerate(row) if c == largest]
    assert len(places) == 1, spec
    out += ['Blk ' + blocks[places[0][0]], WEEK[places[0][1]]]
    s = sums[blocks.index(spec['says'])]
    return out + [s['none'], s['most']]


MONTHS_111 = 'January|February|March|April|May|June|July|August|September|October|November|December'
UNITS_111 = {'trolleys', 'trolley', 'taps', 'seconds', 'minutes', 'residents', 'dollars', 'of'}      # "9 of every 10": the unit comes behind the second number


def lost_piece(part, text):
    """What a line of a card has lost, read from the line itself: a word in place of a number that could be counted,
    a number with no unit behind it, a word in place of a day, or an output that names no reader."""
    t = re.sub(r'\b\d{2}:\d{2}\b', 'TIME', text)                                     # a time of day is no count
    t = re.sub(r'\b(\d{1,2} )?(%s) \d{4}\b' % MONTHS_111, 'DATE', t)                  # and neither is a date
    t = re.sub(r'\bBlk \d+\b', 'BLOCK', t)                                          # nor the name of a block
    found = []
    if part == 'Output' and not text.startswith('For the '):
        found.append('a reader')
    if re.search(r'\b(soon|before long|one day|some day|from time to time)\b', t, re.I):
        found.append('a date')
    if re.search(r'(?<!at )\b(most|few|many)\b', t):          # “at most 3” is a number, and “most trolleys” is not
        found.append('a number')
    for m in re.finditer(r'(?<![\w$])\d[\d,]*', t):
        word = re.match(r'\s+([A-Za-z]+)', t[m.end():])
        if not word or word.group(1) not in UNITS_111:
            found.append('a unit')
    assert len(found) <= 1, (text, found)
    return found[0] if found else 'nothing'


def lost_111(spec):
    parts = [part for part, text in spec['lines']]
    order = ['Goal', 'Constraint', 'Output', 'Criterion']
    assert len(parts) == 5 and set(parts) == set(order) and parts == sorted(parts, key=order.index), spec      # five lines, in the order of the card
    return [lost_piece(part, text) for part, text in spec['lines']]


def gate_111(spec):
    good = dict(zip(INPUTS_111, T1['reports'][0]))             # report 1 of the printed question, which the program accepts
    assert TM.refused(T1['reports'][0]) is None and len(spec['reports']) == 6
    out = []
    for report in spec['reports']:
        why = TM.refused(report)
        if why is not None:                                     # one input only breaks the card: with that one mended, the report is accepted
            mended = [good[k] if k == why else v for k, v in zip(INPUTS_111, report)]
            assert TM.refused(mended) is None, report
        out.append('accepted' if why is None else 'refused: ' + why)
    return out


def rules_111(spec):
    ideas = [dict(idea, cost=cost) for idea, cost in zip(T1['ideas'], spec['costs'])]
    assert len(ideas) == 6 and sorted(spec['order']) == ['data', 'money', 'step'], spec
    for idea, row in zip(ideas, spec['table']):                 # the table of the question is the table of the page, with new costs
        yes = {True: 'yes', False: 'no'}
        assert row == [idea['letter'], idea['idea'].replace('’', "'"), '$' + format(idea['cost'], ','), yes[idea['extra_step']], yes[idea['personal_data']]], row
    def left(rules, limit):
        return TM.left(ideas, limit=limit if 'money' in rules else None, no_extra_step='step' in rules, no_personal_data='data' in rules)
    stages = [left(spec['order'][:n], spec['limit']) for n in (1, 2, 3)]
    assert spec['changed'] != spec['limit'] and stages[2]
    return [len(stages[0]), len(stages[1]), len(stages[2]), {'set': stages[2]}, len(left(spec['order'], spec['changed']))]


def lastday_111(spec):
    now = datetime.datetime.fromisoformat(spec['now'])
    assert now.strftime('%H:%M') == '06:00' and WEEK[now.weekday()] == spec['today'], spec
    reports = []
    for when, count, shown in spec['reports']:
        sent = datetime.datetime.fromisoformat(when)
        assert shown == WEEK[sent.weekday()] + ' ' + sent.strftime('%H:%M'), (when, shown)      # the day that the table names is the day of the date
        assert sent < now and sent.strftime('%H:%M') not in ('06:00', '00:00') and count >= 1, when
        reports.append({'when': when, 'count': count})
    assert [r['when'] for r in reports] == sorted(r['when'] for r in reports) and len(reports) in (5, 6), spec
    out = []
    for reading in ('24 hours', 'today', 'yesterday'):
        on = TM.on_the_list(reports, spec['now'], reading)
        out += [len(on), sum(r['count'] for r in on)]
    return out


def tally_111(pairs):
    out = {}
    for key, n in pairs:
        out[key] = out.get(key, 0) + n
    return sorted(out.items())


def top_111(pairs):
    tally = tally_111(pairs)
    return [key for key, n in tally if n == max(m for key, m in tally)]


# What the shop wants, and a program that makes it from a table of reports (block, count, date, time). None: no program can
WANTS_111 = {
    'blocktotal': ('the total number of trolleys reported at each block', lambda rs: tally_111((b, c) for b, c, d, t in rs)),
    'weekday': ('the trolleys reported on each day of the week', lambda rs: tally_111((datetime.date.fromisoformat(d).weekday(), c) for b, c, d, t in rs)),
    'busyhour': ('the hour of the day with the most reports', lambda rs: top_111((t[:2], 1) for b, c, d, t in rs)),
    'perdate': ('the number of reports sent on each date', lambda rs: tally_111((d, 1) for b, c, d, t in rs)),
    'busyblock': ('the block with the most reports', lambda rs: top_111((b, 1) for b, c, d, t in rs)),
    'largest': ('the largest count in a single report', lambda rs: max(c for b, c, d, t in rs)),
    'early': ('the total number of trolleys reported at each block before 07:00', lambda rs: tally_111((b, c) for b, c, d, t in rs if t < '07:00')),
    'late': ('the number of reports sent after 22:00 on each date', lambda rs: tally_111((d, 1) for b, c, d, t in rs if t > '22:00')),
    'latest': ('for each block, the date and the time of its latest report', lambda rs: sorted((block, max((d, t) for b, c, d, t in rs if b == block)) for block in {r[0] for r in rs})),
    'blockdate': ('the total number of trolleys reported at each block on each date', lambda rs: tally_111(((b, d), c) for b, c, d, t in rs)),
    'hourly': ('the number of trolleys reported in each hour of the day', lambda rs: tally_111((t[:2], c) for b, c, d, t in rs)),
    'full': ('every report with a count above 20, shown in full', lambda rs: sorted(r for r in rs if r[1] > 20)),
    'branch': ('the branch of the shop that each trolley came from', None),
    'sender': ('the name of the person who sent each report', None),
    'owned': ('the number of trolleys that the shop owns', None),
    'reason': ('the reason why each trolley was left at the block', None),
}
TABLE_111 = [('15', 6, '2026-11-02', '06:55'), ('11', 25, '2026-11-08', '07:02'), ('13', 12, '2026-11-03', '19:05'), ('15', 3, '2026-11-03', '22:40'),
             ('16', 2, '2026-11-04', '06:10'), ('11', 30, '2026-11-04', '23:15'), ('18', 1, '2026-11-08', '13:30'), ('13', 21, '2026-11-02', '06:20')]
OTHER_111 = [['11', '12', '17', '18'], [1, 5, 20, 21, 40], ['2026-11-01', '2026-11-05', '2026-11-09', '2026-12-25'], ['05:30', '06:59', '07:00', '13:15', '22:00', '22:01', '23:40']]


def needed_111(make):
    """The inputs that an output is made from. An input is needed when a change in that input alone, in one report,
    can change the output. The output is made from a table of reports and from the table with one value changed."""
    if make is None:
        return []
    base, needed = make(TABLE_111), []
    for col, name in enumerate(INPUTS_111):
        changes = False
        for row in range(len(TABLE_111)):
            for value in OTHER_111[col]:
                table = list(TABLE_111)
                table[row] = table[row][:col] + (value,) + table[row][col + 1:]
                changes = changes or make(table) != base
        if changes:
            needed.append(name)
    return needed


def needs_111(spec):
    out = []
    assert len(spec['wants']) == 4 and len({name for name, say in spec['wants']}) == 4, spec
    for name, say in spec['wants']:
        words, make = WANTS_111[name]
        assert words == say, (name, say)                        # the question asks for the output that this program makes
        needed = needed_111(make)
        out.append('none of the four' if not needed else 'all four' if len(needed) == 4 else needed[0] if len(needed) == 1 else ', '.join(needed[:-1]) + ' and ' + needed[-1])
    return out


FEEL_111 = ['Residents are happier with their void deck.', 'The driver likes the new list.', 'The shop is pleased with the trial.']
MODEL_WORDS_111 = {'The average at 07:00 is at most 2.': 'at most 2 on average', 'The average at 07:00 is under 2.': 'under 2 on average', 'No morning has more than 2 trolleys at 07:00.': 'no morning above 2',
                   'There are fewer trolleys than before.': 'fewer than before', 'Residents are happier with their void deck.': 'residents are happier'}


def met_111(text, counts, before):
    """Whether a week of counts meets one wording of "it worked": True, False, or None when the counts cannot tell."""
    average = Fraction(sum(counts), len(counts))
    tests = [
        (r'The average at 07:00 is at most (\d+)\.', lambda n: average <= n),
        (r'The average at 07:00 is under (\d+)\.', lambda n: average < n),
        (r'No morning has more than (\d+) trolleys? at 07:00\.', lambda n: max(counts) <= n),
        (r'There are fewer trolleys than before\.', lambda: average < before),
        (r'The average at 07:00 is less than half of the average before\.', lambda: average < Fraction(before, 2)),
        (r'At least (\d+) mornings? ha(?:s|ve) no trolley at 07:00\.', lambda n: counts.count(0) >= n),
        (r'The total of the week is under (\d+) trolleys\.', lambda n: sum(counts) < n),
        (r'At least (\d+) of the 7 mornings have (\d+) trolleys? or fewer at 07:00\.', lambda m, n: sum(1 for c in counts if c <= n) >= m),
    ]
    for pattern, test in tests:
        m = re.fullmatch(pattern, text)
        if m:
            return test(*[int(x) for x in m.groups()])
    assert text in FEEL_111, text
    return None


def done_111(spec):
    counts, before, lines = spec['counts'], spec['before'], spec['lines']
    assert len(counts) == 7 and min(counts) >= 0 and len(lines) == 5 and len(set(lines)) == 5 and not (counts == T1['trial'] and before == 6), spec
    average = Fraction(sum(counts), 7)
    assert average.denominator == 1, spec
    words = {True: 'met', False: 'not met', None: 'cannot tell'}
    out = [int(average)]
    for text in lines:
        verdict = words[met_111(text, counts, before)]
        if text in MODEL_WORDS_111:                              # the five wordings of the printed question: the model of the flat must agree
            assert TM.verdict(counts, MODEL_WORDS_111[text], before) == verdict, text
        out.append(verdict)
    assert spec['ask'] and spec['ask'] == [n + 1 for n, text in enumerate(lines) if text.startswith('The average at 07:00 is at most') or text.startswith('The average at 07:00 is under')], spec
    for n in spec['ask']:                                        # the largest total of a week that still meets the line: a week is seven counts, here one large and six of 0
        out.append(max(total for total in range(7 * 60) if met_111(lines[n - 1], [total, 0, 0, 0, 0, 0, 0], before)))
    return out


def sensor_111(spec):
    limit, top = spec['limit'], spec['top']
    assert (spec['persons'], limit) != (T1['lift']['persons'], T1['lift']['limit']) and 0 < limit < top and len(spec['readings']) == 5, spec
    often = {1: 'once a second', 2: 'twice a second', 4: 'four times a second', 10: 'ten times a second'}
    row = ['whole number', 'kg', 0, top, often[spec['rate']]] if spec['row'] == 'load' else ['whole number', 'no unit', 1, spec['storeys'], 'each time a button is pressed']
    assert spec['row'] in ('load', 'floor') and limit in spec['readings'] and all(r <= top for r in spec['readings']), spec      # the model knows no reading above the range
    does = {'go': 'no buzzer', 'overload': 'the buzzer sounds', 'fault': 'outside the range'}
    return row + [does[TM.lift(reading, limit)] for reading in spec['readings']]


def bill_111(spec):
    people = spec['people']
    assert (spec['food'], people) != (T1['bill']['food'], T1['bill']['people']) and re.fullmatch(r'\d+\.\d0', spec['food']), spec
    bill = TM.bill(spec['food'], T1['bill']['service'], T1['bill']['gst'])
    shares = TM.shares(bill['total'], people)
    over = shares['over']                                        # cents: above 0 when the rounded shares are more than the bill
    return [float(bill['service']), float(bill['gst']), float(bill['total']), float(shares['near']), float(shares['near_sum']),
            'too much' if over > 0 else 'too little' if over < 0 else 'neither', abs(over)]


# ----- B1.1.2: the unit prints no code. The model that made its pages (code/moving_model.py) answers each question again -----
def plan_112(spec):
    parts = {p: spec['mins'][p] for p in 'ABCDEF'}
    waits = {p: list(w) for p, w in spec['waits'].items()}
    assert all(m > 0 and m % 10 == 0 for m in parts.values()) and len(spec['halve']) == 2, spec
    done, end = MM.finish(parts, waits), MM.together(parts, waits)
    out = [MM.alone(parts)] + [done[p] for p in 'ABCDEF']
    out += [MM.together(MM.halved(parts, p), waits) for p in spec['halve']]
    late, delay = spec['late'], 0
    assert late not in spec['halve'], spec                     # or the last part would say that halving it changes nothing
    while MM.together({**parts, late: parts[late] + delay + 10}, waits) == end:
        delay += 10
    assert delay > 0 and MM.together({**parts, late: parts[late] + delay + 1}, waits) > end, spec   # one minute more, and the job ends later
    return out + [delay]


def trips_112(spec):
    row, plate = spec['row'], spec['plate']
    assert len(row) == 8 and all(0 < box <= plate for box in row), spec
    records, trips = MM.as_they_come(row, plate)
    out = []
    for record in records[2:]:
        out += ['yes' if record['fits'] else 'no', record['sent'], record['after']]
    return out + [trips]


def grid_112(spec):
    floors, units = spec['floors'], spec['units']
    floor, unit = spec['flat']
    near = MM.neighbours(floor, unit, floors, units)
    assert len(near) == 4, spec                                # the first flat is inside the block
    above, below = [n for n in near if n[0] == 'above'][0], [n for n in near if n[0] == 'below'][0]
    beside = sorted(n[2] for n in near if n[0] == 'beside')
    assert above[2] == unit and below[2] == unit and all(n[1] == floor for n in near if n[0] == 'beside'), spec
    out = [above[1], below[1], beside[0], beside[1]]
    out += [len(MM.neighbours(f, u, floors, units)) for f, u in spec['edge']]
    return out + [len(MM.with_neighbours(3, floors, units)), len(MM.with_neighbours(4, floors, units))]


# ----- B1.1.3: the unit prints no code. The model that made its pages (code/report_page_model.py) answers each question again -----
T3 = json.loads((printed.books / 'typeset' / 'gen' / 'b1-0103.json').read_text(encoding='utf-8'))


def among_113(flags, ids, one, more):
    """One of the eight ways of choosing among three things, in the words of the page's choice."""
    on = [i for i, flag in zip(ids, flags) if flag]
    return 'none of them' if not on else 'all three' if len(on) == 3 else one + on[0] + ' only' if len(on) == 1 else more + ' and '.join(on)


def ways_113(name):
    """The six ways of typing a street that a question may use: 'Jalan Dua' gives Jalan Dua, jalan dua, JALAN DUA, Jln Dua, Jln. Dua, jln dua."""
    word = name.split(' ')[1]
    return ['Jalan ' + word, 'jalan ' + word.lower(), 'JALAN ' + word.upper(), 'Jln ' + word, 'Jln. ' + word, 'jln ' + word.lower()]


def street_113(spec):
    name, asked = spec['street'], spec['asked']
    rows = [{'block': b, 'street': s, 'count': c} for b, s, c in spec['rows']]
    other = [s for s in RM.STREETS if s != name]
    assert name in RM.STREETS and len(other) == 1 and len(rows) == 7 and asked in (ways_113(name)[0], ways_113(name)[3]), spec
    for r in rows:      # every resident typed the street of the block, in one of the six ways
        assert r['block'] in RM.BLOCKS and 1 <= r['count'] <= 9 and r['street'] in ways_113(RM.street(r['block'])), r
    assert [r['street'] for r in rows] != [r[1] for r in T3['q2']['rows']], 'the rows of the printed question'
    found, meant = RM.exactly(rows, asked), len(RM.from_street(rows, name))
    small = [dict(r, street=r['street'].lower()) for r in rows]      # the mend: capital letters and small letters are taken as the same
    mended = RM.exactly(small, asked.lower())
    assert 1 <= found < mended < meant < len(rows), 'each program finds more than the one before it, and none finds every report of the street'
    twin = asked.replace(name.split(' ')[1], other[0].split(' ')[1])
    assert RM.exactly(rows, twin) >= 1, 'a row of the other street is typed in the way of the search'
    return [found, meant, len(RM.spellings(rows, name)), len(RM.spellings(rows, other[0])), mended, meant - mended]


def shown_113(spec):
    blocks = spec['blocks']
    rules = ('sum', 'largest', 'latest')
    assert len(blocks) == 2 and blocks[0]['block'] != blocks[1]['block'] and all(b['block'] in RM.BLOCKS for b in blocks), spec
    assert all(1 <= len(b['reports']) <= 4 and all(1 <= c <= 9 for c in b['reports']) for b in blocks), spec
    assert max(len(b['reports']) for b in blocks) >= 3 and blocks[0]['reports'] != blocks[1]['reports'], spec
    assert not any(b['reports'] == p['reports'] for b in blocks for p in T3['q3']['blocks']), 'a row of the printed question'
    out = [RM.shown(b['reports'], rule) for b in blocks for rule in rules]
    fit = [RM.rules_that_fit([b]) for b in blocks] + [RM.rules_that_fit(blocks)]
    assert fit[2] and 'latest' in fit[2] and 'sum' not in fit[2], 'the latest report fits both blocks, and adding them up does not'
    return out + [among_113([rule in f for rule in rules], '123', 'rule ', 'rules ') for f in fit]


def gate_113(spec):
    most, minutes, script = spec['most'], spec['minutes'], spec['script']
    log = [{'time': t, 'ticket': k, 'block': b, 'count': c} for t, k, b, c in spec['log']]
    window, times = minutes * 60, [RM.seconds(r['time']) for r in log]
    tickets = {r['ticket'] for r in log}
    assert len(log) == 8 and most in (2, 3) and minutes in (5, 10, 15) and all(re.fullmatch(r'\d\d:\d\d:\d\d', r['time']) for r in log), spec
    assert all(a < b for a, b in zip(times, times[1:])) and times[-1] < 24 * 3600, 'the log is in the order of time, on one evening'
    assert script in tickets and 2 <= len(tickets) <= 3 and not tickets & {r['ticket'] for r in T3['q4']['log']}, 'a script and one or two residents, none with a ticket of the printed log'
    assert all(re.fullmatch(r'[A-HJ-NP-Z][2-9][A-HJ-NP-Z][2-9]', k) for k in tickets) and len({k[0] for k in tickets}) == len(tickets), tickets
    for i, r in enumerate(log):     # no report stands at the edge of the window, and a resident's report keeps well clear of it
        for j in range(i):
            if log[j]['ticket'] == r['ticket']:
                apart = times[i] - times[j]
                assert apart != window and (r['ticket'] == script or abs(apart - window) >= 20), (log[j], r)
    assert all(r['block'] in RM.BLOCKS for r in log) and all(r['count'] == T3['count_high'] if r['ticket'] == script else 1 <= r['count'] <= 9 for r in log), spec
    traced, strict = RM.gate(log, most, window), RM.gate(log, most - 1, window)
    assert traced[0] == {'n': 1, 'accepted': True} and log[0]['ticket'] != script, 'report 1, which the page fills in, is a resident\'s first'
    assert any(not t['accepted'] for t in traced) and [t['n'] for t in strict] == [t['n'] for t in traced]      # n counts refused reports too
    def tally(trace):
        return [sum(1 for r, t in zip(log, trace) if r['ticket'] == script and t['accepted']), sum(1 for r, t in zip(log, trace) if r['ticket'] != script and not t['accepted'])]
    assert tally(strict)[0] < tally(traced)[0], 'the stricter gate stops more of the script'
    return [t['n'] for t in traced[1:]] + ['yes' if t['accepted'] else 'no' for t in traced[1:]] + tally(traced) + tally(strict)


def photos_113(spec):
    def photo(row):
        what, wheels, basket, orange, label = row
        assert isinstance(what, str) and isinstance(wheels, int) and 0 <= wheels <= 4 and all(isinstance(x, bool) for x in (basket, orange, label)), row
        return {'what': what, 'wheels': wheels, 'basket': basket, 'orange': orange, 'label': label}
    practice, later = [photo(x) for x in spec['practice']], [photo(x) for x in spec['later']]
    rules = sorted(RM.RULES)
    assert rules == ['A', 'B', 'C'] and len(practice) == 6 and len(later) == 3, spec
    assert all(p['label'] and p['wheels'] == 4 and p['basket'] and p['orange'] for p in practice[:3]), 'photos 1 to 3 are trolleys of the shop, each with its four wheels, its basket and its handle'
    assert not any(p['label'] for p in practice[3:]) and len({p['what'] for p in practice[3:] + later}) == 6, 'photos 4 to 6 show other things, and no thing is shown twice'
    assert all(p['label'] == ('trolley of the shop' in p['what']) for p in practice + later), 'the label goes with what the photo shows'
    assert not {p['what'] for p in practice + later} & {p['what'] for p in T3['q5']['practice'][3:] + T3['q5']['later']} - {'a bicycle', 'a pram', 'a bicycle with a wire basket'}, 'few things of the printed question come again'
    assert any(p['label'] for p in later) and not all(p['label'] for p in later), 'a trolley of the shop and another thing among the later photos'
    fit = [rule for rule in rules if RM.right(rule, practice) == len(practice)]
    assert 1 < len(fit) and all(RM.says(fit[0], p) == RM.says(rule, p) for rule in fit for p in practice), 'more than one rule fits all six, and in practice these rules never differ'
    score = {rule: RM.right(rule, later) for rule in rules}
    assert len({score[rule] for rule in fit}) == len(fit), 'the later photos tell them apart'
    best, worst = max(fit, key=score.get), min(fit, key=score.get)
    wrong = [RM.says(worst, p) != p['label'] for p in later]
    return [among_113([rule in fit for rule in rules], 'ABC', '', '')] + [score[rule] for rule in rules] + ['rule ' + best, among_113(wrong, '789', 'photo ', 'photos ')]


def round_113(spec):
    counts, shop, start = spec['counts'], spec['shop_street'], spec['start']
    van = {'load': spec['load'], 'next_block': spec['next_block'], 'change_street': spec['change_street']}
    assert 5 <= len(counts) <= 6 and all(b in RM.BLOCKS and 1 <= n <= 9 for b, n in counts.items()) and len(set(counts.values())) == len(counts), 'five or six blocks, and no two with the same count'
    assert list(counts) == [b for b in RM.BLOCKS if b in counts] and shop in RM.STREETS and start == T3['q7']['start'], spec
    assert van['change_street'] > van['next_block'] > 0 and van['load'] > 0, spec
    on = [b for b in counts if RM.street(b) == shop]
    assert len(on) >= 2 and len(counts) - len(on) >= 2, 'two blocks or more on each street'
    printed_counts = {c['block']: c['count'] for c in T3['q7']['counts'] if c['count']}
    assert counts != printed_counts, 'the morning of the printed question'
    orders = [RM.most_first(counts), RM.street_by_street(counts, shop)]
    rounds = [RM.round_of(o, start, shop, **van) for o in orders]
    mins = [[(RM.seconds(c['at']) - RM.seconds(start)) // 60 for c in rnd] for rnd in rounds]
    assert all(c['block'] == b for rnd, o in zip(rounds, orders) for c, b in zip(rnd, o)) and mins[0][-1] < 60, 'every block is cleared before 07:00'
    changes = [RM.changes_of_street(o, shop) for o in orders]
    assert orders[0] != orders[1] and changes[1] == 1 and changes[0] >= 2, 'round 2 changes street once, and round 1 more often'
    top = orders[0][0]
    assert top == max(counts, key=counts.get)
    waits = mins[1][orders[1].index(top)] - mins[0][0]
    assert waits >= 0 and (waits == 0) == (RM.street(top) == shop)
    return [orders[0], [str(m) for m in mins[0]], orders[1], [str(m) for m in mins[1]], changes[0], changes[1], mins[0][-1] - mins[1][-1], waits]


# Each fault of a fresh question 9 and the one part to open for it. The page holds its own copy of this list (FAULTS113 in site/fresh/b1-0103.js):
# the two were typed apart, and a fault that the two lists send to different parts fails here.
FAULTS_113 = {
    'A Report screen': [
        'The form takes a count of 0 and sends it.',
        'After a tap on Send, the form gives no sign. Residents tap it again and again.',
        'In sunlight, nobody can read the pale grey words of the form.',
    ],
    'B Photo check': [
        'The driver finds a pram at Blk 12. Its photo passed as a trolley.',
        "The shop's new trolleys have blue handles. Every report of one is refused.",
        'A photo taken in heavy rain never passes, however clear the trolley is.',
        "Another shop's green trolley is on the list. The driver may not take it.",
    ],
    'C Gate': [
        'A cleaner reports four blocks in six minutes. The fourth report is refused, though every one is true.',
        'A ticket is refused once. After that it is refused all week.',
        'On Monday the chart shows 400 reports that one ticket sent within a minute.',
        'The list shows 40 trolleys at each of five blocks. One ticket sent all five reports in ten seconds.',
    ],
    'D Tables': [
        'One report is kept twice, so the chart counts it twice.',
        'Every screen spells the street of Blk 15 to 18 as Jalan Dau.',
        'A report passes the gate. It is never on the list, and the chart does not count it.',
    ],
    'E List': [
        'The list adds up the reports of a block. The chart is right.',
        'The list is ready only at 06:40, after the van has left.',
        'The list leaves out every block with one trolley. The chart counts the reports of those blocks.',
    ],
    'F Chart': [
        'The bars of the chart are right, but the names of the blocks under them are mixed up. The list is right.',
        'On Monday the chart shows the week before last. The list is right every morning.',
        'The chart leaves out the reports of Sunday. The tables hold them.',
    ],
}
PART_OF_113 = {fault: part for part, faults in FAULTS_113.items() for fault in faults}
assert len(PART_OF_113) == sum(len(f) for f in FAULTS_113.values()) == 20
assert [p['letter'] + ' ' + p['part'] for p in T3['q9']['parts']] == list(FAULTS_113), 'the six parts of the printed question, in its order'
assert not set(PART_OF_113) & set(T3['q9']['faults']), 'no fault of the printed question comes again'
# what a fault may say, and what it may not: only a fault of the tables speaks of what is kept or of both screens, and no fault names the part that holds it, the two screens apart
for _fault, _part in PART_OF_113.items():
    _kept = 'is kept twice' in _fault or 'Every screen' in _fault or 'on the list, and the chart' in _fault      # what is kept, or what both screens show
    assert _kept == (_part == 'D Tables'), _fault
    assert not re.search(r'\b(gate|photo check|report screen|tables)\b', _fault.lower()) or _part in ('D Tables', 'F Chart') and ('passes the gate' in _fault or 'tables hold' in _fault), _fault


def faults_113(spec):
    faults = spec['faults']
    assert len(faults) == 5 == len(set(faults)) and all(f in PART_OF_113 for f in faults), spec
    parts = [PART_OF_113[f] for f in faults]
    assert len(set(parts)) >= 4, 'five faults in four parts or more'
    return parts


# ----- B1.1.4: the unit prints no code. Its charts are data, and the model that walked them for the pages (code/flowchart_model.py) walks each fresh chart again -----
T4 = json.loads((printed.books / 'typeset' / 'gen' / 'b1-0104.json').read_text(encoding='utf-8'))
PILES_114 = [T4['worked_two']['pile'], T4['q1']['pile'], T4['q6']['pile'], T4['q8']['pile'], T4['q8']['hides']]   # the piles that the unit prints


def same_chart_114(chart, printed_chart):
    """The chart of a fresh question is a printed chart: its boxes and places, its arrows, and what each box runs."""
    return all(chart.get(k) == printed_chart.get(k) for k in ('n', 'e', 'run', 'gap'))


def walk_114(chart, inputs=(), limit=1200):
    assert FM.check(chart)
    return FM.run(chart, list(inputs), limit=limit)


def the_count_114(spec):
    """The chart of the count, as printed. Its one question about a form asks whether it says A, so B, C and D count alike."""
    chart = spec['chart']
    assert same_chart_114(chart, T4['charts']['count']), 'the chart of the count, as the flat prints it'
    about = [n[3] for n in chart['n'].values() if 'choice' in n[3]]
    assert sorted(about) == ['INPUT choice', 'choice = "A" ?'], about
    return chart


def a_pile_114(pile, least=1, most=7):
    assert least <= len(pile) <= most and all(c in ('A', 'B', 'C', 'D') for c in pile), pile
    return list(pile)


def column_114(chart, pile):
    """The votes column of the trace table, after each form, and the output."""
    res = walk_114(chart, pile)
    rows = FM.table(res, '4', ['choice', 'forms', 'votes'])
    assert res['ended'] and len(rows) == len(pile) + 1 and [r['choice'] for r in rows[1:]] == list(pile) and [r['forms'] for r in rows[1:]] == list(range(1, len(pile) + 1))
    assert res['outputs'] == [f"{pile.count('A')}, {len(pile)}"] and rows[-1]['OUTPUT'] == res['outputs'][0]
    return [r['votes'] for r in rows[1:]]


def order_114(spec):
    chart, first, second = the_count_114(spec), a_pile_114(spec['first'], 5, 6), a_pile_114(spec['second'], 5, 6)
    assert sorted(first) == sorted(second) and first != second, 'the same forms in another order'
    assert first not in PILES_114 and second not in PILES_114, 'a printed pile'
    assert 2 <= first.count('A') <= len(first) - 2, spec
    one, two = column_114(chart, first), column_114(chart, second)
    alike = sum(1 for a, b in zip(one, two) if a == b)
    assert alike <= len(first) - 2, 'the two tables differ in two rows or more'
    return [second.count('A'), len(second), [str(v) for v in two], alike, 'forms']   # forms goes 1, 2, 3 in both tables (column_114), choice and votes do not


def rule_114(spec):
    homes, needed, tries, charts = spec['households'], spec['needed'], spec['tries'], spec['charts']
    assert needed * 4 == homes * 3 and homes != T4['households'] and tries == [needed - 1, needed, needed + 1] and len(charts) == 3, spec
    said = []
    for chart in charts:
        assert [n[3] for n in chart['n'].values() if n[2] == 'ask'] == [chart['n']['3'][3]] and sorted(n[3] for n in chart['n'].values() if n[2] == 'io') == ['INPUT support', 'OUTPUT "fail"', 'OUTPUT "pass"'], chart
        runs = [walk_114(chart, [s]) for s in tries]
        assert all(r['ended'] and len(r['outputs']) == 1 for r in runs)
        said.append([r['outputs'][0] for r in runs])
    should = ['pass' if s >= needed else 'fail' for s in tries]
    breaks = [i for i in range(3) if said[i] != should]
    assert len(breaks) == 1, 'one chart breaks the rule'
    at = [s for s, mine, right in zip(tries, said[breaks[0]], should) if mine != right]
    assert len(at) == 1, 'for one of the three numbers'
    assert len({json.dumps(c['n']['3'][3:] + c['n']['4'][3:]) for c in charts}) == 3, 'three charts that differ'
    return said[0] + said[1] + said[2] + ['chart ' + 'XYZ'[breaks[0]], at[0]]


def stamp_chart_114(chart):
    """A loop that counts in ones: where it starts, and which of boxes 4 and 5 writes."""
    n = chart['n']
    m = re.fullmatch(r'n ← (\d+)', n['2'][3])
    assert m and re.fullmatch(r'n (<|≤|≠) \d+ \?', n['3'][3]) and sorted([n['4'][3], n['5'][3]]) == ['OUTPUT n', 'n ← n + 1'], n
    assert [e[:3] for e in chart['e']] == [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '6', 'no'], ['4', '5', ''], ['5', '3', '']], chart['e']
    assert not (m.group(1) == '0' and n['3'][3] == 'n < 3 ?'), 'the chart of the page'
    return int(m.group(1)), '4' if n['4'][3] == 'OUTPUT n' else '5'


def stamp_114(spec):
    P, R = spec['P'], spec['R']
    start, writes = stamp_chart_114(P)
    assert writes == '5' and stamp_chart_114(R) == (start, '4'), 'chart P adds first, chart R writes first'
    assert {k: v for k, v in P.items() if k != 'n'} == {k: v for k, v in R.items() if k != 'n'} and all(P['n'][b] == R['n'][b] for b in '1236')
    assert [P['n']['4'][2:], P['n']['5'][2:]] == [R['n']['5'][2:], R['n']['4'][2:]], 'boxes 4 and 5 in each other\'s place'
    p, r = walk_114(P), walk_114(R)
    assert p['ended'] and r['ended'] and 3 <= len(p['outputs']) == len(r['outputs']) <= 4 and p['values'] == r['values']
    only_r, only_p = set(r['outputs']) - set(p['outputs']), set(p['outputs']) - set(r['outputs'])
    assert len(only_r) == 1 and len(only_p) == 1 and int(min(only_r)) == start
    return [p['outputs'], r['outputs'], int(only_r.pop()), int(only_p.pop())]


def out_114(spec):
    chart = spec['chart']
    start, _ = stamp_chart_114(chart)
    assert walk_114(chart)['ended']
    out = []
    for box in '45':
        res = walk_114(FM.without_box(chart, box), limit=400)
        asked, n, fourth = 0, None, None
        for s in res['steps']:
            n = s['set'].get('n', n)
            if s['box'] == '3':
                asked += 1
                if asked == 4:
                    fourth = n
        assert fourth is not None, 'box 3 is asked four times'
        if res['ended']:
            assert not res['outputs'] and chart['n'][box][3] == 'OUTPUT n', 'only the chart without its OUTPUT box ends, and it writes nothing'
            out += ['it writes nothing and reaches END', fourth]
        else:
            assert res['why'] == 'limit' and set(res['outputs']) == {str(start)} and chart['n'][box][3] == 'n ← n + 1' and fourth == start
            out += [f'it writes {start} again and again, without end', fourth]
    return out


def slips_114(spec):
    S, T, left = spec['S'], spec['T'], spec['left']
    assert 1 <= left <= 5 and S['n']['3'][2] == 'ask' and T['n']['5'][2] == 'ask' and S['n']['3'][3] == T['n']['5'][3] and S['n']['3'][3] in ('left > 0 ?', 'left ≠ 0 ?', 'left ≥ 1 ?'), spec
    for chart, body in ((S, '45'), (T, '34')):
        assert [n[2] for n in chart['n'].values()].count('ask') == 1 and sorted(chart['n'][b][3] for b in body) == ['OUTPUT "slip"', 'left ← left − 1'] and chart['n']['2'][3] == 'INPUT left'
    assert [S['n']['4'][3], S['n']['5'][3]] == [T['n']['3'][3], T['n']['4'][3]], 'the two boxes of the loop in the same order'

    def does(chart, k):
        res = walk_114(chart, [k], limit=300)
        return (len(res['outputs']), FM.visits(res)[('3' if chart is S else '5')]) if res['ended'] else 'never ends'
    differ = [k for k in range(0, 8) if does(S, k) == 'never ends' or does(T, k) == 'never ends' or does(S, k)[0] != does(T, k)[0]]
    assert differ == [0] and does(S, 0)[0] == 0, 'the two charts write the same number of slips but for 0'
    zero = does(T, 0)
    assert zero == 'never ends' or zero[0] == 1
    return [does(S, left)[0], does(S, left)[1], does(T, left)[0], does(T, left)[1], 0, 'it never ends' if zero == 'never ends' else 'it writes 1 slip']


def pile_114(spec):
    chart, pile, forms, votes = the_count_114(spec), a_pile_114(spec['pile'], 5, 7), spec['forms'], spec['votes']
    assert pile not in PILES_114 and 1 <= pile.count('A') < len(pile) and 20 <= forms < T4['households'] and 0 < votes < forms, spec
    column = column_114(chart, pile)
    big = ['A' if i % forms < votes else 'D' for i in range(7, forms + 7)]   # votes forms for A, somewhere in the pile
    assert big.count('A') == votes
    res = walk_114(chart, big, limit=3000)
    v = FM.visits(res)
    assert res['ended'] and (v['4'], v['6'], v['8']) == (forms + 1, forms, votes)
    return [[str(x) for x in column], pile.count('A'), len(pile), v['4'], v['6'], v['8']]


def piles_114(n, letters):
    return [list(p) for p in itertools.product(letters, repeat=n)]


def gives_114(chart, pile):
    res = walk_114(chart, pile)
    assert res['ended'] and len(res['outputs']) == 1
    return res['outputs'][0]


def back_114(spec):
    chart, n, out, at, other, options, two = the_count_114(spec), spec['forms'], spec['out'], spec['at'], spec['other'], spec['options'], spec['two']
    assert 4 <= n <= 6 and 1 <= at <= n and other in ('B', 'C', 'D') and out == f'{n - 1}, {n}', spec
    # B, C and D count alike (the_count_114), so a pile is told by where its forms for A lie: X stands for any other form
    fits = [p for p in piles_114(n, 'AX') if p[at - 1] == 'X' and gives_114(chart, p) == out]
    assert len(fits) == 1, 'one pile only'
    pile = [other if c == 'X' else c for c in fits[0]]
    assert gives_114(chart, pile) == out
    # an output that no pile gives: no pile of that many forms writes it
    assert len(options) == 4 and len(set(options)) == 4 and all(re.fullmatch(r'\d, \d', o) for o in options), options
    never = [o for o in options if not any(gives_114(chart, p) == o for p in piles_114(int(o[-1]), 'AX'))]
    assert len(never) == 1 and never[0] != T4['q7']['cannot'], never
    # how many piles give an output: every other form says B, C or D
    a, m = (int(x) for x in two.split(', '))
    assert 2 <= m <= 4 and two != T4['q7']['pair'], two
    ways = sum(3 ** p.count('X') for p in piles_114(m, 'AX') if gives_114(chart, p) == two)
    assert ways == math.comb(m, a) * 3 ** (m - a) and (m > 3 or ways == sum(1 for p in piles_114(m, 'ABCD') if gives_114(chart, p) == two))
    return [pile, never[0], ways]


def joined_114(chart, box):
    """The chart of the count with both arrows that go back up joining the flow above another box."""
    c = copy.deepcopy(chart)
    back = [e for e in c['e'] if e[0] in ('7', '8') and e[1] == '4']
    assert len(back) == 2
    c['e'] = [[e[0], str(box), e[2]] if e in back else e for e in c['e']]
    return c


def seen_114(chart, pile):
    """What the counters see when they try a chart with a pile."""
    res = walk_114(chart, pile, limit=400)
    reads = sum(1 for s in res['steps'] if s['read'])
    if res['ended']:
        return {'out': res['outputs'][0]}
    if res['why'] == 'no input':
        return {'waits': reads}
    return {'round': reads, 'forms': 'grows' if res['values']['forms'] > len(pile) else 'stays', 'votes': 'grows' if res['values']['votes'] > len(pile) else 'stays'}


def joins_114(spec):
    chart, pile, saw, second = the_count_114(spec), a_pile_114(spec['pile'], 3, 5), spec['seen'], a_pile_114(spec['second'], 0, 4)
    assert pile not in PILES_114 and second not in PILES_114 and 'A' in pile and 'A' not in second, spec
    fits = [b for b in (2, 3, 5, 6, 7, 8) if seen_114(joined_114(chart, b), pile) == saw]
    assert len(fits) == 1 and seen_114(chart, pile) != saw, 'what the copy does fits one place for the arrow, and not the right chart'
    copy_does, right_does = seen_114(joined_114(chart, fits[0]), second), seen_114(chart, second)
    does = 'it writes ' + copy_does['out'] if 'out' in copy_does else 'it waits for one more form' if 'waits' in copy_does else 'it goes round without end'
    return [fits[0], does, 'it hides the fault' if copy_does == right_does else 'it shows the fault']


def best_114(spec):
    chart, counts = spec['chart'], spec['counts']
    assert same_chart_114(chart, T4['charts']['best']), 'the chart of the winner, as the flat prints it'
    assert len(counts) == 4 and all(isinstance(c, int) and c > 0 for c in counts) and sum(counts) <= T4['households'] and counts != T4['q10']['counts'], counts
    assert counts.count(max(counts)) <= 2
    res = walk_114(chart, counts)
    rows = FM.table(res, '3', ['i', 'count', 'best', 'winner'])
    assert res['ended'] and len(rows) == 5 and [r['count'] for r in rows[1:]] == counts
    winner, best = (int(x) for x in res['outputs'][0].split(', '))
    assert best == max(counts) and winner == counts.index(best) + 1 and rows[-1]['best'] == best and rows[-1]['winner'] == winner
    other = walk_114(FM.with_box(chart, '5', 'count ≥ best ?'), counts)
    winner2, best2 = (int(x) for x in other['outputs'][0].split(', '))
    assert best2 == best and winner2 == len(counts) - counts[::-1].index(best)
    return [[str(r['best']) for r in rows[1:]], [str(r['winner']) for r in rows[1:]], winner, best, winner2, best2]


def chairs_114(spec):
    chart, small, large, odd = spec['chart'], spec['small'], spec['large'], spec['odd']
    m, test = re.fullmatch(r'players ← players − ([12])', chart['n']['5'][3]), chart['n']['4'][3]
    assert m and test in ('players ≠ 1 ?', 'players > 1 ?'), chart['n']
    step = int(m.group(1))
    printed_chart = FM.with_box(FM.with_box(T4['charts']['chairs'], '4', test), '5', chart['n']['5'][3])
    assert same_chart_114(chart, printed_chart), 'the chart of musical chairs, with another question or another step'
    assert not (step == 1 and test == 'players ≠ 1 ?' and (small == T4['q11']['trace'] or large == T4['q11']['predict'])), 'the game of the page'
    assert 3 <= small <= 9 < large <= 61 and (small - 1) % step == 0 and (large - 1) % step == 0 and (odd == 0 or (step == 2 and odd in (4, 6, 8))), spec
    a, b, c = walk_114(chart, [small]), walk_114(chart, [large], limit=2000), walk_114(chart, [odd], limit=300)
    assert a['ended'] and b['ended'] and int(a['outputs'][0]) == (small - 1) // step and int(b['outputs'][0]) == (large - 1) // step
    assert c['ended'] == (test == 'players > 1 ?'), 'only the question with > ends for a number that the game does not allow'
    return [int(a['outputs'][0]), FM.visits(a)['4'], int(b['outputs'][0]), 'it writes ' + c['outputs'][0] if c['ended'] else 'it never ends']


def wolf_114(spec):
    chart, games, before, close = spec['chart'], spec['games'], spec['before'], spec['close']
    m = re.fullmatch(r'steps ≥ (\d+) \?', chart['n']['6'][3])
    assert m and same_chart_114(chart, FM.with_box(T4['charts']['wolf'], '6', chart['n']['6'][3])), 'the chart of the game, with the wolf at another distance'
    far = int(m.group(1))
    assert len(games) == 2 and games[0] != games[1] and all(g[-1] == 0 and 0 not in g[:-1] and all(0 <= c <= 12 for c in g) and 3 <= len(g) <= 7 for g in games), games
    out = []
    for g in games:
        res = walk_114(chart, g)
        assert res['ended'] and res['outputs'] in (['run'], ['tag'])
        reads = sum(1 for s in res['steps'] if s['read'])
        assert reads == (len(g) if res['outputs'] == ['run'] else next(i + 1 for i in range(len(g)) if sum(g[:i + 1]) >= far))
        out += [res['outputs'][0], res['values']['steps'], reads]

    def after(calls, hour):
        res = walk_114(chart, list(calls) + [hour])
        return res['outputs'][0] if res['ended'] else 'still on'
    for calls in (before, close):
        assert all(1 <= c <= 12 for c in calls) and not walk_114(chart, calls)['ended'], 'the game is still on after these calls'
    tags = [h for h in range(1, 13) if after(before, h) == 'tag']
    on = [h for h in range(1, 13) if after(close, h) == 'still on']
    assert tags and on and tags[0] > 1 and on[-1] < 12 and after(close, on[-1] + 1) == 'tag', 'an hour of the clock answers each question'
    return out + [tags[0], on[-1]]


KINDS = {
    'B2.1.1/ops': ops, 'B2.1.1/assign': assign, 'B2.1.1/shadow': shadow, 'B2.1.1/cents': cents, 'B2.1.1/battery': battery, 'B2.1.1/gostan': gostan_11,
    'B2.1.2/slice': slice_12, 'B2.1.2/find': find_12, 'B2.1.2/bot': bot, 'B2.1.2/nomark': nomark, 'B2.1.2/keep': keep, 'B2.1.2/gostan': gostan_12,
    'B2.1.3/int': int_13, 'B2.1.3/packets': packets, 'B2.1.3/outside': outside, 'B2.1.3/sweets': sweets, 'B2.1.3/ways': ways,
    'B2.1.4/score': score, 'B2.1.4/fault': fault, 'B2.1.4/prints': prints_14, 'B2.1.4/pauses': pauses, 'B2.1.4/screen': screen,
    'B2.2.1/record': record_21, 'B2.2.1/onemore': onemore_21, 'B2.2.1/mornings': mornings_21, 'B2.2.1/judge': judge_21, 'B2.2.1/can': can_21,
    'B2.3.1/cup': cup_31, 'B2.3.1/swapped': swapped_31, 'B2.3.1/moved': moved_31, 'B2.3.1/pairs': pairs_31, 'B2.3.1/early': early_31, 'B2.3.1/turn': turn_31, 'B2.3.1/count': count_31,
    'B2.3.2/tests': tests_32, 'B2.3.2/first': first_32, 'B2.3.2/ifs': ifs_32, 'B2.3.2/order': order_32, 'B2.3.2/pupil': pupil_32, 'B2.3.2/nested': nested_32,
    'B2.3.2/bands': bands_32, 'B2.3.2/shuttle': shuttle_32, 'B2.3.2/days': days_32, 'B2.3.2/java': java_32,
    'B2.3.3/bowl': bowl_33, 'B2.3.3/test': test_33, 'B2.3.3/loop': loop_33, 'B2.3.3/header': header_33, 'B2.3.3/line': line_33, 'B2.3.3/second': second_33, 'B2.3.3/runs': runs_33,
    'B2.3.4/call': call_34, 'B2.3.4/print': print_34, 'B2.3.4/body': body_34, 'B2.3.4/args': args_34,
    'B2.3.4/tries': tries_34, 'B2.3.4/third': third_34, 'B2.3.4/ends': ends_34, 'B2.3.4/scope': scope_34, 'B2.3.4/java': java_34,
    'B2.3.4/back': back_34, 'B2.3.4/alias': alias_34, 'B2.3.4/once': once_34, 'B2.3.4/caller': caller_34,
    'B2.3.3/place': place_33, 'B2.3.3/stove': stove_33, 'B2.3.3/java': java_33, 'B2.3.3/half': half_33, 'B2.3.3/knot': knot_33, 'B2.3.3/word': word_33,
    'B2.2.2/ask': ask_22, 'B2.2.2/rolls': rolls_22, 'B2.2.2/past': past_22, 'B2.2.2/trail': trail_22, 'B2.2.2/cells': cells_22, 'B2.2.2/walks': walks_22,
    'B2.2.2/inside': inside_22, 'B2.2.2/players': players_22, 'B2.2.2/remove': remove_22, 'B2.2.2/lamps': lamps_22, 'B2.2.2/run': run_22, 'B2.2.2/rows': rows_22,
    'B2.2.3/calls': calls_23, 'B2.2.3/look': look_23, 'B2.2.3/sabo': sabo_23, 'B2.2.3/two': two_23, 'B2.2.3/gostan': gostan_23, 'B2.2.3/orders': orders_23, 'B2.2.3/keys': keys_23,
    'B2.2.4/calls': calls_24, 'B2.2.4/compare': compare_24, 'B2.2.4/sabo': sabo_24, 'B2.2.4/round': round_24, 'B2.2.4/back': back_24, 'B2.2.4/buffer': buffer_24, 'B2.2.4/moves': moves_24,
    'B2.4.1/turns': turns, 'B2.4.1/lucky': lucky, 'B2.4.1/predict': predict, 'B2.4.1/gostan': gostan_1, 'B2.4.1/joined': joined,
    'B2.4.2/compare': compare, 'B2.4.2/jumbled': jumbled, 'B2.4.2/sabo': sabo, 'B2.4.2/where': where_2, 'B2.4.2/size': size_2,
    'B2.4.2/down': down, 'B2.4.2/repeats': repeats, 'B2.4.2/gostan': gostan_2,
    'B2.4.3/pass1': pass1, 'B2.4.3/passk': passk, 'B2.4.3/small': small, 'B2.4.3/start': start, 'B2.4.3/walkend': walkend, 'B2.4.3/toofar': toofar,
    'B2.4.3/flag': flag, 'B2.4.3/gostan': gostan_3, 'B2.4.3/own': own_3, 'B2.4.3/topk': topk,
    'B2.4.4/where': where_4, 'B2.4.4/pile': pile, 'B2.4.4/size': size_4, 'B2.4.4/first': first, 'B2.4.4/order': order, 'B2.4.4/echo': echo,
    'B2.4.5/trips': trips, 'B2.4.5/sums': sums, 'B2.4.5/size': size_5, 'B2.4.5/need': need, 'B2.4.5/gostan': gostan_5,
    'B2.4.5/side': side, 'B2.4.5/tree': tree,
    'B2.5.1/count': count_51, 'B2.5.1/mode': mode_51, 'B2.5.1/append': append_51, 'B2.5.1/greet': greet_51, 'B2.5.1/close': close_51,
    'B2.5.1/steps': steps_51, 'B2.5.1/loops': loops_51, 'B2.5.1/amounts': amounts_51, 'B2.5.1/digits': digits_51, 'B2.5.1/say': say_51,
    'B1.1.1/spread': spread_111, 'B1.1.1/lost': lost_111, 'B1.1.1/gate': gate_111, 'B1.1.1/rules': rules_111, 'B1.1.1/lastday': lastday_111,
    'B1.1.1/needs': needs_111, 'B1.1.1/done': done_111, 'B1.1.1/sensor': sensor_111, 'B1.1.1/bill': bill_111,
    'B1.1.2/plan': plan_112, 'B1.1.2/trips': trips_112, 'B1.1.2/grid': grid_112,
    'B1.1.3/street': street_113, 'B1.1.3/shown': shown_113, 'B1.1.3/gate': gate_113, 'B1.1.3/photos': photos_113, 'B1.1.3/round': round_113, 'B1.1.3/faults': faults_113,
    'B1.1.4/order': order_114, 'B1.1.4/rule': rule_114, 'B1.1.4/stamp': stamp_114, 'B1.1.4/out': out_114, 'B1.1.4/slips': slips_114, 'B1.1.4/pile': pile_114,
    'B1.1.4/back': back_114, 'B1.1.4/joins': joins_114, 'B1.1.4/best': best_114, 'B1.1.4/chairs': chairs_114, 'B1.1.4/wolf': wolf_114,
}


# A flat whose fresh questions stand in a script of their own (site/fresh/b3-0101.js) has its answers in a file of
# its own too: tools/fresh/b3_0101.py, with a dictionary KINDS as above. A typed line of code counts there as on the
# stairs: a line of Java with or without its semicolon, and a head with or without its brace or colon
def spared(kind):
    def answer(spec):
        out = kind(spec)
        for blank in out:
            if isinstance(blank, dict) and blank.get('code'):
                blank['text'] = list(dict.fromkeys(x for form in blank['text'] for x in (form, re.sub(r'\s*[;{:]\s*$', '', form))))
        return out
    return answer


for own in sorted((pathlib.Path(__file__).resolve().parent / 'fresh').glob('[a-d][0-9]_[0-9][0-9][0-9][0-9].py')):
    made = importlib.util.spec_from_file_location('fresh_' + own.stem, own)
    module = importlib.util.module_from_spec(made)
    made.loader.exec_module(module)
    assert not set(module.KINDS) & set(KINDS), own.name
    KINDS.update({name: spared(kind) for name, kind in module.KINDS.items()})


def answers(spec):
    return KINDS[spec['k']](spec)
