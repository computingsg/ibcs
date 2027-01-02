"""The answers to the fresh questions of unit A3.2.1, worked out again.

The unit prints no program. Its pages were made from code/three_pages.py, which holds one plan as three pages of data, and this file
asks the same model. It builds the tables of each question in SQLite, types the rows, carries out every change and compares what there
was before with what there is after. What a question tells in words (a note, a decision, a change) is read from these words. Each
function gets the question as plain data (its spec) and returns what its blanks hold, in order.
"""
import re
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import three_pages as tp

SIGN = {'one': 'a bar', 'many': 'toes'}


def id_of(thing):
    return thing.lower() + '_id'


def tables_for(boxes, lines):
    """The tables that a diagram asks for: one for each box, a column for a line with one end that is one, a table for the others."""
    tables = {b: [(id_of(b), True, None)] for b in boxes}
    for i, (a, b, _, signs) in enumerate(lines, start=1):
        if signs == 'ff':
            tables[f'Line{i}'] = [(f'{x.lower()}_{i}', True, x) for x in (a, b)]
        else:
            one, many = (a, b) if signs == 'bf' else (b, a)
            tables[many].append((f'{one.lower()}_{i}', False, one))
    return tables


def built(tables, types=None):
    """The same tables in a database."""
    db = sqlite3.connect(':memory:')
    for name, cols in tables.items():
        parts = [f'{c} {(types or {}).get((name, c), "INT")}' for c, _, _ in cols]
        parts.append(f"PRIMARY KEY ({', '.join(c for c, pk, _ in cols if pk)})")
        parts += [f'FOREIGN KEY ({c}) REFERENCES {to}' for c, _, to in cols if to]
        db.execute(f"CREATE TABLE {name} ({', '.join(parts)})")
    return db


