# Marbles upstairs: a box on a battery, and four hours a night to listen. One round of breeding after the other. Used by flat A4.3.7.
#
#   python3 books/code/breed_a_night.py
#
# A night is a string of eight bits, one for each hour from 10 pm on: 1 means listen, 0 means sleep. Bits are counted from 1,
# from the left. The knocks of each hour are in knocks.json. They were made for the book and not measured.
import json, math, pathlib, random

KNOCKS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())['hours']
LASTS = 4                                           # hours that the battery lasts
WAKING = 2                                          # points that it costs to wake up


# ---- what a night is worth
def heard(night):
    """The knocks in the hours that the box listens, one number for each hour."""
    return [k for k, bit in zip(KNOCKS, night) if bit == '1']


def wakes(night):
    """How often it wakes up: each 1 with no 1 before it."""
    return sum(1 for i, bit in enumerate(night) if bit == '1' and (i == 0 or night[i - 1] == '0'))


def points(night, lasts=LASTS):
    """lasts=None leaves out the line about the battery."""
    if lasts is not None and night.count('1') > lasts: return 0
    return sum(heard(night)) - WAKING * wakes(night)


# ---- the steps of a round
def best_two(nights, worth=points):
    """The two best, the better one first. Stops if there is a tie, because then the learner could not know whom to take."""
    order = sorted(nights, key=worth, reverse=True)
    assert worth(order[0]) > worth(order[1]) > worth(order[2]), 'two nights are worth the same'
    return order[0], order[1]


def cut(one, two, after):
    """Both are cut after the same place, and the ends change places."""
    return one[:after] + two[after:], two[:after] + one[after:]


def flip(night, bit):
    return night[:bit - 1] + '10'[int(night[bit - 1])] + night[bit:]


def one_round(nights, chance):
    """chance: the cut comes after this bit, this bit flips in child 1, this one in child 2.
    Gives back the parents, the children after the cut, and the children after the flip."""
    after, first, second = chance
    parents = best_two(nights)
    children = cut(*parents, after)
    return parents, children, (flip(children[0], first), flip(children[1], second))


START = ('10100001', '11000010', '00001001', '00010001')                # four nights that chance made
CHANCE = ((2, 3, 1), (3, 7, 7), (6, 8, 2), (2, 6, 5))                   # the printed list of chance, one line for a round


def rounds(nights=START, chance=CHANCE):
    """All rounds of the list, one after the other. The parents stay, and the children take the places of the other two."""
    out = []
    for line in chance:
        out.append(one_round(nights, line))
        nights = (*out[-1][0], *out[-1][2])
    return out


def every_night():
    return [format(n, f'0{len(KNOCKS)}b') for n in range(2 ** len(KNOCKS))]


# ---- a walk to other blocks: the string is an order, and the points are the squares of the walk, along the lines of the grid
BLOCKS = {31: (0, 0), 32: (1, 4), 33: (5, 1), 34: (6, 5), 35: (2, 7), 36: (8, 2)}
HOME = 31
WALKS = ((33, 36, 35, 32, 34), (34, 33, 35, 36, 32))


def legs(order):
    """The pieces of the walk: from home through all the blocks and back home."""
    stops = (HOME, *order, HOME)
    return [abs(BLOCKS[a][0] - BLOCKS[b][0]) + abs(BLOCKS[a][1] - BLOCKS[b][1]) for a, b in zip(stops, stops[1:])]


# ---- a post boat with many islands: a program that breeds, with a lot of chance in it
ISLANDS = 14
def sea(seed=14):
    """The harbour in the middle and the islands round it, in km."""
    chance = random.Random(seed)
    return [(0, 0)] + [(chance.randint(-28, 28), chance.randint(-20, 20)) for _ in range(ISLANDS)]


def tour_length(places, order):
    stops = [0, *order, 0]
    return sum(math.dist(places[a], places[b]) for a, b in zip(stops, stops[1:]))


def breed_tours(places, seed, many=30, last=400):
    """The two best stay. A parent is the better one of two that chance draws. The child keeps the front of one parent and takes
    the rest from the other. Half of the children get a small change by chance, after which the order is still an order.
    Gives back the shortest tour so far after each round."""
    chance, n = random.Random(seed), len(places) - 1
    tours = [chance.sample(range(1, n + 1), n) for _ in range(many)]
    length = lambda order: tour_length(places, order)
    shortest = []
    for _ in range(last):
        tours.sort(key=length)
        new = tours[:2]
        draw = lambda: tours[min(chance.randrange(many), chance.randrange(many))]
        while len(new) < many:
            one, two = draw(), draw()
            after = chance.randint(1, n - 1)
            child = one[:after] + [x for x in two if x not in one[:after]]
            if chance.random() < .5:
                i, j = chance.sample(range(n), 2)
                child[i], child[j] = child[j], child[i]
            new.append(child)
        tours = new
        shortest.append(min(map(length, tours)))
    return shortest


# ---- parents by a wheel: as many fields as points
def fields(worth):
    """{name: points} -> {name: (first field, last field)}"""
    out, at = {}, 0
    for name, p in worth.items():
        out[name] = (at + 1, at + p)
        at += p
    return out


# ---- a machine that makes one colour after the other, and is washed in between: minutes from the first colour to the second
WASHING = {'yellow': dict(red=10, blue=15, black=5), 'red': dict(yellow=30, blue=15, black=10),
           'blue': dict(yellow=45, red=25, black=10), 'black': dict(yellow=60, red=50, blue=40)}


def washing(order):
    return sum(WASHING[a][b] for a, b in zip(order, order[1:]))


if __name__ == '__main__':
    print('the knocks of a usual night, from 10 pm:', *KNOCKS)
    for night in START: print(f'  {night}: {points(night)} points')
    parents, children, flipped = rounds()[0]
    print('round 1: parents', *parents, '| after the cut', *children, '| after the flip', *flipped)
    print('  the children now have', *(f'{points(n)} points' for n in flipped))
