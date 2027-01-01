"""The score board beside the hard court: each digit is made of seven bars of light, a to g.
The model of the block party of floor A1.2. The estate, the board and its controller are invented. The bytes are the
usual ones for such a display: https://en.wikichip.org/wiki/7_segment_display lists the same ten.

Bar a is on top. Then the letters go round clockwise, b, c, d, e, f, and g is the one in the middle. A small controller
keeps one byte for each digit. Its first bit drives no bar, and the other seven stand for g, f, e, d, c, b, a.

  byte_of(bars)                 the byte that lights these bars
  lit(byte, dead='', by=1)      the bars that light up. dead: bars that never do. by=0: a board that lights a bar with a 0
  digit(bars)                   the digit that has exactly these bars, or None
  hexa(byte), bits(byte)        two ways to write a byte
  still_right(dead)             the digits that look right although these bars stay dark
  mixed_up(dead)                the digits that turn into another digit, and into which
  column(bar, teams)            the output of the circuit of one bar, for the teams 0, 1, 2 and so on
  photo(width, height, n)       the bytes of a photo with n bytes for each pixel
  text(s)                       the bytes of a text that needs one byte for each character

A page takes its drawings and its numbers from them, and this file states no answer.
Run it by itself for its tests."""
BARS = 'abcdefg'
# the ten digits as the board draws them: this is the picture, and everything else is worked out from it
DIGITS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']


def byte_of(bars):
    return sum(1 << BARS.index(x) for x in set(bars))


def lit(byte, dead='', by=1):
    return ''.join(x for i, x in enumerate(BARS) if (byte >> i & 1) == by and x not in dead)


def digit(bars):
    return next((n for n, d in enumerate(DIGITS) if set(d) == set(bars)), None)


def hexa(byte):
    return format(byte, '02X')


def bits(byte):
    return format(byte, '08b')


def still_right(dead):
    return [n for n, d in enumerate(DIGITS) if lit(byte_of(d), dead) == d]


def mixed_up(dead):
    seen = {n: digit(lit(byte_of(d), dead)) for n, d in enumerate(DIGITS)}
    return {n: k for n, k in seen.items() if k is not None and k != n}


def column(bar, teams=8):
    return [int(bar in DIGITS[n]) for n in range(teams)]


def photo(width, height, n):
    return sum(n for _ in range(height)) * width


def text(s):
    assert all(ord(ch) < 128 for ch in s), 'one byte for each character: letters, digits and signs of the old list only'
    return sum(1 for _ in s)


def tests():
    for n, d in enumerate(DIGITS):
        b = byte_of(d)
        assert lit(b) == d and digit(lit(b)) == n and bits(b)[0] == '0' and int(hexa(b), 16) == b
        assert set(lit(b, by=0)) == set(BARS) - set(d) and lit(255 - b, by=0) == d, 'a board that lights with a 0 wants every bit turned round'
    assert len({frozenset(d) for d in DIGITS}) == 10, 'ten digits, ten shapes'
    assert digit('') is None and lit(0) == '' and all(len(still_right(x)) + sum(x in d for d in DIGITS) == 10 for x in BARS)
    print('seven_bars.py: every test passed')


if __name__ == '__main__':
    tests()
