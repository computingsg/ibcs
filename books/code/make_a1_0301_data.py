# Checks the numbers that flat A1.3.1 prints against the model in ask_desk.py, and writes them
# to books/typeset/gen/a1-0301.json.
#
#   python3 books/code/make_a1_0301_data.py
#
# Only what is printed on the pages goes into that file: the worked example, the rows that are done and the settings
# of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept out
# of this repository.
import json, pathlib
from ask_desk import Store, lessons, one_more_kind, parts, queue, turns

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-0301.json'

# ---- the store, the eight captains and the guesses. All three guesses are settled in the worked example
KINDS = ['buckets', 'ropes', 'cones', 'balls', 'loudhailers']
TEAMS = 8
store = lessons(TEAMS, len(KINDS))
new_lock = one_more_kind(TEAMS)
assert store['desk'] < store['alone'] and new_lock['desk'] < new_lock['alone']

# ---- the worked example: one request, and then a second one that is yours
BUCKETS, LEAK = 10, 2
GOOD = BUCKETS - LEAK
FIRST, SECOND = ('A3', 6), ('B1', 3)
desk = Store(GOOD)
assert desk.ask(FIRST[1]) == (True, FIRST[1])
left = desk.on_list
assert desk.ask(SECOND[1]) == (False, 0)                # the desk has too few, and says so
assert 0 < left < SECOND[1]

# ---- question 2: somebody goes round the desk. The next morning the two that leak are gone
MORNING = [('8.00', None, 'the desk opens', 0), ('8.10', 'A1', 'asks for', 3), ('8.20', 'B3', 'takes', 2), ('8.30', 'A4', 'asks for', 2)]
LAST = ('8.40', 'B2', 3)
desk, rows = Store(GOOD), []
for at, who, what, n in MORNING:
    if what == 'asks for':
        said, got = desk.ask(n)
        assert said and got == n                        # nobody notices anything until the last request
    elif what == 'takes':
        desk.take(n)
    rows.append(dict(at=at, who=who, what=what, n=n, now=desk.now()))
assert rows[1]['now'][0] == rows[1]['now'][1] and rows[-1]['now'][0] > rows[-1]['now'][1]
said, got = desk.ask(LAST[2])
assert said and 0 < got < LAST[2]                       # the desk says yes, and the team gets fewer than it asked for

# ---- question 3: the scale. One row is done, one shows no gain, one a loss and one a great gain
SCALE = [(TEAMS, len(KINDS)), (2, 2), (1, 5), (60, 25)]
gain = [lessons(a, k)['alone'] - lessons(a, k)['desk'] for a, k in SCALE]
assert gain[0] > 0 and gain[1] == 0 and gain[2] < 0 and gain[3] > 1000
assert sum(g < 0 for g in gain) == 1                    # the question asks for one row

# ---- question 4: three ways to share
NEEDS = dict(A=4, B=3, C=2)
ways = dict(turns=turns(NEEDS), queue=queue(NEEDS), parts=parts(NEEDS))
assert len(ways['turns']) == len(ways['queue']) == sum(NEEDS.values())
assert sorted(ways['turns']) == sorted(ways['queue']) and ways['turns'] != ways['queue']

# ---- question 6 and door 7: numbers from the sources in the plan
CONSOLE = dict(old=1977, new=2013, memory=8, games='4.5')
PRINTERS = dict(year=1989, more_than=450)

comma = lambda n: f'{n:,}'
out = {
    'store': dict(kinds=KINDS, teams=TEAMS, n=len(KINDS), alone=store['alone'], desk=store['desk'], new_lock=new_lock['desk']),
    'worked': dict(buckets=BUCKETS, leak=LEAK, team=FIRST[0], asks=FIRST[1]),
    'turn': dict(team=SECOND[0], asks=SECOND[1]),
    'morning': dict(good=GOOD, rows=[dict(at=r['at'], who=r['who'], what=r['what'], n=r['n'], now=r['now'] if i < 2 else None) for i, r in enumerate(rows)],
                    last=dict(at=LAST[0], who=LAST[1], asks=LAST[2])),
    'scale': dict(rows=[dict(askers=a, kinds=k) for a, k in SCALE]),
    'share': dict(needs=NEEDS, **ways),
    'console': CONSOLE,
    'printers': PRINTERS,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A1.3.1: the desk, its list and its lessons agree with the model; wrote {out_file.name}')
