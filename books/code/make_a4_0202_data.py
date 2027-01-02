# Takes what unit A4.2.2 prints from the rows of Blk 4 (knocks.json, read by choose_columns.py), checks it, and writes it to
# books/typeset/gen/a4-0202.json.
#
#   python3 books/code/make_a4_0202_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, math, pathlib
import choose_columns as k

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0202.json'
rows = k.sounds()
WORD = dict(knocks='knocks', gap='gap', loud='loudness', hour='hour', floor='floor')


def counted(column):
    """How many pipes and how many people there are for each value of a column."""
    values = sorted({r[column] for r in rows})
    return dict(name=WORD[column], values=values, **{m: [sum(r[column] == v and r['maker'] == m for r in rows) for v in values] for m in ('pipe', 'person')})


# ---- the worked example: the twelve sounds, one column cut once, and the best cut of a second one
table = [[r['no'], r['knocks'], r['gap'], r['loud'], r['hour'], r['floor'], r['maker']] for r in rows]
assert len(table) == 12 and [r[0] for r in table] == list(range(1, 13))
shown = counted('knocks')
CUT = 7                                                          # '7 knocks or more'
at = dict(k.cuts('knocks', rows))[min(v for v in shown['values'] if v >= CUT)]
assert at == min(m for _, m in k.cuts('knocks', rows))           # the page says that no other cut makes fewer
best = min(k.cuts('loud', rows), key=lambda c: c[1])
assert [m for _, m in k.cuts('loud', rows)].count(best[1]) >= 1 and best[0] == 57
always = k.fewer(rows)
example = dict(cut=CUT, left=sum(v < CUT for v in shown['values']), mistakes=at, loud_cut=best[0], loud_mistakes=best[1], always=always, turn=5)
assert example['turn'] in shown['values']

# ---- questions 1 and 2: two columns counted, the floor, and the mistakes of small trees with at most two questions
one = dict(gap=counted('gap'), hour=counted('hour'), floor=min(m for _, m in k.cuts('floor', rows)))
mistakes = lambda cols: k.fewest(cols, 2, rows)
for c in k.COLUMNS: assert mistakes((c,)) == min(m for _, m in k.cuts(c, rows))      # a second question about one column does not help
two = [[', '.join(WORD[c] for c in s), mistakes(s)] for s in k.sets_of(k.COLUMNS, 2)]
three = [[', '.join(WORD[c] for c in s), mistakes(s)] for s in k.sets_of(k.COLUMNS, 3)]
assert len(two) == len(three) == 10

# ---- questions 3 and 6: numbers of columns and of models
ask = dict(columns=40, keeps=3, rounds=4, models=26, every=127)

# ---- question 7: eight evenings on a train
train = [[[s in seen for s in k.SIGNS], off] for seen, off in k.TRAIN]
assert len(train) == 8

# ---- question 8: three logs. The numbers are made up
logs = dict(lamp=['score  warmth    0.71', 'score  noise     0.64', 'score  daylight  0.08', 'score  hour      0.31', 'keep   warmth, noise', 'learn  warmth, noise'],
            chair=['learn  left               14 wrong', 'learn  right              15 wrong', 'learn  back               11 wrong', 'learn  back, left          6 wrong', 'learn  back, right         9 wrong', 'learn  back, left, right   6 wrong', 'keep   back, left'],
            collar=['learn  all four columns', 'weight of shake    0.9', 'weight of tilt     0.4', 'weight of steps    0', 'weight of height   0'])

# ---- question 9: two magnets, four times
magnets = [list(m) for m in k.MAGNETS]

# ---- question 10: the mistakes of every set of signs
cries = [[''.join(s), k.cry_mistakes(s)] for n in range(1, 5) for s in k.sets_of('ABCD', n)]
assert sum(n for *_, n in k.CRIES) == 20 and len(cries) == 15

# ---- door 9: columns of heads and tails. A column and its opposite cut the twelve sounds in the same way
makers = [r['maker'] == 'pipe' for r in rows]
def coin(bits):
    return sum(min(sum(m for m, b in zip(makers, bits) if b == side), sum(not m for m, b in zip(makers, bits) if b == side)) for side in (0, 1))
coins = dict(all=2 ** 12, good=sum(coin([n >> i & 1 for i in range(12)]) <= at for n in range(2 ** 12)), tried=100)

out = dict(table=table, shown=shown, example=example, one=one, two=two, three=three, ask=ask, signs=k.SIGNS, train=train, logs=logs, magnets=magnets, cries=cries, coins=coins,
           boss=dict(boxes=10000, dollars=3), contracts=50000)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.2.2: {len(table)} sounds with {len(k.COLUMNS)} columns, {len(two)} pairs and {len(three)} sets of three, {len(train)} evenings, {len(logs)} logs, {len(cries)} sets of signs; wrote {out_file.name}')
