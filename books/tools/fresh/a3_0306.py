"""The answers to the fresh questions of unit A3.3.6 (site/fresh/a3-0306.js), worked out again.

Nothing here reads the script, which walks through the lines by hand. Each function gets the spec of a question and types
the lines into SQLite. A second connection to the same file says what counts: it sees only what has been committed, and that
is what a power cut leaves. An order of two phones can happen with a lock if SQLite lets both of them through with BEGIN
IMMEDIATE. The points of question 6 are found twice: the log is undone from its end, and the matches with a COMMIT are played
again. Question 10 is sorted by the words of the reports."""
import itertools
import os
import sqlite3
import sys
import tempfile

import printed

sys.path.insert(0, str(printed.books / 'tools'))
from sql_rows import open_db, tables  # noqa: E402


class Disk:
    """A database in a file, with one connection that types and one that only looks at what has been committed."""

    def __init__(self, *made):
        self.folder = tempfile.TemporaryDirectory(dir='/dev/shm' if os.path.isdir('/dev/shm') else None)
        self.typing, self.looking = self.open(), self.open()
        for create, lines in made:
            self.typing.execute(create)
            self.typing.executemany(f'INSERT INTO {create.split()[2]} VALUES ({", ".join("?" * len(lines[0]))})', lines)

    def open(self):
        con = sqlite3.connect(os.path.join(self.folder.name, 'd'), isolation_level=None, timeout=0)
        con.execute('PRAGMA synchronous = OFF')
        con.execute('PRAGMA journal_mode = MEMORY').fetchall()
        return con

    def after_a_cut(self, query):
        """What the tables say if the power goes now."""
        return self.looking.execute(query).fetchall()

    def close(self):
        self.typing.close()
        self.looking.close()
        self.folder.cleanup()


# ---------- question 1: the same change, typed in three ways ----------
TANKS = [(1, 'black', 240), (2, 'black', 90), (3, 'blue', 160), (4, 'blue', 75), (5, 'red', 130), (6, 'red', 210)]


def typed(spec):
    a, b, n = spec['give'], spec['get'], spec['litres']
    does = {'B': 'BEGIN', 'C': 'COMMIT', 'x': f'UPDATE Tank SET litres = litres - {n} WHERE tank_id = {a}', 'y': f'UPDATE Tank SET litres = litres + {n} WHERE tank_id = {b}'}
    half, left = [], []
    for way, dark in zip(spec['ways'], spec['dark']):
        disk, seen = Disk(('CREATE TABLE Tank (tank_id INTEGER PRIMARY KEY, colour TEXT, litres INTEGER)', TANKS)), []
        for line in way:
            disk.typing.execute(does[line])
            seen.append([litres for tank in (a, b) for (litres,) in disk.after_a_cut(f'SELECT litres FROM Tank WHERE tank_id = {tank}')])
        disk.close()
        before = [TANKS[a - 1][2], TANKS[b - 1][2]]
        assert seen[-1] == [before[0] - n, before[1] + n]                       # at the end every way has done the change
        half.append('yes' if any(s not in (before, seen[-1]) for s in seen) else 'no')
        left.append([str(x) for x in seen[dark - 1]])

    def change(t):
        t['Tank'] = [r._replace(litres=r.litres + {a: -n, b: n}.get(r.tank_id, 0)) for r in t['Tank']]
    return half + left + [tables('inks', [does['B'], does['y'], does['x'], does['C']], change)]


# ---------- question 2: a place to go back to ----------
def back(spec):
    sizes = ['small', 'medium', 'large']

    def prices(lines):
        disk = Disk(('CREATE TABLE Price (size TEXT PRIMARY KEY, dollars INTEGER)', list(zip(sizes, spec['old']))))
        for line in lines:
            if line == 'COMMIT;' and not disk.typing.in_transaction:            # ROLLBACK has ended it, so there is nothing to confirm
                continue
            disk.typing.execute(line)
        found = dict(disk.after_a_cut('SELECT size, dollars FROM Price'))
        disk.close()
        return [found[s] for s in sizes]
    lines, at = spec['lines'], spec['back'] - 1
    assert lines[at].startswith('ROLLBACK TO ')
    third = lines[:at] + (['ROLLBACK;'] if spec['edge'] == 'only' else []) + lines[at + 1:]
    words = lines[1].split()
    price, size = int(words[5]), sizes.index(words[-1].strip("';"))
    safe = [k for k in range(1, len(lines) + 1) if prices(lines[:k])[size] == price]
    return [[str(p) for p in prices(case)] for case in (lines, lines[:spec['dark']], third)] + [safe[0]]


