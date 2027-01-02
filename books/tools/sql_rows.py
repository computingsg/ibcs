"""The second answer to a fresh question whose answer is typed SQL (K.SQL of site/fresh.js). For tools/fresh/<flat>.py.

    from sql_rows import rows
    def spares(spec):
        query = f"SELECT owner, card_no, COUNT(*) FROM Copy GROUP BY owner, card_no HAVING COUNT(*) >= {spec['n']}"
        def count(t):                                       # t['Copy'] is a list of rows: r.owner, r.card_no, r.state
            pairs = collections.Counter((r.owner, r.card_no) for r in t['Copy'])
            return [(*pair, n) for pair, n in pairs.items() if n >= spec['n']]
        return [rows('cards', query, count)]

The query is written here once more, from the spec and not from the page's model, and run by Python's own SQLite. count gives the
same rows without any SQL. The two must agree on both sets of rows, and tools/check-site.js compares them with what the page's
model gives. For a change (INSERT, UPDATE, DELETE) use tables(): count then changes the lists of t in place and returns nothing.
"""
import collections
import functools
import json
import pathlib
import sqlite3

books = pathlib.Path(__file__).resolve().parents[1]


@functools.lru_cache(maxsize=None)
def database(name):
    return json.loads((books / 'site/data' / f'db-{name}.json').read_text(encoding='utf-8'))


def open_db(name, which):
    d, con = database(name), sqlite3.connect(':memory:', isolation_level=None)
    con.execute('PRAGMA foreign_keys = ON')
    for statement in d['create']:
        con.execute(statement)
    for table in d['cols']:
        for row in d[which][table]:
            con.execute(f'INSERT INTO {table} VALUES ({", ".join("?" * len(row))})', row)
    return con


def plain(name, which):
    """The rows as Python has them: a list for each table, and each row with its columns by name."""
    d = database(name)
    return {t: [collections.namedtuple(t, cols)(*r) for r in d[which][t]] for t, cols in d['cols'].items()}


def same(a, b):
    """The same rows, each as often, in any order. A sum of two numbers may differ in its last places."""
    tidy = lambda rows: collections.Counter(tuple(round(x, 2) if isinstance(x, float) else x for x in r) for r in rows)
    return tidy(a) == tidy(b)


def rows(name, query, count, order=None):
    """What the query shows on both sets of rows. order: the columns, counted from 0, whose order the question asks for."""
    out = {}
    for which in ('print', 'second'):
        con = open_db(name, which)
        got, mine = con.execute(query).fetchall(), [tuple(r) for r in count(plain(name, which))]
        con.close()
        assert same(got, mine), f'{which}: SQL gives {got}, and without SQL it is {mine}'
        if order is not None:
            assert [[r[i] for i in order] for r in got] == [[r[i] for i in order] for r in mine], f'{which}: the rows come in another order'
        out[which] = [list(r) for r in got]
    return {'sql': out, 'order': order}


def tables(name, statements, change):
    """What all tables hold after the statements (one string, or a list), on both sets of rows."""
    out = {}
    for which in ('print', 'second'):
        con, t = open_db(name, which), plain(name, which)
        for s in [statements] if isinstance(statements, str) else statements:
            con.execute(s)
        change(t)
        out[which] = {}
        for table in database(name)['cols']:
            got = con.execute(f'SELECT * FROM {table}').fetchall()
            assert same(got, t[table]), f'{which}, {table}: SQL leaves {got}, and without SQL it is {t[table]}'
            out[which][table] = [list(r) for r in got]
        con.close()
    return {'sql': out, 'order': None}
