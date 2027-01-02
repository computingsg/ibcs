"""The two tables of the lab in SQLite. site/labs/a3-0302.js lets every collector meet every poster and keeps the pairs that fit.
Here the database answers the query that the page shows. Who does not come back is asked with NOT IN."""
import json
import os
import sqlite3

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'code', 'cards.json'), encoding='utf-8') as f:
    PAGE = [tuple(r) for r in json.load(f)['print']['Collector']]            # the six collectors of the pages, two of them in Blk 23
NEW = [(7, 'Uncle', '23'), (8, 'Nenek', '23')]
POSTERS = {1: '21', 2: '23', 3: '23', 4: '23', 5: '28', 6: '23'}
ON = {'block': ' ON Collector.block = Poster.block', 'number': ' ON Collector.collector_id = Poster.poster_no', 'none': ''}


def run(s):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Collector (collector_id INTEGER PRIMARY KEY, called VARCHAR(20), block CHAR(3))')
    db.execute('CREATE TABLE Poster (poster_no INTEGER PRIMARY KEY, block CHAR(3))')
    db.executemany('INSERT INTO Collector VALUES (?, ?, ?)', PAGE + NEW)
    db.executemany('INSERT INTO Poster VALUES (?, ?)', POSTERS.items())
    for table, key, n in (('Collector', 'collector_id', s['c']), ('Poster', 'poster_no', s['p'])):        # those of Blk 23 with the highest numbers leave
        db.execute(f"DELETE FROM {table} WHERE block = '23' AND {key} NOT IN (SELECT {key} FROM {table} WHERE block = '23' ORDER BY {key} LIMIT ?)", (n,))

    def one(sql):
        return db.execute(sql).fetchone()[0]
    back = db.execute('SELECT * FROM Collector JOIN Poster' + ON[s['on']]).fetchall()
    return {
        'rows': len(back), 'pairs': sorted([r[0], r[3]] for r in back),
        'near': one('SELECT COUNT(*) FROM Collector JOIN Poster' + ON['block']),
        'collectors': one('SELECT COUNT(*) FROM Collector'), 'posters': one('SELECT COUNT(*) FROM Poster'),
        'alone': [r[0] for r in db.execute('SELECT collector_id FROM Collector WHERE collector_id NOT IN (SELECT collector_id FROM Collector JOIN Poster' + ON[s['on']] + ') ORDER BY collector_id')],
    }
