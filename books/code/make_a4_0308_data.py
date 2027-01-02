# Takes what unit A4.3.8 prints from the rows of Blk 4 (knocks.json, read by one_small_sum.py), checks it, and writes it to
# books/typeset/gen/a4-0308.json.
#
#   python3 books/code/make_a4_0308_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import itertools, json, pathlib
import one_small_sum as n

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0308.json'
of = lambda no: list(n.SOUNDS[no][0])

# ---- the worked example: Kaypoh's neuron and two of the twelve sounds, and one more for the learner
W, B = n.OURS['weights'], n.OURS['bias']
one = lambda at, **more: dict(p='layers', layers=[['knocks', 'gap'], ['pipe?']], w=[list(W)], b=[B], f='step', at=at, print=['sum', 'out'], **more)
EXAMPLES = (5, 11)
example = []
for no in EXAMPLES:
    s = n.total(W, B, of(no)); said = n.says(n.step(s))
    assert said == n.SOUNDS[no][1], 'the two examples are right'
    example.append([no, *of(no), s, n.step(s), said])
assert {r[5] for r in example} == {'pipe', 'person'}
TURN = 10
turn = [TURN, *of(TURN)]

# ---- question 1: one sound for two neurons
SIXTH = 6
q1 = [SIXTH, *of(SIXTH)]

# ---- question 2: the twelve sounds in one table, the pipe first
numbers = sorted(n.SOUNDS)
makers = [n.SOUNDS[k][1] for k in numbers]
last_pipe = makers.count('pipe')
assert makers == ['pipe'] * last_pipe + ['person'] * (len(numbers) - last_pipe)
q2 = dict(sounds=[[k, *of(k), of(k)[0] - of(k)[1]] for k in numbers], last_pipe=last_pipe, biases=[B, -B], weights=list(W))

# ---- question 3: four sounds, twice. The first line is worked out on the page, the others are left to the learner
ORDER = (5, 11, 4, 10)
first = next(n.epochs(ORDER, 1))
q3 = dict(order=[[k, *of(k), n.SOUNDS[k][1]] for k in ORDER], first=[first[2], first[3], *first[4], first[5]])
assert len({n.SOUNDS[k][1] for k in ORDER}) == 2

# ---- question 5: two neurons in front of a third, drawn without what goes in and what comes out
q5 = dict(p='layers', layers=[['your flat', 'next door'], 2, ['out']], w=[[[2, 2], [2, 2]], [2, -2]], b=[[-1, -3], -1], f='step', inside=True, mark={'H1': 'f2.1', 'H2': 'f2.2'})

# ---- question 6: one weight, one example, four rates
X, TRUTH, START = 2, 10, 1
RATES = ((1, 16), (1, 8), (1, 4), (1, 2))
slope = n.slope(START, X, TRUTH)
assert slope == round((n.loss(START + 0.001, X, TRUTH) - n.loss(START - 0.001, X, TRUTH)) / 0.002) and abs(slope) != n.loss(START, X, TRUTH)
for a, b in RATES:
    w = n.corrected(START, a / b, X, TRUTH)
    assert w == int(w) and n.loss(w, X, TRUTH) == int(n.loss(w, X, TRUTH)), 'whole numbers, so that a head is enough'
q6 = dict(showers=X, knocks=TRUTH, weight=START, slope=slope, rates=[f'{a}/{b}' for a, b in RATES])

# ---- question 7: the sizes of the layers of a glove
q7 = dict(inputs=5, hidden=3, outputs=2)

# ---- question 8: what four neurons gave out, twice. One way of giving the functions back to the letters fits, and no other
q8 = dict(letters='PQRS', rows=[[0.88, 1, 2, 0.96], [0.12, 0, 0, -0.96]])
sums = [i / 100 for i in range(-500, 501)]
same = lambda v, p: round(v, 2) == p
ways = [(way, k) for way in itertools.permutations(n.FUNCTIONS) for k, row in enumerate(q8['rows']) if any(all(same(n.FUNCTIONS[f](s), p) for f, p in zip(way, row)) for s in sums)]
assert len({w for w, _ in ways if (w, 0) in ways and (w, 1) in ways}) == 1, 'one way, and only one'

# ---- question 9: three neurons without functions, weights and bias of each
q9 = dict(H1=[2, 1], H2=[1, -3], price=[3, -2, 1], x=[3, 4, 5])
line = lambda f, x: f[0] * x + f[1]
prices = [q9['price'][0] * line(q9['H1'], x) + q9['price'][1] * line(q9['H2'], x) + q9['price'][2] for x in range(1, 12)]
assert all(p == int(p) > 0 for p in prices)

# ---- question 10: three neurons at the edge of a table
q10 = dict(neurons=[['K', [1, 1], -12], ['L', [3, 3], -36], ['M', [1, 1], -9]], read=[[3, 3], [3, 10], [4, 8]])

# ---- question 11: three moments, and one neuron
q11 = dict(moments=[['in a bend', 60, 2, 'no fall'], ['a hard stop', 10, 14, 'no fall'], ['sliding away', 35, 8, 'fall']], weights=[1, 4], bias=-90,
           recorded=5000, aside=1000, small=[96, 95], large=[99.9, 91], layers=8)
assert q11['recorded'] - q11['aside'] == 4000

# ---- door 1 and two letters
door1 = dict(inputs=200, hidden=50, outputs=4)
letters = dict(epochs=10, examples=40, call=[3, 7])

out = dict(sounds=len(numbers), example=example, pictures=dict(first=one(of(EXAMPLES[0]), mark=dict(A='i1', B='w1', C='b', D='sum', E='f', F='out')), second=one(of(EXAMPLES[1]))),
           turn=turn, q1=q1, q2=q2, q3=q3, q5=q5, q6=q6, q7=q7, q8=q8, q9=q9, q10=q10, q11=q11, door1=door1, letters=letters)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.8: {len(numbers)} sounds, {len(example)} of them worked out, {len(ORDER)} sounds for a neuron that learns, one network of {len(q5["w"]) + 1} layers, {len(RATES)} rates; wrote {out_file.name}')
