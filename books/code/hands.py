"""Numbers shown by people with a hand up or down, for flat A1.2.1.

A row of helpers stands in front of the teams. Each helper keeps one hand up (1) or down (0). As the teams see them, the
helper on the far right is worth 1, and every other helper is worth twice the one to the right. A row is a string of 0 and
1, the biggest worth first. In a computer the helpers are bits, eight of them are a byte, and four of them are a nibble,
which people write as one sign of hexadecimal: 0 to 9, then A to F for 10 to 15.

Every function works in the way that the page teaches, and the last lines compare it with Python's own conversions.
   python3 books/code/hands.py prints the worked example."""

SIGNS = '0123456789ABCDEF'


def worths(helpers):
    """What each helper is worth, from left to right: 8 4 2 1 for four helpers."""
    out = [1]
    while len(out) < helpers:
        out.insert(0, out[0] * 2)
    return out


def number(row):
    """Reads a row: adds what every raised hand is worth."""
    assert set(row) <= {'0', '1'}, 'a hand is up or down'
    return sum(w for w, hand in zip(worths(len(row)), row) if hand == '1')


def steps(n, helpers):
    """Makes a row: the biggest worth that fits is taken away, again and again. Returns the row and (before, worth, after)."""
    row, taken, left = '', [], n
    for w in worths(helpers):
        if w <= left:
            taken.append((left, w, left - w))
            left -= w
            row += '1'
        else:
            row += '0'
    assert left == 0, f'{helpers} helpers cannot show {n}'
    return row, taken


def row(n, helpers):
    return steps(n, helpers)[0]


def fours(r, start='right'):
    """Cuts a row in fours. From the right, as the rule is, or from the left, as the new scorer does."""
    if start == 'left':
        return [r[i:i + 4] for i in range(0, len(r), 4)]
    groups = []
    while r:
        groups.insert(0, r[-4:])
        r = r[:-4]
    return groups


def signs(r, start='right'):
    """A row in hexadecimal: one sign for each group of the cut."""
    return ''.join(SIGNS[number(g)] for g in fours(r, start))


def from_signs(s):
    """A number in hexadecimal, read from the left: what stands there so far is worth sixteen times as much at each new sign."""
    n = 0
    for sign in s:
        n = n * 16 + SIGNS.index(sign)
    return n


def hands(s):
    """Signs back to hands: four helpers for each sign."""
    return ''.join(row(SIGNS.index(sign), 4) for sign in s)


def from_behind(r):
    """The same helpers, seen by somebody who stands behind them."""
    return r[::-1]


def rows(helpers):
    """How many different rows there are. Each new helper can join every old row in two ways: with a hand down, or up."""
    return 1 if helpers == 0 else 2 * rows(helpers - 1)


def biggest(helpers):
    return number('1' * helpers)


def helpers_for(things):
    """The fewest helpers that have a row of its own for each of so many things."""
    h = 0
    while rows(h) < things:
        h += 1
    return h


def moves(a, b):
    """How many helpers must move a hand to turn one row into another."""
    assert len(a) == len(b)
    return sum(x != y for x, y in zip(a, b))


def other_end(s):
    """The bytes of a number in hexadecimal, sent from the other end: two signs are one byte."""
    assert len(s) % 2 == 0
    pairs = [s[i:i + 2] for i in range(0, len(s), 2)]
    return ''.join(reversed(pairs))


for h in range(1, 11):
    assert rows(h) == 2 ** h and biggest(h) == rows(h) - 1 and helpers_for(rows(h)) == h and helpers_for(rows(h) + 1) == h + 1
    for n in range(rows(h)):
        r = row(n, h)
        assert r == format(n, f'0{h}b') and number(r) == n == int(r, 2) == from_signs(signs(r)) and signs(r).lstrip('0') == (format(n, 'X') if n else '')
for s in ('0', '9', 'A', '10', 'FF', '13A', '2E6F03D8'):
    assert from_signs(s) == int(s, 16) == number(hands(s)) and len(hands(s)) == 4 * len(s)

if __name__ == '__main__':
    score = 214
    r, taken = steps(score, 8)
    print('the teams see', r, '=', ' + '.join(str(w) for _, w, _ in taken), '=', number(r))
    for before, w, after in taken:
        print(f'  {before} \u2212 {w} = {after}')
    print('in fours', fours(r), 'on the board', signs(r), '=', from_signs(signs(r)))
