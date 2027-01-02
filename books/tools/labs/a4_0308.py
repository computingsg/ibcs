"""One neuron and its line. The sums and the answers come from the book's own neuron, code/one_small_sum.py. The ends of the line
come from a walk round the field: on each of its four sides, the place where the sum goes through 0 parts the side in the ratio of
the sums at its two corners. site/labs/a4-0308.js solves for knocks and for the gap instead."""
import pathlib
import sys
from fractions import Fraction

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'code'))
import one_small_sum as book  # noqa: E402

TO = 13
NIGHTS = {1: dict(pipe=dict(A=(9, 9), D=(5, 1), F=(11, 6)), person=dict(B=(4, 7), C=(3, 1), E=(7, 12))),
          2: dict(pipe=dict(B=(10, 3), C=(12, 5), F=(4, 9)), person=dict(A=(2, 2), D=(7, 6), E=(11, 10)))}


def line(weights, bias):
    corners, found = [(0, 0), (TO, 0), (TO, TO), (0, TO)], set()
    for p, q in zip(corners, corners[1:] + corners[:1]):
        at, to = book.total(weights, bias, p), book.total(weights, bias, q)
        if at == to or at * to > 0:                                # the sum stays as it is, or keeps its sign
            continue
        part = Fraction(at, at - to)
        found.add(tuple(a + part * (b - a) for a, b in zip(p, q)))
    return [[float(x), float(y)] for x, y in sorted(found)] if len(found) == 2 else None


def run(s):
    weights, night = (s['w1'], s['w2']), NIGHTS[s['night']]
    made = {name: maker for maker, some in night.items() for name in some}
    at = {name: place for some in night.values() for name, place in some.items()}
    out = {name: book.says(book.neuron(weights, s['b'], at[name])) for name in 'ABCDEF'}
    return {'sums': [book.total(weights, s['b'], at[name]) for name in 'ABCDEF'], 'out': list(out.values()),
            'right': sum(out[name] == made[name] for name in out), 'ends': line(weights, s['b'])}
