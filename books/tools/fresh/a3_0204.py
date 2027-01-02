"""The answers to the fresh questions of unit A3.2.4 (site/fresh/a3-0204.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The script looks at the rows and says what each rule thinks of them. Here the
tables are made in SQLite, with the foreign keys switched on, and the rows are sent to them:
  knock   which line turns a row down: the line without which it would get in (without() of code/rows_that_knock.py)
  ideas   three tables with three keys. A sentence belongs to the key that lets in what the sentence allows, and nothing else
  ways    three pairs of tables. A number changes in one of them, and the rows that point at it follow (ON UPDATE CASCADE)
  wishes  for each wish some tables that keep it and some that break it. Of all rules of a kind, does one tell them apart?
  back    seven tables with the seven keys that three columns can make
  make    a table of its own for each sentence, and then each row judged once more without SQL
  again   the numbers, handed out one by one, day after day"""
import functools
import itertools
import re
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
from rows_that_knock import without  # noqa: E402
from sql_rows import database, open_db  # noqa: E402

LETTERS = 'ABCDEF'


def fresh_db(*statements):
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.execute('PRAGMA foreign_keys = ON')
    for s in statements:
        db.execute(s)
    return db


def gets_in(db, table, row):
    """row: a tuple, or a dictionary with the columns that are filled in."""
    names = f" ({', '.join(row)})" if isinstance(row, dict) else ''
    values = list(row.values()) if isinstance(row, dict) else list(row)
    try:
        db.execute(f"INSERT INTO {table}{names} VALUES ({', '.join('?' * len(values))})", values)
        return True
    except sqlite3.IntegrityError:
        return False


# ---------- question 1: which line turns a row down ----------
def knock(spec):
    plan, table = spec['plan'], re.match(r'CREATE TABLE (\w+)', spec['plan'][0])[1]
    parents = []
    for name, column, (low, high) in spec['parents']:
        parents.append(f'CREATE TABLE {name} ({column} INT PRIMARY KEY)')
        parents += [f'INSERT INTO {name} VALUES ({n})' for n in range(low, high + 1)]
    db, inside, out = fresh_db(*parents, '\n'.join(plan)), [], []
    for row in spec['rows']:
        if gets_in(db, table, row):
            inside.append(row)
            out.append('gets in')
            continue
        found = []
        for n in range(4, len(plan)):
            other = fresh_db(*parents, '\n'.join(without(plan, n)))
            assert all(gets_in(other, table, r) for r in inside)
            if gets_in(other, table, row):
                found.append(n)
        assert len(found) == 1, (spec, row, found)
        out.append(f'line {found[0]}')
    return out + [db.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0]]


# ---------- question 2: three keys, and what each of them means ----------
def ideas(spec):
    a, b = spec['cols']
    one, other = a[:-3], b[:-3]

    def holds(key, rows):
        """Which of the rows get in when this is the key."""
        db = fresh_db(f"CREATE TABLE T (row_no INT, {a} INT, {b} INT, PRIMARY KEY ({', '.join(key)}))")
        return [gets_in(db, 'T', (i, *row)) for i, row in enumerate(rows, 1)]
    out = [{'set': [LETTERS[i] for i, ok in enumerate(holds(key, spec['rows'])) if ok]} for key in spec['keys']]
    for says in spec['says']:
        if 'twice' in says:                                          # the same pair again
            may, never = [(1, 1), (1, 1)], None
        elif 'several' in says:                                      # one of the first with many of the second, and no pair again
            may, never = [(1, 1), (1, 2), (2, 1)], [(1, 1), (1, 1)]
        elif says.startswith(f'Each {one} '):                        # one of the second for each of the first
            may, never = [(1, 1), (2, 1)], [(1, 1), (1, 2)]
        else:
            assert says.startswith(f'Each {other} ') and 'only' in says, says
            may, never = [(1, 1), (1, 2)], [(1, 1), (2, 1)]
        fits = [n for n, key in enumerate(spec['keys'], 1) if all(holds(key, may)) and (never is None or not all(holds(key, never)))]
        assert len(fits) == 1, (says, fits)
        out.append(f'idea {fits[0]}')
    return out


