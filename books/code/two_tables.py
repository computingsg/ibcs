"""Two tables side by side, and rows in heaps: what JOIN ... ON and GROUP BY do, in plain Python (flat A3.3.2).

  beside(left, right, on)    every row of one table beside every row of the other. on=('owner', 'collector_id') keeps the
                             pairs in which these two columns hold the same value, on=None keeps them all
  heaps(rows, column)        the rows in heaps, one heap for each value of the column
  table(name, t)             the rows of a table of another small database, code/<name>.json, as dictionaries
  small(name)                the same database in SQLite, with its foreign keys switched on
  agree(sql, by_hand)        the rows of a query, if plain Python has found the same ones

The rows of the cards come from picture_cards.py. "second" is another set of rows, as there.

    python3 books/code/two_tables.py                 prints every copy beside its card
    python3 books/code/two_tables.py Copy Want       prints two tables side by side without ON: every row beside every row
"""
import json
import pathlib
import sqlite3
import sys

import picture_cards as pc

here = pathlib.Path(__file__).parent


def beside(left, right, on=None):
    """The pairs of rows (a, b), row by row of the left table, as a nested loop finds them."""
    return [(a, b) for a in left for b in right if on is None or a[on[0]] == b[on[1]]]


def heaps(rows, column):
    """The rows in heaps, by the value of a column. A value that no row has gets no heap."""
    out = {}
    for r in rows:
        out.setdefault(r[column], []).append(r)
    return dict(sorted(out.items()))


def read(name):
    return json.loads((here / f'{name}.json').read_text(encoding='utf-8'))


def table(name, t, which='print'):
    d = read(name)
    return [dict(zip(d['cols'][t], r)) for r in d[which][t]]


def small(name, which='print'):
    d = read(name)
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys = ON')
    for statement in d['create']:
        db.execute(statement)
    for t, cols in d['cols'].items():
        db.executemany(f"INSERT INTO {t} VALUES ({', '.join('?' * len(cols))})", d[which][t])
    db.commit()
    return db


def agree(sql, by_hand, name=None, ordered=False, which='print'):
    """A query of the cards, or of the small database with this name: the rows that SQLite and plain Python both find."""
    return pc.same(sql, by_hand, ordered=ordered, which=which, db=small(name, which) if name else None)


def check():
    """The loop and the heaps agree with SQL on both sets of rows, with ON and without it."""
    for which in ('print', 'second'):
        t = {name: pc.rows(name, which) for name in pc.TABLES}
        for a, b, on in (('Copy', 'Collector', ('owner', 'collector_id')), ('Copy', 'Card', ('card_no', 'card_no')), ('Want', 'Card', ('card_no', 'card_no'))):
            agree(f'SELECT * FROM {a} JOIN {b} ON {a}.{on[0]} = {b}.{on[1]}', [(*x.values(), *y.values()) for x, y in beside(t[a], t[b], on)], which=which)
            agree(f'SELECT * FROM {a} JOIN {b}', [(*x.values(), *y.values()) for x, y in beside(t[a], t[b])], which=which)
        agree('SELECT state, COUNT(*) FROM Copy GROUP BY state', [(k, len(v)) for k, v in heaps(t['Copy'], 'state').items()], which=which)


if __name__ == '__main__':
    check()
    names = sys.argv[1:3]
    pairs = beside(pc.rows(names[0]), pc.rows(names[1])) if len(names) == 2 else beside(pc.rows('Copy'), pc.rows('Card'), ('card_no', 'card_no'))
    for a, b in pairs:
        print(*a.values(), '|', *b.values(), sep='  ')
    print(len(pairs), 'rows')
