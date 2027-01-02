# Takes what unit A4.3.1 prints from the rows of Blk 4 (knocks.json, read by straight_line.py), checks it, and writes it to
# books/typeset/gen/a4-0301.json.
#
#   python3 books/code/make_a4_0301_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
from fractions import Fraction
import straight_line as s

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0301.json'


def plain(v, digits=None):
    """A fraction as the page prints it: a whole number, or a decimal that is exact (or rounded to so many digits)."""
    if digits is not None: return round(float(v), digits)
    v = Fraction(v)
    if v.denominator == 1: return int(v)
    d = float(v)
    assert Fraction(str(d)) == v, f'{v} does not end as a decimal'
    return d


def of(line): return [plain(v) for v in line]


def the_best(xs, ys):
    """The line of the computer, found in one way and tried in another."""
    line = s.best_line(xs, ys)
    assert s.nothing_near_is_better(line, xs, ys)
    return line


# ---- the worked example: five nights
flats, knocks = s.FLATS, s.KNOCKS
line = the_best(flats, knocks)
middle = s.mean(knocks)
nights = [[n, x, y, plain(a), plain(e), plain(e * e), plain((y - middle) ** 2)]
          for n, (x, y, a, e) in enumerate(zip(flats, knocks, s.says(line, flats), s.errors(line, flats, knocks)), 1)]
sums = dict(knocks=sum(knocks), squares=plain(s.squares(line, flats, knocks)), mean=plain(s.squares_with_the_mean(knocks)))
guess = 7
assert guess not in flats and min(flats) < guess < max(flats)
new = dict(flats=9, knocks=25)
assert new['flats'] not in flats and min(flats) < new['flats'] < max(flats)

# ---- question 1: a line with a ruler. It goes through three dots, and no straight line goes through four
hers = (Fraction(7, 2), Fraction(-1))
hits = lambda l: s.errors(l, flats, knocks).count(0)
through_two = {(m, knocks[i] - m * flats[i]) for i in range(5) for j in range(i) for m in [Fraction(knocks[i] - knocks[j], flats[i] - flats[j])]}
assert hits(hers) == 3 == max(map(hits, through_two)) and hers != line

# ---- question 2: three homes
homes = [['A, yours', [3, 2]], ['B, the Auntie’s, right above you', [3, 8]], ['C, far end of the corridor', [1, 2]]]
assert tuple(homes[0][1]) == line

# ---- question 4: one number typed wrongly, by as much each time
WRONG = 50
def typed(night):
    ys = list(knocks); ys[night - 1] += WRONG
    l = the_best(flats, ys)
    return dict(night=night, true=knocks[night - 1], typed=ys[night - 1], line=of(l), r2=plain(s.r_squared(l, flats, ys), 2))
versions = [typed(5), typed(3)]

# ---- question 5: the same water in litres
each = 30
litres = [each * x for x in flats]
the_best(litres, knocks)

# ---- question 6: a night without water, and one with very much
dry = dict(knocks=3, flats=40)
assert dry['flats'] > max(flats) * 2

# ---- question 7: chairs in piles. Every further chair adds as much, in whole centimetres
piles = dict(few=[4, 104], many=[10, 152], door=204)
assert (piles['many'][1] - piles['few'][1]) % (piles['many'][0] - piles['few'][0]) == 0

# ---- question 8: a bar of soap
weeks, grams = [1, 2, 3, 4, 5], [88, 68, 58, 48, 28]
soap_line = the_best(weeks, grams)
soap = dict(weeks=weeks, grams=grams, sum=sum(grams), mean=plain(s.mean(grams)), line=of(soap_line), first=0, last=8)

# ---- question 9: a tenth of the speed, times itself
speeds = [20, 40, 60, 80, 100]
metres = [(v // 10) ** 2 for v in speeds]
brake_line = the_best(speeds, metres)
brake = dict(speeds=speeds, metres=metres, line=of(brake_line), says=[plain(v) for v in s.says(brake_line, speeds)], r2=plain(s.r_squared(brake_line, speeds, metres), 2), poster=120)
assert brake['poster'] not in speeds

# ---- question 10: two lifts, and one line through all six rides
floors, old, lately = [2, 6, 10], [18, 34, 50], [12, 16, 20]
both = the_best(floors * 2, old + lately)
lifts = dict(floors=floors, old=old, new=lately, line=of(both), r2=plain(s.r_squared(both, floors * 2, old + lately), 2), ride=8)
assert all(s.squares(s.best_line(floors, ys), floors, ys) == 0 for ys in (old, lately))      # each lift alone lies on a line

# ---- question 11: a line of a study, rounded for the book
bone = dict(line=[2.5, 60], found=44, men=600, short=40, long=52, one=[48, 176], r2=0.64)
assert bone['short'] <= bone['found'] <= bone['long'] and bone['short'] <= bone['one'][0] <= bone['long']

# ---- the doors and the letters
sleep = dict(degrees=[18, 21, 24, 27, 30], times=[6, 3, 2, 3, 6])
sleep_line = the_best(sleep['degrees'], sleep['times'])
assert sleep_line[0] == 0 == s.r_squared(sleep_line, sleep['degrees'], sleep['times'])
notice = dict(flats=6, fewer=18)
heights = dict(year=1886, children=930, tall=9, small=6)
letters = dict(gone=5, left=knocks[:4], divide=[120, 50])

# ---- the pictures, as dictionaries of typeset/learning.typ
dots = [[x, y] for x, y in zip(flats, knocks)]
axis = lambda name, to, step, mm, **more: dict(name=name, to=to, step=step, mm=mm, **more)
pictures = dict(
    cut=dict(p='cut', heard=[3, 4], suspects=['auntie', 'child', 'pipe', 'pump', 'washer', 'lift', 'chair', 'mortar'], out=['auntie']),
    nights=dict(p='dots', x=axis('flats with water', 11, 2, 4.6), y=axis('knocks', 36, 4, 1.25), dots=dots, line=of(line), errors=True, key=False),
    wrong=dict(p='dots', x=axis('flats with water', 11, 2, 4.4), y=axis('knocks', 90, 10, 0.62),
               dots=dots + [dict(at=[flats[v['night'] - 1], v['typed']], **{'is': kind}) for v, kind in zip(versions, ('one', 'two'))],
               line=of(line), lines=[dict(m=v['line'][0], c=v['line'][1], name=f'version {i}', dash=True) for i, v in enumerate(versions, 1)],
               words=dict(one='typed in version 1', two='in version 2')),
    lifts=dict(p='dots', x=axis('floors', 12, 2, 3.6), y=axis('seconds', 56, 10, 0.72), line=lifts['line'], words=dict(one='old lift', two='new lift'),
               dots=[dict(at=[f, t], **{'is': kind}) for kind, ts in (('one', old), ('two', lately)) for f, t in zip(floors, ts)]),
    sleep=dict(p='dots', x=axis('degrees', 33, 3, 2.0, **{'from': 15}), y=axis('times awake', 7, 1, 2.3), dots=[], ask=['dots'], key=False))

out = dict(nights=nights, sums=sums, mean=plain(middle), line=of(line), r2=plain(s.r_squared(line, flats, knocks)), guess=guess, new=new, hers=of(hers), homes=homes, versions=versions, by=WRONG,
           each=each, litres=litres, dry=dry, piles=piles, soap=soap, brake=brake, lifts=lifts, bone=bone, sleep=sleep, notice=notice, heights=heights, letters=letters, pictures=pictures)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.1: five nights and {len(pictures) - 1} fields of dots, every line of the computer found in two ways; wrote {out_file.name}')
