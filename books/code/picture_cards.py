"""The picture cards of Blk 3: which cards there are, who has a copy, and who wants one.

An estate turns fifty and prints picture cards of things that everybody there knows. Every home finds five in its
letterbox, and on Saturdays people swap them. The rows are in cards.json, as they stand on the second Saturday at noon,
before anybody swaps. People are called Uncle, Auntie or Kakak, as everybody calls them, and nobody gives a name.

This file reads the rows in two ways: as plain lists, and as a database, built by SQLite in memory with its foreign keys
switched on. The build asks a question once in SQL and once in plain Python, so no number on a page rests on one way of
counting: same() stops when the two do not agree.

  rows(table)              the rows as dictionaries, in the order of the file
  database()               a fresh copy of the five tables in SQLite. Nothing that is done to it changes the file
  run(sql)                 the rows that a query gives, as a list
  same(sql, by_hand)       the same, and it stops if plain Python has counted something else
  one_sheet()              everything about each copy in one wide table, as on the first Saturday
  evening()                the book of one evening of swaps, one line for each copy that changed hands
  take_apart(), put_together()    that book in tables of its own, and back again
  arrows(), rings()        who wants a card that somebody else has, and who could swap in a ring

"second" is another set of rows. The site tries a typed query on both, because a query should work tomorrow as well.

    python3 books/code/picture_cards.py                            prints the tables
    python3 books/code/picture_cards.py "SELECT title FROM Card"   asks them something
"""
import json
import os
import sqlite3
import sys
from collections import Counter
from itertools import permutations, product

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cards.json'), encoding='utf-8') as f:
    DATA = json.load(f)
TABLES = tuple(DATA['cols'])            # Series, Card, Collector, Copy, Want
ADDED = ('border', 'print_run')         # what a card looks like, and how many of it were printed


# ---------- reading and asking ----------
def columns(table):
    return tuple(DATA['cols'][table])


def rows(table, which='print'):
    return [dict(zip(DATA['cols'][table], r)) for r in DATA[which][table]]


def find(table, which='print', **wanted):
    """The rows in which every named column has the wanted value: find('Copy', owner=1)."""
    return [r for r in rows(table, which) if all(r[k] == v for k, v in wanted.items())]


def database(which='print', only=TABLES):
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys = ON')
    for table, create in zip(TABLES, DATA['create']):
        db.execute(create)
        if table in only:
            db.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(columns(table)))})", DATA[which][table])
    db.commit()
    return db


def run(sql, which='print', db=None):
    """The rows of a query as tuples. A change gives no rows: pass a database of your own and look at it afterwards."""
    return [tuple(r) for r in (db or database(which)).execute(sql)]


def heads(sql, which='print'):
    """The names of the columns that a query gives."""
    return [d[0] for d in database(which).execute(sql).description]


def same(sql, by_hand, ordered=False, which='print', db=None):
    """The rows of a query, if plain Python has found the same ones. Their order counts only when the query asks for one."""
    got, want = run(sql, which, db), [tuple(r) if isinstance(r, (tuple, list)) else (r,) for r in by_hand]
    alike = got == want if ordered else Counter(got) == Counter(want)
    if not alike:
        raise AssertionError(f'{sql}\n  SQLite: {got}\n  by hand: {want}')
    return got


# ---------- one wide sheet, or tables that point at each other ----------
SHEET = ('copy_id', 'card_no', 'title', 'series', 'border', 'called', 'block', 'state')


def one_sheet(which='print'):
    """One row for each copy, with everything that is known about its card and its owner."""
    card = {c['card_no']: c for c in rows('Card', which)}
    series = {s['series']: s for s in rows('Series', which)}
    person = {p['collector_id']: p for p in rows('Collector', which)}
    out = []
    for c in rows('Copy', which):
        all_of_it = {**c, **card[c['card_no']], **series[card[c['card_no']]['series']], **person[c['owner']]}
        out.append({k: all_of_it[k] for k in SHEET})
    return out


def cells(table):
    """How many cells a list of rows fills."""
    return sum(len(r) for r in table)