# ---------- question 3: a number changes, and the rows that point at it follow ----------
def ways(spec):
    names, rows, star = spec['names'], [tuple(r) for r in spec['rows']], tuple(spec['star'])
    things, kinds = sorted(set(rows)), ['text' if w == ['text'] else 'own' if len(w) == 1 else 'cols' for w in spec['ways']]
    assert sorted(kinds) == ['cols', 'own', 'text'] and star in things and len(names) == len(star)

    def world(kind):
        key = names if kind == 'cols' else ['label'] if kind == 'text' else ['own_no']
        db = fresh_db(f"CREATE TABLE Thing (label TEXT UNIQUE, own_no INT UNIQUE, looks TEXT, {' INT, '.join(names)} INT, PRIMARY KEY ({', '.join(key)}))",
                      f"CREATE TABLE Row (row_no INTEGER PRIMARY KEY, {', '.join(key)}, FOREIGN KEY ({', '.join(key)}) REFERENCES Thing ({', '.join(key)}) ON UPDATE CASCADE)")
        for n, x in enumerate(things, 40):
            db.execute(f"INSERT INTO Thing VALUES (?, ?, 'grey', {', '.join('?' * len(x))})", ('-'.join(map(str, x)), n, *x))
        for i, x in enumerate(rows, 1):
            held = x if kind == 'cols' else ['-'.join(map(str, x))] if kind == 'text' else [40 + things.index(x)]
            db.execute(f"INSERT INTO Row VALUES (?, {', '.join('?' * len(held))})", (i, *held))
        return db, key

    def change(kind, statements):
        """How many rows hold something else afterwards."""
        db, key = world(kind)
        before = db.execute('SELECT * FROM Row ORDER BY row_no').fetchall()
        for s, values in statements:
            db.execute(s, values)
        after = db.execute('SELECT * FROM Row ORDER BY row_no').fetchall()
        assert len(before) == len(after) == len(rows)
        return sum(x != y for x, y in zip(before, after))
    group, tail = names[0], [' || '.join(["'-'", n]) for n in names[1:]]
    relabel = (f"UPDATE Thing SET label = {group} || {' || '.join(tail)}", ())
    first = [(f'UPDATE Thing SET {group} = ? WHERE {group} = ?', (spec['to'], star[0])), relabel]
    if spec['goes'] is None:
        second = [("UPDATE Thing SET looks = 'white' WHERE label = ?", ('-'.join(map(str, star)),))]
    else:
        free = max(x[-1] for x in things) + 1                        # it gets the next free number there
        second = [(f"UPDATE Thing SET {group} = ?, {names[-1]} = ? WHERE label = ?", (spec['goes'], free, '-'.join(map(str, star)))), relabel]
    return ([len(world(k)[1]) for k in kinds] + [change(k, first) for k in kinds] + [change(k, second) for k in kinds]
            + [f"way {1 + [k for k in range(3) if spec['ways'][k] == ['text']][0]}"])


# ---------- question 5: which kind of rule tells a good table from a bad one ----------
KNOWN = (1, 2, 4, 5)                                                 # the numbers that the other tables have. 3 and 9 are missing there
BASE = {
    'Sitting': dict(sitting_no=1, person_no=1, painter_no=2, day='2027-03-04', starts=10, price=80),
    'Greeting': dict(greeting_no=1, listener_no=1, song_no=2, day='2027-03-04', seconds=12, words='Many happy returns'),
    'Repair': dict(repair_no=1, customer_no=1, mender_no=2, hook_no=7, brought_on='2027-03-04', price=15),
}
NEXT = '2027-03-05'


def one(**changes):
    return [changes]


