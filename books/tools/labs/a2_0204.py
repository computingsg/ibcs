"""Who needs a router? The laptop, the printer and their subnets, worked out with the book's own program, code/first_bits.py,
on whole addresses. site/labs/a2-0204.js compares the two last numbers bit by bit."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'code'))
import first_bits as first  # noqa: E402

NET, LAPTOP = '198.51.100.', 97


def run(s):
    n = int(''.join(map(str, s['b'])), 2)
    mine, other = NET + str(LAPTOP), NET + str(n)
    there = first.subnet(other, s['p'])
    last = lambda address: int(address.rsplit('.', 1)[1])
    parts = [[p, last(first.subnet(mine, p).network), last(first.subnet(mine, p).broadcast)] for p in range(24, s['p'] + 1)]
    kind = ('taken' if other == mine else 'first' if other == there.network else 'last' if other == there.broadcast
            else 'one' if there == first.subnet(mine, s['p']) else 'two')
    return {'n': n, 'apart': abs(n - LAPTOP), 'same': first.shared(mine, other) - 24, 'parts': parts, 'is': kind}
