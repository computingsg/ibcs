"""A question that is kept, and an answer that is kept: the board on the wall in unit A3.3.5.

On the second Saturday a screen shows how many copies each person has. It reads a view, so the database works the lines out
each time. A list on paper, or a materialized view, holds the lines as they were at one moment.

Everything is found twice: by SQL, in a database that SQLite builds in memory from the rows of the cards (cards.json, read
by picture_cards.py), and by counting in plain Python. look() stops when the two do not agree.

  Evening()               the rows as the tables open, with the view Board and the view Worn
    .type(sql)            one change of a table, in SQL, and the same change in the plain lists
    .look()               the lines of Board, as somebody reads them now
  board_by(columns)       a board with other columns, grouped by exactly these
  Clock(...)              who reads what at which time: a view, and an answer that is refreshed now and then

    python3 books/code/wall_board.py                                                         prints the board
    python3 books/code/wall_board.py "UPDATE Copy SET owner = 6 WHERE copy_id = 110;"        and how it looks after a change
"""
import re
import sys
from collections import Counter

import picture_cards as pc

BOARD = ['CREATE VIEW Board AS',
         'SELECT collector_id, called, COUNT(*) AS copies',
         'FROM Collector',
         'JOIN Copy ON owner = collector_id',
         'GROUP BY collector_id, called;']
WORN = "CREATE VIEW Worn AS SELECT copy_id, owner, state FROM Copy WHERE state = 'worn';"


class Evening:
    """One evening at the tables. Nothing that happens in it changes the file of the rows."""

    def __init__(self):
        self.db = pc.database()
        self.db.execute('\n'.join(BOARD))
        self.db.execute(WORN)
        self.copies = {c['copy_id']: dict(c) for c in pc.rows('Copy')}
        self.people = {p['collector_id']: dict(p) for p in pc.rows('Collector')}

    def type(self, sql):
        """UPDATE Copy or Collector ... WHERE its key, DELETE FROM Copy WHERE copy_id, INSERT INTO Collector VALUES (...)."""
        self.db.execute(sql)
        value = lambda s: s[1:-1] if s[0] == "'" else int(s)
        m = re.fullmatch(r"UPDATE (\w+) SET (\w+) = ('[^']*'|\d+) WHERE (\w+) = (\d+);", sql)
        if m:
            rows = {'Copy': self.copies, 'Collector': self.people}[m[1]]
            rows[int(m[5])][m[2]] = value(m[3])
            return self
        m = re.fullmatch(r'DELETE FROM Copy WHERE copy_id = (\d+);', sql)
        if m:
            del self.copies[int(m[1])]
            return self
        m = re.fullmatch(r"INSERT INTO Collector VALUES \((\d+), ('[^']*'), ('[^']*')\);", sql)
        assert m, 'wall_board.py does not know how to do this by hand: ' + sql
        self.people[int(m[1])] = dict(collector_id=int(m[1]), called=value(m[2]), block=value(m[3]))
        return self

    def look(self):
        n = Counter(c['owner'] for c in self.copies.values())
        by_hand = [(k, p['called'], n[k]) for k, p in sorted(self.people.items()) if n[k]]
        got = [tuple(r) for r in self.db.execute('SELECT * FROM Board;')]
        assert sorted(got) == by_hand, ('the view and the count by hand do not agree', got, by_hand)
        return by_hand

    def worn(self):
        by_hand = [(k, c['owner'], c['state']) for k, c in sorted(self.copies.items()) if c['state'] == 'worn']
        got = [tuple(r) for r in self.db.execute('SELECT * FROM Worn;')]
        assert sorted(got) == by_hand, (got, by_hand)
        return by_hand


def board_by(columns, which='print'):
    """The lines of a board that shows these columns of Collector and the number of copies, and groups by the same columns."""
    person = {p['collector_id']: p for p in pc.rows('Collector', which)}
    n = Counter(tuple(person[c['owner']][k] for k in columns) for c in pc.rows('Copy', which))
    names = ', '.join(columns)
    return pc.same(f'SELECT {names}, COUNT(*) FROM Collector JOIN Copy ON owner = collector_id GROUP BY {names}', [(*k, v) for k, v in n.items()], which=which)


def minutes(clock):
    """'19:20' as minutes since midnight."""
    return int(clock[:2]) * 60 + int(clock[3:])


class Clock:
    """A view that is asked anew, beside an answer that is refreshed at fixed times. gives: (time, copy, to whom)."""

    def __init__(self, refreshed, gives):
        self.refreshed, self.gives = refreshed, gives

    def anew(self, at):
        e = Evening()
        for time, copy, to in self.gives:
            if minutes(time) <= minutes(at):
                e.type(f'UPDATE Copy SET owner = {to} WHERE copy_id = {copy};')
        return e.look()

    def kept(self, at):
        return self.anew(max((t for t in self.refreshed if minutes(t) <= minutes(at)), key=minutes))


if __name__ == '__main__':
    evening = Evening()
    for change in sys.argv[1:]:
        evening.type(change)
    print('\n'.join(BOARD))
    for line in evening.look():
        print(*line, sep='\t')