def four_tables(which='print', without=('print_run',)):
    """Series, Card, Collector and Copy, without the columns that the sheet does not have."""
    return {t: [{k: v for k, v in r.items() if k not in without} for r in rows(t, which)] for t in ('Series', 'Card', 'Collector', 'Copy')}


def cells_for(copies, which='print'):
    """For so many copies of the same cards and people: the cells of the one sheet, and those of the four tables."""
    t = four_tables(which)
    return copies * len(SHEET), cells(t['Series']) + cells(t['Card']) + cells(t['Collector']) + copies * len(columns('Copy'))


# ---------- who has what ----------
def count_by(table, column, which='print', every=()):
    """How many rows have each value of a column. every: values that are named even when no row has them."""
    n = Counter(r[column] for r in rows(table, which))
    return {k: n[k] for k in sorted({*n, *every})}


def people(which='print'):
    return [p['collector_id'] for p in rows('Collector', which)]


def holders(card_no, which='print'):
    """The numbers of the people who have a copy of a card, each once."""
    return sorted({c['owner'] for c in rows('Copy', which) if c['card_no'] == card_no})


def called(collector_id, which='print'):
    return find('Collector', which, collector_id=collector_id)[0]['called']


def joined(which='print', on=True):
    """Every copy beside its card. With on=False every copy beside every card, as a join without ON does it."""
    return [(a, b) for a, b in product(rows('Copy', which), rows('Card', which)) if not on or a['card_no'] == b['card_no']]


def looks(n):
    """How many places of a sorted list of n a search looks at, at most, when it cuts the list in half each time."""
    steps = 0
    while n:
        n //= 2
        steps += 1
    return steps


# ---------- one evening at the table ----------
# swap, time, table, the copy that changed hands, from whom, to whom. Each swap moves two copies.
EVENING = (
    (1, '19:05', 'T1', 102, 1, 2), (1, '19:05', 'T1', 105, 2, 1),
    (2, '19:20', 'T2', 112, 5, 4), (2, '19:20', 'T2', 114, 4, 5),
    (3, '19:40', 'T1', 104, 1, 3), (3, '19:40', 'T1', 110, 3, 1))
LOG = ('swap', 'time', 'place', 'copy_id', 'card_no', 'title', 'series', 'border', 'from_id', 'from_called', 'from_block', 'to_id', 'to_called', 'to_block')


def evening(which='print'):
    """The book of the evening as one wide table: one line for each copy that changed hands."""
    sheet = {r['copy_id']: r for r in one_sheet(which)}
    person = {p['collector_id']: p for p in rows('Collector', which)}
    out = []
    for swap, time, place, copy, a, b in EVENING:
        c = sheet[copy]
        out.append(dict(zip(LOG, (swap, time, place, copy, c['card_no'], c['title'], c['series'], c['border'],
                                  a, person[a]['called'], person[a]['block'], b, person[b]['called'], person[b]['block']))))
    return out


def owners_after(which='print'):
    """Who has each copy after the evening. Each step checks that the giver really had the copy."""
    owner = {c['copy_id']: c['owner'] for c in rows('Copy', which)}
    for swap, time, place, copy, a, b in EVENING:
        assert owner[copy] == a, f'swap {swap}: {a} does not have copy {copy}'
        owner[copy] = b
    return owner


def part(table, names):
    """Some columns of a table, and every row once."""
    return sorted({tuple(r[n] for n in names) for r in table})


def take_apart(log):
    """The wide book as six tables in which each fact stands once."""
    p = {(r['from_id'], r['from_called'], r['from_block']) for r in log} | {(r['to_id'], r['to_called'], r['to_block']) for r in log}
    return {
        'Swap': part(log, ('swap', 'time', 'place')),
        'Moved': part(log, ('swap', 'copy_id', 'from_id', 'to_id')),
        'Copy': part(log, ('copy_id', 'card_no')),
        'Card': part(log, ('card_no', 'title', 'series')),
        'Series': part(log, ('series', 'border')),
        'Collector': sorted(p),
    }


