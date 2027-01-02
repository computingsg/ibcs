# Makes the pictures of unit A4.3.9 with window_of_nine.py, checks them, and writes them to books/typeset/gen/a4-0309.json.
#
#   python3 books/code/make_a4_0309_data.py
#
# Only what is printed on the pages goes into that file: pictures, windows, and the places that a learner fills in, which stay
# empty. Answers to the questions are not made here. They are checked by a separate file that is kept out of this repository.
import json, pathlib
import window_of_nine as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0309.json'


def sheet(rows, **more):
    return dict(p='window', rows=rows, **more)


def small(rows, name, u):
    """A picture alone, as dots, with its name and the two directions."""
    return sheet(rows, look='dots', u=u, names=dict(p=name), sizes=False, x='time', y='pitch')


knock = w.picture(5, knocks=(3,))
hum = w.picture(5, hums=(4,))

# ---- the guess and the worked example
guess = [small(knock, 'A', 3.6), small(hum, 'B', 3.6)]
slide = sheet(knock, look='both', filter=w.UPRIGHT, window=dict(row=1, col=2), products=True)
m = w.feature_map(knock, w.UPRIGHT)
assert all(row == m[0] for row in m)                                  # the text says that every row is the same
under = [[w.UPRIGHT[r][c] for r in range(3) for c in range(3) if knock[r][left + c]] for left in range(3)]
assert [sum(u) for u in under] == m[0]
example = dict(row=m[0], after=w.relu(m)[0], under=under)

# ---- question 1: two windows, one picture
one = {k: sheet(hum, filter=f, look='dots', u=4, write=6.4, ask=['m']) for k, f in (('a', w.UPRIGHT), ('b', w.LEVEL))}
assert w.on_its_side(w.UPRIGHT) == w.LEVEL

# ---- question 2: three lines in one picture, and all the steps
two = sheet(w.picture(6, knocks=(3, 5), hums=(5,)), filter=w.UPRIGHT, relu=True, pool=dict(size=2), write=7, ask=['m', 'r', 'q'], names=dict(r='after ReLU'))

# ---- question 3: one knock in four places. The first line of the table is printed
where = [2, 3, 4, 5]
maps = [w.feature_map(w.picture(6, knocks=(c,)), w.UPRIGHT) for c in where]
assert all(row == m[0] for m in maps for row in m)                    # so one row is enough
three = dict(where=where, first=dict(row=w.relu(maps[0])[0], pooled=w.max_pool(w.relu(maps[0]))[0]), dots=6)

# ---- question 5: a longer step. The picture shows two places of the window one after the other, and no map
STEP = 2
five = sheet(w.picture(7, knocks=(4,)), filter=w.UPRIGHT, step=STEP, look='dots', u=4, hide=['m'],
             window=[dict(row=1, col=1), dict(row=1, col=1 + STEP)])

# ---- question 6: back from the map to the picture. Both maps are typed here, and a picture that fits is looked for
one_row = [6, -3, 0]
assert len([c for c in range(1, 6) if w.feature_map(w.picture(5, knocks=(c,)), w.UPRIGHT)[0] == one_row]) == 1
two_rows = [[-3, 6, -3], [-2, 4, -2], [-2, 4, -2]]
six = dict(one=one_row, two=two_rows,
           pictures=[small(w.picture(5, knocks=(3,), hums=(4,)), 'P', 3.8), small(w.picture(5, knocks=(3,), white=((4, 3),)), 'Q', 3.8),
                     small(w.picture(5, knocks=(3,), hums=(5,)), 'R', 3.8), small(w.picture(5, knocks=(3,), hums=(3,)), 'S', 3.8)])
assert len({str(p['rows']) for p in six['pictures']}) == 4 and two_rows in [w.feature_map(p['rows'], w.UPRIGHT) for p in six['pictures']]

# ---- question 7: two teams
seven = dict(large=5, small=3)

# ---- question 8: the photo of one note, 32 by 32 dots. It is drawn by rule: a dark head and a stem
PHOTO = 32


def note(side=PHOTO):
    """The dots of a note, as level pieces: first column, row, how many."""
    dark = set()
    for r in range(side):
        for c in range(side):
            x, y = c - 12.5, r - 23.5
            if ((x * 0.94 - y * 0.34) / 6.6) ** 2 + ((x * 0.34 + y * 0.94) / 4.5) ** 2 <= 1: dark.add((r, c))      # the head, a little aslant
            if 17 <= c <= 18 and 4 <= r <= 22: dark.add((r, c))                                                  # the stem
    pieces = []
    for r in range(side):
        c = 0
        while c < side:
            n = 0
            while (r, c + n) in dark: n += 1
            if n: pieces.append([c, r, n])
            c += n or 1
    return pieces


eight = dict(side=PHOTO, runs=note())

# ---- question 10: a photo of a steel rope
ten = dict(dots=31, window=7, step=4, finer=dict(window=3, step=1))
ten['way'] = ten['dots'] - ten['window']
assert ten['way'] % ten['step'] == 0                                  # the last place ends at the edge, nothing is left over

# ---- question 11: a piece of a picture and a grid of weights
eleven = sheet([[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 1, 0]], filter=w.UPRIGHT, ask=['m'], names=dict(p='piece of a picture', f='grid of weights', m='feature map'))

# ---- door 2: what the window writes over a line that is two dots wide
wide = w.feature_map(w.picture(5, 6, knocks=(3, 4)), w.UPRIGHT)[0]
assert sorted(wide)[-2:] == [3, 3] and max(m[0]) == 6

out = dict(guess=guess, slide=slide, example=example, filters=dict(upright=w.UPRIGHT, level=w.LEVEL), one=one, two=two, three=three, five=five, six=six,
           seven=seven, eight=eight, ten=ten, eleven=eleven, door=dict(wide=3, thin=6))
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.9: {len(guess) + len(one) + len(six["pictures"]) + 4} pictures of dots, one window in two directions, {len(where)} places of a knock; wrote {out_file.name}')
