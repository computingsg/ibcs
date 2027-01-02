"""Nobody has six: which rows are counted together, and who is missing from a total. The model of flat A3.3.4.

A query with groups is worked out here twice: SQLite answers it, and plain Python follows it from station to station, so
no number on a page rests on one way of counting. The rows are those of the cards (cards.json, read by picture_cards.py)
and of three small databases: corals.json, cameras.json, lamps.json.

  five(values)                          COUNT(*), COUNT(column), SUM, AVG, MIN and MAX of some values. None is NULL
  groups(rows, *columns)                the rows that are counted together: {value: [rows]}
  beside(left, right, on, keep=False)   each row of the left table beside each partner. keep=True is a LEFT JOIN
  stations(rows, where, by, having)     how many rows or groups are left after FROM, WHERE, GROUP BY and HAVING
  rows(name, table), ask(name, sql)     the rows of a database, and what SQLite answers
  same(name, sql, by_hand)              the answer of SQLite, if plain Python has found the same

    python3 books/code/nobody_has_six.py                                     prints the worked example
    python3 books/code/nobody_has_six.py corals "SELECT reef FROM Frame"     asks one of the databases something
"""
import json
import pathlib
import sqlite3
import sys

CODE = pathlib.Path(__file__).resolve().parent


# ---------- the rows, and SQLite ----------
def data(name):
    return json.loads((CODE / f'{name}.json').read_text(encoding='utf-8'))


def rows(name, table, which='print'):
    """The rows of a table as dictionaries, in the order of the file."""
    d = data(name)
    return [dict(zip(d['cols'][table], r)) for r in d[which][table]]


def database(name, which='print'):
    d = data(name)
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys = ON')
    for create, (table, cols) in zip(d['create'], d['cols'].items()):
        db.execute(create)
        db.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(cols))})", d[which][table])
    db.commit()
    return db


def of_rows(table, cols, lines):
    """A database with one table, for rows that stand in no file."""
    db = sqlite3.connect(':memory:')
    db.execute(f"CREATE TABLE {table} ({', '.join(cols)})")
    db.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(cols))})", lines)
    return db


def ask(name, sql, which='print'):
    """What SQLite answers. name: one of the databases, or an open connection."""
    db = database(name, which) if isinstance(name, str) else name
    return [tuple(r) for r in db.execute(sql)]


def same(name, sql, by_hand, ordered=False, which='print'):
    """The answer of SQLite, if plain Python has found the same rows. Their order counts only where the query asks for one."""
    got, want = ask(name, sql, which), [tuple(r) if isinstance(r, (tuple, list)) else (r,) for r in by_hand]
    alike = got == want if ordered else sorted(got, key=repr) == sorted(want, key=repr)
    if not alike:
        raise AssertionError(f'{sql}\n  SQLite: {got}\n  by hand: {want}')
    return got


# ---------- the stations of a query, by hand ----------
def groups(table, *columns):
    """The rows that are counted together. One column gives its value as the key, two or more give a tuple."""
    out = {}
    for r in table:
        out.setdefault(r[columns[0]] if len(columns) == 1 else tuple(r[c] for c in columns), []).append(r)
    return out


def beside(left, right, on, keep=False):
    """JOIN: each row of the left table beside each partner of the right one. With keep=True a row of the left table that
    has no partner stays too, and the columns of the other table are None: that is LEFT JOIN."""
    a, b = on
    empty = {c: None for c in right[0]}
    out = []
    for l in left:
        partners = [r for r in right if r[b] == l[a]]
        out += [{**l, **r} for r in partners] or ([{**empty, **l}] if keep else [])
    return out


def five(values):
    """What the five functions make of some values. NULL (None) is left out by all of them but COUNT(*)."""
    known = [v for v in values if v is not None]
    return dict(rows=len(values), count=len(known), sum=sum(known) if known else None, avg=sum(known) / len(known) if known else None,
                min=min(known, default=None), max=max(known, default=None))


def stations(table, where, by, having):
    """How many are left after each clause: rows after FROM and WHERE, groups after GROUP BY and HAVING."""
    let_in = [r for r in table if where(r)]
    made = groups(let_in, by)
    left = {k: g for k, g in made.items() if having(g)}
    return dict(FROM=len(table), WHERE=len(let_in), **{'GROUP BY': len(made), 'HAVING': len(left)}), left


if __name__ == '__main__':
    if len(sys.argv) > 2:
        for r in ask(sys.argv[1], sys.argv[2]):
            print('  '.join('NULL' if v is None else str(v) for v in r))
    else:
        for line in ('called', 'collector_id, called'):
            print(f'GROUP BY {line}')
            for r in ask('cards', f'SELECT called, COUNT(*) FROM Collector JOIN Copy ON owner = collector_id GROUP BY {line}'):
                print('  ', *r)
