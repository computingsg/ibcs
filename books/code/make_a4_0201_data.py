# Takes what unit A4.2.1 prints from the rows of Blk 4 (knocks.json, read by clean_log.py), checks it, and writes it to
# books/typeset/gen/a4-0201.json.
#
#   python3 books/code/make_a4_0201_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
from fractions import Fraction as F
import clean_log as c

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0201.json'


def dec(v):
    """A fraction as the pages write it: 0.6, 1.4, 9. It has to come out even."""
    v = F(v)
    s = f'{float(v):.6f}'.rstrip('0').rstrip('.')
    assert F(s) == v, f'{v} does not come out even'
    return s


# ---- the sheet from the lift lobby, as it was written down
log = [[r[k] for k in ('line', 'floor', 'night', 'time', 'knocks', 'gap')] for r in c.LOG]
assert [r[0] for r in log] == list('ABCDEFGHI')
by = {r['line']: r for r in c.LOG}
many = int(by['C']['knocks'])
rest = sum(int(r['knocks']) for r in c.LOG if r['line'] != 'C' and r['knocks'])
assert many > rest and by['E']['knocks'] == ''                    # the worked example settles the guess with these two
assert c.clock(by['A']['time']) == c.clock(by['B']['time'])       # the worked example says so

# ---- the twelve known sounds: what the worked example says of their columns
column = lambda k: [r[k] for r in c.KNOWN.values()]
known = dict(how_many=len(c.KNOWN), knocks=[min(column('knocks')), max(column('knocks'))], gap=[min(column('gap')), max(column('gap'))],
             loud=[int(c.mean(column('loud'))), 5])
assert known == dict(how_many=12, knocks=[2, 12], gap=[1, 11], loud=[50, 5]) and c.mean(column('loud')) == 50 and c.variance(column('loud')) == 25
assert 8 in column('knocks') and 57 in column('loud')
shown = dict(knocks=[8, dec(c.min_max(8, *known['knocks']))], loud=[57, dec(c.z_score(57, *known['loud']))])

# ---- question 3: two of the known sounds. Only the first scaled value is printed
two = [[n, *(c.KNOWN[n][k] for k in ('knocks', 'gap', 'loud'))] for n in (5, 7)]
first = dec(c.min_max(two[0][1], *known['knocks']))
assert first == shown['knocks'][1]
one_day = 14

# ---- question 4: one new sound, two known ones, and the gap in seconds (the rows keep tenths of a second)
new = (6, F(7, 10))
pair = {n: (c.KNOWN[n]['knocks'], F(c.KNOWN[n]['gap'], 10)) for n in (6, 11)}
given = c.apart(new, pair[11])
assert given == c.apart((new[0], new[1] * 1000), (pair[11][0], pair[11][1] * 1000))      # the same in milliseconds, as the page prints it
low, high = (F(x, 10) for x in known['gap'])
one_scale = lambda s: (c.min_max(s[0], *known['knocks']), c.min_max(s[1], low, high))
scaled = {n: one_scale(s) for n, s in pair.items()}
sums = [c.apart(one_scale(new), scaled[n]) for n in (6, 11)]
nearest = dict(new=[new[0], dec(new[1])], known=[[n, c.KNOWN[n]['maker'], pair[n][0], dec(pair[n][1])] for n in (6, 11)], given=dec(given),
               scaled=[[dec(x) for x in s] for s in (one_scale(new), scaled[6], scaled[11])], sums=[dec(s) for s in sums])

# ---- question 5: the order in which a program takes the four steps
order = [2, 1, 4, 3]
assert sorted(order) == sorted(c.STEPS)

# ---- question 7: what ten members typed
towns = ['Ang Mo Kio', 'Choa Chu Kang', 'Tampines', 'Toa Payoh']
typed = ['AMK', 'Ang Mo Kio', 'ang mo kio', 'Ang Mo Kio Ave 10', 'Toa Payoh', 'TPY', 'Tao Payoh', 'Choa Chu Kang', 'CCK', 'TP']
assert len(typed) == 10 and towns == sorted(towns)

# ---- question 8: five ropes, one of them not weighed
ropes = dict(m=[20, 30, 40, 50, 80], kg=['1.2', '1.9', '2.3', '3.0'], limit=5, metre='0.06')
assert all(F(5, 100) < F(w) / m < F(7, 100) for m, w in zip(ropes['m'], ropes['kg']))    # a real rope of 10 mm has about 60 g in a metre

# ---- question 10: mean, standard deviation, and a mark or a T-score
t = dict(a=[68, 8, 80], b=[70, 6, 45], c=[72, 8, 80])

# ---- question 11: six rows from six mornings at home
sugar = [['011', '4 Jan', 50, 7, '5.4', 'blue'], ['012', '4 Jan', 62, 6, '104', 'black'], ['013', '4 Jan', 71, 65, '5.9', 'red'],
         ['014', '4 Jan', 58, 8, '', 'blue'], ['011', '4 Jan', 50, 7, '5.4', 'blue'], ['015', '4 Jan', 75, 5, '14.2', 'black']]
ages = [r[2] for r in sugar]
assert [min(ages), max(ages)] == [50, 75]

# ---- the doors
limits = dict(knocks=[1, 20], gap=['0.1', '2.0'])
age = dict(born=1948, now=2027, writes=80, card=78)
empty = dict(rows=60, of=500)

out = dict(log=log, many=many, rest=rest, known=known, shown=shown, two=two, first=first, one_day=one_day, nearest=nearest, order=order, towns=towns,
           typed=typed, ropes=ropes, t=t, sugar=sugar, unit=18, limits=limits, age=age, empty=empty)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.2.1: {len(log)} lines of the log, {known["how_many"]} known sounds on one scale, {len(typed)} answers in words, {len(ropes["m"])} ropes and {len(sugar)} rows of blood sugar; wrote {out_file.name}')
