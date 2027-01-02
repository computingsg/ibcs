"""The answers to the fresh questions of unit A3.2.7 (site/fresh/a3-0207.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Nothing is multiplied where it can be played: the tables are filled with rows and a
screen is read from them line by line, a Table counts how often it is asked, a day goes by minute by minute, and the rows that
a change touches are found by comparing the tables before and after it. The correction of a name runs in SQLite."""
import sqlite3
from itertools import count


class Table:
    """Rows by their key. It counts the rows that somebody looks at."""
    def __init__(self, rows):
        self.rows, self.looked = rows, 0

    def find(self, key):
        self.looked += 1
        return self.rows[key]

    def every(self):
        for row in self.rows.values():
            self.looked += 1
            yield row


def touched(before, after):
    """How many rows differ between two versions of a list of rows."""
    return sum(a != b for a, b in zip(before, after, strict=True))


def screen(lines, others, shown, copied):
    """Reads each line of a screen from a table of so many rows. Gives the rows looked at: in the first table and in all the others."""
    tables = [Table({k: {c: (name, k, c) for c in columns} for k in range(5)}) for name, _, columns in others]
    main = Table({i: dict({key: (i * (t + 1)) % 5 for t, (_, key, _) in enumerate(others)}) for i in range(lines)})
    for row in main.rows.values():
        for t, (name, key, _) in enumerate(others):
            row.update({c: tables[t].rows[row[key]][c] for c in copied[t]})
    for row in main.every():
        for t, (name, key, _) in enumerate(others):
            found = None
            for c in shown[t]:
                if c in row:
                    value = row[c]
                else:
                    found = found or tables[t].find(row[key])           # the row is fetched once, for all its columns
                    value = found[c]
                assert value == (name, row[key], c)
    return main, tables


# ---------- question 1: a line of a screen, before and after some columns are copied ----------
def copied(spec):
    out = []
    for copies in ([[], []], spec['copied']):
        main, tables = screen(spec['lines'], spec['tables'], spec['shown'], copies)
        out.append(main.looked + sum(t.looked for t in tables))
    row = main.rows[1]
    cells = []
    for t, (name, key, _) in enumerate(spec['tables']):
        new = dict(row)
        new[key] = row[key] + 1
        new.update({c: tables[t].rows[new[key]][c] for c in spec['copied'][t]})
        cells.append(sum(new[c] != row[c] for c in row))
    return out + cells


# ---------- question 2: photos of the Moon ----------
def gain(spec):
    photos = [tuple(r) for r in spec['rows']]
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Crater (crater_no INTEGER PRIMARY KEY, nickname TEXT)')
    db.execute('CREATE TABLE Photo (photo_no INTEGER PRIMARY KEY, crater_no INTEGER REFERENCES Crater, nickname TEXT)')
    db.executemany('INSERT INTO Crater VALUES (?, ?)', sorted({(c, n) for _, c, n in photos}))       # two nicknames for one crater would stop here
    db.executemany('INSERT INTO Photo VALUES (?, ?, ?)', photos)
    one = spec['crater']
    written = db.execute('UPDATE Crater SET nickname = ? WHERE crater_no = ?', ('Another Name', one)).rowcount
    added = db.execute('UPDATE Photo SET nickname = ? WHERE crater_no = ?', ('Another Name', one)).rowcount
    assert not db.execute('SELECT 1 FROM Photo NATURAL JOIN Crater GROUP BY photo_no HAVING COUNT(*) <> 1').fetchall()
    saved = sum(len(photos) for _ in range(spec['reads']))
    left, changes = saved, 0
    while left >= added:
        left, changes = left - added, changes + 1
    assert left == 0
    busy = sum(added for _ in range(spec['busy']))
    return [written + added, changes, busy, 'yes' if saved - busy > 0 else 'no']


# ---------- question 3: two plans for the screen of the snow ploughs ----------
def often(spec):
    tables, shown, rows = [['Road', 'road_no', ['road', 'length']], ['Driver', 'driver_no', ['channel']]], [['road'], ['channel']], []
    for every, copies in zip(spec['every'], ([], spec['copies'])):
        main, others = screen(spec['ploughs'], tables, shown, [[c for c in s if c in copies] for s in shown])
        once = main.looked + sum(t.looked for t in others)
        rows.append(sum(once for second in range(3600) if second % every == 0))
    plan = rows.index(min(rows))
    assert rows[0] != rows[1]
    return rows + [f'plan {plan + 1}', next(s for s in count(1) if s % spec['every'][plan] == 0)]


