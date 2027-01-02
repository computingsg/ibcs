"""The log of an evening, in SQLite. site/labs/a3-0205.js looks for the rows that hold a fact and counts them. Here the log is
written row by row, 2NF and 3NF are cut out of it with SELECT DISTINCT, and then an UPDATE changes the fact in the one table
that has its column. The database says how many rows it has touched."""
import json
import os
import sqlite3

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'code', 'cards.json'), encoding='utf-8') as f:
    WORLD = json.load(f)['print']
OWNER = {copy: owner for copy, _, owner, _ in WORLD['Copy']}
CARD_OF = {copy: card for copy, card, _, _ in WORLD['Copy']}

# swap, time, and the two copies with the people between whom they go. The log has one wrong number: see WRONG
EVENING = ((1, '19:10', (104, 1, 4), (108, 4, 1)), (2, '19:15', (107, 2, 3), (103, 3, 2)), (3, '19:25', (106, 2, 4), (104, 4, 2)),
           (4, '19:35', (107, 3, 5), (112, 5, 3)), (5, '19:45', (110, 3, 1), (102, 1, 3)), (6, '20:05', (110, 1, 4), (106, 4, 1)))
WRONG = {(1, 104): 5}                       # what was typed for the taker of copy 104 in swap 1
CHANGE = {'time': ('time', '19:05', 'swap = 1'), 'taker': ('taker', 4, 'swap = 1 AND copy_id = 104'),
          'title': ('title', 'Sweet ice ball', "card_no = '003'"), 'border': ('border', 'red squares', "series = 'Food'")}


def evening():
    """Everybody gives only what they have, nobody gives away a card that they want, and a swap goes both ways."""
    has, wants = dict(OWNER), {(p, c) for p, c in WORLD['Want']}
    for swap, _, one, other in EVENING:
        assert one[1:] == other[:0:-1], swap
        for copy, giver, taker in (one, other):
            assert has[copy] == giver and (giver, CARD_OF[copy]) not in wants, (swap, copy)
            has[copy] = taker


evening()


def run(s):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Log (swap, time, copy_id, card_no, title, series, border, giver, taker)')
    db.execute('CREATE TABLE Every (card_no, title, series)')
    db.execute('CREATE TABLE Border (series, border)')
    db.executemany('INSERT INTO Every VALUES (?, ?, ?)', [c[:3] for c in WORLD['Card']])
    db.executemany('INSERT INTO Border VALUES (?, ?)', WORLD['Series'])
    for swap, time, *moves in EVENING[:s['n']]:
        for copy, giver, taker in moves:
            db.execute('INSERT INTO Log SELECT ?, ?, ?, E.card_no, title, E.series, border, ?, ? FROM Every E JOIN Border B ON E.series = B.series WHERE card_no = ?',
                       (swap, time, copy, giver, WRONG.get((swap, copy), taker), CARD_OF[copy]))
    names = ['Log']
    if s['form'] > 1:
        db.execute('CREATE TABLE Swap AS SELECT DISTINCT swap, time FROM Log ORDER BY swap')
        db.execute('CREATE TABLE Moved AS SELECT swap, copy_id, giver, taker FROM Log ORDER BY rowid')
        db.execute('CREATE TABLE Copy AS SELECT DISTINCT copy_id, card_no' + (', title, series, border' if s['form'] == 2 else '') + ' FROM Log ORDER BY copy_id')
        names = ['Swap', 'Moved', 'Copy']
    if s['form'] > 2:
        db.execute('ALTER TABLE Every RENAME TO Card')
        db.execute('ALTER TABLE Border RENAME TO Series')
        names += ['Card', 'Series']

    def all_of(t):
        return [list(r) for r in db.execute(f'SELECT * FROM {t} ORDER BY rowid')]
    was = {t: all_of(t) for t in names}
    col, new, where = CHANGE[s['what']]
    holds = [t for t in names if col in [c[1] for c in db.execute(f'PRAGMA table_info({t})')]]
    assert len(holds) == 1, holds           # a column that is no key stands in one table only
    cells = db.execute(f'UPDATE {holds[0]} SET {col} = ? WHERE {where}', (new,)).rowcount
    now = all_of(holds[0])
    return {'cells': cells, 'where': holds[0], 'at': [i + 1 for i, r in enumerate(now) if r != was[holds[0]][i]], 'tables': was, 'after': now}
