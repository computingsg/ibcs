"""Lines between the boxes of an entity relationship diagram, and what the sign at each end lets in.

  LEAST, MOST              how many partners a sign asks for at the least, and how many it lets in at the most (None: no limit)
  allows(sign, n)          may one row have n partners behind this sign?
  partners(near, far)      for each row of one table: how many rows of another one point at it
  today(diagram, points)   do the rows that are in the book today go with every line of a diagram?
  needs(boxes)             which tables have to be there before a table, because one of its columns with a star points at them
  in_time(order, needs)    does every table of this order come after the tables that it points at?

The rows are those of the picture cards (cards.json, read by picture_cards.py).

    python3 books/code/er_lines.py      reads the four signs aloud
"""
import picture_cards as pc

LEAST = {'one': 1, 'none-one': 0, 'many': 1, 'none-many': 0}
MOST = {'one': 1, 'none-one': 1, 'many': None, 'none-many': None}
WORDS = {'one': 'one and only one', 'none-one': 'none or one', 'many': 'one or many', 'none-many': 'none or many'}


def allows(sign, n):
    return n >= LEAST[sign] and (MOST[sign] is None or n <= MOST[sign])


def partners(near, far, which='print'):
    """near and far: (table, column). For each value in the near column, the number of rows of the far table that hold it."""
    (a, key), (b, foreign) = near, far
    return {r[key]: len(pc.find(b, which, **{foreign: r[key]})) for r in pc.rows(a, which)}


def today(diagram, points, which='print'):
    """points: for each line of the diagram the column at a and the column at b that hold the same value. Every row of today
    has to go with both signs of its line: as many partners as the far sign lets in."""
    for link, (at_a, at_b) in zip(diagram['links'], points, strict=True):
        a, b = (link['a'], at_a), (link['b'], at_b)
        for near, far, sign in ((a, b, link['at-b']), (b, a, link['at-a'])):
            for value, n in partners(near, far, which).items():
                if not allows(sign, n):
                    return f'{near[0]} {value} has {n} rows of {far[0]}, and the sign there is {WORDS[sign]}'
    return True


def needs(boxes, points_at):
    """boxes: name and columns, as a diagram has them. points_at: where a column with a star leads, if it is not the table of
    the same name as the column."""
    home = {f.strip('_*'): name for name, fields in boxes.items() for f in fields if f.startswith('_') and not f.endswith('*')}
    out = {}
    for name, fields in boxes.items():
        stars = [f.strip('_*') for f in fields if f.endswith('*')]
        out[name] = {points_at[f] if f in points_at else home[f] for f in stars} - {name}
    return out


def in_time(order, needs):
    return sorted(order) == sorted(needs) and all(order.index(first) < order.index(t) for t in needs for first in needs[t])


if __name__ == '__main__':
    for s in WORDS:
        print(f'{s:10} {WORDS[s]:18} at least {LEAST[s]}, at most {"many" if MOST[s] is None else MOST[s]}')
