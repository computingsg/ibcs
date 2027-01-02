"""Three models for one box on a ceiling. Each says pipe or person from the knocks and the gap of a sound.

    python3 books/code/three_boxes.py 12 1        knocks, gap: what each of the three says

Flat A4.3.10 uses it. The five nearest sounds vote (neighbours.py), two questions are asked one after the other, and a
neuron works out one small sum. All three have learned from the same twelve rows of knocks.json, which were made for the
book and not measured. What a model keeps and how much work one answer takes are counted here as well."""
import sys
from math import comb

from neighbours import nearest, sounds, vote

LEARNED, LATER = sounds('labelled'), sounds('later')


def five_nearest(sound, known=LEARNED): return vote(sound, known, 5)[0]


def questions(sound):
    """(what the two questions say, how many of them were asked)"""
    knocks, gap = sound
    if knocks >= 7: return 'pipe', 1
    return ('person' if gap >= 6 else 'pipe'), 2


def total(sound): return sound[0] - sound[1] + 2
def neuron(sound): return 'pipe' if total(sound) > 0 else 'person'


MODELS = {'five nearest': five_nearest, 'two questions': lambda s: questions(s)[0], 'neuron': neuron}


def score(model, rows=LATER):
    """(how many rows it names rightly, the numbers of the rows that it gets wrong)"""
    wrong = [no for no, place, maker in rows if model(place) != maker]
    return len(rows) - len(wrong), wrong


def first_five(sound): return [no for _, no, _ in nearest(sound, LEARNED)[:5]]


# ---- what a model keeps when it has learned n sounds, and the work for one answer
def keeps(model, n): return {'five nearest': n, 'two questions': 2, 'neuron': 3}[model]
def distances(model, n): return n if model == 'five nearest' else 0


# ---- luck: a box that is right with the chance p each time, and how often it gets at least so many of n
def at_least(right, n, p): return sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(right, n + 1))


if __name__ == '__main__':
    if len(sys.argv) == 3:
        sound = tuple(map(int, sys.argv[1:]))
        for name, model in MODELS.items(): print(name.ljust(14), model(sound))
    else:
        print(__doc__)
