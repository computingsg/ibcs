"""Writes typeset/gen/a1-0203.json: the tables, the flags and the small circuits of flat A1.2.3, logic gates.
Every value is worked out by logic_model.py. This file checks that the questions ask what they should, and states no answers.
    python3 books/code/make_a1_0203_data.py"""
import functools
import json
import pathlib

import logic_model as logic

out_file = pathlib.Path(__file__).resolve().parent.parent / 'typeset' / 'gen' / 'a1-0203.json'
BIBS = ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR']
PAIRS = [(0, 0), (0, 1), (1, 0), (1, 1)]


def lift(bib, a, b):
    """The flag of the player in this bib. The NOT bib looks at A only."""
    return logic.gate(bib, [a] if bib == 'NOT' else [a, b])


def lifted(pair, bibs=BIBS):
    return [b for b in bibs if lift(b, *pair)]


def fits(rule):
    """The bibs that do what the rule says for every pair of flags."""
    return [b for b in BIBS if all(lift(b, *p) == int(rule(*p)) for p in PAIRS)]


# ---- the worked example: one whistle, seven bibs. The rule of each bib in words, tested in all four rows
SAYS = dict(NOT=('A is 0', lambda a, b: a == 0), AND=('both are 1', lambda a, b: a + b == 2), OR=('at least one is 1', lambda a, b: a + b >= 1),
            NAND=('not both are 1', lambda a, b: a + b < 2), NOR=('both are 0', lambda a, b: a + b == 0),
            XOR=('they differ', lambda a, b: a != b), XNOR=('they are the same', lambda a, b: a == b))
assert list(SAYS) == BIBS
assert all(fits(rule) == [bib] for bib, (_, rule) in SAYS.items())
FIRST = (0, 1)


@functools.lru_cache(None)
def whistles(bibs):
    """The fewest whistles that are always enough to tell these bibs apart, when each whistle is chosen after the last one."""
    if len(bibs) == 1:
        return 0
    best = 99
    for p in PAIRS:
        up, down = tuple(b for b in bibs if lift(b, *p)), tuple(b for b in bibs if not lift(b, *p))
        if up and down:
            best = min(best, 1 + max(whistles(up), whistles(down)))
    return best


enough = whistles(tuple(BIBS))
after = [tuple(lifted(FIRST)), tuple(b for b in BIBS if b not in lifted(FIRST))]
assert enough == 3 and 1 + max(whistles(g) for g in after) == enough       # the whistle of the worked example is a good first one
assert 2 ** (enough - 1) < len(BIBS) <= 2 ** enough                        # two whistles have four results, too few for seven bibs

# ---- your turn: both flags down. Some bibs lift and some do not, and the shapes tell which
assert 0 < len(lifted((0, 0))) < len(BIBS) and lifted((0, 0)) != lifted(FIRST)

# ---- question 1: OR and XOR, and the one pair that tells them apart
q1 = logic.table('AB', [('OR', 'A OR B'), ('XOR', 'A XOR B')])
assert sum(r[2] != r[3] for r in q1['rows']) == 1

# ---- question 2: the NOT of NAND moves to the front, onto each flag
GECKO = '(NOT A) AND (NOT B)'
q2 = logic.table('AB', [('NAND', 'A NAND B'), ("the gecko’s", GECKO)])
assert [r[2] for r in q2['rows']] != [r[3] for r in q2['rows']]
assert len(fits(lambda a, b: q2['rows'][2 * a + b][3])) == 1               # what it made is one of the seven

# ---- question 3: three hidden bibs, each with one whistle missing, and a second whistle that is wasted
HIDDEN = [('1', [0, 1, 1, None]), ('2', [1, None, 0, 0]), ('3', [None, 0, 0, 1])]
may_be = [[b for b in BIBS if all(v is None or v == lift(b, *p) for p, v in zip(PAIRS, seen))] for _, seen in HIDDEN]
assert all(len(m) == 2 for m in may_be) and len({b for m in may_be for b in m}) == 6           # two bibs fit each player, and no bib fits two
left = lifted((1, 0))
assert len(left) == 3 and lifted((0, 1), left) == left                                         # the same pair the other way round tells nothing new
assert all(0 < len(lifted(p, left)) < len(left) for p in [(0, 0), (1, 1)])                     # the other two pairs do

# ---- question 4: "Uncle says". S: he said it. D: you did it
OUT = {(s, d): int((s and not d) or (d and not s)) for s, d in PAIRS}
assert len(fits(lambda s, d: OUT[s, d])) == 1 and len(fits(lambda s, d: not OUT[s, d])) == 1   # one gate says out, and one says safe
assert OUT[0, 1] != OUT[1, 1]                                              # for a boy who always does it, S alone decides

