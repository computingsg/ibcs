# Works out what the problem set of A2.4 prints: the mixed review of A2.4.1 to A2.4.4. The model is one_evening.py.
#
#   python3 books/code/make_a2_04_party_data.py
#
# It writes books/typeset/gen/a2-04-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import one_evening as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-04-party.json'

REGISTER = {'the bank': 'the bank', 'a clinic': 'a clinic'}   # who may send under which name
MESSAGES = [                                                  # name on the phone, who sent it, reports of its number today
    ('A', 'the bank', 'the bank', 0),
    ('B', 'the bank', 'a stranger', 0),
    ('C', 'a bakery', 'a bakery', 0),
    ('D', None, 'a stranger', 31),
    ('E', None, 'a friend', 0),
]
PHONES = 1000                                                 # a new number sends to so many phones at once
LISTED, RATE, HOURS, CHANGE = 4, 50, 6, 3                     # the browsers' list: hours until a page is on it, people in an hour, hours in all, hours until the next name
LOG = ['20:14', '20:31', '20:32', '20:33', '20:36', '20:41']
AMOUNT = 4900
CHEATED, NOTICED, GONE = 100, [(3, 65), (12, 90)], 10         # customers; hours and how many have noticed it by then; minutes until the money is gone

# question 2: every rule decides at least once, and one message fits two rules that do different things
found = [w.decide(dict(name=n, sender=s, reports=r), REGISTER) for _, n, s, r in MESSAGES]
assert {rule for rule, _ in found} == {1, 2, 3, 4} and {deed for _, deed in found} == {w.DELIVER, w.MARK, w.STOP}
assert any(len({w.RULES[k - 1][1] for k in w.fits(dict(name=n, sender=s, reports=r), REGISTER)}) > 1 for _, n, s, r in MESSAGES)
assert w.MANY < 31 and all(r == 0 or r >= w.MANY for *_, r in MESSAGES)

# question 3: the list helps on the first evening, and a new name changes what it can do
first, second = w.an_evening(HOURS, LISTED, RATE, HOURS), w.an_evening(CHANGE, LISTED, RATE, HOURS)
assert sum(first) == sum(second) == RATE * HOURS and min(first) > 0 and first != second and HOURS % CHANGE == 0

# question 6: the lines stand in order, minutes apart, and the second login comes too soon for any journey
assert all(0 < w.minutes(a, b) < 20 for a, b in zip(LOG, LOG[1:]))

# question 7: a longer wait helps more people, and none has noticed it before the money is gone
waits = [hours for hours, _ in NOTICED]
assert [w.in_time(NOTICED, h) for h in waits] == [n for _, n in NOTICED] == sorted(n for _, n in NOTICED) and NOTICED[-1][1] < CHEATED
assert w.in_time(NOTICED, GONE / 60) == 0

data = {
    'many': w.MANY, 'reports': max(r for *_, r in MESSAGES), 'phones': PHONES,
    'listed': LISTED, 'rate': RATE, 'hours': HOURS, 'change': CHANGE,
    'log': LOG, 'amount': AMOUNT,
    'cheated': CHEATED, 'noticed': [list(x) for x in NOTICED], 'gone': GONE,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'problem set A2.4: {len(MESSAGES)} messages, a list that is {LISTED} hours late and a log of {len(LOG)} lines agree with the model; wrote {out_file.name}')