# for each sentence: tables that keep it, and tables that break it. A row is the row above with these changes
TABLES = {
    'The cell with the price is never left empty.': ([one()], [one(price=None)]),
    'Nobody may leave out the day of a sitting.': ([one()], [one(day=None)]),
    'No sitting costs less than 50 dollars.': ([one(price=50), one(price=300)], [one(price=49), one(price=0)]),
    'No sitting begins before 9 o’clock.': ([one(starts=9), one(starts=18)], [one(starts=8), one(starts=0)]),
    'Nobody sits twice on the same day.': ([[{}, dict(person_no=4)], [{}, dict(day=NEXT)], one(starts=15, painter_no=4)], [[{}, dict(starts=15, painter_no=4)]]),
    'A painter never begins two sittings at the same time of the same day.': ([[{}, dict(person_no=4, starts=15)], [{}, dict(person_no=4, day=NEXT)], [{}, dict(person_no=4, painter_no=5)], one(person_no=4)], [[{}, dict(person_no=4)]]),
    'Every painter of a sitting stands in the table `Painter`.': ([one(painter_no=n) for n in KNOWN], [one(painter_no=3), one(painter_no=9)]),
    'Nobody gets a sitting who is not in the table `Person`.': ([one(person_no=n) for n in KNOWN], [one(person_no=3), one(person_no=9)]),
    'The price is the one that the painter promised on the telephone.': ([one(price=80)], [one(price=80)]),
    'The person in the row is the person who really comes.': ([one(person_no=4)], [one(person_no=4)]),
    'No painter paints the same person twice.': ([[{}, dict(person_no=4, starts=15)], [{}, dict(painter_no=5, day=NEXT)], [{}, dict(painter_no=5, starts=15)]], [[{}, dict(starts=15)], [{}, dict(day=NEXT)]]),
    'A person never has two sittings on one day.': ([[{}, dict(day=NEXT)], [{}, dict(person_no=4)]], [[{}, dict(starts=15)], [{}, dict(painter_no=5, starts=15)]]),
    'At one time of one day, a painter begins one sitting at most.': ([[{}, dict(person_no=4, painter_no=5)], [{}, dict(person_no=4, starts=15)], [{}, dict(person_no=4, day=NEXT)]], [[{}, dict(person_no=4)]]),

    'The cell with the words is never left empty.': ([one()], [one(words=None)]),
    'Nobody may leave out the day of a greeting.': ([one()], [one(day=None)]),
    'No greeting takes more than 30 seconds.': ([one(seconds=30), one(seconds=1)], [one(seconds=31), one(seconds=99)]),
    'Every greeting takes at least 5 seconds.': ([one(seconds=5), one(seconds=60)], [one(seconds=4), one(seconds=0)]),
    'No song is played twice on the same day.': ([[{}, dict(listener_no=4, song_no=5)], [{}, dict(listener_no=4, day=NEXT)], one(listener_no=4)], [[{}, dict(listener_no=4)]]),
    'No listener gets two greetings on the same day.': ([[{}, dict(listener_no=4)], [{}, dict(day=NEXT)], one(song_no=5)], [[{}, dict(song_no=5)]]),
    'Every song in this table also stands in the table `Song`.': ([one(song_no=n) for n in KNOWN], [one(song_no=3), one(song_no=9)]),
    'Greetings are only for people in the table `Listener`.': ([one(listener_no=n) for n in KNOWN], [one(listener_no=3), one(listener_no=9)]),
    'The listener really has a birthday on that day.': ([one()], [one()]),
    'The words make the listener happy.': ([one()], [one()]),
    'No listener gets the same song twice.': ([[{}, dict(listener_no=4)], [{}, dict(song_no=5)]], [[{}, dict(day=NEXT)], [{}, dict(seconds=20)]]),
    'On one day, each song is played once at most.': ([[{}, dict(day=NEXT)], [{}, dict(listener_no=4, song_no=5)]], [[{}, dict(listener_no=4)], [{}, dict(seconds=20)]]),
    'On one day, a listener gets one greeting at most.': ([[{}, dict(day=NEXT, song_no=5)], [{}, dict(listener_no=4)], [{}, dict(day=NEXT)]], [[{}, dict(song_no=5)]]),

    'The cell with the hook is never left empty.': ([one()], [one(hook_no=None)]),
    'Nobody may leave out the day when an umbrella was brought.': ([one()], [one(brought_on=None)]),
    'No repair costs more than 40 dollars.': ([one(price=40), one(price=0)], [one(price=41), one(price=400)]),
    'The hooks have the numbers 1 to 60, and there are no others.': ([one(hook_no=1), one(hook_no=60), one(hook_no=33)], [one(hook_no=0), one(hook_no=61)]),
    'No hook holds two umbrellas.': ([[{}, dict(customer_no=4, hook_no=8)], one(customer_no=4)], [[{}, dict(customer_no=4)], [{}, dict(customer_no=4, brought_on=NEXT, mender_no=5)]]),
    'Nobody brings two umbrellas on the same day.': ([[{}, dict(customer_no=4, hook_no=8)], [{}, dict(hook_no=8, brought_on=NEXT)], one(hook_no=8)], [[{}, dict(hook_no=8)], [{}, dict(hook_no=8, mender_no=5)]]),
    'Every mender in this table also stands in the table `Mender`.': ([one(mender_no=n) for n in KNOWN], [one(mender_no=3), one(mender_no=9)]),
    'No umbrella comes from somebody who is not in the table `Customer`.': ([one(customer_no=n) for n in KNOWN], [one(customer_no=3), one(customer_no=9)]),
    'The umbrella on the hook is the one that the customer brought.': ([one()], [one()]),
    'The customer number is the number of the person at the counter.': ([one(customer_no=4)], [one(customer_no=4)]),
    'A mender gets one umbrella of each customer at most.': ([[{}, dict(customer_no=4, hook_no=8)], [{}, dict(mender_no=5, hook_no=8)], [{}, dict(mender_no=5, hook_no=8, brought_on=NEXT)]], [[{}, dict(hook_no=8)], [{}, dict(hook_no=8, brought_on=NEXT)]]),
    'On one day, a customer brings one umbrella at most.': ([[{}, dict(hook_no=8, brought_on=NEXT)], [{}, dict(customer_no=4, hook_no=8)]], [[{}, dict(hook_no=8)], [{}, dict(hook_no=8, mender_no=5)]]),
    'On one day, a mender gets one new umbrella at most.': ([[{}, dict(customer_no=4, hook_no=8, brought_on=NEXT)], [{}, dict(customer_no=4, hook_no=8, mender_no=5)]], [[{}, dict(customer_no=4, hook_no=8)], [{}, dict(hook_no=8)]]),
}


