"""Writes typeset/gen/a1-0204.json: what the pages of flat A1.2.4, truth tables and simplifying logic, print.
Every table, circuit and Karnaugh map comes from logic_model.py. A column or a map that the learner fills in is left
empty here. This file checks that the questions are fair, and states no answers.   python3 books/code/make_a1_0204_data.py"""
import collections
import itertools
import json
import math
import pathlib
import re

from logic_model import (best, check_steps, gates, judge, map_picture, ones, picture, product, rows, same, simplest, table, term_of, tree, tree_of, wire_table, words)

books = pathlib.Path(__file__).resolve().parent.parent

# The house rule of captain's ball. C: a clean catch. S: the catcher is still on the chair. F: a defender used a foot.
HOUSE, BRACKET = '(C AND S) OR F', 'C AND (S OR F)'
# Question 2: the rows of a volunteer's table, in the order in which they came to mind.
BY_FEEL = [('111', 1), ('000', 0), ('110', 1), ('001', 1), ('101', 1), ('110', 0), ('010', 0), ('011', 1)]
# Question 3: a foul. H: the ball was held too long. W: the thrower walked with it. P: a defender pushed.
FOUL = {'in': ['H', 'W', 'P'], 'g': {'1': ['OR', 'H', 'W'], '2': ['NOT', 'P'], '3': ['AND', '1', '2']}, 'out': {'Q': '3'}}
# Question 5: the 1s of one map, and the groups that four helpers drew on it.
FRESH = [0, 2, 4, 6, 7]
HELPERS = [[[6, 7], [2, 6], [0, 4]], [[0, 2, 4, 6], [7]], [[0, 4], [2, 3, 6, 7]], [[0, 2, 4, 6], [6, 7]]]
# Question 6: one rule made shorter with three laws.
WET = ['(C AND S) OR (C AND NOT S)', ('distributive', 'C AND (S OR NOT S)'), ('inverse', 'C AND 1'), ('identity', 'C')]
# Question 10: the 1s on the map of a chip in front of a screen, and three groups.
SCREEN, THREE = [1, 3, 6, 7], [[1, 3], [6, 7], [3, 7]]
# Door 3: four slips in the house rule.
SLIPS = ['C AND S', 'C OR F', 'S OR F', BRACKET]
# Door 5: a maker of arcade games paid a bonus for each chip fewer than 50. A chip held gates of one kind.
BONUS, FITS = 100, {'NOT': 6, 'AND': 4, 'OR': 4}
# Door 10: the 1s of a table, and a student's map whose labels stand in the order of counting, with its two groups.
MARKED, COUNTED, ON_PAPER = [2, 3, 5, 6, 7], ['00', '01', '10', '11'], [[2, 3, 6, 7], [5, 6]]


def line_of(row, inputs):
    return words(product({v: int(x) for v, x in zip(inputs, format(row, f'0{len(inputs)}b'))}, inputs))


def joined(lines):
    return ' OR '.join(f'({x})' for x in lines)


def hollow(t, heads):
    """A table whose columns in heads are empty: the learner fills them in."""
    n = len(t['in'])
    return {'in': t['in'], 'cols': t['cols'], 'rows': [[None if i >= n and t['cols'][i - n] in heads else v for i, v in enumerate(r)] for r in t['rows']]}


def rule_of(groups, inputs):
    return joined(words(product(term_of(inputs, g), inputs)) for g in groups)


# ---------- the worked example ----------
house = ones(tree(HOUSE), 'CSF')
groups = best('CSF', house)[0]
long_rule = [line_of(r, 'CSF') for r in house]
assert len(best('CSF', house)) == 1 and sorted(map(len, groups)) == [2, 4] and len(house) == 5
assert same(joined(long_rule), HOUSE) and words(simplest('CSF', house)[0]) == HOUSE
worked = {
    'table': table('CSF', [('P', 'C AND S'), ('Q', HOUSE)]), 'map': map_picture('CSF', house, sorted(groups, key=len, reverse=True)),
    'long': long_rule, 'gates': [gates(tree(joined(long_rule))), gates(tree(HOUSE))]}


def kinds(e):
    """How many gates of each kind an expression needs, as it is written."""
    return collections.Counter(re.findall('NOT|AND|OR', e))


