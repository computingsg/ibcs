# Takes what the problem set of A3.4 prints from a map with eight cases: the mixed review of A3.4.1 to A3.4.4. The model is
# near_and_soon.py.
#
#   python3 books/code/make_a3_04_party_data.py
#
# It writes books/typeset/gen/a3-04-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import itertools
import json
import pathlib

import near_and_soon as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-04-party.json'

# question 1: a ruler is enough, because no two places of this map are nearly as far apart as the rule allows
spots = {**w.HOME, **{f'work of {x}': p for x, p in w.WORK.items()}}
far = {pair: w.metres(spots[pair[0]], spots[pair[1]]) for pair in itertools.combinations(spots, 2)}
assert all(abs(m - w.NEAR) > 5 for m in far.values())
by_home, with_work = w.clusters(), w.clusters(work=True)
assert len(by_home) == 2 and by_home != with_work and len({len(c) for c in by_home}) == 2
towns = {x: 'Town West' if w.HOME[x][0] < w.CANAL else 'Town East' for x in w.HOME}
assert all(w.at_the_line(x) for x in w.HOME)                  # nobody lives in the canal

# question 2: one report after the other, as it comes in, and a day from another report of the last sender
REPORTS = [['the clinic', 'WX-204', '2027-03-15', 'Blk 41'], ['the hospital', 'WX204', '15/3/27', '41'], ['the laboratory', 'wx 204', '03/15/2027', 'BLK 41']]
ANOTHER = '03/04/2027'
assert all(len({r[k] for r in REPORTS}) == len(REPORTS) for k in (1, 2, 3))

# question 3: new cases by town and by week. The page leaves the last line open
sums = w.lines(w.CASES)
assert max(sums) - min(sums) < 5 < max(max(c) - min(c) for c in w.CASES.values())

# question 4: homes that were looked into, and those with still water, in the clusters and outside them
LOOKED = {'inside': [200, 16], 'outside': [200, 14]}
assert all(0 < wet < homes for homes, wet in LOOKED.values())

# question 5: each town looks at its own homes only
west = [x for x in w.HOME if towns[x] == 'Town West']
apart = w.clusters(west) + w.clusters([x for x in w.HOME if x not in west])
assert len(apart) < len(by_home) and set(apart) < set(by_home)

data = {
    'square': w.SQUARE, 'near': w.NEAR, 'days': w.DAYS, 'canal': w.CANAL, 'homes': w.HOME, 'work': w.WORK,
    'patient': {'name': 'Patient', 'sub': 'days in March', 'cols': ['_patient', 'ill_since', 'home'], 'rows': [[x, w.ILL[x], towns[x]] for x in w.HOME]},
    'reports': REPORTS, 'another': ANOTHER, 'weeks': w.WEEKS, 'cases': w.CASES, 'looked': LOOKED,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A3.4: {len(w.HOME)} cases on a map of two towns, {len(REPORTS)} reports and {len(w.WEEKS)} weeks agree with the model; wrote {out_file.name}')
