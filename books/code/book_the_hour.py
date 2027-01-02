"""One Saturday evening of buskers, who book a place by the hour: the model of the problem set of A3.3.
Town, acts, places and rules are invented. The rows are in buskers.json. "print" is the evening on the page, and "second" is
another Saturday: the site tries a typed query on both, because a query should work next week as well.

  evening(which)               the rows of the three tables, as they stand in the file
  database(which)              the same tables in SQLite, in memory, with the foreign keys switched on
  ask(sql, which)              the rows that a query gives
  same(sql, by_hand, which)    the same, and it stops if plain Python has found something else
  after(sql, which)            what a change does: how many rows it meets, and the rows of Slot that are left
  heaps(written)               COUNT(*), COUNT(column) and AVG(column) for each act. None is an empty cell
  booking(hours, lines, quicker, together)   a booking in two statements for a slot that a quicker act has got first, with a
                               transaction (together) or without one: what stands in hours_left at the end

A page takes its rows from them, and this file states no answer.
    python3 books/code/book_the_hour.py      tests them with small cases that were worked out by hand
"""
import json
import pathlib
import sqlite3

DATA = json.loads((pathlib.Path(__file__).parent / 'buskers.json').read_text(encoding='utf-8'))
TABLES = ('Act', 'Spot', 'Slot')


# ---------- reading and asking ----------
def evening(which='print'):
    return {t: [tuple(r) for r in DATA[which][t]] for t in TABLES}


def database(which='print'):
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.execute('PRAGMA foreign_keys = ON')
    for create in DATA['create']:
        db.execute(create)
    for t in TABLES:
        db.executemany(f'INSERT INTO {t} VALUES ({", ".join("?" * len(DATA["cols"][t]))})', DATA[which][t])
    return db


def text(sql):
    return sql if isinstance(sql, str) else '\n'.join(sql)


def ask(sql, which='print'):
    return database(which).execute(text(sql)).fetchall()


def same(sql, by_hand, which='print', in_order=False):
    got, wanted = ask(sql, which), [tuple(r) for r in by_hand]
    if not in_order:
        got, wanted = sorted(got, key=str), sorted(wanted, key=str)
    assert got == wanted, (text(sql), got, wanted)
    return got


def after(sql, which='print'):
    db = database(which)
    met = db.execute(text(sql)).rowcount
    return met, db.execute('SELECT * FROM Slot ORDER BY spot_id, hour').fetchall()


# ---------- groups with an empty cell ----------
def heaps(written):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Slot (act INTEGER, watched INTEGER)')
    db.executemany('INSERT INTO Slot VALUES (?, ?)', [(act, n) for act, numbers in written.items() for n in numbers])
    return {act: (rows, filled, mean) for act, rows, filled, mean in db.execute('SELECT act, COUNT(*), COUNT(watched), AVG(watched) FROM Slot GROUP BY act')}


# ---------- two statements that belong together ----------
def booking(hours, lines, quicker, together):
    """lines: an UPDATE of Act and an INSERT into Slot, for the same act. The act quicker has booked the slot a moment before."""
    first, second = text(lines).split(';')[:2]
    act = int(first.split('act_id =')[1])
    place, hour = (int(n) for n in second.split('(')[1].split(',')[:2])
    db = database()
    db.execute('ALTER TABLE Act ADD hours_left INTEGER')
    db.execute('UPDATE Act SET hours_left = ? WHERE act_id = ?', (hours, act))
    db.execute('INSERT INTO Slot VALUES (?, ?, ?)', (place, hour, quicker))
    if together:
        db.execute('BEGIN')
    db.execute(first)
    try:
        db.execute(second)
        turned_down = False
    except sqlite3.IntegrityError:
        turned_down = True
        if together:
            db.execute('ROLLBACK')
    return turned_down, db.execute('SELECT hours_left FROM Act WHERE act_id = ?', (act,)).fetchone()[0]


if __name__ == '__main__':
    for which in ('print', 'second'):       # nobody plays at two places in one hour, and no place has two acts
        slots = evening(which)['Slot']
        assert len({(hour, act) for _, hour, act in slots}) == len({(place, hour) for place, hour, _ in slots}) == len(slots)
    assert same('SELECT place FROM Spot WHERE roof = \'yes\' ORDER BY place DESC', [('Station hall',), ('River underpass',)], in_order=True)
    assert after('DELETE FROM Slot WHERE hour = 18 AND spot_id = 1')[0] == 1
    assert heaps({1: [4, 8], 2: [5, None]}) == {1: (2, 2, 6.0), 2: (2, 1, 5.0)}
    print('book_the_hour.py: two Saturdays and four small cases are right')
