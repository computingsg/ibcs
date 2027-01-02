# Takes what unit A4.3.3 prints from the rows of Blk 4 (knocks.json, read by four_counts.py), checks it, and writes it to
# books/typeset/gen/a4-0303.json.
#
#   python3 books/code/make_a4_0303_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import four_counts as f

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0303.json'

# ---- eight sounds that the box has not learned, and what it says with one and with five neighbours
later = [[no, *place, maker, f.word(place, f.LEARNED, 1), f.word(place, f.LEARNED, 5)] for no, place, maker in f.LATER]
assert len(later) == 8 and len(f.LEARNED) == 12 and not {r[0] for r in later} & {no for no, _, _ in f.LEARNED}

# ---- the worked example: one neighbour
first = f.four([(r[3], r[4]) for r in later], yes='person')
m = f.measures(*first)
worked = dict(four=first, **{k: f.say(v) for k, v in m.items()})
tp, fp, fn, tn = first
assert 2 * m['precision'] * m['recall'] / (m['precision'] + m['recall']) == m['f1']       # the page shows this way of writing it

# ---- question 3: the field of the learned sounds, with two of the later ones on it
field = [[no, *place, maker] for no, place, maker in f.LEARNED]
TWO = (14, 17)
two = [r[:3] for r in later if r[0] in TWO]

# ---- question 4: four values of k, on both lists. One number has been counted in question 1 and is left to the learner
KS = (1, 3, 5, 11)
right = lambda rows, k: sum(f.word(place, f.LEARNED, k) == maker for _, place, maker in rows)
scores = [[k, right(f.LEARNED, k), None if k == 5 else right(f.LATER, k)] for k in KS]

# ---- questions 5 and 6: forty more sounds (made for the page), with two rules for the vote
forty = dict(all=40, persons=8, rules=[[3, 6, 4, 2, 28], [4, 4, 1, 4, 31]])
for votes, *four in forty['rules']:
    assert sum(four) == forty['all'] and four[0] + four[2] == forty['persons']

# ---- question 7: ten parts of a list
study = dict(patients=1200, parts=10)
assert len(f.rounds(study['patients'], study['parts'])) == 10

# ---- question 10: two numbers to set, and a score for each pair (made for the page)
radar = dict(leaf=[5, 10, 20, 40], rows=[[2, 70, 71, 71, 70], [4, 74, 76, 78, 79], [6, 72, 75, 80, 83]], parts=5, next=25)
flat = [s for _, *row in radar['rows'] for s in row]
assert flat.count(max(flat)) == 1 and all(len(r) == 1 + len(radar['leaf']) for r in radar['rows']) and radar['next'] % radar['parts'] == 0

# ---- question 11: two settings of a camera, 500 films (made for the page)
beach = dict(films=500, rip=40, tried=20, rows=[['A', 36, 54, 4, 406], ['B', 28, 12, 12, 448]])
for name, *four in beach['rows']:
    assert sum(four) == beach['films'] and four[0] + four[2] == beach['rip']

# ---- the three matrices that the learner fills in, with nothing in them
empty = lambda yes, no, **words: dict(p='matrix', yes=yes, no=no, **words, tp=None, fp=None, fn=None, tn=None, ask=['tp', 'fp', 'fn', 'tn'])
fill = dict(box=empty('person', 'pipe'), ankle=empty('broken', 'not broken', left='the X-ray showed', top='the rule said'),
            flap=empty('prey', 'no prey', left='the cat had', top='the flap saw'))

out = dict(later=later, worked=worked, field=field, two=two, scores=scores, forty=forty, study=study, radar=radar, beach=beach, fill=fill)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.3: {len(later)} later sounds with one and with five neighbours, one matrix, {len(KS)} values of k, {forty["all"]} more sounds under two rules, {len(flat)} pairs of a search; wrote {out_file.name}')
