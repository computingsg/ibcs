"""One wrong number. site/labs/a4-0301.js knows how far one dot moves the line, and adds that to the right line. Here nobody knows
it: the book's own program lays its line through the five numbers as they were typed, in fractions."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'code'))
import straight_line as sl  # noqa: E402

FLATS = [2, 4, 6, 8, 10]


def run(s):
    typed = [2 * x + 26 for x in FLATS]
    typed[s['night'] - 1] += s['off']
    line = sl.best_line(FLATS, typed)
    return {'typed': typed, 'slope': float(line[0]), 'intercept': float(line[1]), 'says': [float(v) for v in sl.says(line, FLATS)],
            'errors': [float(e) for e in sl.errors(line, FLATS, typed)]}