def tables_in(db):
    return [n for (n,) in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid")]


# ---------- question 1: one rule in three schemas ----------
def rule(spec):
    one, many = spec['one'], spec['many']
    line = (one, 'one', 'has', many, 'many')
    signs = dict([line[0:2], line[3:5]])
    columns, between = tp.needs(dict(lines=[line]), tables_for([one, many], [(one, many, 'has', 'bf')]))
    assert not between and len(columns) == 1 and {spec['left'], spec['right']} == {one, many}
    db = sqlite3.connect(':memory:')
    most = re.fullmatch(r'VARCHAR\((\d+)\) NOT NULL', spec['type'])[1]
    db.execute(f"CREATE TABLE T (name TEXT NOT NULL CHECK (length(name) <= {most}))")
    away = []
    for i, name in enumerate(spec['names'], start=1):
        try:
            db.execute('INSERT INTO T VALUES (?)', (name or None,))
        except sqlite3.IntegrityError:
            away.append(str(i))
    return [SIGN[signs[spec['left']]], SIGN[signs[spec['right']]], 'a column in ' + columns[0][0], {'set': away}]


# ---------- question 2: from lines to tables ----------
def count(spec):
    SIGNS = dict(bar='b', foot='f')
    lines = [(x['a'], x['b'], x['say'], SIGNS[x['at-a']] + SIGNS[x['at-b']]) for x in spec['links']]
    assert [x[2].split(':')[0] for x in lines] == [str(i) for i in range(1, len(lines) + 1)]
    tables = tables_for(spec['boxes'], lines)
    db = built(tables)
    names = tables_in(db)
    points = {t: db.execute(f'PRAGMA foreign_key_list({t})').fetchall() for t in names}
    own = [t for t in names if t not in spec['boxes']]
    a, b, _, _ = lines[spec['ask'] - 1]
    where = [t for t in names for r in points[t] if r[3].endswith(f"_{spec['ask']}")]
    assert set(where) <= {a, b} and len(where) == 1 or where == [f"Line{spec['ask']}"] * 2
    END = dict(b='one', f='many')
    columns, between = tp.needs(dict(lines=[(x, END[s[0]], v, y, END[s[1]]) for x, y, v, s in lines]), tables)
    assert len(own) == len(between) and sum(map(len, points.values())) == len(columns) + 2 * len(between)
    return [len(names), sum(map(len, points.values())), {'set': [t[4:] for t in own]}, 'a table of its own' if where[0] in own else 'a column in ' + where[0]]


# ---------- question 3: what is decided, and who writes again ----------
SCENES = [('Hut', 'Hire', 'hut'), ('Boat', 'Repair', 'boat'), ('Engine', 'Trip', 'engine')]
WHO = {(): 'nobody', ('friend',): 'only the physical', ('you', 'friend'): 'the logical and the physical', ('organizer', 'you', 'friend'): 'all three'}


def decided(plan, told):
    """The plan after one decision, which is read from its sentence. What it asks of the other pages is added by the model."""
    p = tp.copy.deepcopy(plan)
    you, friend, lines = p['you'], p['friend'], p['organizer']['lines']
    first, second = p['organizer']['things']
    home = lambda c: next(t for t, cols in you.items() if any(name == c for name, _, _ in cols))
    if m := re.fullmatch(r'An index goes on `(\w+)` in (\w+)\.', told):
        friend['indexes'].append((m[2], m[1]))
    elif m := re.fullmatch(r'The index on `(\w+)` in (\w+) is taken away\.', told):
        friend['indexes'].append('before')                          # it was there: the page before has one line more than the page after
        return p
    elif re.fullmatch(r'The file of \w+ moves to (a faster|another|the new) disk\.', told):
        friend['disk'] = 'another disk'
    elif m := re.fullmatch(r'`(\w+)` grows from `VARCHAR\((\d+)\)` to `VARCHAR\((\d+)\)`\.', told):
        assert int(m[3]) > int(m[2])
        friend['types'][home(m[1]), m[1]] = f'VARCHAR({m[3]})'
    elif m := re.fullmatch(r'(\w+) gets one more column, `(\w+)`\.', told):
        you[m[1]].append((m[2], False, None))
    elif m := re.fullmatch(r'`(\w+)` is now called `(\w+)`\.', told):
        you[home(m[1])] = [(m[2] if c == m[1] else c, pk, to) for c, pk, to in you[home(m[1])]]
    elif m := re.fullmatch(r'`(\w+)` is not needed any more and goes out of (\w+)\.', told):
        assert home(m[1]) == m[2]
        you[m[2]] = [x for x in you[m[2]] if x[0] != m[1]]
    elif re.fullmatch(r'One (hire|repair|trip) may now (be for several (huts|boats)|have two engines)\.', told):
        lines[0] = (first, 'many', 'in', second, 'many')
        you[second] = [x for x in you[second] if x[2] != first]     # one cell does not hold several: the line becomes a table
        you['Between'] = [(first.lower(), True, first), (second.lower(), True, second)]
    elif m := re.fullmatch(r'The (\w+) come into the book as well(, and who (\w+) which (\w+)|, and who (\w+) on which (\w+)|, and which (\w+) stops where|: each (\w+) is on one of them)\.', told):
        thing = m[1].capitalize()
        p['organizer']['things'].append(thing)
        other = next(t for t in (first, second) if t.lower() in re.findall(r'\w+', m[2].split(' ', 1)[1]))
        if 'one of them' in told:
            lines.append((thing, 'one', 'has', other, 'many'))
            you[other].append((thing.lower(), False, thing))
        else:
            lines.append((thing, 'many', 'with', other, 'many'))
            you['Between'] = [(thing.lower(), True, thing), (other.lower(), True, other)]
    else:
        raise ValueError(told)
    return tp.complete(p)


def pages(spec):
    first, second, _ = SCENES[spec['scene']]
    plain = lambda c: c.strip('_*')
    you = {t: [(plain(c), c[0] == '_', first if c[-1] == '*' else None) for c in cols] for t, cols in spec['tables']}
    plan = dict(organizer=dict(things=[first, second], lines=[(first, 'one', 'in', second, 'many')]), you=you,
                friend=dict(types={(t, c): 'INT' for t, cols in you.items() for c, _, _ in cols}, indexes=[], disk='the old disk'))
    touched = [tuple(tp.rewritten(plan, decided(plan, x))) for x in spec['told']]
    return [WHO[t] for t in touched] + [sum('organizer' in t for t in touched), sum('you' in t for t in touched)]


# ---------- question 4: one word too many ----------
def typed(spec, behind, rows):
    cols = spec['cols']
    db = sqlite3.connect(':memory:')
    db.execute(f"CREATE TABLE T ({', '.join(c + (' UNIQUE' if c == behind else '') for c in cols)}, PRIMARY KEY ({cols[0]}))")
    for row in rows:
        try:
            db.execute('INSERT INTO T VALUES (?, ?, ?, ?)', row)
        except sqlite3.IntegrityError:
            pass
    return db.execute('SELECT COUNT(*) FROM T').fetchone()[0]


def unique(spec):
    broken = []
    for i, says in enumerate(spec['can'], start=1):                 # two rows that share this one value and nothing else
        two = [[1, 'a', 'b', 'c'], [2, 'd', 'e', 'f']]
        two[1][i] = two[0][i]
        assert typed(spec, None, two) == 2
        if typed(spec, spec['behind'], two) < 2:
            broken.append(says)
    assert len(broken) <= 1 and typed(spec, None, spec['rows']) == len(spec['rows'])
    return [typed(spec, spec['behind'], spec['rows']), (broken or ['it still allows all three'])[0], typed(spec, spec['then'], spec['rows'])]


# ---------- question 5: from the last page back to the first ----------
def back(spec):
    cols, low = [], []
    for i, line in enumerate(spec['note'], start=1):
        m = re.fullmatch(r'`(\w+) (INT NOT NULL|DATE)`(.*)', line)
        if m:
            to = re.search(r'points at (\w+)', m[3])
            cols.append((m[1], 'primary key' in m[3], to and to[1]))
        else:
            assert re.match(r'an index on |the file lies on |a copy of the file ', line), line
            low.append(str(i))
    tables = {to: [(id_of(to), True, None)] for _, _, to in cols if to}
    tables[spec['table']] = cols
    db = built(tables)
    points = {r[3] for r in db.execute(f"PRAGMA foreign_key_list({spec['table']})")}
    read = [('_' if pk else '') + c + ('*' if c in points else '') for _, c, _, _, _, pk in db.execute(f"PRAGMA table_info({spec['table']})")]
    same = [letter for letter, one in zip('ABCD', spec['four']) if one == read]
    assert len(same) == 1 and len({tuple(x) for x in spec['four']}) == 4
    keys = {c for c, pk, _ in cols if pk}
    if len(keys) == 2 and keys <= points:
        shows = 'a line with toes at both ends'
    else:
        shows = {1: 'a box with one line to it', 2: 'a box with two lines to it'}[len(points)]
    return same + [shows, {'set': low}]


# ---------- question 6: what an app notices ----------
def app(spec):
    table, cols, asks = spec['table'], spec['cols'], spec['asks']

    def fresh():
        db = sqlite3.connect(':memory:')
        db.execute(f"CREATE TABLE {table} ({cols[0]} INTEGER PRIMARY KEY, {', '.join(c + ' VARCHAR(20)' for c in cols[1:])})")
        db.execute(f'INSERT INTO {table} VALUES (1, 2, 3, 4, 5)')
        db.commit()                                                 # a copy waits for ever for rows that nobody has kept yet
        return db

    def logical(db):
        return {t: [r[1] for r in db.execute(f'PRAGMA table_info({t})')] for t in tables_in(db)}

    def change(db, told):
        if m := re.fullmatch(r'an index on `(\w+)`', told):
            db.execute(f'CREATE INDEX i ON {table} ({m[1]})')
        elif m := re.fullmatch(r'the index on `(\w+)` goes', told):
            db.execute(f'CREATE INDEX i ON {table} ({m[1]})')
            db.execute('DROP INDEX i')
        elif told == f'the file of {table} moves to another disk':
            other = sqlite3.connect(':memory:')
            db.backup(other)
            return other
        elif told == 'a copy of the file is made each night':
            db.backup(sqlite3.connect(':memory:'))
        elif m := re.fullmatch(r'`(\w+)` may be longer: `VARCHAR\(40\)` in place of `VARCHAR\(20\)`', told):
            db.execute('PRAGMA writable_schema = 1')                # the type alone: the column and its rows stay where they are
            db.execute("UPDATE sqlite_master SET sql = replace(sql, ?, ?) WHERE name = ?", (m[1] + ' VARCHAR(20)', m[1] + ' VARCHAR(40)', table))
        elif m := re.fullmatch(rf'{table} gets one more column, `(\w+)`', told):
            db.execute(f'ALTER TABLE {table} ADD COLUMN {m[1]}')
        elif m := re.fullmatch(r'there is a new table, (\w+)', told):
            db.execute(f'CREATE TABLE {m[1]} (id INTEGER PRIMARY KEY)')
        elif m := re.fullmatch(r'the column `(\w+)` goes', told):
            db.execute(f'ALTER TABLE {table} DROP COLUMN {m[1]}')
        elif m := re.fullmatch(r'`(\w+)` is now called `(\w+)`', told):
            db.execute(f'ALTER TABLE {table} RENAME COLUMN {m[1]} TO {m[2]}')
        elif m := re.fullmatch(r'`(\w+)` moves into a table of its own', told):
            db.execute(f'CREATE TABLE Own AS SELECT {cols[0]}, {m[1]} FROM {table}')
            db.execute(f'ALTER TABLE {table} DROP COLUMN {m[1]}')
        elif m := re.fullmatch(rf'the table {table} is now called (\w+)', told):
            db.execute(f'ALTER TABLE {table} RENAME TO {m[1]}')
        else:
            raise ValueError(told)
        return db

    asked = dict(table=table, columns=asks)
    assert tp.works(fresh(), asked)
    after = [change(fresh(), told) for told in spec['told']]
    return ['yes' if tp.works(db, asked) else 'no' for db in after] + [{'set': [str(i) for i, db in enumerate(after, start=1) if logical(db) == logical(fresh())]}]


KINDS = {'A3.2.1/rule': rule, 'A3.2.1/count': count, 'A3.2.1/pages': pages, 'A3.2.1/unique': unique, 'A3.2.1/back': back, 'A3.2.1/app': app}
