"""The answers to the fresh questions of unit A3.3.3 (site/fresh/a3-0303.js), worked out again.

Nothing here reads the script, which counts rows in lists. Each function gets the spec of a question, puts the tables into
SQLite and sends the statements, one at a time and with the foreign keys on. So SQLite says how many rows a statement meets,
which one it turns down, and what the tables hold afterwards. For a typed statement, tables() also does the change by hand."""
import itertools
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'tools'))
from sql_rows import database, tables  # noqa: E402


def made(*lists):
    """A database with these tables: (name, its columns, its rows, and the table that the last column points to, if any)."""
    con = sqlite3.connect(':memory:', isolation_level=None)
    con.execute('PRAGMA foreign_keys = ON')
    for name, cols, rows, *parent in lists:
        kinds = [f'{c} {"TEXT" if rows and isinstance(rows[0][i], str) else "INTEGER"}{" PRIMARY KEY" if i == 0 else " NOT NULL"}' for i, c in enumerate(cols)]
        if parent:
            kinds.append(f'FOREIGN KEY ({cols[-1]}) REFERENCES {parent[0]}({cols[-1]})')
        con.execute(f'CREATE TABLE {name} ({", ".join(kinds)})')
        con.executemany(f'INSERT INTO {name} VALUES ({", ".join("?" * len(cols))})', rows)
    return con


def holds(con, name):
    return [list(r) for r in con.execute(f'SELECT * FROM {name} ORDER BY 1')]


def text(v):
    return f"'{v}'" if isinstance(v, str) else str(v)


# ---------- question 1: three statements, each on its own ----------
def meets(spec):
    name, out = spec['table'], []
    for statement in spec['sql']:
        con = made((name, spec['cols'], spec['rows']))
        try:
            met = con.execute(statement).rowcount
        except sqlite3.OperationalError as e:
            assert 'syntax error' in str(e), e
            met = None
        out.append((met, holds(con, name)))
    (one, after), (_, rest), (three, _) = out
    return [one, sum(a != b for a, b in zip(spec['rows'], after)), len(rest), 'an error' if three is None else 'no error', three or 0]


# ---------- question 2: a line that meets too many rows ----------
def row(spec):
    name, cols, col, key = spec['table'], spec['cols'], spec['col'], spec['cols'][0]
    assert spec['rows'] == database(spec['db'])['print'][name]
    value = f'{col} + {spec["v"]}' if spec['sort'] == 'plus' else text(spec['v'])
    gecko, right = (f'UPDATE {name} SET {col} = {value} WHERE {line}' for line in (f'{spec["by"]} = {text(spec["is"])}', f'{key} = {spec["key"]}'))

    def after(statement, rows):
        con = made((name, cols, rows))
        return con.execute(statement).rowcount, holds(con, name)
    met, now = after(gecko, spec['rows'])
    wrong = [a[0] for a, b in zip(now, after(right, spec['rows'])[1]) if a != b]
    # another old table, in which a wrong row said something else. If it ends the same, nobody can tell the two apart
    i = cols.index(col)
    other = [r[:i] + ['?' if isinstance(r[i], str) else r[i] + 1] + r[i + 1:] if r[0] == wrong[0] else r for r in spec['rows']]

    def by_hand(t):
        t[name] = [r._replace(**{col: getattr(r, col) + spec['v'] if spec['sort'] == 'plus' else spec['v']}) if r[0] == spec['key'] else r for r in t[name]]
    return [met, {'set': [str(n) for n in wrong]}, 'no' if after(gecko, other)[1] == now else 'yes', tables(spec['db'], right, by_hand)]


# ---------- question 4: one statement, sent again and again ----------
def again(spec):
    con, met, said = made((spec['table'], spec['cols'], spec['rows'])), [], []
    while not met or met[-1]:
        met.append(con.execute(spec['sql']).rowcount)
        said.append([str(r[1]) for r in holds(con, spec['table'])])
    return [said[0], said[1], met[2], len(met)]


