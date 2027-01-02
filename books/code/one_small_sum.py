# Marbles upstairs: one neuron that judges a sound by one small sum, how it learns its numbers, and a few neurons in layers.
# Used by flat A4.3.8.
#
#   python3 books/code/one_small_sum.py
#
# A neuron is a list of weights and a bias. It multiplies every input by its weight, adds everything up with the bias, and an
# activation function turns the sum into what it gives out. The rows are in knocks.json. They were made for the book and not
# measured.
import json, math, pathlib

ROWS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())
SOUNDS = {r['no']: ((r['knocks'], r['gap']), r['maker']) for r in ROWS['labelled']}


# ---- one neuron
def total(weights, bias, inputs):
    assert len(weights) == len(inputs), 'one weight for each input'
    return sum(w * x for w, x in zip(weights, inputs)) + bias


def step(s): return 1 if s > 0 else 0
def relu(s): return s if s > 0 else 0
def sigmoid(s): return 1 / (1 + math.exp(-s))
def tanh(s): return math.tanh(s)


FUNCTIONS = dict(step=step, relu=relu, sigmoid=sigmoid, tanh=tanh)


def neuron(weights, bias, inputs, f=step): return f(total(weights, bias, inputs))


# Kaypoh's own numbers, and the two words of what it gives out
OURS = dict(weights=(1, -1), bias=2)
def says(out): return 'pipe' if out else 'person'


# ---- how a neuron learns its numbers: after a wrong answer the sound is added to the weights, or taken away
def teach(weights, bias, sound, maker):
    """One sound. Gives back the sum, what the neuron said, and the weights and the bias after it."""
    s = total(weights, bias, sound)
    said = says(step(s))
    if said != maker:
        sign = 1 if maker == 'pipe' else -1
        weights, bias = tuple(w + sign * x for w, x in zip(weights, sound)), bias + sign
    return s, said, tuple(weights), bias


def epochs(order, how_many, weights=(0, 0), bias=0):
    """Goes through the sounds again and again. A line: epoch, number of the sound, sum, what it said, weights and bias after it."""
    for e in range(1, how_many + 1):
        for no in order:
            sound, maker = SOUNDS[no]
            s, said, weights, bias = teach(weights, bias, sound, maker)
            yield e, no, s, said, weights, bias


# ---- neurons in layers: what one layer gives out goes into the next
def network(layers, inputs, f=step):
    """layers: for each layer a list of neurons (weights, bias). Gives back what every layer gives out."""
    out = []
    for layer in layers:
        inputs = [neuron(w, b, inputs, f) for w, b in layer]
        out.append(inputs)
    return out


def to_learn(sizes):
    """How many weights and how many biases a network has whose layers have these sizes, the inputs first."""
    return sum(a * b for a, b in zip(sizes, sizes[1:])), sum(sizes[1:])


# ---- one weight that learns in steps against the slope of its loss
def loss(weight, x, truth): return (weight * x - truth) ** 2
def slope(weight, x, truth): return 2 * x * (weight * x - truth)
def corrected(weight, rate, x, truth): return weight - rate * slope(weight, x, truth)


if __name__ == '__main__':
    out = [neuron(OURS['weights'], OURS['bias'], s) for s, _ in SOUNDS.values()]
    assert set(out) == {0, 1}
    print(f'{len(out)} sounds went through a neuron with {len(OURS["weights"])} weights and a bias')
    assert abs(slope(3, 4, 5) - (loss(3.0001, 4, 5) - loss(2.9999, 4, 5)) / 0.0002) < 1e-6       # the slope, measured
    assert abs(sigmoid(0) - 0.5) < 1e-12 and tanh(0) == 0 and network([[((1, 1), -1)]], (1, 1)) == [[1]]
    print('the slope is what one measures, and the functions are what they say')
