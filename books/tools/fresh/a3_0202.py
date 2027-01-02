"""The second answers to the fresh questions of unit A3.2.2, entity relationship diagrams (site/fresh/a3-0202.js).

The unit prints no code. Its model is code/er_lines.py, which says how many rows a sign lets in. Here every question is
answered by reading the sentences that the page shows, by trying numbers of rows, or by putting rows into a real table,
and never by the rules of the script that makes the questions.
"""
import functools
import itertools
import re
import sqlite3

import printed  # noqa: F401  (puts books/code on the path)
import er_lines as EL

MANY = 9   # as good as no end: no sign stops between two and nine


def counts(sign):
    """Every number of rows from none to nine that a sign lets in."""
    return [n for n in range(MANY + 1) if EL.allows(sign, n)]


def far(lines, start, end):
    """The sign that is read when a sentence begins at one box: the one beside the other box."""
    for a, at_a, b, at_b in lines:
        if {a, b} == {start, end}:
            return at_b if end == b else at_a
    raise KeyError((start, end))


# ---------- question 1: a drawing is read ----------
def read(spec):
    out = []
    for question in spec['asks']:                         # “On how many buildings does one gargoyle stand?” begins at a gargoyle
        start, end = re.search(r'\bone (\w+)', question)[1], re.search(r'ow many (\w+)s\b', question)[1]
        n = counts(far(spec['lines'], start.capitalize(), end.capitalize()))
        out += [str(min(n)), 'many' if max(n) == MANY else str(max(n))]
    one, two = spec['key']
    # the foreign key is in the box whose rows have no more than one partner: one cell holds one number
    short = [box for box, other in ((one, two), (two, one)) if max(counts(far(spec['lines'], box, other))) == 1]
    assert len(short) == 1
    return out + short


# ---------- question 2: a rule, or only so today ----------
NUMBER = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6}
SENTENCES = [(r'each (ship|member) has a (?:builder|ship)', lambda m: (m[1], 'min', 1)), (r'each (ship|member) has just one (?:builder|ship)', lambda m: (m[1], 'is', 1)),
             (r'no ship has (two|three) builders', lambda m: ('ship', 'max', NUMBER[m[1]] - 1)), (r'no member has more than (\w+) ships?', lambda m: ('member', 'max', NUMBER[m[1]])),
             (r'there is a (ship|member) without a (?:builder|ship)', lambda m: (m[1], 'some', 0)), (r'there is a (ship|member) with (?:just )?(one|two) (?:builder|ship)s?', lambda m: (m[1], 'some', NUMBER[m[2]])),
             (r'(ship|member) (\w+) has (a|just one) (?:builder|ship)', lambda m: (m[1] + ' ' + m[2], {'a': 'min', 'just one': 'is'}[m[3]], 1)),
             (r'the club has (\w+) members', lambda m: ('club', 'size', NUMBER[m[1]])),
             (r'there are (more|fewer|as many) ships (?:than|as) members', lambda m: ('club', m[1], 0))]
WHOLE = {'size': lambda members, ships, k: members == k, 'more': lambda members, ships, k: ships > members, 'fewer': lambda members, ships, k: ships < members, 'as many': lambda members, ships, k: ships == members}


@functools.lru_cache(None)
def sizes(at_member, at_ship):
    """How many members and ships a list can have together: every small list that goes with both signs is tried."""
    out = set()
    for members, ships in itertools.product(range(1, 4), repeat=2):
        for cells in itertools.product((0, 1), repeat=members * ships):
            row = [cells[i * ships:(i + 1) * ships] for i in range(members)]
            if all(EL.allows(at_ship, sum(r)) for r in row) and all(EL.allows(at_member, sum(c)) for c in zip(*row)):
                out.add((members, ships))
                break
    return out


TRUE = {'min': lambda c, k: all(n >= k for n in c), 'max': lambda c, k: all(n <= k for n in c),
        'is': lambda c, k: all(n == k for n in c), 'some': lambda c, k: any(n == k for n in c)}


