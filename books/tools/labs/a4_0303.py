"""Where the line is drawn, with a real vote. The lab holds only a list for each Kaypoh: how many of the 25 new sounds got
how many votes. Here the votes are taken: sounds are made by prepared luck, Kaypoh learns 40, 200 or 1,000 of them, and for
each new sound its nine nearest learned sounds vote. Then the book's own program, code/four_counts.py, counts the four kinds
of answer and works out the measures.

Nobody has measured these sounds. A pipe knocks often, with short gaps, and now and then only a few times. A person knocks a
few times, with long gaps, and now and then more like a pipe. So no line parts the two kinds without a mistake."""
import functools
import math

import four_counts
from kit import chance

#        knocks: middle and width, then the gap in tenths of a second: middle and width. One of the three ways is drawn by luck
WAYS = {'pipe': [(10, 6, 4, 5), (10, 6, 4, 5), (5, 4, 2, 2)],
        'person': [(4, 4, 9, 6), (4, 4, 9, 6), (7, 4, 7, 3)]}
NEW, LEARNED = (5055, 25), 507          # the seed and the number of the new sounds, and the seed of the learned ones
K = 9


def sounds(seed, n):
    luck = chance(seed)
    around = lambda middle, width: max(1, math.floor(middle + width * (luck() + luck() + luck() - 1.5) + 0.5))
    made = []
    for i in range(n):
        maker = 'person' if i % 5 in (1, 3) else 'pipe'
        a, b, c, d = WAYS[maker][int(3 * luck())]
        made.append(((around(a, b), around(c, d)), maker))
    return made


@functools.lru_cache(None)
def votes(known):
    """For each new sound: who made it, and how many of its nine nearest learned sounds were persons."""
    learned = sounds(LEARNED, known)
    out = []
    for place, maker in sounds(*NEW):
        nearest = sorted(range(known), key=lambda i: (four_counts.far(place, learned[i][0]), i))[:K]    # of two that are equally far, the one learned first
        out.append((maker, sum(learned[i][1] == 'person' for i in nearest)))
    return out


def run(s):
    said = [(maker, 'person' if n >= s['need'] else 'pipe') for maker, n in votes(s['known'])]
    tp, fp, fn, tn = four_counts.four(said, yes='person')
    m = four_counts.measures(tp, fp, fn, tn)
    return {'found': tp, 'accused': fp, 'missed': fn, 'peace': tn, 'right': tp + tn,
            'precision': float(m['precision']), 'recall': float(m['recall']), 'accuracy': float(m['accuracy'])}


if __name__ == '__main__':              # the lists that stand in site/labs/a4-0303.js
    for n in (40, 200, 1000):
        print(n, {maker: [sum(m == maker and v == x for m, v in votes(n)) for x in range(K + 1)] for maker in ('person', 'pipe')})
