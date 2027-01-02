"""Where the box hangs, told by its notebook. site/labs/a4-0306.js keeps sums and counts; here the box writes a line for every
night, and before each night it reads its whole notebook again: every mean is made afresh from the lines, as a fraction."""
from fractions import Fraction

# hall, bathroom, bedroom: what each would count on nights 1 to 12, one digit for each night, with A, B and C for 10, 11 and 12
HOMES = ['49AAAB9AB9AB 365675675666 122013021021', '454354543545 234234324323 899A89A98A99', '923212321322 768798789788 342534354343',
         '546546545654 232123123212 BA2BCABCABCB', '321211CBCCBB 567666766676 212013120121']


def run(s):
    table = [[int(x, 16) for x in row] for row in HOMES[s['home'] - 1].split()]
    marked = {4 + i for i, on in enumerate(s['tries']) if on}
    book = []                                                    # (night, room, knocks)

    def mean(room):
        lines = [k for _, r, k in book if r == room]
        return Fraction(sum(lines), len(lines))

    means, looks = [], []
    for night in range(1, 14):
        if night > 3:
            order = sorted(range(3), key=mean, reverse=True)
            assert mean(order[0]) > mean(order[1]), 'two rooms have the same mean'
            means.append([float(mean(r)) for r in range(3)])
            looks.append(order[0])
        if night == 13:
            break
        if night < 4:
            room = night - 1
        elif night in marked:                                    # the older of the two last lines
            room = min(order[1:], key=lambda r: max(n for n, q, _ in book if q == r))
        else:
            room = order[0]
        book.append((night, room, table[room][night - 1]))
    best = max(range(3), key=lambda r: sum(table[r]))
    return {'best': best, 'where': [r for _, r, _ in book], 'heard': [k for _, _, k in book], 'means': means, 'looks': looks,
            'nights': sum(r == best for _, r, _ in book), 'total': sum(k for _, _, k in book)}
