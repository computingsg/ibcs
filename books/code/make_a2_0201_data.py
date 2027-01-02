# Checks what unit A2.2.1 prints against the model in three_plans.py, and writes it to books/typeset/gen/a2-0201.json.
#
#   python3 books/code/make_a2_0201_data.py
#
# Only what is printed on the pages goes into that file: the pictures, the table of the worked example and the given numbers.
# Answers to the questions are not made here. They are checked by a separate file that is kept out of this repository.
import json, math, pathlib
from club import BLOCKS, TABLE_BLOCK, member, parts
from three_plans import ends_at, full_mesh, in_a_row, links_between, pairs_cut_off, same_topology, seconds, star, still_reached, with_two_tables

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-0201.json'
B = list(BLOCKS)
FROM, TO = 12, parts('17-45')[0]
assert member('17-45') and TABLE_BLOCK in B and FROM in B and TO in B

# ---- the worked example: three plans for the same eight blocks
PLANS = dict(one=star('T1', B), none=full_mesh(B), two=with_two_tables(B))
way = {k: links_between(v, FROM, TO) for k, v in PLANS.items()}
last = dict(one=(TO, 'T1'), none=(FROM, TO), two=(TO, 'T2'))            # the last path on the way from Blk 12 to Blk 17 is closed
after = {k: links_between(v, FROM, TO, closed=[last[k]]) for k, v in PLANS.items()}
assert after['one'] is None and after['two'] is None and after['none'] == 2
assert all(pairs_cut_off(PLANS[k], B, closed=[last[k]]) == [(a, b) for a in B for b in B if a < b and TO in (a, b)] for k in ('one', 'two'))
assert not pairs_cut_off(PLANS['none'], B, closed=[last['none']])
# a table is closed
assert len(pairs_cut_off(PLANS['one'], B, off=('T1',))) == len(PLANS['none'])                 # with one table, no block reaches another
for table, own in (('T1', B[:4]), ('T2', B[4:])):
    others = [b for b in B if b not in own]
    assert all(still_reached(PLANS['two'], b, B, off=(table,)) == [] for b in own)
    assert all(still_reached(PLANS['two'], b, B, off=(table,)) == [o for o in others if o != b] for b in others)


def near(x):
    return round(x + 0.0, 2)


def ring(names, r, turn=0.0):
    """Places on a circle, as ring-places() of typeset/network.typ gives them."""
    out = {}
    for i, n in enumerate(names):
        a = math.radians(i / len(names) * 360 + turn)
        out[n] = [near(r * math.sin(a)), near(-r * math.cos(a))]
    return out


def drawn(links, places, tables, size):
    """A plan as a picture: a circle with its number for each block, and a table where there is one."""
    nodes = {str(b): dict(at=p, kind='dot', size=size, **{'in': str(b)}) for b, p in places.items()}
    nodes |= {t: dict(at=p, kind='table', size=0.9) for t, p in tables.items()}
    return dict(nodes=nodes, links=[dict(a=str(a), b=str(b)) for a, b in links])


round_ = ring(B, 19.5, -112.5)
spread = {11: [0, 4], 12: [0, 28], 13: [18, 0], 14: [18, 32], 15: [42, 0], 16: [42, 32], 17: [60, 4], 18: [60, 28]}
plans = dict(one=drawn(PLANS['one'], round_, dict(T1=[0, 0]), 0.78), none=drawn(PLANS['none'], round_, {}, 0.78),
             two=drawn(PLANS['two'], spread, dict(T1=[18, 16], T2=[42, 16]), 0.78))

# ---- question 2: three drawings of stops, and exactly two of them are the same network
SIX = ['A', 'B', 'C', 'D', 'E']
first, second, third = star('M', SIX), [('A', 'B'), ('B', 'M'), ('M', 'C'), ('C', 'D'), ('D', 'E')], star('M', SIX)
assert same_topology(first, third) and not same_topology(first, second) and len(first) == len(second) == len(third)