# ---------- question 4: the lichens. The name is corrected in SQL, and each reading asks the database ----------
def places(spec):
    was, now, k = spec['was'], spec['is'], spec['kind']
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Kind (kind_no INTEGER PRIMARY KEY, name TEXT)')
    db.execute('CREATE TABLE Sample (sample_no INTEGER PRIMARY KEY, kind_no INTEGER REFERENCES Kind, name TEXT)')
    db.executemany('INSERT INTO Kind VALUES (?, ?)', sorted({(r[1], r[2]) for r in spec['rows']}))
    db.executemany('INSERT INTO Sample VALUES (?, ?, ?)', spec['rows'])

    def said():
        return [db.execute('SELECT COUNT(*) FROM Sample WHERE name = ?', (w,)).fetchone()[0] for w in (was, now)]

    def wrong():
        return db.execute('SELECT COUNT(*) FROM Sample JOIN Kind USING (kind_no) WHERE Sample.name <> Kind.name').fetchone()[0]
    assert wrong() == 0 and said()[1] == 0
    db.execute('UPDATE Kind SET name = ? WHERE kind_no = ?', (now, k))
    out, right = said(), None
    for number, (what, sample) in zip((3, 5, 7), spec['steps']):
        if what == 'N':
            db.execute('INSERT INTO Sample SELECT ?, kind_no, name FROM Kind WHERE kind_no = ?', (sample, k))
        elif what == 'L':
            db.execute('INSERT INTO Sample VALUES (?, ?, ?)', (sample, k, was))
        elif what in 'DO':
            assert db.execute('DELETE FROM Sample WHERE sample_no = ?', (sample,)).rowcount == 1
        elif what == 'H':
            assert db.execute('UPDATE Sample SET name = ? WHERE sample_no = ?', (now, sample)).rowcount == 1
        elif what == 'R':
            db.execute('UPDATE Sample SET name = (SELECT name FROM Kind WHERE Kind.kind_no = Sample.kind_no)')
        if number < 7:
            out += said()
        if right is None and wrong() == 0:
            right = number
    return out + [f'step {right}' if right else 'not yet']


# ---------- question 5: a day at the huts, minute by minute ----------
def day(spec, change):
    """What Hut says in each minute. change: the minute, the table, and the level that is written there."""
    (at, where, level), start = change, spec['start']
    valley = hut = start
    said = []
    for minute in range(24 * 60):
        if minute == at:
            if where == 'Valley':
                valley = level
            else:
                hut = level
        hour = minute // 60
        if minute % 60 == 0 and hour >= spec['from'] and (hour - spec['from']) % spec['every'] == 0:
            hut = valley
        said.append((valley, hut))
    return said


def late(spec):
    a, b = spec['levels']
    first = day(dict(spec, start=a), (spec['at'], 'Valley', b))
    wrong = [m for m, (valley, hut) in enumerate(first) if valley != hut]
    assert wrong == list(range(wrong[0], wrong[-1] + 1)) and wrong[-1] < 24 * 60 - 1
    at, was, typed = spec['copy']
    second = day(dict(spec, start=was), (at, 'Hut', typed))
    return [len(wrong), sum(m in wrong for m in spec['reads'])] + [second[m][1] for m in spec['asks']]


# ---------- question 6: which second places have to follow. Two lists, written without looking at the script ----------
READ_TO_ACT = ('app that warns drivers', 'page for visitors', 'list for new labels', 'the next dose', 'each concert to come', 'the motor of the gate reads', 'next order of shoes',
               'the next training', 'charts for the next voyage', 'plan for new wells', 'list of the night helper', 'list for the next race', 'sign that drivers see')
TELLS_HOW_IT_WAS = ('speeding fine of last year', 'receipt of last month', 'diary of the bakers', 'dose of last week', 'concert of last year', 'night on which the gate closed',
                    'that the dancer has worn', 'fight of last season', 'from last winter', 'storm two years ago', 'call of last month', 'race of last year', 'report of each test')


def second(spec):
    out = []
    for _, place in spec['places']:
        acts, tells = [w for w in READ_TO_ACT if w in place], [w for w in TELLS_HOW_IT_WAS if w in place]
        assert len(acts) + len(tells) == 1, place
        out.append('yes' if acts else 'no')
    return out


# ---------- question 7: one day of readings and of changes ----------
def one_day(spec):
    out, pays = [], []
    for letter, (read, save, change, extra) in zip('PQR', spec['rows']):
        saved = sum(save for _ in range(read))
        cost = sum(extra for _ in range(change))
        out += [saved, cost]
        if saved > cost:
            pays.append(letter)
    return out + [{'set': pays or ['none']}]


KINDS = {'A3.2.7/copied': copied, 'A3.2.7/gain': gain, 'A3.2.7/often': often, 'A3.2.7/places': places, 'A3.2.7/late': late,
         'A3.2.7/second': second, 'A3.2.7/day': one_day}
