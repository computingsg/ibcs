# Takes what unit A4.3.5 prints from the twelve nights of Blk 4 (knocks.json, read by twelve_nights.py), checks it, and writes
# it to books/typeset/gen/a4-0305.json.
#
#   python3 books/code/make_a4_0305_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
from fractions import Fraction
from itertools import combinations
import twelve_nights as t

out_file = pathlib.Path(__file__).parent.parent / 'typeset' / 'gen' / 'a4-0305.json'


def short(x):
    """Two decimals at most, and none that is not needed."""
    return f'{float(x):.2f}'.rstrip('0').rstrip('.')


def rows_exist(n, alone, pairs):
    """Can n rows exist in which each thing and each pair stands as often as the page says? Looks for them, thing by thing."""
    things = list(alone)
    def grow(rows, i):
        if i == len(things): return rows
        # rows that are alike so far stand in one heap; the new thing goes into so many of each heap
        heaps = sorted({r: rows.count(r) for r in rows}.items(), key=lambda h: sorted(h[0]))
        def share(k, left, taken):
            if k == len(heaps):
                if left: return None
                new = [r | {things[i]} if j < m else r for (r, size), m in zip(heaps, taken) for j in range(size)]
                ok = all(sum({a, b} <= r for r in new) == v for (a, b), v in pairs.items() if {a, b} <= set(things[:i + 1]))
                return grow(new, i + 1) if ok else None
            for m in range(min(left, heaps[k][1]), -1, -1):
                found = share(k + 1, left - m, taken + [m])
                if found: return found
            return None
        return share(0, alone[things[i]], [])
    return grow([frozenset()] * n, 0)


# ---- the twelve nights, and the worked example: two rules, and how often it knocks on any night
ORDER = 'KSPWR'
nights = [[k, t.NAMES[k], t.when(k)] for k in ORDER]
N = len(t.NIGHTS)
knocks = t.count('K')
example = []
for left in 'SR':
    r, n = t.rule(left, 'K'), t.count(left)
    example.append(dict(left=left, both=r['both'], support=f"{r['both']} ÷ {N} = {short(r['support'])}", confidence=f"{r['both']} ÷ {n} = {short(r['confidence'])}",
                        any=f'{knocks} ÷ {N} = {short(Fraction(knocks, N))}', lift=f"{short(r['confidence'])} ÷ {short(Fraction(knocks, N))} = {short(r['lift'])}", share=float(r['confidence'])))
assert example[0]['both'] == example[1]['both'] and t.rule('R', 'K')['lift'] == 1 < t.rule('S', 'K')['lift']     # as often, and yet not the same

# ---- the worked example of page 3: only the groups that came on at least 4 nights
LEAST = 4
levels = []
for counted, stay in t.apriori(ORDER, LEAST):
    by = lambda gs: [[''.join(g), counted[g]] for g in sorted(gs, key=lambda g: -counted[g])] if len(counted) > 5 else [[''.join(g), counted[g]] for g in gs]
    levels.append(dict(counted=len(counted), stay=by(stay), go=by([g for g in counted if g not in stay])))
assert [x['counted'] for x in levels] == [5, 10, 1]
every = sum(1 for n in range(1, 6) for _ in combinations(ORDER, n))
threes = [''.join(g) for g in combinations(ORDER, 3)]
assert every == 31 and len(threes) == 10

# ---- question 5: a longer list
longer = dict(things=50, enough=10)

# ---- question 6: a rule of the gecko, which stands in the nights
gecko = dict(left='KRW', right='SP', night=4)
assert t.count(ORDER) >= 1 and gecko['night'] in t.when(ORDER)

# ---- question 7: forty fairy tales. The numbers were made for the book, and forty such tales can exist
tales = dict(n=40, alone=dict(wolf=8, king=20, forest=20, ring=10), together=[['wolf', 'forest', 8], ['king', 'forest', 10], ['wolf', 'king', 2], ['ring', 'king', 9]])
assert rows_exist(tales['n'], tales['alone'], {(a, b): v for a, b, v in tales['together']})

# ---- question 8: ten runs, in kilometres, and whether there was a blister
runs = [[3, 0], [4, 0], [5, 0], [6, 0], [8, 1], [9, 0], [10, 1], [12, 1], [14, 1], [16, 1]]
limits = [4, 9, 13]
assert all(any(km <= x for km, _ in runs) and any(km > x for km, _ in runs) for x in limits) and not any(km in limits[1:] and b for km, b in runs)

# ---- question 9: receipts of a music shop, backwards: every count that the three numbers lead to is a whole number
shop = dict(receipts=200, support=0.1, confidence=0.4, lift=2)

# ---- question 10: 200 customers, in two groups of one size
ages = dict(rows=[['60 or older', 100, 36, 75, 27], ['under 60', 100, 4, 25, 1]])
ages['all'] = ['all'] + [sum(r[i] for r in ages['rows']) for i in range(1, 5)]
assert all(both <= min(a, b) and a + b - both <= n for _, n, a, b, both in ages['rows'])

# ---- question 11: 1,000 reports
reports = dict(n=1000, alone=[['a parcel is waiting', 400], ['a small fee has to be paid', 350], ['there is a link', 800]], together=[['parcel and fee', 280], ['parcel and link', 320]])
parcel, fee, link = (v for _, v in reports['alone'])
assert reports['together'][0][1] <= min(parcel, fee) and reports['together'][1][1] <= min(parcel, link) and parcel + link - reports['together'][1][1] <= reports['n']

# ---- the letter with two sets
sets = dict(k=t.when('K'), s=t.when('S'))

out = dict(n=N, nights=nights, example=example, any=knocks / N, least=LEAST, every=every, levels=levels, threes=threes, longer=longer, gecko=gecko, tales=tales, runs=runs, limits=limits, shop=shop, ages=ages, reports=reports, sets=sets)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.3.5: {N} nights with {len(ORDER)} things, 2 rules and {sum(x["counted"] for x in levels)} groups counted in the worked examples, {tales["n"]} tales that can exist, {len(runs)} runs, {ages["all"][1]} customers, {reports["n"]:,} reports; wrote {out_file.name}')
