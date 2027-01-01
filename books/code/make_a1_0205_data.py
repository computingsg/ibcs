"""Writes typeset/gen/a1-0205.json: what the pages of flat A1.2.5, building logic diagrams, print.
Every circuit comes from logic_model.py. What the learner fills in is left empty here. This file checks that the
questions are fair, and states no answers.   python3 books/code/make_a1_0205_data.py"""
import itertools
import json
import pathlib

from logic_model import caught_by, check, circuit, fewest_gates, gates, ones, picture, run, same, tree, tree_of

books = pathlib.Path(__file__).resolve().parent.parent

# The start signal. J: the judges are ready. F: the first-aid helpers are ready. W: the court is wet. S: start.
START, FLAGS, INNER = '(J AND F) AND NOT W', 'JFW', {'1': 'X', '2': 'Y'}
EXAMPLE = {'J': 1, 'F': 1, 'W': 0}
# Question 1: one flag changes at a time, from the row of the example on.
RAIN = [{'J': 1, 'F': 1, 'W': 1}, {'J': 0, 'F': 1, 'W': 1}]
# Question 2: two copies of one plan, as they are drawn. One wire starts at another dot.
COPIES = [{'in': ['J', 'F'], 'g': {'1': ['AND', 'J', 'F'], '2': ['OR', '1', dot]}, 'out': {'S': '2'}} for dot in 'JF']
# Question 3: a player who sleeps, and holds the flag where it was.
ASLEEP = [('1', 0), ('2', 1)]
# Question 4: one more player with an OR bib looks at a new flag, M, and at one of these wires, numbered 1 to 5 on the page.
PLACES = ['J', 'F', '1', '2', '3']
# Question 5: flags, or the 64 bits of a number, joined by gates with two inputs. Two plans for four flags are drawn.
SIZES = [4, 8, 64]
# Question 6: a bicycle. T: the pedals turn. V: 25 km/h or more. B: a brake lever is pulled. The motor helps in one row.
HELPS = [(1, 0, 0)]
# Question 7: an induction cooker. C: switched on. P: a pan is there. T: too hot inside. H: heat. B: a beep.
COOKER = {'in': ['C', 'P', 'T'], 'g': {'1': ['AND', 'C', 'P'], '2': ['NOT', 'T'], '3': ['AND', '1', '2'], '4': ['NOT', 'P'], '5': ['AND', 'C', '4']}, 'out': {'H': '3', 'B': '5'}}
# Question 8: the table of a shredder. D: the door is shut. F: the bin is full.
# Door 1: a NAND in the place of each gate. Door 2: slips with a name, a bib and who is looked at. The first pile is for the learner to fill in.
TWO_PAIRS, ALL_NAND = '(A AND B) OR (C AND D)', '(A NAND B) NAND (C NAND D)'
TESTS = ['1100', '0101']
FIRST_SLIP = ['X', 'AND', 'J', 'F']
BAD_PILE = [['X', 'AND', 'J', 'Y'], ['Y', 'OR', 'X', 'F'], ['S', 'NOT', 'Y']]


def levels(n, in_pairs):
    """The gates on the longest path when n inputs are joined by gates with two inputs."""
    steps = 0
    while n > 1:
        n, steps = (n + 1) // 2 if in_pairs else n - 1, steps + 1
    return steps


def with_flag(c, wire, flag='M'):
    """The circuit c with one more player: an OR gate that looks at the flag and at this wire, and feeds all that it fed."""
    new = str(len(c['g']) + 1)
    swap = lambda w: new if w == wire else w
    return {'in': [*c['in'], flag], 'g': {**{g: [kind, *map(swap, ins)] for g, (kind, *ins) in c['g'].items()}, new: ['OR', wire, flag]}, 'out': {k: swap(w) for k, w in c['out'].items()}}


def whole(c, inputs):
    """Every row of a circuit with one output, in the order in which a table prints them."""
    return [next(run(c, dict(zip(inputs, row)))[o] for o in c['out']) for row in itertools.product((0, 1), repeat=len(inputs))]


start = circuit(START, out='S', inputs=FLAGS)
live = {**EXAMPLE, **{w: run(start, EXAMPLE)[w] for w in (*INNER, 'S')}}

# ---------- the questions are fair ----------
assert gates(tree(START)) == 3 and start['g'] == {'1': ['AND', 'J', 'F'], '2': ['NOT', 'W'], '3': ['AND', '1', '2']}
assert live['S'] == 1, 'the row of the example starts the game'
assert [sum(a[v] != b[v] for v in FLAGS) for a, b in zip([EXAMPLE, *RAIN], RAIN)] == [1, 1], 'question 1: one flag changes at a time'
assert whole(COPIES[0], 'JF') != whole(COPIES[1], 'JF'), 'question 2: some row tells the two copies apart'
shown = [caught_by(start, stuck={w: v}) for w, v in ASLEEP]
assert shown[0] and shown[1] and not set(shown[0]) & set(shown[1]), 'question 3: each fault shows in some row, and no row shows both'
assert len({tuple(whole(with_flag(start, w), 'JFWM')) for w in PLACES}) == 5, 'question 4: five places, five different rules'
assert levels(SIZES[0], True) < levels(SIZES[0], False), 'question 5: the two plans that are drawn differ'
motor = tuple(int(row in HELPS) for row in itertools.product((0, 1), repeat=3))
assert fewest_gates('TVB', ('NOT', 'AND', 'OR'))[motor][0] <= 3, 'question 6: three gates can do it'
check(COOKER)
heat, beep = (set(ones(tree_of(COOKER, w), 'CPT')) for w in ('3', '5'))
assert heat and beep and not heat & beep and len(set(range(4, 8)) - heat - beep) == 1, 'question 7: switched on, one row is silent and cold'
assert same(TWO_PAIRS, ALL_NAND) and len({run(circuit(ALL_NAND, inputs='ABCD'), {v: int(x) for v, x in zip('ABCD', t)})['Q'] for t in TESTS}) == 2, 'door 1: the two tests give different outputs'
assert FIRST_SLIP[1:] == start['g']['1'], 'door 2: the slip that is filled in belongs to the start signal'
assert all(seen in [*'JF', *(slip[0] for slip in BAD_PILE)] for slip in BAD_PILE for seen in slip[2:]), 'door 2: a slip names only flags and players of its pile'

out = {
    'note': 'Written by code/make_a1_0205_data.py. Do not edit.',
    'worked': {'rule': START, 'row': EXAMPLE, 'up': {k: live[w] for w, k in [*INNER.items(), ('S', 'S')]},
               'plain': picture(start, names=INNER),
               'tested': picture(start, names=INNER, values=live, ask=[*INNER, 'S'])},
    'q1': [picture(start, names=INNER, values=row, ask=[*INNER, 'S']) for row in RAIN],
    'q2': [picture(c) for c in COPIES],
    'q4': {'circuit': picture(start), 'places': len(PLACES)},
    'q5': {'drawn': SIZES[0], 'sizes': SIZES, 'chain': levels(SIZES[0], False), 'pairs': levels(SIZES[0], True)},
    'q7': picture(COOKER),
    'q8': {'in': ['D', 'F'], 'cols': ['the bin is ready', 'W'], 'rows': [[d, f, None, None] for d, f in itertools.product((0, 1), repeat=2)]},
    'door1': {'circuit': picture(circuit(ALL_NAND, inputs='ABCD'), names={'1': 'X', '2': 'Y'}), 'tests': TESTS},
    'door2': {'first': FIRST_SLIP, 'bad': BAD_PILE},
}
target = books / 'typeset' / 'gen' / 'a1-0205.json'
target.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0205.json')
