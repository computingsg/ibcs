# Takes what unit A4.1.1 prints from the rows of Blk 4 (knocks.json, read by three_jobs.py), checks it, and writes it to
# books/typeset/gen/a4-0101.json.
#
#   python3 books/code/make_a4_0101_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import three_jobs as j

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0101.json'

# ---- the worked example: one pile with names, one with nothing, one with points
NAMED = (1, 2, 8, 9)
named = [[j.LABELLED[n][k] for k in ('knocks', 'gap', 'maker')] for n in NAMED]
assert sorted(r[2] for r in named) == ['person', 'person', 'pipe', 'pipe']
pairs = [((a, b), m) for a, b, m in named]

FOUR = [(11, 3), (10, 4), (7, 10), (6, 9)]
assert all(s in j.ALONE for s in FOUR)
two = j.heaps(FOUR)
assert two == [[(11, 3), (10, 4)], [(7, 10), (6, 9)]]            # the page draws them in this order, a heap above a heap

nights = [[ear, *j.NIGHTS[ear], j.points(*j.NIGHTS[ear])] for ear in ('sharp', 'dull')]
third = ['middle', *j.NIGHTS['middle']]                         # its points are left to the learner
IN_ONE_NIGHT = 40
assert all(caught <= IN_ONE_NIGHT for caught, _ in j.NIGHTS.values())

# ---- question 1: two new sounds and one more without a name. Each has one nearest example, or one heap to join
new = [(9, 3), (3, 8)]
for s in new: j.most_like(s, pairs)
more = (12, 5)
assert more in j.ALONE and sorted(map(len, j.heaps(FOUR + [more]))) == [2, 3]

# ---- question 2: what names cost
ask = dict(visit=j.VISIT, have=len(j.LABELLED), hours=j.hours(len(j.LABELLED)), borrowed=240, alone=8000, kinds=6, each=40)
assert ask['kinds'] * ask['each'] == ask['borrowed'] and ask['hours'] == int(ask['hours'])

# ---- pictures of sounds: the one of the worked example, and the two of question 6
def runs(grid):
    """The dark and the pale squares as upright pieces: column, first row, how many, which of the two."""
    out = []
    for x in range(len(grid[0])):
        y = 0
        while y < len(grid):
            v, n = grid[y][x], 1
            while y + n < len(grid) and grid[y + n][x] == v: n += 1
            if v: out.append([x, y, n, v])
            y += n
    return out


HUM = 9
pics = dict(example=dict(side=j.SIDE, runs=runs(j.picture([7, 16, 23], HUM)), hum=HUM, knock=7),
            P=dict(side=j.SIDE, runs=runs(j.picture([5, 10, 15, 19, 23]))),
            Q=dict(side=j.SIDE, runs=runs(j.picture([9, 27], 14))))

out = dict(named=named, heaps=two, nights=nights, third=third, one_night=IN_ONE_NIGHT, new=new, more=more, ask=ask, side=j.SIDE, numbers=j.SIDE ** 2, pictures=pics)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.1.1: {len(named)} sounds with a maker, {len(FOUR)} without, {len(nights)} nights with points and one to work out, {len(pics)} pictures of {j.SIDE ** 2:,} squares; wrote {out_file.name}')
