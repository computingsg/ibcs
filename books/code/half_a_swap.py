"""The book of the swaps on a laptop whose battery may be empty at any moment.

The book is a real file of SQLite, with the rows of cards.json. Lines are typed into it one after another. Then the plug is
pulled: what stands on the disk at that moment is copied, as it is, and opened again, as a machine does that is switched on
after a power cut. Every result is worked out a second time without SQLite, by plain Python, and the two must agree.

  swap(a, b)            the two changes of a swap: each copy goes to the owner of the other one
  dark(lines, n, show)  who has the copies in `show`, when the power goes after line n
  merged(one, two)      every order in which the steps of two people can follow each other, each of them keeping their own
  from_log(log)         the book as the database puts it right from its log
  python3 books/code/half_a_swap.py        types one swap, and pulls the plug after each of its lines
"""
import os
import shutil
import sqlite3
import tempfile
from itertools import combinations

import picture_cards as pc

BEGIN, COMMIT, ROLLBACK = 'BEGIN TRANSACTION;', 'COMMIT;', 'ROLLBACK;'
OWNER = {c['copy_id']: c['owner'] for c in pc.rows('Copy')}        # the book at the beginning of every question


def change(copy, to):
    return f'UPDATE Copy SET owner = {to} WHERE copy_id = {copy};'


def swap(a, b):
    return [change(a, OWNER[b]), change(b, OWNER[a])]


# ---------- the book as a file ----------
def new_book(path):
    db = sqlite3.connect(path, isolation_level=None)                 # no BEGIN and no COMMIT but those that are typed
    for create in pc.DATA['create']:
        db.execute(create)
    for table in pc.TABLES:
        db.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(pc.columns(table)))})", pc.DATA['print'][table])
    return db


def after_a_cut(lines, n):
    """Type the first n lines, and read the disk as it is at this moment: the file, and the journal beside it if there is one."""
    with tempfile.TemporaryDirectory() as folder:
        book, disk = os.path.join(folder, 'book.db'), os.path.join(folder, 'disk.db')
        db = new_book(book)
        for line in lines[:n]:
            db.execute(line)
        shutil.copy(book, disk)
        if os.path.exists(book + '-journal'):
            shutil.copy(book + '-journal', disk + '-journal')
        db.close()
        again = sqlite3.connect(disk)
        found = dict(again.execute('SELECT copy_id, owner FROM Copy'))
        again.close()
    return found


# ---------- the same by plain Python ----------
def by_hand(lines, n):
    """Outside a transaction a change counts at once. Inside one it counts at COMMIT, and ROLLBACK goes back."""
    disk, work, inside, places = dict(OWNER), dict(OWNER), False, {}
    for line in lines[:n]:
        word = line.rstrip(';').split()
        if word[0] == 'BEGIN':
            inside = True
        elif word[0] == 'COMMIT':
            disk, inside = dict(work), False
        elif word[0] == 'SAVEPOINT':
            places[word[1]] = dict(work)
        elif word[:2] == ['ROLLBACK', 'TO']:
            work = dict(places[word[2]])
        elif word[0] == 'ROLLBACK':
            work, inside = dict(disk), False
        elif word[0] == 'UPDATE':
            work[int(word[-1])] = int(word[5])
            if not inside:
                disk = dict(work)
    return disk


def dark(lines, n, show):
    """Who has these copies, when the laptop goes dark after line n and is switched on again."""
    file, hand = after_a_cut(lines, n), by_hand(lines, n)
    if file != hand:
        raise AssertionError(f'after line {n} the file and the plain count differ: {[k for k in file if file[k] != hand[k]]}')
    return tuple(file[k] for k in show)


# ---------- two people at the same time ----------
def merged(one, two):
    """Every order of these steps in which each of the two people keeps their own order."""
    out = []
    for places in combinations(range(len(one) + len(two)), len(one)):
        a, b = iter(one), iter(two)
        out.append([next(a) if i in places else next(b) for i in range(len(one) + len(two))])
    return out


# ---------- the log ----------
def from_log(log):
    """A log has lines (transaction, 'BEGIN' or 'COMMIT') and (transaction, copy, old owner, new owner)."""
    book = dict(OWNER)
    for line in log:
        if len(line) == 4:
            assert book[line[1]] == line[2], f'the log says that copy {line[1]} was with {line[2]}, and it was with {book[line[1]]}'
            book[line[1]] = line[3]
    finished = {line[0] for line in log if line[1] == 'COMMIT'}
    for line in reversed(log):
        if len(line) == 4 and line[0] not in finished:
            book[line[1]] = line[2]
    return book


if __name__ == '__main__':
    whole = [BEGIN, *swap(102, 105), COMMIT]
    print('the owners of 102 and 105 after a power cut')
    for i in range(len(whole) + 1):
        print(f'  {i}  {whole[i - 1] if i else "(nothing is typed yet)":<48}', *dark(whole, i, (102, 105)))
