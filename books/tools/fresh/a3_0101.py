"""The answers to the fresh questions of unit A3.1.1, worked out again.

The unit prints no program. This file works in another way than the page's script: it types the rows of each question into SQLite and
follows the keys with joins, writes every row of a book to count its cells, tries every small table that a rule allows to find out what
its key is, and reads the stories and the kinds of data as words. Each function gets the question as plain data (its spec) and returns
what its blanks hold, in order.
"""
import itertools
import re
import sqlite3


def database(**tables):
    """Tables with their rows: name=('col col col', rows)."""
    db = sqlite3.connect(':memory:')
    for name, (cols, rows) in tables.items():
        cols = cols.split()
        db.execute(f"CREATE TABLE {name} ({', '.join(cols)})")
        db.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols))})", rows)
    return db


def one(db, query, *values):
    rows = db.execute(query, values).fetchall()
    assert len(rows) == 1, (query, values, rows)
    return list(rows[0])


# ---------- question 1: a key is followed from either end ----------
def follow(spec):
    db = database(Suit=('suit_no helmet made_in', spec['suits']), Loan=('loan_no suit_no lent_to days', spec['loans']), Borrower=('borrower_id who town', spec['borrowers']))
    joined = 'FROM Loan JOIN Suit ON Suit.suit_no = Loan.suit_no JOIN Borrower ON borrower_id = lent_to'
    out = one(db, f'SELECT helmet, made_in, who, town {joined} WHERE loan_no = ?', spec['loan'])
    ask = spec['ask']
    if 'helmet' in ask:
        return out + one(db, f'SELECT loan_no, town {joined} WHERE helmet = ?', ask['helmet'])
    if 'who' in ask:
        return out + one(db, f'SELECT loan_no, helmet {joined} WHERE who = ? AND town = ?', ask['who'], ask['town'])
    return out + one(db, 'SELECT COUNT(loan_no), SUM(loan_no IS NULL) FROM Suit LEFT JOIN Loan ON Suit.suit_no = Loan.suit_no WHERE made_in = ?', ask['made_in'])


# ---------- question 2: cells in one sheet and in three tables ----------
def cells(spec):
    cols = dict(spec['tables'])

    def book(hedgehogs, helpers, weighings):
        """Every row is written down. In the sheet, the facts about the animal and about the helper stand beside each weighing."""
        animal = [[(c, i) for c in cols['Hedgehog']] for i in range(hedgehogs)]
        person = [[(c, i) for c in cols['Helper']] for i in range(helpers)]
        weighed = [[(c, i) for c in cols['Weighing']] for i in range(weighings)]
        sheet = []
        for i, row in enumerate(weighed):
            facts = {c for c, _ in row} | {c for c, _ in animal[i % hedgehogs]} | {c for c, _ in person[i % helpers]}
            facts = {'helper' if c == 'called' else c for c in facts if c != 'helper_id'}
            assert facts == set(spec['sheet']), (facts, spec['sheet'])
            sheet.append(facts)
        return [sum(map(len, rows)) for rows in (sheet, animal, person, weighed)]
    sheet, *tables = book(*spec['first'])
    after = book(*spec['winter'])
    new = spec['comes']
    more = book(spec['winter'][0] + (new > 0), spec['winter'][1] + (new > 1), spec['winter'][2] + 1)
    return [sheet, sum(tables), after[0], after[3], after[1], after[2], sum(after[1:]), more[0] - after[0], sum(more[1:]) - sum(after[1:])]


# ---------- question 3: what has no row in the sheet ----------
def norow(spec):
    db = database(Yurt=('yurt_no door beds', spec['yurts']), Stay=('stay_no yurt_no nights', spec['stays']))
    db.execute('CREATE TABLE Sheet AS SELECT stay_no, nights, Yurt.yurt_no, door, beds FROM Stay JOIN Yurt ON Yurt.yurt_no = Stay.yurt_no')
    nowhere = [str(n) for (n,) in db.execute('SELECT yurt_no FROM Yurt EXCEPT SELECT yurt_no FROM Sheet')]
    for table in ('Sheet', 'Stay'):
        assert db.execute(f"DELETE FROM {table} WHERE stay_no IN ({', '.join(map(str, spec['cancelled']))})").rowcount == 2
    return [{'set': nowhere or ['none']}] + [one(db, f'SELECT COUNT(DISTINCT yurt_no) FROM {t} WHERE beds >= ?', spec['family'])[0] for t in ('Sheet', 'Yurt')]


# ---------- question 4: what the pigeons are called, in place of their numbers ----------
def unclear(spec):
    db = database(Pigeon=('ring_no called colour loft hatched', spec['pigeons']), Flight=('flight_no pigeon km', spec['flights']))
    fits = 'SELECT COUNT(*) FROM Flight WHERE (SELECT COUNT(*) FROM Pigeon WHERE called = pigeon) > 1'
    now = one(db, fits)[0]
    alone = [one(db, f'SELECT COUNT(*) FROM Pigeon AS a JOIN Pigeon AS b ON a.{c} = b.{c} WHERE a.ring_no < b.ring_no')[0] == 0 for c in ('colour', 'loft', 'hatched')]
    db.execute('INSERT INTO Pigeon VALUES (?, ?, NULL, NULL, NULL)', spec['forgotten'])
    return [now] + ['yes' if a else 'no' for a in alone] + one(db, fits)