def always(spec):
    beside = dict(zip(('ship', 'member'), spec['signs']))
    builders = {'ship': [len(b) for b in spec['rows']], 'member': [sum(m in b for b in spec['rows']) for m in 'ABCD']}
    assert all(EL.allows(beside[of], n) for of in beside for n in builders[of])       # today goes with the drawing
    out = []
    for text in spec['says']:
        (of, how, k), = [f(m) for pattern, f in SENTENCES if (m := re.fullmatch(pattern, text))]
        if of == 'club':
            assert WHOLE[how](len(builders['member']), len(builders['ship']), k)
            out.append('every day' if all(WHOLE[how](*size, k) for size in sizes(*spec['signs'])) else 'only today')
            continue
        of, _, who = of.partition(' ')
        if who:                                                                       # one of them by name: it may have any number that the sign lets in
            assert TRUE[how]([builders[of]['ABCD'.index(who) if of == 'member' else int(who) - 11]], k)
            out.append('every day' if all(TRUE[how]([n], k) for n in counts(beside[of])) else 'only today')
            continue
        assert TRUE[how](builders[of], k)                                             # and each sentence is true today
        # a rule is true in every list that the drawing allows. Two rows are enough to find one where it is not
        every = all(TRUE[how](world, k) for world in itertools.product(counts(beside[of]), repeat=2))
        out.append('every day' if every else 'only today')
    never = []
    for text in spec['never']:                            # “a ship with two builders”
        of, number = re.fullmatch(r'a (ship|member) (?:without a|with (\w+)) (?:builder|ship)s?', text).groups()
        if (NUMBER[number] if number else 0) not in counts(beside[of]):
            never.append(text)
    assert len(never) == 1
    return out + never


# ---------- question 4: from a text to four signs ----------
NAMES = {(1, 1): 'two bars: one and only one', (0, 1): 'ring and bar: none or one', (1, 2): 'bar and toes: one or many', (0, 2): 'ring and toes: none or many'}
NONE = ('in none', 'nobody has found any', 'still waiting', 'none yet', 'there is none', 'none of others', 'have none', 'not chosen')
SEVERAL = ('several', 'two or three', 'many')
STARTS = {'Church': ('Each church', 'A church', 'Some churches'), 'Restorer': ('Every restorer', 'A restorer', 'Some restorers'),
          'Photo': ('Each photo',), 'Donor': ('Each donor', 'A donor', 'Some donors')}
WORD = {'Church': ('church', 'museum'), 'Restorer': ('restorer',), 'Photo': ('photo',), 'Donor': ('donor',)}


def signs(spec):
    found = {}
    for text in spec['says']:
        name = NAMES[0 if any(w in text for w in NONE) else 1, 2 if any(w in text for w in SEVERAL) else 1]
        box = [b for b in spec['boxes'] if any(w in text for w in WORD[b])]
        assert len(box) == 1, text
        found[box[0], 'middle' if text.startswith(STARTS[box[0]]) else 'out'] = name
    left, right = spec['boxes']
    return [found[left, 'out'], found[left, 'middle'], found[right, 'middle'], found[right, 'out']]


# ---------- question 6: from the drawing to the rows ----------
CASES = {'a listener who has sent none': ('Listener', 'Twister', 0), 'a listener who has sent two': ('Listener', 'Twister', 2), 'a twister that no listener has sent': ('Twister', 'Listener', 0),
         'a twister from two listeners': ('Twister', 'Listener', 2), 'a language without a twister': ('Language', 'Twister', 0), 'a language with five twisters': ('Language', 'Twister', 5),
         'a twister in two languages': ('Twister', 'Language', 2), 'a show without a twister': ('Show', 'Twister', 0), 'a show with three twisters': ('Show', 'Twister', 3),
         'a twister that no show has played': ('Twister', 'Show', 0), 'a twister in four shows': ('Twister', 'Show', 4), 'a speaker who reads none': ('Speaker', 'Twister', 0),
         'a speaker who reads two': ('Speaker', 'Twister', 2), 'a twister that nobody reads': ('Twister', 'Speaker', 0), 'a twister that two speakers read': ('Twister', 'Speaker', 2)}


def canbe(spec):
    out = ['yes' if n in counts(far(spec['lines'], start, end)) else 'no' for start, end, n in map(CASES.get, spec['cases'])]
    box, middle, word = spec['line']
    for start, end, noun in ((box, middle, 'twister'), (middle, box, word)):
        n = counts(far(spec['lines'], start, end))
        first, last = 'none' if 0 in n else 'one', 'many' if 2 in n else 'one'
        out.append(('one and only one' if first == last else f'{first} or {last}') + f' {noun}' + ('s' if last == 'many' else ''))
    return out


