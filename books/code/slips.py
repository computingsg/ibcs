"""Slips for the laptop: SQL statements that come in one after the other, and what each of them touches.

The first word of a statement says to which of the four languages of SQL it belongs. Three things are missing in the
SQLite that comes with Python, and this file adds them in the way in which a MySQL database does them:

  TRUNCATE TABLE t     throws the table away and builds it again, so the count of its numbers begins again too
  any DDL              counts at once, together with everything that was typed before it
  GRANT and REVOKE     a list of rights for each login. may() looks up in it what a login is allowed to do

    python3 books/code/slips.py "CREATE TABLE T (a INTEGER)" "INSERT INTO T VALUES (5)" "DROP TABLE T"

prints after each statement its language and three numbers: the tables, all their columns, and all their rows.
"""
import re
import sqlite3
import sys

LANGUAGES = {
    'DDL': ('CREATE', 'ALTER', 'RENAME', 'TRUNCATE', 'DROP'),
    'DML': ('SELECT', 'INSERT', 'UPDATE', 'DELETE'),
    'DCL': ('GRANT', 'REVOKE'),
    'TCL': ('COMMIT', 'ROLLBACK'),
}
NAMES = {'DDL': 'data definition language', 'DML': 'data manipulation language', 'DCL': 'data control language', 'TCL': 'transaction control language'}


def first_word(statement):
    return statement.split()[0].strip(';').upper()


def language(statement):
    """DDL, DML, DCL or TCL."""
    return next(name for name, words in LANGUAGES.items() if first_word(statement) in words)


def table_of(statement):
    """The table that a statement names first."""
    found = re.search(r'\b(?:INTO|FROM|UPDATE|TABLE|ON)\s+(\w+)', statement)
    return found[1] if found else None


class Laptop:
    """A database that takes one statement after the other. Everything in db counts for good at the start."""

    def __init__(self, db=None):
        self.db = db or sqlite3.connect(':memory:')
        self.db.commit()
        self.db.isolation_level = None      # from here on, only COMMIT makes a change count for good
        self.db.execute('BEGIN')
        self.rights = {}                    # (login, table): the first words that this login may use there

    def do(self, statement):
        """Runs one statement and gives the rows that it shows."""
        statement = ' '.join(statement.split()).rstrip(';')
        word, kind = first_word(statement), language(statement)
        if kind == 'DCL':
            return self._right(statement)
        if kind == 'TCL':
            self.db.execute(word)
            self.db.execute('BEGIN')
            return []
        if kind == 'DML':
            return self.db.execute(statement).fetchall()
        self.db.execute('COMMIT')           # DDL: whatever was typed before counts for good, and so does this statement
        try:
            if word == 'TRUNCATE':
                name = table_of(statement)
                (made,), = self.db.execute("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?", (name,)).fetchall()
                self.db.execute(f'DROP TABLE {name}')
                self.db.execute(made)
            elif word == 'RENAME':
                old, new = re.fullmatch(r'RENAME TABLE (\w+) TO (\w+)', statement).groups()
                self.db.execute(f'ALTER TABLE {old} RENAME TO {new}')
            else:
                self.db.execute(statement)
        finally:
            self.db.execute('BEGIN')
        return []

    def _right(self, statement):
        word, what, table, login = re.fullmatch(r'(GRANT|REVOKE) (.+) ON (\w+) (?:TO|FROM) (\w+)', statement).groups()
        words = {w.strip() for w in what.split(',')}
        has = self.rights.setdefault((login, table), set())
        has |= words if word == 'GRANT' else set()
        has -= words if word == 'REVOKE' else set()
        return []

    def may(self, login, statement):
        """True if a slip has given this login the right to do that."""
        return first_word(statement) in self.rights.get((login, table_of(statement)), set())

    def tables(self):
        return [name for name, in self.db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]

    def rows(self, table):
        return self.db.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0]

    def count(self):
        """(tables, all their columns, all their rows)"""
        names = self.tables()
        return len(names), sum(len(self.db.execute(f'PRAGMA table_info({n})').fetchall()) for n in names), sum(self.rows(n) for n in names)


def check():
    """The laptop does what it should, tried with two small tables."""
    assert sum(len(w) for w in LANGUAGES.values()) == 13 and set(NAMES) == set(LANGUAGES)
    a = Laptop()
    a.do('CREATE TABLE T (n INTEGER PRIMARY KEY AUTOINCREMENT, word VARCHAR(9));')
    a.do("INSERT INTO T (word) VALUES ('one'), ('two')")
    assert a.count() == (1, 2, 2)
    a.do('ROLLBACK')
    assert a.count() == (1, 2, 0)                        # the table counted at once, the two rows did not
    a.do("INSERT INTO T (word) VALUES ('one')")
    a.do('CREATE TABLE U (x INTEGER)')
    a.do('ROLLBACK')
    assert a.count() == (2, 3, 1)                        # the second CREATE has made the row before it count as well
    a.do('RENAME TABLE U TO V')
    assert a.tables() == ['T', 'V']
    a.do('GRANT SELECT, INSERT ON T TO me')
    a.do('REVOKE INSERT ON T FROM me')
    assert a.may('me', 'SELECT word FROM T') and not a.may('me', "INSERT INTO T (word) VALUES ('x')") and not a.may('you', 'SELECT word FROM T')


check()

if __name__ == '__main__':
    laptop = Laptop()
    print('                 tables  columns  rows')
    for statement in sys.argv[1:] or ['CREATE TABLE T (a INTEGER)', 'INSERT INTO T VALUES (5)', 'COMMIT']:
        shown = laptop.do(statement)
        t, c, r = laptop.count()
        print(f'{first_word(statement):10}{language(statement):5}{t:8}{c:9}{r:6}' + (f'   shows {shown}' if shown else ''))
