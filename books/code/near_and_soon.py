"""Which cases of an illness belong together? The model of the problem set of A3.4, "Two make a cluster".
Two people are linked when they fall ill within DAYS days of each other, and live or work within NEAR metres of each other.
Linked cases form a cluster. These two numbers are the real ones of Singapore's National Environment Agency. The map, the
towns, the people and all other numbers are invented.

  metres(p, q)                 the distance between two places. A place is (squares to the right, squares up)
  linked(x, y, work)           are two people linked, by their homes alone or with their places of work as well?
  clusters(people, work)       the clusters among these people, each as a string of letters
  at_the_line(x)               how far a home is from the canal
  lines(table)                 the sum of each column of a table of numbers

A page takes its map from them, and this file states no answer.
    python3 books/code/near_and_soon.py      tests them with small cases that were worked out by hand
"""
import math

SQUARE, NEAR, DAYS = 50, 150, 14
CANAL = 7                                       # it runs from the bottom of the map to the top, so many squares from the left
HOME = {'A': (1, 5), 'B': (2, 3), 'C': (1, 1), 'D': (11, 5), 'E': (12, 4), 'F': (6, 2), 'G': (8, 3), 'H': (12, 0)}
ILL = {'A': 2, 'B': 8, 'C': 19, 'D': 4, 'E': 24, 'F': 10, 'G': 13, 'H': 15}      # the day in March
WORK = {'E': (3, 0)}
WEEKS = (9, 10, 11, 12)
CASES = {'West': (16, 12, 8, 4), 'East': (10, 10, 9, 9), 'Hill': (2, 4, 8, 16)}


def metres(p, q):
    return SQUARE * math.hypot(p[0] - q[0], p[1] - q[1])


def places(x, work, home=HOME, job=WORK):
    return [home[x]] + ([job[x]] if work and x in job else [])


def linked(x, y, work=False, home=HOME, ill=ILL, job=WORK):
    near = min(metres(p, q) for p in places(x, work, home, job) for q in places(y, work, home, job)) <= NEAR
    return near and abs(ill[x] - ill[y]) <= DAYS


def clusters(people=HOME, work=False, **world):
    left, found = sorted(people), []
    while left:
        group, todo = set(), [left[0]]
        while todo:
            x = todo.pop()
            group.add(x)
            todo += [y for y in left if y not in group and y not in todo and linked(x, y, work, **world)]
        left = [x for x in left if x not in group]
        if len(group) > 1:
            found.append(''.join(sorted(group)))
    return found


def at_the_line(x):
    return SQUARE * abs(HOME[x][0] - CANAL)


def lines(table):
    return [sum(column) for column in zip(*table.values())]


if __name__ == '__main__':
    assert metres((0, 0), (3, 4)) == 250
    small = dict(home={'P': (0, 0), 'Q': (2, 0), 'R': (4, 0), 'S': (9, 0)}, ill={'P': 2, 'Q': 16, 'R': 30, 'S': 30}, job={'S': (4, 1)})
    assert clusters('PQRS', **small) == ['PQR'] and clusters('PQRS', work=True, **small) == ['PQRS'] and clusters('PRS', **small) == []
    assert lines({'a': (1, 2), 'b': (3, 4)}) == [4, 6]
    print('near_and_soon.py: five small cases are right')
