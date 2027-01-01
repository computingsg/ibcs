"""One row of eight players, and four desks that read it: a number, a letter, mats or a loudness. Flat A1.2.2.
A row is a string of eight signs, 1 for a hand that is up and 0 for a hand that is down. The first hand is worth 128.
The same file works out the sizes of text, pictures, sounds and videos, and draws the cheer that the flat measures.
Used by make_a1_0202_data.py. Nothing here is rounded unless it says so."""
import math

WORTH = (128, 64, 32, 16, 8, 4, 2, 1)
DESKS = ('number desk', 'letter desk', 'picture desk', 'loudness desk')
LOUDEST = 255


# ---------- the four desks ----------
def row(number, hands=8):
    """The row that shows a whole number. The number must fit."""
    assert 0 <= number < 2 ** hands, f'{number} does not fit in {hands} hands'
    return format(number, f'0{hands}b')


def at_number_desk(r):
    """Add up what the raised hands are worth."""
    return sum(w for w, hand in zip(WORTH[-len(r):], r) if hand == '1')


def at_letter_desk(r):
    """The sign with this number in ASCII. The list ends at 127, so some rows have no sign."""
    n = at_number_desk(r)
    return chr(n) if 32 <= n < 127 else None


def at_picture_desk(r, width=8):
    """Mats laid row after row: a list of strings, each as wide as the picture."""
    assert len(r) % width == 0, 'the last row of mats would have a hole'
    return [r[i:i + width] for i in range(0, len(r), width)]


def at_loudness_desk(r):
    """A share of the loudest cheer, from 0 to 1."""
    return at_number_desk(r) / LOUDEST


def differ(a, b):
    """The worths of the hands that are not the same in two rows."""
    return [w for w, x, y in zip(WORTH, a, b) if x != y]


# ---------- sizes, in bits ----------
def values(bits):
    return 2 ** bits


def bits_for(how_many):
    """The fewest bits that give every one of so many things a pattern of its own."""
    bits = 0
    while values(bits) < how_many:
        bits += 1
    return bits


def text_bits(text):
    """A text in UTF-8: one to four bytes for each code."""
    return 8 * len(text.encode('utf-8'))


def picture_bits(width, height, depth):
    return width * height * depth


def sound_bits(rate, depth, seconds):
    return rate * depth * seconds


def video_bits(width, height, depth, frames, seconds, sound=0):
    return picture_bits(width, height, depth) * frames * seconds + sound


def in_bytes(bits):
    assert bits % 8 == 0
    return bits // 8


# ---------- the cheer: a level from 0 to 7 at any moment of four seconds ----------
# The cheer passes through these points. Between them it is smooth. A clap comes between two of the points.
CHEER = ((0.0, 2), (0.5, 4), (1.0, 6), (1.5, 5), (2.0, 3), (2.5, 2), (3.0, 2), (3.5, 1), (4.0, 1))
CLAP = (2.75, 7, 0.085)   # when, how loud, and how short


def cheer(t):
    """The level at the moment t: a smooth line through the points, and the clap on top of it."""
    points = CHEER
    i = min(max(j for j, p in enumerate(points) if p[0] <= t), len(points) - 2)
    (t0, a), (t1, b) = points[i], points[i + 1]
    before, after = points[max(i - 1, 0)], points[min(i + 2, len(points) - 1)]
    step = t1 - t0
    # the slope at each end: 0 where the cheer turns, so that it never passes a level that is not in the list
    slope = lambda p, q, r: 0 if (q[1] - p[1]) * (r[1] - q[1]) <= 0 else (r[1] - p[1]) / (r[0] - p[0])
    m0, m1 = slope(before, points[i], points[i + 1]), slope(points[i], points[i + 1], after)
    u = (t - t0) / step
    level = (2 * u ** 3 - 3 * u ** 2 + 1) * a + (u ** 3 - 2 * u ** 2 + u) * step * m0 + (-2 * u ** 3 + 3 * u ** 2) * b + (u ** 3 - u ** 2) * step * m1
    when, loud, short = CLAP
    return max(level, loud * math.exp(-((t - when) / short) ** 2))


def samples(rate, seconds, of=cheer):
    """What is written down: one whole level at each moment, the first at 0."""
    return [round(of(i / rate)) for i in range(int(rate * seconds))]


def line(rate, seconds, of=cheer):
    """The wave as points for a drawing."""
    return [[round(i / rate, 3), round(of(i / rate), 3)] for i in range(int(rate * seconds) + 1)]


if __name__ == '__main__':
    r = row(77)
    print(r, at_number_desk(r), at_letter_desk(r), at_picture_desk(r), round(100 * at_loudness_desk(r)), '%')
    print('twice a second:', samples(2, 4), ' four times:', samples(4, 4))
