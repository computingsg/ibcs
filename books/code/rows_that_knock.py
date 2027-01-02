"""Rows that knock at a table: which of them get in, and which line of the plan turns the others down.

The plan of a table in SQL is a list of columns and of rules. Every row that arrives is held against all the rules. If it
breaks one, it is turned down, and the table stays as it was. This file holds two plans of unit A3.2.4, line by line as the
pages print them, makes the tables in SQLite with the foreign keys switched on, and sends rows to them.

  MOVED, OFFER                the two plans, as lists of lines
  book(*plans)                a database with the picture cards, the swaps of the first Saturday, and the tables of these plans
  knock(db, table, rows)      sends the rows one after the other. For each: None if it got in, else what SQLite says about it
  guards(plan, row, before)   the numbers of the lines that turn a row down. One rule after the other is taken out of the
                              plan, and the line counts if the row gets in without it
  apart(rows, columns)        True if these columns tell every row from every other
  groups(columns)             every group of columns, the small ones first

    python3 books/code/rows_that_knock.py      sends the six rows of the first Saturday to the table Moved
"""
import re
import sqlite3
from itertools import combinations

import picture_cards as pc

MOVED = ['CREATE TABLE Moved (',
         '  swap     INT,',
         '  copy_id  INT,',
         '  giver    INT NOT NULL,',
         '  taker    INT NOT NULL,',
         '  PRIMARY KEY (swap, copy_id),',
         '  FOREIGN KEY (swap) REFERENCES Swap(swap),',
         '  FOREIGN KEY (copy_id) REFERENCES Copy(copy_id),',
         '  FOREIGN KEY (giver) REFERENCES Collector(collector_id),',
         '  FOREIGN KEY (taker) REFERENCES Collector(collector_id),',
         '  CHECK (giver <> taker)',
         ');']
OFFER = ['CREATE TABLE Offer (',
         '  copy_id       INT,',
         '  collector_id  INT,',
         '  minutes       INT NOT NULL,',
         '  PRIMARY KEY (copy_id, collector_id),',
         '  FOREIGN KEY (copy_id) REFERENCES Copy(copy_id),',
         '  FOREIGN KEY (collector_id) REFERENCES Collector(collector_id),',
         '  CHECK (minutes >= 1)',
         ');']

# the first Saturday: three swaps, each at a time and at a table by the playground, and the six copies that moved
SWAP = 'CREATE TABLE Swap (swap INT PRIMARY KEY, time CHAR(5) NOT NULL, place INT NOT NULL)'
SWAPS = [(1, '19:05', 1), (2, '19:20', 2), (3, '19:40', 1)]
FIRST_SATURDAY = [(1, 101, 3, 1), (1, 113, 1, 3), (2, 105, 4, 2), (2, 109, 2, 4), (3, 112, 1, 5), (3, 104, 5, 1)]     # swap, copy, giver, taker


def name_of(plan):
    return re.match(r'CREATE TABLE (\w+)', plan[0])[1]


def book(*plans):
    db = pc.database()
    db.execute(SWAP)
    db.executemany('INSERT INTO Swap VALUES (?, ?, ?)', SWAPS)
    for plan in plans:
        db.execute('\n'.join(plan) if isinstance(plan, list) else plan)
    db.commit()
    return db


def knock(db, table, rows):
    said = []
    for row in rows:
        try:
            db.execute(f'INSERT INTO {table} VALUES ({", ".join("?" * len(row))})', row)
            said.append(None)
        except sqlite3.IntegrityError as no:
            said.append(str(no))
    return said


def without(plan, n):
    """The plan without the rule in line n, counted from 1. A column stays, and loses what stands behind its type."""
    line = plan[n - 1]
    column = re.match(r'\s+[a-z_]+\s+[A-Z]+(\(\d+\))?', line)
    left = plan[:n - 1] + ([column[0] + ','] if column else []) + plan[n:]
    left[-2] = left[-2].rstrip(',')
    return left


def guards(plan, row, before=()):
    """before: rows that are in the table already."""
    table, found = name_of(plan), []
    db = book(plan)
    assert not any(knock(db, table, before)), 'a row that should be in the table was turned down'
    if knock(db, table, [row]) == [None]:
        return found
    for n in range(2, len(plan)):
        db = book(without(plan, n))
        if knock(db, table, [*before, row])[-1] is None:
            found.append(n)
    return found


def apart(rows, columns):
    """rows: dictionaries."""
    return len({tuple(r[c] for c in columns) for r in rows}) == len(rows)


def groups(columns):
    return [g for n in range(1, len(columns) + 1) for g in combinations(columns, n)]


if __name__ == '__main__':
    db = book(MOVED)
    print('\n'.join(MOVED))
    for row, said in zip(FIRST_SATURDAY, knock(db, 'Moved', FIRST_SATURDAY)):
        print(*row, '', said or 'gets in')
