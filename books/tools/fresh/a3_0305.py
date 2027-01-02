"""The answers to the fresh questions of unit A3.3.5 (site/fresh/a3-0305.js), worked out again.

Nothing here reads the script, which counts rows in lists. Each function gets the spec of a question, puts the tables into
SQLite, makes the views and asks them. So a view is a view here, and a kept answer is a table of its own.
SQLite changes nothing through a view by itself. The triggers of question 3 do what other databases do: a line that goes
through a plain view changes the one row of the table behind it. A view that counts gets no trigger, and is refused."""
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'tools'))
from sql_rows import open_db, rows  # noqa: E402


def tables(*made):
    """A database with these tables: (CREATE TABLE ..., its rows)."""
    con = sqlite3.connect(':memory:', isolation_level=None)
    for create, lines in made:
        con.execute(create)
        if lines:
            con.executemany(f'INSERT INTO {create.split()[2]} VALUES ({", ".join("?" * len(lines[0]))})', lines)
    return con


def one(con, query, *values):
    return con.execute(query, values).fetchone()[0]


def each_alone(con, work):
    """Runs work, and puts everything back afterwards."""
    con.execute('BEGIN')
    try:
        return work()
    finally:
        con.execute('ROLLBACK')


# ---------- question 1: four things happen, and somebody sees only the view ----------
def shows(spec):
    con = tables(('CREATE TABLE Farm (farm_id INTEGER PRIMARY KEY, valley TEXT, milk TEXT)', spec['farms']), ('CREATE TABLE Cheese (cheese_id INTEGER PRIMARY KEY, farm INTEGER, state TEXT)', spec['cheeses']))
    line = 'valley' if spec['sort'] == 'valley' else 'farm_id'
    ripe = "WHERE state = 'ripe'" if spec['sort'] == 'ripe' else ''
    con.execute(f'CREATE VIEW Cellar AS SELECT {line}, COUNT(*) AS cheeses FROM Farm JOIN Cheese ON farm = farm_id {ripe} GROUP BY {line}')
    does = {
        'swap': ['UPDATE Cheese SET farm = :b WHERE cheese_id = :x', 'UPDATE Cheese SET farm = :a WHERE cheese_id = :y'], 'give': ['UPDATE Cheese SET farm = :b WHERE cheese_id = :x'],
        'ripe': ["UPDATE Cheese SET state = 'ripe' WHERE cheese_id = :x"], 'sold': ['DELETE FROM Cheese WHERE cheese_id = :x'], 'new': ['INSERT INTO Cheese VALUES (:x, :a, :state)'],
        'join': ['INSERT INTO Farm VALUES (:a, :valley, :milk)'], 'milk': ['UPDATE Farm SET milk = :milk WHERE farm_id = :a'], 'move': ['UPDATE Farm SET valley = :valley WHERE farm_id = :a']}

    def after(event):
        for statement in does[event['e']]:
            assert con.execute(statement, event).rowcount == 1
        return [str(n) for (n,) in con.execute(f'SELECT cheeses FROM Cellar ORDER BY {line}')]
    return [each_alone(con, lambda e=e: after(e)) for e in spec['events']]


# ---------- question 2: asked anew, and kept ----------
def age(spec):
    con = tables(('CREATE TABLE Place (place INTEGER PRIMARY KEY, state TEXT)', [[i, 'free' if i <= spec['free'] else 'taken'] for i in range(1, spec['places'] + 1)]), ('CREATE TABLE Kept (n INTEGER)', [[-1]]))
    con.execute("CREATE VIEW Free AS SELECT COUNT(*) FROM Place WHERE state = 'free'")
    gate, road, moves, read = [], [], dict(spec['moves']), [0, 0]
    size = one(con, 'SELECT COUNT(*) FROM Place')
    for minute in range(120):
        if minute in moves:
            by = moves[minute]
            old, new = ('free', 'taken') if by < 0 else ('taken', 'free')
            con.execute('UPDATE Place SET state = ? WHERE place IN (SELECT place FROM Place WHERE state = ? LIMIT ?)', (new, old, abs(by)))
        if minute in spec['fresh']:
            con.execute('UPDATE Kept SET n = (SELECT * FROM Free)')
            read[1] += size
        read[0] += size * spec['asks']
        gate.append(one(con, 'SELECT * FROM Free'))
        road.append(one(con, 'SELECT n FROM Kept'))
    return [[str(gate[m]) for m in spec['times']], [str(road[m]) for m in spec['times']], sum(a != b for a, b in zip(gate, road)), *read]


