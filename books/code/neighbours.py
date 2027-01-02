"""The nearest k rows vote. Each row is a sound of knocks.json with its two numbers and its maker, or any other list of places
with a label. Distances are squared and stay whole numbers: the root would leave the order as it is.

    python3 books/code/neighbours.py 9 3 1        knocks, gap, k: what the nearest k of the twelve sounds say

Flats A4.3.2, A4.3.3 and A4.3.10 use it. It stops when two rows are equally far at the edge and the answer would hang on which
of them counts."""
import json
import os
import sys


def rows(name='labelled'):
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, 'knocks.json'), encoding='utf-8') as f:
        return json.load(f)[name]


def sounds(name='labelled'):
    """The sounds as (number, (knocks, gap), maker)."""
    return [(r['no'], (r['knocks'], r['gap']), r['maker']) for r in rows(name)]


def squared(a, b):
    """The squared differences added up, column by column. A blank (None) is left out."""
    return sum((x - y) ** 2 for x, y in zip(a, b) if x is not None and y is not None)


def nearest(new, known):
    """known is a list of (name, place, label). Nearest first, as (squared distance, name, label)."""
    return sorted((squared(new, place), name, label) for name, place, label in known)


def vote(new, known, k):
    """(label, votes). The label is None when two labels have equally many votes."""
    line = nearest(new, known)
    edge = line[k - 1][0]
    sure = [label for d, _, label in line if d < edge]
    tied = [label for d, _, label in line if d == edge]
    need = k - len(sure)
    if len(tied) > need and len(set(tied)) > 1:
        raise ValueError('equally far at the edge: ' + str(line[:k + 2]))
    votes = sure + tied[:need]
    most = max(votes.count(label) for label in set(votes))
    first = sorted(label for label in set(votes) if votes.count(label) == most)
    return (first[0] if len(first) == 1 else None), {label: votes.count(label) for label in sorted(set(votes))}


if __name__ == '__main__':
    if len(sys.argv) == 4:
        a, b, k = map(int, sys.argv[1:])
        print(vote((a, b), sounds(), k)[0])
    else:
        print(__doc__)
