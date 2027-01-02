# Takes what unit A4.3.4 prints from the eight sounds of Blk 4 that have no maker (knocks.json, read by groups.py) and from a
# few small lists, checks it, and writes it to books/typeset/gen/a4-0304.json.
#
#   python3 books/code/make_a4_0304_data.py
#
# Only what is printed on the pages goes into that file: a gap in a table is null, and the pictures are drawn without what the
# learner draws. Answers to the questions are not made here. They are checked by a separate file that is kept out of this
# repository.
import json, pathlib
import groups as g

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0304.json'
S = g.SOUNDS
NAMES, AT = list(S), list(S.values())
assert NAMES == list('ABCDEFGH') and len(set(AT)) == 8


def whole(v):
    """A number of the page is whole, or it has one digit after the point."""
    return int(v) if v == int(v) else round(float(v), 1)


def put(centre): return [whole(x) for x in centre]


def table(starts):
    """The first round as a table: the squares to every centre, and which centre each row joins, counted from 1."""
    return dict(to=[dict(centre=put(c), far=[g.square(r, c) for r in AT]) for c in starts], joins=[j + 1 for j in g.join(AT, starts)])


# ---- the worked example: two centres start on A and D
starts = [S['A'], S['D']]
way = g.rounds(AT, starts)
assert len(way) == 3 and all(x == int(x) for _, cs in way for c in cs for x in c)
example = table(starts)
second = [r for r, j in zip(AT, example['joins']) if j == 2]
sums = [len(second), sum(r[0] for r in second), sum(r[1] for r in second)]

KIND = ['one', 'two', 'three']
FIELD = dict(x=dict(name='knocks', to=13) | {'from': 4}, y=dict(name='gap', to=11) | {'from': 2}, key=False)
SIDES = [dict(A=[-1.7, 0]), dict(), dict(D=[0, -1.7], H=[1.7, 0])]     # a letter inside the ring of a centre is set by hand


def dots(kinds, sides):
    return [dict(at=list(S[n]), no=n, **({'is': k} if k else {}), **({'side': sides[n]} if n in sides else {})) for n, k in zip(NAMES, kinds)]


pictures, before = {}, [put(c) for c in starts]
for i, (groups, centres) in enumerate(way):
    now = [put(c) for c in centres]
    pictures[f'round{i + 1}'] = dict(p='dots', **FIELD, unit=4.4, dots=dots([KIND[j] for j in groups], SIDES[i]),
                                     centres=[dict(at=n, name=j + 1, **({'path': [b]} if b != n else {})) for j, (n, b) in enumerate(zip(now, before))])
    before = now

# ---- question 1: the same sounds, two other first places. Three columns are left to the learner
other = table([S['B'], S['H']])
GAPS = [NAMES.index(x) for x in 'EFG']
gaps = lambda row: [None if i in GAPS else v for i, v in enumerate(row)]
one = dict(to=[dict(centre=t['centre'], far=gaps(t['far'])) for t in other['to']], joins=gaps(other['joins']))
pictures['start'] = dict(p='dots', **FIELD, unit=5, dots=dots([None] * 8, dict(B=[-1.7, 0], H=[1.7, 0])), centres=[dict(at=list(S[x]), name=i + 1) for i, x in enumerate('BH')])

# ---- question 3: the least that 1 to 6 groups can leave inside
least = [whole(g.least_inside(AT, k)) for k in range(1, 7)]
pictures['inside'] = dict(p='curves', x=dict(name='number of groups', at=[1, 2, 3, 4, 5, 6]), y=dict(name='left inside', to=100, step=20) | {'from': 0},
                          lines=[dict(at=least)], values=True, w=52, h=36)

# ---- question 5: one more sound, far away. Its own group is the nearer one, as the page says
far = dict(at=[2, 93], name='J')
last = way[-1][1]
assert g.join([tuple(far['at'])], last) == [1]

# ---- question 7: old keys, length in cm and number of teeth. The third one is the learner's
KEYS = [[(3, 6), (4, 9), None], [(10, 2), (12, 3), (11, 4)]]
keys = dict(centres=[[4, 7], [11, 3]], rows=KEYS, new=[7, 3])
assert list(g.mean(KEYS[1])) == keys['centres'][1]

# ---- question 8: four classrooms and two coolers, in steps of 10 metres
ROOMS = dict(P=(1, 1), Q=(1, 3), R=(9, 1), S=(9, 3))
pictures['yard'] = dict(p='dots', x=dict(name='steps of 10 metres', to=10), y=dict(name='', to=4), unit=5, key=False, dots=[dict(at=list(p), no=n) for n, p in ROOMS.items()])

# ---- question 9: two strings of lamps, twelve lights. What each of two groupings leaves inside is printed
LAMPS = [(x, y) for y in (1, 5) for x in range(1, 12, 2)]
ends, strings = g.rounds(LAMPS, [LAMPS[0], LAMPS[5]]), g.rounds(LAMPS, [LAMPS[0], LAMPS[6]])
assert len(ends) == len(strings) == 1 and [put(c) for c in strings[0][1]] == [[6, 1], [6, 5]]
lamps = dict(ends=whole(g.left_inside(LAMPS, ends[0][0])), strings=whole(g.left_inside(LAMPS, strings[0][0])))
assert lamps['ends'] < lamps['strings']
pictures['lamps'] = dict(p='dots', x=dict(name='metres', to=12), y=dict(name='', to=6), unit=5, key=False, dots=[dict(at=list(p)) for p in LAMPS], ask=['cuts'])

# ---- question 10: nine homes, tens of litres by day and by night. One round, and they rest
HOMES = dict(A=(12, 1), B=(10, 2), C=(11, 3), D=(3, 9), E=(4, 8), F=(2, 10), G=(1, 0), H=(1, 1), I=(1, 2))
assert len(g.rounds(list(HOMES.values()), [HOMES[x] for x in 'ADG'])) == 1
pictures['homes'] = dict(p='dots', x=dict(name='by day', to=13, mm=3.4), y=dict(name='by night', to=11, mm=5), key=False, dots=[dict(at=list(p), no=n) for n, p in HOMES.items()])

# ---- question 11: six customers of a hardware shop, bags of cement and packs of light bulbs. Two columns are left to the learner
SHOP = [(9, 0), (11, 4), (7, 2), (3, 11), (2, 7), (4, 6)]
assert all(x == int(x) for _, cs in g.rounds(SHOP, SHOP[:2]) for c in cs for x in c)
shop = dict(cement=[a for a, _ in SHOP], bulbs=[b for _, b in SHOP], to=[[None if i in (2, 4) else g.square(r, SHOP[j]) for i, r in enumerate(SHOP)] for j in (0, 1)])

out = dict(names=NAMES, sounds=[list(s) for s in AT], example=example, sums=sums, one=one, far=far, keys=keys, homes=[[n, *p] for n, p in HOMES.items()], lamps=lamps, shop=shop, pictures=pictures)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.4: {len(AT)} sounds without a maker, {len(way)} rounds from two of them, {sum(v is None for t in one["to"] for v in t["far"])} distances to work out, {len(least)} numbers of groups, {len(pictures)} pictures; wrote {out_file.name}')
