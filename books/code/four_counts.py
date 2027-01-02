"""How good is a box that says one of two words? What it said is held against what was there, and counted in four boxes.

  four(rows, yes)          rows are pairs (what was there, what the box said), and yes is the word that the box is there to
                           find. Gives four numbers: found, accused wrongly, missed, left in peace
  measures(tp, fp, fn, tn) accuracy, precision, recall and F1 score as fractions. None where one would have to divide by 0
  say(x)                   a fraction as the pages write it: two decimals, and a 5 at the end goes up
  word(place, known, k)    the word of most of the k nearest examples. When two examples are equally far at the edge, both
                           are tried, and the program stops if the word would hang on that
  rounds(n, k)             a list of n examples in k parts of equal size: for each round the first and the last number that
                           is tested, and how many are left to learn from

The sounds come from knocks.json, the rows of Blk 4, which nobody measured: they are made for the book.

    python3 books/code/four_counts.py      the worked example of unit A4.3.3: one neighbour, eight sounds
"""
import json
import pathlib
from collections import Counter
from fractions import Fraction
from itertools import combinations

ROWS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())
LEARNED = [(r['no'], (r['knocks'], r['gap']), r['maker']) for r in ROWS['labelled']]
LATER = [(r['no'], (r['knocks'], r['gap']), r['maker']) for r in ROWS['later']]


def four(rows, yes):
    n = Counter((was == yes, said == yes) for was, said in rows)
    return n[True, True], n[False, True], n[True, False], n[False, False]


def measures(tp, fp, fn, tn):
    part = lambda a, b: Fraction(a, b) if b else None
    return dict(accuracy=part(tp + tn, tp + fp + fn + tn), precision=part(tp, tp + fp), recall=part(tp, tp + fn),
                f1=part(2 * tp, 2 * tp + fp + fn))


def say(x, digits=2):
    whole = (abs(x) * 10 ** digits + Fraction(1, 2)).__floor__()
    text = f'{whole // 10 ** digits}.{whole % 10 ** digits:0{digits}d}'.rstrip('0').rstrip('.')
    return ('-' if x < 0 and whole else '') + text


def far(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def word(place, known, k):
    line = sorted((far(place, p), no, maker) for no, p, maker in known)
    edge = line[k - 1][0]
    sure = [m for d, _, m in line if d < edge]
    rim = [m for d, _, m in line if d == edge]
    words = set()
    for some in combinations(rim, k - len(sure)):
        votes = Counter(sure + list(some)).most_common()
        assert len(votes) == 1 or votes[0][1] > votes[1][1], f'as many votes for one word as for the other at {place}'
        words.add(votes[0][0])
    assert len(words) == 1, f'the word at {place} hangs on which of two equally far examples is counted'
    return words.pop()


def rounds(n, k):
    assert n % k == 0
    size = n // k
    return [(i * size + 1, (i + 1) * size, n - size) for i in range(k)]


if __name__ == '__main__':
    counts = four([(maker, word(place, LEARNED, 1)) for _, place, maker in LATER], yes='person')
    print('found, accused wrongly, missed, left in peace:', *counts)
    for name, value in measures(*counts).items():
        print(f'{name:10}{value}  =  {say(value)}')
