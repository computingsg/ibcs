"""The answers to the fresh questions of unit A4.3.8 (site/fresh/a4-0308.js), worked out again.

Nothing here reads the script, and each answer is found in another way than there. A rule in words is carried out step by step,
and its weights are found by asking what one more cloud does. Every bias is tried instead of comparing two sums. A neuron that
learns keeps no weights here: it counts how often each example was added or taken away. The slope of a loss is measured by a small
step to both sides, with exact fractions. Lines and biases of a network are made one by one and counted. And which function has
made which numbers is told from the numbers alone, as a learner has to do it."""
import math
import re
from fractions import Fraction


def step(s):
    return 1 if s > 0 else 0


# ---------- question 1: a rule in words ----------
TIMES = {'': 1, 'twice': 2, 'three times': 3, 'four times': 4}


def carry_out(rule, clouds, wind):
    """The sum that is left when the rule is carried out line by line."""
    left = 0
    for line in rule:
        does, what, number, times = re.fullmatch(r'(Take away|Take|Add|Begin with) (?:the (clouds|wind)|(\d+)) ?(twice|three times|four times|)', line).groups()
        for _ in range(TIMES[times]):
            amount = int(number) if number else {'clouds': clouds, 'wind': wind}[what]
            left += -amount if does == 'Take away' else amount
    return left


def words(spec):
    nothing = carry_out(spec['rule'], 0, 0)
    sums = [carry_out(spec['rule'], *moment) for moment in spec['at']]
    return [carry_out(spec['rule'], 1, 0) - nothing, carry_out(spec['rule'], 0, 1) - nothing, nothing, [str(s) for s in sums], [str(step(s)) for s in sums]]


# ---------- question 2: the bias ----------
def bias(spec):
    (one, two), rows = spec['weights'], spec['rows']

    def says(row, b):
        return 'fell' if Fraction(row[0]) * one + Fraction(row[1]) * two + b > 0 else 'stayed'

    def right(b):
        return sum(says(row, b) == row[2] for row in rows)
    old, now = spec['old'], spec['now']
    more = sum(says(r, now) == 'fell' for r in rows) - sum(says(r, old) == 'fell' for r in rows)
    sides = [n for n, row in enumerate(rows, 1) if says(row, old) != says(row, now)]
    assert len(sides) == 2, sides
    good = any(right(Fraction(b, 2)) == len(rows) for b in range(-120, 121))
    # the largest bias with which one that fell still counts as staying, and the largest with which all that stayed do so: the two sums, turned round
    least = -max(b for b in range(-60, 61) if any(says(r, b) == 'stayed' for r in rows if r[2] == 'fell'))
    most = -max(b for b in range(-60, 61) if all(says(r, b) == 'stayed' for r in rows if r[2] == 'stayed'))
    return ['more often' if more > 0 else 'less often', *sides, right(old), right(now), least, most, 'there is one' if good else 'there is none']


# ---------- question 3: learning from zeros ----------
def epoch(spec):
    rows, tally, after, fixes = spec['rows'], [0] * 4, [], []

    def total(x, y):                                                      # every example that was added or taken away has its say
        return sum(n * (x * spots + y * size + 1) for n, (spots, size, _) in zip(tally, rows))

    def numbers():
        return [str(sum(n * row[k] for n, row in zip(tally, rows))) for k in (0, 1)] + [str(sum(tally))]
    for line in range(12):
        if line == 8:
            last = total(*spec['asked'])
        spots, size, real = rows[line % 4]
        says = 'A' if total(spots, size) > 0 else 'B'
        if says != real:
            tally[line % 4] += 1 if real == 'A' else -1
            fixes.append(line)
        after.append(numbers())
    return [*after[1:8], sum(line >= 8 for line in fixes), last, 'A' if last > 0 else 'B']


# ---------- question 5: a hidden layer ----------
PEDAL = {'at least one rider pedals': lambda f, r: f or r, 'both riders pedal': lambda f, r: f and r, 'exactly one rider pedals': lambda f, r: f != r,
         'neither rider pedals': lambda f, r: not (f or r), 'at most one rider pedals': lambda f, r: f + r < 2, 'both pedal, or neither': lambda f, r: f == r,
         'only the front rider pedals': lambda f, r: f > r, 'only the rear rider pedals': lambda f, r: f < r}
ROWS = [(1, 1), (1, 0), (0, 1), (0, 0)]


def one(weights, b, x):
    return step(Fraction(weights[0]) * x[0] + Fraction(weights[1]) * x[1] + Fraction(b))


