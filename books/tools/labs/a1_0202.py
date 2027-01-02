"""The picture desk, mat by mat. site/labs/a1-0202.js multiplies three numbers; here the file is written and its bytes
are counted. Every mat gets some number that its bits can hold, code/desks.py turns each number into a row of hands, and
every eight hands are packed into one byte."""
from desks import at_number_desk, row


def run(s):
    mats = [row((3 * x + 5 * y) % 2 ** s['b'], s['b']) for y in range(s['h']) for x in range(s['w'])]
    hands = ''.join(mats)
    packed = bytes(at_number_desk(hands[i:i + 8]) for i in range(0, len(hands), 8))
    layer = ''.join(m[0] for m in mats)                 # the first hand of every mat
    return {'mats': len(mats), 'bits': len(hands), 'bytes': len(packed),
            'layer': len([layer[i:i + 8] for i in range(0, len(layer), 8)])}