# ---------- question 4: two phones and one row ----------
def two(spec):
    size = {'A': spec['a'], 'B': spec['b']}
    made = ('CREATE TABLE Walk (walk_id INTEGER PRIMARY KEY, booked INTEGER)', [(1, spec['booked'])])

    def run(order, lock):
        """The row at the end and the people with a yes, or None if somebody cannot look because of the lock."""
        disk, read, yes = Disk(made), {}, []
        phones = {'A': disk.typing, 'B': disk.looking}
        try:
            for who, step in order:
                if step == 'L':
                    if lock:
                        phones[who].execute('BEGIN IMMEDIATE')
                    (read[who],), = phones[who].execute('SELECT booked FROM Walk').fetchall()
                else:
                    if read[who] + size[who] <= spec['most']:
                        phones[who].execute('UPDATE Walk SET booked = ?', [read[who] + size[who]])
                        yes.append(who)
                    if lock:
                        phones[who].execute('COMMIT')
            (row,), = disk.typing.execute('SELECT booked FROM Walk').fetchall()
            return row, spec['booked'] + sum(size[w] for w in yes), len(yes) == 2
        except sqlite3.OperationalError as e:
            assert 'locked' in str(e), e
            return None
        finally:
            disk.close()
    given = [[tuple(s) for s in order.split()] for order in spec['orders']]
    every = [o for o in itertools.permutations([('A', 'L'), ('A', 'W'), ('B', 'L'), ('B', 'W')]) if o.index(('A', 'L')) < o.index(('A', 'W')) and o.index(('B', 'L')) < o.index(('B', 'W'))]
    assert len(every) == 6 and all(tuple(g) in every for g in given)
    ends = [run(g, False) for g in given]
    return [n for end in ends for n in end[:2]] + [{'set': [str(i + 1) for i, g in enumerate(given) if run(g, True)]}, sum(run(o, False)[2] for o in every)]


# ---------- question 6: what the log says ----------
def log(spec):
    def recover(lines):
        """The log is read from its end, and each change of a match without COMMIT gets its old points back."""
        sure = {line[0] for line in lines if line[1] == 'COMMIT'}
        points, undone = {}, 0
        for line in lines:
            if len(line) == 4:
                assert points.get(line[1], line[2]) == line[2]                  # what it finds is what the line before has written
                points[line[1]] = line[3]
        for line in reversed(lines):
            if len(line) == 4 and line[0] not in sure:
                points[line[1]] = line[2]
                undone += 1
        return points, sure, undone

    def again(lines, sure):
        """The matches with a COMMIT, played once more as real transactions, in the order of their COMMITs."""
        first = {}
        for line in lines:
            if len(line) == 4:
                first.setdefault(line[1], line[2])
        disk = Disk(('CREATE TABLE Player (player INTEGER PRIMARY KEY, points INTEGER)', list(first.items())))
        for match in [line[0] for line in lines if line[1] == 'COMMIT']:
            disk.typing.execute('BEGIN')
            for line in lines:
                if line[0] == match and len(line) == 4:
                    disk.typing.execute('UPDATE Player SET points = points + ? WHERE player = ?', [line[3] - line[2], line[1]])
            disk.typing.execute('COMMIT')
        found = dict(disk.after_a_cut('SELECT player, points FROM Player'))
        disk.close()
        return found
    points, sure, undone = recover(spec['log'])
    assert points == again(spec['log'], sure)
    short = spec['log'][:spec['at']]
    early, then, _ = recover(short)
    assert early == again(short, then)
    return [points[p] for p in spec['players']] + [{'set': [str(m) for m in (1, 2, 3) if m not in sure]}, early[spec['who']], undone]