# ---------- question 5: a table between two others ----------
def allowed(rule, rows):
    """May these rows stand in the table together? The rule is read from its words."""
    carts, corners = [c for c, _ in rows], [n for _, n in rows]
    if re.search(r'each corner is for one cart only', rule) and len(set(corners)) < len(corners):
        return False
    return not (re.search(r'each cart gets one corner only', rule) and len(set(carts)) < len(carts))


def link(spec):
    carts, corners, rows = dict(spec['carts']), dict(spec['corners']), [tuple(r) for r in spec['stands']]
    assert allowed(spec['rule'], rows) and tuple(spec['row']) in rows
    say = spec['news']
    called = {n: [f'the {looks} cart', f"the cart {looks.replace('with a ', 'with the ')}"] for n, looks in carts.items()}
    who = [n for n, words in called.items() if any(w in say.lower() for w in words)]
    where = [n for n, place in corners.items() if f'at the {place}' in say]
    new = [(c, n) for c in who for n in where]
    assert new and not set(new) & set(rows) and allowed(spec['rule'], rows + new), (spec, new)
    # the key: in every table that the rule allows, no value of it stands twice. All tables with two carts and two corners are tried
    pairs = list(itertools.product((1, 2), (1, 2)))
    worlds = [w for k in range(len(pairs) + 1) for w in itertools.combinations(pairs, k) if allowed(spec['rule'], w)]
    keys = {'cart_no alone': lambda r: r[0], 'corner_no alone': lambda r: r[1], 'both together': lambda r: r}
    good = [k for k, pick in keys.items() if all(len({pick(r) for r in w}) == len(w) for w in worlds)]
    return [carts[spec['row'][0]], corners[spec['row'][1]], len(new), {'set': sorted(map(str, who))}, {'set': sorted(map(str, where))}, good[0]]


# ---------- question 6: what was missing ----------
SIGNS = {       # how a story tells what was missing
    'A Concurrency': r'both had saved|at the same time|saved after it|second one had saved',
    'B Security': r'\b(could read|and read what|could open)\b',
    'C Integrity': r'There is no (\w+) \d+\.$',
    'D Scalability': r'not open any more|ten minutes|takes no new row',
    'E Transactions': r'the power failed|the laptop crashed',
    'F Less redundancy': r'\b(stood|stands|It stands) (in|beside) ',
}


def missing(spec):
    found = []
    for line in spec['lines']:
        fits = [name for name, signs in SIGNS.items() if re.search(signs, line)]
        assert len(fits) == 1, (line, fits)
        found.append(fits[0])
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys = ON')
    for name, top in spec['tops']:
        db.execute(f'CREATE TABLE {name} (no INTEGER PRIMARY KEY)')
        db.executemany(f'INSERT INTO {name} VALUES (?)', [(n,) for n in range(1, top + 1)])
    a, b = (name for name, _ in spec['tops'])
    db.execute(f'CREATE TABLE Child (a INTEGER REFERENCES {a}, b INTEGER REFERENCES {b})')
    for name, typed, meant in spec['slips']:
        row = lambda n: (n, 1) if name == a else (1, n)
        db.execute('INSERT INTO Child VALUES (?, ?)', row(meant))       # the number that was meant leads to a row
        try:
            db.execute('INSERT INTO Child VALUES (?, ?)', row(typed))
            found.append('gets in')
        except sqlite3.IntegrityError:
            found.append('is turned down')
    return found


# ---------- question 7: which data sit well in a table ----------
HEADS = {
    'B': r'^(\d[\d,]* (photos|children tell|years of sketches|hours of film)|frogs at night|the speeches|old love letters|the calls)',
    'C': r'new (makes|things|powers|tests|fields)|something new',
    'D': r'\b(whom|which \w+ (runs|lies) (into|in)|sits in which|the parents of each|older words)\b',
}
COLUMNS = {     # the words of a question that ask for what a column holds
    'seconds': r'longer than \d+ seconds|for more than \d+ seconds', 'day': r'were made in May', 'pupil_no': r'show pupil \d+', 'street': r'from Mill Street|From which street', 'taken_on': r'were taken (before|in)',
    'country': r'come from Spain|Which country', 'pages': r'more than three pages', 'written_on': r'the oldest letter|were written in \d+', 'school': r'Which school|from school \d+', 'came_on': r'came after',
    'forest': r'of forest \d+|Of which forest',
}


def sits(spec):
    letters = []
    for kept in spec['kept']:
        fits = [k for k, words in HEADS.items() if re.search(words, kept)]
        assert len(fits) < 2, (kept, fits)
        letters.append(fits[0] if fits else 'A')
    asked = [[c for c, words in COLUMNS.items() if re.search(words, q)] for q in spec['asks']]
    assert all(set(c) <= set(spec['cols']) and len(c) < 2 for c in asked), (spec, asked)
    return letters + ['yes' if c else 'no' for c in asked]


KINDS = {'A3.1.1/follow': follow, 'A3.1.1/cells': cells, 'A3.1.1/norow': norow, 'A3.1.1/unclear': unclear, 'A3.1.1/link': link, 'A3.1.1/missing': missing, 'A3.1.1/sits': sits}
