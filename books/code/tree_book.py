"""The book of trees: an estate where every tree has a number, and the three tables that hold its visits.
The model of the problem set of A3.1, the mixed review of the whole of Blk 3. The estate, its trees and all numbers are our
own. The names of the kinds are real.

The rows stand in trees.json. A question is asked twice, once by SQLite and once by plain Python, so no number on the page
rests on one way of counting.

  rows('Tree')               the rows of a table as dictionaries. 'second' gives the other rows, on which the site tries a typed answer
  database()                 a fresh copy of the three tables in SQLite, with its foreign keys on
  same(sql, by_hand)         the rows of a query, and it stops if plain Python has found something else
  tried(db, sql)             how many rows a statement touches, or the words with which the database turns it down
  sheet()                    the old sheet: a line for each visit, with all about the tree written out again
  line_by_line(before, more) what is left after each line of a query that counts the older trees by kind
  last_visits()              the day of the last visit to each tree, or None
  Town                       four towns on four machines, and two ways to share the rows

This file states no answer. Run it by itself for its tests."""
import json
import os
import sqlite3
from collections import Counter

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trees.json'), encoding='utf-8') as f:
    DATA = json.load(f)
TABLES = tuple(DATA['cols'])            # Kind, Tree, Visit


# ---------- reading and asking ----------
def rows(table, which='print'):
    return [dict(zip(DATA['cols'][table], r)) for r in DATA[which][table]]


def database(which='print', create=None, only=TABLES):
    """The three tables. create: other words for one of them, as {'Visit': 'CREATE TABLE ...'}. only: the tables that get their rows."""
    db = sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys = ON')
    for table, words in zip(TABLES, DATA['create']):
        db.execute((create or {}).get(table, words))
        if table in only:
            for r in DATA[which][table]:
                db.execute(f"INSERT INTO {table} VALUES ({', '.join('?' * len(r))})", r)
    return db


def run(sql, which='print', db=None):
    return [tuple(r) for r in (db or database(which)).execute(sql)]


def same(sql, by_hand, ordered=False, which='print', db=None):
    """The rows of a query, if plain Python has found the same ones. Their order counts only when the query asks for one."""
    got, want = run(sql, which, db), [tuple(r) if isinstance(r, (tuple, list)) else (r,) for r in by_hand]
    if (got != want) if ordered else (Counter(got) != Counter(want)):
        raise AssertionError(f'{sql}\n  SQLite: {got}\n  by hand: {want}')
    return got


def tried(db, sql):
    """A change: the number of rows that it touches, or the words with which the database turns it down."""
    try:
        return db.execute(sql).rowcount
    except sqlite3.Error as e:
        return str(e)


# ---------- the old sheet ----------
def sheet(which='print'):
    """One line for each visit, with the tree and its kind written out again every time."""
    kind, tree = {k['kind_id']: k for k in rows('Kind', which)}, {t['tree_id']: t for t in rows('Tree', which)}
    lines = [{**tree[v['tree_id']], **kind[tree[v['tree_id']]['kind_id']], **v} for v in rows('Visit', which)]
    return [{k: x for k, x in line.items() if k != 'kind_id'} for line in lines]           # the sheet knows no numbers of kinds


# ---------- a query, line by line ----------
def line_by_line(before, more=1, which='print'):
    """FROM and ON, WHERE planted < before, GROUP BY the kind, HAVING COUNT(*) > more: the rows, the rows, the groups, and what is shown."""
    kind = {k['kind_id']: k['common'] for k in rows('Kind', which)}
    joined = [(kind[t['kind_id']], t['planted']) for t in rows('Tree', which)]
    older = [name for name, planted in joined if planted < before]
    groups = Counter(older)
    return len(joined), len(older), len(groups), sorted((k, n) for k, n in groups.items() if n > more)


def last_visits(which='print'):
    days = {t['tree_id']: None for t in rows('Tree', which)}
    for v in rows('Visit', which):
        days[v['tree_id']] = max(days[v['tree_id']] or '', v['visited_on'])
    return days


# ---------- four towns, four machines ----------
class Town:
    """Towns far apart, each with its trees in a square grid. The numbers run on from street to street and from town to town."""
    def __init__(self, towns=4, side=20, apart=25):
        self.towns, self.apart = towns, apart
        places = [(town, x * apart, y * apart) for town in range(towns) for y in range(side) for x in range(side)]
        self.trees = list(enumerate(places, 1))
        self.middle = (side - 1) * apart / 2

    def near(self, town, reach):
        """The numbers of the trees that stand within so many metres of the middle of a town."""
        return [n for n, (t, x, y) in self.trees if t == town and (x - self.middle) ** 2 + (y - self.middle) ** 2 <= reach ** 2]

    def machine(self, n, share):
        """The machine that holds the row of tree n: 'town', or 'number' in turn."""
        return self.trees[n - 1][1][0] if share == 'town' else (n - 1) % self.towns

    def asked(self, town, reach, share):
        """The machines that hold at least one of these trees."""
        return sorted({self.machine(n, share) for n in self.near(town, reach)})


if __name__ == '__main__':
    # the other rows, so that nothing from the page is printed here
    by = Counter(t['kind_id'] for t in rows('Tree', 'second') if t['planted'] < 1997)
    names = {k['kind_id']: k['common'] for k in rows('Kind', 'second')}
    same('SELECT common, COUNT(*) FROM Kind JOIN Tree ON Kind.kind_id = Tree.kind_id WHERE planted < 1997 GROUP BY common', [(names[k], n) for k, n in by.items()], which='second')
    last = last_visits('second')
    same('SELECT Tree.tree_id, MAX(visited_on) FROM Tree LEFT JOIN Visit ON Tree.tree_id = Visit.tree_id GROUP BY Tree.tree_id', last.items(), which='second')
    assert len(sheet('second')) == len(rows('Visit', 'second')) and {len(r) for r in sheet('second')} == {8}
    assert len(line_by_line(3000, 0, 'second')[3]) == line_by_line(3000, 0, 'second')[2]
    assert tried(database('second'), 'DELETE FROM Kind WHERE kind_id = 1') == 'FOREIGN KEY constraint failed'
    two = Town(towns=2, side=6)
    assert len(two.trees) == 72 and two.near(0, 20) and all(two.trees[n - 1][1][0] == 1 for n in two.near(1, 60))
    print('tree_book.py: all tests passed')