# ---------- question 3: lines that go through a view ----------
def through(spec):
    con = tables(('CREATE TABLE Harp (harp_id INTEGER PRIMARY KEY, note TEXT, state TEXT, days INTEGER)', spec['harps']))
    name = {'waiting': 'Waiting', 'in work': 'InWork', 'ready': 'Ready'}[spec['state']]
    what, called, why = {'COUNT': ('COUNT(*)', 'harps', 'the number is counted'), 'SUM': ('SUM(days)', 'total', 'the number is added up'), 'AVG': ('AVG(days)', 'average', 'the number is an average')}[spec['sum']]
    con.execute(f"CREATE VIEW {name} AS SELECT harp_id, note, state FROM Harp WHERE state = '{spec['state']}'")
    con.execute(f'CREATE VIEW PerNote AS SELECT note, {what} AS {called} FROM Harp GROUP BY note')
    con.execute(f'CREATE TRIGGER changes INSTEAD OF UPDATE ON {name} BEGIN UPDATE Harp SET note = NEW.note, state = NEW.state WHERE harp_id = OLD.harp_id; END')
    con.execute(f'CREATE TRIGGER goes INSTEAD OF DELETE ON {name} BEGIN DELETE FROM Harp WHERE harp_id = OLD.harp_id; END')

    def run(line):
        text = {
            'leave': f"UPDATE {name} SET state = '{line.get('to')}' WHERE harp_id = {line.get('x')}", 'note': f"UPDATE {name} SET note = '{line.get('to')}' WHERE harp_id = {line.get('x')}",
            'del': f"DELETE FROM {name} WHERE harp_id = {line.get('x')}", 'miss': f"DELETE FROM {name} WHERE harp_id = {line.get('x')}", 'many': f"DELETE FROM {name} WHERE note = '{line.get('note')}'",
            'sum': f"UPDATE PerNote SET {called} = {line.get('to')} WHERE note = '{line.get('note')}'"}[line['s']]
        try:
            con.execute(text)
        except sqlite3.OperationalError as e:
            assert 'because it is a view' in str(e)
            return None
        return one(con, 'SELECT COUNT(*) FROM Harp'), one(con, f'SELECT COUNT(*) FROM {name}')
    got = [each_alone(con, lambda x=x: run(x)) for x in spec['lines']]
    assert got.count(None) == 1
    return [got.index(None) + 1, why] + [n for at in spec['ask'] for n in got[at - 1]]


# ---------- question 4: three screens with other columns ----------
def reader(spec):
    con = tables(('CREATE TABLE Patient (ticket INTEGER PRIMARY KEY, initials TEXT, born INTEGER, reason TEXT)', spec['rows']))

    def twice(cols):
        return one(con, f"SELECT COALESCE(SUM(n), 0) FROM (SELECT COUNT(*) AS n FROM Patient GROUP BY {', '.join(cols)} HAVING COUNT(*) > 1)")
    now = [twice(c) for c in spec['screens']]
    con.execute('INSERT INTO Patient VALUES (?, ?, ?, ?)', spec['more'])
    then = [twice(c) for c in spec['screens']]
    out = []
    for cols, a, b in zip(spec['screens'], now, then):
        out += ['no' if a else 'yes', 'no' if b else 'yes', 'no' if 'reason' in cols else 'yes']
    return out + [now[spec['asked']]]


# ---------- question 6: a view for one reader ----------
def job(spec):
    cols, test = spec['cols'], spec['test']
    query = f"SELECT {', '.join(cols)} FROM Maker, Quilt WHERE Maker.maker_id = Quilt.maker_id" + (f' AND ({test})' if test else '')

    def fits(q, m):
        if not test:
            return True
        col, sign, value = test.split(' ', 2)
        mine = getattr(m, col) if col in ('club', 'age') else getattr(q, col)
        value = value.strip("'") if "'" in value else int(value)
        return {'=': mine == value, '>': mine > value if sign == '>' else None, '<': mine < value if sign == '<' else None, '>=': mine >= value if sign == '>=' else None}[sign]

    def by_hand(t):
        makers = {m.maker_id: m for m in t['Maker']}
        return [tuple(getattr(makers[q.maker_id], c) if c in ('club', 'age') else getattr(q, c) for c in cols) for q in t['Quilt'] if fits(q, makers[q.maker_id])]
    con = open_db('quilts', 'print')
    con.execute(f'CREATE VIEW List AS {query}')

    def after(c):
        text = {'quilt': 'INSERT INTO Quilt VALUES (?, ?, ?, ?, ?, ?)', 'maker': 'INSERT INTO Maker VALUES (?, ?, ?)', 'gone': 'DELETE FROM Quilt WHERE quilt_id = ?',
                'set': f"UPDATE Quilt SET {c.get('col')} = ? WHERE quilt_id = ?", 'club': 'UPDATE Maker SET club = ? WHERE maker_id = ?'}[c['c']]
        assert con.execute(text, c['row'] if 'row' in c else [c['id']] if c['c'] == 'gone' else [c['to'], c['id']]).rowcount == 1
        return one(con, 'SELECT COUNT(*) FROM List')
    return [rows('quilts', query, by_hand)] + [each_alone(con, lambda c=c: after(c)) for c in spec['changes']]


# ---------- question 7: one night, six readers ----------
def old(spec):
    con = tables(('CREATE TABLE Mooring (mooring INTEGER PRIMARY KEY, metres INTEGER, state TEXT)', spec['rows']))
    con.execute('CREATE TABLE Night AS SELECT * FROM Mooring')            # the answers of 3 o'clock come from here
    asks = {'one': 'SELECT state FROM {} WHERE mooring = ?', 'count': "SELECT COUNT(*) FROM {} WHERE state = 'free' AND ? = 0", 'first': "SELECT MIN(mooring) FROM {} WHERE state = 'free' AND metres >= ?",
            'long': "SELECT COUNT(*) || ' ' || MAX(metres) FROM {} WHERE metres > 10 AND ? = 0"}
    out, moves = [], sorted(spec['moves'])
    for sort, at, k in spec['readers']:                                    # they ask in the order of the day
        while moves and moves[0][0] < at:
            _, mooring, state = moves.pop(0)
            assert con.execute('UPDATE Mooring SET state = ? WHERE mooring = ? AND state <> ?', (state, mooring, state)).rowcount == 1
        if sort == 'past':                                                  # last month and last year are over
            out.append('right')
            continue
        kept, real = (one(con, asks[sort].format(t), k) for t in ('Night', 'Mooring'))
        assert kept is not None and real is not None
        out.append('right' if kept == real else 'wrong')
    return out


KINDS = {'A3.3.5/shows': shows, 'A3.3.5/age': age, 'A3.3.5/through': through,
         'A3.3.5/reader': reader, 'A3.3.5/job': job, 'A3.3.5/old': old}
