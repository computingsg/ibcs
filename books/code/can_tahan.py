"""Sixteen jars of sambal and five people who taste them. The model of the problem set of A4.3, "Can tahan?".
Sambal is a paste of pounded chillies. Each jar has a slip that says how many spoons of chilli and of sugar are in it, and
what else: B for belacan (a paste of shrimps), L for lime, T for tamarind. Most of the five say "can" (can tahan: we can
stand it) or "cannot". Estate, jars and all numbers are invented.

  squares(p, q)                 how far apart two jars are, as a sum of two squares
  nearest(jar, k, known)        the k nearest jars of the known ones. It stops when two are equally far at the edge
  vote(jar, k, known)           what most of them say
  rule(first, second, jars)     how often a rule holds: first, both, second, confidence and lift
  groups(starts, points)        k-means: nearest centre, then the mean, until the centres rest
  line(points)                  the best straight line, its errors and R squared
  judged(stand, cannot, hits, wrong)   accuracy and recall of a model that looks for "cannot"

A page takes its rows from here, and this file states no answer.
    python3 books/code/can_tahan.py      tests the functions with small cases that were worked out by hand
"""
from fractions import Fraction

#       chilli, sugar, what else is in it, what most of the tasters say
JARS = {1: (8, 7, 'L', 'can'), 2: (6, 1, 'BL', 'cannot'), 3: (5, 4, 'BT', 'can'), 4: (4, 5, 'BL', 'can'),
        5: (5, 2, 'L', 'cannot'), 6: (8, 4, 'BL', 'cannot'), 7: (1, 7, 'BL', 'can'), 8: (2, 1, 'L', 'can'),
        9: (7, 2, 'T', 'cannot'), 10: (2, 4, 'L', 'can'), 11: (10, 2, 'L', 'cannot'), 12: (3, 6, 'BL', 'cannot')}
LATER = {13: (3, 7, 'L', 'can'), 14: (3, 1, '?', 'cannot'), 15: (1, 6, 'BL', 'can'), 16: (9, 2, 'L', 'cannot')}
GLASSES = {2: 5, 4: 4, 6: 8, 8: 12, 10: 11}            # spoons of chilli, and the glasses of water that the tasters drank
TASTERS = 5


def squares(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def nearest(jar, k, known=JARS):
    row = sorted((squares(jar, known[n]), n) for n in known)
    assert k == len(row) or row[k - 1][0] < row[k][0], 'two jars are equally far away at the edge'
    return [n for _, n in row[:k]]


def vote(jar, k, known=JARS):
    words = [known[n][3] for n in nearest(jar, k, known)]
    most = max(set(words), key=words.count)
    assert words.count(most) * 2 > k, 'no word has more than half of the votes'
    return most


def rule(first, second, jars):
    a, b = {n for n in jars if first(jars[n])}, {n for n in jars if second(jars[n])}
    confidence = Fraction(len(a & b), len(a))
    return {'first': len(a), 'both': len(a & b), 'second': len(b), 'confidence': confidence, 'lift': confidence / Fraction(len(b), len(jars))}


def groups(starts, points):
    centres = [tuple(map(Fraction, points[n][:2])) for n in starts]
    while True:
        found = [[] for _ in centres]
        for n in points:
            far = [squares(points[n], c) for c in centres]
            assert far.count(min(far)) == 1, 'a jar is equally far from two centres'
            found[far.index(min(far))].append(n)
        new = [tuple(Fraction(sum(points[n][i] for n in g), len(g)) for i in (0, 1)) for g in found]
        if new == centres:
            return found, centres
        centres = new


def line(points):
    n, mx, my = len(points), Fraction(sum(points), len(points)), Fraction(sum(points.values()), len(points))
    slope = sum((x - mx) * (y - my) for x, y in points.items()) / sum((x - mx) ** 2 for x in points)
    start = my - slope * mx
    errors = [y - (slope * x + start) for x, y in points.items()]
    left, around = sum(e * e for e in errors), sum((y - my) ** 2 for y in points.values())
    return {'slope': slope, 'start': start, 'errors': errors, 'squares': left, 'mean': my, 'around': around, 'r2': 1 - left / around}


def judged(stand, cannot, hits, wrong):
    return {'accuracy': Fraction(hits + stand - wrong, stand + cannot), 'recall': Fraction(hits, cannot), 'precision': Fraction(hits, hits + wrong)}


if __name__ == '__main__':
    small = {1: (0, 0, 'L', 'can'), 2: (1, 0, 'L', 'can'), 3: (5, 5, 'T', 'cannot'), 4: (6, 5, 'T', 'cannot')}
    assert squares((1, 2), (4, 6)) == 25 and nearest((0, 1), 2, small) == [1, 2] and vote((5, 4), 1, small) == 'cannot'
    assert vote((1, 1), 3, small) == 'can'
    r = rule(lambda j: 'L' in j[2], lambda j: j[3] == 'can', small)
    assert (r['first'], r['both'], r['second'], r['confidence'], r['lift']) == (2, 2, 2, 1, 2)
    assert groups((1, 2), small) == ([[1, 2], [3, 4]], [(Fraction(1, 2), 0), (Fraction(11, 2), 5)])
    f = line({0: 1, 1: 3, 2: 5})
    assert (f['slope'], f['start'], f['squares'], f['r2']) == (2, 1, 0, 1)
    assert line({0: 0, 1: 3, 2: 0})['r2'] == 0
    assert judged(6, 4, 3, 1) == {'accuracy': Fraction(4, 5), 'recall': Fraction(3, 4), 'precision': Fraction(3, 4)}
    print('can_tahan.py: the jar, the vote, the rule, the groups, the line and the judge work on the small cases')