def plan_of(table, rule=None):
    cols = BASE[table]
    numbers = [c for c in cols if c.endswith('_no') and c not in (next(iter(cols)), 'hook_no')]
    kind = {c: 'TEXT' if isinstance(v, str) else 'INT' for c, v in cols.items()}
    empty = rule[1] if rule and rule[0] == 'NOT NULL' else None
    lines = [f"{c} {kind[c]}{' PRIMARY KEY' if i == 0 else ''}{' NOT NULL' if c == empty else ''}" for i, c in enumerate(cols)]
    if rule and rule[0] != 'NOT NULL':
        lines.append(rule[1])
    others = [f"CREATE TABLE {c[:-3].capitalize()} ({c} INT PRIMARY KEY)" for c in numbers]
    others += [f"INSERT INTO {c[:-3].capitalize()} VALUES ({n})" for c in numbers for n in KNOWN]
    return others + [f"CREATE TABLE {table} ({', '.join(lines)})"]


def every_rule(table):
    """All the rules of each kind that this table can have: each column for NOT NULL, each group of columns for UNIQUE, each number
    of another table for FOREIGN KEY, and for CHECK one column between two limits that the tables above ever use."""
    cols = list(BASE[table])[1:]
    for c in cols:
        yield 'NOT NULL', c
    for n in (1, 2, 3):
        for g in itertools.combinations(cols, n):
            yield 'UNIQUE', f"UNIQUE ({', '.join(g)})"
    for c in cols:
        if c.endswith('_no') and c != 'hook_no':
            yield 'FOREIGN KEY', f'FOREIGN KEY ({c}) REFERENCES {c[:-3].capitalize()} ({c})'
    for c in cols:
        if not isinstance(BASE[table][c], str):
            used = sorted({row.get(c) for good, bad in TABLES.values() for t in good + bad for row in t if isinstance(row.get(c), int)} | {BASE[table][c]})
            for low in used:
                for high in used:
                    if low <= high:
                        yield 'CHECK', f'CHECK ({c} BETWEEN {low} AND {high})'
                yield 'CHECK', f'CHECK ({c} >= {low})'
                yield 'CHECK', f'CHECK ({c} <= {low})'


