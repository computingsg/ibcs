"""Changes to a table, sent once to SQLite and once worked out by hand (flat A3.3.3).

INSERT, UPDATE and DELETE give no rows back, only how many rows they met. send() runs a change in SQLite, and the same
change as a plain Python function has to leave the same tables behind, or the build stops. So no number on a page rests on
one way of counting.

  fresh(name, which)       a database with its foreign keys switched on: 'cards', or another file code/<name>.json
  table(db, name)          all rows of a table
  send(db, sql, by_hand)   runs a change and gives (rows met, rows that look different afterwards)
                           by_hand: {'Copy': function} with row -> new row, or None when the row goes, or a list: rows that come in
  index(rows, column, at)  an index: the values of one column in order, and beside each one the place of its row
  first_of(list, value)    looks for the first entry with a value by halving, and says how many entries it looked at
  most_looks(n)            the most that it ever needs in a list of n
  written(rows, indexes)   places that are written for so many new rows: the table itself, and each index

Every change of the flat starts again from the rows at noon, so each one gets a fresh database.

    python3 books/code/change_rows.py      sends the changes of the worked example and prints what the database answers
"""
import json
import pathlib
import sqlite3
from collections import Counter

HERE = pathlib.Path(__file__).parent


def read(name):
    d = json.loads((HERE / f'{name}.json').read_text(encoding='utf-8'))
    base = read(d['from']) if 'from' in d else {'create': [], 'cols': {}, 'print': {}, 'second': {}}
    cols = {**base['cols'], **d.get('cols', {})}
    return {'create': base['create'] + d.get('create', []), 'cols': cols,
            **{w: {t: base[w].get(t, []) + d.get(w, {}).get(t, []) for t in cols} for w in ('print', 'second')}}


def fresh(name='cards', which='print', keys=True):
    d, db = read(name), sqlite3.connect(':memory:')
    db.execute(f'PRAGMA foreign_keys = {"ON" if keys else "OFF"}')
    for create in d['create']:
        db.execute(create)
    for t in d['cols']:
        db.executemany(f"INSERT INTO {t} VALUES ({', '.join('?' * len(d['cols'][t]))})", d[which][t])
    db.commit()
    return db


def names(db):
    return [n for (n,) in db.execute("SELECT name FROM sqlite_master WHERE type = 'table'")]


def table(db, name):
    return [tuple(r) for r in db.execute(f'SELECT * FROM {name}')]


def columns(db, name):
    return [c[1] for c in db.execute(f'PRAGMA table_info({name})')]


def send(db, sql, by_hand):
    """One change. Every table that by_hand does not name has to stay as it was."""
    before = {t: table(db, t) for t in names(db)}
    met = db.execute(sql).rowcount
    different = hand_met = 0
    for t, rows in before.items():
        rule, cols = by_hand.get(t), columns(db, t)
        if rule is None:
            want = rows
        elif isinstance(rule, list):
            want, hand_met, different = rows + [tuple(r) for r in rule], hand_met + len(rule), different + len(rule)
        else:
            want = []
            for r in rows:
                new = rule(dict(zip(cols, r)))      # False: the change does not meet this row
                if new is False:
                    want.append(r)
                    continue
                hand_met += 1
                if new is None:
                    different += 1
                    continue
                new = tuple(new[c] for c in cols)
                different += new != r
                want.append(new)
        got = table(db, t)
        assert Counter(got) == Counter(want), f'{sql}\n  {t} in SQLite: {got}\n  by hand: {want}'
    assert met == hand_met, f'{sql}\n  SQLite met {met} rows, by hand it is {hand_met}'
    return met, different


# ---------- the second list ----------
def index(rows, column, at):
    return sorted((r[column], r[at]) for r in rows)


def first_of(entries, value):
    """Halving until the first entry with this value is found. Gives (its place, entries looked at)."""
    low, high, looks = 0, len(entries), 0
    while low < high:
        middle = (low + high) // 2
        looks += 1
        if entries[middle] < value:
            low = middle + 1
        else:
            high = middle
    return low, looks


def most_looks(n):
    return max(first_of(range(n), v)[1] for v in range(n))


def written(rows, indexes):
    """Counted one by one: each new row goes into the table, and an entry for it into every index."""
    places = 0
    for _ in range(rows):
        places += 1
        for _ in range(indexes):
            places += 1
    return places


if __name__ == '__main__':
    db = fresh()
    print('at noon            ', table(db, 'Copy')[9])
    print('one row            ', send(db, 'UPDATE Copy SET owner = 6 WHERE copy_id = 110', {'Copy': lambda r: {**r, 'owner': 6} if r['copy_id'] == 110 else False}), table(db, 'Copy')[9])
    print('without the line   ', send(fresh(), 'UPDATE Copy SET owner = 6', {'Copy': lambda r: {**r, 'owner': 6}}))
    print('a list of 1,000    ', most_looks(1000), 'looks by halving')