# ---------- question 7: from a wrong sum back to the move ----------
def total(spec):
    right, found = sum(spec['rows']), {}
    for i, (here, there, sacks) in enumerate(spec['moves']):
        for moment in range(5):                                                 # the move comes after so many rows have been read
            disk = Disk(('CREATE TABLE Shed (shed INTEGER PRIMARY KEY, sacks INTEGER)', list(enumerate(spec['rows'], 1))))
            read = {}
            for turn, shed in enumerate([4, 3, 2, 1] if spec['down'] else [1, 2, 3, 4]):
                if turn == moment:
                    for line in ('BEGIN', f'UPDATE Shed SET sacks = sacks - {sacks} WHERE shed = {here}', f'UPDATE Shed SET sacks = sacks + {sacks} WHERE shed = {there}', 'COMMIT'):
                        disk.typing.execute(line)
                (read[shed],), = disk.after_a_cut(f'SELECT sacks FROM Shed WHERE shed = {shed}')
            disk.close()
            says = sum(read.values())
            if says != right:
                found.setdefault(says, set()).add(('move ' + 'ABC'[i], tuple(str(read[s]) for s in (1, 2, 3, 4))))
    for says in spec['says']:
        assert len(found[says]) == 1, f'{says} can come from {found[says]}'
    (first,), (second,) = (found[says] for says in spec['says'])
    return [first[0], second[0], list(first[1]), right]


# ---------- question 9: four jobs ----------
def job(name, *v):
    """The statements of a job, and the same change of the lists without SQL."""
    def count_again(donkey):
        return f'UPDATE Donkey SET sponsors = (SELECT COUNT(*) FROM Gift WHERE donkey_id = {donkey}) WHERE donkey_id = {donkey}'

    def count(t):
        t['Donkey'] = [d._replace(sponsors=sum(g.donkey_id == d.donkey_id for g in t['Gift'])) for d in t['Donkey']]

    def each(t, table, test, **values):
        t[table] = [r._replace(**{k: f(r) for k, f in values.items()}) if test(r) else r for r in t[table]]
    if name == 'pay':
        donkey, sponsor, dollars = v

        def change(t):
            t['Gift'].append(type(t['Gift'][0])(donkey, sponsor, dollars))
            count(t)
        return [f'INSERT INTO Gift (donkey_id, sponsor_id, dollars) VALUES ({donkey}, {sponsor}, {dollars})', count_again(donkey)], change
    if name == 'stop':
        donkey, sponsor = v

        def change(t):
            t['Gift'] = [g for g in t['Gift'] if (g.donkey_id, g.sponsor_id) != (donkey, sponsor)]
            count(t)
        return [f'DELETE FROM Gift WHERE sponsor_id = {sponsor} AND donkey_id = {donkey}', count_again(donkey)], change
    if name == 'turn':
        donkey, sponsor, other = v

        def change(t):
            each(t, 'Gift', lambda g: (g.donkey_id, g.sponsor_id) == (donkey, sponsor), donkey_id=lambda g: other)
            count(t)
        return [f'UPDATE Gift SET donkey_id = {other} WHERE sponsor_id = {sponsor} AND donkey_id = {donkey}', count_again(donkey), count_again(other)], change
    if name == 'join':
        donkey, town, dollars = v

        def change(t):
            t['Sponsor'].append(type(t['Sponsor'][0])(16, town))
            t['Gift'].append(type(t['Gift'][0])(donkey, 16, dollars))
            count(t)
        return [f"INSERT INTO Sponsor (sponsor_id, town) VALUES (16, '{town}')", f'INSERT INTO Gift (donkey_id, sponsor_id, dollars) VALUES ({donkey}, 16, {dollars})', count_again(donkey)], change
    if name == 'raise':
        return [f'UPDATE Gift SET dollars = {v[0]} + dollars'], lambda t: each(t, 'Gift', lambda g: True, dollars=lambda g: g.dollars + v[0])
    if name == 'town':
        return [f"UPDATE Sponsor SET town = '{v[1]}' WHERE sponsor_id = {v[0]}"], lambda t: each(t, 'Sponsor', lambda s: s.sponsor_id == v[0], town=lambda s: v[1])
    if name == 'stable':
        return [f"UPDATE Donkey SET stable = 'east' WHERE stable = '{v[0]}'"], lambda t: each(t, 'Donkey', lambda d: d.stable == v[0], stable=lambda d: 'east')
    if name == 'dollars':
        return [f'UPDATE Gift SET dollars = {v[2]} WHERE sponsor_id = {v[1]} AND donkey_id = {v[0]}'], lambda t: each(t, 'Gift', lambda g: (g.donkey_id, g.sponsor_id) == (v[0], v[1]), dollars=lambda g: v[2])
    if name == 'donkey':
        return [f"INSERT INTO Donkey (donkey_id, stable, sponsors) VALUES (7, '{v[0]}', 0)"], lambda t: t['Donkey'].append(type(t['Donkey'][0])(7, v[0], 0))
    assert name == 'sponsor', name
    return [f"INSERT INTO Sponsor (sponsor_id, town) VALUES (16, '{v[0]}')"], lambda t: t['Sponsor'].append(type(t['Sponsor'][0])(16, v[0]))


