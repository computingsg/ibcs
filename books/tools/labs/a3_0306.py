"""Three boxes, one number, with a real database: a file of SQLite, with the rows of code/cards.json, and one connection for
each helper. While the row is free for everybody, a helper reads the number and later writes one of their own. With the lock,
BEGIN IMMEDIATE stands before the reading. A connection that meets the lock is turned away by SQLite itself, and tries again
after the next COMMIT. site/labs/a3-0306.js keeps the number and the queue by hand."""
import atexit
import os
import sqlite3
import tempfile

import picture_cards as pc

BOX = {'A': 10, 'B': 20, 'C': 40}
folder = tempfile.TemporaryDirectory()
atexit.register(folder.cleanup)


def connect():
    db = sqlite3.connect(os.path.join(folder.name, 'book.db'), isolation_level=None, timeout=0)
    db.execute('PRAGMA synchronous = OFF')
    return db


book = connect()
for line in pc.DATA['create']:
    book.execute(line)
for table in pc.TABLES:
    book.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(pc.columns(table)))})", pc.DATA['print'][table])
FIRST = book.execute("SELECT print_run FROM Card WHERE card_no = '007'").fetchone()[0]
helpers = {h: connect() for h in BOX}


def number(db):
    return db.execute("SELECT print_run FROM Card WHERE card_no = '007'").fetchone()[0]


def run(s):
    book.execute("UPDATE Card SET print_run = ? WHERE card_no = '007'", (FIRST,))
    lock, read, steps, waiting, wants = s['rule'] == 'lock', {}, [], [], []

    def note(h, what):
        steps.append({'h': h, 'd': what, 'v': number(book)})      # a fifth person looks into the book, and sees only what counts

    def reads(h):
        if lock:
            try:
                helpers[h].execute('BEGIN IMMEDIATE')
            except sqlite3.OperationalError as e:
                assert 'locked' in str(e)
                return False
        read[h] = number(helpers[h])
        note(h, 'R')
        return True

    def writes(h):
        helpers[h].execute("UPDATE Card SET print_run = ? WHERE card_no = '007'", (read[h] + BOX[h],))
        if lock:
            helpers[h].execute('COMMIT')
        note(h, 'W')

    for h in ['ABC'[i // 2] for i in s['order']]:
        if h in waiting:
            wants.append(h)                                       # still turned away: the writing has to wait as well
            continue
        if h in read:
            writes(h)
        elif not reads(h):
            waiting.append(h)
            note(h, '?')
        while waiting and reads(waiting[0]):                      # who has waited longest tries again first
            n = waiting.pop(0)
            if n in wants:
                writes(n)
    end = number(book)
    inside = next(c for c in range(8) if FIRST + sum(v for i, v in enumerate(BOX.values()) if c >> i & 1) == end)
    return {'steps': steps, 'end': end, 'read': read, 'lost': [h for i, h in enumerate(BOX) if not inside >> i & 1]}
