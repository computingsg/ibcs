"""The game "Fetch it!" of Blk A1 #01-04, and the cache that it stands for.

A caller names things, one at a time, and the player must hold each one up. The player looks in a waist pouch first.
If the thing is there, that is a hit. If it is not, the player runs to the table and back, and that is a miss.

The pouch is kept as a row, the latest call in front. The thing just called moves to the front. When a new thing
comes and every pocket is full, the one at the end of the row goes back: it has gone longest without a call.
A cache works in the same way: a pocket is a place for one value, and the table is RAM.
This file states no answer of the workbook.

  play(calls, pockets)          one row for each call: {'call', 'hit', 'seconds', 'pouch', 'back'}
  seconds(calls, pockets)       the time of the whole round
  misses(addresses, lines, per) a cache of `lines` places that each hold `per` neighbours of RAM
"""
LOOK, RUN = 1, 10          # seconds: a look through a pouch of a few pockets, and a run to the table and back


def play(calls, pockets, look=LOOK, run=RUN):
    """Follows a round. With no pocket there is no pouch, so there is nothing to look through."""
    pouch, rows = [], []
    for call in calls:
        hit, back = call in pouch, None
        if hit:
            pouch.remove(call)
        elif pockets and len(pouch) == pockets:
            back = pouch.pop()
        if pockets:
            pouch.insert(0, call)
        time = (look if pockets else 0) + (0 if hit else run)
        rows.append({'call': call, 'hit': hit, 'seconds': time, 'pouch': list(pouch), 'back': back})
    return rows


def seconds(calls, pockets, look=LOOK, run=RUN):
    return sum(row['seconds'] for row in play(calls, pockets, look, run))


def hits(calls, pockets):
    return sum(row['hit'] for row in play(calls, pockets))


def misses(addresses, lines, per=1):
    """How many requests go to RAM. A miss copies the whole group of `per` neighbours that the address belongs to."""
    return sum(not row['hit'] for row in play([a // per for a in addresses], lines))


if __name__ == '__main__':
    for row in play(['ball', 'cap', 'ball', 'rope', 'spoon', 'ball'], 3):
        print(f"{row['call']:6} {'hit ' if row['hit'] else 'miss'} {row['seconds']:3} s   {', '.join(row['pouch'])}")
