"""Two ways to look for a repeat, done step by step. site/labs/b2-0401.js has a formula for each of them. Here the book's own
programs walk along the list, has_repeat for the pairs and counted_twice for the ticks, and a clock adds up the seconds."""
from functools import lru_cache

from counted_twice import counted_twice
from has_repeat import has_repeat


class Dish:
    """A dish that is like no other. Each comparison takes a second."""
    clock = 0

    def __eq__(self, other):
        Dish.clock += 1
        return self is other


@lru_cache(None)
def pairs(n):
    Dish.clock = 0
    assert has_repeat([Dish() for _ in range(n)]) is False
    return Dish.clock


def ticks(n, each, sheet):
    clock = [sheet]

    def dishes():
        for number in range(n):
            clock[0] += each                   # find it on the sheet and tick it
            yield number
    assert counted_twice(dishes(), 200) is False
    return clock[0]


def run(s):
    way = {'pairs': [pairs(n) for n in range(s['n'] + 1)], 'ticks': [ticks(n, s['c'], s['s']) for n in range(s['n'] + 1)]}
    done = sorted((seconds[-1], name) for name, seconds in way.items())
    longer = {'pairs': pairs(s['n'] + 1), 'ticks': ticks(s['n'] + 1, s['c'], s['s'])}
    return {'pairs': way['pairs'][-1], 'ticks': way['ticks'][-1], 'first': 'neither' if done[0][0] == done[1][0] else done[0][1],
            'more': {name: longer[name] - way[name][-1] for name in way}, 'way': way}
