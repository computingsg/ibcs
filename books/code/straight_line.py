# One straight line for a handful of points. Used by flat A4.3.1.
#
#   python3 books/code/straight_line.py
#
# A line is a pair: its slope and its intercept. All numbers are fractions, so nothing is rounded on the way.
# The five nights are in knocks.json. They were made for the book and not measured.
import json, pathlib
from fractions import Fraction

ROWS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())
FLATS = [flats for flats, _ in ROWS['water']]
KNOCKS = [knocks for _, knocks in ROWS['water']]


def mean(values):
    return sum(map(Fraction, values)) / len(values)


def says(line, xs):
    """What the line says for each x."""
    slope, intercept = line
    return [slope * x + intercept for x in xs]


def errors(line, xs, ys):
    """What was counted minus what the line says."""
    return [y - s for y, s in zip(ys, says(line, xs))]


def squares(line, xs, ys):
    return sum(e * e for e in errors(line, xs, ys))


def squares_with_the_mean(ys):
    """The same sum when one says the mean every time."""
    return sum((y - mean(ys)) ** 2 for y in ys)


def r_squared(line, xs, ys):
    return 1 - squares(line, xs, ys) / squares_with_the_mean(ys)


def best_line(xs, ys):
    """The line with the smallest sum of squared errors."""
    mx, my = mean(xs), mean(ys)
    slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return slope, my - slope * mx


def nothing_near_is_better(line, xs, ys, turn=Fraction(1, 20), lift=Fraction(1, 4), reach=40):
    """A second way to be sure: turn and lift the line a little, many times. Each time the sum of squares must grow."""
    here = squares(line, xs, ys)
    others = ((line[0] + i * turn, line[1] + j * lift) for i in range(-reach, reach + 1) for j in range(-reach, reach + 1) if i or j)
    return all(squares(other, xs, ys) > here for other in others)


if __name__ == '__main__':
    line = best_line(FLATS, KNOCKS)
    print(f'knocks = {line[0]} x flats + {line[1]}')
    print('night  flats  knocks  the line says  error  squared  from the mean, squared')
    for n, (x, y, s, e) in enumerate(zip(FLATS, KNOCKS, says(line, FLATS), errors(line, FLATS, KNOCKS)), 1):
        print(f'{n:5}{x:7}{y:8}{str(s):>15}{str(e):>7}{str(e * e):>9}{str((y - mean(KNOCKS)) ** 2):>24}')
    print('sums of squares:', squares(line, FLATS, KNOCKS), 'with the line,', squares_with_the_mean(KNOCKS), 'with the mean. R squared =', float(r_squared(line, FLATS, KNOCKS)))
