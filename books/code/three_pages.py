"""One book, three pages: what there is, which tables, and how they are kept (unit A3.2.1).

In the week after the first Saturday the book of the picture cards gets a plan, and three people write it down. Here each
page is plain data, so that a program can change one of them and compare:

  ORGANIZER         the things, and the lines between them with one or many at either end. Two signs are still missing
  yours()           the tables with their columns and keys, read from the definitions in cards.json by SQLite
  friends()         the type of every column, the indexes, and the disk on which the files lie
  plan()            the three pages together
  needs(page)       what the lines of the organizer's page ask of the tables
  complete(plan)    the plan made whole again, after somebody has changed one page by hand
  rewritten(a, b)   the pages that are not the same in two plans
  works(db, app)    an app asks one table for some columns by name. Does it get an answer?

    python3 books/code/three_pages.py          prints the three pages
"""
import copy
import sqlite3

import picture_cards as pc

PAGES = ('organizer', 'you', 'friend')
# a line: from, one or many there, its verb, to, one or many there. None: nobody has drawn this sign yet
ORGANIZER = dict(
    things=['Series', 'Card', 'Collector', 'Copy'],
    lines=[('Series', None, 'has', 'Card', None), ('Card', 'one', 'has', 'Copy', 'many'),
           ('Collector', 'many', 'wants', 'Card', 'many'), ('Collector', 'one', 'owns', 'Copy', 'many')])
# a column that points at another table is called like the key over there, but for this one: a copy has an owner
SAID = {('Copy', 'Collector'): 'owner'}


def yours(db=None):
    """Every table with its columns in their order. Each column: its name, whether it is in the primary key, where it points."""
    db = db or pc.database()
    out = {}
    for (table,) in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid").fetchall():
        points = {r[3]: r[2] for r in db.execute(f'PRAGMA foreign_key_list({table})')}
        out[table] = [(name, bool(pk), points.get(name)) for _, name, _, _, _, pk in db.execute(f'PRAGMA table_info({table})')]
    return out


def friends(db=None):
    """The type of each column as the friend writes it, the indexes, and the disk."""
    db = db or pc.database()
    types = {}
    for table in yours(db):
        for _, name, kind, full, _, pk in db.execute(f'PRAGMA table_info({table})'):
            types[table, name] = kind.replace('INTEGER', 'INT') + (' NOT NULL' if full or pk else '')
    return dict(types=types, indexes=[('Copy', 'owner')], disk='the old disk')


def plan():
    return dict(organizer=copy.deepcopy(ORGANIZER), you=yours(), friend=friends())


def key_of(tables, table):
    return [name for name, pk, _ in tables[table] if pk]


def needs(page, tables):
    """The place that each finished line has in the tables. First the lines that are a column there, then the others."""
    columns, between = [], []
    for a, at_a, _, b, at_b in page['lines']:
        if None in (at_a, at_b):
            continue
        if at_a == at_b == 'many':
            between.append((a, b))
        else:
            one, many = (a, b) if at_a == 'one' else (b, a)
            columns.append((many, SAID.get((many, one), key_of(tables, one)[0]), one))
    return columns, between


def agree(page, tables):
    """Do the tables say what the lines say? It stops if a finished line has no place, or if a table has no reason."""
    columns, between = needs(page, tables)
    assert all(any(name == c and to == one for name, _, to in tables[t]) for t, c, one in columns), columns
    links = {t: {to for _, _, to in cols if to} for t, cols in tables.items() if t not in page['things']}
    assert sorted(map(sorted, between)) == sorted(map(sorted, links.values())), (between, links)
    assert set(page['things']) <= set(tables)
    return True


def complete(p):
    """The plan made whole again. Nothing is missing on any page, and nothing stands there that nobody asks for any more."""
    p = copy.deepcopy(p)
    for thing in p['organizer']['things']:
        p['you'].setdefault(thing, [(thing.lower() + '_id', True, None)])
    here = {(t, name) for t, cols in p['you'].items() for name, _, _ in cols}
    p['friend']['types'] = {k: v for k, v in p['friend']['types'].items() if k in here}
    for k in sorted(here):
        p['friend']['types'].setdefault(k, 'INT NOT NULL')
    return p


def rewritten(before, after):
    return [page for page in PAGES if before[page] != after[page]]


def one_line(table, columns):
    """A table as the page writes it: _ before a column of the primary key, * after one that points at another table."""
    return dict(name=table, cols=[('_' if pk else '') + name + ('*' if to else '') for name, pk, to in columns])


# ---------- an app that asks by names ----------
DEBATE = dict(table='Debate', columns=('room', 'team', 'starts'))


def hall():
    """The table of a debating competition, with two debates in it."""
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Debate (debate_id INTEGER PRIMARY KEY, room TEXT, team TEXT, starts TEXT)')
    db.executemany('INSERT INTO Debate VALUES (?, ?, ?, ?)', [(1, 'Hall', 'Blue', '13:30'), (2, 'B2', 'Red', '14:10')])
    return db


def works(db, app=DEBATE):
    try:
        return len(db.execute(f"SELECT {', '.join(app['columns'])} FROM {app['table']}").fetchall()) > 0
    except sqlite3.Error:
        return False


agree(ORGANIZER, yours())
assert works(hall()) and rewritten(plan(), plan()) == [] and complete(plan()) == plan()

if __name__ == '__main__':
    p = plan()
    print('The organizer:', ', '.join(p['organizer']['things']))
    for a, at_a, verb, b, at_b in p['organizer']['lines']:
        print(f"  {a} ({at_a or '?'}) {verb} {b} ({at_b or '?'})")
    print('You:')
    for t, cols in p['you'].items():
        print(f"  {t}({', '.join(one_line(t, cols)['cols'])})")
    print('The friend:')
    for (t, c), kind in p['friend']['types'].items():
        print(f'  {t}.{c} {kind}')
    print('  indexes:', p['friend']['indexes'], '| files:', p['friend']['disk'])
