# Takes what unit A4.3.2 prints from the rows of Blk 4 (knocks.json, read by neighbours.py), checks it, and writes it to
# books/typeset/gen/a4-0302.json.
#
#   python3 books/code/make_a4_0302_data.py
#
# Only what is printed on the pages goes into that file: the worked example with its sums, the tables and the drawings of the
# questions with empty places where the learner writes, and a program with three gaps. Answers to the questions are not made
# here. They are checked by a separate file that is kept out of this repository.
import json
import pathlib

import cuts as c
import neighbours as n

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0302.json'
SOUNDS = n.sounds()
PLACE = {no: place for no, place, _ in SOUNDS}
MAKER = {no: maker for no, _, maker in SOUNDS}
ROWS = [(place, maker) for _, place, maker in SOUNDS]
KINDS = ('pipe', 'person')
assert len(SOUNDS) == 12


def parts(new, place):
    """The two differences of a sound from a new one, as they are printed: whole numbers without a sign."""
    return [abs(a - b) for a, b in zip(new, place)]


def line(new, no):
    """One row of a table of neighbours: the number, the two columns, the two differences, the sum, the maker."""
    a, b = parts(new, PLACE[no])
    assert a * a + b * b == n.squared(new, PLACE[no])
    return [no, *PLACE[no], a, b, a * a + b * b, MAKER[no]]


# ---- the worked example: tonight's sound, its five nearest, and a tree with two questions
tonight = n.rows('tonight')
T = (tonight['knocks'], tonight['gap'])
order = [no for _, no, _ in n.nearest(T, SOUNDS)]
five = [line(T, no) for no in order[:5]]
assert [r[5] for r in five] == sorted({r[5] for r in five}), 'two of the five are equally far, so the order of the table would be a matter of taste'
assert n.squared(T, PLACE[order[5]]) > five[-1][5]
votes = {k: n.vote(T, SOUNDS, k) for k in (1, 3)}                      # the two that the page works out; the third is left to the learner

FIRST, SECOND = (0, 7), (1, 6)                                         # 7 knocks or more; a gap of 6 or more
grown = c.grow(ROWS, (0, 1), 2)                                        # the usual way: the question with the least mixed sides, twice
split = lambda rows, cut: [[r in side for r in rows] for side in c.sides(rows, cut)]
assert split(ROWS, grown[0]) == split(ROWS, FIRST) and grown[1] == 'pipe'
left = c.sides(ROWS, FIRST)[1]
assert split(left, grown[2][0]) == split(left, SECOND) and grown[2][1:] == ('person', 'pipe')
TREE = (FIRST, 'pipe', (SECOND, 'person', 'pipe'))
far, near = c.sides(left, SECOND)
tree = dict(p='questions', ask=f'{FIRST[1]} knocks or more?', yes=dict(leaf='pipe', counts=c.count(c.sides(ROWS, FIRST)[0], KINDS)),
            no=dict(ask=f'a gap of {SECOND[1]} or more?', yes=dict(leaf='person', counts=c.count(far, KINDS)), no=dict(leaf='pipe', counts=c.count(near, KINDS))))

three = order[:3]
legs = PLACE[three[2]]
dots = [dict(no=no, at=PLACE[no], **{'is': MAKER[no]}, **(dict(mark=True) if no in three else {})) for no, _, _ in SOUNDS]
field = dict(p='dots', x=dict(name='knocks', to=13), y=dict(name='gap', to=12), unit=4, dots=dots + [{'at': T, 'is': '?'}],
             steps=[{'from': legs, 'to': T, 'x': abs(T[0] - legs[0]), 'y': abs(T[1] - legs[1])}], words={'?': 'tonight'})

# ---- question 1: a new sound and its six nearest, in the order of their numbers. One sum is printed
NEW = (9, 8)
six = sorted(no for _, no, _ in n.nearest(NEW, SOUNDS)[:6])
assert len({n.squared(NEW, PLACE[no]) for no in PLACE}) == 12 or len({n.squared(NEW, PLACE[no]) for no in six}) == 6
given = line(NEW, six[0])
q1 = dict(new=NEW, rows=[[no, *PLACE[no], MAKER[no]] for no in six], given=given[3:6])

# ---- question 2: three sounds with the labels of their three nearest, in the order of the distance
q2 = []
for s in ((10, 4), (5, 6), (7, 12)):
    near3 = n.nearest(s, SOUNDS)[:4]
    assert near3[2][0] < near3[3][0] or near3[2][2] == near3[3][2]
    q2.append([*s, [label for _, _, label in near3[:3]]])

# ---- question 4: two first questions on all twelve sounds, each with its two sides
two = lambda x: f'{float(x):.2f}'.rstrip('0').rstrip('.') if x else '0'
q4 = []
for cut in (FIRST, SECOND):
    yes, no = c.sides(ROWS, cut)
    q4.append([c.count(yes, KINDS), c.count(no, KINDS), two(c.gini(yes)), two(c.gini(no)), two(c.mixed(ROWS, cut))])