def dots(places, links):
    return dict(nodes={n: dict(at=p, kind='dot', size=0.8, **{'in': n}) for n, p in places.items()}, links=[dict(a=a, b=b) for a, b in links])


row = {n: [9 * i, 0] for i, n in enumerate(SIX)}
arch = {n: [near(-13 * math.cos(math.radians(36 * i))), near(-15 * math.sin(math.radians(36 * i)))] for i, n in enumerate(['A', 'B', 'M', 'C', 'D', 'E'])}
stops = [dots(row | dict(M=[18, 12]), first), dots(arch, second), dots(ring(SIX, 9.8) | dict(M=[0, 0]), third)]

# ---- questions 3 and 4: the plan with two tables, larger, with a name for each table
wide = {11: [0, 3], 12: [0, 27], 13: [18, 0], 14: [18, 30], 15: [44, 0], 16: [44, 30], 17: [62, 3], 18: [62, 27]}
two = drawn(PLANS['two'], wide, dict(T1=[18, 15], T2=[44, 15]), 0.9)

# ---- question 6: eight teams, and one second for a photo on a free way
TEAMS = 8
pairs = [(t, t + 1) for t in range(1, TEAMS, 2)]
all_to_one = [(t, TEAMS) for t in range(1, TEAMS)]
assert len(pairs) == 4 and len(all_to_one) == 7
assert all(seconds(jobs, w) >= 1 for jobs in (pairs, all_to_one) for w in ('shared', 'switch', 'pairs'))

# ---- question 7: lamps in a row. Each hears the next one and the one after it, and no third
LAMPS = dict(n=9, apart=30, reach=70)
heard = in_a_row(LAMPS['n'], LAMPS['apart'], LAMPS['reach'])
assert {b - a for a, b in heard} == {1, 2}
names = ['base'] + [f'L{i}' for i in range(1, LAMPS['n'] + 1)]
lamps = dict(
    nodes=dict(base=dict(at=[0, 0], kind='gateway', name='base')) | {f'L{i}': dict(at=[16 * i, 0], kind='dot', **{'in': str(i)}) for i in range(1, LAMPS['n'] + 1)},
    links=[dict(a=names[a], b=names[b], kind='radio', **(dict(bend=-7 if a % 2 == 0 else 7) if b - a == 2 else {})) for a, b in sorted(heard, key=lambda l: (l[1] - l[0], l))])

# ---- question 8: an archive on three floors
ARCHIVE = dict(floors=3, desks=20)

# ---- door 1: a ring of fibre whose two ends run through one opening
fibre = [('X', 'O'), ('O', '1'), ('1', '2'), ('2', '3'), ('3', '4'), ('4', 'O')]
assert all(links_between(fibre, 'X', b) for b in '1234')
cable = dict(
    nodes=dict(X=dict(at=[0, 14], kind='servers', name='the exchange'), O=dict(at=[19, 14], kind='blank', **{'in': 'O'}),
               **{n: dict(at=p, kind='block', size=0.75) for n, p in {'1': [38, 0], '2': [60, 0], '3': [60, 28], '4': [38, 28]}.items()}),
    links=[dict(a='X', b='O', bend=2), dict(a='X', b='O', bend=-2)] + [dict(a=a, b=b) for a, b in fibre[1:]])
FIRE = dict(year=2013, lost=270000, rings=53, together=8)

# ---- door 5: prices that we made up
FIRM = dict(computers=20, switch=460, cable=15, years=5, failures=2, hours=3, hour=95)

# ---- the letters
MESH = dict(before=100, after=200)
LIST_OF = 9

out = dict(
    plans=plans, table=dict(paths={k: len(v) for k, v in PLANS.items()}, way=way, round_about=after['none'], own=len(B) // 2),
    stops=stops, two=two, twenty=20, teams=TEAMS, lamps=lamps, lamp=LAMPS, archive=ARCHIVE, cable=cable, fire=FIRE, firm=FIRM, mesh=MESH, listed=LIST_OF)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A2.2.1: three plans for {len(B)} blocks, three drawings of six stops, nine lamps and a ring agree with the model; wrote {out_file.name}')