def hidden(spec):
    table = [[one(w, b, x) for w, b in spec['h']] for x in ROWS]
    lamp = [one(*spec['o'], x) for x in table]
    columns = [[line[0] for line in table], [line[1] for line in table], lamp]
    told = []
    for column in columns:
        fits = [words for words in spec['options'] if [int(bool(PEDAL[words](*x))) for x in ROWS] == column]
        assert len(fits) == 1, (column, fits)
        told.append(fits[0])
    works = [Fraction(k, 8) for k in range(-48, 49) if [one(spec['alone'], Fraction(k, 8), x) for x in ROWS] == lamp]
    if works:
        low, high = min(works) - Fraction(1, 8), max(works)               # the first bias that does not work, and the last that does
        assert low.denominator == high.denominator == 1
        single = f'above {low}, up to {high}'.replace('-', '\u2212')
    else:
        single = 'none does it'
    return [*[[str(v) for v in column] for column in columns], *told, single]


# ---------- question 6: three learning rates ----------
def rate(spec):
    x, y, w = spec['x'], spec['y'], Fraction(spec['w'])

    def loss(v):
        return (v * x - y) ** 2
    h = Fraction(1, 1000)
    slope = (loss(w + h) - loss(w - h)) / (2 * h)                         # exact, because the loss is a square
    assert slope == spec['slope'], (slope, spec['slope'])
    lines, exact = [], Fraction(y, x)
    for given in spec['rates']:
        new = w - Fraction(given) * slope
        assert new.denominator == 1 and loss(exact) == 0
        lines.append([new, new * x, loss(new)])
    new = lines[-1][0]
    if (new - exact) * (w - exact) > 0:
        end = 'it stops before the exact weight'
    elif new == exact:
        end = 'it hits the exact weight'
    else:
        end = 'it jumps over it, to ' + ('a smaller' if loss(new) < loss(w) else 'a larger' if loss(new) > loss(w) else 'the same') + ' loss'
    return [int(w * x), int(loss(w)), *[[str(v) for v in line] for line in lines], int(exact), end]


# ---------- question 7: numbers to learn ----------
def made(sizes):
    """Every line and every neuron of a network, one by one."""
    places = [[(layer, k) for k in range(size)] for layer, size in enumerate(sizes)]
    return {(a, b) for before, after in zip(places, places[1:]) for a in before for b in after}, {p for layer in places[1:] for p in layer}


def count(spec):
    sizes, change = list(spec['layers']), spec['change']
    assert sizes[-1] == len(spec['names'])
    lines, neurons = made(sizes)
    new = list(sizes)
    if got := re.search(r'gets (\d+) more sensor', change):
        new[0] += int(got[1])
    elif got := re.search(r'hidden layer gets (\d+) more neuron', change):
        new[1] += int(got[1])
    else:
        new[-1] += len(re.search(r'has to know (.+) too', change)[1].split(' and '))
    more_lines, more_neurons = made(new)
    assert lines < more_lines or lines == more_lines
    return [[str(n) for n in sizes], len(lines), len(neurons), len(more_lines - lines), len(more_neurons - neurons)]


# ---------- question 8: which function ----------
def which(spec):
    rows, found = spec['rows'], {}
    for k in range(4):
        gave = [row[k] for row in rows]
        if min(gave) < 0:
            found[k] = 'tanh'
        elif all(0 < v < 1 for v in gave):
            found[k] = 'sigmoid'
        elif sorted(gave) == [0, 1]:
            found[k] = 'step'
        else:
            found[k] = 'ReLU'
    assert sorted(found.values()) == ['ReLU', 'sigmoid', 'step', 'tanh'], rows
    at = {f: k for k, f in found.items()}
    large = max(row[at['ReLU']] for row in rows)
    up = [row[at['ReLU']] for row in rows].index(large)
    assert up == spec['up'] and round(1 / (1 + math.exp(-large)), 2) == rows[up][at['sigmoid']] and round(math.tanh(large), 2) == rows[up][at['tanh']]
    # all sums in steps of a hundredth that would give what this neuron gave
    k, t = spec['seen']
    does = {'step': step, 'ReLU': lambda s: max(Fraction(0), s)}[found[k]]
    sums = [s for s in (Fraction(n, 100) for n in range(-500, 501)) if does(s) == Fraction(rows[t][k])]
    tells = 'exactly how large it was' if len(sums) == 1 else 'only that it was above 0' if min(sums) > 0 else 'only that it was 0 or less' if max(sums) == 0 else 'nothing at all'
    return [*[found[k] for k in range(4)], large, tells]


KINDS = {'A4.3.8/words': words, 'A4.3.8/bias': bias, 'A4.3.8/epoch': epoch, 'A4.3.8/hidden': hidden,
         'A4.3.8/rate': rate, 'A4.3.8/count': count, 'A4.3.8/which': which}