assert min(c.mixed(ROWS, x) for x in c.cuts(ROWS, (0, 1))) == c.mixed(ROWS, FIRST)      # no other question does better
mixed_side = c.count(c.sides(ROWS, FIRST)[1], KINDS)

# ---- question 5: one maker is turned round
TURNED = 6
assert TURNED in order[:5] and MAKER[TURNED] == 'pipe'
q5 = dict(no=TURNED, at=PLACE[TURNED], leaf=sorted(no for no in PLACE if PLACE[no][0] < FIRST[1] and PLACE[no][1] < SECOND[1]))

# ---- question 6: the tree as a program, with three gaps
GAP = '_' * 11
program = dict(py=[f'if knocks >= {FIRST[1]}:', '    maker = "pipe"', f'elif {GAP}:', f'    maker = {GAP}', 'else:', f'    maker = {GAP}'],
               jv=[f'if (knocks >= {FIRST[1]}) {{', '    maker = "pipe";', f'}} else if ({GAP}) {{', f'    maker = {GAP};', '} else {', f'    maker = {GAP};', '}'])

# ---- question 7: eight prints with three toes, in centimetres, made for the page
HUNTERS, EATERS = [(27, 16), (38, 25), (50, 36), (62, 48)], [(18, 18), (30, 31), (42, 41), (55, 56)]
prints = [(p, 'one') for p in HUNTERS] + [(p, 'two') for p in EATERS]
assert c.fewest(prints, (0, 1)) > 1                                    # no single question is enough
q7 = dict(hunters=HUNTERS, eaters=EATERS, field=dict(p='dots', x=dict(name='length, cm', **{'from': 15}, to=65, step=5, mm=0.9), y=dict(name='width, cm', **{'from': 15}, to=60, step=5, mm=0.9),
          dots=[{'at': p, 'is': k} for p, k in prints], words=dict(one='hunter', two='plant eater')))

# ---- question 8: marks that five people gave to alarms. The blank is the one that the app has to guess
ALARMS = ['cockerel', 'drum', 'church bell', 'siren', 'waves']
MARKS = dict(A=[5, 1, 4, 5, 1], B=[1, 5, 2, 1, 4], C=[4, 2, 4, 4, 2], D=[2, 4, 1, 1, 5])
YOU = [4, 1, 5, None, 1]
assert all(1 <= m <= 5 for r in MARKS.values() for m in r)
sums = {who: n.squared(YOU, r) for who, r in MARKS.items()}
assert len(set(sums.values())) == 4                                    # nobody is equally near
q8 = dict(alarms=ALARMS, marks=MARKS, you=YOU, given={who: sums[who] for who in 'BD'})

# ---- question 9: the tree of the hospital, as it was published
q9 = dict(p='questions', qw=40, ask='in shock?', yes=dict(leaf='very high risk'), no=dict(ask='water in the lungs?', yes=dict(leaf='high risk'),
          no=dict(ask='80 or older?', yes=dict(leaf='medium risk'), no=dict(ask='60 or older?', yes=dict(leaf='low risk'), no=dict(leaf='very low risk')))))

# ---- question 10: twelve mornings in a harbour, made for the page
GOES, STAYS = [(4, 2), (5, 4), (6, 3), (7, 1), (9, 6), (11, 3), (12, 5)], [(4, 6), (6, 5), (7, 7), (10, 8), (12, 7)]
boats = [(p, 'one') for p in GOES] + [(p, 'two') for p in STAYS]
assert len(boats) == 12 and c.fewest(boats, (0, 1)) == 3               # three questions are needed, and they are enough
q10 = dict(p='dots', x=dict(name='length, m', **{'from': 2}, to=13, mm=3.9), y=dict(name='wind', to=9, mm=4), dots=[{'at': p, 'is': k} for p, k in boats],
           words=dict(one='goes', two='stays'), ask=['cuts'])

# ---- question 11: nine rubies and one without papers, made for the page
IRON, VANADIUM, MINE = [3, 2, 5, 4, 6, 3, 12, 10, 13], [11, 8, 9, 2, 4, 1, 3, 6, 5], list('AAABBBCCC')
stones = [(no + 1, p, m) for no, (p, m) in enumerate(zip(zip(IRON, VANADIUM), MINE))]
STONE = (8, 4)
near3 = n.nearest(STONE, stones)
assert near3[2][0] < near3[3][0]
q11 = dict(iron=IRON, vanadium=VANADIUM, mine=MINE, new=STONE, near=sorted(no for _, no, _ in near3[:3]))
assert c.fewest([(p, m) for _, p, m in stones], (0, 1)) == 2

out = dict(tonight=T, five=five, votes={str(k): [label, v] for k, (label, v) in votes.items()}, field=field, tree=tree, q1=q1, q2=q2, q4=q4, mixed_side=mixed_side, q5=q5, program=program,
           q7=q7, q8=q8, q9=q9, q10=q10, q11=q11)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.2: {len(SOUNDS)} sounds with a maker, {len(five)} neighbours of tonight’s, a tree with two questions, {len(prints)} prints, {len(MARKS)} people and {len(ALARMS)} alarms, {len(boats)} mornings, {len(stones)} rubies; wrote {out_file.name}')