def chips(e):
    return sum(math.ceil(n / FITS[kind]) for kind, n in kinds(e).items())


assert sum(kinds(joined(long_rule)).values()) == worked['gates'][0] and chips(joined(long_rule)) > chips(HOUSE)

# ---------- landing 1 ----------
two = table('CSF', [('reading 1', HOUSE), ('reading 2', BRACKET)])
apart = [r[:3] for r in two['rows'] if r[3] != r[4]]
assert 0 < len(apart) < 4 and sum(len(set(x)) == 1 for x in zip(*apart)) == 2, 'the two readings differ in a few rows, which have something in common'
seen = [x for x, _ in BY_FEEL]
assert len(BY_FEEL) == 8 and len(set(seen)) == 7, 'one case stands twice, and one is missing'
assert sum(v != int(int(x, 2) in house) for x, v in BY_FEEL) == 1, 'one answer does not fit the house rule'
names = {'1': 'X', '2': 'Y'}
assert 0 < len(ones(tree_of(FOUL, 'Q'), 'HWP')) < 8

# ---------- landing 2 ----------
found = [{f['what'] for f in judge('HRB', FRESH, h)} for h in HELPERS]
assert sum(not f for f in found) == 1, 'one helper has the best groups'
wrong = {'holds a 0', 'size', 'shape'}
assert sum(bool(f & wrong) for f in found) == 1, 'one helper drew a group that is not allowed'
for h, f in zip(HELPERS, found):
    if not f & wrong:
        assert ones(tree(rule_of(h, 'HRB')), 'HRB') == FRESH, 'the other three give a rule that is right'
check_steps(WET)
assert same(WET[0], WET[-1][1]) and not same('F OR (F AND S)', 'S', 'FS'), 'the three steps are right, and the helper of part (c) is not'

# ---------- landing 3 ----------
assert [f['what'] for f in judge('RCL', SCREEN, THREE, 2)] == ['not needed'], 'one of the three groups is not needed'
assert ones(tree(rule_of(THREE, 'RCL')), 'RCL') == SCREEN

# ---------- the doors ----------
shows = [{r for r in range(8) if (r in house) != (r in ones(tree(x), 'CSF'))} for x in SLIPS]
enough = {n: [t for t in itertools.combinations(range(8), n) if all(s & set(t) for s in shows)] for n in (2, 3)}
assert not enough[2] and 0 < len(enough[3]) < 4, 'two rows are too few, and three can be enough'
says = {(a, l): int(int(a + l, 2) in MARKED) for a in '01' for l in COUNTED}
assert set().union(*map(set, ON_PAPER)) == set(MARKED), 'the two groups on the paper cover every 1'


def empty_map(inputs):
    return map_picture(inputs, [])


out = {
    'note': 'Written by code/make_a1_0204_data.py. Do not edit.',
    'worked': worked,
    'q1': hollow(two, ['reading 2']),
    'q2': [[*map(int, x), v] for x, v in BY_FEEL],
    'q3': {'circuit': picture(FOUL, names=names), 'table': hollow(wire_table(FOUL, ['1', '2'], names), ['X', 'Y', 'Q'])},
    'q4': {'map': empty_map('ABC')},
    'q5': [map_picture('HRB', FRESH, h) for h in HELPERS],
    'q6': {'start': WET[0], 'steps': [x for _, x in WET[1:]]},
    'q7': {'map': empty_map('CSFW')},
    'q10': {'map': map_picture('RCL', SCREEN, THREE, side=2)},
    'q11': {'map': empty_map('BMT')},
    'door3': SLIPS,
    'door5': {'bonus': BONUS, 'fits': FITS, 'long': dict(kinds(joined(long_rule)))},
    'door10': {'side': ['A'], 'top': ['B', 'C'], 'labels': COUNTED, 'values': [[says[a, l] for l in COUNTED] for a in '01'],
               'table': {'in': ['A', 'B', 'C'], 'cols': ['Q'], 'rows': [[e[v] for v in 'ABC'] + [int(i in MARKED)] for i, e in enumerate(rows('ABC'))]}},
}
target = books / 'typeset' / 'gen' / 'a1-0204.json'
target.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0204.json')
