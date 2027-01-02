"""Wind and knocks, with the program of the flat: code/twelve_nights.py counts sets of letters as exact fractions. Here a night is
such a set, W for wind and K for knocks. Whether the left side tells anything comes from the other nights, without the usual
and without a lift: the right side is more likely with the left side exactly when it comes more often with it than without it."""
from fractions import Fraction

import twelve_nights


def run(s):
    rows = [frozenset(x for x, on in (('W', w), ('K', k)) if on) for w, k in zip(s['wind'], s['knock'])]
    left, right = ('W', 'K') if s['rule'] == 'wk' else ('K', 'W')
    have, usual = twelve_nights.count(left, rows), Fraction(twelve_nights.count(right, rows), len(rows))
    out = dict(left=have, right=twelve_nights.count(right, rows), both=twelve_nights.count(left + right, rows), confidence=None, usual=float(usual), lift=None, tells='nobody')
    if not have:
        return out
    with_left, without = [right in r for r in rows if left in r], [right in r for r in rows if left not in r]
    out['confidence'] = sum(with_left) / len(with_left)
    if usual:
        found = twelve_nights.rule(left, right, rows)
        out['lift'] = float(found['lift'])
        assert found['confidence'] == Fraction(sum(with_left), len(with_left))
    # with every night windy there is no other night to compare with, and the usual is the windy nights themselves
    gap = Fraction(sum(with_left), len(with_left)) - Fraction(sum(without), len(without)) if without else 0
    out['tells'] = 'more' if gap > 0 else 'less' if gap < 0 else 'same'
    return out
