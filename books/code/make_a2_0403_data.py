"""Writes typeset/gen/a2-0403.json: what the pages of flat A2.4.3, countermeasures, print.
The numbers come from two_checks.py. This file checks that they are whole and that each question has one answer, and states
none.   python3 books/code/make_a2_0403_data.py"""
import json
import pathlib

import two_checks as c

books = pathlib.Path(__file__).resolve().parent.parent
ROW = [c.CHECK_1, c.CHECK_2]


def notes(false, honest, row):
    """The checks with whole notes. This stops where a check would stop a part of a note."""
    result = c.in_a_row(false, honest, row)
    for step in result['steps']:
        for key in ('stops', 'left'):
            assert all(n.denominator == 1 for n in step[key]), (step['name'], step[key])
            step[key] = [int(n) for n in step[key]]
    return result


# ---------- the worked example and your turn ----------
COME = (100, 1000)
worked = notes(*COME, ROW)
gates = [{'name': s['name'], 'say': say, 'stops': s['stops']} for s, say in zip(worked['steps'], ('is the pen name on the list?', 'ask the writer'))]
table = [['come in', *COME]]
for s, on in zip(worked['steps'], ('go on', 'get through')):
    table += [[s['name'] + ' stops', *s['stops']], [on, *s['left']]]
assert table[-1][1] > 0 and worked['held back'] > 0, 'something false still gets through, and honest ones are held back'
YOURS = 300
notes(YOURS, 0, ROW)

# ---------- landing 1 ----------
FLOOD = (1000, 100)
orders = [c.in_a_row(*FLOOD, row) for row in (ROW, ROW[::-1])]
assert orders[0]['through'] == orders[1]['through'] and orders[0]['seconds'] != orders[1]['seconds'] and all(o['seconds'].denominator == 1 for o in orders)
notes(*COME, ROW[1:]), notes(*COME, ROW[::-1])
ODD, FALSE = 40, 4
assert 0 < FALSE < ODD - FALSE, 'more honest notes than false ones look odd'
FEW = (10, 1000)
few = notes(*FEW, ROW[:1])['steps'][0]['stops']
part = lambda stops: round(100 * stops[1] / sum(stops))
assert part(few) > part(worked['steps'][0]['stops']) and abs(100 * few[1] / sum(few) - part(few)) < 0.45, 'the two parts differ, and there is one way to round'

# ---------- landing 2 ----------
OLD = ['Umbrella1!', 'Umbrella2!', 'Umbrella3!']
SIGNS = [{'signs': 64, 'length': 8, 'power': 6}, {'signs': 32, 'length': 12, 'power': 5}]
assert all(2 ** s['power'] == s['signs'] for s in SIGNS) and c.possible(32, 12) % c.possible(64, 8) == 0
PAIRS = ['a password and a PIN', 'a password, and a code from an app', 'a fingerprint and the face', 'a key card and a fingerprint', 'a password, and the name of your first pet']

# ---------- landing 3 ----------
WORDS = ['allow list', 'backup', 'input validation', 'intrusion detection', 'penetration test', 'updates']
CLUB = ["Check 1 compares the pen name with the club's list.",
        'On a slip for a gift, the field for the block takes only 11 to 18.',
        'A helper watches how the notes come in, and reports what looks odd.',
        'The organizer asks a friend to get a false note past the checks.']
OPEN = [['every night a copy, then unplugged', 'After an attack, the work of a year is gone for good.'],
        ['HTTPS on every page', 'Somebody types the password into a false page.'],
        ['a password, and a code from an app', 'Somebody gets in with only a stolen password.'],
        ['every update, on its first day', 'Somebody uses a hole unknown to its maker.'],
        ["a policy: only the site’s own scripts", 'A planted script is loaded from another address.'],
        ['training for all the staff', 'On a busy day, somebody presses on a false link.']]
MACHINES, FIRST, DAYS, A_DAY = 1000, 50, 3, 19
report = c.update(MACHINES, FIRST, DAYS, A_DAY, fault=True)
other = c.update(MACHINES, MACHINES, DAYS, A_DAY, fault=True)
assert report != other and round((MACHINES - FIRST) * 2 / 100) == A_DAY, 'the report fits one plan. Two of a hundred that wait are broken into each day'

# ---------- a door and a letter ----------
PEOPLE, A_MINUTE, REPORTS = 600, 3, [50, 4]
assert all(c.pressed(A_MINUTE, r) < PEOPLE for r in REPORTS)
STOPPED, RIGHT = 50, 40

out = {
    'note': 'Made by code/make_a2_0403_data.py. It holds what the pages print, and no answers.',
    'rules': [{'name': r['name'], 'false': [r['false'].numerator, r['false'].denominator], 'honest': [int(r['honest'] * 100), 100], 'seconds': r['seconds']} for r in ROW],
    'worked': {'picture': {'start': list(COME), 'gates': gates}, 'table': table, 'held': int(worked['held back'])},
    'yours': YOURS,
    'q1': {'again': list(COME), 'flood': list(FLOOD)},
    'q2': {'odd': ODD, 'false': FALSE},
    'q3': {'stopped': sum(worked['steps'][0]['stops']), 'few': list(FEW)},
    'q4': {'old': OLD, 'signs': SIGNS},
    'q5': {'pairs': PAIRS},
    'q7': {'words': WORDS, 'club': CLUB},
    'q8': {'rows': OPEN},
    'q10': {'machines': MACHINES, 'first': FIRST, 'rest': MACHINES - FIRST, 'day': DAYS, 'a day': A_DAY, 'report': list(report)},
    'door5': {'people': PEOPLE, 'a minute': A_MINUTE, 'reports': REPORTS},
    'letter': {'stopped': STOPPED, 'false': RIGHT},
}
(books / 'typeset' / 'gen' / 'a2-0403.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