def keeps(table, rule, rows):
    """Do all of these rows get in?"""
    db, first = fresh_db(*plan_of(table, rule)), next(iter(BASE[table]))
    return all([gets_in(db, table, {**BASE[table], first: i, **row}) for i, row in enumerate(rows, 1)])


@functools.lru_cache(maxsize=None)
def rule_for(table, wish):
    good, bad = TABLES[wish]
    assert all(keeps(table, None, t) for t in good + bad), wish      # without the rule everything gets in
    kinds = {kind for kind, line in every_rule(table) if all(keeps(table, (kind, line), t) for t in good) and not any(keeps(table, (kind, line), t) for t in bad)}
    assert len(kinds) <= 1, (wish, kinds)
    return kinds.pop() if kinds else 'no rule can'


def wishes(spec):
    table = spec['table']
    assert [c.strip('_') for c in spec['cols']] == list(BASE[table])
    good, bad = TABLES[spec['more']]
    fits = [line for line in spec['lines'] if all(keeps(table, ('UNIQUE', line), t) for t in good) and not any(keeps(table, ('UNIQUE', line), t) for t in bad)]
    assert len(fits) == 1, (spec['more'], fits)
    return [rule_for(table, w) for w in spec['wishes']] + fits


# ---------- question 6: seven keys, and one of them has done this ----------
ALIKE = {    # which two columns two rows have in common when they break the wish
    'No village gets two films on one evening.': ('evening', 'village'), 'No film runs in two villages on one evening.': ('evening', 'film'), 'No village gets the same film twice.': ('village', 'film'),
    'No ward gets two clowns on one day.': ('day', 'ward'), 'No clown visits two wards on one day.': ('day', 'clown'), 'No ward sees the same clown twice.': ('ward', 'clown'),
    'No tower has two ghosts on one night.': ('night', 'tower'), 'No actor plays in two towers on one night.': ('night', 'actor'), 'No actor comes back to the same tower.': ('tower', 'actor'),
}


def back(spec):
    cols, rows = spec['cols'], spec['rows']

    def send(rule, some):
        db = fresh_db(f"CREATE TABLE T ({', '.join(cols)}, {rule})")
        return [gets_in(db, 'T', r) for r in some]
    groups = [g for n in (1, 2, 3) for g in itertools.combinations(cols, n)]
    fits = [g for g in groups if send(f"PRIMARY KEY ({', '.join(g)})", rows[:5]) == spec['seen']]
    assert len(fits) == 1, (spec, fits)
    key, fate = fits[0], send(f"PRIMARY KEY ({', '.join(fits[0])})", rows)
    out = ['all three together' if len(key) == 3 else ' and '.join(key) if len(key) == 2 else key[0] + ' alone']
    out += ['gets in' if f else 'is turned down' for f in fate[5:]]
    pair = [cols.index(c) for c in ALIKE[spec['wish']]]

    def broken(x, y):
        return all(x[c] == y[c] for c in pair)
    two = [(i + 1, j + 1) for i, j in itertools.combinations(range(5), 2) if fate[i] and fate[j] and broken(rows[i], rows[j])]
    assert len(two) == 1, (spec, two)
    world = list(itertools.product((1, 2), repeat=3))                # every two rows that differ somewhere: the line has to part the same pairs as the wish
    lines = [line for line in spec['lines'] if all(all(send(line, (x, y))) != broken(x, y) for x in world for y in world if x != y)]
    assert len(lines) == 1, (spec, lines)
    return out + [{'set': list(two[0])}, lines[0]]


