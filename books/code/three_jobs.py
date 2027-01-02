# Marbles upstairs, the first night: one box on a ceiling, and three ways for it to learn. Used by flat A4.1.1.
#
#   python3 books/code/three_jobs.py
#
# A sound is a pair: knocks in one burst, and the gap between the first two in tenths of a second. What differs between the
# three jobs is what comes with the sounds: the name of the maker, nothing at all, or points for what the box did.
# The rows are in knocks.json. They were made for the book and not measured.
import json, math, pathlib

ROWS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())
LABELLED = {r['no']: r for r in ROWS['labelled']}
ALONE = [tuple(s) for s in ROWS['unlabelled']]


# ---- 1. names come with the sounds: a new sound gets the name of the one that it is most like
def most_like(sound, examples):
    """examples: a list of (sound, name). Gives back the nearest example, and stops if two are equally near."""
    far = sorted((math.dist(sound, s), s, name) for s, name in examples)
    assert far[0][0] < far[1][0], f'{sound} is equally near to two examples'
    return far[0][1], far[0][2]


# ---- 2. nothing comes with them: put alike ones together
def heaps(sounds, how_many=2):
    """Every sound begins as a heap of its own. The two heaps with the nearest neighbours are joined until enough are left."""
    piles = [[s] for s in sounds]
    while len(piles) > how_many:
        _, a, b = min((min(math.dist(p, q) for p in piles[a] for q in piles[b]), a, b) for a in range(len(piles)) for b in range(a))
        piles[b] += piles.pop(a)
    return sorted(sorted(p, reverse=True) for p in piles)[::-1]


# ---- 3. points come with what it did: try each setting once, then keep to the one that paid best
def points(caught, for_nothing):
    """One point for each sound that woke the box, one off for each time that it woke up for nothing."""
    return caught - for_nothing


def best_ear(nights, pays=points):
    """nights: {setting of the ear: (sounds caught, times woken for nothing)}"""
    paid = {ear: pays(*n) for ear, n in nights.items()}
    top = max(paid.values())
    assert list(paid.values()).count(top) == 1, 'two settings paid the same'
    return max(paid, key=paid.get)


NIGHTS = {'sharp': (38, 45), 'dull': (11, 0), 'middle': (30, 6)}


# ---- a sound as a picture: time runs to the right, pitch goes up. 2 is dark, 1 is pale, 0 is silence
SIDE = 40


def picture(knocks=(), hum=None, side=SIDE):
    """knocks: the columns in which a knock begins. A knock has every pitch at once and is gone in no time, so it is an
    upright line. hum: a row, counted from the bottom. A hum keeps to one pitch and goes on, so it is a level line."""
    grid = [[0] * side for _ in range(side)]
    for n, x in enumerate(knocks):
        high = side - 4 - 3 * n                     # each knock is a little weaker than the one before
        for y in range(high):
            grid[side - 1 - y][x] = 2 if y < high - 8 else 1
            if x + 1 < side and y < high // 3: grid[side - 1 - y][x + 1] = max(grid[side - 1 - y][x + 1], 1)
    if hum is not None:
        for x in range(side): grid[side - 1 - hum][x] = 2
    return grid


# ---- what names cost: somebody climbs the stairs, greets, asks, and listens
VISIT = 15                                          # minutes


def hours(names, minutes=VISIT):
    return names * minutes / 60


if __name__ == '__main__':                          # the worked example of the flat
    names = [((LABELLED[n]['knocks'], LABELLED[n]['gap']), LABELLED[n]['maker']) for n in (1, 2, 8, 9)]
    print('names came with them:  ', names)
    print('nothing came with them:', heaps(ALONE[2:4] + [ALONE[5], ALONE[7]]))
    print('points came with them: ', {ear: points(*NIGHTS[ear]) for ear in ('sharp', 'dull')})
    print('one knock and a hum, as a picture (every second row):')
    for row in picture([8], 13)[::2]: print('   ', ''.join(' .#'[v] for v in row))