def put_together(t):
    """The six tables joined again, each row beside the rows that it points at."""
    out = []
    for swap, time, place in t['Swap']:
        for s, copy, a, b in t['Moved']:
            for c, card in t['Copy']:
                for k, title, series in t['Card']:
                    for se, border in t['Series']:
                        for p, p_called, p_block in t['Collector']:
                            for q, q_called, q_block in t['Collector']:
                                if (s, c, k, se, p, q) == (swap, copy, card, series, a, b):
                                    out.append((swap, time, place, copy, card, title, series, border, a, p_called, p_block, b, q_called, q_block))
    return sorted(out)


# ---------- who could swap with whom ----------
def arrows(which='print'):
    """(a, b): a wants a card that b has."""
    has = {p: {c['card_no'] for c in rows('Copy', which) if c['owner'] == p} for p in people(which)}
    wants = {p: {w['card_no'] for w in rows('Want', which) if w['collector_id'] == p} for p in people(which)}
    return {(a, b) for a in has for b in has if a != b and wants[a] & has[b]}


def rings(n, which='print'):
    """Rings of n people in which everybody wants a card of the next one. A ring is written from its lowest number on."""
    go = arrows(which)
    found = set()
    for r in permutations(people(which), n):
        if r[0] == min(r) and all((r[i], r[(i + 1) % n]) in go for i in range(n)):
            found.add(r)
    return sorted(found)


# ---------- copies on several machines ----------
def spread(machines, key=lambda c: c['copy_id'], which='print'):
    """On which machine each copy lies, when the remainder of a number says it."""
    return {c['copy_id']: key(c) % machines for c in rows('Copy', which)}


def check():
    """The rows are whole, the database takes them, and it turns down what would break them."""
    for which in ('print', 'second'):
        db = database(which)
        assert not db.execute('PRAGMA foreign_key_check').fetchall(), which
        for t in TABLES:
            same(f'SELECT * FROM {t}', [tuple(r.values()) for r in rows(t, which)], which=which)
            assert heads(f'SELECT * FROM {t}', which) == list(columns(t))
        assert all(s['border'] for s in rows('Series', which)) and len({s['border'] for s in rows('Series', which)}) == len(rows('Series', which))
        assert len(joined(which)) == len(rows('Copy', which))
    # the second set holds every series and every person of the first one, and more of each table
    for t in TABLES:
        assert len(DATA['second'][t]) > len(DATA['print'][t]), t
    for p in rows('Collector'):
        assert p in rows('Collector', 'second')
    for bad in ("INSERT INTO Copy VALUES (900, '999', 1, 'new')", "INSERT INTO Copy VALUES (900, '007', 99, 'new')", "INSERT INTO Copy VALUES (900, '007', 1, 'torn')",
                "INSERT INTO Card VALUES ('007', 'Another', 'Food', 5)", "INSERT INTO Want VALUES (1, '019')", "DELETE FROM Card WHERE card_no = '007'"):
        try:
            database().execute(bad)
        except sqlite3.IntegrityError:
            continue
        raise AssertionError('the database let this in: ' + bad)
    log = evening()
    owners_after()
    assert all(len(r) == len(LOG) for r in log)
    assert put_together(take_apart(log)) == sorted(tuple(r.values()) for r in log)
    assert all((a, b) in arrows() for ring in rings(3) for a, b in zip(ring, ring[1:] + ring[:1]))


check()


def show(names, table):
    """A table as text, its columns as wide as their longest cell."""
    table = [['' if v is None else str(v) for v in r] for r in table]
    wide = [max(len(r[i]) for r in [list(names)] + table) for i in range(len(names))]
    for r in [list(names), ['-' * w for w in wide]] + table:
        print('  ' + '  '.join(v.ljust(w) for v, w in zip(r, wide)).rstrip())


if __name__ == '__main__':
    asked = ' '.join(sys.argv[1:]).strip()
    if asked:
        show(heads(asked), run(asked))
    else:
        for t in TABLES:
            print(t)
            show(columns(t), DATA['print'][t])
            print()