# ---------- question 7: another way of drawing ----------
SAID = {('Team', 'Jeep'): (('a team has one jeep at the most', 'a team can have two jeeps', 'a team can be without a jeep', 'every team has a jeep'),
                           ('a jeep has one team at the most', 'two teams can share a jeep', 'a jeep can be without a team', 'every jeep has a team')),
        ('Student', 'Tent'): (('a student has one tent at the most', 'a student can have two tents', 'a student can be without a tent', 'every student has a tent'),
                              ('a tent is for one student at the most', 'two students can share a tent', 'a tent can stay empty', 'every tent has a student')),
        ('Mast', 'Sensor'): (('a mast has one sensor at the most', 'a mast can have two sensors', 'a mast can be without a sensor', 'every mast has a sensor'),
                             ('a sensor is on one mast at the most', 'a sensor can be on two masts', 'a sensor can be without a mast', 'every sensor is on a mast'))}


def diamond(spec):
    out = []
    for _, at_box, _, at_middle in spec['lines']:
        out += ['toes' if max(counts(s)) > 1 else 'a bar' for s in (at_box, at_middle)]
    a, at_a, b, at_b = spec['camp']
    out += ['a letter, M or N' if 2 in counts(s) else '1' for s in (at_a, at_b)]
    right = []
    for text in spec['facts']:
        end = 0 if text in SAID[a, b][0] else 1
        n, place = counts((at_b, at_a)[end]), SAID[a, b][end].index(text)
        true = (2 not in n, 2 in n, 0 in n, 0 not in n)[place]
        if true and place > 1:                            # the first two speak of the most, and a diamond can say that
            right.append(text)
    assert len(right) == 1, right
    return out + right


# ---------- question 9: where a fact belongs ----------
TOLD_BY = {'the year when the pupil came to the school': 'pupil', 'the phone number of the pupil': 'pupil', 'the hand that the pupil works with in every pattern': 'pupil',
           'the birthday of the pupil': 'pupil', 'how many bobbins every pupil needs for the pattern': 'pattern', 'the country that the pattern comes from': 'pattern',
           'how wide the lace of the pattern is': 'pattern', 'the name of the pattern': 'pattern', 'the colour that the pupil chose for the pattern': 'both',
           'the day when the pupil began the pattern': 'both', 'the mark that the pupil got for the pattern': 'both', 'how many mistakes the pupil made in the pattern': 'both'}
COLS = ('pupil_id', 'pattern_id', 'year', 'hours')
TOGETHER = {   # words of the rule, and whether two different rows may stand in the same table
    'A pupil never makes the same pattern twice': lambda x, y: not (x[0] == y[0] and x[1] == y[1]),
    'not twice in one year': lambda x, y: not (x[0] == y[0] and x[1] == y[1] and x[2] == y[2]),
    'one pattern in a year and no second one': lambda x, y: not (x[0] == y[0] and x[2] == y[2]),
    'in one year only one pupil makes it': lambda x, y: not (x[1] == y[1] and x[2] == y[2])}


def smallest_keys(text):
    """Every smallest set of columns on which no two rows that the rule allows together are the same."""
    allowed, = [f for words, f in TOGETHER.items() if words in text]
    rows = list(itertools.product((1, 2), repeat=4))
    pairs = [(x, y) for x, y in itertools.combinations(rows, 2) if allowed(x, y)]
    names = [set(c) for size in range(1, 5) for c in itertools.combinations(range(4), size) if not any(all(x[i] == y[i] for i in c) for x, y in pairs)]
    return [k for k in names if not any(other < k for other in names)]


def middle(spec):
    out = [{'pupil': 'Pupil', 'pattern': 'Pattern', 'both': 'Work'}[TOLD_BY[f]] for f in spec['facts']]
    keys = smallest_keys(spec['rule'])
    assert len(keys) == 1, keys
    out += ['yes' if i in keys[0] else 'no' for i in range(4)]
    turned = []
    for name, new in zip('PQRS', spec['fresh']):
        db = sqlite3.connect(':memory:')
        db.execute(f'CREATE TABLE Work (pupil_id, pattern_id, year, hours, PRIMARY KEY ({", ".join(COLS[i] for i in sorted(keys[0]))}))')
        db.executemany('INSERT INTO Work VALUES (?, ?, ?, ?)', spec['rows'])
        try:
            db.execute('INSERT INTO Work VALUES (?, ?, ?, ?)', new)
        except sqlite3.IntegrityError:
            where = ' AND '.join(f'{COLS[i]} = ?' for i in sorted(keys[0]))
            turned.append((name, db.execute(f'SELECT rowid FROM Work WHERE {where}', [new[i] for i in sorted(keys[0])]).fetchone()[0]))
        db.close()
    assert len(turned) == 1, turned
    return out + list(turned[0])


KINDS = {'A3.2.2/read': read, 'A3.2.2/always': always, 'A3.2.2/signs': signs, 'A3.2.2/canbe': canbe, 'A3.2.2/diamond': diamond, 'A3.2.2/middle': middle}