# ---------- question 8: the table that a sentence asks for ----------
def make(spec):
    says, cols, name = spec['says'], spec['cols'], spec['table']
    data, db = database(spec['db']), open_db(spec['db'], 'print')
    one_, two = list(data['cols'])
    info = {t: ([c[1] for c in db.execute(f'PRAGMA table_info({t})') if c[5]], [f[3] for f in db.execute(f'PRAGMA foreign_key_list({t})')]) for t in (one_, two)}
    owner = {info[t][0][0]: t for t in (one_, two)}                  # the table that a number comes from
    assert sorted(spec['second']) == sorted(data['cols'][two]) and sorted(spec['shown']) == sorted(cols)
    thing = info[two][0][0]
    if re.search(r'\bonce a day\b', says, re.I):
        key = [thing, 'day']
    elif '1, 2, 3 and so on' in says:
        key = [thing, 'nth']
    elif 'but only once' in says:
        key = [info[one_][0][0], thing]
    else:
        assert re.match(r'Every (new )?\w+ has a number of its own\.', says), says
        key = [c for c in cols if c.endswith('_no') and c not in owner]
    stars = [c for c in cols if c in owner]
    column, sure = spec['last']
    limit = int(re.search(r'\d+', sure)[0])
    fine = {'more than': lambda v: v > limit, 'at most': lambda v: v <= limit, 'at least': lambda v: v >= limit}[re.search('more than|at most|at least', sure)[0]]
    sign = {'more than': '>', 'at most': '<=', 'at least': '>='}[re.search('more than|at most|at least', sure)[0]]
    db.execute(f'CREATE TABLE {name} (' + ', '.join(                 # the rules behind their columns, where the page's model has lines of their own
        f"{c} {'DATE' if c == 'day' else 'INTEGER'} NOT NULL" + (f' REFERENCES {owner[c]} ({c})' if c in owner else '') + (f' CHECK ({c} {sign} {limit})' if c == column else '') for c in cols) + f", UNIQUE ({', '.join(key)}))")
    known = {c: {r[data['cols'][t].index(c)] for r in data['print'][t]} for c, t in owner.items()}
    seen, tries = set(), []
    for row in spec['rows']:
        r = dict(zip(cols, row))
        mine = None not in row and fine(r[column]) and all(r[c] in known[c] for c in stars) and tuple(r[c] for c in key) not in seen
        statement = f"INSERT INTO {name} ({', '.join(cols)}) VALUES ({', '.join('NULL' if v is None else str(v) for v in row)})"
        try:
            db.execute(statement)
            sql = True
        except sqlite3.IntegrityError:
            sql = False
        assert sql == mine, (spec, row)
        if mine:
            seen.add(tuple(r[c] for c in key))
        tries.append([statement, mine])
    both = [info[two][0][0], info[two][1][0]]
    return both + [' and '.join(key), ' and '.join(stars), {'sql': {'tries': tries}}]


# ---------- question 10: numbers that are handed out ----------
def again(spec):
    d = len(re.search(r'\d+', spec['last'])[0])
    heads = [chr(ord('A') + i) for i in range(spec['letters'])] if spec['first'][0] == 'A' else ['']
    numbers = [h + ''.join(t) for h in heads for t in itertools.product('0123456789', repeat=d)]
    assert numbers[0] == spec['first'] and numbers[-1] == spec['last'] and len(numbers) == len(set(numbers))
    line, days, back_on = itertools.cycle(numbers), [], None
    for day in range(1, spec['days'] + 1):
        days.append(list(itertools.islice(line, spec['a_day'])))
    passed = 0
    for day, got in enumerate(days + [None], 1):
        if got is None:                                              # it does not come back in this time: go on counting
            day = len(days) + 1
            while passed + spec['a_day'] <= len(numbers):
                passed += spec['a_day']
                day += 1
            back_on = day
            break
        if got.count(spec['first']) + (day > 1) > 1 and (day == 1 or spec['first'] in got):
            back_on = day
            break
        passed += len(got)
    all_ = [n for got in days for n in got]
    alone = len(set(all_)) == len(all_)
    with_day = all(len(set(got)) == len(got) for got in days)
    need = next(k for k in range(1, 10) if len(heads) * 10 ** k >= len(all_))
    return [len(numbers), back_on, 'yes' if alone else 'no', 'yes' if with_day else 'no', need]


KINDS = {'A3.2.4/' + f.__name__: f for f in (knock, ideas, ways, wishes, back, make, again)}