# ---- question 5: six moments with two whistles. The player holds the flag from whistle to whistle, a gate does not wait
A, B, WHISTLE = [1, 1, 0, 0, 1, 1], [1, 1, 1, 1, 1, 0], [1, 0, 0, 1, 0, 0]
gate, player = [lift('AND', a, b) for a, b in zip(A, B)], []
for i, w in enumerate(WHISTLE):
    player.append(gate[i] if w else player[-1])
assert sum(g != p for g, p in zip(gate, player)) == 2 and gate[0] == player[0]
TICK, GATE = 500, 25                       # picoseconds: a tick of a 2 GHz CPU, and a simple gate
assert TICK == 1000 // 2 and TICK % GATE == 0

# ---- question 6: two platform doors. Q = 1 lets the train leave. Each sensor gives 1 for shut, or 1 for open
DESIGNS = [dict(shut=1, open=0), dict(shut=0, open=1)]
may_go = [fits(lambda a, b: a == b == d['shut']) for d in DESIGNS]
assert all(len(g) == 1 for g in may_go) and may_go[0] != may_go[1]         # one gate for each design, and not the same one
go = [lift(g[0], 0, d['shut']) for g, d in zip(may_go, DESIGNS)]           # door A is open, its wire is broken and reads 0, door B is shut
assert sorted(go) == [0, 1]                                                # one design holds the train, the other lets it go

# ---- question 7: an OR gate whose output runs back to its own input, then a second gate in the loop
q = 0
bell, sign = [0, 1, 0], []
for b in bell:
    q = lift('OR', b, q)
    sign.append(q)
assert sign[2] != bell[2]


def ride(g):
    """The sign after each step, with the gate g in the loop: (bell, doors shut). None where the loop never comes to rest."""
    q, seen = 0, []
    for bell_now, doors_shut in [(0, 1), (1, 1), (0, 1), (0, 0), (0, 1)]:
        for _ in range(9):
            last, q = q, lift('OR', bell_now, lift(g, q, doors_shut))
        seen.append(q if q == last else None)
    return seen


assert [ride(g) for g in BIBS].count([0, 1, 1, 0, 0]) == 1                 # one gate alone: lit, out when the doors open, and it stays out

# ---- question 8: two pumps and three lamps
LAMPS = dict(green=lambda a, b: a + b == 2, amber=lambda a, b: a + b == 1, red=lambda a, b: a + b == 0)
found = [fits(rule) for rule in LAMPS.values()]
assert all(len(f) == 1 for f in found) and all(sum(rule(*p) for rule in LAMPS.values()) == 1 for p in PAIRS)   # one gate each, one lamp at a time
by_mistake = fits(lambda a, b: LAMPS['red'](a, b) or a + b == 1)           # part (c): red also lights when one pump runs
assert len(by_mistake) == 1 and by_mistake != found[2]

# ---- the thinker's door: two small circuits from NOR gates alone, as in the computer of the Moon landing
one = {'in': ['A'], 'g': {'1': ['NOR', 'A', 'A']}, 'out': {'Q': '1'}}
two = {'in': ['A', 'B'], 'g': {'1': ['NOR', 'A', 'B'], '2': ['NOR', '1', '1']}, 'out': {'Q': '2'}}
assert len(fits(lambda a, b: logic.run(one, dict(A=a))['Q'])) == 1         # each piece acts like one of the seven
made = fits(lambda a, b: logic.run(two, dict(A=a, B=b))['Q'])
assert len(made) == 1 and made != ['AND'] and logic.run(two, dict(A=1, B=1))['Q'] == 1         # the friend's one test agrees with AND, and it is not an AND

# ---- double confirm: all seven gates in one table, to fill in from memory
every = logic.table('AB', [('NOT A', 'NOT A')] + [(b, f'A {b} B') for b in BIBS[1:]])
assert [list(r[2:]) for r in every['rows']] == [[lift(b, *p) for b in BIBS] for p in PAIRS]

data = dict(
    bibs=BIBS,
    worked=dict(a=FIRST[0], b=FIRST[1], says={b: SAYS[b][0] for b in BIBS}, out={b: lift(b, *FIRST) for b in BIBS}, up=len(lifted(FIRST)), enough=enough),
    q1=q1, q2=q2,
    q3=[dict(player=n, seen=seen) for n, seen in HIDDEN],
    q4=logic.table('SD', []),
    q5=dict(a=A, b=B, whistle=WHISTLE, shown=gate[0], tick=TICK, gate=GATE, ghz=2),
    q7=dict(bell=bell, shown=sign[0]),
    not_from_nor=logic.picture(one), or_from_nor=logic.picture(two), every=every,
)
out_file.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
print('wrote', out_file.name)
