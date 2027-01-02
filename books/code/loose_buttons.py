"""Ten loose buttons from a tailor's tin: the model of the problem set of A4.2, "One button is missing".
Three people have measured how wide the buttons are, each in another unit, and they wrote down only the numbers. The
ligne is real: buttons are sold by it, and 40 lignes are one inch. The tailor, the tin and the ten buttons are invented.

  mm(number, unit)             a width in millimetres
  cut(values, kinds)           the best single cut through a column: how many values stand on its wrong side at least?
  kinds_of(steps)              how many drawers does a cabinet need, one for every kind?
  material(width, thickness)   two columns joined into one: width x width x thickness
  scaled(value, low, high)     min-max: where a value stands between the smallest and the largest

This file states no answer.
    python3 books/code/loose_buttons.py      tests them with small cases that were worked out by hand
"""
import math

INCH = 25.4
MM_IN = {'millimetre': 1, 'inch': INCH, 'ligne': INCH / 40}

# letter: the width as somebody wrote it down, the thickness in millimetres, the holes, the garment
BUTTONS = {
    'A': (13, 2.5, 4, 'shirt'), 'B': (1, 5, 4, 'jacket'), 'C': (0.6, 3, 2, 'jacket'), 'D': (10, 2, 4, 'shirt'), 'E': (18, 2, 4, 'jacket'),
    'F': (18, 2.6, 4, 'shirt'), 'G': (12, 4.5, 2, 'shirt'), 'H': (21, 4, None, 'jacket'), 'J': (34, 6, 4, 'jacket'), 'K': (9, 2.2, 2, 'shirt'),
}


def mm(number, unit):
    return number * MM_IN[unit]


def cut(values, kinds):
    """Put a limit between two values (or beside all of them). Each side is called by the kind that most of its values have."""
    def wrong(side):
        return len(side) - max((side.count(k) for k in set(side)), default=0)
    limits = [-math.inf] + sorted(set(values))
    return min(wrong([k for v, k in zip(values, kinds) if v <= limit]) + wrong([k for v, k in zip(values, kinds) if v > limit]) for limit in limits)


def kinds_of(steps):
    return math.prod(steps)


def material(width, thickness):
    return width * width * thickness


def scaled(value, low, high):
    return (value - low) / (high - low)


if __name__ == '__main__':
    assert mm(2, 'inch') == 50.8 and abs(mm(80, 'ligne') - 50.8) < 1e-9 and mm(7, 'millimetre') == 7
    assert cut([1, 2, 3, 4], 'aabb') == 0 and cut([1, 2, 3, 4], 'abab') == 1 and cut([1, 1], 'ab') == 1 and cut([5, 6, 7], 'aaa') == 0
    assert kinds_of((3, 2)) == 6 and material(10, 3) == 300 and scaled(6, 4, 8) == 0.5
    print('loose_buttons.py: nine small cases are right')