def jobs(spec):
    all_rows = lambda con: [con.execute(f'SELECT * FROM {t} ORDER BY 1, 2').fetchall() for t in ('Donkey', 'Sponsor', 'Gift')]
    work = [job(*j) for j in spec['jobs']]

    def needed(statements):
        """Without BEGIN: is there a moment at which the tables are neither as before nor as after?"""
        con = open_db('donkeys', 'print')
        seen = [all_rows(con)]
        for s in statements:
            con.execute(s)
            seen.append(all_rows(con))
        con.close()
        assert seen[0] != seen[-1]
        return 'yes' if any(s not in (seen[0], seen[-1]) for s in seen) else 'no'

    def found(share):
        """How many jobs are in the tables when it goes dark in the middle of job spec['dark'], if so many of them share a transaction."""
        con = open_db('donkeys', 'print')
        states = [all_rows(con)]
        for statements, _ in work:                                              # the tables after 0, 1, 2, 3 and 4 jobs
            for s in statements:
                con.execute(s)
            states.append(all_rows(con))
        con.close()
        con = open_db('donkeys', 'print')
        for i, (statements, _) in enumerate(work, 1):
            if not con.in_transaction:
                con.execute('BEGIN')
            for s in statements[:-1] if i == spec['dark'] else statements:
                con.execute(s)
            if i == spec['dark']:
                con.execute('ROLLBACK')                                         # this is what the database does when it starts again
                break
            if i % share == 0:
                con.execute('COMMIT')
        left = all_rows(con)
        con.close()
        return states.index(left)
    statements, change = work[spec['write'] - 1]
    whole = ['BEGIN', *statements, 'COMMIT'] if len(statements) > 1 else statements
    return [needed(s) for s, _ in work] + [tables('donkeys', whole, change), found(1), found(spec['share'])]


# ---------- question 10: from a report to a letter ----------
def letter(spec):
    def sort(report):
        t = report.lower()
        if any(w in t for w in ('stopped', 'power', 'dark')):
            return 'D' if any(w in t for w in ('said', 'confirmed', 'message', 'receipt')) else 'A'
        return 'I' if any(w in t for w in ('same second', 'same moment', 'same time', 'while')) else 'C'
    letters = [sort(r) for r in spec['reports']]
    far = {'A': 'half done', 'D': 'done and confirmed'}
    helps = {'C': 'a rule in the table, such as CHECK', 'I': 'a lock on the rows until COMMIT', 'D': 'a log on the disk before COMMIT'}
    return letters + [far[letters[i - 1]] for i in spec['stopped']] + [helps[letters[spec['help'] - 1]]]


KINDS = {'A3.3.6/typed': typed, 'A3.3.6/back': back, 'A3.3.6/two': two, 'A3.3.6/log': log, 'A3.3.6/sum': total, 'A3.3.6/jobs': jobs, 'A3.3.6/letter': letter}
