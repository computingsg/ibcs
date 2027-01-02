# Takes what unit A4.2.3 prints from the rows of Blk 4 (knocks.json) and from fewer_columns.py, checks it, and writes it to
# books/typeset/gen/a4-0203.json.
#
#   python3 books/code/make_a4_0203_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import fewer_columns as f

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0203.json'

# ---- the worked example: the twelve sounds in a field of two columns, and in one column alone
S = f.sounds()
field = f.cells(S, ['knocks', 'gap'])
row = [x for x, in f.cells(S, ['knocks'])]
strip = [row.count(i) for i in range(10)]
filled = dict(one=sum(n > 0 for n in strip), two=len(set(field)))
assert len(S) == 12 and sum(strip) == 12 and max(strip) <= 3          # the drawing has room for three dots in a square of the strip
assert [x for x, _ in field] == row                                    # the strip under the field is the field without its gap
ends = {c: [min(r[c] for r in S), max(r[c] for r in S)] for c in ('knocks', 'gap')}
guess = f.squares(6)
assert f.squares(1) == 10 and f.squares(2) == 100 and filled['two'] <= 12 < guess

# ---- the two boxes: five sounds, both with the same mean and the same spread
boxes = [[46, 48, 50, 52, 54], [48, 46, 50, 54, 52]]
mean = {sum(b) / 5 for b in boxes}
assert mean == {50} and len({f.spread(b) for b in boxes}) == 1
assert all(m.denominator == 1 for m in f.middle(*boxes))               # the middle of every pair is a whole number
two = dict(rows=boxes, first=int(f.middle(*boxes)[0]), mean=50, spread=int(f.spread(boxes[0])))

# ---- the nearest and the farthest of twelve rows of chance. Two seeds have to print the same number
ROUNDS = {2: 40000, 10: 8000, 100: 1500, 1000: 60}
chance = []
for n, rounds in ROUNDS.items():
    tries = [f.far_and_near(n, rounds=rounds, seed=s) for s in (7, 99)]
    assert round(tries[0], 1) == round(tries[1], 1), (n, tries)
    chance.append([n, round(tries[0], 1)])

# ---- a swan of ice on a buffet: four numbers, every half hour
swan = dict(minutes=[0, 30, 60, 90, 120], water=[0, 3, 6, 9, 12], ice=[40, 37, 34, 31, 28], photos=[12, 31, 8, 26, 15])
assert {len(v) for v in swan.values()} == {5}

out = dict(field=field, strip=strip, ends=ends, filled=filled, squares=guess, sounds=len(S), two=two, chance=chance, swan=swan)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.2.3: {len(S)} sounds in {filled["two"]} of 100 squares, two boxes with five sounds, {len(chance)} tables of chance; wrote {out_file.name}')
