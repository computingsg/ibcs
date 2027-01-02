# Takes what unit A4.3.10 prints from the rows of Blk 4 (knocks.json, read by neighbours.py) and from its three models
# (three_boxes.py), checks it, and writes it to books/typeset/gen/a4-0310.json.
#
#   python3 books/code/make_a4_0310_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import three_boxes as t
from neighbours import nearest, sounds, squared

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0310.json'
place = {no: p for no, p, _ in t.LEARNED + t.LATER}

# ---- the worked example: three models, one test, and the sound that all of them get wrong
right, wrong = zip(*(t.score(m) for m in t.MODELS.values()))
assert len(set(right)) == 1 and len(set(map(tuple, wrong))) == 1 and len(wrong[0]) == 1
miss = wrong[0][0]
example = dict(learned=len(t.LEARNED), later=len(t.LATER), right=right[0], miss=miss, at=place[miss],
               votes=sum(l == t.five_nearest(place[miss]) for _, _, l in nearest(place[miss], t.LEARNED)[:5]), sum=t.total(place[miss]), says=t.neuron(place[miss]))
assert all(m(place[miss]) == example['says'] for m in t.MODELS.values())

# ---- question 1: a new sound. The field shows the twelve, the two questions as cuts and the sum of the neuron as a line
field = dict(p='dots', x=dict(name='knocks', to=13), y=dict(name='gap', to=12), unit=3.4, dots=[dict(no=no, at=list(p), **{'is': maker}) for no, p, maker in t.LEARNED],
             lines=[dict(m=1, c=2, name='neuron')], cuts=[dict(x=6.5, name='questions'), {'y': 5.5, 'from': 0, 'to': 6.5}], ask=['dots'])
new = (8, 10)
far = nearest(new, t.LEARNED)
assert new not in place.values() and far[4][0] < far[5][0] and [d[0] for d in far[:5]] == sorted({d[0] for d in far[:5]})   # five of them, and no tie
one = dict(at=new, five=t.first_five(new))

# ---- question 2: what two of the models keep, and the work for one answer
SIZES = [12, 1200, 120000]
two = dict(sizes=SIZES, first=[t.keeps('five nearest', 12), t.distances('five nearest', 12), t.keeps('neuron', 12)])

# ---- question 4: a sound that is far from all twelve, and how far the later sounds were from the nearest one
wind = (13, 12)
far = nearest(wind, t.LEARNED)
assert far[4][0] < far[5][0]
close = place[far[0][1]]
four = dict(at=wind, five=t.first_five(wind), nearest=far[0][1], steps=[abs(a - b) for a, b in zip(wind, close)], squares=far[0][0], later=max(nearest(p, t.LEARNED)[0][0] for _, p, _ in t.LATER))
assert sum(s * s for s in four['steps']) == four['squares'] and four['later'] + 10 < four['squares']

# ---- question 6: the poster. One neighbour alone on what it has learned, the neuron on the later sounds, the two questions on four of them
alone = sum(nearest(p, t.LEARNED)[0][2] == maker for _, p, maker in t.LEARNED)
FOUR = [14, 17, 19, 20]
picked = [r for r in t.LATER if r[0] in FOUR]
kinds = {maker for _, _, maker in picked}
assert len(kinds) == 1
poster = dict(alone=[alone, len(t.LEARNED)], neuron=[t.score(t.neuron)[0], len(t.LATER)], questions=[t.score(t.MODELS['two questions'], picked)[0], len(picked)], all_from=kinds.pop())

# ---- question 7: three networks for a small chip, from table 5 of the paper that the plan names
NETS = [['plain', 84.6, 80.0, 0.16], ['newer, small', 94.4, 38.6, 5.4], ['newer, large', 95.4, 497.6, 56.9]]
times = dict(memory=round(NETS[2][2] / NETS[1][2]), steps=round(NETS[2][3] / NETS[1][3], 1))
assert times['memory'] == 13 and 10 <= times['steps'] < 11

# ---- door 9: a box that is right three times in four, and how often a test with eight sounds flatters it
often = dict(of=8, better=7, worse=6, times=round(100 * t.at_least(7, 8, 0.75)))

# ---- question 11: made for the page
CASE = dict(learned=[82, 85, 98], met_first=[81, 82, 84], kb=[3, 310_000, 25_000], ms=[0.1, 600, 15])

out = dict(example=example, field=field, one=one, two=two, four=four, poster=poster, nets=NETS, times=times, often=often, case=CASE)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f"unit A4.3.10: three models, {example['later']} later sounds, a field of {len(field['dots'])} dots, {len(NETS)} networks and one case; wrote {out_file.name}")