# ---------- question 5: two pictures, and the statements between them ----------
def three(spec):
    name, cols, key = spec['table'], spec['cols'], spec['cols'][0]
    assert spec['rows'] == database(spec['db'])['print'][name]
    old, new = ({r[0]: r for r in rows} for rows in (spec['rows'], spec['after']))
    (gone,), (came,), (other,) = set(old) - set(new), set(new) - set(old), [k for k in old if k in new and old[k] != new[k]]
    cells = {c: new[other][i] for i, c in enumerate(cols) if new[other][i] != old[other][i]}
    take, put, change = f'DELETE FROM {name} WHERE {key} = {gone}', f'INSERT INTO {name} VALUES ({", ".join(map(text, new[came]))})', f'UPDATE {name} SET {", ".join(f"{c} = {text(v)}" for c, v in cells.items())} WHERE {key} = {other}'
    con = made((name, cols, spec['rows']))
    for statement in (take, put, change):
        assert con.execute(statement).rowcount == 1
    assert holds(con, name) == sorted(spec['after'])

    def without(t):
        t[name] = [r for r in t[name] if r[0] != gone]

    def one_more(t):
        t[name].append(type(t[name][0])(*new[came]))

    def other_cells(t):
        t[name] = [r._replace(**cells) if r[0] == other else r for r in t[name]]
    return [gone, came, other, tables(spec['db'], take, without), tables(spec['db'], put, one_more), tables(spec['db'], change, other_cells)]


# ---------- question 6: three statements and the foreign keys ----------
def order(spec):
    (p, pc, pr), *kids = spec['tables']

    def works(numbers):
        con = made((p, pc, pr), *((n, c, r, p) for n, c, r in kids))
        try:
            for i in numbers:
                con.execute(spec['sql'][i - 1])
        except sqlite3.IntegrityError as e:
            assert 'FOREIGN KEY' in str(e), e
            return None
        return [holds(con, t[0]) for t in spec['tables']]
    ends = {o: works(o) for o in itertools.permutations((1, 2, 3))}
    good = [e for e in ends.values() if e]
    assert all(e == good[0] for e in good), 'two orders work and end with other tables'
    return ['works' if ends[tuple(o)] else 'fails' for o in spec['orders']] + [len(good)] + [len(rows) for rows in good[0]]


# ---------- question 8: a table, and the index beside it ----------
def index(spec):
    name, (key, col, _) = spec['table'], spec['cols']
    con, out = made((name, spec['cols'], spec['rows'])), []

    def lines():
        return con.execute(f'SELECT {col}, {key} FROM {name} ORDER BY {col}').fetchall()
    for statement in spec['sql']:
        before = lines()
        con.execute(statement)
        out.append('stays' if lines() == before else 'changes')
    return out + [[str(v) for v, _ in lines()], [str(k) for _, k in lines()]]


# ---------- question 10: a mistake in a row, or something new ----------
def fact(spec):
    p, c, key, col = spec['p'], spec['c'], spec['pc'][0], spec['pc'][-1]
    rows = database(spec['db'])['print']
    assert spec['prow'] == rows[p] and spec['crow'] == rows[c]
    con = made((p, spec['pc'], spec['prow']), (c, spec['cc'], spec['crow'], p))
    change = f'UPDATE {p} SET {col} = {text(spec["to"])} WHERE {key} = {spec["key"]}'

    def shows():
        return [con.execute(f'SELECT {col} FROM {c} JOIN {p} USING ({key}) WHERE {spec["cc"][0]} = ?', (n,)).fetchone()[0] for n in spec['ask']]
    before = shows()
    con.execute(change)
    after = shows()
    true_then = spec['to'] if spec['news'] == 'wrong' else before[0]       # what was true on the day of the first one
    put = f'INSERT INTO {p} VALUES ({", ".join(map(text, spec["row"]))})'

    def by_hand(t):
        if after[0] == true_then:
            t[p] = [r._replace(**{col: spec['to']}) if r[0] == spec['key'] else r for r in t[p]]
        else:
            t[p].append(type(t[p][0])(*spec['row']))
    return after + (['yes', 'a mistake'] if after[0] == true_then else ['no', 'a new fact']) + [tables(spec['db'], change if after[0] == true_then else put, by_hand)]


KINDS = {'A3.3.3/meets': meets, 'A3.3.3/row': row, 'A3.3.3/again': again, 'A3.3.3/three': three, 'A3.3.3/order': order, 'A3.3.3/list': index, 'A3.3.3/fact': fact}
