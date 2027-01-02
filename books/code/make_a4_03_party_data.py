# Takes what the problem set of A4.3 prints from sixteen jars of sambal: the mixed review of A4.3.1 to A4.3.10. The model is
# can_tahan.py.
#
#   python3 books/code/make_a4_03_party_data.py
#
# It writes books/typeset/gen/a4-03-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import can_tahan as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-03-party.json'
ALL = {**w.JARS, **w.LATER}
assert list(ALL) == list(range(1, 17)) and len({j[:2] for j in ALL.values()}) == 16

# question 1: whole numbers all the way, and every jar of the five is on the table
fit = w.line(w.GLASSES)
assert all(x.denominator == 1 for x in (fit['slope'], fit['start'], fit['squares'], fit['mean'], fit['around'], *fit['errors']))
assert set(w.GLASSES) <= {j[0] for j in w.JARS.values()}
FAR = 40                                              # a jar far outside the five

# question 2: nobody is equally far away at the edge, and each of the two votes is clear
for n, jar in w.LATER.items():
    assert {w.vote(jar, k) for k in (1, 3)} <= {'can', 'cannot'}, n

# question 4: two rules, from the jars with a verdict
RULES = [(lambda j: 'B' in j[2], lambda j: 'L' in j[2]), (lambda j: j[0] >= 6, lambda j: j[3] == 'cannot')]
assert all(0 < w.rule(a, b, w.JARS)['confidence'] < 1 for a, b in RULES)

# question 4 too: two groups by chilli and sugar alone, from two starting places
START = (3, 11)
found, centres = w.groups(START, ALL)
second = found[1]
assert all(x.denominator == 1 for x in centres[1])

# question 5: recipes as strings of bits
BITS, ROUNDS, NEW = 8, 10, 8

# question 6: 50 jars that neither model had seen, and how often each was right on the jars that it learned from
TEST = {'stand': 30, 'cannot': 20, 'tree': [18, 6], 'network': [14, 1], 'learned': {'tree': 88, 'network': 99}}
assert all(h <= TEST['cannot'] and f <= TEST['stand'] for h, f in (TEST['tree'], TEST['network']))

NAMES = {'can': 'two', 'cannot': 'one'}
SIDE = {12: [1, -1], 15: [-1, -1]}                     # only for the looks: where the number stands beside its sign
data = {
    'jars': [[n, c, s, also, said if n in w.JARS else '?'] for n, (c, s, also, said) in ALL.items()],
    'plot': {
        'x': {'name': 'chilli, in spoons', 'to': 11}, 'y': {'name': 'sugar, in spoons', 'to': 8}, 'unit': 4.8,
        'dots': [{'no': n, 'at': list(j[:2]), 'is': NAMES[j[3]] if n in w.JARS else '?', **({'side': SIDE[n]} if n in SIDE else {})} for n, j in ALL.items()],
        'words': {'one': 'cannot', 'two': 'can tahan', '?': 'closed'},
    },
    'tasters': w.TASTERS,
    'glasses': {'chilli': list(w.GLASSES), 'drunk': list(w.GLASSES.values()), 'slope': int(fit['slope']), 'start': int(fit['start']), 'mean': int(fit['mean']), 'around': int(fit['around']), 'far': FAR},
    'later': [[n, j[3]] for n, j in w.LATER.items()],
    'second': second,
    'breed': {'bits': BITS, 'rounds': ROUNDS, 'new': NEW},
    'test': TEST,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A4.3: {len(w.JARS)} jars with a verdict, {len(w.LATER)} closed ones and {len(w.GLASSES)} counts of glasses agree with the model; wrote {out_file.name}')
